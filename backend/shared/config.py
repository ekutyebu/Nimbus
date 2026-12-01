from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    aws_region: str = "us-east-1"
    aws_access_key_id: str = "local"
    aws_secret_access_key: str = "local"
    dynamodb_endpoint_url: str | None = None
    localstack_endpoint_url: str | None = None

    jwt_secret: str = "nimbus-dev-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_exp_minutes: int = 60 * 24

    resend_api_key: str | None = None

    auth_service_url: str = "http://auth-service:8001"
    user_service_url: str = "http://user-service:8002"
    content_service_url: str = "http://content-service:8003"
    gamification_service_url: str = "http://gamification-service:8004"
    notification_service_url: str = "http://notification-service:8005"

    model_config = {"env_prefix": "NIMBUS_", "extra": "ignore"}


settings = Settings()
