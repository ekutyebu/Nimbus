from __future__ import annotations

from typing import Any
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from shared.dynamodb import get_table

app = FastAPI(title="Nimbus User Service", version="1.0.0")


class UpdateUserRequest(BaseModel):
    name: str | None = None
    avatarUrl: str | None = None
    mode: str | None = None
    selectedRole: str | None = None
    selectedService: str | None = None
    dailyGoal: int | None = None
    notificationsEnabled: bool | None = None
    soundEnabled: bool | None = None
    hearts: int | None = None
    lastHeartLostAt: str | None = None
    xp: int | None = None
    gems: int | None = None
    dailyXP: int | None = None
    level: int | None = None
    streakDays: int | None = None
    lastActiveDate: str | None = None
    boosters: dict[str, int] | None = None
    badges: list[dict[str, Any]] | None = None
    adventuresCompleted: list[str] | None = None


@app.get("/health")
def health():
    return {"status": "ok", "service": "user-service"}


@app.get("/users/{user_id}")
def get_user(user_id: str):
    item = get_table("nimbus_users").get_item(Key={"userId": user_id}).get("Item")
    if not item:
        raise HTTPException(status_code=404, detail="User not found")
    return {k: v for k, v in item.items() if k != "passwordHash"}


@app.patch("/users/{user_id}")
def update_user(user_id: str, payload: UpdateUserRequest):
    table = get_table("nimbus_users")
    existing = table.get_item(Key={"userId": user_id}).get("Item")
    if not existing:
        raise HTTPException(status_code=404, detail="User not found")

    updates: dict[str, Any] = payload.model_dump(exclude_none=True)
    if not updates:
        return {k: v for k, v in existing.items() if k != "passwordHash"}

    expr_parts = []
    attr_names = {}
    attr_values = {}
    for idx, (field, value) in enumerate(updates.items()):
        name_key = f"#f{idx}"
        val_key = f":v{idx}"
        expr_parts.append(f"{name_key} = {val_key}")
        attr_names[name_key] = field
        attr_values[val_key] = value

    res = table.update_item(
        Key={"userId": user_id},
        UpdateExpression="SET " + ", ".join(expr_parts),
        ExpressionAttributeNames=attr_names,
        ExpressionAttributeValues=attr_values,
        ReturnValues="ALL_NEW",
    )
    updated = res["Attributes"]
    return {k: v for k, v in updated.items() if k != "passwordHash"}


@app.post("/users/{user_id}/follow/{target_id}")
def follow_user(user_id: str, target_id: str):
    if user_id == target_id:
        raise HTTPException(status_code=400, detail="Cannot follow yourself")

    social_table = get_table("nimbus_social")
    me = social_table.get_item(Key={"userId": user_id}).get("Item") or {
        "userId": user_id,
        "followers": [],
        "following": [],
    }
    target = social_table.get_item(Key={"userId": target_id}).get("Item") or {
        "userId": target_id,
        "followers": [],
        "following": [],
    }

    if target_id not in me["following"]:
        me["following"].append(target_id)
    if user_id not in target["followers"]:
        target["followers"].append(user_id)

    social_table.put_item(Item=me)
    social_table.put_item(Item=target)
    return {"success": True, "following": me["following"]}


@app.delete("/users/{user_id}/follow/{target_id}")
def unfollow_user(user_id: str, target_id: str):
    social_table = get_table("nimbus_social")
    me = social_table.get_item(Key={"userId": user_id}).get("Item") or {
        "userId": user_id,
        "followers": [],
        "following": [],
    }
    target = social_table.get_item(Key={"userId": target_id}).get("Item") or {
        "userId": target_id,
        "followers": [],
        "following": [],
    }

    me["following"] = [u for u in me["following"] if u != target_id]
    target["followers"] = [u for u in target["followers"] if u != user_id]

    social_table.put_item(Item=me)
    social_table.put_item(Item=target)
    return {"success": True, "following": me["following"]}


@app.get("/users/{user_id}/friends")
def get_friends(user_id: str):
    social_table = get_table("nimbus_social")
    me = social_table.get_item(Key={"userId": user_id}).get("Item") or {
        "followers": [],
        "following": [],
    }
    followers = set(me.get("followers", []))
    friends = [u for u in me.get("following", []) if u in followers]
    return {"userId": user_id, "friends": friends, "followers": list(followers), "following": me.get("following", [])}
