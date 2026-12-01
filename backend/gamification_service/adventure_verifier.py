from __future__ import annotations

import boto3
from botocore.exceptions import ClientError
from shared.config import settings


def _client(service_name: str):
    kwargs: dict = {
        "region_name": settings.aws_region,
        "aws_access_key_id": settings.aws_access_key_id,
        "aws_secret_access_key": settings.aws_secret_access_key,
    }
    if settings.localstack_endpoint_url:
        kwargs["endpoint_url"] = settings.localstack_endpoint_url
    return boto3.client(service_name, **kwargs)


def verify_aws_resource(service: str, resource_name: str) -> tuple[bool, str]:
    """Verify whether a target AWS/LocalStack resource exists."""
    svc = service.lower().strip()
    try:
        if svc == "s3":
            _client("s3").head_bucket(Bucket=resource_name)
            return True, f"S3 bucket '{resource_name}' verified."
        if svc == "dynamodb":
            _client("dynamodb").describe_table(TableName=resource_name)
            return True, f"DynamoDB table '{resource_name}' verified."
        if svc == "iam":
            _client("iam").get_role(RoleName=resource_name)
            return True, f"IAM role '{resource_name}' verified."
        if svc == "lambda":
            _client("lambda").get_function(FunctionName=resource_name)
            return True, f"Lambda function '{resource_name}' verified."
        return False, f"Unsupported sandbox service '{service}'."
    except ClientError as exc:
        msg = exc.response.get("Error", {}).get("Message", str(exc))
        return False, f"{svc.upper()} resource '{resource_name}' not found: {msg}"
