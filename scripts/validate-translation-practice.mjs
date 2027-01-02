import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");

const MIN_QUESTIONS = 30;
const VOCAB_MIN_QUESTIONS = 15;
const MAX_QUESTIONS = 60;
const MIN_PER_PATTERN = 5;
const VOCAB_MIN_PER_PATTERN = 2;
const MIN_KEY_VOCAB = 2;

// Ambang kemiripan (Dice coefficient bigram karakter). Cukup ketat untuk
// menolak soal yang hanya mengganti satu kata dari contoh/soal lain, tetapi
// tetap memberi ruang untuk kerangka pola yang sama. Pola izin memakai ambang
// lebih longgar karena kalimatnya berbagi kerangka sopan yang panjang
// (すみませんが、…させていただけませんか); isi soalnya tetap berbeda.
const MAX_ANSWER_EXAMPLE_DICE = 0.68;
const MAX_PERMISSION_ANSWER_EXAMPLE_DICE = 0.8;
const MAX_PROMPT_EXAMPLE_DICE = 0.8;
const MAX_BANK_ANSWER_DICE = 0.72;
const MAX_PERMISSION_BANK_ANSWER_DICE = 0.8;
const MAX_BANK_PROMPT_DICE = 0.9;

function stripRuby(value) {
  return value
    .replace(/<rt>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function normalizeJapanese(value) {
  return stripRuby(value)
    .normalize("NFKC")
    .replace(/[\s。、！？!?.,「」『』・…]/g, "");
}

function normalizePrompt(value) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function bigrams(value) {
  const chars = Array.from(value);
  const result = [];
  for (let i = 0; i < chars.length - 1; i++) {
    result.push(chars[i] + chars[i + 1]);
  }
  return result;
}

function diceCoefficient(a, b) {
  if (a === b) return a.length ? 1 : 0;
  if (!a.length || !b.length) return 0;
  const left = bigrams(a);
  const right = bigrams(b);
  if (!left.length || !right.length) return 0;
  const counts = new Map();
  for (const gram of left) counts.set(gram, (counts.get(gram) ?? 0) + 1);
  let common = 0;
  for (const gram of right) {
    const count = counts.get(gram);
    if (count) {
      common++;
      counts.set(gram, count - 1);
    }
  }
  return (2 * common) / (left.length + right.length);
}

function loadChapter(chapterNumber) {
  if (chapterNumber <= 50) {
    const start = Math.floor((chapterNumber - 1) / 10) * 10 + 1;
    const end = start + 9;
    const file = path.join(
      repoRoot,
      "data",
      `bab-chunk-${start}-to-${end}.json`
    );
    const entries = JSON.parse(readFileSync(file, "utf8"));
    return entries.find((entry) => Number(entry.bab) === chapterNumber);
  }
  const entries = JSON.parse(
    readFileSync(path.join(repoRoot, "data", "n3-bunpou.json"), "utf8")
  );
  return entries.find((entry) => Number(entry.bab) === chapterNumber - 50);
}

function collectExamples(chapter) {
  const examples = [];
  for (const grammar of chapter.grammar ?? []) {
    for (const example of grammar.examples ?? []) {
      if (!example?.kanji || !example?.id) continue;
      examples.push({
        ja: stripRuby(example.kanji),
        jaNormalized: normalizeJapanese(example.kanji),
        id: example.id,
        idNormalized: normalizePrompt(example.id),
      });
    }
  }
  const pushVocabExample = (kanji, translation) => {
    if (!kanji || !translation) return;
    examples.push({
      ja: stripRuby(kanji),
      jaNormalized: normalizeJapanese(kanji),
      id: translation,
      idNormalized: normalizePrompt(translation),
    });
  };
  for (const lesson of chapter.vocabLessons ?? []) {
    for (const example of lesson.examples ?? []) {
      pushVocabExample(example?.kanji, example?.translation);
    }
    for (const pattern of lesson.sentencePatterns ?? []) {
      pushVocabExample(pattern?.example, pattern?.translation);
    }
  }
  for (const pattern of chapter.sentencePatterns ?? []) {
    pushVocabExample(pattern?.example, pattern?.translation);
  }
  return examples;
}

const KANJI_RE = /[\u4e00-\u9fff]/;

function validateBank(filePath, stats) {
  const errors = [];
  const pushError = (message) => errors.push(message);
  const raw = readFileSync(filePath, "utf8");
  let bank;
  try {
    bank = JSON.parse(raw);
  } catch (error) {
    return { errors: ["JSON tidak valid: " + error.message], summary: null };
  }

  const relative = path.relative(repoRoot, filePath);
  if (bank.schemaVersion !== 1) pushError("schemaVersion harus 1");
  if (!Number.isInteger(bank.bab)) {
    pushError("bab harus berupa angka");
    return { errors, summary: null };
  }
  if (!bank.title || typeof bank.title !== "string") pushError("title wajib ada");
  if (!Array.isArray(bank.patterns) || bank.patterns.length === 0) {
    pushError("patterns wajib berisi minimal satu pola");
  }
  if (!Array.isArray(bank.questions)) {
    pushError("questions harus berupa array");
    return { errors, summary: null };
  }

  const chapter = loadChapter(bank.bab);
  if (!chapter) {
    pushError("Materi bab " + bank.bab + " tidak ditemukan");
  }
  if (chapter && bank.title !== chapter.title) {
    pushError(
      `title bank ("${bank.title}") berbeda dengan judul materi ("${chapter.title}")`
    );
  }
  if (chapter && bank.level !== chapter.level) {
    pushError(
      `level bank ("${bank.level}") berbeda dengan level materi ("${chapter.level}")`
    );
  }

  const vocabChapter =
    !(chapter?.grammar?.length) && Array.isArray(chapter?.vocabLessons);
  const minQuestions = vocabChapter ? VOCAB_MIN_QUESTIONS : MIN_QUESTIONS;
  const minPerPattern = vocabChapter ? VOCAB_MIN_PER_PATTERN : MIN_PER_PATTERN;
  const questionCount = bank.questions.length;
  if (questionCount < minQuestions || questionCount > MAX_QUESTIONS) {
    pushError(
      `jumlah soal ${questionCount} di luar rentang ${minQuestions}–${MAX_QUESTIONS}`
    );
  }

  const patterns = Array.isArray(bank.patterns) ? bank.patterns : [];
  const patternMap = new Map();
  for (const pattern of patterns) {
    if (!pattern?.key || !pattern?.label || !Number.isInteger(pattern?.grammarIndex)) {
      pushError("Definisi pola tidak lengkap: " + JSON.stringify(pattern));
      continue;
    }
    if (patternMap.has(pattern.key)) {
      pushError("Key pola duplikat: " + pattern.key);
    }
    patternMap.set(pattern.key, pattern);
    if (chapter) {
      const source = vocabChapter
        ? chapter.vocabLessons?.[pattern.grammarIndex]
        : chapter.grammar?.[pattern.grammarIndex];
      if (!source) {
        pushError(
          `Pola ${pattern.key} merujuk indeks ${pattern.grammarIndex} yang tidak ada`
        );
      } else if (
        pattern.sourcePattern !== (vocabChapter ? source.title : source.pattern)
      ) {
        pushError(
          `sourcePattern pola ${pattern.key} tidak sama dengan materi bab`
        );
      }
    }
  }

  if (bank.summary?.questionCount !== questionCount) {
    pushError("summary.questionCount tidak sesuai jumlah questions");
  }
  const actualByPattern = {};
  for (const question of bank.questions) {
    actualByPattern[question.patternKey] =
      (actualByPattern[question.patternKey] ?? 0) + 1;
  }
  for (const pattern of patterns) {
    const expected = bank.summary?.byPattern?.[pattern.key];
    const actual = actualByPattern[pattern.key] ?? 0;
    if (expected !== actual) {
      pushError(
        `summary.byPattern.${pattern.key} (${expected}) tidak sesuai (${actual})`
      );
    }
    if (actual < minPerPattern) {
      pushError(`Pola ${pattern.key} hanya punya ${actual} soal (min ${minPerPattern})`);
    }
  }
  for (const key of Object.keys(actualByPattern)) {
    if (!patternMap.has(key)) pushError("patternKey tidak terdaftar: " + key);
  }

  const examples = chapter ? collectExamples(chapter) : [];
  const seenIds = new Set();
  const seenPromptKeys = new Set();
  const seenAnswerKeys = new Set();
  const seenAcceptedKeys = new Set();
  const normalizedQuestions = [];
  let maxAnswerExample = { value: 0 };
  let maxPromptExample = { value: 0 };
  let maxBankAnswer = { value: 0, a: null, b: null };
  let maxBankPrompt = { value: 0, a: null, b: null };
  let totalAccepted = 0;

  bank.questions.forEach((question, index) => {
    const label = `[${relative} q${index + 1}${question?.id ? " " + question.id : ""}]`;
    if (!question || typeof question !== "object") {
      pushError(label + " bukan objek");
      return;
    }
    const expectedId = `b${bank.bab}-${String(index + 1).padStart(3, "0")}`;
    if (question.id !== expectedId) {
      pushError(label + ` id harus ${expectedId}`);
    }
    if (seenIds.has(question.id)) pushError(label + " id duplikat");
    seenIds.add(question.id);

    if (!patternMap.has(question.patternKey)) {
      pushError(label + " patternKey tidak terdaftar");
    }

    if (typeof question.prompt !== "string" || !question.prompt.trim()) {
      pushError(label + " prompt kosong");
    } else {
      if (!/[.?]$/.test(question.prompt)) {
        pushError(label + " prompt harus diakhiri . atau ?");
      }
      if (/[<>]/.test(question.prompt)) pushError(label + " prompt mengandung HTML");
    }

    if (typeof question.answer !== "string" || !question.answer.trim()) {
      pushError(label + " answer kosong");
    } else {
      if (!/。$/.test(question.answer)) pushError(label + " answer harus diakhiri 。");
      if (/[<>]/.test(question.answer)) pushError(label + " answer mengandung HTML");
      if (!/[\u3040-\u30ff\u4e00-\u9fff]/.test(question.answer)) {
        pushError(label + " answer tidak mengandung karakter Jepang");
      }
      if (question.answer !== question.answer.trim()) {
        pushError(label + " answer punya spasi di awal/akhir");
      }
      const patternKey = question.patternKey;
      if (patternKey === "causative") {
        if (!/(させま|せま)/.test(question.answer)) {
          pushError(label + " answer tidak memuat bentuk kausatif sopan");
        }
        if (/(いただけませんか|ください)/.test(question.answer)) {
          pushError(label + " answer kausatif tidak boleh memuat pola izin");
        }
      } else if (patternKey === "permission") {
        if (!/(いただけませんか|ください)。$/.test(question.answer)) {
          pushError(label + " answer izin harus memuat いただけませんか/ください");
        }
        if (!/(させて|せて)/.test(question.answer)) {
          pushError(label + " answer izin harus memuat V kausatif bentuk て");
        }
      } else if (patternKey === "passive") {
        if (!/(?:させられ|され)ました。$/.test(question.answer)) {
          pushError(
            label +
              " answer kausatif-pasif harus diakhiri させられました。/されました。"
          );
        }
      }
    }

    const answerNormalized =
      typeof question.answer === "string" ? normalizeJapanese(question.answer) : "";
    const promptNormalized =
      typeof question.prompt === "string" ? normalizePrompt(question.prompt) : "";

    if (answerNormalized) {
      if (seenAnswerKeys.has(answerNormalized)) {
        pushError(label + " answer duplikat dengan soal lain");
      }
      seenAnswerKeys.add(answerNormalized);
    }
    if (promptNormalized) {
      if (seenPromptKeys.has(promptNormalized)) {
        pushError(label + " prompt duplikat dengan soal lain");
      }
      seenPromptKeys.add(promptNormalized);
    }

    if (!Array.isArray(question.accepted) || question.accepted.length === 0) {
      pushError(label + " accepted harus berisi minimal satu alternatif");
    } else {
      totalAccepted += question.accepted.length;
      let hasKanaVariant = false;
      for (const accepted of question.accepted) {
        if (typeof accepted !== "string" || !accepted.trim()) {
          pushError(label + " accepted berisi string kosong");
          continue;
        }
        if (/[<>]/.test(accepted)) pushError(label + " accepted mengandung HTML");
        if (!/。$/.test(accepted)) pushError(label + " accepted harus diakhiri 。");
        const key = normalizeJapanese(accepted);
        if (!key) {
          pushError(label + " accepted kosong setelah normalisasi");
          continue;
        }
        if (key === answerNormalized) {
          pushError(label + " accepted menduplikasi answer utama");
        }
        if (seenAcceptedKeys.has(key)) {
          pushError(label + " accepted duplikat: " + accepted);
        }
        seenAcceptedKeys.add(key);
        if (!KANJI_RE.test(key)) hasKanaVariant = true;
      }
      if (!hasKanaVariant) {
        pushError(label + " accepted harus memuat minimal satu varian kana");
      }
    }

    if (!Array.isArray(question.hints) || question.hints.length !== 2) {
      pushError(label + " hints harus berisi tepat 2 tingkat");
    } else {
      question.hints.forEach((hint, hintIndex) => {
        if (
          !hint ||
          hint.level !== hintIndex + 1 ||
          hint.kind !== (hintIndex === 0 ? "vocabulary" : "pattern") ||
          typeof hint.text !== "string" ||
          !hint.text.trim()
        ) {
          pushError(label + ` hint tingkat ${hintIndex + 1} tidak valid`);
          return;
        }
        if (/[<>]/.test(hint.text)) pushError(label + " hint mengandung HTML");
        const hintNormalized = normalizeJapanese(hint.text);
        if (answerNormalized.length >= 5 && hintNormalized.includes(answerNormalized)) {
          pushError(label + ` hint tingkat ${hintIndex + 1} membocorkan jawaban penuh`);
        }
      });
    }

    if (!Array.isArray(question.keyVocab) || question.keyVocab.length < MIN_KEY_VOCAB) {
      pushError(label + ` keyVocab minimal ${MIN_KEY_VOCAB} entri`);
    } else {
      for (const vocab of question.keyVocab) {
        if (
          !vocab ||
          typeof vocab.kanji !== "string" ||
          !vocab.kanji.trim() ||
          typeof vocab.kana !== "string" ||
          !vocab.kana.trim() ||
          typeof vocab.meaning !== "string" ||
          !vocab.meaning.trim()
        ) {
          pushError(label + " entri keyVocab tidak lengkap");
          continue;
        }
        if (KANJI_RE.test(vocab.kana)) {
          pushError(label + ` keyVocab kana masih mengandung kanji: ${vocab.kana}`);
        }
      }
    }

    // Kemiripan dengan contoh materi.
    for (const example of examples) {
      if (answerNormalized && answerNormalized === example.jaNormalized) {
        pushError(label + " answer sama persis dengan contoh materi: " + example.ja);
      } else if (answerNormalized) {
        const score = diceCoefficient(answerNormalized, example.jaNormalized);
        if (score > maxAnswerExample.value) {
          maxAnswerExample = {
            value: score,
            question: question.id,
            example: example.ja,
          };
        }
        const threshold =
          question.patternKey === "permission"
            ? MAX_PERMISSION_ANSWER_EXAMPLE_DICE
            : MAX_ANSWER_EXAMPLE_DICE;
        if (score > threshold) {
          pushError(
            label +
              ` answer terlalu mirip contoh materi (Dice ${score.toFixed(2)}): ${example.ja}`
          );
        }
      }
      if (promptNormalized && promptNormalized === example.idNormalized) {
        pushError(label + " prompt sama persis dengan contoh materi: " + example.id);
      } else if (promptNormalized) {
        const score = diceCoefficient(promptNormalized, example.idNormalized);
        if (score > maxPromptExample.value) {
          maxPromptExample = {
            value: score,
            question: question.id,
            example: example.id,
          };
        }
        if (score > MAX_PROMPT_EXAMPLE_DICE) {
          pushError(
            label +
              ` prompt terlalu mirip contoh materi (Dice ${score.toFixed(2)}): ${example.id}`
          );
        }
      }
    }

    normalizedQuestions.push({
      id: question.id,
      patternKey: question.patternKey,
      promptNormalized,
      answerNormalized,
    });
  });

  // Kemiripan antar soal dalam bank yang sama.
  for (let i = 0; i < normalizedQuestions.length; i++) {
    for (let j = i + 1; j < normalizedQuestions.length; j++) {
      const a = normalizedQuestions[i];
      const b = normalizedQuestions[j];
      if (a.promptNormalized && b.promptNormalized) {
        const score = diceCoefficient(a.promptNormalized, b.promptNormalized);
        if (score > maxBankPrompt.value) {
          maxBankPrompt = { value: score, a: a.id, b: b.id };
        }
        if (a.promptNormalized === b.promptNormalized) {
          pushError(`Prompt duplikat: ${a.id} dan ${b.id}`);
        } else if (score > MAX_BANK_PROMPT_DICE) {
          pushError(
            `Prompt terlalu mirip (Dice ${score.toFixed(2)}): ${a.id} dan ${b.id}`
          );
        }
      }
      if (a.answerNormalized && b.answerNormalized) {
        const score = diceCoefficient(a.answerNormalized, b.answerNormalized);
        if (score > maxBankAnswer.value) {
          maxBankAnswer = { value: score, a: a.id, b: b.id };
        }
        const threshold =
          a.patternKey === "permission" || b.patternKey === "permission"
            ? MAX_PERMISSION_BANK_ANSWER_DICE
            : MAX_BANK_ANSWER_DICE;
        if (a.answerNormalized === b.answerNormalized) {
          pushError(`Answer duplikat: ${a.id} dan ${b.id}`);
        } else if (score > threshold) {
          pushError(
            `Answer terlalu mirip (Dice ${score.toFixed(2)}): ${a.id} dan ${b.id}`
          );
        }
      }
    }
  }

  const summary = {
    file: relative,
    bab: bank.bab,
    level: bank.level,
    title: bank.title,
    questionCount,
    byPattern: actualByPattern,
    averageAccepted:
      questionCount > 0 ? Number((totalAccepted / questionCount).toFixed(2)) : 0,
    maxAnswerExample,
    maxPromptExample,
    maxBankAnswer,
    maxBankPrompt,
  };

  if (stats.verbose) {
    console.log(`  answer vs contoh maks: ${maxAnswerExample.value.toFixed(2)} (${maxAnswerExample.question} vs "${maxAnswerExample.example}")`);
    console.log(`  prompt vs contoh maks: ${maxPromptExample.value.toFixed(2)} (${maxPromptExample.question} vs "${maxPromptExample.example}")`);
    console.log(`  answer antar soal maks: ${maxBankAnswer.value.toFixed(2)} (${maxBankAnswer.a} vs ${maxBankAnswer.b})`);
    console.log(`  prompt antar soal maks: ${maxBankPrompt.value.toFixed(2)} (${maxBankPrompt.a} vs ${maxBankPrompt.b})`);
  }

  return { errors, summary };
}

const args = process.argv.slice(2);
const verbose = args.includes("--verbose");
const inputArgs = args.filter((arg) => !arg.startsWith("--"));

let files;
if (inputArgs.length > 0) {
  files = inputArgs.map((file) => path.resolve(process.cwd(), file));
} else {
  const dir = path.join(repoRoot, "data", "translation-practice");
  if (!existsSync(dir)) {
    console.error("Folder data/translation-practice belum ada.");
    process.exit(1);
  }
  files = readdirSync(dir)
    .filter((name) => /^bab-\d+\.json$/.test(name))
    .sort()
    .map((name) => path.join(dir, name));
}

if (files.length === 0) {
  console.error("Tidak ada bank JSON untuk divalidasi.");
  process.exit(1);
}

const stats = { verbose };
let totalErrors = 0;
let totalQuestions = 0;

for (const file of files) {
  if (!existsSync(file)) {
    console.error("File tidak ditemukan: " + file);
    totalErrors++;
    continue;
  }
  const { errors, summary } = validateBank(file, stats);
  if (errors.length > 0) {
    console.error(`\nINVALID: ${path.relative(repoRoot, file)} (${errors.length} masalah)`);
    for (const error of errors.slice(0, 80)) console.error("  - " + error);
    if (errors.length > 80) console.error(`  ... dan ${errors.length - 80} masalah lain`);
    totalErrors += errors.length;
  } else if (summary) {
    totalQuestions += summary.questionCount;
    console.log(
      `VALID: ${summary.file} — bab ${summary.bab} (${summary.level}), ${summary.questionCount} soal, rata-rata ${summary.averageAccepted} alternatif`
    );
    console.log(
      "  per pola: " +
        Object.entries(summary.byPattern)
          .map(([key, count]) => `${key}=${count}`)
          .join(", ")
    );
  }
}

if (totalErrors > 0) {
  console.error(`\nGAGAL: ${totalErrors} masalah ditemukan.`);
  process.exit(1);
}
console.log(`\nSEMUA VALID: ${files.length} bank, ${totalQuestions} soal.`);
