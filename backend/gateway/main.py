from __future__ import annotations

import httpx
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

from shared.config import settings

app = FastAPI(title="Nimbus API Gateway", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SERVICE_ROUTES = {
    "auth": settings.auth_service_url,
    "users": settings.user_service_url,
    "content": settings.content_service_url,
    "gamification": settings.gamification_service_url,
    "notifications": settings.notification_service_url,
}


@app.get("/health")
def health():
    return {"status": "ok", "service": "api-gateway", "routes": list(SERVICE_ROUTES.keys())}


@app.api_route("/{service_prefix}/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
async def proxy(service_prefix: str, path: str, request: Request):
    base_url = SERVICE_ROUTES.get(service_prefix)
    if not base_url:
        return Response(content='{"detail":"Unknown service"}', status_code=404, media_type="application/json")

    target_url = f"{base_url}/{path}"
    body = await request.body()
    headers = {k: v for k, v in request.headers.items() if k.lower() not in {"host", "content-length"}}

    async with httpx.AsyncClient(timeout=15.0) as client:
        upstream = await client.request(
            method=request.method,
            url=target_url,
            params=request.query_params,
            content=body,
            headers=headers,
        )
    return Response(
        content=upstream.content,
        status_code=upstream.status_code,
        media_type=upstream.headers.get("content-type", "application/json"),
    )
