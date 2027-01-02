import {
  NUMERIC_COUNTER_KANJI_PATTERN,
  NUMERIC_COUNTER_PATTERN,
  numberReading,
  numericCounterReading,
  numericCounterReadingBySuffix,
  parseKanjiNumber,
} from "./japanese-numerals";

export type TranslationHint = {
  level: number;
  kind: "pattern" | "vocabulary";
  text: string;
};

export type TranslationKeyVocab = {
  kanji: string;
  kana: string;
  meaning: string;
};

export type TranslationPracticeQuestion = {
  id: string;
  patternKey: string;
  prompt: string;
  answer: string;
  accepted: string[];
  hints: TranslationHint[];
  keyVocab: TranslationKeyVocab[];
};

export type TranslationPracticePattern = {
  key: string;
  label: string;
  grammarIndex: number;
  sourcePattern: string;
};

export type TranslationPracticeBank = {
  schemaVersion: number;
  level: string;
  bab: number;
  title: string;
  summary: {
    questionCount: number;
    byPattern: Record<string, number>;
  };
  patterns: TranslationPracticePattern[];
  questions: TranslationPracticeQuestion[];
};

export type TranslationPracticeBankSummary = {
  bab: number;
  level: string;
  title: string;
  questionCount: number;
};

export const TRANSLATION_HINT_DAILY_LIMIT = 10;

export type HintQuota = {
  limit: number;
  used: number;
  remaining: number;
};

/** Tanggal kuota hint mengikuti WIB agar resetnya sama untuk semua pengguna. */
export function todayJakartaDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export type GuestHintState = {
  date: string;
  entries: string[];
};

const GUEST_HINT_STORAGE_KEY = "fude-translation-hint-v1";

export function readGuestHintState(date: string): GuestHintState {
  if (typeof window === "undefined") return { date, entries: [] };
  try {
    const raw = window.localStorage.getItem(GUEST_HINT_STORAGE_KEY);
    if (!raw) return { date, entries: [] };
    const parsed = JSON.parse(raw) as { date?: unknown; entries?: unknown };
    if (parsed.date !== date || !Array.isArray(parsed.entries)) {
      return { date, entries: [] };
    }
    return {
      date,
      entries: parsed.entries.filter(
        (entry): entry is string => typeof entry === "string"
      ),
    };
  } catch {
    return { date, entries: [] };
  }
}

export function writeGuestHintState(state: GuestHintState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      GUEST_HINT_STORAGE_KEY,
      JSON.stringify(state)
    );
  } catch {
    // Penyimpanan browser tidak tersedia: kuota guest tetap jalan per sesi.
  }
}

export type TranslationPracticeAttempt = {
  questionId: string;
  correct: boolean;
};

export type TranslationPracticeSession = {
  order: number[];
  current: number;
  attempts: TranslationPracticeAttempt[];
  revealed: Record<string, number>;
  input: string;
  /** Waktu simpan terakhir (epoch ms), dipakai untuk memilih sesi terbaru. */
  updatedAt?: number;
};

const PRACTICE_SESSION_KEY_PREFIX = "fude-translation-session-v1:";

function practiceSessionKey(bab: number): string {
  return PRACTICE_SESSION_KEY_PREFIX + bab;
}

/**
 * Bentuk mentah sesi dari localStorage/server. Nilai belum dicocokkan dengan
 * bank soal; panggil validatePracticeSession untuk itu.
 */
export function parsePracticeSession(
  value: unknown
): TranslationPracticeSession | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const session = value as Record<string, unknown>;
  if (!Array.isArray(session.order) || !Array.isArray(session.attempts)) {
    return null;
  }
  if (!Number.isInteger(session.current)) return null;
  if (typeof session.input !== "string") return null;
  if (
    !session.revealed ||
    typeof session.revealed !== "object" ||
    Array.isArray(session.revealed)
  ) {
    return null;
  }
  const updatedAt = session.updatedAt;
  if (
    updatedAt !== undefined &&
    (typeof updatedAt !== "number" ||
      !Number.isFinite(updatedAt) ||
      updatedAt < 0)
  ) {
    return null;
  }
  return {
    order: session.order as number[],
    current: session.current as number,
    attempts: session.attempts as TranslationPracticeAttempt[],
    revealed: session.revealed as Record<string, number>,
    input: session.input,
    ...(typeof updatedAt === "number" ? { updatedAt } : {}),
  };
}

export function readPracticeSession(
  bab: number
): TranslationPracticeSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(practiceSessionKey(bab));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return parsePracticeSession(parsed);
  } catch {
    return null;
  }
}

export function writePracticeSession(
  bab: number,
  session: TranslationPracticeSession,
  updatedAt: number = Date.now()
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      practiceSessionKey(bab),
      JSON.stringify({ ...session, updatedAt })
    );
  } catch {
    // Penyimpanan browser tidak tersedia: progres tetap jalan di sesi ini.
  }
}

export function clearPracticeSession(bab: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(practiceSessionKey(bab));
  } catch {
    // Abaikan bila penyimpanan browser tidak bisa diakses.
  }
}

/** Cocokkan sesi tersimpan dengan bank terbaru; null bila tidak kompatibel. */
export function validatePracticeSession(
  session: TranslationPracticeSession,
  bank: Pick<TranslationPracticeBank, "questions">
): TranslationPracticeSession | null {
  const count = bank.questions.length;
  const { order, current, attempts, revealed, input } = session;

  if (order.length < 1 || order.length > count) return null;
  const used = new Set<number>();
  for (const index of order) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= count ||
      used.has(index)
    ) {
      return null;
    }
    used.add(index);
  }

  if (!Number.isInteger(current) || current < 0 || current > count) {
    return null;
  }

  if (
    attempts.length > count ||
    (attempts.length !== current && attempts.length !== current + 1)
  ) {
    return null;
  }
  const cleanAttempts: TranslationPracticeAttempt[] = [];
  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i] as Partial<TranslationPracticeAttempt> | null;
    if (
      !attempt ||
      typeof attempt.questionId !== "string" ||
      typeof attempt.correct !== "boolean"
    ) {
      return null;
    }
    const questionId = bank.questions[order[i]]?.id;
    if (attempt.questionId !== questionId) return null;
    cleanAttempts.push({
      questionId: attempt.questionId,
      correct: attempt.correct,
    });
  }

  const cleanRevealed: Record<string, number> = {};
  for (const [questionId, level] of Object.entries(revealed)) {
    if (!Number.isInteger(level) || level < 1) continue;
    const question = bank.questions.find((item) => item.id === questionId);
    if (!question) continue;
    const maxLevel = question.hints.reduce(
      (max, hint) => Math.max(max, hint.level),
      0
    );
    if (maxLevel === 0) continue;
    cleanRevealed[questionId] = Math.min(level, maxLevel);
  }

  const clean: TranslationPracticeSession = {
    order: [...order],
    current,
    attempts: cleanAttempts,
    revealed: cleanRevealed,
    input,
  };
  if (
    typeof session.updatedAt === "number" &&
    Number.isFinite(session.updatedAt) &&
    session.updatedAt >= 0
  ) {
    clean.updatedAt = Math.trunc(session.updatedAt);
  }
  return clean;
}

const STRIPPED_PUNCTUATION_RE = /[\s。、，．！？!?.,「」『』・…]/g;
const KATAKANA_RE = /[\u30a1-\u30f6]/g;

/**
 * Peta permukaan kanji (mis. 見ました) ke bacaan kana (みました). Dipakai
 * supaya jawaban ber-kanji dan ber-kana dinilai setara.
 */
export type KanjiReadingMap = ReadonlyMap<
  string,
  string | readonly string[]
>;

const MAX_KANJI_SURFACE_LENGTH = 16;
const MAX_READING_VARIANTS = 128;

function readingOptions(
  value: string | readonly string[] | undefined
): readonly string[] {
  if (!value) return [];
  return typeof value === "string" ? [value] : value;
}

/** Semua kemungkinan pembacaan kanji, termasuk homograf (方 = かた/ほう). */
function applyKanjiReadingsVariants(
  text: string,
  readings: KanjiReadingMap | undefined
): string[] {
  if (!readings || readings.size === 0) return [text];
  let variants = [""];
  let index = 0;
  while (index < text.length) {
    const maxLength = Math.min(MAX_KANJI_SURFACE_LENGTH, text.length - index);
    let matchedLength = 0;
    let options: readonly string[] = [];
    for (let length = maxLength; length >= 1; length--) {
      const surface = text.slice(index, index + length);
      const values = readingOptions(readings.get(surface));
      if (values.length > 0) {
        matchedLength = length;
        options = values;
        break;
      }
    }
    if (matchedLength > 0) {
      const next: string[] = [];
      const seen = new Set<string>();
      for (const base of variants) {
        for (const option of options) {
          const value = base + option;
          if (!seen.has(value)) {
            seen.add(value);
            next.push(value);
          }
        }
      }
      variants = next.slice(0, MAX_READING_VARIANTS);
      index += matchedLength;
    } else {
      const char = text[index];
      variants = variants.map((base) => base + char);
      index += 1;
    }
  }
  return variants;
}

/** Samakan angka kanji + satuan (十四人, 三足) dengan bacaan kana. */
function applyKanjiNumericCountersToReadings(text: string): string {
  const pattern = new RegExp(
    "([〇零一二三四五六七八九十百千万]+)(" +
      NUMERIC_COUNTER_KANJI_PATTERN +
      ")",
    "g"
  );
  return text.replace(
    pattern,
    (whole, numeral: string, counter: string) => {
      const value = parseKanjiNumber(numeral);
      if (value === null) return whole;
      return numericCounterReading(value, counter) ?? whole;
    }
  );
}

/** Samakan angka + satuan (4月30日, 3個, 3こ) dengan bacaan kana. */
function applyNumericCountersToReadings(text: string): string {
  const pattern = new RegExp(
    "([0-9]+)(" + NUMERIC_COUNTER_PATTERN + ")",
    "g"
  );
  const counted = text.replace(
    pattern,
    (whole, digits: string, suffix: string) => {
      const reading = numericCounterReadingBySuffix(Number(digits), suffix);
      return reading ?? whole;
    }
  );
  return counted.replace(
    /([0-9]+)(万|億|まん|おく)/g,
    (whole, digits: string, unit: string) => {
      const value = Number(digits);
      if (!Number.isFinite(value) || value === 0 || value > 9999) return whole;
      return (
        numberReading(value) +
        (unit === "万" || unit === "まん" ? "まん" : "おく")
      );
    }
  );
}

/**
 * Bentuk pembanding jawaban: abaikan spasi/tanda baca dan samakan katakana
 * dengan hiragana supaya variasi penulisan kana tetap diterima. Bila peta
 * bacaan diberikan, kanji juga dibaca sebagai kana (mis. 姉 = あね).
 */
function normalizeJapaneseBase(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .replace(STRIPPED_PUNCTUATION_RE, "")
    .replace(KATAKANA_RE, (character) =>
      String.fromCharCode(character.charCodeAt(0) - 0x60)
    );
}

/** Semua bentuk pembanding jawaban (homograf sampai 128 varian). */
export function normalizeJapaneseAnswerVariants(
  value: string,
  readings?: KanjiReadingMap
): string[] {
  const normalized = normalizeJapaneseBase(value);
  if (!normalized) return [];
  const numeric = applyNumericCountersToReadings(normalized);
  const results: string[] = [];
  const seen = new Set<string>();
  const pushAll = (text: string) => {
    for (const variant of applyKanjiReadingsVariants(text, readings)) {
      if (!seen.has(variant)) {
        seen.add(variant);
        results.push(variant);
      }
    }
  };
  pushAll(numeric);
  const kanjiNumeric = applyKanjiNumericCountersToReadings(numeric);
  if (kanjiNumeric !== numeric) pushAll(kanjiNumeric);
  return results;
}

export function normalizeJapaneseAnswer(
  value: string,
  readings?: KanjiReadingMap
): string {
  const normalized = normalizeJapaneseBase(value);
  if (!normalized) return "";
  return normalizeJapaneseAnswerVariants(value, readings)[0] ?? normalized;
}

export type TranslationGrade = {
  correct: boolean;
  matched: string | null;
  normalizedInput: string;
};

type GradeableQuestion = Pick<
  TranslationPracticeQuestion,
  "answer" | "accepted"
> & {
  keyVocab?: TranslationPracticeQuestion["keyVocab"];
};

const REORDER_MULTI_PARTICLES = [
  "までに",
  "くらい",
  "ぐらい",
  "ばかり",
  "から",
  "まで",
  "より",
  "など",
  "だけ",
  "しか",
];
const REORDER_SINGLE_PARTICLES = "はがをにでへとも";

function matchParticleAt(text: string, index: number): string {
  for (const particle of REORDER_MULTI_PARTICLES) {
    if (text.startsWith(particle, index)) return particle;
  }
  const char = text[index];
  return char && REORDER_SINGLE_PARTICLES.includes(char) ? char : "";
}

type TextRange = { start: number; end: number };

function findVocabRanges(
  text: string,
  vocabReadings: string[]
): TextRange[] {
  const ranges: TextRange[] = [];
  for (const reading of vocabReadings) {
    if (reading.length < 2) continue;
    let from = 0;
    for (;;) {
      const found = text.indexOf(reading, from);
      if (found < 0) break;
      ranges.push({ start: found, end: found + reading.length });
      from = found + 1;
    }
  }
  return ranges;
}

function splitPhraseChunks(
  text: string,
  vocabReadings: string[]
): string[] {
  // Partikel di dalam kata kosakata (mis. も pada もくようび, に pada
  // かくにん) tidak boleh dianggap batas frasa.
  const protectedRanges = findVocabRanges(text, vocabReadings);
  const particleAt = (position: number) => {
    if (
      protectedRanges.some(
        (range) => position >= range.start && position < range.end
      )
    ) {
      return "";
    }
    return matchParticleAt(text, position);
  };
  const protectedRangeEnd = (position: number) => {
    let end = -1;
    for (const range of protectedRanges) {
      if (
        position >= range.start &&
        position < range.end &&
        range.end > end
      ) {
        end = range.end;
      }
    }
    return end;
  };
  const endsWithParticle = (end: number) => {
    const last = text[end - 1] ?? "";
    if (REORDER_SINGLE_PARTICLES.includes(last)) return true;
    return REORDER_MULTI_PARTICLES.some(
      (particle) => text.slice(end - particle.length, end) === particle
    );
  };
  const chunks: string[] = [];
  let start = 0;
  let index = 0;
  while (index < text.length) {
    const protectedEnd = protectedRangeEnd(index);
    if (protectedEnd > index) {
      index = protectedEnd;
      if (endsWithParticle(index)) {
        chunks.push(text.slice(start, index));
        start = index;
      }
      continue;
    }
    const particle = particleAt(index);
    if (!particle) {
      index += 1;
      continue;
    }
    index += particle.length;
    for (;;) {
      const next = particleAt(index);
      if (!next) break;
      index += next.length;
    }
    chunks.push(text.slice(start, index));
    start = index;
  }
  if (start < text.length) chunks.push(text.slice(start));
  return chunks;
}

function stripTrailingParticles(chunk: string): string {
  let end = chunk.length;
  for (;;) {
    let removed = false;
    for (const particle of REORDER_MULTI_PARTICLES) {
      if (
        end >= particle.length &&
        chunk.slice(end - particle.length, end) === particle
      ) {
        end -= particle.length;
        removed = true;
        break;
      }
    }
    if (removed) continue;
    if (end > 0 && REORDER_SINGLE_PARTICLES.includes(chunk[end - 1])) {
      end -= 1;
      continue;
    }
    break;
  }
  return chunk.slice(0, end);
}

/**
 * Terima urutan frasa yang ditukar selama tata bahasanya setara: predikat
 * akhir harus sama dan tiap frasa depan harus frasa berpelesapan partikel
 * yang isinya ada di kosakata kunci soal. Klausa/ bentuk て dan frasa tanpa
 * partikel sengaja tidak ditukar supaya jawaban salah tidak ikut diterima.
 */
function isReorderEquivalent(
  expected: string,
  actual: string,
  question: GradeableQuestion,
  readings?: KanjiReadingMap
): boolean {
  const vocabReadings = (question.keyVocab ?? [])
    .map((vocab) => normalizeJapaneseAnswer(vocab.kana || vocab.kanji, readings))
    .filter((reading) => reading.length >= 2);
  if (vocabReadings.length === 0) return false;

  const expectedChunks = splitPhraseChunks(expected, vocabReadings);
  const actualChunks = splitPhraseChunks(actual, vocabReadings);
  if (
    expectedChunks.length < 2 ||
    expectedChunks.length !== actualChunks.length
  ) {
    return false;
  }
  const last = expectedChunks.length - 1;
  if (expectedChunks[last] !== actualChunks[last]) return false;

  const isMovablePrefix = (chunk: string) => {
    const stem = stripTrailingParticles(chunk);
    if (!stem || stem.length === chunk.length) return false;
    if (/[てで]$/.test(stem)) return false;
    return vocabReadings.some((reading) => chunk.includes(reading));
  };
  const expectedPrefix = expectedChunks.slice(0, last);
  const actualPrefix = actualChunks.slice(0, last);
  if (
    !expectedPrefix.every(isMovablePrefix) ||
    !actualPrefix.every(isMovablePrefix)
  ) {
    return false;
  }
  const expectedSorted = [...expectedPrefix].sort();
  const actualSorted = [...actualPrefix].sort();
  return expectedSorted.every(
    (chunk, index) => chunk === actualSorted[index]
  );
}

export function gradeTranslationAnswer(
  question: GradeableQuestion,
  input: string,
  readings?: KanjiReadingMap
): TranslationGrade {
  const inputVariants = normalizeJapaneseAnswerVariants(input, readings);
  const normalizedInput = inputVariants[0] ?? "";
  if (!normalizedInput) {
    return { correct: false, matched: null, normalizedInput };
  }
  const inputSet = new Set(inputVariants);
  for (const candidate of [question.answer, ...question.accepted]) {
    const expectedVariants = normalizeJapaneseAnswerVariants(
      candidate,
      readings
    );
    if (expectedVariants.some((variant) => inputSet.has(variant))) {
      return { correct: true, matched: candidate, normalizedInput };
    }
  }
  // Urutan frasa keterangan (waktu/tempat/objek) di depan predikat sering
  // bisa ditukar tanpa mengubah makna; masih harus lolos aturan ketat di atas.
  for (const candidate of [question.answer, ...question.accepted]) {
    const expectedVariants = normalizeJapaneseAnswerVariants(
      candidate,
      readings
    ).slice(0, 16);
    for (const normalizedExpected of expectedVariants) {
      if (
        normalizedExpected &&
        isReorderEquivalent(
          normalizedExpected,
          normalizedInput,
          question,
          readings
        )
      ) {
        return { correct: true, matched: candidate, normalizedInput };
      }
    }
  }
  return { correct: false, matched: null, normalizedInput };
}

export type ParticleIssue = {
  label: string;
  explanation: string;
};

export type AnswerIssue = ParticleIssue;

const PARTICLE_TOKENS = [
  "ぐらい",
  "くらい",
  "から",
  "まで",
  "より",
  "など",
  "だけ",
  "しか",
  "ほど",
  "は",
  "が",
  "を",
  "に",
  "で",
  "と",
  "へ",
  "も",
  "の",
  "や",
  "か",
  "ね",
  "よ",
];

const PARTICLE_USAGE: Record<string, string> = {
  は: "Partikel は menandai topik kalimat.",
  が: "Partikel が menandai subjek atau fokus kalimat.",
  を: "Partikel を menandai objek langsung dari kata kerja.",
  に: "Partikel に menandai tujuan, penerima, waktu, atau tempat keberadaan.",
  で: "Partikel で menandai tempat berlangsungnya kegiatan, alat, atau cara.",
  と: "Partikel と berarti 'dan' atau 'dengan'.",
  へ: "Partikel へ menandai arah atau tujuan pergerakan.",
  も: "Partikel も berarti 'juga'.",
  の: "Partikel の menghubungkan kata benda (kepemilikan atau keterangan).",
  や: "Partikel や berarti 'dan' (menyebut sebagian contoh).",
  か: "Partikel か menandai pertanyaan atau pilihan 'atau'.",
  ね: "Partikel ね meminta persetujuan lawan bicara.",
  よ: "Partikel よ memberi penegasan atau informasi baru.",
  から: "Partikel から menandai titik awal, waktu mulai, atau sebab.",
  まで: "Partikel まで menandai batas akhir ('sampai').",
  より: "Partikel より menandai pembanding ('daripada').",
  など: "Partikel など berarti 'dan lain-lain'.",
  だけ: "Partikel だけ berarti 'hanya'.",
  しか: "Partikel しか berarti 'hanya' dan dipakai dengan bentuk negatif.",
  ほど: "Partikel ほど menyatakan kadar atau perbandingan.",
  ぐらい: "Partikel ぐらい menyatakan perkiraan ('kira-kira').",
  くらい: "Partikel くらい menyatakan perkiraan ('kira-kira').",
};

const PARTICLE_PAIR_NOTES: Record<string, string> = {
  "は|が":
    "Partikel は menandai topik yang sudah diketahui, sedangkan が menandai subjek atau fokus.",
  "が|は":
    "Partikel が menandai subjek atau fokus, sedangkan は menandai topik yang sudah diketahui.",
  "に|で":
    "Partikel に menandai tujuan, penerima, waktu, atau tempat keberadaan (mis. います/あります), sedangkan で menandai tempat berlangsungnya kegiatan atau alat.",
  "で|に":
    "Partikel で menandai tempat berlangsungnya kegiatan atau alat, sedangkan に menandai tujuan, penerima, waktu, atau tempat keberadaan (mis. います/あります).",
  "に|を":
    "Partikel に menandai penerima atau tujuan, sedangkan を menandai objek langsung dari kata kerja.",
  "を|に":
    "Partikel を menandai objek langsung dari kata kerja, sedangkan に menandai penerima atau tujuan.",
  "に|へ":
    "Partikel に menandai tujuan atau penerima, sedangkan へ lebih menekankan arah pergerakan.",
  "へ|に":
    "Partikel へ menekankan arah pergerakan, sedangkan に menandai tujuan atau penerima.",
  "で|を":
    "Partikel で menandai tempat kegiatan atau alat, sedangkan を menandai objek langsung.",
  "を|で":
    "Partikel を menandai objek langsung, sedangkan で menandai tempat kegiatan atau alat.",
  "と|を": "Partikel と berarti 'dengan' atau 'dan', sedangkan を menandai objek langsung.",
  "を|と": "Partikel を menandai objek langsung, sedangkan と berarti 'dengan' atau 'dan'.",
  "から|に":
    "Partikel から menandai titik awal atau waktu mulai, sedangkan に menandai tujuan, penerima, atau waktu.",
  "に|から":
    "Partikel に menandai tujuan, penerima, atau waktu, sedangkan から menandai titik awal atau waktu mulai.",
  "まで|に":
    "Partikel まで menandai batas akhir ('sampai'), sedangkan に menandai tujuan, penerima, atau waktu.",
  "に|まで":
    "Partikel に menandai tujuan, penerima, atau waktu, sedangkan まで menandai batas akhir ('sampai').",
};

function particleTokensAt(text: string, position: number): string[] {
  return PARTICLE_TOKENS.filter((token) => text.startsWith(token, position));
}

type CharacterOp = {
  kind: "match" | "replace" | "missing" | "extra";
  expected?: string;
  actual?: string;
};

type DiffChunk = {
  expected: string;
  actual: string;
};

function alignCharacters(expected: string, actual: string): CharacterOp[] {
  const rows = expected.length;
  const cols = actual.length;
  const width = cols + 1;
  const dp: number[] = new Array((rows + 1) * width).fill(0);
  for (let i = 0; i <= rows; i++) dp[i * width] = i;
  for (let j = 0; j <= cols; j++) dp[j] = j;

  for (let i = 1; i <= rows; i++) {
    for (let j = 1; j <= cols; j++) {
      const same = expected[i - 1] === actual[j - 1];
      const replace = dp[(i - 1) * width + (j - 1)] + (same ? 0 : 1);
      const missing = dp[(i - 1) * width + j] + 1;
      const extra = dp[i * width + (j - 1)] + 1;
      dp[i * width + j] = Math.min(replace, missing, extra);
    }
  }

  const ops: CharacterOp[] = [];
  let i = rows;
  let j = cols;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const same = expected[i - 1] === actual[j - 1];
      const replace = dp[(i - 1) * width + (j - 1)] + (same ? 0 : 1);
      if (dp[i * width + j] === replace) {
        ops.push({
          kind: same ? "match" : "replace",
          expected: expected[i - 1],
          actual: actual[j - 1],
        });
        i--;
        j--;
        continue;
      }
    }
    if (i > 0 && dp[i * width + j] === dp[(i - 1) * width + j] + 1) {
      ops.push({ kind: "missing", expected: expected[i - 1] });
      i--;
      continue;
    }
    ops.push({ kind: "extra", actual: actual[j - 1] });
    j--;
  }
  ops.reverse();
  return ops;
}

function editCost(ops: CharacterOp[]): number {
  return ops.filter((op) => op.kind !== "match").length;
}

const KANA_ONLY_RE = /^[\u3040-\u30ffー]+$/;

function diffChunks(ops: CharacterOp[]): DiffChunk[] {
  type Run = { match: boolean; expected: string; actual: string };
  const runs: Run[] = [];
  for (const op of ops) {
    const isMatch = op.kind === "match";
    const lastRun = runs[runs.length - 1];
    if (isMatch) {
      if (lastRun && lastRun.match) {
        lastRun.expected += op.expected ?? "";
      } else {
        runs.push({ match: true, expected: op.expected ?? "", actual: "" });
      }
      continue;
    }
    if (lastRun && !lastRun.match) {
      lastRun.expected += op.expected ?? "";
      lastRun.actual += op.actual ?? "";
    } else {
      runs.push({
        match: false,
        expected: op.expected ?? "",
        actual: op.actual ?? "",
      });
    }
  }

  // Gabungkan potongan kana yang berdekatan supaya bentuk kata utuh terlihat
  // (mis. 「ませました」 vs 「みました」, bukan sekadar 「ませ」 vs 「み」).
  const chunks: DiffChunk[] = [];
  let current: DiffChunk | null = null;
  for (let index = 0; index < runs.length; index++) {
    const run = runs[index];
    if (!run.match) {
      if (!current) current = { expected: "", actual: "" };
      current.expected += run.expected;
      current.actual += run.actual;
      continue;
    }
    const next = runs[index + 1];
    const isKana = KANA_ONLY_RE.test(run.expected);
    if (
      current &&
      isKana &&
      run.expected.length <= 3 &&
      ((next && !next.match) ||
        (!next &&
          run.expected.length <= 3 &&
          KANA_ONLY_RE.test(current.expected) &&
          KANA_ONLY_RE.test(current.actual)))
    ) {
      current.expected += run.expected;
      current.actual += run.expected;
      continue;
    }
    if (current) {
      chunks.push(current);
      current = null;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function isParticleSequence(text: string): boolean {
  if (!text) return false;
  let position = 0;
  while (position < text.length) {
    const tokens = particleTokensAt(text, position);
    if (tokens.length === 0) return false;
    const longest = tokens.reduce((best, token) =>
      token.length > best.length ? token : best
    );
    position += longest.length;
  }
  return true;
}

const POLITE_ENDINGS: Array<[string, string]> = [
  ["ませんでした", "negatif lampau (sopan)"],
  ["ましょう", "ajakan (sopan)"],
  ["ません", "negatif sekarang (sopan)"],
  ["ました", "lampau (sopan)"],
  ["ます", "sekarang/fakta (sopan)"],
  ["でしょう", "kemungkinan atau dugaan (sopan)"],
  ["でした", "lampau (sopan)"],
  ["です", "sekarang (sopan)"],
];

function findPoliteEnding(text: string): [string, string] | null {
  for (const [ending, description] of POLITE_ENDINGS) {
    if (text.endsWith(ending)) return [ending, description];
  }
  return null;
}

function truncateText(value: string, max = 32): string {
  if (value.length <= max) return value;
  return value.slice(0, max) + "…";
}

function vocabHintFor(
  text: string,
  keyVocab: TranslationPracticeQuestion["keyVocab"],
  readings?: KanjiReadingMap
): string {
  const normalized = normalizeJapaneseAnswer(text, readings);
  if (!normalized) return "";
  const matches: string[] = [];
  for (const vocab of keyVocab) {
    const surfaces = [vocab.kanji, vocab.kana]
      .map((surface) => normalizeJapaneseAnswer(surface, readings))
      .filter(Boolean);
    if (!surfaces.some((surface) => normalized.includes(surface))) continue;
    const label =
      vocab.kanji && vocab.kana && vocab.kanji !== vocab.kana
        ? vocab.kanji + " (" + vocab.kana + ")"
        : vocab.kanji || vocab.kana;
    matches.push(label + " = " + vocab.meaning);
  }
  return matches.join("; ");
}

/**
 * Periksa kesalahan jawaban secara lokal: partikel, bagian kata/kalimat yang
 * berbeda atau kurang/berlebih, bentuk akhir kalimat, dan pola kalimat.
 */
export function diagnoseAnswerIssues(
  question: Pick<
    TranslationPracticeQuestion,
    "answer" | "accepted" | "hints" | "keyVocab"
  >,
  input: string,
  readings?: KanjiReadingMap
): AnswerIssue[] {
  const normalizedInput = normalizeJapaneseAnswer(input, readings);
  if (!normalizedInput) return [];

  let bestOps: CharacterOp[] | null = null;
  let bestCost = Number.POSITIVE_INFINITY;
  for (const candidate of [question.answer, ...question.accepted]) {
    const normalizedExpected = normalizeJapaneseAnswer(candidate, readings);
    if (!normalizedExpected) continue;
    if (normalizedExpected === normalizedInput) return [];
    const ops = alignCharacters(normalizedExpected, normalizedInput);
    const cost = editCost(ops);
    if (cost > 0 && cost < bestCost) {
      bestCost = cost;
      bestOps = ops;
    }
  }
  if (!bestOps) return [];

  const issues: AnswerIssue[] = [];
  const seen = new Set<string>();
  const push = (label: string, explanation: string) => {
    const clean = explanation.trim();
    const key = label + "|" + clean;
    if (!clean || seen.has(key)) return;
    seen.add(key);
    issues.push({ label, explanation: clean });
  };

  let nonParticleError = false;
  for (const chunk of diffChunks(bestOps)) {
    const expectedIsParticle = isParticleSequence(chunk.expected);
    const actualIsParticle = isParticleSequence(chunk.actual);

    if (expectedIsParticle || actualIsParticle) {
      if (expectedIsParticle && actualIsParticle) {
        push(
          "Partikel " + chunk.actual + " → " + chunk.expected,
          PARTICLE_PAIR_NOTES[chunk.expected + "|" + chunk.actual] ??
          (PARTICLE_USAGE[chunk.expected] ?? "") +
            " " +
            (PARTICLE_USAGE[chunk.actual] ?? "")
        );
        continue;
      }
      if (expectedIsParticle && !chunk.actual) {
        push(
          "Partikel " + chunk.expected + " kurang",
          PARTICLE_USAGE[chunk.expected] ?? ""
        );
        continue;
      }
      if (actualIsParticle && !chunk.expected) {
        push(
          "Partikel " + chunk.actual + " berlebih",
          (PARTICLE_USAGE[chunk.actual] ?? "") +
            " Partikel ini tidak diperlukan di posisi tersebut."
        );
        continue;
      }
    }

    nonParticleError = true;
    if (!chunk.actual) {
      const hint = vocabHintFor(chunk.expected, question.keyVocab, readings);
      push(
        "Ada bagian yang kurang",
        "Tambahkan 「" +
          truncateText(chunk.expected) +
          "」." +
          (hint ? " " + hint + "." : "")
      );
    } else if (!chunk.expected) {
      const hint = vocabHintFor(chunk.actual, question.keyVocab, readings);
      push(
        "Ada bagian berlebih",
        "Hapus 「" +
          truncateText(chunk.actual) +
          "」." +
          (hint ? " " + hint + "." : "")
      );
    } else {
      const hint =
        vocabHintFor(chunk.expected, question.keyVocab, readings) ||
        vocabHintFor(chunk.actual, question.keyVocab, readings);
      push(
        "Bagian yang berbeda",
        "Jawabanmu memakai 「" +
          truncateText(chunk.actual) +
          "」, seharusnya 「" +
          truncateText(chunk.expected) +
          "」." +
          (hint ? " " + hint + "." : "")
      );
    }
  }

  if (nonParticleError) {
    const normalizedExpected = normalizeJapaneseAnswer(
      question.answer,
      readings
    );
    const expectedEnding = findPoliteEnding(normalizedExpected);
    const actualEnding = findPoliteEnding(normalizedInput);
    if (
      expectedEnding &&
      actualEnding &&
      expectedEnding[0] !== actualEnding[0]
    ) {
      push(
        "Bentuk akhir kalimat",
        "Jawaban memakai 「～" +
          expectedEnding[0] +
          "」 (" +
          expectedEnding[1] +
          "), jawabanmu 「～" +
          actualEnding[0] +
          "」 (" +
          actualEnding[1] +
          ")."
      );
    }
    const patternHint = question.hints
      .filter((hint) => hint.kind === "pattern")
      .sort((a, b) => b.level - a.level)[0];
    if (patternHint) {
      push("Pola kalimat", patternHint.text);
    }
  }

  return issues;
}

/** Deteksi khusus kesalahan partikel dari diagnosis jawaban lengkap. */
export function diagnoseParticleErrors(
  question: Pick<
    TranslationPracticeQuestion,
    "answer" | "accepted" | "hints" | "keyVocab"
  >,
  input: string
): ParticleIssue[] {
  return diagnoseAnswerIssues(question, input).filter((issue) =>
    issue.label.startsWith("Partikel ")
  );
}

/** Alternatif sah selain jawaban utama, tanpa duplikat setelah normalisasi. */
export function alternateAnswers(
  question: Pick<TranslationPracticeQuestion, "answer" | "accepted">
): string[] {
  const seen = new Set([normalizeJapaneseAnswer(question.answer)]);
  const result: string[] = [];
  for (const candidate of question.accepted) {
    const key = normalizeJapaneseAnswer(candidate);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(candidate);
  }
  return result;
}