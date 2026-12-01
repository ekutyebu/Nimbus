from __future__ import annotations

import math
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from shared.dynamodb import get_table

app = FastAPI(title="Nimbus Gamification Service", version="1.0.0")

DIFFICULTY_MULTIPLIERS = {"easy": 0.8, "medium": 1.0, "hard": 1.5}


class CompleteLessonRequest(BaseModel):
    userId: str
    baseXP: int = Field(default=50, ge=0)
    difficulty: str = "easy"
    score: int = Field(default=100, ge=0, le=100)


class RefillHeartsRequest(BaseModel):
    userId: str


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
