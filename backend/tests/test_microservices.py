from fastapi.testclient import TestClient

from auth_service.main import app as auth_app
from user_service.main import app as user_app
from content_service.main import app as content_app
from gamification_service.main import app as gamification_app
from notification_service.main import app as notification_app
from gateway.main import app as gateway_app


def test_gateway_health():
    client = TestClient(gateway_app)
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_auth_signup_verify_and_login_flow():
    client = TestClient(auth_app)

    # 1. Signup
    signup = client.post(
        "/signup",
        json={"email": "aws@nimbus.dev", "password": "password123", "name": "Cloud Learner"},
    )
    assert signup.status_code == 201
    data = signup.json()
    assert data["success"] is True
    code = data["devVerificationCode"]

    # 2. Login blocked before email verification
    blocked = client.post("/login", json={"email": "aws@nimbus.dev", "password": "password123"})
    assert blocked.status_code == 403

    # 3. Verify email
    verify = client.post("/verify-email", json={"email": "aws@nimbus.dev", "code": code})
    assert verify.status_code == 200

    # 4. Login succeeds with JWT
    login = client.post("/login", json={"email": "aws@nimbus.dev", "password": "password123"})
    assert login.status_code == 200
    assert "accessToken" in login.json()
    assert login.json()["user"]["email"] == "aws@nimbus.dev"


def test_user_profile_and_social_friends():
    auth_client = TestClient(auth_app)
    user_client = TestClient(user_app)

    u1 = auth_client.post(
        "/signup",
        json={"email": "u1@nimbus.dev", "password": "password123", "name": "User One"},
    ).json()["userId"]
    u2 = auth_client.post(
        "/signup",
        json={"email": "u2@nimbus.dev", "password": "password123", "name": "User Two"},
    ).json()["userId"]

    patch_res = user_client.patch(f"/users/{u1}", json={"mode": "service", "selectedService": "s3"})
    assert patch_res.status_code == 200
    assert patch_res.json()["selectedService"] == "s3"

    # Mutual follow creates friendship
    assert user_client.post(f"/users/{u1}/follow/{u2}").status_code == 200
    assert user_client.post(f"/users/{u2}/follow/{u1}").status_code == 200
    friends = user_client.get(f"/users/{u1}/friends").json()["friends"]
    assert u2 in friends


def test_content_and_gamification_flow():
    auth_client = TestClient(auth_app)
    content_client = TestClient(content_app)
    game_client = TestClient(gamification_app)

    user_id = auth_client.post(
        "/signup",
        json={"email": "gamer@nimbus.dev", "password": "password123", "name": "Gamer"},
    ).json()["userId"]

    lesson_res = content_client.post(
        "/lessons",
        json={
            "lessonId": "s3_lesson_1",
            "title": "What is Amazon S3?",
            "service": "s3",
            "roles": ["solutions_architect"],
            "difficulty": "easy",
            "xpReward": 50,
        },
    )
    assert lesson_res.status_code == 201
    assert len(content_client.get("/lessons?service=s3").json()["lessons"]) == 1

    complete_res = game_client.post(
        "/lessons/s3_lesson_1/complete",
        json={"userId": user_id, "baseXP": 50, "difficulty": "easy", "score": 100},
    )
    assert complete_res.status_code == 200
    assert complete_res.json()["xpEarned"] == 40
    assert complete_res.json()["streakDays"] == 1

    quests = game_client.get(f"/quests/{user_id}").json()["quests"]
    assert quests[0]["current"] == 40

    leaderboard = game_client.get("/leaderboard").json()["entries"]
    assert leaderboard[0]["userId"] == user_id
    assert leaderboard[0]["league"] == "Bronze"


def test_notifications_crud():
    notif_client = TestClient(notification_app)
    created = notif_client.post(
        "/notifications/user-1",
        json={"title": "Streak Saved!", "message": "Keep learning AWS!"},
    )
    assert created.status_code == 201
    notif_id = created.json()["notificationId"]

    items = notif_client.get("/notifications/user-1").json()["notifications"]
    assert len(items) == 1
    assert items[0]["read"] is False

    read_res = notif_client.patch(f"/notifications/user-1/{notif_id}/read")
    assert read_res.status_code == 200
    items_after = notif_client.get("/notifications/user-1").json()["notifications"]
    assert items_after[0]["read"] is True
