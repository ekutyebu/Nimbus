from __future__ import annotations

from typing import Any
from boto3.dynamodb.conditions import Key
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from shared.dynamodb import get_table

app = FastAPI(title="Nimbus Content Service", version="1.0.0")


class LessonPayload(BaseModel):
    lessonId: str
    title: str
    service: str
    roles: list[str]
    durationSeconds: int = 180
    difficulty: str = "easy"
    xpReward: int = 50
    isAdventure: bool = False
    content: list[dict[str, Any]] = []


class AdventurePayload(BaseModel):
    adventureId: str
    title: str
    description: str
    service: str
    roles: list[str]
    difficulty: str = "medium"
    xpReward: int = 400
    badge: str
    steps: list[dict[str, Any]] = []


@app.get("/health")
def health():
    return {"status": "ok", "service": "content-service"}


@app.get("/lessons")
def list_lessons(service: str | None = None, role: str | None = None):
    table = get_table("nimbus_lessons")
    if service:
        items = table.query(
            IndexName="service-index",
            KeyConditionExpression=Key("service").eq(service),
        ).get("Items", [])
    else:
        items = table.scan().get("Items", [])

    if role:
        items = [l for l in items if role in l.get("roles", [])]
    return {"lessons": items}


@app.get("/lessons/{lesson_id}")
def get_lesson(lesson_id: str):
    item = get_table("nimbus_lessons").get_item(Key={"lessonId": lesson_id}).get("Item")
    if not item:
        raise HTTPException(status_code=404, detail="Lesson not found")
    return item


@app.post("/lessons", status_code=201)
def upsert_lesson(payload: LessonPayload):
    get_table("nimbus_lessons").put_item(Item=payload.model_dump())
    return {"success": True, "lessonId": payload.lessonId}


@app.get("/adventures")
def list_adventures(service: str | None = None):
    items = get_table("nimbus_adventures").scan().get("Items", [])
    if service:
        items = [a for a in items if a.get("service") == service]
    return {"adventures": items}


@app.get("/adventures/{adventure_id}")
def get_adventure(adventure_id: str):
    item = (
        get_table("nimbus_adventures")
        .get_item(Key={"adventureId": adventure_id})
        .get("Item")
    )
    if not item:
        raise HTTPException(status_code=404, detail="Adventure not found")
    return item


@app.post("/adventures", status_code=201)
def upsert_adventure(payload: AdventurePayload):
    get_table("nimbus_adventures").put_item(Item=payload.model_dump())
    return {"success": True, "adventureId": payload.adventureId}
