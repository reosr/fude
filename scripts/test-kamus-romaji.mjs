#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toRomaji } from "wanakana";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const SOURCES = [
  {
    label: "Kamus konjugasi",
    path: path.join(ROOT, "data", "kamus-kerja.json"),
    checkUniqueHeadwords: true,
  },
  {
    label: "Kosakata Minna",
    path: path.join(ROOT, "data", "kosakata.json"),
    checkUniqueHeadwords: false,
  },
  {
    label: "Kosakata N3",
    path: path.join(ROOT, "data", "n3-bunpou.json"),
    checkUniqueHeadwords: true,
  },
];

// Prefer standard lexical spellings where a kana-only transliterator cannot
// know an established reading/orthographic convention.
const PREFERRED_ROMAJI_BY_KANA = new Map([
  ["こんにちは", "konnichiwa"],
  ["こんばんは", "konbanwa"],
  ["はつか", "hatsuka"],
  ["ファックス", "fakkusu"],
  ["ファックスする", "fakkusu suru"],
  ["フォーク", "fooku"],
  ["ばあいは", "baai wa"],
  ["〜のは", "~no wa"],
  ["サンドイッチ", "sandoitchi"],
  ["ボランティア", "borantia"],
  ["パーティールーム", "paatii ruumu"],
  ["ミーティング", "miitingu"],
  ["ファイト", "faito"],
  ["ファイル", "fairu"],
  ["それはいいですね。", "sore wa ii desu ne."],
  ["それはいけませんね。", "sore wa ikemasen ne."],
  ["うーん。", "uun."],
  // These are established lexical or loanword spellings that a kana-only
  // converter may not reproduce without lexical/context awareness.
  ["あるいは", "aruiwa"],
  ["じつは", "jitsu wa"],
  ["オフィス", "ofisu"],
  ["ソファー", "sofaa"],
  ["パーティー", "paatii"],
  ["それはおもしろいですね", "sore wa omoshiroi desu ne"],
  ["ダイニングキッチン", "dainingu kicchin"],
  ["困ったなあ。", "komatta naa."],
  ["ちょっとお願いがあるんですが。", "chotto onegai ga arun desu ga."],
  ["お先にどうぞ。", "osaki ni douzo."],
  ["ああ、よかった。", "aa, yokatta."],
  ["覚えていません。", "oboete imasen."],
  ["ご苦労さま。", "gokurousama."],
  ["何かご希望がありますか。", "nanika gokibou ga arimasu ka."],
  ["～とか、～とか", "~ toka, ~ toka."],
  ["これでいいですか。", "kore de ii desu ka."],
  ["これで終わりましょう。", "kore de owarimashou."],
  ["よかったですね。", "yokatta desu ne."],
  ["あ、いけない。", "a, ikenai."],
  ["お先に失礼します。", "osaki ni shitsurei shimasu."],
  ["お疲れさまでした。", "otsukaresama deshita."],
  ["どうでしょうか。", "dou deshou ka."],
  ["どうなさいますか。", "dou nasaimasu ka."],
  ["どういう風になさいますか。", "dou iu fuu ni nasaimasu ka."],
  ["みたいにしてください。", "mitai ni shite kudasai."],
  ["これでよろしいでしょうか。", "kore de yoroshii deshou ka."],
  ["どうもお疲れ様でした。", "doumo otsukaresama deshita."],
  ["DVD（ディーブイディー）", "DVD (diibuidii)"],
  ["楽しみにしています。", "tanoshimi ni shite imasu."],
  ["以上です。", "ijou desu."],
  ["申し訳ありません。", "moushiwake arimasen."],
  ["お待たせしました。", "omatase shimashita."],
  ["今いいでしょうか。", "ima ii deshou ka."],
  ["どちらさまでしょうか。", "dochira sama deshou ka."],
  ["構いません。", "kamaimasen."],
  ["いいことですね。", "ii koto desu ne."],
  ["お忙しいですか。", "oisogashii desu ka."],
  ["よろしくお伝えください。", "yoroshiku otsutae kudasai."],
  ["失礼いたします。", "shitsurei itashimasu."],
  ["一言よろしいでしょうか。", "hitokoto yoroshii deshou ka."],
]);

// Both spellings of 出張 are established in Japanese learning dictionaries.
// Fude currently keeps "shucchou" for consistency with the existing Minna data.
const APPROVED_ROMAJI_VARIANTS_BY_KANA = new Map([
  ["しゅっちょう", ["shucchou"]],
  ["しゅっちょうする", ["shucchou suru"]],
  ["しゅっちょうします", ["shucchoushimasu"]],
]);

const ROMAJI_FORMATTING_BY_SURFACE = new Map([
  ["サンドイッチ", "sandoitchi"],
  ["ボランティア", "borantia"],
  ["パーティールーム", "paatii ruumu"],
  ["ミーティング", "miitingu"],
  ["それはいいですね。", "sore wa ii desu ne."],
  ["それはいけませんね。", "sore wa ikemasen ne."],
  ["ファイト", "faito"],
  ["ファイル", "fairu"],
  ["うーん。", "uun."],
  ["困ったなあ。", "komatta naa."],
  ["ちょっとお願いがあるんですが。", "chotto onegai ga arun desu ga."],
  ["お先にどうぞ。", "osaki ni douzo."],
  ["ああ、よかった。", "aa, yokatta."],
  ["覚えていません。", "oboete imasen."],
  ["ご苦労さま。", "gokurousama."],
  ["何かご希望がありますか。", "nanika gokibou ga arimasu ka."],
  ["～とか、～とか", "~ toka, ~ toka."],
  ["これでいいですか。", "kore de ii desu ka."],
  ["これで終わりましょう。", "kore de owarimashou."],
  ["よかったですね。", "yokatta desu ne."],
  ["あ、いけない。", "a, ikenai."],
  ["お先に失礼します。", "osaki ni shitsurei shimasu."],
  ["お疲れさまでした。", "otsukaresama deshita."],
  ["どうでしょうか。", "dou deshou ka."],
  ["どうなさいますか。", "dou nasaimasu ka."],
  ["どういう風になさいますか。", "dou iu fuu ni nasaimasu ka."],
  ["みたいにしてください。", "mitai ni shite kudasai."],
  ["これでよろしいでしょうか。", "kore de yoroshii deshou ka."],
  ["どうもお疲れ様でした。", "doumo otsukaresama deshita."],
  ["DVD（ディーブイディー）", "DVD (diibuidii)"],
  ["楽しみにしています。", "tanoshimi ni shite imasu."],
  ["以上です。", "ijou desu."],
  ["申し訳ありません。", "moushiwake arimasen."],
  ["お待たせしました。", "omatase shimashita."],
  ["今いいでしょうか。", "ima ii deshou ka."],
  ["どちらさまでしょうか。", "dochira sama deshou ka."],
  ["構いません。", "kamaimasen."],
  ["いいことですね。", "ii koto desu ne."],
  ["お忙しいですか。", "oisogashii desu ka."],
  ["よろしくお伝えください。", "yoroshiku otsutae kudasai."],
  ["失礼いたします。", "shitsurei itashimasu."],
  ["一言よろしいでしょうか。", "hitokoto yoroshii deshou ka."],
  ["ダイニングキッチン", "dainingu kicchin"],
  ["実は", "jitsu wa"],
]);
function normalize(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    // を is written "o" in Fude, while some converters return "wo".
    .replace(/wo/gu, "o")
    .replace(/[\s'’‐‑–—-]+/gu, "")
    .replace(/[^a-z0-9]/gu, "");
}

function isKana(value) {
  return /^[\p{Script=Hiragana}\p{Script=Katakana}ー・。、！？!?「」『』（）()～〜A-Za-z0-9\s]+$/u.test(value);
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

async function main() {
  const failures = [];
  const totals = [];
  let skipped = 0;

  for (const source of SOURCES) {
    const entries = await readJson(source.path);
    const seen = new Set();
    let compared = 0;
    let duplicateCount = 0;
    const flatEntries = entries.flatMap((item) =>
      Array.isArray(item.vocab) ? item.vocab : [item],
    );

    for (const entry of flatEntries) {
      const label = entry.kanji + " (" + entry.kana + ")";
      const key = entry.kanji + "|" + entry.kana;

      if (source.checkUniqueHeadwords && seen.has(key)) {
        duplicateCount += 1;
        failures.push({ source: source.label, word: label, reason: "duplicate kanji+kana key" });
      }
      seen.add(key);

      if (!entry.kana || !entry.romaji || !isKana(entry.kana)) {
        skipped += 1;
        continue;
      }

      let converted;
      try {
        converted = toRomaji(entry.kana, { upcaseKatakana: false });
      } catch (error) {
        failures.push({
          source: source.label,
          word: label,
          reason: "Wanakana conversion failed",
          error: String(error),
        });
        continue;
      }

      const preferred = PREFERRED_ROMAJI_BY_KANA.get(entry.kana);
      const expected = preferred ?? converted;
      const approved = [
        expected,
        ...(APPROVED_ROMAJI_VARIANTS_BY_KANA.get(entry.kana) ?? []),
      ];

      if (!approved.some((candidate) => normalize(entry.romaji) === normalize(candidate))) {
        failures.push({
          source: source.label,
          word: label,
          kana: entry.kana,
          storedRomaji: entry.romaji,
          wanakanaRomaji: converted,
          preferredRomaji: preferred ?? null,
          approvedVariants: approved,
          reason: "spelling differs after normalizing particle を and word separators",
        });
      }

      const requiredRomajiFormat = ROMAJI_FORMATTING_BY_SURFACE.get(entry.kanji);
      if (requiredRomajiFormat && entry.romaji.trim() !== requiredRomajiFormat) {
        failures.push({
          source: source.label,
          word: label,
          storedRomaji: entry.romaji,
          expectedRomajiFormat: requiredRomajiFormat,
          reason: "romaji spacing or punctuation differs from the curated display format",
        });
      }

      if (/[。、！？「」『』（）]/u.test(entry.romaji)) {
        failures.push({
          source: source.label,
          word: label,
          storedRomaji: entry.romaji,
          reason: "romaji must use Latin punctuation, not Japanese punctuation",
        });
      }

      if (
        source.checkUniqueHeadwords &&
        entry.type === "Irregular" &&
        entry.kana.endsWith("する") &&
        !entry.kana.endsWith("っする") &&
        entry.kana !== "する" &&
        !/\ssuru$/iu.test(entry.romaji)
      ) {
        failures.push({
          source: source.label,
          word: label,
          storedRomaji: entry.romaji,
          reason: "compound する headword must separate the suru element",
        });
      }

      compared += 1;
    }

    totals.push({
      source: source.label,
      total: flatEntries.length,
      compared,
      duplicateHeadwords: duplicateCount,
    });
  }

  const kamus = await readJson(path.join(ROOT, "data", "kamus-kerja.json"));
  const specialSokuonForms = [
    ["たっする", "tassuru"],
    ["たっします", "tasshimasu"],
    ["たっして", "tasshite"],
    ["ばっする", "bassuru"],
    ["ばっします", "basshimasu"],
    ["ばっして", "basshite"],
  ];
  for (const [kana, expected] of specialSokuonForms) {
    const actual = toRomaji(kana, { upcaseKatakana: false });
    if (normalize(actual) !== normalize(expected)) {
      failures.push({
        source: "Sokuon suru regression",
        kana,
        wanakanaRomaji: actual,
        expected,
        reason: "sokuon before する must carry its doubled consonant into romanization",
      });
    }
  }

  const byLevel = Object.fromEntries(
    [...new Set(kamus.map((entry) => entry.jlptLevel))]
      .sort()
      .map((level) => [level, kamus.filter((entry) => entry.jlptLevel === level).length]),
  );

  console.log("FUDE — ROMAJI AUDIT");
  console.log("===================");
  for (const total of totals) {
    console.log(
      total.source + ": " + total.compared + "/" + total.total +
      " checked; duplicate headwords: " + total.duplicateHeadwords,
    );
  }
  console.log("Conjugation entries by JLPT level: " + JSON.stringify(byLevel));
  console.log("Skipped placeholders: " + skipped);
  console.log("Romaji / structure failures: " + failures.length);
  for (const failure of failures.slice(0, 100)) {
    console.error(JSON.stringify(failure));
  }

  if (failures.length > 0) {
    console.error("\nAudit failed. Review the entries above; do not auto-replace them.");
    process.exitCode = 1;
    return;
  }

  console.log("\nAll checked headwords match the approved Fude romanization conventions.");
  console.log("Note: this verifies kana-to-romaji consistency, not lexical meaning or word choice.");
}

main().catch((error) => {
  console.error("Romaji audit failed:", error);
  process.exitCode = 1;
});
