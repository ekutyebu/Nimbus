from __future__ import annotations

import math
from datetime import datetime, timezone
from boto3.dynamodb.conditions import Key
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from shared.dynamodb import get_table
from gamification_service.adventure_verifier import verify_aws_resource

app = FastAPI(title="Nimbus Gamification Service", version="1.0.0")

DIFFICULTY_MULTIPLIERS = {"easy": 0.8, "medium": 1.0, "hard": 1.5}


class CompleteLessonRequest(BaseModel):
    userId: str
    baseXP: int = Field(default=50, ge=0)
    difficulty: str = "easy"
    score: int = Field(default=100, ge=0, le=100)


class RefillHeartsRequest(BaseModel):
    userId: str


class RecordMistakeRequest(BaseModel):
    lessonId: str
    stepIndex: int = Field(ge=0)
    question: str = ""


class ResolveMistakeRequest(BaseModel):
    lessonId: str
    stepIndex: int = Field(ge=0)
    awardHeart: bool = True


class VerifyAdventureRequest(BaseModel):
    userId: str
    service: str
    resourceName: str


def calculate_level(xp: int) -> int:
    level = 1
    while xp >= math.floor(100 * (level ** 1.5)):
        level += 1
    return level


def calculate_xp(base_xp: int, difficulty: str, streak_days: int, double_xp_count: int) -> int:
    mult = DIFFICULTY_MULTIPLIERS.get(difficulty, 1.0)
    streak_bonus = min(streak_days, 30) * 0.01
    booster = 2 if double_xp_count > 0 else 1
    return math.floor(base_xp * mult * (1 + streak_bonus) * booster)


@app.get("/health")
def health():
    return {"status": "ok", "service": "gamification-service"}


@app.post("/lessons/{lesson_id}/complete")
def complete_lesson(lesson_id: str, payload: CompleteLessonRequest):
    users_table = get_table("nimbus_users")
    user = users_table.get_item(Key={"userId": payload.userId}).get("Item")
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    boosters = user.get("boosters", {"doubleXp": 0, "streakProtectors": 1})
    double_xp = int(boosters.get("doubleXp", 0))
    streak_days = int(user.get("streakDays", 0))

    xp_earned = calculate_xp(payload.baseXP, payload.difficulty, streak_days, double_xp)
    new_xp = int(user.get("xp", 0)) + xp_earned
    new_daily_xp = int(user.get("dailyXP", 0)) + xp_earned
    new_level = calculate_level(new_xp)
    new_streak = max(1, streak_days)
    now_iso = datetime.now(timezone.utc).isoformat()

    if double_xp > 0:
        boosters["doubleXp"] = double_xp - 1

    get_table("nimbus_progress").put_item(
        Item={
            "userId": payload.userId,
            "itemId": f"lesson#{lesson_id}",
            "completed": True,
            "score": payload.score,
            "xpEarned": xp_earned,
            "completedAt": now_iso,
        }
    )

    users_table.update_item(
        Key={"userId": payload.userId},
        UpdateExpression="SET xp = :xp, dailyXP = :dxp, #lvl = :lvl, streakDays = :st, lastActiveDate = :dt, boosters = :b",
        ExpressionAttributeNames={"#lvl": "level"},
        ExpressionAttributeValues={
            ":xp": new_xp,
            ":dxp": new_daily_xp,
            ":lvl": new_level,
            ":st": new_streak,
            ":dt": now_iso,
            ":b": boosters,
        },
    )

    return {
        "success": True,
        "lessonId": lesson_id,
        "xpEarned": xp_earned,
        "totalXP": new_xp,
        "level": new_level,
        "streakDays": new_streak,
    }


@app.post("/hearts/refill")
def refill_hearts(payload: RefillHeartsRequest):
    users_table = get_table("nimbus_users")
    user = users_table.get_item(Key={"userId": payload.userId}).get("Item")
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    users_table.update_item(
        Key={"userId": payload.userId},
        UpdateExpression="SET hearts = :h",
        ExpressionAttributeValues={":h": 5},
    )
    return {"success": True, "hearts": 5}


def get_league(xp: int) -> str:
    if xp >= 2500:
        return "Obsidian"
    if xp >= 1200:
        return "Sapphire"
    if xp >= 600:
        return "Gold"
    if xp >= 250:
        return "Silver"
    return "Bronze"


@app.get("/leaderboard")
def get_leaderboard(limit: int = 20):
    users = get_table("nimbus_users").scan().get("Items", [])
    ranked = sorted(users, key=lambda u: int(u.get("xp", 0)), reverse=True)[:limit]
    entries = [
        {
            "userId": u["userId"],
            "name": u.get("name", "Learner"),
            "avatarUrl": u.get("avatarUrl"),
            "xpEarned": int(u.get("xp", 0)),
            "league": get_league(int(u.get("xp", 0))),
            "rank": idx + 1,
        }
        for idx, u in enumerate(ranked)
    ]
    return {"entries": entries}


@app.get("/quests/{user_id}")
def get_daily_quests(user_id: str):
    user = get_table("nimbus_users").get_item(Key={"userId": user_id}).get("Item")
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    daily_xp = int(user.get("dailyXP", 0))
    streak = int(user.get("streakDays", 0))
    return {
        "userId": user_id,
        "quests": [
            {"id": "quest_xp", "title": "Earn 50 XP today", "current": min(daily_xp, 50), "target": 50},
            {"id": "quest_streak", "title": "Keep your streak alive", "current": 1 if streak > 0 else 0, "target": 1},
        ],
    }


@app.post("/mistakes/{user_id}", status_code=201)
def record_mistake(user_id: str, payload: RecordMistakeRequest):
    progress_table = get_table("nimbus_progress")
    item_id = f"mistake#{payload.lessonId}#{payload.stepIndex}"
    existing = progress_table.get_item(Key={"userId": user_id, "itemId": item_id}).get("Item")
    mistake_count = int(existing.get("mistakeCount", 0)) + 1 if existing else 1
    now_iso = datetime.now(timezone.utc).isoformat()

    item = {
        "userId": user_id,
        "itemId": item_id,
        "lessonId": payload.lessonId,
        "stepIndex": payload.stepIndex,
        "question": payload.question,
        "mistakeCount": mistake_count,
        "resolved": False,
        "lastMissedAt": now_iso,
    }
    progress_table.put_item(Item=item)
    return {"success": True, "mistake": item}


@app.get("/mistakes/{user_id}")
def list_mistakes(user_id: str):
    items = (
        get_table("nimbus_progress")
        .query(
            KeyConditionExpression=Key("userId").eq(user_id) & Key("itemId").begins_with("mistake#")
        )
        .get("Items", [])
    )
    unresolved = [m for m in items if not m.get("resolved", False)]
    unresolved.sort(key=lambda m: m.get("lastMissedAt", ""), reverse=True)
    return {"mistakes": unresolved}


@app.post("/mistakes/{user_id}/resolve")
def resolve_mistake(user_id: str, payload: ResolveMistakeRequest):
    progress_table = get_table("nimbus_progress")
    item_id = f"mistake#{payload.lessonId}#{payload.stepIndex}"
    existing = progress_table.get_item(Key={"userId": user_id, "itemId": item_id}).get("Item")
    if not existing:
        raise HTTPException(status_code=404, detail="Mistake record not found")

    progress_table.update_item(
        Key={"userId": user_id, "itemId": item_id},
        UpdateExpression="SET resolved = :t, resolvedAt = :dt",
        ExpressionAttributeValues={
            ":t": True,
            ":dt": datetime.now(timezone.utc).isoformat(),
        },
    )

    hearts = None
    if payload.awardHeart:
        users_table = get_table("nimbus_users")
        user = users_table.get_item(Key={"userId": user_id}).get("Item")
        if user:
            hearts = min(5, int(user.get("hearts", 5)) + 1)
            users_table.update_item(
                Key={"userId": user_id},
                UpdateExpression="SET hearts = :h",
                ExpressionAttributeValues={":h": hearts},
            )

    return {"success": True, "hearts": hearts}


@app.post("/adventures/{adventure_id}/verify")
def verify_adventure(adventure_id: str, payload: VerifyAdventureRequest):
    verified, message = verify_aws_resource(payload.service, payload.resourceName)
    if not verified:
        return {"verified": False, "message": message}

    now_iso = datetime.now(timezone.utc).isoformat()
    get_table("nimbus_progress").put_item(
        Item={
            "userId": payload.userId,
            "itemId": f"adventure#{adventure_id}",
            "completed": True,
            "resourceName": payload.resourceName,
            "completedAt": now_iso,
        }
    )
    return {"verified": True, "message": message, "adventureId": adventure_id}
