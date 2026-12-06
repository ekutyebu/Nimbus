from __future__ import annotations

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum

from shared.dynamodb import ensure_tables_exist
from auth_service.main import app as auth_app
from user_service.main import app as user_app
from content_service.main import app as content_app
from gamification_service.main import app as gamification_app
from notification_service.main import app as notification_app


@asynccontextmanager
async def lifespan(_app: FastAPI):
    ensure_tables_exist()
    yield


app = FastAPI(
    title="Nimbus Cloud Backend (Combined)",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "nimbus-combined",
        "routes": ["auth", "users", "content", "gamification", "notifications"],
    }


app.mount("/auth", auth_app)
app.mount("/users", user_app)
app.mount("/content", content_app)
app.mount("/gamification", gamification_app)
app.mount("/notifications", notification_app)

# AWS Lambda entrypoint (API Gateway / Lambda Function URL)
handler = Mangum(app, lifespan="on")
