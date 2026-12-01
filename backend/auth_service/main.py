from __future__ import annotations

import random
import time
import uuid
from datetime import datetime, timezone
import httpx
from boto3.dynamodb.conditions import Key
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, EmailStr, Field

from shared.config import settings
from shared.dynamodb import get_table
from shared.security import create_access_token, hash_password, verify_password

app = FastAPI(title="Nimbus Auth Service", version="1.0.0")


class SignUpRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=2)


class VerifyEmailRequest(BaseModel):
    email: EmailStr
    code: str = Field(min_length=6, max_length=6)


class ResendCodeRequest(BaseModel):
    email: EmailStr


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


async def _send_verification_email(email: str, code: str) -> None:
    if not settings.resend_api_key:
        return
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {settings.resend_api_key}",
                "Content-Type": "application/json",
            },
            json={
                "from": "Nimbus <onboarding@resend.dev>",
                "to": [email],
                "subject": "Your Nimbus Verification Code",
                "text": f"Your verification code is: {code}",
            },
        )
        if resp.status_code >= 400:
            raise HTTPException(
                status_code=502, detail="Failed to send verification email"
            )


@app.get("/health")
def health():
    return {"status": "ok", "service": "auth-service"}


@app.post("/signup", status_code=201)
async def signup(payload: SignUpRequest):
    email = payload.email.lower()
    users_table = get_table("nimbus_users")
    existing = users_table.query(
        IndexName="email-index",
        KeyConditionExpression=Key("email").eq(email),
    )
    if existing.get("Items"):
        raise HTTPException(status_code=409, detail="Email already registered")

    user_id = str(uuid.uuid4())
    now_iso = datetime.now(timezone.utc).isoformat()
    users_table.put_item(
        Item={
            "userId": user_id,
            "email": email,
            "name": payload.name.strip(),
            "passwordHash": hash_password(payload.password),
            "emailVerified": False,
            "mode": None,
            "level": 1,
            "xp": 0,
            "streakDays": 0,
            "hearts": 5,
            "dailyXP": 0,
            "dailyGoal": 10,
            "notificationsEnabled": True,
            "lastActiveDate": now_iso,
            "boosters": {"doubleXp": 0, "streakProtectors": 1},
            "badges": [],
            "adventuresCompleted": [],
            "createdAt": now_iso,
        }
    )

    code = f"{random.randint(100000, 999999)}"
    get_table("nimbus_verifications").put_item(
        Item={
            "email": email,
            "code": code,
            "expiresAt": int(time.time()) + 600,
        }
    )
    await _send_verification_email(email, code)

    response = {"success": True, "userId": user_id}
    if not settings.resend_api_key:
        response["devVerificationCode"] = code
    return response


@app.post("/verify-email")
def verify_email(payload: VerifyEmailRequest):
    email = payload.email.lower()
    verif_table = get_table("nimbus_verifications")
    entry = verif_table.get_item(Key={"email": email}).get("Item")
    if not entry:
        raise HTTPException(status_code=404, detail="No verification code found")
    if int(entry["expiresAt"]) < int(time.time()):
        raise HTTPException(status_code=400, detail="Verification code expired")
    if entry["code"] != payload.code:
        raise HTTPException(status_code=400, detail="Invalid verification code")

    users_table = get_table("nimbus_users")
    res = users_table.query(
        IndexName="email-index",
        KeyConditionExpression=Key("email").eq(email),
    )
    items = res.get("Items", [])
    if items:
        users_table.update_item(
            Key={"userId": items[0]["userId"]},
            UpdateExpression="SET emailVerified = :v",
            ExpressionAttributeValues={":v": True},
        )
    verif_table.delete_item(Key={"email": email})
    return {"success": True}


@app.post("/resend-code")
async def resend_code(payload: ResendCodeRequest):
    email = payload.email.lower()
    code = f"{random.randint(100000, 999999)}"
    get_table("nimbus_verifications").put_item(
        Item={
            "email": email,
            "code": code,
            "expiresAt": int(time.time()) + 600,
        }
    )
    await _send_verification_email(email, code)
    response: dict = {"success": True}
    if not settings.resend_api_key:
        response["devVerificationCode"] = code
    return response


@app.post("/login")
def login(payload: LoginRequest):
    email = payload.email.lower()
    users_table = get_table("nimbus_users")
    res = users_table.query(
        IndexName="email-index",
        KeyConditionExpression=Key("email").eq(email),
    )
    items = res.get("Items", [])
    if not items:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user = items[0]
    if not verify_password(payload.password, user["passwordHash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.get("emailVerified", False):
        raise HTTPException(
            status_code=403, detail="Please verify your email before logging in"
        )

    token = create_access_token(user["userId"], email)
    safe_user = {k: v for k, v in user.items() if k != "passwordHash"}
    return {"success": True, "accessToken": token, "user": safe_user}
