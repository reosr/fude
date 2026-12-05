#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Module = require("node:module");
const ts = require("typescript");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHAPTER_FILES = [
  "data/bab-chunk-1-to-10.json",
  "data/bab-chunk-11-to-20.json",
  "data/bab-chunk-21-to-30.json",
  "data/bab-chunk-31-to-40.json",
  "data/bab-chunk-41-to-50.json",
  "data/n3-bunpou.json",
];

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(ROOT, relativePath), "utf8"));
}

async function readSource(relativePath) {
  return readFile(path.join(ROOT, relativePath), "utf8");
}

function loadTypeScriptModule(source, relativePath, customRequire = undefined) {
  const filename = path.join(ROOT, relativePath);
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      resolveJsonModule: true,
    },
    reportDiagnostics: true,
  });
  const errors = (compiled.diagnostics ?? []).filter(
    (item) => item.category === ts.DiagnosticCategory.Error,
  );
  if (errors.length > 0) {
    throw new Error(
      relativePath + " transpile error: " +
      errors.map((item) => ts.flattenDiagnosticMessageText(item.messageText, "\n")).join("\n"),
    );
  }

  const loaded = new Module(filename);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  const originalRequire = loaded.require.bind(loaded);
  loaded.require = (specifier) => {
    if (customRequire) {
      const result = customRequire(specifier);
      if (result.found) return result.value;
    }
    return originalRequire(specifier);
  };
  loaded._compile(compiled.outputText, filename);
  return loaded.exports;
}

function decodeHtmlText(value) {
  return String(value ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function appendPlainText(source, value, segmentTextByReadingIndex) {
  const plain = decodeHtmlText(value);
  if (!plain) return;
  const segments = segmentTextByReadingIndex(plain);
  for (const segment of segments) {
    const start = source.surface.length;
    source.surface += segment.text;
    if (segment.reading) {
      source.rubySpans.push({
        start,
        end: source.surface.length,
        reading: segment.reading,
      });
    }
  }
}

function appendRuby(source, base, reading) {
  if (!base) return;
  const start = source.surface.length;
  source.surface += base;
  if (reading) {
    source.rubySpans.push({
      start,
      end: source.surface.length,
      reading,
    });
  }
}

function createRomajiSourceFromHtml(html, segmentTextByReadingIndex) {
  const source = { surface: "", rubySpans: [] };
  const rubyPattern = /<ruby\b[^>]*>([\s\S]*?)<\/ruby>/gi;
  let cursor = 0;
  let match;

  while ((match = rubyPattern.exec(String(html ?? ""))) !== null) {
    appendPlainText(
      source,
      String(html).slice(cursor, match.index),
      segmentTextByReadingIndex,
    );

    const body = match[1];
    const rtMatch = /<rt\b[^>]*>([\s\S]*?)<\/rt>/i.exec(body);
    if (rtMatch) {
      const baseHtml =
        body.slice(0, rtMatch.index) +
        body.slice(rtMatch.index + rtMatch[0].length);
      appendRuby(
        source,
        decodeHtmlText(baseHtml),
        decodeHtmlText(rtMatch[1]),
      );
    } else {
      appendPlainText(source, body, segmentTextByReadingIndex);
    }
    cursor = rubyPattern.lastIndex;
  }

  appendPlainText(
    source,
    String(html ?? "").slice(cursor),
    segmentTextByReadingIndex,
  );
  return source;
}

function getKanaFromSource(source) {
  let cursor = 0;
  let result = "";
  while (cursor < source.surface.length) {
    const span = source.rubySpans.find(
      (item) => item.start <= cursor && cursor < item.end,
    );
    if (span) {
      if (span.start !== cursor) return null;
      result += span.reading;
      cursor = span.end;
      continue;
    }

    const character = source.surface.slice(cursor, cursor + 1);
    if (/[㐀-䶿一-鿿々〆ヵヶ]/u.test(character)) return null;
    result += character;
    cursor += 1;
  }
  return result;
}

function getUncoveredKanjiRuns(source) {
  const covered = new Array(source.surface.length).fill(false);
  for (const span of source.rubySpans) {
    for (let index = span.start; index < span.end; index += 1) covered[index] = true;
  }
  const runs = [];
  let current = "";
  for (let index = 0; index < source.surface.length; index += 1) {
    const character = source.surface[index];
    const isKanji = /[\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶ]/u.test(character);
    if (isKanji && !covered[index]) current += character;
    else if (current) { runs.push(current); current = ""; }
  }
  if (current) runs.push(current);
  return runs;
}

function stripHtml(value) {
  return String(value ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&");
}

async function main() {
  const readingIndex = await readJson("data/japanese-reading-index.json");
  const japaneseTextSource = await readSource("lib/japanese-text.ts");
  const romajiEngineSource = await readSource("lib/japanese-romaji.ts");

  const japaneseText = loadTypeScriptModule(
    japaneseTextSource,
    "lib/japanese-text.ts",
    (specifier) => specifier === "@/data/japanese-reading-index.json"
      ? { found: true, value: readingIndex }
      : { found: false },
  );
  const romajiEngine = loadTypeScriptModule(
    romajiEngineSource,
    "lib/japanese-romaji.ts",
  );

  const examples = [];
  const skipped = [];
  for (const relativePath of CHAPTER_FILES) {
    const chapters = await readJson(relativePath);
    for (const chapter of chapters) {
      const level = chapter.level ?? (relativePath.endsWith("n3-bunpou.json") ? "N3" : "N5");
      const chapterNumber = chapter.chapterNumber ?? chapter.bab;
      for (let grammarIndex = 0; grammarIndex < (chapter.grammar ?? []).length; grammarIndex += 1) {
        const grammar = chapter.grammar[grammarIndex];
        for (let exampleIndex = 0; exampleIndex < (grammar.examples ?? []).length; exampleIndex += 1) {
          const example = grammar.examples[exampleIndex];
          if (typeof example.kanji !== "string" || !example.kanji.trim()) continue;

          const source = createRomajiSourceFromHtml(
            example.kanji,
            japaneseText.segmentTextByReadingIndex,
          );
          const kana = getKanaFromSource(source);
          const fudeRomaji = romajiEngine.romanizeJapaneseSource(source);
          const row = {
            id: level + "-Bab-" + chapterNumber + "-grammar-" + (grammarIndex + 1) + "-example-" + (exampleIndex + 1),
            sourceFile: relativePath,
            level,
            chapter: chapterNumber,
            grammar: stripHtml(grammar.pattern),
            surface: source.surface,
            kana,
            fudeRomaji,
          };
          if (!kana || !fudeRomaji) {
            skipped.push({
              ...row,
              uncoveredKanjiRuns: getUncoveredKanjiRuns(source),
              reason: !kana ? "reading unavailable for one or more kanji" : "Fude romanizer returned null",
            });
          } else {
            examples.push(row);
          }
        }
      }

      // Include N3 vocabulary-lesson examples in the same independent romaji audit.
      for (let lessonIndex = 0; lessonIndex < (chapter.vocabLessons ?? []).length; lessonIndex += 1) {
        const lesson = chapter.vocabLessons[lessonIndex];
        for (let exampleIndex = 0; exampleIndex < (lesson.examples ?? []).length; exampleIndex += 1) {
          const example = lesson.examples[exampleIndex];
          if (typeof example.kanji !== "string" || !example.kanji.trim()) continue;

          const source = createRomajiSourceFromHtml(
            example.kanji,
            japaneseText.segmentTextByReadingIndex,
          );
          const kana = getKanaFromSource(source);
          const fudeRomaji = romajiEngine.romanizeJapaneseSource(source);
          const row = {
            id: level + "-Bab-" + chapterNumber + "-vocab-lesson-" + (lessonIndex + 1) + "-example-" + (exampleIndex + 1),
            sourceFile: relativePath,
            level,
            chapter: chapterNumber,
            grammar: "Kosakata: " + String(lesson.title ?? "Submateri " + (lessonIndex + 1)),
            surface: source.surface,
            kana,
            fudeRomaji,
          };
          if (!kana || !fudeRomaji) {
            skipped.push({
              ...row,
              uncoveredKanjiRuns: getUncoveredKanjiRuns(source),
              reason: !kana ? "reading unavailable for one or more kanji" : "Fude romanizer returned null",
            });
          } else {
            examples.push(row);
          }
        }
      }
    }
  }

  const vocabularyData = await readJson("data/kosakata.json");
  const vocabulary = [];
  for (const chapter of vocabularyData) {
    for (const entry of chapter.vocab ?? []) {
      if (!entry.kana || !entry.romaji) continue;
      vocabulary.push({
        id: "Minna-Bab-" + chapter.bab + "-" + entry.kanji,
        level: entry.level ?? chapter.level ?? "N5/N4",
        surface: entry.kanji,
        kana: entry.kana,
        manualRomaji: entry.romaji,
      });
    }
  }

  // Audit every headword in the N3 curriculum too; the earlier exporter only
  // included Minna vocabulary, which left all 1,451 N3 words out of comparison.
  const n3VocabularyData = await readJson("data/n3-bunpou.json");
  for (const chapter of n3VocabularyData) {
    for (const entry of chapter.vocab ?? []) {
      if (!entry.kana || !entry.romaji) continue;
      vocabulary.push({
        id: "N3-Bab-" + chapter.bab + "-" + entry.kanji,
        level: "N3",
        bab: chapter.bab,
        surface: entry.kanji,
        kana: entry.kana,
        manualRomaji: entry.romaji,
      });
    }
  }

  const output = {
    generatedAt: new Date().toISOString(),
    scope: "Minna N5/N4, all N3 Bunpou and vocabulary-lesson examples, Minna vocabulary, and all N3 vocabulary headwords",
    metrics: {
      chapterFiles: CHAPTER_FILES.length,
      automaticRomajiExamples: examples.length,
      skippedExamples: skipped.length,
      curatedVocabularyEntries: vocabulary.length,
    },
    examples,
    vocabulary,
    skipped,
  };

  const destination = path.resolve(
    ROOT,
    process.argv[2] ?? "romaji-corpus-source.json",
  );
  await writeFile(destination, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log("Romaji corpus export");
  console.log("Examples passed to cross-check: " + examples.length);
  console.log("Examples skipped (missing reading / null output): " + skipped.length);
  console.log("Curated vocabulary entries: " + vocabulary.length);
  console.log("JSON: " + path.relative(ROOT, destination));
}

main().catch((error) => {
  console.error("Romaji corpus export failed:", error);
  process.exitCode = 1;
});
