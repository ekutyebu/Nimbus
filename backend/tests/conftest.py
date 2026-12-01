import sys
from pathlib import Path
import pytest
from moto import mock_aws

# Ensure backend/ is on sys.path
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from shared.dynamodb import ensure_tables_exist  # noqa: E402


@pytest.fixture(autouse=True)
def dynamodb_mock():
    """Spin up an isolated in-memory DynamoDB mock for every test."""
    with mock_aws():
        ensure_tables_exist()
        yield
