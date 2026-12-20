#!/usr/bin/env node

import { readFile, mkdir, writeFile } from "node:fs/promises";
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
const FILES = {
  catalog: "data/sentence-generator/n5-bab1-vocabulary.json",
  grammarLexicon: "data/sentence-generator/grammar-pattern-lexicon.json",
  vocabularyLexicon: "data/sentence-generator/vocabulary-lexicon.json",
  component: "components/SentencePractice.tsx",
  romaji: "components/JapaneseReading.tsx",
  romajiEngine: "lib/japanese-romaji.ts",
  generator: "lib/sentence-generator/n5-bab1.ts",
  chapterGenerator: "lib/sentence-generator/chapter-examples.ts",
};
const LEVEL_RANK = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
const issues = [];
const metrics = {};
const sentenceTypeCounts = { statement: 0, question: 0, transformation: 0 };
const loadedJson = new Map();

function addIssue(severity, code, location, message, details = undefined) {
  issues.push({ severity, code, location, message, ...(details ? { details } : {}) });
}

function assert(condition, code, location, message, details = undefined) {
  if (!condition) addIssue("ERROR", code, location, message, details);
}

async function readText(relativePath) {
  return readFile(path.join(ROOT, relativePath), "utf8");
}

async function readJson(relativePath) {
  if (loadedJson.has(relativePath)) return loadedJson.get(relativePath);
  const value = JSON.parse(await readText(relativePath));
  loadedJson.set(relativePath, value);
  return value;
}

function normalize(value) {
  return String(value ?? "")
    .normalize("NFKC")
    // Samakan katakana standar dan hiragana tanpa mengubah kanji.
    .replace(/[\u30A1-\u30F6\u30FD-\u30FE]/gu, (character) =>
      String.fromCharCode(character.charCodeAt(0) - 0x60),
    )
    .toLocaleLowerCase("ja-JP")
    .replace(/[\s、。！？?!,.・:;「」『』（）()]/gu, "");
}

function stripHtml(value) {
  return String(value ?? "")
    .replace(/<ruby>([\s\S]*?)<rt>[\s\S]*?<\/rt><\/ruby>/giu, "$1")
    .replace(/<br\s*\/?>/giu, " ")
    .replace(/<[^>]+>/gu, "")
    .replace(/&nbsp;/giu, " ")
    .replace(/&amp;/giu, "&");
}

function exampleReadings(value) {
  return String(value ?? "")
    .replace(
      /<ruby>([\s\S]*?)<rt>([\s\S]*?)<\/rt><\/ruby>/giu,
      (_match, _surface, reading) => reading,
    )
    .replace(/<[^>]+>/gu, "")
    .replace(/\s+/gu, "");
}

function isAhead(targetLevel, targetBab, currentLevel, currentBab) {
  const targetRank = LEVEL_RANK[targetLevel];
  const currentRank = LEVEL_RANK[currentLevel];
  if (!targetRank || !currentRank) return false;
  return targetRank < currentRank ||
    (targetRank === currentRank && targetBab > currentBab);
}

function curriculumDistance(targetLevel, targetBab, currentLevel, currentBab) {
  const targetRank = LEVEL_RANK[targetLevel];
  const currentRank = LEVEL_RANK[currentLevel];
  if (!targetRank || !currentRank) return Number.MAX_SAFE_INTEGER;
  if (targetRank === currentRank) return targetBab - currentBab;
  return (currentRank - targetRank) * 100 + targetBab;
}

function hasMarker(raw, kana, marker, sentenceGenerator) {
  const markerRaw = normalize(marker);
  if (markerRaw.length < 2) return false;
  const hasRaw = raw.includes(markerRaw);
  const hasKana = kana.includes(normalize(marker));
  if (!hasRaw && !hasKana) return false;

  if (marker === "あの") {
    return !raw.includes("あの人") && !kana.includes("あのひと");
  }
  if (marker === "それ" && (raw.includes("それから") || kana.includes("それから"))) {
    return false;
  }
  if (marker === "いい" && sentenceGenerator.isIuVerbInflection(raw + " " + kana)) {
    return false;
  }
  if (marker === "なくて" && (raw.includes("なくても") || kana.includes("なくても"))) {
    return false;
  }
  if (marker === "ていません" && !raw.includes("まだ") && !kana.includes("まだ")) {
    return false;
  }
  if (marker === "みたいです" && (raw.includes("てみたいです") || kana.includes("てみたいです"))) {
    return false;
  }
  if (marker === "そうです" && (
    raw === "そうです" ||
    kana === "そうです" ||
    raw === "はいそうです" ||
    kana === "はいそうです"
  )) {
    return false;
  }
  if (marker === "もし" && (
    raw.includes("何もし") ||
    kana.includes("なにもし") ||
    raw.includes("おもしろ") ||
    kana.includes("おもしろ")
  )) {
    return false;
  }
  if (marker === "前に" && (
    (raw.includes("の前に") || kana.includes("のまえに")) &&
    (raw.endsWith("あります") || raw.endsWith("います") ||
      kana.endsWith("あります") || kana.endsWith("います"))
  )) {
    return false;
  }
  if (marker === "の間に" && (
    /と.+の間に/u.test(raw) ||
    /と.+のあいだに/u.test(kana)
  )) {
    return false;
  }
  if (marker === "しか" && (
    raw.includes("欲しかった") ||
    kana.includes("ほしかった") ||
    raw.includes("しかった") ||
    kana.includes("しかった")
  )) {
    return false;
  }
  if (marker === "かける" && (raw.includes("出かける") || kana.includes("でかける"))) {
    return false;
  }
  if (marker === "として" && (
    raw.includes("としてしま") ||
    kana.includes("としてしま") ||
    raw.includes("うとして") ||
    kana.includes("うとして")
  )) {
    return false;
  }
  if (marker === "みたいです" && (raw.includes("住みたいです") || kana.includes("すみたいです"))) {
    return false;
  }
  if (
    ["れます", "れました", "られます", "られました"].includes(marker) &&
    (raw.includes("くれます") || raw.includes("くれました") ||
      kana.includes("くれます") || kana.includes("くれました"))
  ) {
    return false;
  }
  if (["られます", "られました", "れます", "れました"].includes(marker)) {
    const honorificSubject =
      /^(?:先生|社長|部長|お客様|課長|教授|校長)(?:は|が)/u.test(raw) ||
      /^(?:せんせい|しゃちょう|ぶちょう|おきゃくさま|かちょう|きょうじゅ|こうちょう)(?:は|が)/u.test(kana);
    if (!honorificSubject) return false;
  }
  if (marker === "らしい" && (
    raw.includes("子どもらしい") ||
    kana.includes("こどもらしい")
  )) {
    return false;
  }
  if (marker === "んです" && (raw.includes("さんです") || kana.includes("さんです"))) {
    return false;
  }
  return true;
}

function findPotentialFutureMarker(example, currentChapter, patterns, sentenceGenerator) {
  const raw = normalize(stripHtml(example));
  const kana = normalize(exampleReadings(example));

  // Keep this in sync with the explicit protection in SentencePractice.tsx.
  const isBab1PoliteNegative =
    currentChapter.level === "N5" &&
    currentChapter.bab === 1 &&
    (kana.endsWith(normalize("じゃありません")) ||
      kana.endsWith(normalize("ではありません")));
  if (isBab1PoliteNegative) return undefined;

  const learnedMadaInN4Bab30 =
    currentChapter.level === "N4" &&
    currentChapter.bab === 30 &&
    (raw.includes("まだ") || kana.includes("まだ"));
  const learnedMarkers = new Set(
    patterns
      .filter((pattern) =>
        !isAhead(pattern.level, pattern.bab, currentChapter.level, currentChapter.bab),
      )
      .flatMap((pattern) => (pattern.markers ?? []).map(normalize)),
  );

  const candidates = patterns
    .filter((pattern) =>
      isAhead(pattern.level, pattern.bab, currentChapter.level, currentChapter.bab) &&
      !(learnedMadaInN4Bab30 && pattern.id === "n4-b31-167"),
    )
    .flatMap((pattern) =>
      (pattern.markers ?? [])
        .filter((marker) => {
          if (learnedMarkers.has(normalize(marker)) || !hasMarker(raw, kana, marker, sentenceGenerator)) {
            return false;
          }
          return sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
            raw,
            normalize(marker),
            [...learnedMarkers],
          );
        })
        .map((marker) => ({ pattern, marker })),
    )
    .sort((left, right) =>
      right.marker.length - left.marker.length ||
      curriculumDistance(
        left.pattern.level,
        left.pattern.bab,
        currentChapter.level,
        currentChapter.bab,
      ) -
        curriculumDistance(
          right.pattern.level,
          right.pattern.bab,
          currentChapter.level,
          currentChapter.bab,
        ),
    );

  return candidates[0];
}

async function loadCurriculum() {
  const chapters = [];
  for (const file of CHAPTER_FILES) {
    const data = await readJson(file);
    assert(Array.isArray(data), "CHAPTER_FILE_NOT_ARRAY", file, "File bab harus berisi array.");
    if (!Array.isArray(data)) continue;

    for (const item of data) {
      const level = item.level ?? (file.endsWith("n3-bunpou.json") ? "N3" : undefined);
      const bab = Number(item.chapterNumber ?? item.bab);
      chapters.push({
        level,
        bab,
        title: item.title ?? "(tanpa judul)",
        grammar: Array.isArray(item.grammar) ? item.grammar : [],
        vocab: Array.isArray(item.vocab) ? item.vocab : [],
        vocabLessons: Array.isArray(item.vocabLessons) ? item.vocabLessons : [],
        file,
      });
    }
  }
  return chapters;
}

async function loadGeneratorModule(generatorSource) {
  const compiled = ts.transpileModule(generatorSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      resolveJsonModule: true,
    },
    reportDiagnostics: true,
  });

  const compileErrors = (compiled.diagnostics ?? []).filter(
    (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error,
  );
  assert(
    compileErrors.length === 0,
    "GENERATOR_TRANSPILE_FAILED",
    FILES.generator,
    "Generator tidak bisa ditranspilasi untuk pengujian otomatis.",
    compileErrors.map((diagnostic) =>
      ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
    ),
  );

  const generatorFilePath = path.join(ROOT, FILES.generator);
  const generatorModule = new Module(generatorFilePath);
  generatorModule.filename = generatorFilePath;
  generatorModule.paths = Module._nodeModulePaths(path.dirname(generatorFilePath));
  const originalRequire = generatorModule.require.bind(generatorModule);

  generatorModule.require = (specifier) => {
    if (specifier.startsWith("@/data/")) {
      const relativePath = specifier.slice(2);
      if (!loadedJson.has(relativePath)) {
        throw new Error("JSON generator belum dimuat: " + relativePath);
      }
      return loadedJson.get(relativePath);
    }
    return originalRequire(specifier);
  };

  generatorModule._compile(compiled.outputText, generatorFilePath);
  return generatorModule.exports;
}

async function loadRomajiEngineModule(engineSource) {
  const compiled = ts.transpileModule(engineSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    reportDiagnostics: true,
  });

  const compileErrors = (compiled.diagnostics ?? []).filter(
    (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error,
  );
  assert(
    compileErrors.length === 0,
    "ROMAJI_ENGINE_TRANSPILE_FAILED",
    FILES.romajiEngine,
    "Mesin romaji tidak bisa ditranspilasi.",
    compileErrors.map((diagnostic) =>
      ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
    ),
  );

  const enginePath = path.join(ROOT, FILES.romajiEngine);
  const engineModule = new Module(enginePath);
  engineModule.filename = enginePath;
  engineModule.paths = Module._nodeModulePaths(path.dirname(enginePath));
  engineModule._compile(compiled.outputText, enginePath);
  return engineModule.exports;
}

function same(valueA, valueB) {
  return normalize(valueA) === normalize(valueB);
}

function isIndonesianQuestion(value) {
  const text = String(value ?? "")
    .replace(/\s*\([^()]*\)\s*$/u, "")
    .trim();
  const sentences = text.split(/(?<=[.?!？。])\s+/u).filter(Boolean);
  const last = sentences.length > 0 ? sentences[sentences.length - 1] : text;
  if (/[?？]\s*$/u.test(last)) return true;
  if (sentences.length <= 1) {
    return /^(?:apakah|siapa|apa|di mana|ke mana|kemana|kapan|mengapa|kenapa|bagaimana|berapa|yang mana)\b/iu.test(text);
  }
  return false;
}

function contains(list, value) {
  return Array.isArray(list) && list.some((candidate) => same(candidate, value));
}

function auditGeneratedPool(generator, bab1) {
  const vocabulary = bab1.vocab.map((entry) => ({
    kanji: entry.kanji,
    kana: entry.kana,
    meaning: entry.meaning,
  }));
  const pools = new Map();

  for (let grammarIndex = 0; grammarIndex <= 5; grammarIndex += 1) {
    const pool = generator.buildN5Bab1ExercisePool(grammarIndex, vocabulary);
    pools.set(grammarIndex, pool);

    assert(
      pool.length > 0,
      "EMPTY_GENERATED_POOL",
      "N5 Bab 1 / grammarIndex " + grammarIndex,
      "Generator tidak menghasilkan soal untuk pola ini.",
    );

    const ids = new Set();
    for (const exercise of pool) {
      assert(
        !ids.has(exercise.id),
        "DUPLICATE_EXERCISE_ID",
        exercise.id,
        "ID soal hasil generator duplikat.",
      );
      ids.add(exercise.id);

      const expectedSentenceType = generator.inferSentenceType(exercise.answerKana);
      assert(
        exercise.sentenceType === expectedSentenceType,
        "SENTENCE_TYPE_MISMATCH",
        exercise.id,
        "Jenis kalimat harus sesuai dengan penanda tanya pada jawaban kanji/kana.",
        { actual: exercise.sentenceType, expected: expectedSentenceType },
      );
      if (exercise.sentenceType in sentenceTypeCounts) {
        sentenceTypeCounts[exercise.sentenceType] += 1;
      }

      assert(
        Boolean(exercise.prompt && exercise.answer && exercise.answerKana),
        "INCOMPLETE_EXERCISE",
        exercise.id,
        "Prompt, jawaban Jepang, dan jawaban kana harus tersedia.",
      );
      assert(
        contains(exercise.acceptedAnswers, exercise.answer),
        "CANONICAL_ANSWER_NOT_ACCEPTED",
        exercise.id,
        "Jawaban Jepang utama tidak tercantum dalam acceptedAnswers.",
      );
      assert(
        contains(exercise.acceptedKanaAnswers, exercise.answerKana),
        "CANONICAL_KANA_NOT_ACCEPTED",
        exercise.id,
        "Jawaban kana utama tidak tercantum dalam acceptedKanaAnswers.",
      );
      assert(
        new Set((exercise.acceptedAnswers ?? []).map(normalize)).size ===
          (exercise.acceptedAnswers ?? []).length,
        "DUPLICATE_ACCEPTED_ANSWER",
        exercise.id,
        "Daftar acceptedAnswers memiliki variasi duplikat.",
      );
      assert(
        new Set((exercise.acceptedKanaAnswers ?? []).map(normalize)).size ===
          (exercise.acceptedKanaAnswers ?? []).length,
        "DUPLICATE_ACCEPTED_KANA",
        exercise.id,
        "Daftar acceptedKanaAnswers memiliki variasi duplikat.",
      );
    }
    metrics["generatedExercisesGrammar" + grammarIndex] = pool.length;
  }

  const questionPool = pools.get(2) ?? [];
  for (const exercise of questionPool) {
    assert(
      !/^apakah\s+saya\b/iu.test(exercise.prompt),
      "UNNATURAL_FIRST_PERSON_QUESTION",
      exercise.id,
      "Pertanyaan identitas tidak seharusnya bertanya “Apakah saya ...?”.",
    );
    assert(
      !exercise.answer.includes("私"),
      "FIRST_PERSON_QUESTION_ANSWER",
      exercise.id,
      "Soal pertanyaan masih memakai 私 sebagai subjek.",
    );
  }

  for (const grammarIndex of [0, 1]) {
    const pool = pools.get(grammarIndex) ?? [];
    const firstPerson = pool.find((exercise) => exercise.id.includes("-私-"));
    assert(
      Boolean(firstPerson),
      "FIRST_PERSON_EXERCISE_MISSING",
      "N5 Bab 1 / grammarIndex " + grammarIndex,
      "Latihan pernyataan/negatif orang pertama tidak ditemukan.",
    );

    if (firstPerson) {
      const subjectless = firstPerson.answer.replace(/^私は/u, "");
      assert(
        !same(subjectless, firstPerson.answer) &&
          contains(firstPerson.acceptedAnswers, subjectless),
        "FIRST_PERSON_TOPIC_CANNOT_BE_OMITTED",
        firstPerson.id,
        "Jawaban tanpa 私 belum diterima, padahal topiknya dapat dihilangkan.",
      );
      const subjectlessKana = firstPerson.answerKana.replace(/^わたしは/u, "");
      assert(
        contains(firstPerson.acceptedKanaAnswers, subjectlessKana),
        "FIRST_PERSON_KANA_TOPIC_CANNOT_BE_OMITTED",
        firstPerson.id,
        "Jawaban kana tanpa わたしは belum diterima.",
      );
    }

    const otherPerson = pool.find((exercise) => exercise.id.includes("-あの人-"));
    if (otherPerson) {
      const subjectless = otherPerson.answer.replace(/^あの人は/u, "");
      assert(
        !contains(otherPerson.acceptedAnswers, subjectless),
        "NON_FIRST_PERSON_TOPIC_WRONGLY_OMITTED",
        otherPerson.id,
        "Jawaban untuk orang lain tidak boleh otomatis menerima penghilangan subjek.",
      );
    }
  }

  const ageSelf = (pools.get(5) ?? []).find((exercise) =>
    exercise.id.includes("self-20"),
  );
  if (ageSelf) {
    assert(
      contains(ageSelf.acceptedAnswers, ageSelf.answer.replace(/^私は/u, "")),
      "FIRST_PERSON_AGE_TOPIC_CANNOT_BE_OMITTED",
      ageSelf.id,
      "Jawaban umur orang pertama belum menerima bentuk tanpa 私.",
    );
    assert(
      contains(ageSelf.acceptedKanaAnswers, ageSelf.answerKana.replace(/^わたしは/u, "")),
      "FIRST_PERSON_AGE_KANA_TOPIC_CANNOT_BE_OMITTED",
      ageSelf.id,
      "Jawaban kana umur orang pertama belum menerima bentuk tanpa わたしは.",
    );
  } else {
    addIssue(
      "WARNING",
      "FIRST_PERSON_AGE_CASE_NOT_FOUND",
      "N5 Bab 1",
      "Kasus latihan umur orang pertama tidak ditemukan; pemeriksaan penghilangan 私 untuk pola umur dilewati.",
    );
  }

  return pools;
}


async function loadChapterExampleGenerator(generatorSource, sentenceGenerator) {
  const compiled = ts.transpileModule(generatorSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    reportDiagnostics: true,
  });

  const compileErrors = (compiled.diagnostics ?? []).filter(
    (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error,
  );
  assert(
    compileErrors.length === 0,
    "CHAPTER_GENERATOR_TRANSPILE_FAILED",
    FILES.chapterGenerator,
    "Generator contoh bab tidak bisa ditranspilasi.",
    compileErrors.map((diagnostic) =>
      ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
    ),
  );

  const generatorPath = path.join(ROOT, FILES.chapterGenerator);
  const generatorModule = new Module(generatorPath);
  generatorModule.filename = generatorPath;
  generatorModule.paths = Module._nodeModulePaths(path.dirname(generatorPath));
  const originalRequire = generatorModule.require.bind(generatorModule);

  generatorModule.require = (specifier) => {
    if (specifier === "@/lib/sentence-generator/n5-bab1") {
      return {
        inferSentenceType: sentenceGenerator.inferSentenceType,
      };
    }
    if (specifier === "@/lib/japanese-text") {
      return {
        extractKanaFromRubyHtml(value) {
          const kana = String(value ?? "")
            .replace(
              /<ruby\b[^>]*>[\s\S]*?<rt\b[^>]*>([\s\S]*?)<\/rt>[\s\S]*?<\/ruby>/giu,
              "$1",
            )
            .replace(/<[^>]+>/gu, "")
            .replace(/&nbsp;/giu, " ")
            .replace(/&amp;/giu, "&")
            .replace(/&quot;/giu, '"')
            .replace(/&#39;/giu, "'")
            .replace(/&lt;/giu, "<")
            .replace(/&gt;/giu, ">")
            .replace(/\s+/gu, " ")
            .trim();
          return /[\u3040-\u30ff]/u.test(kana) ? { kana, hasKanji: /[\u3400-\u9fff]/u.test(String(value)) } : null;
        },
      };
    }
    return originalRequire(specifier);
  };

  generatorModule._compile(compiled.outputText, generatorPath);
  return generatorModule.exports;
}

function auditChapterExamplePools(generator, chapters, vocabularyEntries, sentenceGenerator) {
  assert(
    typeof generator.buildChapterExampleExercisePool === "function",
    "CHAPTER_GENERATOR_EXPORT_MISSING",
    FILES.chapterGenerator,
    "buildChapterExampleExercisePool tidak tersedia.",
  );
  if (typeof generator.buildChapterExampleExercisePool !== "function") return;

  const ids = new Set();
  let patternCount = 0;
  let exerciseCount = 0;
  let dialogueExerciseCount = 0;
  let conjugationExerciseCount = 0;
  const vocabularyByPair = new Map();
  const fiveChapterBatches = [];

  for (const [chapterIndex, chapter] of chapters.entries()) {
    const batchIndex = Math.floor(chapterIndex / 5);
    const chapterLabel = chapter.level + " Bab " + chapter.bab;
    if (!fiveChapterBatches[batchIndex]) {
      fiveChapterBatches[batchIndex] = {
        from: chapterLabel,
        to: chapterLabel,
        chapters: 0,
        grammarPatterns: 0,
        sourceExamples: 0,
        vocabularyEntries: 0,
        romajiChecked: 0,
        romajiMismatches: 0,
        generatedExercises: 0,
        statements: 0,
        questions: 0,
        conjugations: 0,
        duplicateVocabulary: 0,
      };
    }
    const batch = fiveChapterBatches[batchIndex];
    batch.to = chapterLabel;
    batch.chapters += 1;
    batch.grammarPatterns += (chapter.grammar ?? []).length;
    batch.sourceExamples += (chapter.grammar ?? []).reduce(
      (total, item) => total + (item.examples ?? []).length,
      0,
    );

    const chapterVocabulary = chapter.vocab ?? [];
    batch.vocabularyEntries += chapterVocabulary.length;
    const seenChapterVocabulary = new Set();
    for (const item of chapterVocabulary) {
      const key = String(item.kanji ?? "") + "|" + String(item.kana ?? "");
      assert(
        Boolean(item.romaji),
        "MISSING_VOCAB_ROMAJI",
        chapterLabel + " / " + String(item.kanji ?? "(kosakata tanpa tulisan)"),
        "Daftar kosakata bab harus menyediakan Romaji untuk setiap entri.",
      );

      const romaji = String(item.romaji ?? "").replace(/[~〜～]/gu, "").trim();
      const kana = String(item.kana ?? "").replace(/[~〜～]/gu, "").trim();
      if (romaji && kana) {
        const expectedReading = sentenceGenerator.normalizeKanaForExercise(kana, kana);
        const romajiReading = sentenceGenerator.normalizeKanaForExercise(romaji, kana);
        batch.romajiChecked += 1;
        if (romajiReading !== expectedReading) {
          batch.romajiMismatches += 1;
          addIssue(
            "WARNING",
            "VOCAB_ROMAJI_READING_MISMATCH",
            chapterLabel + " / " + item.kanji,
            "Romaji tidak berubah menjadi bacaan kana yang sama dengan kolom kana.",
            {
              romaji: item.romaji,
              kana: item.kana,
              converted: romajiReading,
              expected: expectedReading,
            },
          );
        }
      }

      assert(
        !seenChapterVocabulary.has(key),
        "DUPLICATE_CHAPTER_VOCABULARY",
        chapterLabel + " / " + key,
        "Pasangan kosakata-kanji dan bacaan muncul lebih dari sekali dalam bab yang sama.",
      );
      if (seenChapterVocabulary.has(key)) batch.duplicateVocabulary += 1;
      seenChapterVocabulary.add(key);

      if (!vocabularyByPair.has(key)) {
        vocabularyByPair.set(key, {
          word: item.kanji,
          kana: item.kana,
          level: chapter.level,
          bab: chapter.bab,
        });
      }
    }

    for (const [grammarIndex, grammar] of chapter.grammar.entries()) {
      patternCount += 1;
      const location = chapterLabel + " / pola " + (grammarIndex + 1);
      for (const [exampleIndex, example] of (grammar.examples ?? []).entries()) {
        const sourceLocation = location + " / contoh " + (exampleIndex + 1);
        const rubyOpen = (String(example.kanji ?? "").match(/<ruby\b/giu) ?? []).length;
        const rubyClose = (String(example.kanji ?? "").match(/<\/ruby>/giu) ?? []).length;
        const rtOpen = (String(example.kanji ?? "").match(/<rt\b/giu) ?? []).length;
        const rtClose = (String(example.kanji ?? "").match(/<\/rt>/giu) ?? []).length;
        const emptyReading = [...String(example.kanji ?? "").matchAll(/<rt\b[^>]*>([\s\S]*?)<\/rt>/giu)]
          .some((match) => !String(match[1] ?? "").trim());
        assert(
          rubyOpen === rubyClose && rubyOpen === rtOpen && rtOpen === rtClose && !emptyReading,
          "MALFORMED_FURIGANA",
          sourceLocation,
          "Tag ruby/rt tidak seimbang atau bacaan furigana kosong.",
          { rubyOpen, rubyClose, rtOpen, rtClose, emptyReading },
        );
        const kanjiOutsideRuby = String(example.kanji ?? "")
          .replace(/<ruby\b[^>]*>[\s\S]*?<\/ruby>/giu, "")
          .replace(/<[^>]*>/gu, "");
        assert(
          !/[\u3400-\u9fff]/u.test(kanjiOutsideRuby),
          "KANJI_MISSING_FURIGANA",
          sourceLocation,
          "Contoh mengandung kanji di luar tag ruby sehingga bacaan furigana tidak tersedia.",
          { kanjiOutsideRuby },
        );
      }

      const pool = generator.buildChapterExampleExercisePool(
        grammarIndex,
        grammar,
        chapter.level,
        chapter.bab,
      );

      assert(
        pool.length > 0,
        "EMPTY_CHAPTER_EXERCISE_POOL",
        location,
        "Pola grammar tidak menghasilkan latihan dari contoh yang tersedia.",
        { pattern: grammar.pattern, examples: grammar.examples?.length ?? 0 },
      );

      for (const exercise of pool) {
        exerciseCount += 1;
        batch.generatedExercises += 1;
        if (exercise.id.includes("-t")) dialogueExerciseCount += 1;
        const isConjugation = /^Ubah /u.test(exercise.prompt);
        if (isConjugation) {
          conjugationExerciseCount += 1;
          batch.conjugations += 1;
        }

        const expectedSentenceType = isConjugation
          ? "transformation"
          : sentenceGenerator.inferSentenceType(exercise.answerKana);
        assert(
          exercise.sentenceType === expectedSentenceType,
          "CHAPTER_SENTENCE_TYPE_MISMATCH",
          exercise.id,
          "Label jenis kalimat harus sesuai dengan contoh; soal perubahan bentuk harus berlabel konjugasi.",
          { actual: exercise.sentenceType, expected: expectedSentenceType },
        );
        if (exercise.sentenceType in sentenceTypeCounts) {
          sentenceTypeCounts[exercise.sentenceType] += 1;
        }
        if (exercise.sentenceType === "question") batch.questions += 1;
        if (exercise.sentenceType === "statement") batch.statements += 1;

        if (exercise.sentenceType !== "transformation") {
          const promptIsQuestion = isIndonesianQuestion(exercise.prompt);
          assert(
            (exercise.sentenceType === "question") === promptIsQuestion,
            "JAPANESE_INDONESIAN_SENTENCE_TYPE_MISMATCH",
            exercise.id,
            "Jenis kalimat pada contoh Jepang tidak selaras dengan terjemahan Indonesianya.",
            {
              japaneseType: exercise.sentenceType,
              promptType: promptIsQuestion ? "question" : "statement",
              prompt: exercise.prompt,
              answer: exercise.answer,
            },
          );
        }

        assert(
          !ids.has(exercise.id),
          "DUPLICATE_CHAPTER_EXERCISE_ID",
          exercise.id,
          "ID latihan antar pola/bab harus unik.",
        );
        ids.add(exercise.id);

        assert(
          Boolean(exercise.prompt && exercise.answer && exercise.answerKana),
          "CHAPTER_EXERCISE_INCOMPLETE",
          exercise.id,
          "Prompt, jawaban Jepang, dan kana harus tersedia.",
        );
        assert(
          contains(exercise.acceptedAnswers, exercise.answer),
          "CHAPTER_CANONICAL_ANSWER_NOT_ACCEPTED",
          exercise.id,
          "Jawaban Jepang utama tidak tercantum dalam acceptedAnswers.",
        );
        assert(
          contains(exercise.acceptedKanaAnswers, exercise.answerKana),
          "CHAPTER_CANONICAL_KANA_NOT_ACCEPTED",
          exercise.id,
          "Jawaban kana utama tidak tercantum dalam acceptedKanaAnswers.",
        );
        assert(
          !/^[AB]\s*[:：]/iu.test(exercise.prompt),
          "DIALOGUE_PROMPT_LABEL_NOT_REMOVED",
          exercise.id,
          "Label A/B seharusnya tidak ikut menjadi bagian prompt.",
        );
        assert(
          !/^[AB]\s*[:：]/iu.test(exercise.answer),
          "DIALOGUE_ANSWER_LABEL_NOT_REMOVED",
          exercise.id,
          "Label A/B seharusnya tidak ikut menjadi bagian jawaban.",
        );
      }
    }
  }

  const lexiconPairs = new Map(
    vocabularyEntries.map((entry) => [entry.word + "|" + entry.kana, entry]),
  );
  for (const [key, source] of vocabularyByPair) {
    const entry = lexiconPairs.get(key);
    assert(
      Boolean(entry),
      "CUMULATIVE_VOCABULARY_MISSING",
      source.word + "（" + source.kana + "）",
      "Kosakata dari materi bab belum masuk ke vocabulary lexicon.",
    );
    if (entry) {
      assert(
        entry.level === source.level && entry.bab === source.bab,
        "CUMULATIVE_VOCABULARY_INTRODUCTION_MISMATCH",
        source.word + "（" + source.kana + "）",
        "Bab pengenalan di lexicon tidak sesuai dengan kemunculan pertama dalam materi.",
        {
          source: source.level + " Bab " + source.bab,
          lexicon: entry.level + " Bab " + entry.bab,
        },
      );
    }
  }
  for (const [key, entry] of lexiconPairs) {
    if (!vocabularyByPair.has(key)) {
      addIssue(
        "WARNING",
        "CUMULATIVE_VOCABULARY_ORPHAN",
        entry.word + "（" + entry.kana + "）",
        "Entri tambahan dipertahankan sebagai kosakata pelengkap meskipun tidak ada di daftar inti bab.",
      );
    }
  }

  metrics.fiveChapterBatches = fiveChapterBatches;
  metrics.chapterExamplePatternsTested = patternCount;
  metrics.chapterExampleExercises = exerciseCount;
  metrics.dialogueTurnExercises = dialogueExerciseCount;
  metrics.conjugationExercises = conjugationExerciseCount;
  metrics.uniqueCurriculumVocabulary = vocabularyByPair.size;
  metrics.cumulativeVocabularyLexiconEntries = lexiconPairs.size;
}

async function main() {
  const chapters = await loadCurriculum();
  const catalog = await readJson(FILES.catalog);
  const grammarLexicon = await readJson(FILES.grammarLexicon);
  const vocabularyLexicon = await readJson(FILES.vocabularyLexicon);
  const componentSource = await readText(FILES.component);
  const romajiSource = await readText(FILES.romaji);
  const romajiEngineSource = await readText(FILES.romajiEngine);
  const learningPageSource = await readText("app/belajar/page.tsx");
  const readingPageSource = await readText("app/baca/page.tsx");
  const vocabularyReadingSource = await readText("components/JapaneseVocabularyReading.tsx");
  const irodoriConversationSource = await readText("components/IrodoriConversation.tsx");
  const generatorSource = await readText(FILES.generator);
  const chapterGeneratorSource = await readText(FILES.chapterGenerator);

  const chapterMap = new Map();
  for (const chapter of chapters) {
    const key = chapter.level + "-" + chapter.bab;
    assert(
      !chapterMap.has(key),
      "DUPLICATE_CHAPTER",
      key,
      "Level dan nomor bab muncul lebih dari sekali.",
    );
    chapterMap.set(key, chapter);
  }

  const expectedChapters = [
    ...Array.from({ length: 25 }, (_unused, index) => "N5-" + (index + 1)),
    ...Array.from({ length: 25 }, (_unused, index) => "N4-" + (index + 26)),
    ...Array.from({ length: 38 }, (_unused, index) => "N3-" + (index + 1)),
  ];
  const missingChapters = expectedChapters.filter((key) => !chapterMap.has(key));
  const unexpectedChapters = [...chapterMap.keys()].filter(
    (key) => !expectedChapters.includes(key),
  );
  assert(
    chapters.length === 88 && missingChapters.length === 0 && unexpectedChapters.length === 0,
    "CURRICULUM_CHAPTER_COVERAGE",
    "Kurikulum",
    "Audit mengharapkan 25 bab N5, 25 bab N4, dan 38 bab N3.",
    { actual: chapters.length, missingChapters, unexpectedChapters },
  );

  let grammarTotal = 0;
  let vocabularyOccurrences = 0;
  const materialPatterns = new Map();

  for (const chapter of chapters) {
    const location = chapter.level + " Bab " + chapter.bab;
    const isN3VocabularyModule =
      chapter.level === "N3" &&
      chapter.grammar.length === 0 &&
      chapter.vocabLessons.length > 0;
    assert(
      chapter.grammar.length > 0 || isN3VocabularyModule,
      "EMPTY_CHAPTER_GRAMMAR",
      location,
      "Bab harus memiliki materi grammar atau kelompok pelajaran kosakata N3.",
    );
    if (chapter.level === "N3" && chapter.grammar.length === 0) {
      assert(
        chapter.vocabLessons.length > 0,
        "EMPTY_N3_VOCABULARY_LESSONS",
        location,
        "Modul kosakata N3 harus memiliki kelompok pelajaran penggunaan kosakata.",
      );
    }
    assert(
      chapter.vocab.length > 0,
      "EMPTY_CHAPTER_VOCABULARY",
      location,
      "Bab tidak memiliki daftar kosakata.",
    );

    const seenPatterns = new Set();
    for (const item of chapter.grammar) {
      grammarTotal += 1;
      const pattern = String(item.pattern ?? "").trim();
      assert(Boolean(pattern), "MISSING_GRAMMAR_PATTERN", location, "Judul/pola grammar kosong.");
      assert(Boolean(item.formula), "MISSING_GRAMMAR_FORMULA", location, "Formula kosong untuk " + pattern + ".");
      assert(Boolean(item.meaning), "MISSING_GRAMMAR_MEANING", location, "Arti grammar kosong untuk " + pattern + ".");
      assert(Boolean(item.explanation), "MISSING_GRAMMAR_EXPLANATION", location, "Penjelasan grammar kosong untuk " + pattern + ".");
      assert(
        Array.isArray(item.examples) && item.examples.length > 0,
        "MISSING_GRAMMAR_EXAMPLES",
        location,
        "Contoh kalimat kosong untuk " + pattern + ".",
      );

      const normalizedPattern = normalize(pattern);
      assert(
        !seenPatterns.has(normalizedPattern),
        "DUPLICATE_GRAMMAR_IN_CHAPTER",
        location,
        "Pola grammar duplikat: " + pattern + ".",
      );
      seenPatterns.add(normalizedPattern);
      materialPatterns.set(chapter.level + "-" + chapter.bab + "-" + pattern, item);

      for (const example of item.examples ?? []) {
        assert(Boolean(example.kanji), "MISSING_EXAMPLE_JAPANESE", location, "Contoh Jepang kosong pada " + pattern + ".");
        assert(Boolean(example.id), "MISSING_EXAMPLE_TRANSLATION", location, "Terjemahan Indonesia kosong pada " + pattern + ".");
      }
    }

    const seenVocab = new Set();
    for (const item of chapter.vocab) {
      vocabularyOccurrences += 1;
      assert(Boolean(item.kanji), "MISSING_VOCAB_WORD", location, "Tulisan kosakata kosong.");
      assert(Boolean(item.kana), "MISSING_VOCAB_READING", location, "Bacaan kana kosong untuk " + item.kanji + ".");
      assert(Boolean(item.meaning), "MISSING_VOCAB_MEANING", location, "Arti kosong untuk " + item.kanji + ".");

      const word = normalize(item.kanji);
      if (seenVocab.has(word)) {
        addIssue(
          "WARNING",
          "DUPLICATE_VOCAB_IN_CHAPTER",
          location,
          "Kosakata " + item.kanji + " tercantum lebih dari sekali dalam bab yang sama.",
        );
      }
      seenVocab.add(word);
    }
  }

  const registryEntries = grammarLexicon.entries ?? [];
  const recognitionPatterns = grammarLexicon.patterns ?? [];
  const registryMap = new Map();
  for (const entry of registryEntries) {
    const key = entry.level + "-" + entry.bab + "-" + String(entry.pattern ?? "").trim();
    registryMap.set(key, (registryMap.get(key) ?? 0) + 1);
    assert(Boolean(entry.id), "GRAMMAR_REGISTRY_MISSING_ID", entry.level + " Bab " + entry.bab, "ID grammar kosong.");
    assert(Boolean(entry.register), "GRAMMAR_REGISTER_MISSING", entry.level + " Bab " + entry.bab, "Ragam bahasa belum diisi untuk " + entry.pattern + ".");
    assert(Boolean(entry.registerNote), "GRAMMAR_REGISTER_NOTE_MISSING", entry.level + " Bab " + entry.bab, "Catatan ragam bahasa belum diisi untuk " + entry.pattern + ".");
  }

  const duplicateRegistryIds = new Map();
  for (const entry of registryEntries) {
    duplicateRegistryIds.set(entry.id, (duplicateRegistryIds.get(entry.id) ?? 0) + 1);
  }
  for (const [id, count] of duplicateRegistryIds) {
    assert(count === 1, "DUPLICATE_GRAMMAR_REGISTRY_ID", id, "ID grammar muncul " + count + " kali.");
  }

  for (const key of materialPatterns.keys()) {
    assert(
      registryMap.has(key),
      "GRAMMAR_REGISTRY_ENTRY_MISSING",
      key,
      "Materi grammar tidak memiliki entri yang cocok di grammar-pattern-lexicon.json.",
    );
  }
  for (const [key, count] of registryMap) {
    assert(
      materialPatterns.has(key),
      "ORPHAN_GRAMMAR_REGISTRY_ENTRY",
      key,
      "Registry memiliki " + count + " entri yang tidak ditemukan di materi bab.",
    );
  }

  const chapterKeys = new Set(chapterMap.keys());
  const recognitionIds = new Map();
  for (const pattern of recognitionPatterns) {
    const key = pattern.level + "-" + pattern.bab;
    assert(chapterKeys.has(key), "RECOGNITION_PATTERN_UNKNOWN_CHAPTER", key, "Pola deteksi " + pattern.id + " menunjuk bab yang tidak ada.");
    assert(Boolean(pattern.id), "RECOGNITION_PATTERN_MISSING_ID", key, "Pola deteksi tidak memiliki ID.");
    assert(Boolean(pattern.pattern), "RECOGNITION_PATTERN_MISSING_LABEL", key, "Pola deteksi tidak memiliki nama.");
    assert(Boolean(pattern.meaning), "RECOGNITION_PATTERN_MISSING_MEANING", key, "Pola deteksi tidak memiliki arti.");
    assert(Array.isArray(pattern.markers) && pattern.markers.length > 0, "RECOGNITION_PATTERN_NO_MARKERS", key, "Pola " + pattern.id + " tidak memiliki marker.");
    assert(Boolean(pattern.register), "RECOGNITION_PATTERN_REGISTER_MISSING", key, "Ragam bahasa belum diisi pada " + pattern.id + ".");
    assert(Boolean(pattern.registerNote), "RECOGNITION_PATTERN_REGISTER_NOTE_MISSING", key, "Catatan ragam bahasa belum diisi pada " + pattern.id + ".");
    const idKey = key + "-" + pattern.id;
    recognitionIds.set(idKey, (recognitionIds.get(idKey) ?? 0) + 1);
  }
  for (const [id, count] of recognitionIds) {
    assert(count === 1, "DUPLICATE_RECOGNITION_PATTERN_ID", id, "ID pola deteksi muncul " + count + " kali.");
  }

  const vocabularyEntries = vocabularyLexicon.entries ?? [];
  const vocabWords = new Map();
  for (const entry of vocabularyEntries) {
    const location = entry.level + " Bab " + entry.bab;
    assert(chapterKeys.has(entry.level + "-" + entry.bab), "VOCAB_LEXICON_UNKNOWN_CHAPTER", location, "Kosakata " + entry.word + " menunjuk bab yang tidak ada.");
    assert(Boolean(entry.word), "VOCAB_LEXICON_MISSING_WORD", location, "Tulisan kosakata kosong.");
    assert(Boolean(entry.kana), "VOCAB_LEXICON_MISSING_READING", location, "Bacaan kosong untuk " + entry.word + ".");
    assert(Boolean(entry.meaning), "VOCAB_LEXICON_MISSING_MEANING", location, "Arti kosong untuk " + entry.word + ".");
    const variants = vocabWords.get(entry.word) ?? new Set();
    variants.add(entry.kana);
    vocabWords.set(entry.word, variants);
  }
  for (const [word, readings] of vocabWords) {
    if (readings.size > 1) {
      addIssue(
        "WARNING",
        "VOCAB_LEXICON_MULTIPLE_READINGS",
        word,
        "Kosakata memiliki beberapa bacaan yang perlu dibedakan menurut konteks: " +
          [...readings].join(", ") + ".",
      );
    }
  }

  const categories = new Set((catalog.categories ?? []).map((category) => category.id));
  const catalogWords = new Map((catalog.entries ?? []).map((entry) => [entry.word, entry]));
  for (const entry of catalog.entries ?? []) {
    const location = "Katalog Bab 1 / " + entry.word;
    assert(Boolean(entry.word && entry.kana && entry.meaning), "CATALOG_ENTRY_INCOMPLETE", location, "Kata, bacaan, dan arti harus diisi.");
    assert(Boolean(entry.introducedLevel) && Number.isInteger(entry.introducedBab), "CATALOG_INTRODUCTION_MISSING", location, "Level dan bab pengenalan kosakata harus diisi.");
    assert(Array.isArray(entry.grammarRoles) && entry.grammarRoles.length > 0, "CATALOG_ROLES_MISSING", location, "Peran kosakata untuk generator belum diisi.");
    for (const categoryId of entry.categoryIds ?? []) {
      assert(categories.has(categoryId), "CATALOG_CATEGORY_UNKNOWN", location, "Kategori " + categoryId + " tidak ditemukan.");
    }
  }

  for (const relation of catalog.affiliationRelations ?? []) {
    for (const field of ["subject", "organization", "role", "prompt"]) {
      assert(Boolean(relation[field]), "AFFILIATION_RELATION_INCOMPLETE", "Katalog Bab 1", "Relasi afiliasi tidak memiliki " + field + ".");
    }
    for (const word of [relation.subject, relation.organization, relation.role]) {
      assert(catalogWords.has(word), "AFFILIATION_REFERENCE_UNKNOWN", "Katalog Bab 1", "Relasi afiliasi merujuk kosakata " + word + " yang tidak ada.");
    }
  }

  const sentenceGenerator = await loadGeneratorModule(generatorSource);
  const romajiEngine = await loadRomajiEngineModule(romajiEngineSource);
  const bab1 = chapterMap.get("N5-1");
  if (bab1) {
    const generator = sentenceGenerator;
    assert(
      typeof generator.buildN5Bab1ExercisePool === "function",
      "GENERATOR_EXPORT_MISSING",
      FILES.generator,
      "buildN5Bab1ExercisePool tidak tersedia.",
    );
    if (typeof generator.buildN5Bab1ExercisePool === "function") {
      auditGeneratedPool(generator, bab1);
    }
  }

  const chapterGenerator = await loadChapterExampleGenerator(
    chapterGeneratorSource,
    sentenceGenerator,
  );
  auditChapterExamplePools(
    chapterGenerator,
    chapters,
    vocabularyEntries,
    sentenceGenerator,
  );

  const checkerStart = componentSource.indexOf("function checkAnswer");
  const checkerEnd = componentSource.indexOf("function levenshteinDistance", checkerStart);
  const checkerSource = checkerStart >= 0 && checkerEnd > checkerStart
    ? componentSource.slice(checkerStart, checkerEnd)
    : "";
  assert(
    checkerSource.includes("allowOptionalFirstPersonTopic") &&
      checkerSource.includes("areEquivalentJapaneseAnswers") &&
      checkerSource.includes("exercise.acceptedAnswers") &&
      checkerSource.includes("exercise.acceptedKanaAnswers"),
    "ANSWER_CHECKER_CONTRACT_MISSING",
    FILES.component,
    "Pemeriksa jawaban tidak lagi membandingkan variasi kanji dan kana dari generator.",
  );
  assert(
    checkerSource.includes("getSentenceTypeDiagnosis(value, exercise)") &&
      componentSource.includes("inferSentenceType(convertedKana)"),
    "SENTENCE_TYPE_ENFORCEMENT_MISSING",
    FILES.component,
    "Pemeriksa harus menolak jawaban dengan jenis kalimat yang berbeda dari label soal.",
  );
  assert(
    sentenceGenerator.inferSentenceType("学校ですか。") === "question" &&
      sentenceGenerator.inferSentenceType("学校です。") === "statement" &&
      sentenceGenerator.inferSentenceType("どこへ行きます？") === "question",
    "SENTENCE_TYPE_CLASSIFIER_REGRESSION",
    FILES.generator,
    "Klasifikasi pertanyaan/pernyataan gagal pada contoh uji dasar.",
  );

  const passportChapter = chapters.find(
    (chapter) => chapter.level === "N5" && chapter.bab === 17,
  );
  const passportPool = passportChapter
    ? chapterGenerator.buildChapterExampleExercisePool(
      0,
      passportChapter.grammar[0],
      "N5",
      17,
    )
    : [];
  const passportExercise = passportPool.find((exercise) =>
    exercise.answer.includes("パスポート"),
  );
  assert(
    Boolean(passportExercise),
    "PASSPORT_REGRESSION_EXERCISE_MISSING",
    "N5 Bab 17",
    "Soal contoh 「パスポートを忘れないでください」 harus tersedia untuk uji Romaji.",
  );
  const passportAnswer = passportExercise?.answerKana ??
    "パスポートをわすれないでください";

  // Regresi: jawaban dengan katakana harus setara dengan bentuk hiragana.
  assert(
    normalize("タバコ") === normalize("たばこ"),
    "KATAKANA_HIRAGANA_WORD_VARIANT_REJECTED",
    "タバコ / たばこ",
    "Variasi katakana dan hiragana untuk kata yang sama harus diterima.",
  );
  assert(
    normalize("ここでタバコを吸わないでください") ===
      normalize("ここでたばこを吸わないでください"),
    "KATAKANA_HIRAGANA_SENTENCE_VARIANT_REJECTED",
    "ここでタバコを吸わないでください",
    "Kalimat dengan タバコ harus cocok dengan jawaban yang memakai たばこ.",
  );
  assert(
    normalize("ﾀﾊﾞｺ") === normalize("たばこ"),
    "HALFWIDTH_KATAKANA_VARIANT_REJECTED",
    "ﾀﾊﾞｺ / たばこ",
    "Katakana setengah lebar juga harus dinormalisasi melalui NFKC.",
  );

  const tomorrowWithoutTopic = "明日早く来なくてもいいです";
  const tomorrowWithTopic = "明日は早く来なくてもいいです";
  const equivalenceCases = [
    [tomorrowWithoutTopic, tomorrowWithTopic],
    ["あした早く来なくてもいいです", tomorrowWithTopic],
    ["きょう学校へ行きます", "今日は学校へ行きます"],
    ["来週旅行します", "らいしゅうは旅行します"],
    ["日曜日勉強します", "日曜日は勉強します"],
    ["タバコを吸わないでください", "たばこを吸わないでください"],
    ["ここでﾀﾊﾞｺを吸わないでください", "ここでたばこを吸わないでください"],
  ];
  for (const [withoutVariant, withVariant] of equivalenceCases) {
    assert(
      sentenceGenerator.areEquivalentJapaneseAnswers(withoutVariant, withVariant),
      "JAPANESE_EQUIVALENT_VARIANT_NOT_ACCEPTED",
      withoutVariant + " / " + withVariant,
      "Penulisan kana/kanji yang setara dan は opsional setelah keterangan waktu harus diterima.",
    );
  }
  assert(
    sentenceGenerator.areEquivalentJapaneseAnswers(
      tomorrowWithTopic,
      tomorrowWithoutTopic,
    ),
    "OPTIONAL_TIME_TOPIC_HA_NOT_SYMMETRIC",
    "明日は / 明日",
    "Variasi は harus diterima baik saat pengguna menambah maupun menghilangkannya.",
  );
  assert(
    !sentenceGenerator.areEquivalentJapaneseAnswers(
      "明日が早く来なくてもいいです",
      tomorrowWithoutTopic,
    ),
    "TIME_TOPIC_NORMALIZER_ACCEPTS_WRONG_PARTICLE",
    "明日が / 明日",
    "Normalisasi は tidak boleh membuat partikel lain seperti が ikut dianggap setara.",
  );
  assert(
    !sentenceGenerator.areEquivalentJapaneseAnswers(
      "明日早く来る人は先生です",
      "明日早く来る人先生です",
    ),
    "TIME_TOPIC_NORMALIZER_REMOVES_NON_TIME_HA",
    "人は / 人",
    "Partikel は di bagian lain kalimat tetap harus diperiksa.",
  );
  assert(
    !sentenceGenerator.areEquivalentJapaneseAnswers(
      "明日には学校へ行きます",
      "明日学校へ行きます",
    ),
    "TIME_TOPIC_NORMALIZER_REMOVES_TEMPORAL_NI",
    "明日には / 明日",
    "Partikel に yang mengubah hubungan waktu tidak boleh terhapus.",
  );
  assert(
    !sentenceGenerator.areEquivalentJapaneseAnswers(
      "あしたはやく来ます",
      "あしたやく来ます",
    ),
    "LEXICAL_HA_WRONGLY_REMOVED_AFTER_TIME",
    "あしたはやく / あしたやく",
    "は pada kata はやく tidak boleh dianggap sebagai partikel topik.",
  );
  assert(
    sentenceGenerator.areEquivalentJapaneseAnswers(
      "あしたはやく来ます",
      "あしたははやく来ます",
    ),
    "OPTIONAL_TIME_TOPIC_HA_KANA_VARIANT_NOT_ACCEPTED",
    "あしたはやく / あしたははやく",
    "Bentuk kana tanpa dan dengan partikel は setelah keterangan waktu harus diterima.",
  );

  const firstPersonPrompt = "Hari ini saya harus minum obat.";
  const thirdPersonPrompt = "Hari ini dia harus minum obat.";
  assert(
    sentenceGenerator.promptRequestsFirstPerson(firstPersonPrompt),
    "FIRST_PERSON_PROMPT_NOT_DETECTED",
    firstPersonPrompt,
    "Prompt berisi saya harus mengaktifkan toleransi subjek orang pertama.",
  );
  assert(
    !sentenceGenerator.promptRequestsFirstPerson(thirdPersonPrompt),
    "THIRD_PERSON_PROMPT_WRONGLY_DETECTED_AS_FIRST_PERSON",
    thirdPersonPrompt,
    "Prompt orang ketiga tidak boleh mengaktifkan toleransi 私は.",
  );
  const firstPersonOptions = {
    allowOptionalFirstPersonTopic: sentenceGenerator.promptRequestsFirstPerson(firstPersonPrompt),
  };
  const obligationKanji = "今日薬を飲まなければなりません";
  const obligationWithWatashi = "今日私は薬を飲まなければなりません";
  assert(
    sentenceGenerator.areEquivalentJapaneseAnswers(
      obligationWithWatashi,
      obligationKanji,
      firstPersonOptions,
    ),
    "OPTIONAL_WATASHI_TOPIC_NOT_ACCEPTED",
    "今日私は / 今日",
    "Jika prompt menyebut saya, 私は boleh ditambahkan setelah keterangan waktu.",
  );
  assert(
    sentenceGenerator.areEquivalentJapaneseAnswers(
      obligationKanji,
      obligationWithWatashi,
      firstPersonOptions,
    ),
    "OPTIONAL_WATASHI_TOPIC_NOT_SYMMETRIC",
    "今日 / 今日私は",
    "Jika prompt menyebut saya, penghilangan 私は juga harus diterima.",
  );
  assert(
    !sentenceGenerator.areEquivalentJapaneseAnswers(
      obligationWithWatashi,
      obligationKanji,
    ),
    "OPTIONAL_WATASHI_TOPIC_ACCEPTED_WITHOUT_FIRST_PERSON_CONTEXT",
    "今日私は / 今日",
    "私 は tidak boleh dihilangkan otomatis jika prompt tidak menyebut orang pertama.",
  );

  assert(
    sentenceGenerator.areEquivalentJapaneseAnswers(
      "私は薬を飲みます",
      "薬を飲みます",
      firstPersonOptions,
    ),
    "OPTIONAL_WATASHI_WITHOUT_TIME_NOT_ACCEPTED",
    "私は薬を飲みます / 薬を飲みます",
    "Subjek 私は di awal kalimat boleh opsional saat prompt menyebut saya/aku, walaupun tidak ada keterangan waktu.",
  );
  assert(
    !sentenceGenerator.areEquivalentJapaneseAnswers(
      "私は薬を飲みます",
      "薬を飲みます",
    ),
    "OPTIONAL_WATASHI_WITHOUT_CONTEXT_WRONGLY_ACCEPTED",
    "私は薬を飲みます / 薬を飲みます",
    "Subjek 私は tidak boleh diabaikan tanpa prompt orang pertama.",
  );

  const obligationKana = "きょうくすりをのまなければなりません";
  const obligationKanaWithWatashi = "きょうわたしはくすりをのまなければなりません";
  assert(
    sentenceGenerator.areEquivalentJapaneseAnswers(
      obligationKanaWithWatashi,
      obligationKana,
      firstPersonOptions,
    ),
    "OPTIONAL_WATASHI_KANA_NOT_ACCEPTED",
    obligationKanaWithWatashi,
    "Bentuk kana わたしは harus diterima untuk prompt orang pertama.",
  );

  const romajiWithWatashi = sentenceGenerator.normalizeKanaForExercise(
    "kyou watashi wa kusuri o nomanakereba narimasen",
    obligationKana,
  );
  assert(
    sentenceGenerator.areEquivalentJapaneseAnswers(
      romajiWithWatashi,
      obligationKana,
      firstPersonOptions,
    ),
    "OPTIONAL_WATASHI_ROMAJI_NOT_ACCEPTED",
    "kyou watashi wa kusuri o nomanakereba narimasen",
    "Romaji dengan watashi wa harus lolos normalisasi kana dan pemeriksaan jawaban.",
    { converted: romajiWithWatashi, expected: obligationKana },
  );

  const obligationSegments = Array.from(
    new Intl.Segmenter("ja", { granularity: "word" }).segment("まなければなりません。"),
  ).map((part) => part.segment);
  assert(
    obligationSegments.some((part, index) =>
      part === "な" &&
      obligationSegments[index + 1] === "け" &&
      obligationSegments[index + 2] === "れ" &&
      obligationSegments[index + 3] === "ば",
    ),
    "ROMAJI_NAKEREREBA_SEGMENTATION_CASE_MISSING",
    "なければ",
    "Audit harus mencakup pemecahan なければ oleh Intl.Segmenter.",
    obligationSegments,
  );
  assert(
    romajiEngineSource.includes('token.surface === "な"') &&
      romajiEngineSource.includes('tokens[index + 2]?.surface === "れ"') &&
      romajiEngineSource.includes('tokens[index + 3]?.surface === "ば"') &&
      romajiEngineSource.includes("mergeIntoPrevious(previous, tokens[index + 3])"),
    "ROMAJI_NAKEREREBA_MERGE_MISSING",
    FILES.romajiEngine,
    "Mesin romaji bersama harus menyatukan rangkaian な・け・れ・ば menjadi satu bentuk kata.",
  );
  assert(
    romajiSource.includes("allowAutomaticRomajiProp ?? true") &&
      romajiSource.includes("resolveRomaji(") &&
      romajiEngineSource.includes("export function resolveRomaji("),
    "ROMAJI_SOURCE_PRIORITY_CONTRACT_MISSING",
    FILES.romaji,
    "Transkripsi manual yang sudah dikurasi harus menjadi sumber utama; romaji otomatis hanya dipakai sebagai fallback.",
  );
  assert(
    romajiEngine.resolveRomaji("watashi", "watakushi") === "watashi",
    "CURATED_ROMAJI_MUST_OVERRIDE_AUTOMATIC",
    "JapaneseReading / 私",
    "Romaji manual watashi tidak boleh ditimpa hasil otomatis watakushi.",
  );
  assert(
    romajiEngine.resolveRomaji("  ", "kyou wa gakko e ikimasu.") ===
      "kyou wa gakko e ikimasu.",
    "AUTOMATIC_ROMAJI_FALLBACK_MISSING",
    "JapaneseReading / kalimat tanpa transkripsi manual",
    "Hasil otomatis harus tetap tersedia saat transkripsi manual kosong.",
  );
  assert(
    romajiEngine.resolveRomaji(undefined, "generated", false) === "",
    "AUTOMATIC_ROMAJI_DISABLE_FLAG_IGNORED",
    "JapaneseReading / allowAutomaticRomaji",
    "Saat romaji otomatis dinonaktifkan dan tidak ada transkripsi manual, baris romaji harus kosong.",
  );
  assert(
    !learningPageSource.includes("function getRomaji") &&
      !learningPageSource.includes("getRomaji(ex.kanji"),
    "DUPLICATE_STUDY_ROMAJI_GENERATOR",
    "app/belajar/page.tsx",
    "Halaman Belajar harus menggunakan mesin romaji bersama, bukan generator duplikat.",
  );
  assert(
    !readingPageSource.includes("getRomajiSegmented") &&
      !readingPageSource.includes("getRomajiLegacy") &&
      !readingPageSource.includes("getRomaji(s.jp"),
    "DUPLICATE_STORY_ROMAJI_GENERATOR",
    "app/baca/page.tsx",
    "Halaman Baca harus menggunakan mesin romaji bersama, bukan generator segmented/legacy terpisah.",
  );
  assert(
    !vocabularyReadingSource.includes("allowAutomaticRomaji={false}") &&
      !irodoriConversationSource.includes("allowAutomaticRomaji={false}"),
    "ROMAJI_AUTOMATION_DISABLED_IN_SHARED_VIEWS",
    "Tampilan kosakata/Irodori",
    "Tampilan kosakata dan dialog Irodori tidak boleh mematikan mesin romaji bersama secara default.",
  );

  const romajiRegressionCases = [
    {
      id: "OBLIGATION_NAKEREREBA",
      surface: "今日薬を飲まなければなりません。",
      ruby: [
        ["今日", "きょう"],
        ["薬", "くすり"],
        ["飲", "の"],
      ],
      expected: "kyou kusuri o nomanakereba narimasen.",
    },
    {
      id: "PASSPORT_WASURENAIDE",
      surface: "パスポートを忘れないでください。",
      ruby: [["忘", "わす"]],
      expected: "pasupooto o wasurenaide kudasai.",
    },
    {
      id: "TIME_TOPIC_WA",
      surface: "今日は早く来ます。",
      ruby: [
        ["今日", "きょう"],
        ["早", "はや"],
        ["来", "き"],
      ],
      expected: "kyou wa hayaku kimasu.",
    },
    {
      id: "SOKUON_AND_DIRECTION_PARTICLE",
      surface: "学校へ行きます。",
      ruby: [
        ["学校", "がっこう"],
        ["行", "い"],
      ],
      expected: "gakkou e ikimasu.",
    },
    {
      id: "KATAKANA_LONG_VOWEL",
      surface: "コーヒーを飲みます。",
      ruby: [["飲", "の"]],
      expected: "koohii o nomimasu.",
    },
    {
      id: "BENKYOU_SHITEIMASU",
      surface: "私は日本語を勉強しています。",
      ruby: [
        ["私", "わたし"],
        ["日本語", "にほんご"],
        ["勉強", "べんきょう"],
      ],
      expected: "watashi wa nihongo o benkyou shite imasu.",
    },
    {
      id: "MINNA_KARI_NASAI_KANA_ONLY",
      surface: "かりなさい。",
      ruby: [],
      expected: "karinasai.",
    },
    {
      id: "MINNA_KARI_NAKEREBA_KANA_ONLY",
      surface: "かりなければ。",
      ruby: [],
      expected: "karinakereba.",
    },
    {
      id: "MINNA_KARI_NASAI_WITH_RUBY",
      surface: "借りなさい。",
      ruby: [["借", "か"]],
      expected: "karinasai.",
    },
    {
      id: "MINNA_HIITE_BAB16_CORPUS_EXAMPLE",
      surface: "風邪を ひいて、学校を 休みました。",
      ruby: [
        ["風邪", "かぜ"],
        ["学校", "がっこう"],
        ["休", "やす"],
      ],
      expected: "kaze o hiite, gakkou o yasumimashita.",
    },
    {
      id: "MINNA_TARI_MITARI",
      surface: "見たり。",
      ruby: [["見", "み"]],
      expected: "mitari.",
    },
    {
      id: "MINNA_TARI_YONDARI",
      surface: "読んだり。",
      ruby: [["読", "よ"]],
      expected: "yondari.",
    },
    {
      id: "MINNA_NAGARA_KIKINAGARA",
      surface: "聞きながら。",
      ruby: [["聞", "き"]],
      expected: "kikinagara.",
    },
    {
      id: "MINNA_TE_SHIMAIMASHITA",
      surface: "食べてしまいました。",
      ruby: [["食", "た"]],
      expected: "tabete shimaimashita.",
    },
    {
      id: "MINNA_TE_KUREMASU",
      surface: "教えてくれます。",
      ruby: [["教", "おし"]],
      expected: "oshiete kuremasu.",
    },
    {
      id: "MINNA_TE_ITADAKEMASEN",
      surface: "教えていただけませんか。",
      ruby: [["教", "おし"]],
      expected: "oshiete itadakemasen ka.",
    },
    {
      id: "MINNA_TEIMASHITA",
      surface: "見ていました。",
      ruby: [["見", "み"]],
      expected: "mite imashita.",
    },
    {
      id: "MINNA_TEIMASEN",
      surface: "運動していません。",
      ruby: [["運動", "うんどう"]],
      expected: "undou shite imasen.",
    },
    {
      id: "MINNA_KAKANAKUTE_NEGATIVE_CONNECTIVE",
      surface: "書かなくて。",
      ruby: [["書", "か"]],
      expected: "kakanakute.",
    },
    {
      id: "MINNA_KAKANAKUTEMO_NEGATIVE_PERMISSION",
      surface: "名前を書かなくてもいいです。",
      ruby: [
        ["名前", "なまえ"],
        ["書", "か"],
      ],
      expected: "namae o kakanakute mo ii desu.",
    },
    {
      id: "MINNA_BENKYOU_SURU_DICTIONARY_FORM",
      surface: "勉強する。",
      ruby: [["勉強", "べんきょう"]],
      expected: "benkyou suru.",
    },
    {
      id: "MINNA_RYOURI_SUREBA_CONDITIONAL",
      surface: "料理すれば。",
      ruby: [["料理", "りょうり"]],
      expected: "ryouri sureba.",
    },
    {
      id: "MINNA_BENKYOU_SUREBA_CONDITIONAL",
      surface: "勉強すれば。",
      ruby: [["勉強", "べんきょう"]],
      expected: "benkyou sureba.",
    },
    {
      id: "MINNA_BENKYOU_SHIMASHITA_POLITE_PAST",
      surface: "勉強しました。",
      ruby: [["勉強", "べんきょう"]],
      expected: "benkyou shimashita.",
    },
    {
      id: "MINNA_BENKYOU_SHINAKATTA_NEGATIVE_PAST",
      surface: "勉強しなかった。",
      ruby: [["勉強", "べんきょう"]],
      expected: "benkyou shinakatta.",
    },
    {
      id: "MINNA_BENKYOU_SHINAKUTE_NEGATIVE_CONNECTIVE",
      surface: "勉強しなくてもいいです。",
      ruby: [["勉強", "べんきょう"]],
      expected: "benkyou shinakute mo ii desu.",
    },
    {
      id: "MINNA_KAKEREBA_CONDITIONAL_POTENTIAL",
      surface: "書ければいいです。",
      ruby: [["書", "か"]],
      expected: "kakereba ii desu.",
    },
    {
      id: "MINNA_AREBA_CONDITIONAL_KANA_ONLY",
      surface: "時間があれば、映画を見ます。",
      ruby: [
        ["時間", "じかん"],
        ["映画", "えいが"],
        ["見", "み"],
      ],
      expected: "jikan ga areba, eiga o mimasu.",
    },
    {
      id: "MINNA_IKANAKUTE_NEGATIVE_CONNECTIVE",
      surface: "行かなくてもいいです。",
      ruby: [["行", "い"]],
      expected: "ikanakute mo ii desu.",
    },
    {
      id: "MINNA_ISOGANAKEREBA_NEGATIVE_CONDITIONAL",
      surface: "急がなければ。",
      ruby: [["急", "いそ"]],
      expected: "isoganakereba.",
    },
    {
      id: "MINNA_HATARAKANAI_NEGATIVE",
      surface: "働かない。",
      ruby: [["働", "はたら"]],
      expected: "hatarakanai.",
    },
    {
      id: "MINNA_IKANAI_NEGATIVE",
      surface: "行かない。",
      ruby: [["行", "い"]],
      expected: "ikanai.",
    },
    {
      id: "MINNA_KIKANAKUTEMO_NEGATIVE",
      surface: "聞かなくても。",
      ruby: [["聞", "き"]],
      expected: "kikanakute mo.",
    },
    {
      id: "MINNA_ISOGANAKUTEMO_NEGATIVE",
      surface: "急がなくても。",
      ruby: [["急", "いそ"]],
      expected: "isoganakute mo.",
    },
    {
      id: "MINNA_UGOKANAI_NEGATIVE",
      surface: "動かない。",
      ruby: [["動", "うご"]],
      expected: "ugokanai.",
    },
    {
      id: "MINNA_WAKARIMASEN_POLITE_NEGATIVE",
      surface: "この漢字が分かりません。",
      ruby: [
        ["漢字", "かんじ"],
        ["分", "わ"],
      ],
      expected: "kono kanji ga wakarimasen.",
    },
    {
      id: "MINNA_HASHI_WORD_BEGINNING",
      surface: "はしで食べます。",
      ruby: [["食", "た"]],
      expected: "hashi de tabemasu.",
    },
    {
      id: "MINNA_HASHIRE_COMMAND_KANA",
      surface: "はしれ！",
      ruby: [],
      expected: "hashire!",
    },
    {
      id: "MINNA_MORAIMASHITA_POLITE_PAST",
      surface: "母は先生から花をもらいました。",
      ruby: [
        ["母", "はは"],
        ["先生", "せんせい"],
        ["花", "はな"],
      ],
      expected: "haha wa sensei kara hana o moraimashita.",
    },
    {
      id: "MINNA_ARIMASUKA_POLITE_QUESTION",
      surface: "冷蔵庫に何がありますか。",
      ruby: [
        ["冷蔵庫", "れいぞうこ"],
        ["何", "なに"],
      ],
      expected: "reizouko ni nani ga arimasu ka.",
    },
    {
      id: "MINNA_SAN_KAGETSU_COUNTER",
      surface: "三か月日本語を勉強しました。",
      ruby: [
        ["三", "さん"],
        ["月", "げつ"],
        ["日本語", "にほんご"],
        ["勉強", "べんきょう"],
      ],
      expected: "sankagetsu nihongo o benkyou shimashita.",
    },
    {
      id: "MINNA_SUKI_DESU_KARA",
      surface: "日本語が好きですから。",
      ruby: [
        ["日本語", "にほんご"],
        ["好", "す"],
      ],
      expected: "nihongo ga suki desu kara.",
    },
    {
      id: "MINNA_IKU_TABI_WORD_BOUNDARY",
      surface: "学校へ行くたびに。",
      ruby: [
        ["学校", "がっこう"],
        ["行", "い"],
      ],
      expected: "gakkou e iku tabi ni.",
    },
    {
      id: "MINNA_KARANIHA_PARTICLE_PHRASE",
      surface: "約束したからには、守ってください。",
      ruby: [
        ["約束", "やくそく"],
        ["守", "まも"],
      ],
      expected: "yakusoku shita kara ni wa, mamotte kudasai.",
    },
    {
      id: "MINNA_WO_TOOSHITTE_PARTICLE_BOUNDARY",
      surface: "友達を通して、その人を知りました。",
      ruby: [
        ["友達", "ともだち"],
        ["通", "とお"],
        ["人", "ひと"],
        ["知", "し"],
      ],
      expected: "tomodachi o tooshite, sono hito o shirimashita.",
    },
    {
      id: "MINNA_BEKIDA_WORD_BOUNDARY",
      surface: "持つべきだ。",
      ruby: [["持", "も"]],
      expected: "motsu beki da.",
    },
    {
      id: "MINNA_HANASU_KOTO_WORD_BOUNDARY",
      surface: "話すことだ。",
      ruby: [["話", "はな"]],
      expected: "hanasu koto da.",
    },
    {
      id: "MINNA_OMACHI_KUDASAI",
      surface: "こちらで少々お待ちください。",
      ruby: [
        ["少々", "しょうしょう"],
        ["待", "ま"],
      ],
      expected: "kochira de shoushou omachi kudasai.",
    },
    {
      id: "MINNA_TABEZU_NI_NEGATIVE_CONNECTIVE",
      surface: "食べずに帰りました。",
      ruby: [
        ["食", "た"],
        ["帰", "かえ"],
      ],
      expected: "tabezu ni kaerimashita.",
    },
    {
      id: "MINNA_AITAKATTA_PAST_DESIRE",
      surface: "友達に会いたかった。",
      ruby: [
        ["友達", "ともだち"],
        ["会", "あ"],
      ],
      expected: "tomodachi ni aitakatta.",
    },
    {
      id: "MINNA_HOSHIKATTA_PAST_ADJECTIVE",
      surface: "新しい自転車が欲しかったです。",
      ruby: [
        ["新", "あたら"],
        ["自転車", "じてんしゃ"],
        ["欲", "ほ"],
      ],
      expected: "atarashii jitensha ga hoshikatta desu.",
    },
    {
      id: "MINNA_KATAZUKEYOU_VOLITIONAL",
      surface: "部屋を片付けようと思います。",
      ruby: [
        ["部屋", "へや"],
        ["片付", "かたづ"],
        ["思", "おも"],
      ],
      expected: "heya o katazukeyou to omoimasu.",
    },
    {
      id: "MINNA_MOUSHIWAKE_GOZAIMASEN",
      surface: "申し訳ございません。",
      ruby: [["申し訳", "もうしわけ"]],
      expected: "moushiwake gozaimasen.",
    },
    {
      id: "MINNA_PAATII_FOREIGN_SMALL_KANA",
      surface: "来週、パーティーをします。",
      ruby: [["来週", "らいしゅう"]],
      expected: "raishuu, paatii o shimasu.",
    },
    {
      id: "N4_CAUSATIVE_YASUMASEMASHITA",
      surface: "母は娘を休ませました。",
      ruby: [
        ["母", "はは"],
        ["娘", "むすめ"],
        ["休", "やす"],
      ],
      expected: "haha wa musume o yasumasemashita.",
    },
    {
      id: "N4_CAUSATIVE_ASOBASEMASHITA",
      surface: "母は子どもを外で遊ばせました。",
      ruby: [
        ["母", "はは"],
        ["子", "こ"],
        ["外", "そと"],
        ["遊", "あそ"],
      ],
      expected: "haha wa kodomo o soto de asobasemashita.",
    },
    {
      id: "N4_CAUSATIVE_TABESASEMASHITA",
      surface: "母は子どもに野菜を食べさせました。",
      ruby: [
        ["母", "はは"],
        ["子", "こ"],
        ["野菜", "やさい"],
        ["食", "た"],
      ],
      expected: "haha wa kodomo ni yasai o tabesasemashita.",
    },
    {
      id: "N4_CAUSATIVE_SOUJISASEMASHITA",
      surface: "父は弟に部屋を掃除させました。",
      ruby: [
        ["父", "ちち"],
        ["弟", "おとうと"],
        ["部屋", "へや"],
        ["掃除", "そうじ"],
      ],
      expected: "chichi wa otouto ni heya o souji sasemashita.",
    },
    {
      id: "N4_CAUSATIVE_SHUCCHOUSASEMASU",
      surface: "部長は田中さんを大阪へ出張させます。",
      ruby: [
        ["部長", "ぶちょう"],
        ["田中", "たなか"],
        ["大阪", "おおさか"],
        ["出張", "しゅっちょう"],
      ],
      expected: "buchou wa tanaka san o oosaka e shucchou sasemasu.",
    },
    {
      id: "N4_CAUSATIVE_KAERASETE_KUDASAI",
      surface: "先に帰らせてください。",
      ruby: [
        ["先", "さき"],
        ["帰", "かえ"],
      ],
      expected: "saki ni kaerasete kudasai.",
    },
    {
      id: "N4_CAUSATIVE_TE_ITADAKEMASEN",
      surface: "今日は早く帰らせていただけませんか。",
      ruby: [
        ["今日", "きょう"],
        ["早", "はや"],
        ["帰", "かえ"],
      ],
      expected: "kyou wa hayaku kaerasete itadakemasen ka.",
    },
    {
      id: "N4_CAUSATIVE_TSUTAETE_ITADAKEMASEN",
      surface: "伝えていただけませんか。",
      ruby: [["伝", "つた"]],
      expected: "tsutaete itadakemasen ka.",
    },
    {
      id: "N3_CAUSATIVE_OKORASETESHIMATTA",
      surface: "一言余計なことを言ったばかりに、友達を怒らせてしまった。",
      ruby: [
        ["一言", "ひとこと"],
        ["余計", "よけい"],
        ["言", "い"],
        ["友達", "ともだち"],
        ["怒", "おこ"],
      ],
      expected: "hitokoto yokei na koto o itta bakari ni, tomodachi o okorasete shimatta.",
    },
    {
      id: "N4_CAUSATIVEPASSIVE_TABESASERAREMASHITA",
      surface: "毎日野菜を食べさせられました。",
      ruby: [
        ["毎日", "まいにち"],
        ["野菜", "やさい"],
        ["食", "た"],
      ],
      expected: "mainichi yasai o tabesaseraremashita.",
    },
    {
      id: "N4_PASSIVE_TABERAREMASHITA",
      surface: "私は弟にケーキを食べられました。",
      ruby: [
        ["私", "わたし"],
        ["弟", "おとうと"],
        ["食", "た"],
      ],
      expected: "watashi wa otouto ni keeki o taberaremashita.",
    },
    {
      id: "N4_PASSIVE_YOBAREMASHITA",
      surface: "田中さんは社長に呼ばれました。",
      ruby: [
        ["田中", "たなか"],
        ["社長", "しゃちょう"],
        ["呼", "よ"],
      ],
      expected: "tanaka san wa shachou ni yobaremashita.",
    },
    {
      id: "N4_HONORIFIC_PASSIVE_SHUCCHOU_SAREMASU",
      surface: "社長は来週出張されます。",
      ruby: [
        ["社長", "しゃちょう"],
        ["来週", "らいしゅう"],
        ["出張", "しゅっちょう"],
      ],
      expected: "shachou wa raishuu shucchou saremasu.",
    },
    {
      id: "N4_ITADAKEMASEN_WITH_SOURCE_SPACE",
      surface: "先に帰らせて いただけませんか。",
      ruby: [
        ["先", "さき"],
        ["帰", "かえ"],
      ],
      expected: "saki ni kaerasete itadakemasen ka.",
    },
    {
      id: "MINNA_OYOIDE_KUDASAI",
      surface: "ゆっくり泳いでください。",
      ruby: [["泳", "およ"]],
      expected: "yukkuri oyoide kudasai.",
    },
    {
      id: "MINNA_HIRAGANA_LEXICAL_WORD",
      surface: "ひらがなを読むことができます。",
      ruby: [["読む", "よむ"]],
      expected: "hiragana o yomu koto ga dekimasu.",
    },
    {
      id: "MINNA_SAMUKATTA_ADJECTIVE_PAST",
      surface: "昨日は寒かったです。",
      ruby: [
        ["昨日", "きのう"],
        ["寒", "さむ"],
      ],
      expected: "kinou wa samukatta desu.",
    },
    {
      id: "MINNA_YOKATTA_ADJECTIVE_PAST",
      surface: "天気がよかったです。",
      ruby: [["天気", "てんき"]],
      expected: "tenki ga yokatta desu.",
    },
    {
      id: "MINNA_URESHIKATTA_ADJECTIVE_PAST",
      surface: "友達に会って、とても嬉しかったです。",
      ruby: [
        ["友達", "ともだち"],
        ["会", "あ"],
        ["嬉", "うれ"],
      ],
      expected: "tomodachi ni atte, totemo ureshikatta desu.",
    },
    {
      id: "N4_NAREBA_CONDITIONAL",
      surface: "春になれば、桜が咲きます。",
      ruby: [
        ["春", "はる"],
        ["桜", "さくら"],
        ["咲", "さ"],
      ],
      expected: "haru ni nareba, sakura ga sakimasu.",
    },
    {
      id: "N4_YOKEREBA_CONDITIONAL",
      surface: "天気がよければ、散歩に行きます。",
      ruby: [
        ["天気", "てんき"],
        ["散歩", "さんぽ"],
        ["行", "い"],
      ],
      expected: "tenki ga yokereba, sanpo ni ikimasu.",
    },
    {
      id: "N3_TOTAN_TOBIDASHITA_COMPOUND",
      surface: "ドアを開けたとたん、猫が外へ飛び出した。",
      ruby: [
        ["開", "あ"],
        ["猫", "ねこ"],
        ["外", "そと"],
        ["飛", "と"],
        ["出", "だ"],
      ],
      expected: "doa o aketa totan, neko ga soto e tobidashita.",
    },
    {
      id: "N4_YOMIYASUKATTA_ADJECTIVE_PAST",
      surface: "この本は読みやすかったです。",
      ruby: [
        ["本", "ほん"],
        ["読", "よ"],
      ],
      expected: "kono hon wa yomiyasukatta desu.",
    },
    {
      id: "N3_NARIGACHI_SUFFIX",
      surface: "忙しいと、食事が不規則になりがちだ。",
      ruby: [
        ["忙", "いそが"],
        ["食事", "しょくじ"],
        ["不規則", "ふきそく"],
      ],
      expected: "isogashii to, shokuji ga fukisoku ni narigachi da.",
    },
    {
      id: "N3_MANIAWANAKATTA_COMPOUND",
      surface: "電車に間に合わなかった。",
      ruby: [
        ["電車", "でんしゃ"],
        ["間", "ま"],
        ["合", "あ"],
      ],
      expected: "densha ni maniawanakatta.",
    },
    {
      id: "N4_MANIAWANAKATTA_WITH_MINNA_SPACES",
      surface: "予約に 間に 合わなかった 場合は、受付に 連絡してください。",
      ruby: [
        ["予約", "よやく"],
        ["間", "ま"],
        ["合", "あ"],
        ["場合", "ばあい"],
        ["受付", "うけつけ"],
        ["連絡", "れんらく"],
      ],
      expected: "yoyaku ni maniawanakatta baai wa, uketsuke ni renraku shite kudasai.",
    },
    {
      id: "N4_YARIMASHITA_VERB",
      surface: "わたしは子どもに絵本をやりました。",
      ruby: [
        ["子ども", "こども"],
        ["絵本", "えほん"],
      ],
      expected: "watashi wa kodomo ni ehon o yarimashita.",
    },
    {
      id: "N4_PASSIVE_NAKARETE",
      surface: "赤ちゃんに泣かれて、よく眠れませんでした。",
      ruby: [
        ["赤ちゃん", "あかちゃん"],
        ["泣", "な"],
        ["眠", "ねむ"],
      ],
      expected: "akachan ni nakarete, yoku nemuremasen deshita.",
    },
    {
      id: "N4_PASSIVE_EGAKAREMASHITA",
      surface: "この絵はピカソに描かれました。",
      ruby: [
        ["絵", "え"],
        ["描", "えが"],
      ],
      expected: "kono e wa pikaso ni egakaremashita.",
    },
    {
      id: "N4_PASSIVE_HAJIMERAREMASEN",
      surface: "本人が来ない限り、手続きは始められません。",
      ruby: [
        ["本人", "ほんにん"],
        ["来", "こ"],
        ["限", "かぎ"],
        ["手続き", "てつづき"],
        ["始", "はじ"],
      ],
      expected: "honnin ga konai kagiri, tetsuzuki wa hajimeraremasen.",
    },
    {
      id: "N4_TARA_CONJUGATION_NONDARA",
      surface: "この薬はいつ飲んだらいいですか。",
      ruby: [
        ["薬", "くすり"],
        ["飲", "の"],
      ],
      expected: "kono kusuri wa itsu nondara ii desu ka.",
    },
    {
      id: "N4_WAKARIYASUKUNAI",
      surface: "この説明は分かりやすくないです。",
      ruby: [
        ["説明", "せつめい"],
        ["分", "わ"],
      ],
      expected: "kono setsumei wa wakariyasukunai desu.",
    },
    {
      id: "N4_WAKARINIKUKATTA",
      surface: "この説明は分かりにくかったです。",
      ruby: [
        ["説明", "せつめい"],
        ["分", "わ"],
      ],
      expected: "kono setsumei wa wakarinikukatta desu.",
    },
    {
      id: "N3_TEIKU_FUETEIKU",
      surface: "人口はこれからも増えていくでしょう。",
      ruby: [
        ["人口", "じんこう"],
        ["増", "ふ"],
      ],
      expected: "jinkou wa korekara mo fuete iku deshou.",
    },
    {
      id: "N4_KOYOU_VOLITIONAL_KURU",
      surface: "来週、またここへ来よう。",
      ruby: [
        ["来週", "らいしゅう"],
        ["来", "こ"],
      ],
      expected: "raishuu, mata koko e koyou.",
    },
    {
      id: "MINNA_WAKARANAI_NEGATIVE",
      surface: "分からない。",
      ruby: [["分", "わ"]],
      expected: "wakaranai.",
    },
    {
      id: "MINNA_WAKARANAKEREBA_N3_CONDITIONAL",
      surface: "分からなければ、無理に答えません。",
      ruby: [
        ["分", "わ"],
        ["無理", "むり"],
        ["答", "こた"],
      ],
      expected: "wakaranakereba, muri ni kotaemasen.",
    },
    {
      id: "N3_SHINJIGATAI_SUFFIX",
      surface: "彼の話は信じがたい。",
      ruby: [
        ["彼", "かれ"],
        ["話", "はなし"],
        ["信", "しん"],
      ],
      expected: "kare no hanashi wa shinjigatai.",
    },
    {
      id: "N3_DEKAKEYOU_VOLITIONAL",
      surface: "出かけようと思います。",
      ruby: [
        ["出", "で"],
        ["思", "おも"],
      ],
      expected: "dekakeyou to omoimasu.",
    },
    {
      id: "MINNA_WAKARIMASU_POLITE",
      surface: "日本語が少し分かります。",
      ruby: [
        ["日本語", "にほんご"],
        ["少", "すこ"],
        ["分", "わ"],
      ],
      expected: "nihongo ga sukoshi wakarimasu.",
    },
    {
      id: "MINNA_SHIZUKA_NA_ADJECTIVE",
      surface: "静かな町です。",
      ruby: [
        ["静", "しず"],
        ["町", "まち"],
      ],
      expected: "shizuka na machi desu.",
    },
    {
      id: "MINNA_SHIZUKA_DESU",
      surface: "町は静かです。",
      ruby: [
        ["町", "まち"],
        ["静", "しず"],
      ],
      expected: "machi wa shizuka desu.",
    },
    {
      id: "MINNA_OYOGANAI_NEGATIVE",
      surface: "泳がない。",
      ruby: [["泳", "およ"]],
      expected: "oyoganai.",
    },
    {
      id: "MINNA_MAGARU_VERB",
      surface: "ここを右に曲がると、駅があります。",
      ruby: [
        ["右", "みぎ"],
        ["曲", "ま"],
        ["駅", "えき"],
      ],
      expected: "koko o migi ni magaru to, eki ga arimasu.",
    },
    {
      id: "MINNA_NANIKA_INDEFINITE",
      surface: "何か食べます。",
      ruby: [
        ["何", "なに"],
        ["食", "た"],
      ],
      expected: "nanika tabemasu.",
    },
    {
      id: "MINNA_DAREKA_INDEFINITE",
      surface: "誰かが来ます。",
      ruby: [
        ["誰", "だれ"],
        ["来", "き"],
      ],
      expected: "dareka ga kimasu.",
    },
    {
      id: "MINNA_WAKARANAKUTE_NEGATIVE_CONNECTIVE",
      surface: "道が分からなくて。",
      ruby: [
        ["道", "みち"],
        ["分", "わ"],
      ],
      expected: "michi ga wakaranakute.",
    },
    {
      id: "MINNA_YOKUNAKATTA_NEGATIVE_PAST",
      surface: "よくなかったです。",
      ruby: [],
      expected: "yokunakatta desu.",
    },
    {
      id: "MINNA_IKANAKEREBA_NEGATIVE_CONDITIONAL",
      surface: "行かなければなりません。",
      ruby: [["行", "い"]],
      expected: "ikanakereba narimasen.",
    },
    {
      id: "MINNA_BENKYOUSHINAKEREBA_NEGATIVE_CONDITIONAL",
      surface: "勉強しなければなりません。",
      ruby: [["勉強", "べんきょう"]],
      expected: "benkyou shinakereba narimasen.",
    },
    {
      id: "SPLIT_RUBY_WEEKDAY_WORD",
      surface: "今日は月曜日です。",
      ruby: [
        ["今日", "きょう"],
        ["月", "げつ"],
        ["曜", "よう"],
        ["日", "び"],
      ],
      expected: "kyou wa getsuyoubi desu.",
    },
    {
      id: "SPLIT_RUBY_NIHONGO_WORD",
      surface: "日本語を勉強しています。",
      ruby: [
        ["日", "に"],
        ["本", "ほん"],
        ["語", "ご"],
        ["勉", "べん"],
        ["強", "きょう"],
      ],
      expected: "nihongo o benkyou shite imasu.",
    },
    {
      id: "SPLIT_RUBY_STUDENT_ID",
      surface: "学生証です。",
      ruby: [
        ["学生", "がくせい"],
        ["証", "しょう"],
      ],
      expected: "gakuseishou desu.",
    },
    {
      id: "SPLIT_RUBY_PARKING_LOT",
      surface: "駐車場です。",
      ruby: [
        ["駐車", "ちゅうしゃ"],
        ["場", "じょう"],
      ],
      expected: "chuushajou desu.",
    },
    {
      id: "SPLIT_RUBY_VENDING_MACHINE",
      surface: "自動販売機です。",
      ruby: [
        ["自動", "じどう"],
        ["販売", "はんばい"],
        ["機", "き"],
      ],
      expected: "jidouhanbaiki desu.",
    },
    {
      id: "SPLIT_RUBY_NANJI_WORD",
      surface: "何時に学校へ行きますか。",
      ruby: [
        ["何", "なん"],
        ["時", "じ"],
        ["学校", "がっこう"],
        ["行", "い"],
      ],
      expected: "nanji ni gakkou e ikimasu ka.",
    },
    {
      id: "SPLIT_RUBY_AGE_COUNTER",
      surface: "妹は十歳です。",
      ruby: [
        ["妹", "いもうと"],
        ["十", "じゅっ"],
        ["歳", "さい"],
      ],
      expected: "imouto wa jussai desu.",
    },
    {
      id: "SPLIT_RUBY_NATIONALITY_SUFFIX",
      surface: "ブラジル人です。",
      ruby: [["人", "じん"]],
      expected: "burajirujin desu.",
    },
    {
      id: "SPLIT_RUBY_PERSON_NAME",
      surface: "山田さんは学生です。",
      ruby: [
        ["山", "やま"],
        ["田", "だ"],
        ["学生", "がくせい"],
      ],
      expected: "yamada san wa gakusei desu.",
    },
    {
      id: "SPLIT_RUBY_BROTHER_HONORIFIC",
      surface: "お兄さんは何歳ですか。",
      ruby: [
        ["兄", "にい"],
        ["何歳", "なんさい"],
      ],
      expected: "oniisan wa nansai desu ka.",
    },
    {
      id: "PARTICLE_HODO_AFTER_NOUN",
      surface: "新幹線ほど。",
      ruby: [["新幹線", "しんかんせん"]],
      expected: "shinkansen hodo.",
    },
    {
      id: "PARTICLE_GURAI_AFTER_NOUN",
      surface: "百ぐらい。",
      ruby: [["百", "ひゃく"]],
      expected: "hyaku gurai.",
    },
    {
      id: "PARTICLE_BAKARI_AFTER_VERB",
      surface: "来たばかり。",
      ruby: [["来", "き"]],
      expected: "kita bakari.",
    },
    {
      id: "PARTICLE_SAE_AFTER_NOUN",
      surface: "時間さえ。",
      ruby: [["時間", "じかん"]],
      expected: "jikan sae.",
    },
    {
      id: "PARTICLE_ZUTSU_AFTER_NOUN",
      surface: "少しずつ。",
      ruby: [["少", "すこ"]],
      expected: "sukoshi zutsu.",
    },
    {
      id: "PARTICLE_NADO_AFTER_NOUN",
      surface: "本など。",
      ruby: [["本", "ほん"]],
      expected: "hon nado.",
    },
    {
      id: "COMPOUND_PARTICLE_TOSHITE_AFTER_NOUN",
      surface: "留学生として。",
      ruby: [["留学生", "りゅうがくせい"]],
      expected: "ryuugakusei toshite.",
    },
    {
      id: "COMPOUND_PARTICLE_NITSUITE",
      surface: "日本語について。",
      ruby: [["日本語", "にほんご"]],
      expected: "nihongo ni tsuite.",
    },
    {
      id: "COMPOUND_PARTICLE_NITAISHITE",
      surface: "先生に対して。",
      ruby: [["先生", "せんせい"], ["対", "たい"]],
      expected: "sensei ni taishite.",
    },
    {
      id: "COMPOUND_PARTICLE_NITOTTE",
      surface: "私にとって。",
      ruby: [["私", "わたし"]],
      expected: "watashi ni totte.",
    },
    {
      id: "COMPOUND_PARTICLE_NIYOTTE",
      surface: "人によって。",
      ruby: [["人", "ひと"]],
      expected: "hito ni yotte.",
    },
    {
      id: "COMPOUND_PARTICLE_NIKANSHITE",
      surface: "契約に関して。",
      ruby: [["契約", "けいやく"], ["関", "かん"]],
      expected: "keiyaku ni kanshite.",
    },
    {
      id: "COMPOUND_PARTICLE_NIOITE",
      surface: "教育において。",
      ruby: [["教育", "きょういく"]],
      expected: "kyouiku ni oite.",
    },
    {
      id: "COMPOUND_PARTICLE_NITSURETE",
      surface: "年を取るにつれて。",
      ruby: [["年", "とし"], ["取", "と"]],
      expected: "toshi o toru ni tsurete.",
    },
    {
      id: "COMPOUND_PARTICLE_NIYORUTO",
      surface: "新聞によると。",
      ruby: [["新聞", "しんぶん"]],
      expected: "shinbun ni yoru to.",
    },
    {
      id: "COMPOUND_PARTICLE_NIWATARU",
      surface: "全国にわたる。",
      ruby: [["全国", "ぜんこく"]],
      expected: "zenkoku ni wataru.",
    },
    {
      id: "COMPOUND_PARTICLE_NIMOKAKAWARAZU",
      surface: "大雨にもかかわらず。",
      ruby: [["大雨", "おおあめ"]],
      expected: "ooame ni mo kakawarazu.",
    },
    {
      id: "COMPOUND_PARTICLE_NISHITEWA",
      surface: "子供にしては。",
      ruby: [["子供", "こども"]],
      expected: "kodomo ni shite wa.",
    },
    {
      id: "COMPOUND_PARTICLE_TOTOMONI",
      surface: "家族とともに。",
      ruby: [["家族", "かぞく"]],
      expected: "kazoku to tomo ni.",
    },
    {
      id: "COMPOUND_PARTICLE_TOITTEMO",
      surface: "旅行といっても。",
      ruby: [["旅行", "りょこう"]],
      expected: "ryokou to itte mo.",
    },
    {
      id: "HELLO_SPECIAL_READING",
      surface: "こんにちは。",
      ruby: [],
      expected: "konnichiwa.",
    },
  ];

  let romajiCasesPassed = 0;
  for (const testCase of romajiRegressionCases) {
    let rubySearchFrom = 0;
    const rubySpans = testCase.ruby.map(([surface, reading]) => {
      const start = testCase.surface.indexOf(surface, rubySearchFrom);
      assert(
        start >= 0,
        "ROMAJI_TEST_RUBY_SURFACE_MISSING",
        testCase.id,
        "Teks dasar untuk bacaan ruby tidak ditemukan setelah posisi sebelumnya: " + surface,
      );
      if (start >= 0) rubySearchFrom = start + surface.length;
      return { start, end: start + surface.length, reading };
    });
    const actual = romajiEngine.romanizeJapaneseSource({
      surface: testCase.surface,
      rubySpans,
    });
    assert(
      actual === testCase.expected,
      "ROMAJI_REGRESSION_MISMATCH",
      testCase.id,
      "Hasil romaji harus mengikuti ejaan Hepburn tanpa macron dan pemisahan kata yang konsisten.",
      { actual, expected: testCase.expected },
    );
    if (actual === testCase.expected) romajiCasesPassed += 1;
  }
  metrics.sharedRomajiRegressionCases = romajiRegressionCases.length;
  metrics.sharedRomajiRegressionCasesPassed = romajiCasesPassed;

  const answerNormalizerStart = componentSource.indexOf("function normalizeAnswer");
  const answerNormalizerEnd = componentSource.indexOf("\n}", answerNormalizerStart);
  const answerNormalizerSource = answerNormalizerStart >= 0 && answerNormalizerEnd > answerNormalizerStart
    ? componentSource.slice(answerNormalizerStart, answerNormalizerEnd + 2)
    : "";
  assert(
    answerNormalizerSource.includes("charCodeAt(0) - 0x60"),
    "PRODUCTION_KANA_SCRIPT_NORMALIZATION_MISSING",
    FILES.component,
    "Pemeriksa produksi harus menyamakan katakana dan hiragana sebelum membandingkan jawaban.",
  );
  const normalizedPassport = sentenceGenerator.normalizeKanaForExercise(
    passportAnswer,
    passportAnswer,
  );
  for (const answer of [
    "pasupouto wo wasurenaide kudasai",
    "pasupouto o wasurenaide kudasai",
    "pasupōto o wasurenaide kudasai",
  ]) {
    assert(
      sentenceGenerator.normalizeKanaForExercise(answer, passportAnswer) === normalizedPassport,
      "ROMAJI_LONG_VOWEL_OR_PARTICLE_VARIANT_REJECTED",
      answer,
      "Variasi Romaji ou/ō dan partikel を yang ditulis o/wo harus cocok dengan jawaban kana dari soal.",
      {
        normalizedAnswer: normalizedPassport,
        normalizedSubmission: sentenceGenerator.normalizeKanaForExercise(answer, passportAnswer),
        expectedKana: passportAnswer,
      },
    );
  }

  const romajiReadingCases = [
    ["douzo yoroshiku", "どうぞよろしく"],
    ["konnichiwa", "こんにちは"],
    ["konbanwa", "こんばんは"],
    ["nooto", "ノート"],
    ["boorupen", "ボールペン"],
    ["teepurekoodaa", "テープレコーダー"],
    ["koohii", "コーヒー"],
    ["repooto", "レポート"],
    ["fooku", "フォーク"],
    ["supootsu", "スポーツ"],
    ["kin'en", "きんえん"],
    ["kinyoubi", "きんようび"],
    ["nan'youbi", "なんようび"],
    ["nanyoubi", "なんようび"],
    ["motte ikimasu", "もっていきます"],
    ["niaimasu", "にあいます"],
    ["katazukemasu", "かたづけます"],
    ["nizukuri", "にづくり"],
    ["oyasumi ni narimasu", "おやすみになります"],
    ["e", "えっ"],
  ];
  for (const [romaji, kana] of romajiReadingCases) {
    assert(
      sentenceGenerator.normalizeKanaForExercise(romaji, kana) ===
        sentenceGenerator.normalizeKanaForExercise(kana, kana),
      "ROMAJI_COMMON_READING_VARIANT_REJECTED",
      romaji + " → " + kana,
      "Romaji harus tetap cocok dengan kana tanpa menyatukan mora bertetangga atau kehilangan aturan ん/は/づ.",
      {
        romaji,
        kana,
        converted: sentenceGenerator.normalizeKanaForExercise(romaji, kana),
        expected: sentenceGenerator.normalizeKanaForExercise(kana, kana),
      },
    );
  }

  const learnedN5B24Markers = ["てもらいます", "てもらいました", "てもらう", "てもらった"].map(normalize);
  assert(
    !sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
      normalize("直してもらいました"),
      normalize("ても"),
      learnedN5B24Markers,
    ),
    "LEARNED_TEMORAU_FALSE_FUTURE_MARKER",
    "N5 Bab 24 → Bab 25",
    "てもらいました yang sudah dipelajari tidak boleh dibaca sebagai pola baru ても di Bab 25.",
  );
  assert(
    !sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
      normalize("辞書をくださいました"),
      normalize("ください"),
      ["くださいました", "くださいます"].map(normalize),
    ),
    "KUDASARU_PAST_FALSE_SONKEIGO_REQUEST",
    "N4 Bab 41 → Bab 49",
    "くださいました merupakan bentuk lampau くださる, bukan pola permintaan ください pada Bab 49.",
  );
  assert(
    sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
      normalize("お待ちください"),
      normalize("ください"),
      ["くださいました", "くださいます"].map(normalize),
    ),
    "SONKEIGO_REQUEST_MARKER_NOT_RECOGNIZED",
    "N4 Bab 49",
    "ください pada お待ちください harus tetap bisa dikenali sebagai pola permintaan sonkeigo.",
  );
  assert(
    !sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
      normalize("どうすればいいですか"),
      normalize("いい"),
      ["ばいいですか", "ればいいですか"].map(normalize),
    ),
    "N4_B35_IIDESUKA_FUTURE_MARKER_COLLISION",
    "N4 Bab 35 → Bab 42",
    "いい pada どうすればいいですか merupakan bagian pola tanya-saran Bab 35, bukan marker baru Bab 42.",
  );
  assert(
    sentenceGenerator.isIuVerbInflection("田中さんは明日休むと言いました") &&
      !sentenceGenerator.isIuVerbInflection("これはいいです"),
    "II_VERB_HOMOPHONE_GUARD_REGRESSION",
    FILES.generator,
    "Pendeteksi harus membedakan 言いました (berkata) dari いい (bagus).",
  );
  const nakutemo = normalize("安くなくても、必要なら買います");
  assert(
    !hasMarker(nakutemo, nakutemo, "なくて", sentenceGenerator),
    "NAKUTE_VS_NAKUTEMO_FALSE_POSITIVE",
    "N5 Bab 25 → N4 Bab 39",
    "なくて yang menjadi bagian dari なくても tidak boleh dianggap pola sebab N4 Bab 39.",
  );
  const ongoingNegative = normalize("最近あまり運動していません");
  assert(
    !hasMarker(ongoingNegative, ongoingNegative, "ていません", sentenceGenerator),
    "TEIEMASEN_WITHOUT_MADA_FALSE_POSITIVE",
    "N4 Bab 28 → N4 Bab 31",
    "ていません tanpa まだ adalah bentuk negatif kebiasaan/keadaan yang sudah muncul lebih awal, bukan pola 'belum melakukan'.",
  );
  assert(
    !hasMarker(normalize("この料理を食べてみたいです"), normalize("この料理を食べてみたいです"), "みたいです", sentenceGenerator),
    "TEMITAI_VS_MITAI_FALSE_POSITIVE",
    "N4 Bab 40 → N4 Bab 47",
    "てみたいです menyatakan ingin mencoba, bukan みたいです yang berarti seperti/tampaknya.",
  );
  assert(
    !hasMarker(normalize("はい、そうです"), normalize("はい、そうです"), "そうです", sentenceGenerator),
    "SOU_DESU_ACKNOWLEDGEMENT_FALSE_POSITIVE",
    "N5 Bab 1 → N4 Bab 43",
    "Ungkapan jawaban はい、そうです harus dikenali sebagai 'ya, benar', bukan grammar そうです.",
  );
  assert(
    !hasMarker(normalize("日曜日は何もしませんでした"), normalize("にちようびはなにもしませんでした"), "もし", sentenceGenerator),
    "NANIMOSHI_FALSE_CONDITIONAL_MARKER",
    "N5 Bab 6 → N5 Bab 25",
    "何もしませんでした berarti tidak melakukan apa pun, bukan もし sebagai penanda pengandaian.",
  );
  assert(
    !hasMarker(normalize("この映画はあまりおもしろくないです"), normalize("このえいがはあまりおもしろくないです"), "もし", sentenceGenerator),
    "OMOSHIROI_FALSE_CONDITIONAL_MARKER",
    "N5 Bab 8 → N5 Bab 25",
    "おもしろい (menarik) tidak boleh terbaca sebagai もし (seandainya).",
  );
  assert(
    !hasMarker(normalize("駅の前に銀行があります"), normalize("えきのまえにぎんこうがあります"), "前に", sentenceGenerator),
    "EKI_NO_MAE_LOCATION_FALSE_TEMPORAL_MARKER",
    "N5 Bab 10 → N5 Bab 18",
    "駅の前にあります adalah lokasi di depan stasiun, bukan pola waktu Vる前に.",
  );
  assert(
    !hasMarker(normalize("郵便局は銀行と病院の間にあります"), normalize("ゆうびんきょくはぎんこうとびょういんのあいだにあります"), "の間に", sentenceGenerator),
    "AIDA_LOCATION_FALSE_TEMPORAL_MARKER",
    "N5 Bab 10 → N3 Bab 4",
    "銀行と病院の間に menunjukkan lokasi di antara dua tempat, bukan rentang waktu N3.",
  );
  assert(
    !hasMarker(normalize("去年は新しい自転車が欲しかったです"), normalize("きょねんはあたらしいじてんしゃがほしかったです"), "しか", sentenceGenerator),
    "HOSHII_SHIKA_FALSE_POSITIVE",
    "N5 Bab 13 → N4 Bab 27",
    "欲しかった adalah bentuk lampau dari ほしい, bukan partikel しか.",
  );
  assert(
    !hasMarker(normalize("昨日は忙しかったんです"), normalize("きのうはいそがしかったんです"), "しか", sentenceGenerator),
    "ISOGASHIKATTA_SHIKA_FALSE_POSITIVE",
    "N4 Bab 26 → N4 Bab 27",
    "しかった pada 忙しかった adalah akhiran い-adjektiva lampau, bukan partikel しか.",
  );
  assert(
    !hasMarker(normalize("出かける前に薬を飲んどきます"), normalize("でかけるまえにくすりをのんどきます"), "かける", sentenceGenerator),
    "DEKAKERU_N3_KAKERU_FALSE_POSITIVE",
    "N4 Bab 30 → N3 Bab 1",
    "出かける berarti pergi keluar; bukan bentuk ます-stem + かける.",
  );
  assert(
    !hasMarker(normalize("ケーキを落としてしまいました"), normalize("けーきをおとしてしまいました"), "として", sentenceGenerator),
    "OTOSHITE_TOSHITЕ_FALSE_POSITIVE",
    "N4 Bab 29 → N3 Bab 3",
    "落としてしまいました adalah てしまう dari 落とす, bukan Nとして.",
  );
  assert(
    !hasMarker(normalize("彼は約束を忘れるはずがありません"), normalize("かれはやくそくをわすれるはずがありません"), "れます", sentenceGenerator),
    "WASUREる_FALSE_SONKEIGO_MARKER",
    "N4 Bab 46 → N4 Bab 49",
    "忘れる adalah kata kerja biasa bentuk kamus, bukan bentuk sopan sonkeigo 〜れます.",
  );
  assert(
    hasMarker(normalize("社長は毎朝コーヒーを飲まれます"), normalize("しゃちょうはまいあさこーひーをのまれます"), "れます", sentenceGenerator),
    "N4_B49_HONORIFIC_POLITE_SUFFIX_NOT_RECOGNIZED",
    "N4 Bab 49",
    "飲まれます harus tetap dikenali sebagai bentuk sonkeigo pasif yang sopan.",
  );
  assert(
    !hasMarker(normalize("私は先生に褒められました"), normalize("わたしはせんせいにほめられました"), "られました", sentenceGenerator),
    "PASSIVE_VS_SONKEIGO_SUBJECT_FALSE_POSITIVE",
    "N4 Bab 37 → N4 Bab 49",
    "私は先生に褒められました adalah bentuk pasif biasa; subjeknya bukan orang yang dihormati.",
  );
  assert(
    !hasMarker(normalize("忘れようとしても、忘れられない"), normalize("わすれようとしても、わすれられない"), "として", sentenceGenerator),
    "YOU_TOSHITEMO_VS_N_TO_SHITE_FALSE_POSITIVE",
    "N3 Bab 2 → N3 Bab 3",
    "忘れようとしても memakai pola ようとする, bukan Nとして.",
  );
  assert(
    !hasMarker(normalize("友達はわたしに花をくれました"), normalize("ともだちはわたしにはなをくれました"), "れました", sentenceGenerator),
    "KUREMASHITA_VS_SONKEIGO_FALSE_POSITIVE",
    "N5 Bab 24 → N4 Bab 49",
    "くれました adalah bentuk lampau dari くれる, bukan sonkeigo.",
  );
  assert(
    !hasMarker(normalize("先生は妹に本をくれました"), normalize("せんせいはいもうとにほんをくれました"), "れました", sentenceGenerator),
    "HONORIFIC_SUBJECT_KURERU_FALSE_SONKEIGO",
    "N5 Bab 24 → N4 Bab 49",
    "くれました tetap harus dibedakan dari sonkeigo meskipun subjek kalimatnya orang yang dihormati.",
  );
  assert(
    !hasMarker(normalize("彼は子どもらしい考え方をします"), normalize("かれはこどもらしいかんがえかたをします"), "らしい", sentenceGenerator),
    "KODOMO_RASHII_NOUN_SUFFIX_FALSE_POSITIVE",
    "N4 Bab 47 → N3 Bab 1",
    "子どもらしい memakai akhiran らしい bermakna 'seperti anak-anak', bukan pola dugaan/kabar.",
  );
  assert(
    !hasMarker(normalize("山田さんは何と言いましたか"), normalize("やまださんはなんといいましたか"), "何と読みます", sentenceGenerator),
    "NANTO_IIMASHITA_FALSE_READING_MARKER",
    "N5 Bab 21 → N4 Bab 33",
    "何と言いましたか menanyakan isi ucapan, bukan cara membaca tulisan.",
  );
  assert(
    !hasMarker(normalize("静かな町に住みたいです"), normalize("しずかなまちにすみたいです"), "みたいです", sentenceGenerator),
    "SUMITAI_VS_MITAI_FALSE_POSITIVE",
    "N5 Bab 13 → N4 Bab 47",
    "住みたいです menyatakan ingin tinggal, bukan berarti seperti/tampaknya.",
  );
  assert(
    !hasMarker(normalize("わたしが昨日会った人は田中さんです"), normalize("わたしがきのうあったひとはたなかさんです"), "んです", sentenceGenerator),
    "SAN_DESU_FALSE_EXPLANATORY_NDESU",
    "N5 Bab 22 → N4 Bab 26",
    "田中さんです mengandung bunyi さんです, bukan pola penjelasan んです.",
  );
  assert(
    sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
      normalize("日曜日は何もしませんでした"),
      normalize("もし"),
      [],
    ),
    "GENERIC_MARKER_HELPER_SANITY",
    "N5 Bab 6",
    "Helper overlap generic harus tetap mendeteksi substring mentah; keputusan semantik dilakukan oleh matcher konteks.",
  );
  assert(
    !sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
      normalize("読んでください"),
      normalize("ください"),
      ["てください", "でください"].map(normalize),
    ),
    "DEKUDASAI_LEARNED_VARIANT_FALSE_POSITIVE",
    "N5 Bab 14 → N4 Bab 49",
    "Permintaan でください sebagai varian てください yang sudah dipelajari tidak boleh dideteksi sebagai sonkeigo baru.",
  );

  const markerRegistry = new Map(
    (grammarLexicon.patterns ?? []).map((pattern) => [pattern.id, pattern]),
  );
  const n4Bab35Advice = markerRegistry.get("n4-b35-188");
  const n4Bab42Usability = markerRegistry.get("n4-b42-220");
  const n4Bab48CausativeRequest = markerRegistry.get("n4-b48-246");
  const n4Bab26PoliteRequest = markerRegistry.get("n4-b26-145");
  const n4Bab41Giving = markerRegistry.get("n4-b41-213");
  const n4Bab44Change = markerRegistry.get("n4-b44-228");
  const n4Bab44Choice = markerRegistry.get("n4-b44-229");
  const n4Bab50Humble = markerRegistry.get("n4-b50-254");
  const n4Bab29Completion = markerRegistry.get("n4-b29-157");
  const n4Bab30StateResult = markerRegistry.get("n4-b30-160");
  const n4Bab30StateTopic = markerRegistry.get("n4-b30-161");
  const n4Bab30LeaveState = markerRegistry.get("n4-b30-163");
  const n5Bab24ReceivingHelp = markerRegistry.get("n5-b24-132");
  const n5Chapter9 = chapters.find((chapter) => chapter.level === "N5" && chapter.bab === 9);
  const n5Chapter9GrammarText = (n5Chapter9?.grammar ?? [])
    .flatMap((grammar) => grammar.examples ?? [])
    .map((example) => String(example.kanji ?? "").replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/giu, ""))
    .join(" ");
  assert(
    !n5Chapter9GrammarText.includes("たいです"),
    "N5_B09_USES_FUTURE_TAI_GRAMMAR",
    "N5 Bab 9",
    "Contoh alasan di Bab 9 tidak boleh memakai たいです yang baru diajarkan di Bab 13.",
  );
  const n5Bab9Existence = markerRegistry.get("n5-b9-58");
  const n4Bab32 = chapters.find((chapter) => chapter.level === "N4" && chapter.bab === 32);
  const n4Bab36 = chapters.find((chapter) => chapter.level === "N4" && chapter.bab === 36);
  const n4Bab37 = chapters.find((chapter) => chapter.level === "N4" && chapter.bab === 37);
  const n4Bab39 = chapters.find((chapter) => chapter.level === "N4" && chapter.bab === 39);
  const n4Bab46 = chapters.find((chapter) => chapter.level === "N4" && chapter.bab === 46);
  const n4Bab47 = chapters.find((chapter) => chapter.level === "N4" && chapter.bab === 47);
  const n3Bab1 = chapters.find((chapter) => (chapter.level ?? "N3") === "N3" && Number(chapter.bab ?? chapter.chapterNumber) === 1);
  const n3Bab1Examples = (n3Bab1?.grammar ?? [])
    .flatMap((grammar) => grammar.examples ?? [])
    .map((example) => stripHtml(example.kanji))
    .join(" ");
  const collectExamples = (chapter) => (chapter?.grammar ?? [])
    .flatMap((grammar) => grammar.examples ?? [])
    .map((example) => stripHtml(example.kanji))
    .join(" ");
  assert(
    !collectExamples(n4Bab32).includes("降りそうですから") &&
      !collectExamples(n4Bab32).includes("遅れているので"),
    "N4_B32_USES_FUTURE_SOU_OR_NODE",
    "N4 Bab 32",
    "Contoh Bab 32 harus memakai でしょう／かもしれません dan tidak boleh mendahului pola ので Bab 39.",
  );
  assert(
    !collectExamples(n4Bab36).includes("のために") &&
      !collectExamples(n4Bab37).includes("によって") &&
      !collectExamples(n4Bab39).includes("住みやすい"),
    "N4_B36_TO_B39_USES_FUTURE_GRAMMAR",
    "N4 Bab 36–39",
    "Contoh tidak boleh memperkenalkan のために／によって／やすい sebelum materi yang mengajarkannya.",
  );
  const n3Bab1Hearsay = (n3Bab1?.grammar ?? []).find((grammar) =>
    /そうだ（伝聞）/u.test(grammar.pattern ?? ""),
  );
  const n3Bab1IntroducesNiyoruto =
    /によると|によれば/u.test(stripHtml(n3Bab1Hearsay?.formula ?? "")) &&
    /によると|によれば/u.test(stripHtml(n3Bab1Hearsay?.explanation ?? ""));
  assert(
    !n3Bab1Examples.includes("によると") || n3Bab1IntroducesNiyoruto,
    "N3_B01_USES_N3_B02_NIYORUTO",
    "N3 Bab 1",
    "Jika によると dipakai pada contoh Bab 1, penggunaannya harus diperkenalkan pada formula dan penjelasan pola そうだ（伝聞） di bab yang sama.",
  );
  assert(
    !collectExamples(n4Bab46).includes("からといって") &&
      !collectExamples(n4Bab47).includes("ニュースによると"),
    "N4_B46_B47_USES_FUTURE_N3_GRAMMAR",
    "N4 Bab 46–47",
    "Contoh Bab 46–47 tidak boleh menyisipkan からといって atau によると dari materi N3.",
  );
  const n5Bab5Birthday = markerRegistry.get("n5-b5-29");
  const n4Bab31NotYet = markerRegistry.get("n4-b31-167");
  const n4Bab38KnowThat = markerRegistry.get("n4-b38-202");
  const n3Bab4Interval = markerRegistry.get("n3-b4-344");
  const n4Bab49SonkeigoRequest = markerRegistry.get("n4-b49-252");
  const n4Bab49HonorificPassive = markerRegistry.get("n4-b49-249");
  const n5Bab24Giving = markerRegistry.get("n5-b24-131");
  const n4Bab47Rashii = markerRegistry.get("n4-b47-243");
  const n3Bab2VolitionalTry = markerRegistry.get("n3-b2-287");
  const n4Bab33Reading = markerRegistry.get("n4-b33-177");
  const n5Bab15Ongoing = markerRegistry.get("n5-b15-89");

  assert(
    n4Bab35Advice?.markers?.includes("ばいいですか") &&
      n4Bab35Advice.markers.includes("ればいいですか"),
    "N4_B35_ADVICE_MARKER_MISSING",
    "N4 Bab 35",
    "Bentuk どうすればいいですか / どう読めばいいですか harus diregistrasi pada bab yang mengajarkannya.",
  );
  assert(
    n4Bab50Humble?.markers?.includes("お持ちします") &&
      n4Bab50Humble.markers.includes("ご案内します") &&
      !n4Bab50Humble.markers.includes("します"),
    "N4_B50_MARKERS_TOO_BROAD",
    "N4 Bab 50",
    "Kenjougo Bab 50 harus dideteksi melalui bentuk o/go + kata kerja, bukan します secara umum.",
  );
  assert(
    n4Bab29Completion?.markers?.includes("てしまいます") &&
      n4Bab29Completion.markers.includes("てしまいました"),
    "N4_B29_TE_SHIMAU_MARKERS_MISSING",
    "N4 Bab 29",
    "てしまいます／てしまいました harus tercatat sebagai materi yang sudah dipelajari di Bab 29.",
  );
  assert(
    n4Bab30StateResult?.markers?.includes("書いてあります") &&
      n4Bab30StateTopic?.markers?.includes("書いてあります"),
    "N4_B30_TEARU_MARKERS_MISSING",
    "N4 Bab 30",
    "てあります (termasuk 書いてあります) harus tercatat sebagai materi Bab 30 sebelum pendeteksi Bab 33.",
  );
  assert(
    n4Bab30LeaveState?.markers?.includes("そのままにしといてください"),
    "N4_B30_SONOMAMA_VARIANT_MISSING",
    "N4 Bab 30",
    "Variasi percakapan そのままにしといてください harus dikenali sebagai bentuk yang sedang dipelajari.",
  );
  assert(
    n4Bab44Change?.markers?.includes("くします") &&
      n4Bab44Change.markers.includes("にします") &&
      !n4Bab44Change.markers.includes("します") &&
      n4Bab44Choice?.markers?.includes("にします") &&
      !n4Bab44Choice.markers.includes("します"),
    "N4_B44_MARKERS_TOO_BROAD",
    "N4 Bab 44",
    "Pola mengubah keadaan/memilih harus memakai konstruksi くします／にします, bukan します secara umum.",
  );
  assert(
    n4Bab42Usability?.markers?.includes("のにいい") &&
      n4Bab42Usability.markers.includes("に便利です") &&
      !n4Bab42Usability.markers.includes("いい") &&
      !n4Bab42Usability.markers.includes("のに"),
    "N4_B42_MARKERS_TOO_BROAD",
    "N4 Bab 42",
    "Pendeteksi kegunaan harus memakai konstruksi 「のにいい／に便利です」, bukan marker umum 「いい」 atau 「のに」.",
  );
  assert(
    n4Bab48CausativeRequest?.markers?.includes("せていただけませんか") &&
      !n4Bab48CausativeRequest.markers.includes("ていただけませんか") &&
      n4Bab26PoliteRequest?.markers?.includes("いただけませんか"),
    "N4_B48_CAUSATIVE_REQUEST_MARKER_TOO_BROAD",
    "N4 Bab 26 / Bab 48",
    "Permintaan Vていただけませんか pada Bab 26 harus dibedakan dari bentuk kausatif Bab 48.",
  );
  assert(
    n4Bab41Giving?.markers?.includes("くださいました"),
    "N4_B41_PAST_KUDASARU_MARKER_MISSING",
    "N4 Bab 41",
    "Bentuk lampau くださいました harus dikenali sebagai varian くださる yang sudah dipelajari.",
  );
  assert(
    n5Bab24ReceivingHelp?.markers?.includes("てもらいました") &&
      n5Bab24ReceivingHelp.markers.includes("てもらいます"),
    "N5_B24_TEMORAU_PAST_MARKER_MISSING",
    "N5 Bab 24",
    "Bentuk lampau てもらいました harus dikenali sebagai varian pola menerima bantuan.",
  );
  assert(
    n5Bab9Existence?.markers?.includes("があります") &&
      n5Bab9Existence.markers.includes("がいます"),
    "N5_B09_EXISTENCE_MARKERS_MISSING",
    "N5 Bab 9",
    "Ungkapan あります／います pada bab ini harus ditandai sebagai sudah dipelajari sebelum Bab 10.",
  );
  assert(
    n5Bab5Birthday?.markers?.includes("誕生日は") &&
      n5Bab5Birthday.markers.includes("何月何日") &&
      !n5Bab5Birthday.markers.includes("日です"),
    "N5_B05_BIRTHDAY_MARKER_TOO_BROAD",
    "N5 Bab 5",
    "Marker Bab 5 tidak boleh menggunakan fragmen umum 日です yang cocok dengan 月曜日です.",
  );
  assert(
    n4Bab31NotYet?.markers?.includes("ていません"),
    "N4_B31_NOT_YET_MARKER_MISSING",
    "N4 Bab 31",
    "Marker まだVていません harus tetap ada untuk membedakan bentuk 'belum'.",
  );
  assert(
    !findPotentialFutureMarker(
      "<ruby>宿題<rt>しゅくだい</rt></ruby>は まだ <ruby>終<rt>お</rt></ruby>わっていません。",
      { level: "N4", bab: 30 },
      recognitionPatterns,
      sentenceGenerator,
    ),
    "N4_B30_LEARNED_MADA_NOT_EXEMPTED",
    "N4 Bab 30 → N4 Bab 31",
    "Contoh まだVていません yang sudah dipakai pada Bab 30 tidak boleh disebut sebagai pola Bab 31 yang belum dipelajari.",
  );
  assert(
    n4Bab38KnowThat?.markers?.includes("のを知っていますか") &&
      !n4Bab38KnowThat.markers.includes("知っていますか"),
    "N4_B38_KNOW_THAT_MARKER_TOO_BROAD",
    "N4 Bab 38",
    "Pola Bab 38 harus mencocokkan klausa nominalisasi のを, bukan pertanyaan sederhana 知っていますか yang sudah muncul di Bab 15.",
  );
  assert(
    n5Bab24Giving?.markers?.includes("くれました") &&
      n4Bab47Rashii?.markers?.includes("らしい") &&
      n3Bab2VolitionalTry?.markers?.includes("ようとして"),
    "LEARNED_VARIANT_MARKERS_MISSING",
    "N5 Bab 24 / N4 Bab 47 / N3 Bab 2",
    "Varian くれました, atribut らしい, dan ようとして harus tercatat di bab saat pertama dipelajari.",
  );
  assert(
    n4Bab49HonorificPassive?.markers?.includes("られます") &&
      n4Bab49HonorificPassive.markers.includes("れます") &&
      !n4Bab49HonorificPassive.markers.includes("れる"),
    "N4_B49_HONORIFIC_PASSIVE_MARKER_TOO_BROAD",
    "N4 Bab 49",
    "Marker sonkeigo pasif harus memakai akhiran sopan seperti られます／れます, bukan 〜れる yang cocok dengan kata kerja kamus biasa.",
  );
  assert(
    n4Bab49SonkeigoRequest?.markers?.includes("お待ちください") &&
      n4Bab49SonkeigoRequest.markers.includes("ご覧ください") &&
      !n4Bab49SonkeigoRequest.markers.includes("ください"),
    "N4_B49_SONKEIGO_REQUEST_MARKER_TOO_BROAD",
    "N4 Bab 49",
    "Permintaan sonkeigo Bab 49 harus dideteksi melalui bentuk お／ご + Vます-stem, bukan ください secara umum.",
  );
  assert(
    n4Bab33Reading?.markers?.includes("何と読みます") &&
      !n4Bab33Reading.markers.includes("何と"),
    "N4_B33_READING_MARKER_TOO_BROAD",
    "N4 Bab 33",
    "Pola cara membaca harus memakai konstruksi 何と読みます, bukan marker 何と yang cocok dengan 何と言いました.",
  );
  assert(
    n5Bab15Ongoing?.markers?.includes("ている"),
    "N5_B15_TEIRU_PLAIN_MARKER_MISSING",
    "N5 Bab 15",
    "Bentuk biasa ている harus tercatat sebagai varian dari ています yang sudah dipelajari.",
  );
  assert(
    n3Bab4Interval?.markers?.includes("の間に") &&
      n3Bab4Interval.markers.includes("ている間") &&
      !n3Bab4Interval.markers.includes("間に"),
    "N3_B04_INTERVAL_MARKER_TOO_BROAD",
    "N3 Bab 4",
    "Marker 間に perlu menyertakan struktur yang menunjukkan rentang waktu, bukan fragmen di 一週間に.",
  );
  assert(
    !sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
      normalize("駅までの道を教えていただけませんか"),
      normalize("せていただけませんか"),
      [],
    ) &&
      sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
        normalize("説明させていただけませんか"),
        normalize("せていただけませんか"),
        [],
      ),
    "N4_B48_CAUSATIVE_REQUEST_BOUNDARY_REGRESSION",
    "N4 Bab 26 / Bab 48",
    "Marker kausatif Bab 48 tidak boleh cocok pada 教えていただけませんか, tetapi harus cocok pada 説明させていただけませんか.",
  );
  const learnedRequestMarkers = ["てください", "ないでください"].map(normalize);
  assert(
    !sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
      normalize("パスポートを忘れないでください"),
      normalize("ください"),
      learnedRequestMarkers,
    ) &&
      sentenceGenerator.hasUncoveredGrammarMarkerOccurrence(
        normalize("こちらでお待ちください"),
        normalize("ください"),
        learnedRequestMarkers,
      ),
    "LEARNED_GRAMMAR_MARKER_OVERLAP_REGRESSION",
    FILES.generator,
    "ください yang hanya menjadi bagian dari ないでください harus dianggap sudah dipelajari, tetapi ください mandiri pada お待ちください tetap dapat dikenali.",
  );
  assert(
    componentSource.includes("isUncoveredFutureGrammarMarker") &&
      componentSource.includes("hasUncoveredGrammarMarkerOccurrence"),
    "LEARNED_GRAMMAR_MARKER_OVERLAP_GUARD_MISSING",
    FILES.component,
    "Pendeteksi grammar harus mengabaikan marker pendek yang seluruh kemunculannya sudah tercakup pola lama.",
  );
  assert(
    componentSource.includes("isLearnedN5Bab1PoliteNegative") &&
      componentSource.includes("if (isLearnedN5Bab1PoliteNegative) return undefined"),
    "BAB1_NEGATIVE_DETECTION_GUARD_MISSING",
    FILES.component,
    "Perlindungan untuk じゃありません／ではありません di N5 Bab 1 hilang.",
  );

  const collisionGroups = new Map();
  let collisionCount = 0;
  for (const chapter of chapters) {
    for (const grammar of chapter.grammar) {
      for (const example of grammar.examples ?? []) {
        const match = findPotentialFutureMarker(
          example.kanji,
          chapter,
          recognitionPatterns,
          sentenceGenerator,
        );
        if (!match) continue;
        collisionCount += 1;
        const groupKey = [
          chapter.level + " Bab " + chapter.bab,
          grammar.pattern,
          match.marker,
          match.pattern.level + " Bab " + match.pattern.bab,
          match.pattern.pattern,
        ].join("|");
        const group = collisionGroups.get(groupKey) ?? {
          sourceChapter: chapter.level + " Bab " + chapter.bab,
          sourceGrammar: grammar.pattern,
          marker: match.marker,
          detectedAs: match.pattern.pattern,
          detectedAt: match.pattern.level + " Bab " + match.pattern.bab,
          examples: [],
          count: 0,
        };
        group.count += 1;
        if (group.examples.length < 3) group.examples.push(example.kanji);
        collisionGroups.set(groupKey, group);
      }
    }
  }

  const sortedCollisions = [...collisionGroups.values()].sort(
    (left, right) => right.count - left.count,
  );
  if (collisionCount > 0) {
    addIssue(
      "WARNING",
      "POTENTIAL_GRAMMAR_MARKER_COLLISIONS",
      "Pendeteksi grammar",
      collisionCount + " contoh materi berpotensi cocok dengan marker grammar dari bab berikutnya karena pencocokan substring. Ini kandidat untuk ditinjau, bukan otomatis berarti materinya salah.",
      sortedCollisions.slice(0, 25),
    );
  }
  if (/\.includes\(markerRaw\)|\.includes\(markerKana\)/u.test(componentSource)) {
    addIssue(
      "WARNING",
      "SUBSTRING_GRAMMAR_DETECTION",
      FILES.component,
      "Pendeteksi grammar memakai includes() sehingga fragmen di dalam kosakata dapat terbaca sebagai pola grammar. Audit contoh menampilkan kandidat benturan.",
    );
  }

  metrics.sentenceTypeCounts = sentenceTypeCounts;
  metrics.chapters = chapters.length;
  metrics.grammarTopics = grammarTotal;
  metrics.vocabularyOccurrences = vocabularyOccurrences;
  metrics.grammarRegistryEntries = registryEntries.length;
  metrics.recognitionPatterns = recognitionPatterns.length;
  metrics.vocabularyLexiconEntries = vocabularyEntries.length;
  metrics.catalogEntries = (catalog.entries ?? []).length;
  metrics.potentialGrammarMarkerCollisions = collisionCount;
  metrics.uniqueCollisionGroups = collisionGroups.size;

  const errors = issues.filter((issue) => issue.severity === "ERROR");
  const warnings = issues.filter((issue) => issue.severity === "WARNING");
  const report = {
    generatedAt: new Date().toISOString(),
    status: errors.length > 0 ? "FAIL" : warnings.length > 0 ? "PASS_WITH_REVIEW" : "PASS",
    metrics,
    summary: { errors: errors.length, warnings: warnings.length },
    issues,
    collisionGroups: sortedCollisions,
  };

  console.log("\nFUDE — AUDIT LATIHAN KALIMAT");
  console.log("================================");
  console.log("Status: " + report.status);
  console.log("Bab diperiksa: " + metrics.chapters + " (N5 1–25, N4 26–50, N3 1–4)");
  console.log("Materi grammar: " + metrics.grammarTopics);
  console.log("Kecocokan registry grammar: " + metrics.grammarRegistryEntries + "/" + metrics.grammarTopics);
  console.log("Pola pendeteksi grammar: " + metrics.recognitionPatterns);
  console.log("Kemunculan kosakata dalam materi: " + metrics.vocabularyOccurrences);
  console.log("Entri lexicon kosakata: " + metrics.vocabularyLexiconEntries);
  console.log("Generator Bab 1: 6 kelompok latihan");
  console.log("Generator contoh bab: " + metrics.chapterExamplePatternsTested + " pola / " + metrics.chapterExampleExercises + " latihan");
  console.log("Tes regresi mesin romaji bersama: " + (metrics.sharedRomajiRegressionCasesPassed ?? 0) + "/" + (metrics.sharedRomajiRegressionCases ?? 0));
  console.log("Giliran dialog: " + metrics.dialogueTurnExercises + " | latihan konjugasi: " + metrics.conjugationExercises);
  console.log("Label kalimat: " + sentenceTypeCounts.statement + " pernyataan | " + sentenceTypeCounts.question + " pertanyaan | " + sentenceTypeCounts.transformation + " konjugasi");
  console.log("Kosakata kumulatif: " + metrics.uniqueCurriculumVocabulary + " pasangan kata-bacaan");
  console.log("\nAudit per lima bab:");
  for (const batch of metrics.fiveChapterBatches ?? []) {
    console.log(
      "- " + batch.from + "–" + batch.to +
      " | " + batch.grammarPatterns + " pola | " + batch.sourceExamples +
      " contoh | " + batch.generatedExercises + " latihan | " +
      batch.vocabularyEntries + " kosakata | Romaji " +
      batch.romajiChecked + " dicek / " + batch.romajiMismatches + " selisih | " +
      batch.statements + " pernyataan / " + batch.questions + " pertanyaan / " +
      batch.conjugations + " konjugasi | duplikat " + batch.duplicateVocabulary,
    );
  }
  console.log("Kandidat benturan marker grammar: " + metrics.potentialGrammarMarkerCollisions + " contoh / " + metrics.uniqueCollisionGroups + " kelompok");
  console.log("ERROR: " + errors.length + " | WARNING: " + warnings.length);

  if (sortedCollisions.length > 0) {
    console.log("\nKandidat benturan marker paling sering:");
    for (const item of sortedCollisions.slice(0, 10)) {
      console.log(
        "- " + item.sourceChapter + ": marker \"" + item.marker + "\" terbaca sebagai " +
          item.detectedAt + " (" + item.count + " contoh)",
      );
      console.log("  Contoh: " + stripHtml(item.examples[0] ?? ""));
    }
  }

  if (warnings.length > 0) {
    console.log("\nPeringatan untuk ditinjau:");
    for (const issue of warnings) {
      console.log("- [" + issue.code + "] " + issue.location + ": " + issue.message);
    }
  }

  if (errors.length > 0) {
    console.log("\nError yang harus diperbaiki:");
    for (const issue of errors) {
      console.log("- [" + issue.code + "] " + issue.location + ": " + issue.message);
    }
  }

  const jsonArgIndex = process.argv.indexOf("--json");
  if (jsonArgIndex >= 0) {
    const destination = path.resolve(
      ROOT,
      process.argv[jsonArgIndex + 1] ?? "reports/sentence-practice-audit.json",
    );
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, JSON.stringify(report, null, 2) + "\n", "utf8");
    console.log("\nLaporan JSON: " + path.relative(ROOT, destination));
  }

  console.log("\nCatatan: audit memeriksa struktur, kontrak generator Bab 1 dan seluruh pola bab, kecocokan kamus kumulatif, serta kandidat benturan marker.");
  console.log("Kealamian terjemahan dan ketepatan semantik tetap memerlukan tinjauan bahasa pada kasus yang ditandai.");
  process.exitCode = errors.length > 0 ? 1 : 0;
}

main().catch((error) => {
  console.error("\nAudit gagal dijalankan:", error);
  process.exitCode = 1;
});
