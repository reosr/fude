#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toRomaji } from "wanakana";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KAMUS_PATH = path.join(ROOT, "data", "kamus-kerja.json");

function normalize(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    // Fude uses "o" for the particle を; Wanakana may return "wo".
    .replace(/\bwo\b/gu, "o")
    .replace(/[\s'’‐‑–—-]+/gu, "")
    .replace(/[^a-z0-9]/gu, "");
}

function isKana(value) {
  return /^[\p{Script=Hiragana}\p{Script=Katakana}ー・]+$/u.test(value);
}

async function main() {
  const entries = JSON.parse(await readFile(KAMUS_PATH, "utf8"));
  const failures = [];
  const skipped = [];
  const seen = new Set();

  for (const entry of entries) {
    const label = entry.kanji + " (" + entry.kana + ")";
    const key = entry.kanji + "|" + entry.kana;

    if (seen.has(key)) {
      failures.push({ word: label, reason: "duplicate kanji+kana key" });
    }
    seen.add(key);

    if (!entry.kana || !entry.romaji || !isKana(entry.kana)) {
      skipped.push({ word: label, reason: "missing romaji or non-kana placeholder" });
      continue;
    }

    let expected;
    try {
      expected = toRomaji(entry.kana, { upcaseKatakana: false });
    } catch (error) {
      failures.push({
        word: label,
        reason: "Wanakana conversion failed",
        error: String(error),
      });
      continue;
    }

    if (normalize(entry.romaji) !== normalize(expected)) {
      failures.push({
        word: label,
        kana: entry.kana,
        storedRomaji: entry.romaji,
        wanakanaRomaji: expected,
        reason: "spelling differs after ignoring word separators",
      });
    }

    if (
      entry.type === "Irregular" &&
      entry.kana.endsWith("する") &&
      entry.kana !== "する" &&
      !/\ssuru$/iu.test(entry.romaji)
    ) {
      failures.push({
        word: label,
        storedRomaji: entry.romaji,
        reason: "compound する headword must separate the suru element",
      });
    }
  }

  const byLevel = Object.fromEntries(
    [...new Set(entries.map((entry) => entry.jlptLevel))]
      .sort()
      .map((level) => [level, entries.filter((entry) => entry.jlptLevel === level).length]),
  );

  console.log("FUDE — CONJUGATION ROMAJI AUDIT");
  console.log("================================");
  console.log("Dictionary entries: " + entries.length);
  console.log("By JLPT level: " + JSON.stringify(byLevel));
  console.log("Skipped placeholders: " + skipped.length);
  console.log("Duplicate kanji+kana keys: " + failures.filter((item) => item.reason === "duplicate kanji+kana key").length);
  console.log("Romaji / structure failures: " + failures.length);
  for (const failure of failures.slice(0, 100)) {
    console.error(JSON.stringify(failure));
  }

  if (failures.length > 0) {
    console.error("\nAudit failed. Review the entries above; do not auto-replace them.");
    process.exitCode = 1;
    return;
  }

  console.log("\nAll conjugation headwords match Wanakana at the spelling level.");
  console.log("Note: this check ignores spaces/hyphens and does not determine lexical meaning.");
}

main().catch((error) => {
  console.error("Conjugation romaji audit failed:", error);
  process.exitCode = 1;
});
