#!/usr/bin/env python3
"""Generate Fude MP3 audio from audio-manifest.json using the local Qwen3-TTS API (QC v2).

Safe defaults:
- dry-run unless --execute is supplied;
- existing audio without a Qwen state record is skipped unless --force is supplied;
- per-item, per-role voice assignments are persisted separately and are random
  without immediate repeats for each role;
- successful items are fingerprinted after each write so an interrupted batch can resume;
- audio is never cut at the first long silence; internal pauses are preserved;
- Japanese Whisper verification is enabled by default and fails closed if unavailable.

The MioTTS generator, config, state and report are not modified by this script.
"""
from __future__ import annotations

import argparse
import difflib
import hashlib
import io
import json
import math
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from array import array
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
DEFAULT_MANIFEST = ROOT / "audio-manifest.json"
DEFAULT_CONFIG = ROOT / "scripts" / "audio" / "voice-presets-qwen-conversation.json"
DEFAULT_STATE = ROOT / "audio-generation-state-qwen.json"
DEFAULT_REPORT = ROOT / "audio-generation-report-qwen.json"
DEFAULT_API_URL = "http://127.0.0.1:8765"
DEFAULT_ROLE = "teen_female"

# Quality control for short items (single words / kana).
SMALL_KANA = set("ゃゅょゎぁぃぅぇぉャュョヮァィゥェォ")
END_PUNCT = "。！？!?.…"
PAUSE_PUNCT = "、,。"
SEC_PER_MORA = 0.17
MAX_RATIO = 1.5
MIN_RATIO = 0.65
MAX_INTERNAL_GAP = 0.15
EDGE_PAD = 0.18


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def read_json(path: Path) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8-sig"))
    except FileNotFoundError:
        raise FileNotFoundError(f"File not found: {path}") from None
    except json.JSONDecodeError as exc:
        raise ValueError(f"Invalid JSON in {path}: {exc}") from exc


def write_json_atomic(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temp_path = path.with_name(path.name + ".tmp")
    temp_path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    temp_path.replace(path)


def stable_hash(value: Any) -> str:
    packed = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(packed.encode("utf-8")).hexdigest()


def spoken_text(item: dict[str, Any]) -> str:
    """For vocab, use the kana filename stem when it is a valid kana reading."""
    text = str(item.get("text") or "").strip()
    if item.get("category") == "vocab" and text:
        stem = Path(str(item.get("output") or "")).stem
        if stem and all(0x3041 <= ord(c) <= 0x30FF or c == "ー" for c in stem):
            return stem
    return text


def item_segments(item: dict[str, Any], default_role: str = DEFAULT_ROLE) -> list[dict[str, Any]]:
    """Normalize both single-text items and multi-segment conversations."""
    fallback_role = str(item.get("voice_role") or default_role)
    segments = item.get("segments")
    if isinstance(segments, list) and segments:
        normalized: list[dict[str, Any]] = []
        for segment in segments:
            if not isinstance(segment, dict) or not str(segment.get("text") or "").strip():
                continue
            part = dict(segment)
            part["voice_role"] = str(part.get("voice_role") or fallback_role)
            part["pause_after_ms"] = int(part.get("pause_after_ms", 0) or 0)
            normalized.append(part)
        return normalized

    text = spoken_text(item)
    if not text:
        return []
    return [{
        "text": text,
        "voice_role": fallback_role,
        "pause_after_ms": 0,
    }]


def mora_count(text: str) -> int:
    count = 0
    for ch in text:
        if ch in SMALL_KANA:
            continue
        if 0x3041 <= ord(ch) <= 0x30FF:
            count += 1
        elif 0x3400 <= ord(ch) <= 0x9FFF:
            # Conservative fallback when kana reading conversion is unavailable.
            count += 2
        elif ch.isalnum():
            count += 2
    return max(count, 1)


def analyze_wav(wav_data: bytes) -> dict[str, Any] | None:
    """Measure speech and internal silence; return speech trimmed with EDGE_PAD."""
    with wave.open(io.BytesIO(wav_data), "rb") as handle:
        rate = handle.getframerate()
        channels = handle.getnchannels()
        width = handle.getsampwidth()
        frames = handle.readframes(handle.getnframes())
    if width != 2:
        return None
    samples = array("h")
    samples.frombytes(frames)
    if channels > 1:
        samples = samples[::channels]
    win = max(1, int(rate * 0.01))
    rms = []
    for i in range(0, len(samples) - win + 1, win):
        chunk = samples[i:i + win]
        rms.append(math.sqrt(sum(x * x for x in chunk) / win))
    if not rms or max(rms) < 50:
        return None
    threshold = max(max(rms) * 0.06, 20.0)
    voiced = [i for i, value in enumerate(rms) if value > threshold]
    if not voiced:
        return None
    first, last = voiced[0], voiced[-1]
    max_gap = run = 0
    for value in rms[first:last + 1]:
        if value <= threshold:
            run += 1
            max_gap = max(max_gap, run)
        else:
            run = 0
    start = max(0, int((first * win / rate - EDGE_PAD) * rate))
    end = min(len(samples), int(((last + 1) * win / rate + EDGE_PAD) * rate))
    out = io.BytesIO()
    with wave.open(out, "wb") as writer:
        writer.setnchannels(1)
        writer.setsampwidth(2)
        writer.setframerate(rate)
        writer.writeframes(samples[start:end].tobytes())
    return {
        "speech_seconds": (last - first + 1) * win / rate,
        "max_gap_seconds": max_gap * win / rate,
        "trimmed_wav": out.getvalue(),
    }




def build_verifier(model_name: str):
    """Build a strict Japanese ASR verifier; fail closed if dependencies are missing."""
    try:
        from faster_whisper import WhisperModel
        import pykakasi
    except ImportError as exc:
        raise RuntimeError(
            "Japanese audio verification is enabled but requires faster-whisper and pykakasi. "
            "Install them in the Qwen TTS Python environment before generating."
        ) from exc

    try:
        model = WhisperModel(model_name, device="cuda", compute_type="float16")
    except Exception as exc:  # noqa: BLE001
        print(f"WARNING: Whisper on GPU failed ({exc}); using CPU (slower).")
        model = WhisperModel(model_name, device="cpu", compute_type="int8")

    kks = pykakasi.kakasi()

    def to_hira(text: str) -> str:
        # Remove punctuation/spacing, transliterate kanji/katakana, then normalize
        # katakana to hiragana so ASR and source can be compared phonetically.
        # Normalize full-width Arabic digits.
        text = "".join(
            chr(ord(ch) - 0xFEE0)
            if 0xFF10 <= ord(ch) <= 0xFF19 else ch
            for ch in text
        )

        # Convert Arabic numerals to Japanese numeral kanji before
        # phonetic comparison: 3?15? -> ?????, 10? -> ??.
        digit_kanji = "\u96f6\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d"
        large_units = (
            "", "\u4e07", "\u5104", "\u5146", "\u4eac"
        )

        def under_10000(value: int) -> str:
            result = []
            for base, unit in (
                (1000, "\u5343"),
                (100, "\u767e"),
                (10, "\u5341"),
                (1, ""),
            ):
                digit, value = divmod(value, base)
                if not digit:
                    continue
                if base == 1 or digit != 1:
                    result.append(digit_kanji[digit])
                if unit:
                    result.append(unit)
            return "".join(result)

        def number_to_kanji(token: str) -> str:
            # Keep leading-zero codes as individual spoken digits.
            if len(token) > 1 and token.startswith("0"):
                return "".join(digit_kanji[int(ch)] for ch in token)

            value = int(token)
            if value == 0:
                return digit_kanji[0]

            if value >= 10000 ** len(large_units):
                return token

            result = []
            for index in range(len(large_units) - 1, -1, -1):
                group = (value // (10000 ** index)) % 10000
                if not group:
                    continue

                if index > 0 and group == 1:
                    group_text = digit_kanji[1]
                else:
                    group_text = under_10000(group)

                result.append(group_text + large_units[index])

            return "".join(result)

        # Whisper often writes spoken thousands with grouping commas (for example, 1,000円).
        # Remove only conventional 3-digit grouping commas before numeric normalization.
        text = re.sub(r"(?<=\d),(?=\d{3}(?:\D|$))", "", text)

        # Handle decimal notation before integer notation.
        def normalize_decimal(match):
            whole = number_to_kanji(match.group(1))
            fraction = "".join(
                digit_kanji[int(ch)] for ch in match.group(2)
            )
            return whole + "\u70b9" + fraction

        text = re.sub(
            r"(?<![A-Za-z0-9])([0-9]+)\.([0-9]+)(?![A-Za-z0-9])",
            normalize_decimal,
            text,
        )

        text = re.sub(
            r"(?<![A-Za-z0-9])[0-9]+(?![A-Za-z0-9])",
            lambda match: number_to_kanji(match.group(0)),
            text,
        )
        # Whisper may render the common spoken phrase "そのあと" as "その後".
        # pykakasi can choose the less suitable reading のち in this context,
        # so canonicalize this phrase before phonetic comparison.
        text = text.replace("その後", "そのあと")
        text = re.sub(r"\u7a93[\s?\uFF1F\u3001,\u3002]*\u5916", "\u307e\u3069\u305d\u3068", text)
        # At sentence starts, Whisper may write the temporal phrase "きょうは" as "今日は".
        # Prefer the temporal reading when the phrase continues into a clause (not a greeting).
        # Whisper sometimes inserts spaces between words ("今日 は"), so allow whitespace.
        text = re.sub(r"今日\s*は(?=[^、,。！？!?])", "きょうは", text)
        # Resolve the intended kotoshi reading before pykakasi conversion.
        text = re.sub(r"\u4eca\u5e74\s*は(?=[^\u3001,\u3002\uff01\uff1f!?])", "\u3053\u3068\u3057\u306f", text)

        # Normalize Whisper Celsius notation to Japanese degree notation.
        text = text.replace("\u2103", "\u5ea6")
        text = "".join(ch for ch in text if ch.isalnum() or ch == "ー")
        # pykakasi can pick wrong readings for a few set phrases in this corpus
        # (especially after punctuation is stripped); canonicalize to the spoken
        # reading before transliteration.
        text = (
            text.replace("ご飯", "ごはん")
            .replace("白も", "しろも")
            .replace("今作", "いまつく")
            .replace("髪切", "かみき")
            .replace("でしょう", "でしょ")
            .replace("ましょう", "ましょ")
        )
        # Whisper sometimes transcribes the Japanese interjection "ええ" as a
        # lone Latin "A" between kana (e.g. "2番 A 帰りましょう").
        text = re.sub(r"(?<![A-Za-z])A(?![A-Za-z])", "ええ", text)
        # Normalize Japanese answer labels and Arabic-digit transcripts.
        number_labels = {
            "\u4e00\u756a": "\u3044\u3061\u3070\u3093",
            "1\u756a": "\u3044\u3061\u3070\u3093",
            "\u4e8c\u756a": "\u306b\u3070\u3093",
            "2\u756a": "\u306b\u3070\u3093",
            "2\u3070\u3093": "\u306b\u3070\u3093",
            "\u4e09\u756a": "\u3055\u3093\u3070\u3093",
            "3\u756a": "\u3055\u3093\u3070\u3093",
            "\u56db\u756a": "\u3088\u3093\u3070\u3093",
            "4\u756a": "\u3088\u3093\u3070\u3093",
            "\u4e94\u756a": "\u3054\u3070\u3093",
            "5\u756a": "\u3054\u3070\u3093",
            "\u516d\u756a": "\u308d\u304f\u3070\u3093",
            "6\u756a": "\u308d\u304f\u3070\u3093",
            "\u4e03\u756a": "\u306a\u306a\u3070\u3093",
            "7\u756a": "\u306a\u306a\u3070\u3093",
            "\u516b\u756a": "\u306f\u3061\u3070\u3093",
            "8\u756a": "\u306f\u3061\u3070\u3093",
            "\u4e5d\u756a": "\u304d\u3085\u3046\u3070\u3093",
            "9\u756a": "\u304d\u3085\u3046\u3070\u3093",
            "\u5341\u756a": "\u3058\u3085\u3046\u3070\u3093",
            "10\u756a": "\u3058\u3085\u3046\u3070\u3093",
            # Whisper may transcribe spoken answer labels as circled numerals.
            "\u2460": "\u3044\u3061\u3070\u3093",
            "\u2461": "\u306b\u3070\u3093",
            "\u2462": "\u3055\u3093\u3070\u3093",
            "\u2463": "\u3088\u3093\u3070\u3093",
            "\u2464": "\u3054\u3070\u3093",
            "\u2465": "\u308d\u304f\u3070\u3093",
            "\u2466": "\u306a\u306a\u3070\u3093",
            "\u2467": "\u306f\u3061\u3070\u3093",
            "\u2468": "\u304d\u3085\u3046\u3070\u3093",
            "\u2469": "\u3058\u3085\u3046\u3070\u3093",
        }
        for japanese, kana in number_labels.items():
            text = text.replace(japanese, kana)

        hira = "".join(part["hira"] for part in kks.convert(text))
        return "".join(
            chr(ord(ch) - 0x60) if 0x30A1 <= ord(ch) <= 0x30F6 else ch
            for ch in hira
        )

    def verify(wav_data: bytes, expected_text: str) -> dict[str, Any]:
        fd, name = tempfile.mkstemp(suffix=".wav")
        os.close(fd)
        try:
            Path(name).write_bytes(wav_data)
            segments, _ = model.transcribe(
                name,
                language="ja",
                beam_size=5,
                condition_on_previous_text=False,
                vad_filter=False,
            )
            heard_text = "".join(seg.text for seg in segments)
        finally:
            Path(name).unlink(missing_ok=True)

        expected = to_hira(expected_text)
        heard = to_hira(heard_text)
        similarity = difflib.SequenceMatcher(
            None, expected, heard, autojunk=False
        ).ratio() if expected else 0.0

        # A high whole-sentence score alone can hide a missing final particle or
        # word. Require the final two kana of ordinary-length targets to be heard.
        required_tail = min(2, len(expected)) if len(expected) >= 3 else 0
        tail_ok = True if required_tail == 0 else heard.endswith(expected[-required_tail:])
        return {
            "similarity": similarity,
            "tail_ok": tail_ok,
            "heard_text": heard_text,
            "expected_normalized": expected,
            "heard_normalized": heard,
        }

    # Reuse the same reading conversion for duration estimation, including kanji.
    verify.normalize_text = to_hira  # type: ignore[attr-defined]
    return verify


def http_json(url: str, *, method: str = "GET", payload: dict[str, Any] | None = None,
              timeout: float = 30.0) -> dict[str, Any]:
    data = None
    headers = {"Accept": "application/json"}
    if payload is not None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json; charset=utf-8"
    request = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read()
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:1000]
        raise RuntimeError(f"HTTP {exc.code} from {url}: {detail}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Cannot reach {url}: {exc.reason}") from exc
    try:
        parsed = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise RuntimeError(f"Expected JSON from {url}, received an invalid response") from exc
    if not isinstance(parsed, dict):
        raise RuntimeError(f"Expected a JSON object from {url}")
    return parsed


def request_qwen_wav(base_url: str, text: str, voice_id: str, timeout: float,
                     seed_offset: int = 0) -> tuple[bytes, dict[str, Any]]:
    """POST UTF-8 JSON to Qwen and return the raw WAV response bytes."""
    payload: dict[str, Any] = {"voice": voice_id, "input": text}
    if seed_offset:
        payload["seed_offset"] = int(seed_offset)
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    request = urllib.request.Request(
        f"{base_url}/v1/audio/speech",
        data=body,
        headers={
            "Accept": "audio/wav",
            "Content-Type": "application/json; charset=utf-8",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            wav_data = response.read()
            response_info = {
                "voice_id": response.headers.get("X-Voice-ID", voice_id),
                "duration_header": response.headers.get("X-Audio-Duration"),
                "sample_rate_header": response.headers.get("X-Audio-Sample-Rate"),
                "http_status": response.status,
            }
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:1200]
        raise RuntimeError(f"Qwen API HTTP {exc.code}: {detail}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Cannot reach Qwen API: {exc.reason}") from exc

    if len(wav_data) < 44 or wav_data[:4] != b"RIFF" or wav_data[8:12] != b"WAVE":
        raise RuntimeError("Qwen API response was not a valid WAV file")
    try:
        with wave.open(io.BytesIO(wav_data), "rb") as handle:
            if handle.getframerate() <= 0 or handle.getnframes() <= 0:
                raise RuntimeError("Qwen returned an empty/invalid WAV stream")
            duration = handle.getnframes() / float(handle.getframerate())
            response_info["sample_rate"] = handle.getframerate()
            response_info["duration_seconds"] = round(duration, 3)
    except (wave.Error, ZeroDivisionError) as exc:
        raise RuntimeError(f"Could not inspect Qwen WAV response: {exc}") from exc

    # Basic safety check; the short-item quality path performs stricter checks below.
    max_reasonable_seconds = max(8.0, len(text) * 0.75)
    if duration > max_reasonable_seconds:
        raise RuntimeError(
            f"Suspiciously long Qwen result: {duration:.1f}s for {len(text)} input characters "
            f"(limit {max_reasonable_seconds:.1f}s). Output was rejected, not saved."
        )
    return wav_data, response_info


def normalize_base_url(value: str) -> str:
    return value.strip().rstrip("/")


def resolve_output_path(output: str, output_root: Path = PUBLIC) -> Path:
    """Resolve an output under the selected root, preserving manifest subfolders."""
    relative = Path(str(output).replace("\\", "/"))
    if relative.is_absolute() or ".." in relative.parts:
        raise ValueError(f"Unsafe manifest output path: {output!r}")
    root = output_root.resolve()
    destination = (root / relative).resolve()
    try:
        destination.relative_to(root)
    except ValueError:
        raise ValueError(f"Output path escapes selected output root: {output!r}") from None
    if destination.suffix.lower() != ".mp3":
        raise ValueError(f"Expected an MP3 output path, got: {output!r}")
    return destination


def validate_voice_config(config: dict[str, Any]) -> dict[str, list[str]]:
    pools = config.get("voice_by_role")
    if not isinstance(pools, dict) or not pools:
        raise ValueError("Qwen config must contain a non-empty voice_by_role object")
    normalized: dict[str, list[str]] = {}
    seen_ids: set[str] = set()
    for role, values in pools.items():
        minimum = 1 if str(role) == "narrator" else 2
        if not isinstance(values, list) or len(values) < minimum:
            requirement = "at least one" if minimum == 1 else "at least two"
            raise ValueError(f"Role {role!r} must have {requirement} Qwen voice IDs")
        voice_ids = [str(value).strip() for value in values]
        if any(not value for value in voice_ids) or len(set(voice_ids)) != len(voice_ids):
            raise ValueError(f"Role {role!r} contains an empty or duplicate voice ID")
        normalized[str(role)] = voice_ids
        seen_ids.update(voice_ids)
    return normalized


def conversation_group_key(item: dict[str, Any], line_suffix_regex: str = r"[-_]l\d+$") -> str:
    """Return a stable conversation key.

    Multi-segment manifest entries are already a complete conversation. For
    separately stored lesson/dialogue lines such as ``...-a01-l01.mp3`` and
    ``...-a01-l02.mp3``, strip the final line number so all lines share the
    same voice assignment. Other files remain their own conversation.
    """
    output = str(item.get("output") or "").replace("\\", "/").strip("/")
    if output:
        path = Path(output)
        parent = path.parent.as_posix()
        stem = path.stem
        try:
            grouped_stem = re.sub(line_suffix_regex, "", stem, flags=re.IGNORECASE)
        except re.error as exc:
            raise ValueError(f"Invalid rotation.line_suffix_regex: {exc}") from exc
        if not grouped_stem:
            grouped_stem = stem
        return f"{parent}/{grouped_stem}" if parent not in ("", ".") else grouped_stem

    return str(item.get("id") or "unknown-item")


def load_or_create_voice_assignments(
    manifest: dict[str, Any], config: dict[str, Any], assignment_path: Path,
    default_role: str,
) -> dict[str, dict[str, str]]:
    """Persist rotating voice choices per conversation and role.

    Every item in one conversation receives the same voice for a given role.
    A voice is not reused for that role until every voice in its configured pool
    has been used once. Conversation groups are ordered by first appearance.
    """
    pools = validate_voice_config(config)
    rotation = config.get("rotation") or {}
    if rotation.get("mode") not in ("random_non_repeating", "random_cycle"):
        raise ValueError("rotation.mode must be 'random_non_repeating' or 'random_cycle'")
    if rotation.get("scope") != "conversation":
        raise ValueError("rotation.scope must be 'conversation'")
    line_suffix_regex = str(rotation.get("line_suffix_regex") or r"[-_]l\d+$")

    saved_groups: dict[str, Any] = {}
    saved_group_by_item: dict[str, Any] = {}
    saved_items: dict[str, Any] = {}
    saved_last_by_role: dict[str, Any] = {}
    if assignment_path.is_file():
        existing = read_json(assignment_path)
        if not isinstance(existing, dict):
            raise ValueError(f"Unexpected voice assignment file structure: {assignment_path}")
        # Never reuse the older manifest-item assignment schema: it allowed
        # a character's voice to change between separate dialogue line files.
        if existing.get("scope") == "conversation" and isinstance(existing.get("groups"), dict):
            saved_groups = existing["groups"]
            if isinstance(existing.get("group_by_item"), dict):
                saved_group_by_item = existing["group_by_item"]
            if isinstance(existing.get("items"), dict):
                saved_items = existing["items"]
            if isinstance(existing.get("last_by_role"), dict):
                saved_last_by_role = existing["last_by_role"]

    group_order: list[str] = []
    roles_by_group: dict[str, list[str]] = {}
    items_by_group: dict[str, list[str]] = {}
    item_to_group: dict[str, str] = {}

    for index, item in enumerate(manifest.get("items", []), start=1):
        item_id = str(item.get("id") or item.get("output") or f"item-{index}")
        if item_id in item_to_group:
            raise ValueError(f"Duplicate manifest item ID: {item_id}")

        group_key = conversation_group_key(item, line_suffix_regex)
        if group_key not in roles_by_group:
            group_order.append(group_key)
            roles_by_group[group_key] = []
            items_by_group[group_key] = []
        item_to_group[item_id] = group_key
        items_by_group[group_key].append(item_id)

        for part in item_segments(item, default_role):
            role = str(part.get("voice_role") or item.get("voice_role") or default_role)
            if role not in pools:
                raise ValueError(
                    f"No Qwen voice pool configured for role {role!r} "
                    f"in manifest item {item_id!r} (conversation {group_key!r})"
                )
            if role not in roles_by_group[group_key]:
                roles_by_group[group_key].append(role)

    rng = random.SystemRandom()
    group_assignments: dict[str, dict[str, str]] = {}
    last_by_role: dict[str, str] = {}
    used_by_role: dict[str, set[str]] = {}
    reassigned = 0

    for group_key in group_order:
        old_group = saved_groups.get(group_key, {})
        if not isinstance(old_group, dict):
            old_group = {}

        current: dict[str, str] = {}
        for role in roles_by_group[group_key]:
            options = pools[role]
            used = used_by_role.setdefault(role, set())

            # Start a fresh rotation only after every configured voice has had
            # a turn. Avoid carrying the last voice straight into the new cycle.
            if len(used) >= len(options):
                used.clear()

            previous = last_by_role.get(role)
            selected = old_group.get(role)
            if selected not in options or selected in used or selected == previous:
                candidates = [voice_id for voice_id in options if voice_id not in used]
                if len(candidates) > 1 and previous in candidates:
                    candidates.remove(previous)
                selected = rng.choice(candidates)
                if role in old_group:
                    reassigned += 1

            current[role] = selected
            used.add(selected)
            last_by_role[role] = selected
        group_assignments[group_key] = current

    item_assignments: dict[str, dict[str, str]] = {}
    for item_id, group_key in item_to_group.items():
        item_assignments[item_id] = dict(group_assignments[group_key])

    # Keep assignments from other manifests (for example, when a single set is
    # regenerated) so completed items in other sets keep their stable voices and
    # state fingerprints.
    merged_groups = dict(saved_groups)
    merged_groups.update(group_assignments)
    merged_group_by_item = dict(saved_group_by_item)
    merged_group_by_item.update(item_to_group)
    merged_items = dict(saved_items)
    merged_items.update(item_assignments)
    merged_last_by_role = dict(saved_last_by_role)
    merged_last_by_role.update(last_by_role)
    payload = {
        "schema_version": 2,
        "mode": str(rotation.get("mode") or "random_non_repeating"),
        "scope": "conversation",
        "line_suffix_regex": line_suffix_regex,
        "updated_at": utc_now(),
        "groups": merged_groups,
        "group_by_item": merged_group_by_item,
        "items": merged_items,
        "last_by_role": merged_last_by_role,
    }
    write_json_atomic(assignment_path, payload)
    print(
        f"Voice assignments: {len(item_assignments)} manifest items across "
        f"{len(group_order)} conversations saved to {assignment_path}"
    )
    if reassigned:
        print(
            f"NOTE: {reassigned} saved role assignment(s) were changed to enforce "
            "the no-reuse-until-pool-exhausted rotation."
        )
    return item_assignments


def item_fingerprint(
    item: dict[str, Any], config: dict[str, Any],
    item_voice_assignments: dict[str, str], default_role: str,
) -> tuple[str, list[str]]:
    mapped = []
    voice_ids: list[str] = []
    for part in item_segments(item, default_role):
        role = str(part.get("voice_role") or item.get("voice_role") or default_role)
        voice_id = item_voice_assignments.get(role)
        if not voice_id:
            raise ValueError(f"No persisted Qwen voice assignment for role {role!r}")
        mapped.append({
            "text": str(part.get("text") or "").strip(),
            "role": role,
            "voice_id": voice_id,
            "pause_after_ms": int(part.get("pause_after_ms", 0) or 0),
        })
        voice_ids.append(voice_id)
    fingerprint_data = {
        "id": item.get("id"),
        "category": item.get("category"),
        "output": item.get("output"),
        "parts": mapped,
        "audio_processing": config.get("audio_processing", {}),
        "quality": {
            "qc_version": 2,
            "takes": (config.get("_quality") or {}).get("takes", 1),
            "short_len": (config.get("_quality") or {}).get("short_len", 0),
            "suffix": (config.get("_quality") or {}).get("suffix", ""),
            "verify": (config.get("_quality") or {}).get("verify", True),
            "threshold": (config.get("_quality") or {}).get("threshold", 0.88),
            "min_duration_ratio": MIN_RATIO,
            "edge_padding_seconds": EDGE_PAD,
        },
        "mp3_bitrate": config.get("mp3_bitrate", "128k"),
    }
    return stable_hash(fingerprint_data), voice_ids


def load_state(path: Path) -> dict[str, Any]:
    if not path.exists():
        return {"schema_version": 1, "updated_at": utc_now(), "items": {}}
    state = read_json(path)
    if not isinstance(state, dict) or not isinstance(state.get("items"), dict):
        raise ValueError(f"Unexpected state-file structure: {path}")
    return state


def choose_jobs(
    manifest: dict[str, Any], state: dict[str, Any], config: dict[str, Any],
    assignments: dict[str, dict[str, str]], default_role: str,
    categories: set[str] | None, force: bool, output_root: Path = PUBLIC,
) -> tuple[list[dict[str, Any]], dict[str, int]]:
    jobs: list[dict[str, Any]] = []
    counts = {"manifest": 0, "ready": 0, "skip_current": 0, "skip_legacy": 0, "filtered": 0}
    state_items = state["items"]
    for index, item in enumerate(manifest.get("items", []), start=1):
        counts["manifest"] += 1
        if categories and item.get("category") not in categories:
            counts["filtered"] += 1
            continue
        output = str(item.get("output") or "")
        destination = resolve_output_path(output, output_root)
        item_id = str(item.get("id") or output or f"item-{index}")
        voice_map = assignments.get(item_id, {})
        fingerprint, voice_ids = item_fingerprint(item, config, voice_map, default_role)
        old = state_items.get(item_id)
        if destination.exists() and not force:
            if isinstance(old, dict) and old.get("fingerprint") == fingerprint:
                counts["skip_current"] += 1
                continue
            if not isinstance(old, dict):
                counts["skip_legacy"] += 1
                continue
        jobs.append({
            "item": item,
            "item_id": item_id,
            "conversation_group": conversation_group_key(
                item, str((config.get("rotation") or {}).get("line_suffix_regex") or r"[-_]l\d+$")
            ),
            "destination": destination,
            "fingerprint": fingerprint,
            "voice_by_role": voice_map,
            "voice_ids": voice_ids,
        })
    counts["ready"] = len(jobs)
    return jobs, counts


def check_server(base_url: str, timeout: float, required_voice_ids: set[str]) -> None:
    health = http_json(f"{base_url}/health", timeout=timeout)
    if str(health.get("status", "")).lower() != "ok" or health.get("model_loaded") is not True:
        raise RuntimeError(f"Qwen health check did not confirm a loaded model: {health}")
    if int(health.get("voice_count", 0)) != 25:
        raise RuntimeError(f"Qwen API expected 25 registered voices, got: {health.get('voice_count')}")
    voices_response = http_json(f"{base_url}/v1/voices", timeout=timeout)
    available = {
        str(item.get("id")) for item in (voices_response.get("voices") or [])
        if isinstance(item, dict) and item.get("id")
    }
    missing = sorted(required_voice_ids - available)
    if missing:
        raise RuntimeError("Missing Qwen voice ID(s): " + ", ".join(missing))
    print(f"Qwen API server OK: {base_url}")
    print(f"Available Qwen voices: {len(available)}")


TTS_OVERRIDES = {
    "\u307b\u3046\u307b\u3046": "\u65b9\u6cd5",
    "\u307e\u3069\uff1f \u5916\u306f \u5bd2\u3044\u304b\u3089\u3001\u3075\u308d\u5834\u306e \u305d\u3046\u3058\u306f \u3069\u3046": "\u307e\u3069\uff1f \u305d\u3068\u306f \u3055\u3080\u3044\u304b\u3089\u3001\u3075\u308d\u3070\u306e \u305d\u3046\u3058\u306f \u3069\u3046",
    "\u305d\u3046\u304b\u3002\u3058\u3083\u3042\u3001\u307e\u3069\u3092 \u6d17\u3046\u3088\u3002\u3042\u3001\u3067\u3082\u3001\u5148\u306b \u3054\u307f\u3092 \u51fa\u3057\u3066\u304f\u308b": "\u305d\u3046\u304b\u3002\u3058\u3083\u3042\u3001\u307e\u3069\u3092 \u3042\u3089\u3046\u3088\u3002\u3042\u3001\u3067\u3082\u3001\u3055\u304d\u306b \u3054\u307f\u3092 \u3060\u3057\u3066\u304f\u308b",
    "\u305d\u3046\u304b\u3002\u3058\u3083\u3042\u3001\u307e\u3069\u3092 \u6d17\u3046\u3088\u3002\u3042\u3001\u3067\u3082\u3001\u5148\u306b \u3054\u307f\u3092 \u51fa\u3057\u3066 \u304f\u308b\u3002": "\u305d\u3046\u304b\u3002\u3058\u3083\u3042\u3001\u307e\u3069\u3092 \u3042\u3089\u3046\u3088\u3002\u3042\u3001\u3067\u3082\u3001\u3055\u304d\u306b \u3054\u307f\u3092 \u3060\u3057\u3066 \u304f\u308b",
    "\u30b1\u30fc\u30ad\u306f \u3082\u3046 \u305f\u306e\u307f\u307e\u3057\u305f\u3002\u98f2\u307f\u7269\u306f \u3053\u308c\u304b\u3089 \u8cb7\u3044\u306b \u884c\u304d\u307e\u3059": "\u30b1\u30fc\u30ad\u306f \u3082\u3046 \u305f\u306e\u307f\u307e\u3057\u305f\u3002\u306e\u307f\u3082\u306e\u306f \u3053\u308c\u304b\u3089 \u304b\u3044\u306b \u3044\u304d\u307e\u3059",
    "\u6771\u99c5\u3067\u3059\u306d\u3002\u3058\u3083\u3042\u3001\u307e\u305a \u5207\u7b26\u3092 \u8cb7\u3044\u307e\u3059": "\u3072\u304c\u3057\u3048\u304d\u3067\u3059\u306d\u3002\u3058\u3083\u3042\u3001\u307e\u305a \u304d\u3063\u3077\u3092 \u304b\u3044\u307e\u3059",
    "\u6bcd\u306e \u8a95\u751f\u65e5\u306e \u30d7\u30ec\u30bc\u30f3\u30c8\u3092 \u3055\u304c\u3057\u3066 \u3044\u307e\u3059\u3002\u53bb\u5e74\u306f \u82b1\u3092 \u3042\u3052\u307e\u3057\u305f": "\u306f\u306f\u306e \u305f\u3093\u3058\u3087\u3046\u3073\u306e \u30d7\u30ec\u30bc\u30f3\u30c8\u3092 \u3055\u304c\u3057\u3066 \u3044\u307e\u3059 \u304d\u3087\u306d\u3093\u306f \u306f\u306a\u3092 \u3042\u3052\u307e\u3057\u305f",
    "\u6728\u66dc\u65e5\u306f \u308f\u305f\u3057\u304c \u3044\u307e\u305b\u3093\u306d\u3002\u3058\u3083\u3042\u3001\u6c34\u66dc\u65e5\u306e \u5915\u65b9\u307e\u3067\u306b \u51fa\u3057\u3066 \u304f\u3060\u3055\u3044": "\u3082\u304f\u3088\u3046\u3073\u306f \u308f\u305f\u3057\u304c \u3044\u307e\u305b\u3093\u306d\u3002\u3058\u3083\u3042\u3001\u3059\u3044\u3088\u3046\u3073\u306e \u3086\u3046\u304c\u305f\u307e\u3067\u306b \u3060\u3057\u3066 \u304f\u3060\u3055\u3044",
    "\u65e5\u66dc\u65e5\uff1f \u65e5\u66dc\u65e5\u306f \u6bcd\u304c \u6765\u308b\u306e": "\u306b\u3061\u3088\u3046\u3073\uff1f \u306b\u3061\u3088\u3046\u3073\u306f \u306f\u306f\u304c \u304f\u308b\u306e",
    "\u3044\u3063\u3057\u3087\u306b \u663c\u3054\u306f\u3093\u3092 \u98df\u3079\u307e\u305b\u3093\u304b": "\u3044\u3063\u3057\u3087\u306b \u3072\u308b\u3054\u306f\u3093\u3092 \u305f\u3079\u307e\u305b\u3093\u304b",
    "\u308f\u304b\u308a\u307e\u3057\u305f\u3002\u6c34\u66dc\u65e5\u306e \u5915\u65b9\u307e\u3067\u306b \u51fa\u3057\u307e\u3059": "\u308f\u304b\u308a\u307e\u3057\u305f\u3002\u3059\u3044\u3088\u3046\u3073\u306e \u3086\u3046\u304c\u305f\u307e\u3067\u306b \u3060\u3057\u307e\u3059",
    "\u6bcd\u306e \u8a95\u751f\u65e5\u306e \u30d7\u30ec\u30bc\u30f3\u30c8\u3092 \u3055\u304c\u3057\u3066 \u3044\u307e\u3059": "\u306f\u306f\u306e \u305f\u3093\u3058\u3087\u3046\u3073\u306e \u30d7\u30ec\u30bc\u30f3\u30c8\u3092 \u3055\u304c\u3057\u3066 \u3044\u307e\u3059\u3002",
    "\u53bb\u5e74\u306f \u82b1\u3092 \u3042\u3052\u307e\u3057\u305f": "\u304d\u3087\u306d\u3093\u306f \u306f\u306a\u3092 \u3042\u3052\u307e\u3057\u305f",
    "\u4eca\u5e74\u306f \u3061\u304c\u3046 \u3082\u306e\u304c \u3044\u3044\u3067\u3059\u306d": "\u3053\u3068\u3057\u306f \u3061\u304c\u3046 \u3082\u306e\u304c \u3044\u3044\u3067\u3059\u306d\u3002",
    "\u30b9\u30ab\u30fc\u30d5\u306f \u3044\u304b\u304c\u3067\u3059\u304b": "\u30b9\u30ab\u30fc\u30d5\u306f \u3044\u304b\u304c\u3067\u3059\u304b\u3002",
}


def apply_override(text: str) -> str:
    core = text.rstrip(END_PUNCT)
    suffix = text[len(core):]
    return TTS_OVERRIDES.get(core, core) + suffix


def synthesize_take(base_url: str, text: str, voice_id: str, config: dict[str, Any],
                    timeout: float, retries: int, max_text_length: int,
                    seed_offset: int = 0) -> tuple[bytes, dict[str, Any]]:
    spoken = apply_override(text.strip())
    if not spoken:
        raise ValueError("Cannot synthesize empty text")
    if len(spoken) > max_text_length:
        raise ValueError(
            f"Text has {len(spoken)} characters; configured Qwen limit is {max_text_length}. "
            "Shorten/split the source text rather than truncating it automatically."
        )

    last_error: Exception | None = None
    for attempt in range(retries + 1):
        try:
            wav_data, info = request_qwen_wav(base_url, spoken, voice_id, timeout, seed_offset)
            diagnostics = {
                "duration_seconds": info["duration_seconds"],
                "sample_rate": info["sample_rate"],
                "voice_id": voice_id,
                "http_status": info.get("http_status"),
                "input_text": spoken,
            }
            return wav_data, diagnostics
        except Exception as exc:  # noqa: BLE001
            last_error = exc
            if attempt < retries:
                wait = min(2 ** attempt, 8)
                print(f"    retry {attempt + 1}/{retries} after error: {exc} (wait {wait}s)")
                time.sleep(wait)
    assert last_error is not None
    raise last_error


def synthesize_wav(base_url: str, text: str, voice_id: str, config: dict[str, Any],
                   timeout: float, retries: int, max_text_length: int) -> tuple[bytes, dict[str, Any]]:
    """Best-of-N synthesis with duration, gap, and optional mandatory-by-default ASR checks."""
    quality = config.get("_quality") or {}
    spoken = text.strip()
    if not spoken:
        raise ValueError("Cannot synthesize empty text")

    takes = max(1, int(quality.get("takes", 3)))
    is_long = len(spoken) > int(quality.get("short_len", 0))
    suffix = "" if is_long else str(quality.get("suffix") or "")
    tts_text = spoken if (not suffix or spoken[-1] in END_PUNCT) else spoken + suffix
    verifier = quality.get("verifier")
    threshold = float(quality.get("threshold", 0.88))
    seed_base = int(quality.get("seed_base", 0))

    # Punctuation at the very end is not an internal pause.
    body = spoken.lstrip("\u2026").rstrip(END_PUNCT + "\u3001,")
    pauses = sum(1 for ch in body if ch in PAUSE_PUNCT + END_PUNCT)

    # If Whisper is enabled, count actual Japanese kana readings (including kanji)
    # rather than under-counting kanji as zero mora. Fall back to a conservative
    # estimate only when the caller explicitly uses --no-verify.
    normalizer = getattr(verifier, "normalize_text", None) if verifier is not None else None
    reading = normalizer(spoken) if callable(normalizer) else spoken
    expected = 0.1 + SEC_PER_MORA * mora_count(reading) + 0.25 * pauses
    allowed_gap = float(quality.get("max_internal_gap", MAX_INTERNAL_GAP)) + 0.4 * pauses + 0.12 * sum(1 for ch in spoken if ch in "っッ")
    # Long Japanese prompts and numbered listening choices may contain natural
    # pauses after punctuation. Allow a measured pause per internal punctuation,
    # while retaining a hard ceiling so long accidental silences are still rejected.
    punctuation_gap = 1.2 + 0.35 * pauses
    max_allowed_gap = min(2.5, max(allowed_gap, punctuation_gap)) if is_long else allowed_gap

    rejects: list[str] = []
    for take in range(1, takes + 1):
        try:
            wav_data, info = synthesize_take(
                base_url, tts_text, voice_id, config, timeout, retries, max_text_length,
                seed_offset=seed_base + take - 1,
            )
        except Exception as exc:  # noqa: BLE001
            rejects.append(f"take {take}: {exc}")
            print(f"    take {take}/{takes}: API/duration error: {exc}")
            continue

        # Do not cut at the first long silence. A long silence can be a valid
        # pause before the rest of a sentence; preserve the entire Qwen response.
        stats = analyze_wav(wav_data)
        similarity = None
        verification = None

        if stats is None:
            reason = "silent audio"
        elif stats["speech_seconds"] > (
            expected * 1.8 + 0.5 if is_long else expected * float(quality.get("max_ratio", MAX_RATIO)) + 0.15
        ):
            reason = "too long (repeat/ramble?)"
        elif stats["speech_seconds"] < expected * float(quality.get("min_ratio", MIN_RATIO)):
            reason = "too short (cut off?)"
        elif stats["max_gap_seconds"] > max_allowed_gap:
            reason = "pause in the middle"
        else:
            reason = ""
            if verifier is not None:
                try:
                    verification = verifier(stats["trimmed_wav"], apply_override(tts_text))
                    similarity = float(verification["similarity"])
                    if similarity < threshold:
                        reason = (
                            f"Whisper text mismatch (similarity {similarity:.2f}; "
                            f"expected={verification['expected_normalized']!r}; "
                            f"heard={verification['heard_normalized']!r}; "
                            f"transcript={verification['heard_text']!r})"
                        )
                    elif not verification["tail_ok"]:
                        reason = (
                            "Whisper did not confirm the final two kana "
                            f"(possible cutoff; heard={verification['heard_text']!r})"
                        )
                except Exception as exc:  # noqa: BLE001
                    reason = f"Whisper verification error: {exc}"

        if stats is not None:
            detail = ""
            if verification is not None:
                detail = f" whisper={similarity:.2f} tail={'OK' if verification['tail_ok'] else 'MISS'}"
            print(
                f"    take {take}/{takes}: speech={stats['speech_seconds']:.2f}s "
                f"(expected ~{expected:.2f}s) gap={stats['max_gap_seconds']:.2f}s"
                f"{detail} | {reason or 'OK'}"
            )
        else:
            print(f"    take {take}/{takes}: {reason}")

        if reason:
            rejects.append(f"take {take}: {reason}")
            continue

        info["duration_seconds"] = round(stats["speech_seconds"], 3)
        info["take"] = take
        info["tts_text"] = tts_text
        info["edge_padding_seconds"] = EDGE_PAD
        if similarity is not None:
            info["verify_similarity"] = round(similarity, 3)
            info["verify_tail_ok"] = bool(verification["tail_ok"])
            info["verify_heard_text"] = verification["heard_text"]

        # Use the speech-bounded audio with 180 ms retained at BOTH edges.
        # Internal pauses remain untouched; trailing consonants/breath are safer.
        return stats["trimmed_wav"], info

    raise RuntimeError(f"No acceptable take after {takes} tries: " + "; ".join(rejects[-3:]))


def postprocess_audio_wav(wav_data: bytes, ffmpeg: str, role: str,
                          config: dict[str, Any]) -> tuple[bytes, dict[str, Any]]:
    """Trim excessive leading/trailing silence and apply configured role tempo."""
    settings = config.get("audio_processing") or {}
    silence = settings.get("silence_cleanup") or {}
    speed_map = settings.get("speed_by_role") or {}
    speed = float(speed_map.get(role, 1.0))
    if not math.isfinite(speed) or not 0.5 <= speed <= 2.0:
        raise ValueError(f"Invalid tempo {speed!r} for role {role!r}")

    with wave.open(io.BytesIO(wav_data), "rb") as handle:
        input_duration = handle.getnframes() / float(handle.getframerate())

    filters: list[str] = []
    if silence.get("enabled", True):
        start_duration = float(silence.get("start_duration", 0.05))
        start_silence = float(silence.get("start_silence", 0.05))
        stop_duration = float(silence.get("stop_duration", 0.25))
        stop_silence = float(silence.get("stop_silence", 0.2))
        if min(start_duration, start_silence, stop_duration, stop_silence) < 0:
            raise ValueError("Audio silence durations cannot be negative")
        filters.append(
            "silenceremove="
            f"start_periods={int(silence.get('start_periods', 1))}:"
            f"start_duration={start_duration}:"
            f"start_threshold={float(silence.get('start_threshold_db', -55))}dB:"
            f"start_silence={start_silence}:"
            f"stop_periods={int(silence.get('stop_periods', -1))}:"
            f"stop_duration={stop_duration}:"
            f"stop_threshold={float(silence.get('stop_threshold_db', -40))}dB:"
            f"stop_silence={stop_silence}"
        )
    if abs(speed - 1.0) > 0.001:
        filters.append(f"atempo={speed:.3f}")
    if settings.get("loudnorm", True):
        filters.append("loudnorm=I=-16:TP=-1.5:LRA=11")
        filters.append("aresample=24000")
    if not filters:
        return wav_data, {
            "role": role, "speed": speed,
            "input_duration_seconds": round(input_duration, 3),
            "output_duration_seconds": round(input_duration, 3), "filters": [],
        }

    with tempfile.TemporaryDirectory(prefix="fude-qwen-audio-process-") as temp_dir_name:
        temp_dir = Path(temp_dir_name)
        source_path = temp_dir / "source.wav"
        output_path = temp_dir / "processed.wav"
        source_path.write_bytes(wav_data)
        command = [
            ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
            "-i", str(source_path), "-af", ",".join(filters),
            "-c:a", "pcm_s16le", str(output_path),
        ]
        completed = subprocess.run(command, capture_output=True, text=True, check=False)
        if completed.returncode != 0 or not output_path.is_file():
            detail = (completed.stderr or completed.stdout or "FFmpeg audio processing failed").strip()
            raise RuntimeError(detail[-2000:])
        processed = output_path.read_bytes()

    if len(processed) < 44 or processed[:4] != b"RIFF" or processed[8:12] != b"WAVE":
        raise RuntimeError("FFmpeg audio processing did not produce a valid WAV")
    with wave.open(io.BytesIO(processed), "rb") as handle:
        output_duration = handle.getnframes() / float(handle.getframerate())
    return processed, {
        "role": role, "speed": speed,
        "input_duration_seconds": round(input_duration, 3),
        "output_duration_seconds": round(output_duration, 3), "filters": filters,
    }


def make_mp3(wav_paths: list[Path], segments: list[dict[str, Any]], destination: Path,
             ffmpeg: str, bitrate: str) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    temp_output = destination.with_name(destination.stem + ".generating.tmp.mp3")
    if temp_output.exists():
        temp_output.unlink()
    command = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y"]
    for wav_path in wav_paths:
        command.extend(["-i", str(wav_path)])
    if len(wav_paths) == 1:
        command.extend([
            "-map", "0:a:0", "-vn", "-ar", "24000", "-ac", "1",
            "-codec:a", "libmp3lame", "-b:a", bitrate, str(temp_output),
        ])
    else:
        filters: list[str] = []
        concat_inputs: list[str] = []
        gap_index = 0
        for index, _wav_path in enumerate(wav_paths):
            label = f"a{index}"
            filters.append(
                f"[{index}:a]aresample=24000,aformat=sample_fmts=fltp:channel_layouts=mono[{label}]"
            )
            concat_inputs.append(f"[{label}]")
            if index < len(wav_paths) - 1:
                pause_ms = max(0, int(segments[index].get("pause_after_ms", 0) or 0))
                if pause_ms:
                    silence_label = f"s{gap_index}"
                    duration = pause_ms / 1000.0
                    filters.append(f"anullsrc=r=24000:cl=mono:d={duration:.3f}[{silence_label}]")
                    concat_inputs.append(f"[{silence_label}]")
                    gap_index += 1
        filters.append("".join(concat_inputs) + f"concat=n={len(concat_inputs)}:v=0:a=1[out]")
        command.extend([
            "-filter_complex", ";".join(filters), "-map", "[out]",
            "-ar", "24000", "-ac", "1", "-codec:a", "libmp3lame",
            "-b:a", bitrate, str(temp_output),
        ])
    try:
        completed = subprocess.run(command, capture_output=True, text=True, check=False)
        if completed.returncode != 0:
            detail = (completed.stderr or completed.stdout or "FFmpeg failed").strip()[-2000:]
            raise RuntimeError(f"FFmpeg could not create MP3: {detail}")
        if not temp_output.is_file() or temp_output.stat().st_size < 256:
            raise RuntimeError("FFmpeg returned success but the MP3 is missing or too small")
        temp_output.replace(destination)
    finally:
        if temp_output.exists():
            temp_output.unlink()


def synthesize_job(job: dict[str, Any], base_url: str, config: dict[str, Any],
                   ffmpeg: str, timeout: float, retries: int, max_text_length: int,
                   default_role: str) -> list[dict[str, Any]]:
    item = job["item"]
    segments = item_segments(item, default_role)
    if not segments:
        raise ValueError("Manifest item contains neither text nor usable segments")
    diagnostics: list[dict[str, Any]] = []
    with tempfile.TemporaryDirectory(prefix="fude-qwen-audio-") as temp_dir_name:
        temp_dir = Path(temp_dir_name)
        wav_paths: list[Path] = []
        for index, segment in enumerate(segments, start=1):
            role = str(segment.get("voice_role") or item.get("voice_role") or default_role)
            voice_id = job["voice_by_role"].get(role)
            if not voice_id:
                raise ValueError(f"No voice assignment for role {role!r} in item {job['item_id']!r}")
            wav_data, info = synthesize_wav(
                base_url, str(segment.get("text") or ""), voice_id, config,
                timeout, retries, max_text_length,
            )
            wav_data, processing_info = postprocess_audio_wav(wav_data, ffmpeg, role, config)
            info["synthesis_duration_seconds"] = info.get("duration_seconds")
            info["duration_seconds"] = processing_info["output_duration_seconds"]
            info["audio_processing"] = processing_info
            info["input_text"] = str(segment.get("text") or "")
            info["voice_role"] = role
            info["voice_id"] = voice_id
            diagnostics.append(info)
            print(
                f"    segment {index}: role={role} voice={voice_id} "
                f"duration={info['duration_seconds']:.2f}s"
            )
            wav_path = temp_dir / f"segment-{index:04d}.wav"
            wav_path.write_bytes(wav_data)
            wav_paths.append(wav_path)
        make_mp3(
            wav_paths, segments, job["destination"], ffmpeg,
            str(config.get("mp3_bitrate", "128k")),
        )
    return diagnostics


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate Fude MP3 audio through the local Qwen3-TTS API. Dry-run is the default."
    )
    parser.add_argument("--manifest", type=Path, default=DEFAULT_MANIFEST)
    parser.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    parser.add_argument("--state", type=Path, default=DEFAULT_STATE)
    parser.add_argument("--report", type=Path, default=DEFAULT_REPORT)
    parser.add_argument(
        "--output-root", type=Path, default=PUBLIC,
        help="Root directory for MP3 outputs (default: public/). Use a separate folder for safe tests.",
    )
    parser.add_argument("--api-base-url", default=None,
                        help="Qwen API base URL; default is read from voice-presets-qwen.json")
    parser.add_argument("--category", action="append", default=[],
                        help="Only process this category; repeat the option to include more than one")
    parser.add_argument("--limit", type=int, default=0,
                        help="Process at most N pending items (useful for a small test batch)")
    parser.add_argument("--match", default="",
                        help="Only process items whose ID, output path, or speech text contains this string")
    parser.add_argument("--show-items", action="store_true", help="Print every planned item")
    parser.add_argument("--execute", action="store_true",
                        help="Actually synthesize audio; without this flag, only assignments and a preview are produced")
    parser.add_argument("--force", action="store_true",
                        help="Overwrite existing MP3s, including legacy files without a Qwen state record")
    parser.add_argument("--retries", type=int, default=1, help="Retries per Qwen request after a failure")
    parser.add_argument("--timeout", type=float, default=None, help="HTTP timeout in seconds")
    parser.add_argument("--max-text-length", type=int, default=300,
                        help="Reject longer segments instead of silently truncating them")
    parser.add_argument("--takes", type=int, default=3,
                        help="Max synthesis attempts per item; every attempt is quality-checked (default: 3)")
    parser.add_argument("--short-len", type=int, default=8,
                        help="Items up to this many characters use the stricter short-text checks")
    parser.add_argument("--short-suffix", default="。",
                        help="Appended to short text without end punctuation; '' = off")
    parser.add_argument("--verify", action=argparse.BooleanOptionalAction, default=True,
                        help="Verify every synthesized segment with Japanese Whisper ASR (default: on; --no-verify disables)")
    parser.add_argument("--verify-threshold", type=float, default=0.88,
                        help="Minimum normalized transcript similarity when verification is enabled")
    parser.add_argument("--seed-base", type=int, default=0,
                        help="Starting seed offset for synthesis takes (default: 0; each take adds 1)")
    parser.add_argument("--min-duration-ratio", type=float, default=MIN_RATIO,
                        help="Minimum observed/expected speech duration ratio")
    parser.add_argument("--max-internal-gap", type=float, default=MAX_INTERNAL_GAP,
                        help="Maximum permitted internal silence in seconds before punctuation allowances")
    parser.add_argument("--max-duration-ratio", type=float, default=MAX_RATIO,
                        help="Maximum observed/expected duration ratio for short items")
    parser.add_argument("--whisper-model", default="medium")
    parser.add_argument("--ffmpeg", default="ffmpeg", help="FFmpeg executable name or full path")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    try:
        manifest = read_json(args.manifest)
        config = read_json(args.config)
        if not isinstance(manifest, dict) or not isinstance(manifest.get("items"), list):
            raise ValueError("Manifest must be a JSON object containing an items array")
        if not isinstance(config, dict):
            raise ValueError("Qwen voice configuration must be a JSON object")

        default_role = str(
            config.get("default_voice_role")
            or manifest.get("default_voice_role")
            or DEFAULT_ROLE
        )
        pools = validate_voice_config(config)
        if default_role not in pools:
            raise ValueError(f"Default voice role {default_role!r} is not configured")
        base_url = normalize_base_url(args.api_base_url or config.get("api_base_url") or DEFAULT_API_URL)
        timeout = float(args.timeout or config.get("timeout_seconds", 600))
        if args.limit < 0 or args.retries < 0 or timeout <= 0 or args.max_text_length <= 0:
            raise ValueError("--limit/--retries must be non-negative; timeout and max-text-length must be positive")
        if args.takes < 1 or args.short_len < 0:
            raise ValueError("--takes must be at least 1 and --short-len cannot be negative")
        ffmpeg = shutil.which(args.ffmpeg) if not Path(args.ffmpeg).is_file() else args.ffmpeg
        if not ffmpeg:
            raise RuntimeError("FFmpeg was not found. Install it or pass --ffmpeg with the full executable path.")

        rotation = config.get("rotation") or {}
        assignment_name = str(rotation.get("assignment_file") or "audio-qwen-voice-assignments.json")
        assignment_path = Path(assignment_name)
        if not assignment_path.is_absolute():
            assignment_path = ROOT / assignment_path
        assignments = load_or_create_voice_assignments(
            manifest, config, assignment_path, default_role
        )

        state = load_state(args.state)
        if not 0.0 <= args.verify_threshold <= 1.0:
            raise ValueError("--verify-threshold must be between 0 and 1")
        if not 0.0 < args.min_duration_ratio <= 1.0:
            raise ValueError("--min-duration-ratio must be greater than 0 and at most 1")
        if not 0.0 < args.max_internal_gap <= 3.0:
            raise ValueError("--max-internal-gap must be greater than 0 and at most 3 seconds")
        if not 0.5 <= args.max_duration_ratio <= 4.0:
            raise ValueError("--max-duration-ratio must be between 0.5 and 4.0")
        if not 0 <= args.seed_base <= 99000:
            raise ValueError("--seed-base must be between 0 and 99000")
        verifier = build_verifier(args.whisper_model) if (args.verify and args.execute) else None
        config["_quality"] = {
            "takes": args.takes,
            "short_len": args.short_len,
            "suffix": args.short_suffix,
            "threshold": args.verify_threshold,
            "seed_base": args.seed_base,
            "min_ratio": args.min_duration_ratio,
            "max_internal_gap": args.max_internal_gap,
            "max_ratio": args.max_duration_ratio,
            "verify": args.verify,
            "verifier": verifier,
        }
        categories = set(args.category) if args.category else None
        manifest_categories = {str(item.get("category")) for item in manifest["items"]}
        unknown = sorted((categories or set()) - manifest_categories)
        if unknown:
            raise ValueError(
                "Unknown category name(s): " + ", ".join(unknown)
                + ". Available: " + ", ".join(sorted(manifest_categories))
            )

        output_root = args.output_root
        if not output_root.is_absolute():
            output_root = ROOT / output_root
        output_root = output_root.resolve()

        jobs, counts = choose_jobs(
            manifest, state, config, assignments, default_role, categories,
            args.force, output_root,
        )
        if args.match:
            needle = args.match.casefold()
            jobs = [
                job for job in jobs
                if needle in " ".join([
                    str(job["item"].get("id") or ""),
                    str(job["item"].get("output") or ""),
                    str(job["item"].get("text") or ""),
                    " ".join(str(part.get("text") or "") for part in item_segments(job["item"], default_role)),
                ]).casefold()
            ]
        counts["ready"] = len(jobs)
        if args.limit:
            jobs = jobs[:args.limit]

        print("Fude Qwen audio batch generator")
        print("-------------------------------")
        print(f"Manifest items: {counts['manifest']}")
        print(f"Pending after filters: {counts['ready']}")
        print(f"Already generated with matching Qwen state: {counts['skip_current']}")
        print(f"Existing audio protected from overwrite: {counts['skip_legacy']}")
        print(f"Voice assignment file: {assignment_path}")
        print(f"MP3 output root: {output_root}")
        print("Voice rotation: character voices cycle without reuse until each pool is exhausted; narrator is fixed")
        print("Conversation grouping: matching output names with trailing -lNN/_lNN share one group")
        if categories:
            print("Categories: " + ", ".join(sorted(categories)))
        if args.match:
            print(f"Match filter: {args.match}")
        if args.limit:
            print(f"Limit: {args.limit}")
        print("Mode: EXECUTE" if args.execute else "Mode: DRY RUN (no API calls or audio writes)")
        if args.force:
            print("Force: existing outputs may be replaced")

        if args.show_items or not args.execute:
            display_jobs = jobs if args.show_items else jobs[:12]
            for job in display_jobs:
                item = job["item"]
                parts = item_segments(item, default_role)
                roles_summary = ", ".join(
                    f"{role}={voice_id}" for role, voice_id in job["voice_by_role"].items()
                )
                preview_text = item.get("text") or f"{len(parts)} dialogue segments"
                print(
                    f"  [{item.get('category')}] {item.get('output')} "
                    f"conversation={job['conversation_group']} "
                    f"text={preview_text!r} voices=[{roles_summary}]"
                )
            if not args.show_items and len(jobs) > 12:
                print(f"  ... {len(jobs) - 12} more (use --show-items to list them)")
        if not args.execute:
            print("\nPreview only. Add --execute to start synthesis.")
            print("Note: the voice assignment metadata was saved; no MP3 audio was written.")
            return 0
        if not jobs:
            print("\nNothing to generate.")
            return 0

        required_voice_ids = {voice_id for job in jobs for voice_id in job["voice_ids"]}
        check_server(base_url, timeout, required_voice_ids)

        completed = 0
        failures: list[dict[str, str]] = []
        interrupted = False
        started_at = utc_now()
        try:
            for index, job in enumerate(jobs, start=1):
                item = job["item"]
                label = str(item.get("output") or item.get("id") or f"item-{index}")
                print(f"[{index}/{len(jobs)}] {label}")
                try:
                    synthesis_info = synthesize_job(
                        job, base_url, config, ffmpeg, timeout,
                        args.retries, args.max_text_length, default_role,
                    )
                    state["items"][job["item_id"]] = {
                        "fingerprint": job["fingerprint"],
                        "output": item.get("output"),
                        "voice_by_role": job["voice_by_role"],
                        "voice_ids": sorted(set(job["voice_ids"])),
                        "segments": synthesis_info,
                        "generated_at": utc_now(),
                        "generator": "scripts/audio/generate_audio_qwen_conversation.py",
                    }
                    state["updated_at"] = utc_now()
                    write_json_atomic(args.state, state)
                    completed += 1
                    print("    OK")
                except KeyboardInterrupt:
                    raise
                except Exception as exc:  # noqa: BLE001
                    failures.append({
                        "id": str(item.get("id")),
                        "output": label,
                        "error": str(exc),
                    })
                    print(f"    FAILED: {exc}")
        except KeyboardInterrupt:
            interrupted = True
            print("\nStopped safely. Completed items were saved; run the same command again to resume.")

        report = {
            "started_at": started_at,
            "finished_at": utc_now(),
            "interrupted": interrupted,
            "requested_items": len(jobs),
            "completed_items": completed,
            "failed_items": len(failures),
            "failures": failures,
        }
        write_json_atomic(args.report, report)
        print("\nBatch summary")
        print(f"  Generated: {completed}")
        print(f"  Failed: {len(failures)}")
        print(f"  Report: {args.report}")
        print(f"  Resume state: {args.state}")
        if failures:
            print("Failed items are not marked complete; rerunning will retry them.")
            return 1
        return 0
    except Exception as exc:  # noqa: BLE001
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
