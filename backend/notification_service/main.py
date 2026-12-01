from __future__ import annotations

import uuid
from datetime import datetime, timezone
from boto3.dynamodb.conditions import Key
from fastapi import FastAPI
from pydantic import BaseModel

from shared.dynamodb import get_table

app = FastAPI(title="Nimbus Notification Service", version="1.0.0")


class CreateNotificationRequest(BaseModel):
    title: str
    message: str


@app.get("/health")
def health():
    return {"status": "ok", "service": "notification-service"}


@app.get("/notifications/{user_id}")
def list_notifications(user_id: str):
    items = (
        get_table("nimbus_notifications")
        .query(KeyConditionExpression=Key("userId").eq(user_id))
        .get("Items", [])
    )
    items.sort(key=lambda n: n.get("createdAt", ""), reverse=True)
    return {"notifications": items}


@app.post("/notifications/{user_id}", status_code=201)
def create_notification(user_id: str, payload: CreateNotificationRequest):
    notif_id = str(uuid.uuid4())
    item = {
        "userId": user_id,
        "notificationId": notif_id,
        "title": payload.title,
        "message": payload.message,
        "read": False,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    get_table("nimbus_notifications").put_item(Item=item)
    return item


@app.patch("/notifications/{user_id}/{notification_id}/read")
def mark_as_read(user_id: str, notification_id: str):
    get_table("nimbus_notifications").update_item(
        Key={"userId": user_id, "notificationId": notification_id},
        UpdateExpression="SET #r = :t",
        ExpressionAttributeNames={"#r": "read"},
        ExpressionAttributeValues={":t": True},
    )
    return {"success": True, "notificationId": notification_id}
