#!/usr/bin/env python3

import argparse
import json
import re
from pathlib import Path

import cutlet

PUNCTUATION = str.maketrans({
    "。": ".",
    "、": ",",
    "！": "!",
    "？": "?",
    "／": "/",
    "「": '"',
    "」": '"',
    "『": '"',
    "』": '"',
})


def normalize(value: str) -> str:
    text = str(value or "").lower().translate(PUNCTUATION)
    # The Fude display uses Hepburn-style "o" for the particle を;
    # Cutlet may write the same particle as "wo".
    text = re.sub(r"\bwo\b", "o", text)
    text = re.sub(r"\s+([.,!?])", r"\1", text)
    text = re.sub(r"([.,!?])(?=\S)", r"\1 ", text)
    return " ".join(text.split())


def flatten(value: str) -> str:
    return re.sub(r"[^a-z0-9]", "", normalize(value))


def is_plain_japanese_kana(value: str) -> bool:
    return bool(value) and not re.search(
        r"[^ぁ-ゖァ-ヺー・\s。、！？!?「」『』（）()]", value
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("source_json")
    parser.add_argument("--output", default="romaji-corpus-audit.json")
    args = parser.parse_args()

    source_path = Path(args.source_json)
    output_path = Path(args.output)
    source = json.loads(source_path.read_text(encoding="utf-8"))

    converter = cutlet.Cutlet()
    converter.use_foreign_spelling = False

    example_results = []
    vocabulary_results = []
    automatic_exact = 0
    automatic_spacing = 0
    automatic_spelling = 0
    vocabulary_exact = 0
    vocabulary_spacing = 0
    vocabulary_spelling = 0
    vocabulary_skipped = 0

    for row in source.get("examples", []):
        kana = row.get("kana")
        fude = row.get("fudeRomaji")
        if not kana or not fude:
            continue
        # Compare spellings from the same kana/furigana reading Fude used.
        # A kanji-only converter may choose another valid reading (私=watakushi,
        # 日本=nippon), which is not evidence that Fude's ruby reading is wrong.
        reference_input = kana
        surface_reference = None
        try:
            reference = converter.romaji(reference_input)
            surface = row.get("surface")
            if surface and surface != reference_input:
                try:
                    surface_reference = converter.romaji(surface)
                except Exception:
                    surface_reference = None
        except Exception as error:  # Keep auditing other rows if one token fails.
            example_results.append({
                **row,
                "cutletRomaji": None,
                "difference": "REFERENCE_ERROR",
                "error": str(error),
            })
            continue

        fude_normalized = normalize(fude)
        reference_normalized = normalize(reference)
        if fude_normalized == reference_normalized:
            automatic_exact += 1
            continue

        if flatten(fude) == flatten(reference):
            difference = "WORD_BOUNDARY_DIFFERENCE"
            automatic_spacing += 1
        else:
            difference = "SPELLING_DIFFERENCE"
            automatic_spelling += 1

        example_results.append({
            **row,
            "cutletInput": reference_input,
            "cutletRomaji": reference,
            "surfaceCutletRomaji": surface_reference,
            "fudeNormalized": fude_normalized,
            "cutletNormalized": reference_normalized,
            "difference": difference,
        })

    for row in source.get("vocabulary", []):
        kana = row.get("kana")
        manual = row.get("manualRomaji")
        if not kana or not manual or not is_plain_japanese_kana(kana):
            vocabulary_skipped += 1
            continue
        # Use the stored kana: surface-only kanji conversion can select a different reading.
        reference_input = kana
        surface_reference = None
        try:
            reference = converter.romaji(reference_input)
            surface = row.get("surface")
            if surface and surface != reference_input:
                try:
                    surface_reference = converter.romaji(surface)
                except Exception:
                    surface_reference = None
        except Exception as error:
            vocabulary_results.append({
                **row,
                "cutletRomaji": None,
                "difference": "REFERENCE_ERROR",
                "error": str(error),
            })
            continue

        manual_normalized = normalize(manual)
        reference_normalized = normalize(reference)
        if manual_normalized == reference_normalized:
            vocabulary_exact += 1
            continue

        if flatten(manual) == flatten(reference):
            difference = "WORD_BOUNDARY_DIFFERENCE"
            vocabulary_spacing += 1
        else:
            difference = "SPELLING_DIFFERENCE"
            vocabulary_spelling += 1

        vocabulary_results.append({
            **row,
            "cutletInput": reference_input,
            "cutletRomaji": reference,
            "surfaceCutletRomaji": surface_reference,
            "manualNormalized": manual_normalized,
            "cutletNormalized": reference_normalized,
            "difference": difference,
        })

    summary = {
        "automaticExamplesCompared": automatic_exact + automatic_spacing + automatic_spelling,
        "automaticExactMatches": automatic_exact,
        "automaticWordBoundaryDifferences": automatic_spacing,
        "automaticSpellingDifferences": automatic_spelling,
        "curatedVocabularyCompared": vocabulary_exact + vocabulary_spacing + vocabulary_spelling,
        "curatedVocabularyExactMatches": vocabulary_exact,
        "curatedVocabularyWordBoundaryDifferences": vocabulary_spacing,
        "curatedVocabularySpellingDifferences": vocabulary_spelling,
        "curatedVocabularySkipped": vocabulary_skipped,
        "examplesSkippedByExporter": source.get("metrics", {}).get("skippedExamples", 0),
    }

    report = {
        "generatedFrom": str(source_path),
        "reference": "Cutlet / Fugashi / UniDic-Lite, Modified Hepburn",
        "scope": source.get("scope"),
        "summary": summary,
        "automaticRomajiDifferences": example_results,
        "curatedVocabularyDifferences": vocabulary_results,
        "exporterSkippedExamples": source.get("skipped", []),
    }
    output_path.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print("FUDE — AUDIT KORPUS ROMAJI")
    print("==========================")
    print("Referensi pembanding: Cutlet (Modified Hepburn)")
    print("Contoh otomatis dibandingkan: " + str(summary["automaticExamplesCompared"]))
    print("  Sama persis setelah normalisasi: " + str(automatic_exact))
    print("  Beda batas kata/spasi: " + str(automatic_spacing))
    print("  Beda susunan ejaan: " + str(automatic_spelling))
    print("Kosakata manual dibandingkan: " + str(summary["curatedVocabularyCompared"]))
    print("  Sama persis setelah normalisasi: " + str(vocabulary_exact))
    print("  Beda batas kata/spasi: " + str(vocabulary_spacing))
    print("  Beda susunan ejaan: " + str(vocabulary_spelling))
    print("Kosakata dilewati (placeholder/non-kana): " + str(vocabulary_skipped))
    print("Contoh dilewati exporter: " + str(summary["examplesSkippedByExporter"]))
    print("Laporan lengkap: " + str(output_path))

    # This audit is a differential report, not an automatic verdict:
    # dictionary readings and legitimate segmentation styles still need review.
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
