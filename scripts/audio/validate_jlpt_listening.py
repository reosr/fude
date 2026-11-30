#!/usr/bin/env python3
"""Validate the official-style N5/N4 listening blueprint in data/jlpt.json."""

from __future__ import annotations

import json
import sys
from collections import Counter
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = ROOT / "data" / "jlpt.json"

BLUEPRINT = {
    "N5": {
        "task-based-comprehension": 7,
        "key-point-comprehension": 6,
        "verbal-expressions": 5,
        "quick-response": 6,
    },
    "N4": {
        "task-based-comprehension": 8,
        "key-point-comprehension": 7,
        "verbal-expressions": 5,
        "quick-response": 8,
    },
}
OPTION_COUNTS = {
    "task-based-comprehension": 4,
    "key-point-comprehension": 4,
    "verbal-expressions": 3,
    "quick-response": 3,
}


def fail(errors: list[str], message: str) -> None:
    errors.append(message)


def main() -> int:
    if not DATA_PATH.is_file():
        print(f"ERROR: missing {DATA_PATH}")
        return 1

    try:
        levels: list[dict[str, Any]] = json.loads(DATA_PATH.read_text(encoding="utf-8-sig"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: cannot read jlpt.json: {exc}")
        return 1

    errors: list[str] = []
    total_questions = 0

    for level_name, expected_types in BLUEPRINT.items():
        level_data = next(
            (entry for entry in levels if str(entry.get("level", "")).upper() == level_name),
            None,
        )
        if not level_data:
            fail(errors, f"{level_name}: level entry not found")
            continue

        sets = level_data.get("sets") or []
        if not sets:
            fail(errors, f"{level_name}: no practice sets found")
            continue

        for test_set in sets:
            set_id = str(test_set.get("id") or "<missing-id>")
            questions = (test_set.get("sections") or {}).get("listening") or []
            actual_types = Counter(str(q.get("itemType") or "<missing>") for q in questions)

            if len(questions) != sum(expected_types.values()):
                fail(
                    errors,
                    f"{set_id}: expected {sum(expected_types.values())} questions, found {len(questions)}",
                )

            for item_type, expected_count in expected_types.items():
                found = actual_types.get(item_type, 0)
                if found != expected_count:
                    fail(
                        errors,
                        f"{set_id}: {item_type} expected {expected_count}, found {found}",
                    )

            unexpected_types = set(actual_types) - set(expected_types)
            for item_type in sorted(unexpected_types):
                fail(errors, f"{set_id}: unexpected itemType {item_type}")

            for number, question in enumerate(questions, start=1):
                label = f"{set_id} listening #{number}"
                item_type = str(question.get("itemType") or "")
                options = question.get("options") or []
                answer = question.get("answer")

                expected_option_count = OPTION_COUNTS.get(item_type)
                if expected_option_count and len(options) != expected_option_count:
                    fail(
                        errors,
                        f"{label}: {item_type} requires {expected_option_count} options, found {len(options)}",
                    )

                if not isinstance(answer, int) or not 0 <= answer < len(options):
                    fail(errors, f"{label}: answer index is outside the options list")

                if not str(question.get("question") or "").strip():
                    fail(errors, f"{label}: question prompt is empty")
                if not str(question.get("explanation") or "").strip():
                    fail(errors, f"{label}: explanation is empty")

                audio_url = str(question.get("audioUrl") or "").strip()
                if not audio_url.startswith("/audio/"):
                    fail(errors, f"{label}: audioUrl must be an app-local /audio/ path")

                script = question.get("audioScript")
                if not isinstance(script, list) or not script:
                    fail(errors, f"{label}: audioScript is missing or empty")
                else:
                    for segment_index, segment in enumerate(script, start=1):
                        segment_text = str(segment.get("text") or segment.get("jp") or "").strip()
                        if not segment_text:
                            fail(errors, f"{label}: audioScript segment {segment_index} has no text")

                stimulus = str(question.get("stimulusImage") or "").strip()
                if item_type == "verbal-expressions":
                    if not stimulus.startswith("/images/jlpt/listening/"):
                        fail(errors, f"{label}: verbal-expressions requires a local stimulusImage")
                    else:
                        image_path = ROOT / "public" / stimulus.lstrip("/")
                        if not image_path.is_file():
                            fail(errors, f"{label}: stimulus image does not exist: {image_path.relative_to(ROOT)}")
                    if question.get("audioOptionsOnly") is not True:
                        fail(errors, f"{label}: verbal-expressions must use audio-only answer choices")
                elif item_type == "quick-response":
                    if stimulus:
                        fail(errors, f"{label}: quick-response must not use a picture stimulus")
                    if question.get("audioOptionsOnly") is not True:
                        fail(errors, f"{label}: quick-response must use audio-only answer choices")

                option_images = question.get("optionImages")
                if option_images is not None:
                    if not isinstance(option_images, list) or len(option_images) != len(options):
                        fail(errors, f"{label}: optionImages must match the number of options")
                    else:
                        for image_index, image_url in enumerate(option_images, start=1):
                            if image_url:
                                image_path = ROOT / "public" / str(image_url).lstrip("/")
                                if not image_path.is_file():
                                    fail(
                                        errors,
                                        f"{label}: option image {image_index} does not exist: {image_path.relative_to(ROOT)}",
                                    )

            total_questions += len(questions)
            counts = ", ".join(
                f"{item_type}={actual_types.get(item_type, 0)}"
                for item_type in expected_types
            )
            print(f"{level_name} {set_id}: {len(questions)} questions | {counts}")

    if errors:
        print(f"\nFAIL: {len(errors)} validation issue(s)")
        for issue in errors:
            print(f"- {issue}")
        return 1

    print(f"\nPASS: {total_questions} listening questions validated.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
