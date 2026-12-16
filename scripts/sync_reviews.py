
sync_reviews.py
100%
#!/usr/bin/env python3
"""
Syncs Google Business Profile reviews into data/reviews.json using the
Google Places API (New). Merges newly fetched reviews with existing ones so
older reviews are never lost when Google returns up to 5 reviews per call.

Environment variables:
  GOOGLE_PLACES_API_KEY  Required. Your Google Cloud API key (stored in GitHub Secrets).
  GOOGLE_PLACE_ID        Optional. Defaults to Fill Decorating Services Place ID.
"""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

DEFAULT_PLACE_ID = "ChIJ8xgZ3gBhd0gRHOJH79js7NI"
REPO_ROOT = Path(__file__).resolve().parent.parent
REVIEWS_FILE = REPO_ROOT / "data" / "reviews.json"

FIELD_MASK = ",".join([
    "rating",
    "userRatingCount",
    "reviews.authorAttribution.displayName",
    "reviews.rating",
    "reviews.publishTime",
    "reviews.text.text",
    "reviews.originalText.text",
])


def format_month_year(iso_timestamp: str) -> str:
    if not iso_timestamp:
        return ""
    cleaned = iso_timestamp.replace("Z", "+00:00")
    try:
        dt = datetime.fromisoformat(cleaned)
        return dt.strftime("%B %Y")
    except ValueError:
        return ""


def clean_text(raw: str) -> str:
    # Collapse excess whitespace/newlines into clean readable prose
    return re.sub(r"\s+", " ", (raw or "").strip())


def fetch_google_place(api_key: str, place_id: str) -> dict:
    url = f"https://places.googleapis.com/v1/places/{place_id}"
    req = urllib.request.Request(
        url,
        headers={
            "Content-Type": "application/json",
            "X-Goog-Api-Key": api_key,
            "X-Goog-FieldMask": FIELD_MASK,
        },
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Google Places API error HTTP {exc.code}: {body}") from exc


def parse_google_reviews(payload: dict) -> tuple[str | None, int | None, list[dict]]:
    rating_val = payload.get("rating")
    rating_str = f"{float(rating_val):.1f}" if rating_val is not None else None

    count_val = payload.get("userRatingCount")
    total_count = int(count_val) if count_val is not None else None

    parsed: list[dict] = []
    for raw in payload.get("reviews") or []:
        author = (
            (raw.get("authorAttribution") or {}).get("displayName") or ""
        ).strip()
        text_obj = raw.get("originalText") or raw.get("text") or {}
        text = clean_text(text_obj.get("text") or "")
        # Skip star-only ratings with no written comment (they still count in totalCount)
        if not author or not text:
            continue

        parsed.append({
            "author": author,
            "rating": max(1, min(5, int(raw.get("rating") or 5))),
            "date": format_month_year(raw.get("publishTime") or ""),
            "text": text,
            "_sort_time": raw.get("publishTime") or "",
        })

    # Newest first among newly returned Google reviews
    parsed.sort(key=lambda r: r["_sort_time"], reverse=True)
    for item in parsed:
        item.pop("_sort_time", None)

    return rating_str, total_count, parsed


def merge_reviews(existing_data: dict, payload: dict) -> dict:
    rating_str, total_count, incoming = parse_google_reviews(payload)

    existing_items = list(existing_data.get("items") or [])
    by_author = {
        (item.get("author") or "").strip().lower(): idx
        for idx, item in enumerate(existing_items)
    }

    new_items: list[dict] = []
    for rev in incoming:
        key = rev["author"].strip().lower()
        if key in by_author:
            # Refresh existing entry in place (e.g. if reviewer edited text/rating)
            idx = by_author[key]
            existing_date = existing_items[idx].get("date") or ""
            existing_items[idx] = {
                "author": rev["author"],
                "rating": rev["rating"],
                "date": rev["date"] or existing_date,
                "text": rev["text"],
            }
        else:
            new_items.append(rev)

    merged_items = new_items + existing_items

    updated = {
        "rating": rating_str or existing_data.get("rating", "5.0"),
        "totalCount": total_count if total_count is not None else existing_data.get("totalCount", len(merged_items)),
        "googleReviewsUrl": existing_data.get(
            "googleReviewsUrl",
            "https://maps.app.goo.gl/2YATxN795cZgjXQq9",
        ),
        "items": merged_items,
    }
    return updated


def main() -> int:
    api_key = os.environ.get("GOOGLE_PLACES_API_KEY", "").strip()
    place_id = os.environ.get("GOOGLE_PLACE_ID", DEFAULT_PLACE_ID).strip() or DEFAULT_PLACE_ID

    if not api_key:
        print(
            "GOOGLE_PLACES_API_KEY is not set. Add it in GitHub: "
            "Settings -> Secrets and variables -> Actions -> New repository secret.",
            file=sys.stderr,
        )
        return 1

    if REVIEWS_FILE.exists():
        existing_data = json.loads(REVIEWS_FILE.read_text(encoding="utf-8"))
    else:
        existing_data = {"rating": "5.0", "totalCount": 0, "items": []}

    payload = fetch_google_place(api_key, place_id)
    updated_data = merge_reviews(existing_data, payload)

    old_serialized = json.dumps(existing_data, indent=2, ensure_ascii=False) + "\n"
    new_serialized = json.dumps(updated_data, indent=2, ensure_ascii=False) + "\n"

    if old_serialized == new_serialized:
        print("No new Google review changes detected.")
        return 0

    REVIEWS_FILE.write_text(new_serialized, encoding="utf-8")
    print(
        f"Updated {REVIEWS_FILE.name}: rating={updated_data['rating']}, "
        f"totalCount={updated_data['totalCount']}, storedReviews={len(updated_data['items'])}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
Displaying sync_reviews.py.
