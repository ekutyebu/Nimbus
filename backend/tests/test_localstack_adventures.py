import boto3
from fastapi.testclient import TestClient

from auth_service.main import app as auth_app
from gamification_service.main import app as gamification_app


def test_localstack_adventure_s3_and_dynamodb_verification():
    auth_client = TestClient(auth_app)
    game_client = TestClient(gamification_app)

    user_id = auth_client.post(
        "/signup",
        json={"email": "builder@nimbus.dev", "password": "password123", "name": "Builder"},
    ).json()["userId"]

    # Missing S3 bucket fails verification cleanly
    missing = game_client.post(
        "/adventures/s3_adventure_1/verify",
        json={"userId": user_id, "service": "s3", "resourceName": "nimbus-demo-site"},
    )
    assert missing.status_code == 200
    assert missing.json()["verified"] is False

    # Create S3 bucket in moto/LocalStack mock and re-verify
    s3 = boto3.client("s3", region_name="us-east-1")
    s3.create_bucket(Bucket="nimbus-demo-site")

    verified = game_client.post(
        "/adventures/s3_adventure_1/verify",
        json={"userId": user_id, "service": "s3", "resourceName": "nimbus-demo-site"},
    )
    assert verified.status_code == 200
    assert verified.json()["verified"] is True
