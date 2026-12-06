from __future__ import annotations

import re
import defusedxml.ElementTree as ET
from datetime import datetime, timezone
from typing import Any

import httpx

AWS_WHATS_NEW_RSS = "https://aws.amazon.com/about-aws/whats-new/recent/feed/"

OFFICIAL_AWS_SOURCES: dict[str, dict[str, str]] = {
    "s3": {
        "docsUrl": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html",
        "repo": "awsdocs/amazon-s3-user-guide",
        "rawUrl": "https://raw.githubusercontent.com/awsdocs/amazon-s3-user-guide/main/doc_source/Welcome.md",
    },
    "iam": {
        "docsUrl": "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html",
        "repo": "awsdocs/iam-user-guide",
        "rawUrl": "https://raw.githubusercontent.com/awsdocs/iam-user-guide/main/doc_source/introduction.md",
    },
    "lambda": {
        "docsUrl": "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html",
        "repo": "awsdocs/aws-lambda-developer-guide",
        "rawUrl": "https://raw.githubusercontent.com/awsdocs/aws-lambda-developer-guide/main/doc_source/welcome.md",
    },
    "ec2": {
        "docsUrl": "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html",
        "repo": "awsdocs/amazon-ec2-user-guide",
        "rawUrl": "https://raw.githubusercontent.com/awsdocs/amazon-ec2-user-guide/main/doc_source/concepts.md",
    },
    "dynamodb": {
        "docsUrl": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html",
        "repo": "awsdocs/amazon-dynamodb-developer-guide",
        "rawUrl": "https://raw.githubusercontent.com/awsdocs/amazon-dynamodb-developer-guide/main/doc_source/Introduction.md",
    },
    "vpc": {
        "docsUrl": "https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html",
        "repo": "awsdocs/amazon-vpc-user-guide",
        "rawUrl": "https://raw.githubusercontent.com/awsdocs/amazon-vpc-user-guide/main/doc_source/what-is-amazon-vpc.md",
    },
}


def parse_aws_markdown_to_lesson(
    markdown: str,
    service: str,
    lesson_id: str,
    source_url: str,
    roles: list[str] | None = None,
) -> dict[str, Any]:
    """Parse an official AWS Docs Markdown page into a structured Nimbus Lesson dict."""
    title_match = re.search(r"^#\s+(.+)$", markdown, flags=re.MULTILINE)
    title = title_match.group(1).strip() if title_match else f"{service.upper()} Official Guide"
    # Strip AWS doc anchor syntax like <a name="..."></a> or {#id}
    title = re.sub(r"<[^>]+>|\{#[^}]+\}", "", title).strip()

    code_blocks = re.findall(r"```[a-zA-Z0-9_-]*\n(.*?)```", markdown, flags=re.DOTALL)
    clean_body = re.sub(r"```.*?```", "", markdown, flags=re.DOTALL)
    clean_body = re.sub(r"^#.*$", "", clean_body, flags=re.MULTILINE)
    clean_body = re.sub(r"<[^>]+>", "", clean_body)

    paragraphs = [
        re.sub(r"\s+", " ", p).strip()
        for p in clean_body.split("\n\n")
        if len(p.strip()) >= 40
    ]

    content: list[dict[str, Any]] = []
    for para in paragraphs[:3]:
        content.append({"type": "text", "text": para})

    for code in code_blocks[:1]:
        stripped = code.strip()
        if stripped:
            content.append({"type": "code", "code": stripped})

    if not content:
        content.append({"type": "text", "text": f"Official AWS {service.upper()} documentation summary."})

    return {
        "lessonId": lesson_id,
        "title": title,
        "service": service,
        "roles": roles or ["solutions_architect", "cloud_engineer"],
        "durationSeconds": 180,
        "difficulty": "medium",
        "xpReward": 75,
        "isAdventure": False,
        "sourceUrl": source_url,
        "lastVerifiedAt": datetime.now(timezone.utc).isoformat(),
        "content": content,
    }


def parse_whats_new_rss(xml_text: str, limit: int = 10) -> list[dict[str, str]]:
    """Parse AWS What's New RSS XML into clean announcement items."""
    root = ET.fromstring(xml_text)
    items: list[dict[str, str]] = []
    for item_el in root.findall("./channel/item")[:limit]:
        title = (item_el.findtext("title") or "").strip()
        link = (item_el.findtext("link") or "").strip()
        pub_date = (item_el.findtext("pubDate") or "").strip()
        desc = re.sub(r"<[^>]+>", "", (item_el.findtext("description") or "")).strip()
        items.append(
            {
                "title": title,
                "link": link,
                "publishedAt": pub_date,
                "summary": desc[:240],
            }
        )
    return items


async def fetch_official_aws_doc(service: str) -> dict[str, Any] | None:
    """Fetch official Markdown from @awsdocs on GitHub and convert to a Lesson."""
    meta = OFFICIAL_AWS_SOURCES.get(service)
    if not meta:
        return None
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(meta["rawUrl"])
        if resp.status_code != 200:
            return None
        return parse_aws_markdown_to_lesson(
            markdown=resp.text,
            service=service,
            lesson_id=f"{service}_official_overview",
            source_url=meta["docsUrl"],
        )


async def fetch_whats_new(limit: int = 10) -> list[dict[str, str]]:
    """Fetch latest AWS What's New announcements via official RSS."""
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(AWS_WHATS_NEW_RSS)
        if resp.status_code != 200:
            return []
        return parse_whats_new_rss(resp.text, limit=limit)
