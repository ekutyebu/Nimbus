from fastapi.testclient import TestClient

from auth_service.main import app as auth_app
from gamification_service.main import app as gamification_app


def test_spaced_repetition_record_list_and_resolve():
    auth_client = TestClient(auth_app)
    game_client = TestClient(gamification_app)

    user_id = auth_client.post(
        "/signup",
        json={"email": "sr@nimbus.dev", "password": "password123", "name": "SR Learner"},
    ).json()["userId"]

    rec = game_client.post(
        f"/mistakes/{user_id}",
        json={"lessonId": "s3_lesson_1", "stepIndex": 2, "question": "What does S3 stand for?"},
    )
    assert rec.status_code == 201
    assert rec.json()["mistake"]["mistakeCount"] == 1

    # Recording same mistake increments count
    rec2 = game_client.post(
        f"/mistakes/{user_id}",
        json={"lessonId": "s3_lesson_1", "stepIndex": 2, "question": "What does S3 stand for?"},
    )
    assert rec2.json()["mistake"]["mistakeCount"] == 2

    mistakes = game_client.get(f"/mistakes/{user_id}").json()["mistakes"]
    assert len(mistakes) == 1
    assert mistakes[0]["lessonId"] == "s3_lesson_1"

    resolved = game_client.post(
        f"/mistakes/{user_id}/resolve",
        json={"lessonId": "s3_lesson_1", "stepIndex": 2, "awardHeart": True},
    )
    assert resolved.status_code == 200
    assert resolved.json()["hearts"] == 5

    mistakes_after = game_client.get(f"/mistakes/{user_id}").json()["mistakes"]
    assert len(mistakes_after) == 0
