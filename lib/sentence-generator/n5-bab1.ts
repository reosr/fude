import catalog from "@/data/sentence-generator/n5-bab1-vocabulary.json";
import vocabularyLexiconData from "@/data/sentence-generator/vocabulary-lexicon.json";
import grammarPatternLexiconData from "@/data/sentence-generator/grammar-pattern-lexicon.json";
import { toHiragana, toKana } from "wanakana";

interface VocabularyLexiconEntry {
  word: string;
  kana: string;
  meaning: string;
  level: string;
  bab: number;
}

const vocabularyLexicon = vocabularyLexiconData as {
  entries: VocabularyLexiconEntry[];
};

export function getSentenceGeneratorLexicon(): VocabularyLexiconEntry[] {
  return vocabularyLexicon.entries;
}

interface GrammarRecognitionPattern {
  level: string;
  bab: number;
  id: string;
  markers: string[];
  pattern: string;
  meaning: string;
  register: string;
  registerNote: string;
}

const grammarPatternLexicon = grammarPatternLexiconData as {
  patterns: GrammarRecognitionPattern[];
};

export function getSentenceGeneratorGrammarPatterns(): GrammarRecognitionPattern[] {
  return grammarPatternLexicon.patterns;
}

export interface SentenceGeneratorVocabEntry {
  kanji: string;
  kana: string;
  meaning?: string;
}

export type SentenceType = "statement" | "question" | "transformation";

export function inferSentenceType(value: string): Exclude<SentenceType, "transformation"> {
  const text = value
    .normalize("NFKC")
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]+>/g, "")
    .trim();

  if (/[?？]\s*[。.!！?？]*$/u.test(text)) return "question";

  const withoutEndingPunctuation = text.replace(/[。.!！?？\s]+$/u, "");
  return /か$/u.test(withoutEndingPunctuation) ? "question" : "statement";
}

/**
 * 「言いました／言います」 dapat terbaca sebagai 「いい」 jika pencocokan
 * grammar dilakukan dengan substring. Itu bentuk lampau/masu dari 言う,
 * bukan adjektiva いい.
 */
export function isIuVerbInflection(value: string): boolean {
  const raw = value.normalize("NFKC");
  const kana = toHiragana(toKana(raw));
  const rawForms = ["言いました", "言います", "言いませんでした", "言いません"];
  return rawForms.some((form) => raw.includes(form)) ||
    /いい(?:ました|ます|ませんでした|ません)/u.test(kana);
}

/**
 * Normalisasi jawaban untuk pencocokan kana/Romaji.
 * WanaKana mengubah Romaji menjadi kana sesuai ejaannya; kita tidak boleh
 * menyatukan dua mora hanya karena vokalnya kebetulan sama (よろ ≠ よー).
 *
 * Variasi yang ditangani secara kontekstual:
 * - "wo" dan "o" mandiri untuk partikel を jika target memang mengandung を;
 * - "wa" menjadi は hanya pada posisi target yang memang は;
 * - "zu" menjadi づ hanya pada posisi target yang memang づ (Hepburn);
 * - ejaan Romaji tanpa simbol untuk sokuon akhir seperti 「えっ」.
 */
export function normalizeKanaForExercise(value: string, expectedKana: string): string {
  const expected = toHiragana(toKana(expectedKana)).replace(/\s+/gu, "");
  let input = value.normalize("NFKC");
  const isRomanized = /[a-zāīūēō]/iu.test(input);

  if (isRomanized) {
    input = input
      .replace(/ā/giu, "aa")
      .replace(/ī/giu, "ii")
      .replace(/ū/giu, "uu")
      .replace(/ē/giu, "ei")
      .replace(/ō/giu, "ou");

    if (expected.includes("を")) {
      input = input.replace(/(^|[\s、,])o(?=$|[\s、,.!?])/giu, "$1wo");
    }
  }

  const kanaChars = Array.from(toHiragana(toKana(input)).replace(/\s+/gu, ""));
  const expectedChars = Array.from(expected);

  if (isRomanized) {
    const oVowelMora = new Set([
      "お", "ぉ", "こ", "そ", "と", "の", "ほ", "も", "よ", "ろ",
      "ご", "ぞ", "ど", "ぼ", "ぽ",
    ]);
    const yoonMora: Record<string, string> = {
      や: "ゃ",
      ゆ: "ゅ",
      よ: "ょ",
    };

    for (let index = 0; index < Math.min(kanaChars.length, expectedChars.length); index += 1) {
      if (expectedChars[index] === "は" && kanaChars[index] === "わ") {
        kanaChars[index] = "は";
      }
      if (expectedChars[index] === "づ" && kanaChars[index] === "ず") {
        kanaChars[index] = "づ";
      }

      // "kinyoubi" dan "nanyoubi" kadang dibaca WanaKana sebagai にょ.
      // Jika kunci menyatakan ん + よ/や/ゆ, kembalikan batas moranya.
      if (
        expectedChars[index] === "ん" &&
        expectedChars[index + 1] in yoonMora &&
        kanaChars[index] === "に" &&
        kanaChars[index + 1] === yoonMora[expectedChars[index + 1]]
      ) {
        kanaChars[index] = "ん";
        kanaChars[index + 1] = expectedChars[index + 1];
      }

      // Romaji "oo" menghasilkan おお, sementara katakana 長音符 (ー)
      // pada kunci dibaca sebagai う setelah toHiragana.
      if (
        expectedChars[index] === "う" &&
        kanaChars[index] === "お" &&
        index > 0 &&
        oVowelMora.has(expectedChars[index - 1])
      ) {
        kanaChars[index] = "う";
      }
    }

    const converted = kanaChars.join("");
    const canonical = expectedChars.join("");

    // 「えっ」は sering ditulis "e" dalam materi dasar; penutupan glotal
    // tidak memiliki representasi Romaji sederhana yang konsisten.
    if (canonical.endsWith("っ") && converted === canonical.slice(0, -1)) {
      return canonical
        .normalize("NFKC")
        .toLocaleLowerCase("ja-JP")
        .replace(/[\s、。！？?!,.・:;「」『』（）()]/gu, "");
    }
  }

  return kanaChars
    .join("")
    .normalize("NFKC")
    .toLocaleLowerCase("ja-JP")
    .replace(/[\s、。！？?!,.・:;「」『』（）()]/gu, "");
}

/**
 * Menyaring marker masa depan yang hanya muncul sebagai bagian dari
 * pola lebih panjang yang sudah dipelajari, misalnya 「ください」 di dalam
 * 「ないでください」.
 */
/**
 * Keterangan waktu di awal kalimat dapat berdiri tanpa partikel atau
 * ditopikalisasi dengan は. Variasi ini diterima tanpa melonggarkan
 * pemeriksaan partikel は pada bagian lain kalimat.
 */
const OPTIONAL_TIME_TOPIC_PREFIXES = [
  "明々後日", "明明後日", "しあさって",
  "明後日", "あさって",
  "一昨日", "おととい",
  "昨日", "さくじつ", "きのう",
  "明日", "あした", "あす",
  "今日", "こんにち", "きょう",
  "今朝", "けさ",
  "今晩", "こんばん",
  "今夜", "こんや",
  "昨夜", "さくや", "ゆうべ",
  "先々週", "せんせんしゅう",
  "再来週", "さらいしゅう",
  "先週", "せんしゅう",
  "今週", "こんしゅう",
  "来週", "らいしゅう",
  "今週末", "こんしゅうまつ",
  "再来月", "さらいげつ",
  "先月", "せんげつ",
  "今月", "こんげつ",
  "来月", "らいげつ",
  "一昨年", "おととし",
  "再来年", "さらいねん",
  "去年", "きょねん",
  "今年", "ことし",
  "来年", "らいねん",
  "週末", "しゅうまつ",
  "午前中", "ごぜんちゅう",
  "午前", "ごぜん",
  "午後", "ごご",
  "夕方", "ゆうがた",
  "月曜日", "月曜", "げつようび", "げつよう",
  "火曜日", "火曜", "かようび", "かよう",
  "水曜日", "水曜", "すいようび", "すいよう",
  "木曜日", "木曜", "もくようび", "もくよう",
  "金曜日", "金曜", "きんようび", "きんよう",
  "土曜日", "土曜", "どようび", "どよう",
  "日曜日", "日曜", "にちようび", "にちよう",
  "朝", "あさ",
  "昼", "ひる",
  "晩", "ばん",
  "夜", "よる",
].sort((left, right) => right.length - left.length);

function normalizeJapaneseAnswerForComparison(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/[\\u30A1-\\u30F6\\u30FD-\\u30FE]/gu, (character) =>
      String.fromCharCode(character.charCodeAt(0) - 0x60),
    )
    .toLocaleLowerCase("ja-JP")
    .replace(/[\\s、。！？?!,.・:;「」『』（）()]/gu, "");
}

/**
 * Dua bentuk dianggap setara jika berbeda hanya karena は ditambahkan
 * tepat setelah keterangan waktu yang dikenal di awal kalimat.
 */
export function areEquivalentJapaneseAnswers(
  left: string,
  right: string,
): boolean {
  const normalizedLeft = normalizeJapaneseAnswerForComparison(left);
  const normalizedRight = normalizeJapaneseAnswerForComparison(right);

  if (normalizedLeft === normalizedRight) return true;

  return OPTIONAL_TIME_TOPIC_PREFIXES.some((prefix) => {
    if (
      !normalizedLeft.startsWith(prefix) ||
      !normalizedRight.startsWith(prefix)
    ) {
      return false;
    }

    const leftRemainder = normalizedLeft.slice(prefix.length);
    const rightRemainder = normalizedRight.slice(prefix.length);

    return (
      leftRemainder === "は" + rightRemainder ||
      rightRemainder === "は" + leftRemainder
    );
  });
}

export function hasUncoveredGrammarMarkerOccurrence(
  text: string,
  marker: string,
  learnedMarkers: string[],
): boolean {
  if (!text || !marker) return false;

  let position = text.indexOf(marker);
  while (position >= 0) {
    const end = position + marker.length;
    const coveredByLearnedPattern = learnedMarkers.some((learned) => {
      if (learned.length <= marker.length || !learned.includes(marker)) return false;

      let learnedPosition = text.indexOf(learned);
      while (learnedPosition >= 0) {
        const learnedEnd = learnedPosition + learned.length;
        if (position >= learnedPosition && end <= learnedEnd) return true;
        learnedPosition = text.indexOf(learned, learnedPosition + 1);
      }

      return false;
    });

    if (!coveredByLearnedPattern) return true;
    position = text.indexOf(marker, position + 1);
  }

  return false;
}

export interface SentenceExercise {
  id: string;
  grammarIndex: number;
  prompt: string;
  answer: string;
  answerKana: string;
  answerHtml?: string;
  sentenceType: SentenceType;
  acceptedAnswers: string[];
  acceptedKanaAnswers: string[];
}

interface CatalogEntry {
  word: string;
  kana: string;
  meaning: string;
  categoryIds: string[];
  grammarRoles: string[];
  source: "vocabulary" | "lesson-example";
  introducedLevel: string;
  introducedBab: number;
  practiceEligible?: boolean;
  practiceNote?: string;
}

interface CatalogCategory {
  id: string;
  label: string;
  description: string;
}

const vocabularyCatalog = catalog as {
  categories: CatalogCategory[];
  entries: CatalogEntry[];
  affiliationRelations: Array<{
    subject: string;
    organization: string;
    role: string;
    prompt: string;
  }>;
  ageExercises: Array<{
    id: string;
    prompt: string;
    answer: string;
    answerKana: string;
    acceptedAnswers?: string[];
    acceptedKanaAnswers?: string[];
  }>;
};

function getAvailableCatalogEntries(
  vocabulary: SentenceGeneratorVocabEntry[],
): CatalogEntry[] {
  const availableWords = new Set(vocabulary.map((entry) => entry.kanji));

  return vocabularyCatalog.entries.filter((entry) => {
    const introducedEarlier =
      entry.introducedLevel === "N5" && entry.introducedBab <= 1;
    const appearsInCurrentVocabulary = availableWords.has(entry.word);
    return introducedEarlier || appearsInCurrentVocabulary;
  });
}

function getExerciseCatalogEntries(
  vocabulary: SentenceGeneratorVocabEntry[],
): CatalogEntry[] {
  return getAvailableCatalogEntries(vocabulary).filter(
    (entry) => entry.practiceEligible !== false,
  );
}

function getTermsByRole(
  role: string,
  vocabulary: SentenceGeneratorVocabEntry[],
): CatalogEntry[] {
  return getExerciseCatalogEntries(vocabulary)
    .filter((entry) => entry.grammarRoles.includes(role))
    .map((entry) => ({
      ...entry,
      meaning: entry.meaning.replace(/\s*;\s*/g, " / "),
    }));
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderTermWithReading(term: CatalogEntry): string {
  const surface = escapeHtmlText(term.word);
  const reading = escapeHtmlText(term.kana);
  return /[\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶ]/u.test(term.word)
    ? "<ruby>" + surface + "<rt>" + reading + "</rt></ruby>"
    : surface;
}

function makeExercise(
  grammarIndex: number,
  id: string,
  prompt: string,
  answer: string,
  answerKana: string,
  acceptedAnswers: string[] = [answer],
  acceptedKanaAnswers: string[] = [answerKana],
  answerHtml?: string,
  sentenceType: SentenceType = inferSentenceType(answerKana),
): SentenceExercise {
  return {
    id,
    grammarIndex,
    prompt,
    answer,
    answerKana,
    answerHtml,
    sentenceType,
    acceptedAnswers,
    acceptedKanaAnswers,
  };
}

/**
 * Mengelompokkan kosakata berdasarkan makna. Satu kata boleh muncul
 * di beberapa kategori, misalnya 大学 termasuk pendidikan, organisasi, dan tempat.
 */
export function getN5Bab1VocabularyGroups(
  vocabulary: SentenceGeneratorVocabEntry[],
) {
  const availableWords = new Set(vocabulary.map((entry) => entry.kanji));
  const entries = getAvailableCatalogEntries(vocabulary);

  return vocabularyCatalog.categories
    .map((category) => ({
      ...category,
      words: entries
        .filter((entry) => entry.categoryIds.includes(category.id))
        .map((entry) => ({
          word: entry.word,
          kana: entry.kana,
          meaning: entry.meaning,
          source: entry.source,
        })),
    }))
    .filter((category) => category.words.length > 0);
}

/** Kumpulan soal untuk uji coba N5 Bab 1. */
export function buildN5Bab1ExercisePool(
  grammarIndex: number,
  vocabulary: SentenceGeneratorVocabEntry[],
): SentenceExercise[] {
  const subjects = getTermsByRole("sentence-subject", vocabulary);
  // Pertanyaan identitas Bab 1 ditujukan kepada lawan bicara/orang lain,
  // bukan menanyakan identitas diri sendiri ("Apakah saya dokter?").
  const exerciseSubjects = grammarIndex === 2
    ? subjects.filter((subject) => subject.word !== "私")
    : subjects;
  const identities = getTermsByRole("identity-predicate", vocabulary);
  const exercises: SentenceExercise[] = [];

  if (grammarIndex === 0 || grammarIndex === 1 || grammarIndex === 2 || grammarIndex === 4) {
    for (const subject of exerciseSubjects) {
      for (const identity of identities) {
        const grammarSuffix = grammarIndex + 1;
        const isNegative = grammarIndex === 1;
        const isQuestion = grammarIndex === 2;
        const isAlso = grammarIndex === 4;
        const particle = isAlso ? "も" : "は";
        const predicateEnding = isNegative
          ? "じゃありません。"
          : isQuestion
            ? "ですか。"
            : "です。";
        const predicateKanaEnding = predicateEnding;
        const answer = subject.word + particle + identity.word + predicateEnding;
        const answerKana = subject.kana + particle + identity.kana + predicateKanaEnding;
        const subjectIndonesian =
          subject.word === "私" ? "saya" :
            subject.word === "あの人" ? "orang itu" :
              subject.meaning;
        const prompt = isQuestion
          ? "Apakah " + subjectIndonesian + " " + identity.meaning + "?"
          : isNegative
            ? subjectIndonesian + " bukan " + identity.meaning + "."
            : isAlso
              ? subjectIndonesian + " juga " + identity.meaning + "."
              : subjectIndonesian + " adalah " + identity.meaning + ".";

        const canOmitFirstPersonTopic =
          subject.word === "私" &&
          (grammarIndex === 0 || grammarIndex === 1);
        const acceptedAnswers = [
          answer,
          ...(isNegative
            ? [subject.word + "は" + identity.word + "ではありません。"]
            : []),
          ...(canOmitFirstPersonTopic
            ? [
              identity.word + (isNegative ? "じゃありません。" : isQuestion ? "ですか。" : "です。"),
              ...(isNegative ? [identity.word + "ではありません。"] : []),
            ]
            : []),
        ];
        const acceptedKanaAnswers = [
          answerKana,
          ...(isNegative
            ? [subject.kana + "は" + identity.kana + "ではありません。"]
            : []),
          ...(canOmitFirstPersonTopic
            ? [
              identity.kana + (isNegative ? "じゃありません。" : isQuestion ? "ですか。" : "です。"),
              ...(isNegative ? [identity.kana + "ではありません。"] : []),
            ]
            : []),
        ];
        const answerHtml =
          renderTermWithReading(subject) + particle +
          renderTermWithReading(identity) + predicateEnding;

        exercises.push(
          makeExercise(
            grammarIndex,
            "n5-b1-g" + grammarSuffix + "-" + subject.word + "-" + identity.word,
            prompt,
            answer,
            answerKana,
            acceptedAnswers,
            acceptedKanaAnswers,
            answerHtml,
          ),
        );
      }
    }
  }

  if (grammarIndex === 3) {
    const availableWords = new Set(getExerciseCatalogEntries(vocabulary).map((entry) => entry.word));

    for (const relation of vocabularyCatalog.affiliationRelations) {
      if (
        !availableWords.has(relation.organization) ||
        !availableWords.has(relation.role)
      ) {
        continue;
      }

      const subject = getExerciseCatalogEntries(vocabulary).find(
        (entry) => entry.word === relation.subject,
      );
      const organization = getExerciseCatalogEntries(vocabulary).find(
        (entry) => entry.word === relation.organization,
      );
      const role = getExerciseCatalogEntries(vocabulary).find(
        (entry) => entry.word === relation.role,
      );

      if (!subject || !organization || !role) continue;

      const answerHtml =
        renderTermWithReading(subject) + "は" +
        renderTermWithReading(organization) + "の" +
        renderTermWithReading(role) + "です。";
      exercises.push(
        makeExercise(
          grammarIndex,
          "n5-b1-g4-" + relation.subject + "-" + relation.organization + "-" + relation.role,
          relation.prompt,
          relation.subject + "は" + relation.organization + "の" + relation.role + "です。",
          subject.kana + "は" + organization.kana + "の" + role.kana + "です。",
          undefined,
          undefined,
          answerHtml,
        ),
      );
    }
  }

  if (grammarIndex === 5) {
    for (const item of vocabularyCatalog.ageExercises) {
      exercises.push(
        makeExercise(
          grammarIndex,
          item.id,
          item.prompt,
          item.answer,
          item.answerKana,
          [
            ...(item.acceptedAnswers ?? [item.answer]),
            // Kalimat tentang diri sendiri tetap alami tanpa 私 jika konteksnya jelas.
            ...(item.answer.startsWith("私は")
              ? [item.answer.replace(/^私は/u, "")]
              : []),
          ],
          [
            ...(item.acceptedKanaAnswers ?? [item.answerKana]),
            ...(item.answerKana.startsWith("わたしは")
              ? [item.answerKana.replace(/^わたしは/u, "")]
              : []),
          ],
        ),
      );
    }
  }

  return exercises;
}


export interface SentenceVocabularyTerm {
  word: string;
  kana: string;
  meaning: string;
}

/** Kosakata yang muncul di jawaban target untuk membantu diagnosis salah ketik. */
export function getN5Bab1VocabularyTermsForExercise(
  exercise: SentenceExercise,
): Array<SentenceVocabularyTerm & { grammarRoles: string[] }> {
  return vocabularyCatalog.entries
    .filter((entry) => exercise.answer.includes(entry.word) && entry.word.length > 1 && !entry.word.includes("～"))
    .map(({ word, kana, meaning, grammarRoles }) => ({ word, kana, meaning, grammarRoles }));
}

export function getN5Bab1VocabularyRoles(word: string): string[] {
  return vocabularyCatalog.entries.find((entry) => entry.word === word)?.grammarRoles ?? [];
}

/** Nama kategori tersedia untuk panel developer atau filter generator berikutnya. */
export function getN5Bab1VocabularyCategoryLabels() {
  return vocabularyCatalog.categories.map(({ id, label }) => ({ id, label }));
}
