#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const args = new Set(process.argv.slice(2));
const checkStructure = args.has("--check-structure");
const asJson = args.has("--json");

function readText(relativePath) {
  const fullPath = path.join(root, relativePath);
  if (!fs.existsSync(fullPath)) throw new Error("File wajib tidak ditemukan: " + relativePath);
  return fs.readFileSync(fullPath, "utf8");
}

function extractObjectKeys(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  if (start < 0) throw new Error("Marker tidak ditemukan: " + startMarker);
  const end = endMarker ? source.indexOf(endMarker, start + startMarker.length) : -1;
  const block = source.slice(start, end < 0 ? source.length : end);
  const entries = [...block.matchAll(/^\s*"(\d+):(\d+)"\s*:/gm)].map((m) => m[1] + ":" + m[2]);
  const counts = new Map();
  for (const key of entries) counts.set(key, (counts.get(key) ?? 0) + 1);
  return {
    keys: new Set(entries),
    duplicates: [...counts].filter(([, count]) => count > 1).map(([key]) => key),
    entries: entries.length,
  };
}

function extractFlatKeys(source, marker, endMarker) {
  const start = source.indexOf(marker);
  if (start < 0) throw new Error("Marker tidak ditemukan: " + marker);
  const end = endMarker ? source.indexOf(endMarker, start + marker.length) : -1;
  const block = source.slice(start, end < 0 ? source.length : end);
  return [...block.matchAll(/^\s*"(\d+:\d+)"\s*:/gm)].map((m) => m[1]);
}

function visibleHtml(value) {
  return String(value ?? "")
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/giu, "")
    .replace(/<rp\b[^>]*>[\s\S]*?<\/rp>/giu, "")
    .replace(/<[^>]+>/gu, "")
    .replace(/&nbsp;/giu, " ")
    .replace(/&amp;/giu, "&")
    .replace(/&lt;/giu, "<")
    .replace(/&gt;/giu, ">")
    .replace(/\s+/gu, "")
    .normalize("NFC");
}

function visibleDsl(value) {
  return String(value ?? "")
    .split("|")
    .map((chunk) => {
      const colon = chunk.indexOf(":");
      return colon < 0 ? chunk : chunk.slice(colon + 1);
    })
    .join("")
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/giu, "")
    .replace(/<rp\b[^>]*>[\s\S]*?<\/rp>/giu, "")
    .replace(/<[^>]+>/gu, "")
    .replace(/&nbsp;/giu, " ")
    .replace(/&amp;/giu, "&")
    .replace(/&lt;/giu, "<")
    .replace(/&gt;/giu, ">")
    .replace(/\s+/gu, "")
    .normalize("NFC");
}

function sorted(values) {
  return [...values].sort((a, b) => a.localeCompare(b, "en"));
}

const babChunkPaths = [
  "data/bab-chunk-1-to-10.json",
  "data/bab-chunk-11-to-20.json",
  "data/bab-chunk-21-to-30.json",
  "data/bab-chunk-31-to-40.json",
  "data/bab-chunk-41-to-50.json",
];
const babData = babChunkPaths.flatMap((relativePath) => JSON.parse(readText(relativePath)));
const visualSource = readText("lib/grammar-visuals.ts");
const formulaGuideSource = readText("lib/formula-guides.ts");
const colorSource = readText("lib/minna-example-colors.ts");
const exampleSegments = JSON.parse(readText("data/minna-example-segments.json"));

function parseColorMappings(source) {
  const marker = "export const MINNA_EXAMPLE_COLORS";
  const markerIndex = source.indexOf(marker);
  const start = source.indexOf("{", markerIndex);
  const end = source.indexOf("\n};", start);
  if (markerIndex < 0 || start < 0 || end < 0) {
    throw new Error("Peta warna contoh tidak dapat dibaca.");
  }

  const literal = source.slice(start, end + 2);
  let cleaned = "";
  let inString = false;
  let escaped = false;
  for (let index = 0; index < literal.length; index += 1) {
    const character = literal[index];
    if (inString) {
      cleaned += character;
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') {
      inString = true;
      cleaned += character;
      continue;
    }
    if (character === ",") {
      let lookahead = index + 1;
      while (lookahead < literal.length && /\s/u.test(literal[lookahead])) lookahead += 1;
      if (literal[lookahead] === "}" || literal[lookahead] === "]") continue;
    }
    cleaned += character;
  }
  return JSON.parse(cleaned);
}

function visibleTaggedText(value) {
  return String(value ?? "")
    .replace(/\[(\w):([^\]]+)\]|([^\[]+)/gu, (_match, _role, tagged, plain) => tagged ?? plain)
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/giu, "")
    .replace(/<rp\b[^>]*>[\s\S]*?<\/rp>/giu, "")
    .replace(/<[^>]+>/gu, "")
    .replace(/\s+/gu, "")
    .normalize("NFC");
}

function taggedRoleCounts(value) {
  const counts = new Map();
  for (const match of String(value ?? "").matchAll(/\[(\w):([^\]]+)\]/gu)) {
    counts.set(match[1], (counts.get(match[1]) ?? 0) + 1);
  }
  return counts;
}

const base = extractObjectKeys(visualSource, "export const MINNA_GRAMMAR_VISUALS", "const MINNA_ADDITIONAL_VISUALS");
const additional = extractObjectKeys(visualSource, "const MINNA_ADDITIONAL_VISUALS", "const MINNA_WORD_LEVEL_VISUALS");
const wordLevel = extractObjectKeys(visualSource, "const MINNA_WORD_LEVEL_VISUALS", "export function getMinnaGrammarVisual");
const formulaGuideKeys = new Set(extractFlatKeys(formulaGuideSource, "const GUIDES:", "const parse"));
const colorKeys = new Set(extractFlatKeys(colorSource, "export const MINNA_EXAMPLE_COLORS:", "function apply"));
const allVisualKeys = new Set([...base.keys, ...additional.keys, ...wordLevel.keys]);
const allPatternKeys = new Set();
const patternByKey = new Map();
const exampleTotalByChapter = new Map();
let totalPatterns = 0;
let totalExamples = 0;

for (const chapter of babData) {
  const chapterNumber = Number(chapter.bab);
  const grammar = Array.isArray(chapter.grammar) ? chapter.grammar : [];
  exampleTotalByChapter.set(chapterNumber, 0);
  grammar.forEach((pattern, patternIndex) => {
    const key = chapterNumber + ":" + patternIndex;
    allPatternKeys.add(key);
    patternByKey.set(key, pattern);
    const examples = Array.isArray(pattern.examples) ? pattern.examples : [];
    exampleTotalByChapter.set(chapterNumber, exampleTotalByChapter.get(chapterNumber) + examples.length);
    totalExamples += examples.length;
    totalPatterns += 1;
  });
}

const missingVisuals = sorted([...allPatternKeys].filter((key) => !allVisualKeys.has(key)));
const staleVisuals = sorted([...allVisualKeys].filter((key) => !allPatternKeys.has(key)));
const staleGuides = sorted([...formulaGuideKeys].filter((key) => !allPatternKeys.has(key)));
const staleColorConfigs = sorted([...colorKeys].filter((key) => !allPatternKeys.has(key)));
const colorMappings = parseColorMappings(colorSource);
const invalidColorMappings = [];
const roleAlignmentErrors = [];
let totalColorMapEntries = 0;
for (const [key, entries] of Object.entries(colorMappings)) {
  const pattern = patternByKey.get(key);
  if (!pattern) continue;
  for (const [entryIndex, pair] of entries.entries()) {
    totalColorMapEntries += 1;
    const japaneseTag = pair?.[0] ?? "";
    const translationTag = pair?.[1] ?? "";
    const matchesSource = (pattern.examples ?? []).some((item) =>
      visibleHtml(item.kanji ?? "") === visibleTaggedText(japaneseTag) &&
      visibleHtml(item.id ?? item.translation ?? "") === visibleTaggedText(translationTag),
    );
    if (!matchesSource) invalidColorMappings.push({ key, entryIndex });

    // Pemeriksaan pasangan per peran diberlakukan pada fondasi Bab 1–10.
    // Penutup sopan です (e) dan terjemahan tambahan (c) memang tidak selalu
    // punya blok pasangan Jepang satu-banding-satu.
    if (Number(key.split(":")[0]) <= 10) {
      const japaneseRoles = taggedRoleCounts(japaneseTag);
      const translationRoles = taggedRoleCounts(translationTag);
      const roles = new Set([...japaneseRoles.keys(), ...translationRoles.keys()]);
      for (const role of roles) {
        if (role === "e" || role === "c") continue;
        const japaneseCount = japaneseRoles.get(role) ?? 0;
        const translationCount = translationRoles.get(role) ?? 0;
        if (japaneseCount !== translationCount) {
          roleAlignmentErrors.push({ key, entryIndex, role, japaneseCount, translationCount });
        }
      }
    }
  }
}

const segmentEntries = Object.entries(exampleSegments);
const segmentRefs = [];
const badSegmentRefs = [];
const segmentTextMismatches = [];
for (const [key, value] of segmentEntries) {
  const match = key.match(/^(\d+):(\d+):(\d+)$/u);
  if (!match) {
    badSegmentRefs.push({ key, reason: "Format kunci harus bab:pola:contoh" });
    continue;
  }
  const chapterNumber = Number(match[1]);
  const patternIndex = Number(match[2]);
  const exampleIndex = Number(match[3]);
  const pattern = patternByKey.get(chapterNumber + ":" + patternIndex);
  const example = pattern?.examples?.[exampleIndex];
  if (!example) {
    badSegmentRefs.push({ key, reason: "Pola atau indeks contoh tidak ada pada data bab" });
    continue;
  }
  segmentRefs.push({ key, value });
  const sourceJapanese = visibleHtml(example.kanji ?? "");
  const authoredJapanese = visibleDsl(value?.jp);
  const sourceIndonesian = visibleHtml(example.id ?? example.translation ?? "");
  const authoredIndonesian = visibleDsl(value?.id);
  if (value?.jp && sourceJapanese !== authoredJapanese) {
    segmentTextMismatches.push({ key, field: "jp", mode: "full" });
  }
  if (value?.id && !sourceIndonesian.startsWith(authoredIndonesian)) {
    segmentTextMismatches.push({ key, field: "id", mode: "prefix" });
  }
}

const chapterRows = babData.map((chapter) => {
  const chapterNumber = Number(chapter.bab);
  const grammar = chapter.grammar ?? [];
  const keys = grammar.map((_, index) => chapterNumber + ":" + index);
  return {
    bab: chapterNumber,
    patterns: grammar.length,
    visualConfigured: keys.filter((key) => allVisualKeys.has(key)).length,
    visualFallback: keys.filter((key) => !allVisualKeys.has(key)).length,
    examples: exampleTotalByChapter.get(chapterNumber) ?? 0,
    manualExampleSegments: segmentRefs.filter((item) => item.key.startsWith(chapterNumber + ":")).length,
  };
});

const pairWordCalls = (visualSource.match(/pairWord\(/gu) ?? []).length;
const report = {
  summary: {
    chapters: babData.length,
    grammarPatterns: totalPatterns,
    examples: totalExamples,
    visualConfigKeys: allVisualKeys.size,
    patternsWithoutDedicatedVisualConfig: missingVisuals.length,
    staleVisualConfigKeys: staleVisuals.length,
    formulaGuideKeys: formulaGuideKeys.size,
    colorConfigKeys: colorKeys.size,
    colorMapEntries: totalColorMapEntries,
    invalidColorMapEntries: invalidColorMappings.length,
    roleAlignmentErrors: roleAlignmentErrors.length,
    manualExampleSegments: segmentRefs.length,
    explicitPairWordCalls: pairWordCalls,
  },
  findings: {
    missingVisuals,
    staleVisuals,
    staleFormulaGuides: staleGuides,
    staleColorConfigs,
    invalidColorMapEntries: invalidColorMappings,
    roleAlignmentErrors,
    invalidExampleSegmentRefs: badSegmentRefs,
    exampleSegmentTextMismatches: segmentTextMismatches,
  },
  byChapter: chapterRows,
};

if (asJson) {
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
} else {
  console.log("AUDIT VISUAL GRAMMAR MINNA NO NIHONGO");
  console.log("Bab: " + report.summary.chapters + " | Pola: " + totalPatterns + " | Contoh: " + totalExamples);
  console.log("Konfigurasi visual: " + allVisualKeys.size + " | Tanpa konfigurasi khusus: " + missingVisuals.length + " | Konfigurasi usang: " + staleVisuals.length);
  console.log("Peta warna: " + totalColorMapEntries + " entri (" + invalidColorMappings.length + " tidak cocok) | pasangan peran Bab 1–10: " + roleAlignmentErrors.length + " selisih | Segmentasi manual: " + segmentRefs.length);
  console.log("\nBab | Pola | Visual | Fallback | Contoh | Segmentasi manual");
  for (const row of chapterRows) {
    console.log(
      String(row.bab).padStart(2, "0") + " | " +
      String(row.patterns).padStart(4) + " | " +
      String(row.visualConfigured).padStart(6) + " | " +
      String(row.visualFallback).padStart(8) + " | " +
      String(row.examples).padStart(6) + " | " +
      String(row.manualExampleSegments).padStart(18),
    );
  }
  if (missingVisuals.length) console.log("\nPola fallback: " + missingVisuals.join(", "));
  if (staleVisuals.length) console.log("Konfigurasi visual usang: " + staleVisuals.join(", "));
  if (staleGuides.length) console.log("Formula guide usang: " + staleGuides.join(", "));
  if (staleColorConfigs.length) console.log("Pewarnaan contoh usang: " + staleColorConfigs.join(", "));
  if (badSegmentRefs.length) console.log("Referensi segmentasi tidak valid: " + badSegmentRefs.length);
  if (segmentTextMismatches.length) console.log("Teks segmentasi tidak cocok: " + segmentTextMismatches.length);
}

const structuralErrors =
  base.duplicates.length +
  additional.duplicates.length +
  wordLevel.duplicates.length +
  badSegmentRefs.length +
  invalidColorMappings.length +
  roleAlignmentErrors.length +
  segmentTextMismatches.length;
if (checkStructure && structuralErrors > 0) {
  console.error("Audit struktur gagal: " + structuralErrors + " masalah referensi/duplikasi.");
  process.exitCode = 1;
} else if (checkStructure) {
  console.log("Pemeriksaan struktur: lulus. Temuan kelengkapan visual tetap dicatat sebagai laporan.");
}
