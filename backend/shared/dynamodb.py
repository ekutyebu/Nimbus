from __future__ import annotations

import time
import boto3
from botocore.exceptions import ClientError, EndpointConnectionError
from .config import settings

TABLE_DEFINITIONS = [
    {
        "TableName": "nimbus_users",
        "KeySchema": [{"AttributeName": "userId", "KeyType": "HASH"}],
        "AttributeDefinitions": [
            {"AttributeName": "userId", "AttributeType": "S"},
            {"AttributeName": "email", "AttributeType": "S"},
        ],
        "GlobalSecondaryIndexes": [
            {
                "IndexName": "email-index",
                "KeySchema": [{"AttributeName": "email", "KeyType": "HASH"}],
                "Projection": {"ProjectionType": "ALL"},
            }
        ],
        "BillingMode": "PAY_PER_REQUEST",
    },
    {
        "TableName": "nimbus_verifications",
        "KeySchema": [{"AttributeName": "email", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "email", "AttributeType": "S"}],
        "BillingMode": "PAY_PER_REQUEST",
    },
    {
        "TableName": "nimbus_lessons",
        "KeySchema": [{"AttributeName": "lessonId", "KeyType": "HASH"}],
        "AttributeDefinitions": [
            {"AttributeName": "lessonId", "AttributeType": "S"},
            {"AttributeName": "service", "AttributeType": "S"},
        ],
        "GlobalSecondaryIndexes": [
            {
                "IndexName": "service-index",
                "KeySchema": [{"AttributeName": "service", "KeyType": "HASH"}],
                "Projection": {"ProjectionType": "ALL"},
            }
        ],
        "BillingMode": "PAY_PER_REQUEST",
    },
    {
        "TableName": "nimbus_adventures",
        "KeySchema": [{"AttributeName": "adventureId", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "adventureId", "AttributeType": "S"}],
        "BillingMode": "PAY_PER_REQUEST",
    },
    {
        "TableName": "nimbus_progress",
        "KeySchema": [
            {"AttributeName": "userId", "KeyType": "HASH"},
            {"AttributeName": "itemId", "KeyType": "RANGE"},
        ],
        "AttributeDefinitions": [
            {"AttributeName": "userId", "AttributeType": "S"},
            {"AttributeName": "itemId", "AttributeType": "S"},
        ],
        "BillingMode": "PAY_PER_REQUEST",
    },
    {
        "TableName": "nimbus_social",
        "KeySchema": [{"AttributeName": "userId", "KeyType": "HASH"}],
        "AttributeDefinitions": [{"AttributeName": "userId", "AttributeType": "S"}],
        "BillingMode": "PAY_PER_REQUEST",
    },
    {
        "TableName": "nimbus_notifications",
        "KeySchema": [
            {"AttributeName": "userId", "KeyType": "HASH"},
            {"AttributeName": "notificationId", "KeyType": "RANGE"},
        ],
        "AttributeDefinitions": [
            {"AttributeName": "userId", "AttributeType": "S"},
            {"AttributeName": "notificationId", "AttributeType": "S"},
        ],
        "BillingMode": "PAY_PER_REQUEST",
    },
]


def get_dynamodb_resource():
    """Return a boto3 DynamoDB resource configured for AWS or DynamoDB Local."""
    kwargs: dict = {
        "region_name": settings.aws_region,
    }
    if settings.dynamodb_endpoint_url:
        kwargs["endpoint_url"] = settings.dynamodb_endpoint_url
        kwargs["aws_access_key_id"] = settings.aws_access_key_id
        kwargs["aws_secret_access_key"] = settings.aws_secret_access_key
    elif settings.aws_access_key_id != "local" and settings.aws_secret_access_key != "local":
        kwargs["aws_access_key_id"] = settings.aws_access_key_id
        kwargs["aws_secret_access_key"] = settings.aws_secret_access_key
    return boto3.resource("dynamodb", **kwargs)


def get_table(table_name: str):
    """Return a DynamoDB Table handle."""
    return get_dynamodb_resource().Table(table_name)


def ensure_tables_exist() -> list[str]:
    """Create any missing DynamoDB tables (used in local dev, CI, and startup)."""
    ddb = get_dynamodb_resource()
    existing: set[str] = set()
    for attempt in range(15):
        try:
            existing = {t.name for t in ddb.tables.all()}
            break
        except EndpointConnectionError:
            if attempt == 14:
                raise
            time.sleep(1)
    created: list[str] = []
    for table_def in TABLE_DEFINITIONS:
        name = table_def["TableName"]
        if name not in existing:
            try:
                ddb.create_table(**table_def)
                created.append(name)
            except ClientError as exc:
                if exc.response["Error"]["Code"] != "ResourceInUseException":
                    raise
    return created
