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


def compare_surface_reference(candidate: str, surface_reference: str | None) -> str:
    """Cross-check Cutlet's kana result against the original kanji surface.

    This is diagnostic only: kanji-to-reading conversion may select a different
    valid reading (e.g. 日本語), so it must never override the supplied furigana.
    """
    if not surface_reference:
        return "UNAVAILABLE"
    if normalize(candidate) == normalize(surface_reference):
        return "MATCH_EXACT"
    if flatten(candidate) == flatten(surface_reference):
        return "MATCH_WORD_BOUNDARIES"
    return "DIFFERS"


PREFERRED_ROMAJI_BY_KANA = {
    "こんにちは": "konnichiwa",
    "こんばんは": "konbanwa",
    "はつか": "hatsuka",
    "サンドイッチ": "sandoitchi",
    "ボランティア": "borantia",
    "パーティールーム": "paatii ruumu",
    "ミーティング": "miitingu",
    "ファイト": "faito",
    "ファイル": "fairu",
    "それはいいですね。": "sore wa ii desu ne.",
    "それはいけませんね。": "sore wa ikemasen ne.",
    "うーん。": "uun.",
    "困ったなあ。": "komatta naa.",
    "ちょっとお願いがあるんですが。": "chotto onegai ga arun desu ga.",
    "お先にどうぞ。": "osaki ni douzo.",
    "ああ、よかった。": "aa, yokatta.",
    "覚えていません。": "oboete imasen.",
    "ご苦労さま。": "gokurousama.",
    "何かご希望がありますか。": "nanika gokibou ga arimasu ka.",
    "～とか、～とか": "~ toka, ~ toka.",
    "これでいいですか。": "kore de ii desu ka.",
    "これで終わりましょう。": "kore de owarimashou.",
    "よかったですね。": "yokatta desu ne.",
    "あ、いけない。": "a, ikenai.",
    "お先に失礼します。": "osaki ni shitsurei shimasu.",
    "お疲れさまでした。": "otsukaresama deshita.",
    "どうでしょうか。": "dou deshou ka.",
    "どうなさいますか。": "dou nasaimasu ka.",
    "どういう風になさいますか。": "dou iu fuu ni nasaimasu ka.",
    "みたいにしてください。": "mitai ni shite kudasai.",
    "これでよろしいでしょうか。": "kore de yoroshii deshou ka.",
    "どうもお疲れ様でした。": "doumo otsukaresama deshita.",
    "DVD（ディーブイディー）": "DVD (diibuidii)",
    "楽しみにしています。": "tanoshimi ni shite imasu.",
    "以上です。": "ijou desu.",
    "申し訳ありません。": "moushiwake arimasen.",
    "お待たせしました。": "omatase shimashita.",
    "今いいでしょうか。": "ima ii deshou ka.",
    "どちらさまでしょうか。": "dochira sama deshou ka.",
    "構いません。": "kamaimasen.",
    "いいことですね。": "ii koto desu ne.",
    "お忙しいですか。": "oisogashii desu ka.",
    "よろしくお伝えください。": "yoroshiku otsutae kudasai.",
    "失礼いたします。": "shitsurei itashimasu.",
    "一言よろしいでしょうか。": "hitokoto yoroshii deshou ka.",
}
APPROVED_ROMAJI_VARIANTS_BY_KANA = {
    "しゅっちょう": {"shucchou"},
    "しゅっちょうする": {"shucchou suru"},
    "しゅっちょうします": {"shucchoushimasu"},
}


def is_approved_lexical_spelling(kana: str, manual: str) -> bool:
    normalized_manual = flatten(manual)
    preferred = PREFERRED_ROMAJI_BY_KANA.get(kana)
    approved = set(APPROVED_ROMAJI_VARIANTS_BY_KANA.get(kana, set()))
    if preferred:
        approved.add(preferred)
    return any(normalized_manual == flatten(value) for value in approved)


def is_plain_japanese_kana(value: str) -> bool:
    return bool(value) and not re.search(
        r"[^ぁ-ゖァ-ヺー・\s。、！？!?「」『』（）()～〜~A-Za-z0-9]", value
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
    skipped_example_suggestions = []
    automatic_exact = 0
    automatic_spacing = 0
    automatic_spelling = 0
    vocabulary_exact = 0
    vocabulary_spacing = 0
    vocabulary_spelling = 0
    vocabulary_skipped = 0
    approved_vocabulary_spellings = 0
    automatic_surface_checks = {
        "MATCH_EXACT": 0, "MATCH_WORD_BOUNDARIES": 0,
        "DIFFERS": 0, "UNAVAILABLE": 0,
    }
    vocabulary_surface_checks = {
        "MATCH_EXACT": 0, "MATCH_WORD_BOUNDARIES": 0,
        "DIFFERS": 0, "UNAVAILABLE": 0,
    }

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
        surface_check = compare_surface_reference(fude, surface_reference)
        automatic_surface_checks[surface_check] += 1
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
            "surfaceCrossCheck": surface_check,
        })

    # The exporter skips examples when Fude's reading index cannot resolve
    # every kanji. Keep them visible in the report and ask Cutlet for a candidate
    # whole-sentence romanization; this is a suggestion for review, not an
    # automatic replacement of the source data.
    for row in source.get("skipped", []):
        surface = row.get("surface")
        if not surface:
            continue
        try:
            suggested_romaji = converter.romaji(surface)
            skipped_example_suggestions.append({
                **row,
                "cutletRomajiSuggestion": suggested_romaji,
                "suggestionStatus": "REVIEW_REQUIRED",
            })
        except Exception as error:
            skipped_example_suggestions.append({
                **row,
                "cutletRomajiSuggestion": None,
                "suggestionStatus": "REFERENCE_ERROR",
                "error": str(error),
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
        surface_check = compare_surface_reference(manual, surface_reference)
        vocabulary_surface_checks[surface_check] += 1
        if manual_normalized == reference_normalized:
            vocabulary_exact += 1
            continue
        # These readings are lexical/orthographic conventions already covered
        # by the dedicated Wanakana audit; Cutlet's kana tokenizer is not the
        # authority for them (e.g. greetings and 出張).
        if is_approved_lexical_spelling(kana, manual):
            vocabulary_exact += 1
            approved_vocabulary_spellings += 1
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
            "surfaceCrossCheck": surface_check,
        })

    summary = {
        "automaticExamplesCompared": automatic_exact + automatic_spacing + automatic_spelling,
        "automaticExactMatches": automatic_exact,
        "automaticWordBoundaryDifferences": automatic_spacing,
        "automaticSpellingDifferences": automatic_spelling,
        "automaticSurfaceCrossCheck": automatic_surface_checks,
        "curatedVocabularyCompared": vocabulary_exact + vocabulary_spacing + vocabulary_spelling,
        "curatedVocabularyApprovedLexicalVariants": approved_vocabulary_spellings,
        "curatedVocabularyExactMatches": vocabulary_exact,
        "curatedVocabularyWordBoundaryDifferences": vocabulary_spacing,
        "curatedVocabularySpellingDifferences": vocabulary_spelling,
        "curatedVocabularySurfaceCrossCheck": vocabulary_surface_checks,
        "curatedVocabularySkipped": vocabulary_skipped,
        "examplesSkippedByExporter": source.get("metrics", {}).get("skippedExamples", 0),
        "skippedExamplesWithCutletSuggestion": len(skipped_example_suggestions),
    }

    report = {
        "generatedFrom": str(source_path),
        "reference": "Cutlet / Fugashi / UniDic-Lite, Modified Hepburn",
        "scope": source.get("scope"),
        "summary": summary,
        "automaticRomajiDifferences": example_results,
        "curatedVocabularyDifferences": vocabulary_results,
        "exporterSkippedExamples": source.get("skipped", []),
        "skippedExampleCutletSuggestions": skipped_example_suggestions,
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
    print("  Beda susunan ejaan (perlu ditinjau, bukan verdict otomatis): " + str(automatic_spelling))
    print("  Pemeriksaan tambahan dari tulisan kanji: " + json.dumps(automatic_surface_checks, ensure_ascii=False))
    print("Kosakata manual dibandingkan: " + str(summary["curatedVocabularyCompared"]))
    print("  Sama persis setelah normalisasi: " + str(vocabulary_exact))
    print("  Beda batas kata/spasi: " + str(vocabulary_spacing))
    print("  Beda susunan ejaan: " + str(vocabulary_spelling))
    print("  Variasi leksikal yang sudah disetujui: " + str(approved_vocabulary_spellings))
    print("  Pemeriksaan tambahan dari tulisan kanji: " + json.dumps(vocabulary_surface_checks, ensure_ascii=False))
    print("Kosakata dilewati (placeholder/non-kana): " + str(vocabulary_skipped))
    print("Contoh dilewati exporter: " + str(summary["examplesSkippedByExporter"]))
    print("Contoh yang mendapat saran Cutlet (perlu ditinjau): " + str(summary["skippedExamplesWithCutletSuggestion"]))
    print("Laporan lengkap: " + str(output_path))

    # This audit is a differential report, not an automatic verdict:
    # dictionary readings and legitimate segmentation styles still need review.
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
