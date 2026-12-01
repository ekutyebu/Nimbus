from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient

from content_service.main import app as content_app
from content_sync.aws_docs_sync import (
    parse_aws_markdown_to_lesson,
    parse_whats_new_rss,
)

SAMPLE_AWS_MD = """# What is Amazon S3?<a name="Welcome"></a>

Amazon Simple Storage Service (Amazon S3) is an object storage service offering industry-leading scalability, data availability, security, and performance.

```bash
aws s3 ls
```
"""

SAMPLE_RSS = """<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>AWS What's New</title>
    <item>
      <title>Amazon S3 introduces new feature</title>
      <link>https://aws.amazon.com/about-aws/whats-new/2026/s3-feature/</link>
      <pubDate>Tue, 01 Dec 2026 12:00:00 GMT</pubDate>
      <description>&lt;p&gt;New S3 capability announced.&lt;/p&gt;</description>
    </item>
  </channel>
</rss>
"""


def test_parse_aws_markdown_to_lesson():
    lesson = parse_aws_markdown_to_lesson(
        markdown=SAMPLE_AWS_MD,
        service="s3",
        lesson_id="s3_official_overview",
        source_url="https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html",
    )
    assert lesson["title"] == "What is Amazon S3?"
    assert lesson["sourceUrl"].startswith("https://docs.aws.amazon.com/")
    assert any(c["type"] == "text" for c in lesson["content"])
    assert any(c["type"] == "code" and "aws s3 ls" in c["code"] for c in lesson["content"])


def test_parse_whats_new_rss():
    items = parse_whats_new_rss(SAMPLE_RSS, limit=5)
    assert len(items) == 1
    assert items[0]["title"] == "Amazon S3 introduces new feature"
    assert items[0]["summary"] == "New S3 capability announced."


def test_content_service_sync_and_whats_new_endpoints():
    client = TestClient(content_app)
    mock_lesson = parse_aws_markdown_to_lesson(
        SAMPLE_AWS_MD,
        service="s3",
        lesson_id="s3_official_overview",
        source_url="https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html",
    )

    with patch("content_service.main.fetch_official_aws_doc", new=AsyncMock(return_value=mock_lesson)):
        res = client.post("/sync/aws-docs?service=s3")
        assert res.status_code == 200
        assert res.json()["syncedLessons"] == ["s3_official_overview"]

    stored = client.get("/lessons/s3_official_overview")
    assert stored.status_code == 200
    assert stored.json()["sourceUrl"] == "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html"

    with patch("content_service.main.fetch_whats_new", new=AsyncMock(return_value=parse_whats_new_rss(SAMPLE_RSS))):
        wn = client.get("/whats-new?limit=5")
        assert wn.status_code == 200
        assert len(wn.json()["items"]) == 1
