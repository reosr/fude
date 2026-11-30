#!/usr/bin/env python3
"""Validate the official-style N5/N4 listening data and referenced assets."""

from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = ROOT / "data" / "jlpt.json"

BLUEPRINT = {
    "N5": {
        "time_minutes": 30,
        "task-based-comprehension": 7,
        "key-point-comprehension": 6,
        "verbal-expressions": 5,
        "quick-response": 6,
    },
    "N4": {
        "time_minutes": 35,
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
EXPECTED_SETS = {"N5": 2, "N4": 2}
NARRATOR_CHOICES = ("一番", "二番", "三番")


def fail(errors: list[str], message: str) -> None:
    errors.append(message)


def strip_ruby(value: str) -> str:
    value = re.sub(r"<rt\b[^>]*>[\s\S]*?</rt>", "", value, flags=re.IGNORECASE)
    return re.sub(r"</?ruby\b[^>]*>", "", value, flags=re.IGNORECASE)


def has_nested_ruby(value: str) -> bool:
    return bool(re.search(r"<ruby\b[^>]*>(?:(?!</ruby>)[\s\S])*<ruby\b", value, re.IGNORECASE))


def local_public_file(url: str) -> Path | None:
    if not url.startswith("/"):
        return None
    path = (ROOT / "public" / url.lstrip("/")).resolve()
    try:
        path.relative_to((ROOT / "public").resolve())
    except ValueError:
        return None
    return path


def validate_question(
    question: dict[str, Any],
    label: str,
    errors: list[str],
    seen_audio_urls: set[str],
) -> None:
    item_type = str(question.get("itemType") or "")
    options = question.get("options") or []
    answer = question.get("answer")

    expected_option_count = OPTION_COUNTS.get(item_type)
    if expected_option_count is None:
        fail(errors, f"{label}: unknown itemType {item_type!r}")
    elif len(options) != expected_option_count:
        fail(
            errors,
            f"{label}: {item_type} requires {expected_option_count} options, found {len(options)}",
        )

    if not isinstance(answer, int) or not 0 <= answer < len(options):
        fail(errors, f"{label}: answer index is outside the options list")

    prompt = str(question.get("question") or "").strip()
    explanation = str(question.get("explanation") or "").strip()
    if not prompt:
        fail(errors, f"{label}: question prompt is empty")
    if not explanation:
        fail(errors, f"{label}: explanation is empty")
    if has_nested_ruby(prompt) or any(has_nested_ruby(str(option)) for option in options):
        fail(errors, f"{label}: nested ruby markup found")
    if prompt.count("<ruby") != prompt.count("</ruby>"):
        fail(errors, f"{label}: unbalanced ruby markup in question")
    for option_index, option in enumerate(options, start=1):
        option_text = str(option)
        if option_text.count("<ruby") != option_text.count("</ruby>"):
            fail(errors, f"{label}: unbalanced ruby markup in option {option_index}")

    audio_url = str(question.get("audioUrl") or "").strip()
    if not audio_url.startswith("/audio/jlpt-official/"):
        fail(errors, f"{label}: audioUrl must use /audio/jlpt-official/")
    elif audio_url in seen_audio_urls:
        fail(errors, f"{label}: duplicate audioUrl {audio_url}")
    else:
        seen_audio_urls.add(audio_url)

    script = question.get("audioScript")
    if not isinstance(script, list) or not script:
        fail(errors, f"{label}: audioScript is missing or empty")
        script = []
    else:
        for segment_index, segment in enumerate(script, start=1):
            segment_text = str(segment.get("text") or segment.get("jp") or "").strip()
            if not segment_text:
                fail(errors, f"{label}: audioScript segment {segment_index} has no text")
            if re.search(r"<ruby\b|<rt\b|<[^>]+>", segment_text, re.IGNORECASE):
                fail(errors, f"{label}: audioScript segment {segment_index} contains markup")
            if not str(segment.get("voice_role") or "").strip():
                fail(errors, f"{label}: audioScript segment {segment_index} has no voice_role")

    first_pause = int(script[0].get("pause_after_ms", 0) or 0) if script else 0
    if item_type == "key-point-comprehension" and first_pause < 5000:
        fail(errors, f"{label}: key-point comprehension needs at least 5000 ms after the spoken question for option reading")

    stimulus = str(question.get("stimulusImage") or "").strip()
    audio_options_only = question.get("audioOptionsOnly") is True

    if item_type == "verbal-expressions":
        if not stimulus.startswith("/images/jlpt/listening/"):
            fail(errors, f"{label}: verbal-expressions requires a local stimulusImage")
        else:
            image_path = local_public_file(stimulus)
            if image_path is None or not image_path.is_file():
                fail(errors, f"{label}: stimulus image does not exist or escapes public/: {stimulus}")
            elif image_path.suffix.lower() == ".svg":
                svg = image_path.read_text(encoding="utf-8")
                if not re.search(r"<svg\b", svg, re.IGNORECASE) or not re.search(r"<path\b", svg, re.IGNORECASE):
                    fail(errors, f"{label}: stimulus SVG is missing its illustration/arrow path")
        if not audio_options_only:
            fail(errors, f"{label}: verbal-expressions must use audio-only answer choices")
        if len(script) != 4:
            fail(errors, f"{label}: verbal-expressions needs a situation/question prompt plus exactly 3 spoken choices")
        else:
            if first_pause < 1500:
                fail(errors, f"{label}: verbal-expressions needs at least 1500 ms after the situation prompt")
            prompt_text = str(script[0].get("text") or "")
            if "何と言いますか" not in prompt_text:
                fail(errors, f"{label}: verbal-expressions audio must include the spoken question 何と言いますか")
            if not all(
                marker in str(script[index + 1].get("text") or "")
                for index, marker in enumerate(NARRATOR_CHOICES)
            ):
                fail(errors, f"{label}: verbal-expressions audio must label choices 一番・二番・三番")

    elif item_type == "quick-response":
        if stimulus:
            fail(errors, f"{label}: quick-response must not use a picture stimulus")
        if not audio_options_only:
            fail(errors, f"{label}: quick-response must use audio-only answer choices")
        if len(script) != 4:
            fail(errors, f"{label}: quick-response needs a prompt plus exactly 3 spoken choices")
        elif first_pause < 1000:
            fail(errors, f"{label}: quick-response needs at least 1000 ms after the prompt")
        elif not all(
            marker in str(script[index + 1].get("text") or "")
            for index, marker in enumerate(NARRATOR_CHOICES)
        ):
            fail(errors, f"{label}: quick-response audio must label choices 一番・二番・三番")

    else:
        if audio_options_only:
            fail(errors, f"{label}: text/picture option questions cannot set audioOptionsOnly")

    option_images = question.get("optionImages")
    if option_images is not None:
        if not isinstance(option_images, list) or len(option_images) != len(options):
            fail(errors, f"{label}: optionImages must match the number of options")
        else:
            for image_index, image_url in enumerate(option_images, start=1):
                if image_url:
                    image_path = local_public_file(str(image_url))
                    if image_path is None or not image_path.is_file():
                        fail(errors, f"{label}: option image {image_index} does not exist: {image_url}")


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
    seen_audio_urls: set[str] = set()

    for level_name, expected_types in BLUEPRINT.items():
        level_data = next(
            (entry for entry in levels if str(entry.get("level", "")).upper() == level_name),
            None,
        )
        if not level_data:
            fail(errors, f"{level_name}: level entry not found")
            continue

        sets = level_data.get("sets") or []
        if len(sets) != EXPECTED_SETS[level_name]:
            fail(errors, f"{level_name}: expected {EXPECTED_SETS[level_name]} full practice sets, found {len(sets)}")
        if not sets:
            fail(errors, f"{level_name}: no practice sets found")
            continue

        for test_set in sets:
            set_id = str(test_set.get("id") or "<missing-id>")
            questions = (test_set.get("sections") or {}).get("listening") or []
            actual_types = Counter(str(q.get("itemType") or "<missing>") for q in questions)
            expected_total = sum(
                count for item_type, count in expected_types.items() if item_type != "time_minutes"
            )
            if len(questions) != expected_total:
                fail(errors, f"{set_id}: expected {expected_total} questions, found {len(questions)}")

            if (test_set.get("listeningFormat") or {}).get("timeLimitMinutes") != expected_types["time_minutes"]:
                fail(errors, f"{set_id}: listening time must be {expected_types['time_minutes']} minutes")

            for item_type, expected_count in expected_types.items():
                if item_type == "time_minutes":
                    continue
                found = actual_types.get(item_type, 0)
                if found != expected_count:
                    fail(errors, f"{set_id}: {item_type} expected {expected_count}, found {found}")

            unexpected_types = set(actual_types) - (set(expected_types) - {"time_minutes"})
            for item_type in sorted(unexpected_types):
                fail(errors, f"{set_id}: unexpected itemType {item_type}")

            for number, question in enumerate(questions, start=1):
                validate_question(
                    question,
                    f"{set_id} listening #{number}",
                    errors,
                    seen_audio_urls,
                )

            total_questions += len(questions)
            counts = ", ".join(
                f"{item_type}={actual_types.get(item_type, 0)}"
                for item_type in expected_types
                if item_type != "time_minutes"
            )
            print(
                f"{level_name} {set_id}: {len(questions)} questions | "
                f"{counts} | {expected_types['time_minutes']} min"
            )

    if errors:
        print(f"\nFAIL: {len(errors)} validation issue(s)")
        for issue in errors:
            print(f"- {issue}")
        return 1

    print(f"\nPASS: {total_questions} listening questions validated.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
