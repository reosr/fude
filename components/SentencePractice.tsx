"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Check, Send } from "lucide-react";
import { toHiragana, toKana } from "wanakana";
import JapaneseReading from "@/components/JapaneseReading";
import FitLine from "@/components/FitLine";
import {
  buildN5Bab1ExercisePool,
  areEquivalentJapaneseAnswers,
  getN5Bab1VocabularyTermsForExercise,
  getSentenceGeneratorLexicon,
  getSentenceGeneratorGrammarPatterns,
  getN5Bab1VocabularyRoles,
  type SentenceGeneratorVocabEntry,
  type SentenceExercise,
  inferSentenceType,
  normalizeKanaForExercise,
  promptRequestsFirstPerson,
  hasUncoveredGrammarMarkerOccurrence,
  isIuVerbInflection,
} from "@/lib/sentence-generator/n5-bab1";
import { buildChapterExampleExercisePool } from "@/lib/sentence-generator/chapter-examples";

interface SentencePracticeProps {
  grammarIndex: number;
  level?: string;
  bab?: number;
  grammar: {
    pattern?: string;
    formula?: string;
    explanation?: string;
    meaning?: string;
    examples?: Array<{ kanji?: string; id?: string }>;
  };
  chapterGrammar?: Array<{
    examples?: Array<{ kanji?: string; id?: string }>;
  }>;
  vocabulary: SentenceGeneratorVocabEntry[];
}

interface VocabularyCorrection {
  kind: "typo" | "meaning-mismatch";
  typedFragment: string;
  word: string;
  kana: string;
  meaning: string;
  usedTerm?: {
    word: string;
    kana: string;
    meaning: string;
    level: string;
    bab: number;
  };
  explanation: string;
}

interface PatternLearningHint {
  id?: string;
  level: string;
  bab: number;
  pattern: string;
  meaning: string;
  register?: string;
  registerNote?: string;
}

interface Diagnosis {
  title: string;
  detail: string;
  vocabularyCorrection?: VocabularyCorrection;
  patternLearningHint?: PatternLearningHint;
}

interface AnswerFeedback {
  exercise: SentenceExercise;
  userAnswer: string;
  correct: boolean;
  diagnoses?: Diagnosis[];
  aiFeedback?: string;
  aiSuggested?: string;
}

const PATTERN_GUIDES: Record<number, { structure: string; explanation: string }> = {
  0: {
    structure: "N1 は N2 です。",
    explanation:
      "は menandai topik yang sedang dibicarakan, sedangkan N2 berisi identitas atau statusnya. です menutup kalimat nominal dengan bentuk sopan. Dalam pola ini, は bukan dibaca 'ha', melainkan 'wa'.",
  },
  1: {
    structure: "N1 は N2 じゃありません。／N1 は N2 ではありません。",
    explanation:
      "Untuk menyangkal identitas, gunakan じゃありません atau bentuk yang lebih formal ではありません. Keduanya sudah merupakan bentuk negatif sopan, jadi jangan menambahkan です lagi setelahnya.",
  },
  2: {
    structure: "N1 は N2 ですか。",
    explanation:
      "Pertanyaan ya/tidak dibentuk dengan menambahkan か di akhir kalimat. Urutan N1, は, N2, dan です tetap sama seperti kalimat pernyataan; tanda tanya tidak wajib.",
  },
  3: {
    structure: "N1 は N2 の N3 です。",
    explanation:
      "の menghubungkan dua kata benda. N2 menyatakan organisasi atau institusi, sedangkan N3 menyatakan kedudukan atau peran seseorang di sana. Urutannya adalah organisasi dahulu, kemudian peran.",
  },
  4: {
    structure: "N1 も N2 です。",
    explanation:
      "も berarti 'juga' dan menggantikan は ketika informasi yang sama berlaku untuk topik lain. Jangan menulis はも sekaligus pada posisi topik yang sama.",
  },
  5: {
    structure: "Orang は angka + 歳です。／Orang は 何歳ですか。",
    explanation:
      "歳 adalah penghitung umur dan dibaca さい. Beberapa angka memiliki bacaan khusus, misalnya 十歳 dibaca じゅっさい dan 二十歳 lazim dibaca はたち. Untuk bertanya umur, gunakan 何歳ですか atau bentuk lebih sopan おいくつですか.",
  },
};

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

function normalizeAnswer(value: string): string {
  return value
    .normalize("NFKC")
    // Hiragana dan katakana adalah variasi penulisan dari bunyi yang sama.
    // Ubah katakana standar menjadi hiragana untuk perbandingan, tanpa
    // mengubah kanji atau menganggap bacaan kanji yang berbeda sebagai sama.
    .replace(/[\u30A1-\u30F6\u30FD-\u30FE]/gu, (character) =>
      String.fromCharCode(character.charCodeAt(0) - 0x60),
    )
    .toLocaleLowerCase("ja-JP")
    .replace(/[\s、。！？?!,.・:;「」『』（）()]/gu, "");
}

/**
 * Dalam Romaji, partikel は ditulis "wa". WanaKana mengubah "wa" menjadi わ,
 * jadi ubah kembali menjadi は hanya pada posisi partikel topik yang diharapkan.
 */
function normalizeKanaSubmission(value: string, exercise: SentenceExercise): string {
  let converted = normalizeKanaForExercise(value, exercise.answerKana);
  const expectedKana = normalizeKanaForExercise(exercise.answerKana, exercise.answerKana);
  const topicParticleIndex = expectedKana.indexOf("は");

  if (topicParticleIndex > 0) {
    const expectedSubject = expectedKana.slice(0, topicParticleIndex);
    const romanizedTopicParticle = expectedSubject + "わ";

    if (converted.startsWith(romanizedTopicParticle)) {
      converted = expectedSubject + "は" + converted.slice(romanizedTopicParticle.length);
    }
  }

  return converted;
}


function getSentenceTypeDiagnosis(
  value: string,
  exercise: SentenceExercise,
): Diagnosis | undefined {
  if (exercise.sentenceType === "transformation") return undefined;

  const convertedKana = normalizeKanaSubmission(value, exercise);
  const submittedType =
    inferSentenceType(value) === "question" ||
    inferSentenceType(convertedKana) === "question"
      ? "question"
      : "statement";

  if (submittedType === exercise.sentenceType) return undefined;

  if (exercise.sentenceType === "question") {
    return {
      title: "Soal meminta pertanyaan, tetapi jawabanmu berupa pernyataan",
      detail:
        "Jenis kalimat pada soal adalah PERTANYAAN, sedangkan jawabanmu terbaca sebagai PERNYATAAN. Tambahkan penanda tanya yang sesuai, biasanya 「か」 di akhir kalimat (misalnya 「です」 menjadi 「ですか」). Tanda tanya 「？」 juga menandai pertanyaan jika pola kalimatnya memang menggunakannya.",
    };
  }

  return {
    title: "Soal meminta pernyataan, tetapi jawabanmu berupa pertanyaan",
    detail:
      "Jenis kalimat pada soal adalah PERNYATAAN, sedangkan jawabanmu terbaca sebagai PERTANYAAN. Akhiran 「か」 atau tanda tanya mengubah fungsi kalimat menjadi pertanyaan. Hapus penanda tanya tersebut dan gunakan akhiran pernyataan yang diminta, misalnya 「です」, bukan 「ですか」.",
  };
}

function checkAnswer(value: string, exercise: SentenceExercise): boolean {
  if (getSentenceTypeDiagnosis(value, exercise)) return false;

  // 私は boleh ditambahkan/dihilangkan hanya jika terjemahan soal memang
  // menyebut subjek orang pertama ("saya" atau "aku").
  const comparisonOptions = {
    allowOptionalFirstPersonTopic: promptRequestsFirstPerson(exercise.prompt),
  };

  const exactJapaneseMatch = exercise.acceptedAnswers.some(
    (answer) => areEquivalentJapaneseAnswers(answer, value, comparisonOptions),
  );

  const convertedKana = normalizeKanaSubmission(value, exercise);
  const kanaMatch = exercise.acceptedKanaAnswers.some(
    (answer) =>
      areEquivalentJapaneseAnswers(answer, value, comparisonOptions) ||
      areEquivalentJapaneseAnswers(
        normalizeKanaForExercise(answer, exercise.answerKana),
        convertedKana,
        comparisonOptions,
      ),
  );

  return exactJapaneseMatch || kanaMatch;
}

function levenshteinDistance(left: string, right: string): number {
  const a = Array.from(left);
  const b = Array.from(right);
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let row = 1; row <= a.length; row += 1) {
    let diagonal = previous[0];
    previous[0] = row;

    for (let column = 1; column <= b.length; column += 1) {
      const oldValue = previous[column];
      const substitutionCost = a[row - 1] === b[column - 1] ? 0 : 1;
      previous[column] = Math.min(
        previous[column] + 1,
        previous[column - 1] + 1,
        diagonal + substitutionCost,
      );
      diagonal = oldValue;
    }
  }

  return previous[b.length];
}

function findLikelyVocabularyTypo(
  submittedKana: string,
  targetTerms: ReturnType<typeof getN5Bab1VocabularyTermsForExercise>,
): VocabularyCorrection | undefined {
  const input = Array.from(normalizeAnswer(submittedKana));
  let best:
    | {
      term: (typeof targetTerms)[number];
      fragment: string;
      distance: number;
      lengthDifference: number;
    }
    | undefined;

  for (const term of targetTerms) {
    const target = Array.from(normalizeAnswer(toHiragana(term.kana)));
    if (target.length < 3) continue;

    // Jika bacaan kata sudah muncul persis, jangan menandainya sebagai salah ketik.
    const containsExactReading = input.some((_, start) =>
      input.slice(start, start + target.length).join("") === target.join(""),
    );
    if (containsExactReading) continue;

    const minimumLength = Math.max(2, target.length - 1);
    const maximumLength = Math.min(input.length, target.length + 1);

    for (let length = minimumLength; length <= maximumLength; length += 1) {
      for (let start = 0; start + length <= input.length; start += 1) {
        const fragment = input.slice(start, start + length).join("");
        const distance = levenshteinDistance(fragment, target.join(""));
        const threshold = target.length >= 8 ? 2 : 1;

        const lengthDifference = Math.abs(length - target.length);
        if (
          distance > 0 &&
          distance <= threshold &&
          (
            !best ||
            distance < best.distance ||
            (distance === best.distance && lengthDifference < best.lengthDifference)
          )
        ) {
          best = { term, fragment, distance, lengthDifference };
        }
      }
    }
  }

  if (!best) return undefined;

  const explanation = best.term.word === "銀行員"
    ? "銀行員 berarti pegawai bank. Kata ini tersusun dari 銀行（ぎんこう）, yang berarti bank, dan 員（いん）, yang menunjukkan anggota atau pegawai. Perhatikan bunyi awal ぎ (gi), bukan ひ (hi)."
    : "Kata ini muncul dalam jawaban target untuk arti yang diminta. Cocokkan kembali tulisan dan bacaannya agar kosakata yang dipakai sesuai.";

  return {
    kind: "typo",
    typedFragment: best.fragment,
    word: best.term.word,
    kana: best.term.kana,
    meaning: best.term.meaning,
    explanation,
  };
}

interface KnownVocabularyEntry {
  word: string;
  kana: string;
  meaning: string;
  level: string;
  bab: number;
}

function findKnownWrongVocabulary(
  value: string,
  targetTerms: ReturnType<typeof getN5Bab1VocabularyTermsForExercise>,
  lexicon: KnownVocabularyEntry[],
): VocabularyCorrection[] {
  const rawText = value.normalize("NFKC");
  const rawKana = toHiragana(toKana(value));
  const normalizedKana = normalizeAnswer(rawKana);
  const tokens = rawKana
    .split(/[\s、。！？?!,.・:;「」『』（）()]+/u)
    .map(normalizeAnswer)
    .filter(Boolean);
  const targetWords = new Set(targetTerms.map((term) => term.word));

  const startsAtBoundary = (text: string, position: number) => {
    const previous = position > 0 ? Array.from(text.slice(0, position)).at(-1) ?? "" : "";
    return !previous || /[はがをにへのもとので、。！？?!]/u.test(previous);
  };
  const endsAtBoundary = (text: string, position: number) => {
    const after = text.slice(position);
    return /^(?:です|でした|だ|である|じゃ|では|は|が|を|に|へ|の|も|と|から|まで|より|、|。|$)/u.test(after);
  };

  const submittedTopicIndex = normalizedKana.indexOf("は");

  const expectedTermFor = (usedTerm: KnownVocabularyEntry, position: number) => {
    const usedRoles = getN5Bab1VocabularyRoles(usedTerm.word);
    const preferredRoles = [
      "sentence-subject",
      "identity-predicate",
      "affiliation-role",
      "topic",
    ];

    for (const role of preferredRoles) {
      if (!usedRoles.includes(role)) continue;
      const target = targetTerms.find((term) =>
        term.word !== usedTerm.word && term.grammarRoles.includes(role),
      );
      if (target) return target;
    }

    // Untuk kosakata dari bab lain yang belum memiliki role khusus di katalog
    // Bab 1, posisi kata membantu menentukan bagian kalimat yang sedang diisi.
    const fallbackRoles = submittedTopicIndex >= 0 && position < submittedTopicIndex
      ? ["sentence-subject", "topic"]
      : ["identity-predicate", "affiliation-role"];
    return targetTerms.find((term) =>
      fallbackRoles.some((role) => term.grammarRoles.includes(role)),
    );
  };

  const candidates = lexicon
    .filter((term) => term.word.length > 1 && !targetWords.has(term.word))
    .map((term) => {
      const termKana = normalizeAnswer(toHiragana(term.kana));
      if (!termKana) return undefined;

      let position = Number.MAX_SAFE_INTEGER;

      const tokenIndex = tokens.indexOf(termKana);
      if (tokenIndex >= 0) {
        const precedingTokens = tokens.slice(0, tokenIndex);
        position = precedingTokens.reduce((total, token) => total + token.length, 0);
      }

      let kanaPosition = normalizedKana.indexOf(termKana);
      while (kanaPosition >= 0) {
        const end = kanaPosition + termKana.length;
        if (startsAtBoundary(normalizedKana, kanaPosition) &&
            endsAtBoundary(normalizedKana, end)) {
          position = Math.min(position, kanaPosition);
          break;
        }
        kanaPosition = normalizedKana.indexOf(termKana, kanaPosition + 1);
      }

      let surfacePosition = rawText.indexOf(term.word);
      while (surfacePosition >= 0) {
        const end = surfacePosition + term.word.length;
        if (startsAtBoundary(rawText, surfacePosition) &&
            endsAtBoundary(rawText, end)) {
          position = Math.min(position, surfacePosition);
          break;
        }
        surfacePosition = rawText.indexOf(term.word, surfacePosition + 1);
      }

      if (position === Number.MAX_SAFE_INTEGER) return undefined;
      return { term, position };
    })
    .filter((item): item is { term: KnownVocabularyEntry; position: number } => Boolean(item))
    .sort((a, b) => a.position - b.position);

  const corrections: VocabularyCorrection[] = [];
  const seenUsedWords = new Set<string>();

  for (const candidate of candidates) {
    const usedTerm = candidate.term;
    if (seenUsedWords.has(usedTerm.word)) continue;

    const expectedTerm = expectedTermFor(usedTerm, candidate.position);
    if (!expectedTerm) continue;

    seenUsedWords.add(usedTerm.word);

    const termKana = normalizeAnswer(toHiragana(usedTerm.kana));
    const typedAsKana = tokens.find((token) => token === termKana) ?? usedTerm.kana;
    const cleanMeaning = (meaning: string) => meaning.replace(/\s*;\s*/g, " / ");
    const role = expectedTerm.grammarRoles.includes("sentence-subject")
      ? "topik kalimat"
      : "identitas atau pekerjaan";

    corrections.push({
      kind: "meaning-mismatch",
      typedFragment: typedAsKana,
      word: expectedTerm.word,
      kana: expectedTerm.kana,
      meaning: cleanMeaning(expectedTerm.meaning),
      usedTerm: {
        word: usedTerm.word,
        kana: usedTerm.kana,
        meaning: cleanMeaning(usedTerm.meaning),
        level: usedTerm.level,
        bab: usedTerm.bab,
      },
      explanation:
        usedTerm.word + "（" + usedTerm.kana + "） berarti \"" +
        cleanMeaning(usedTerm.meaning) + "\". Pada kalimat ini, bagian tersebut berfungsi sebagai " +
        role + ", tetapi soal meminta \"" + cleanMeaning(expectedTerm.meaning) +
        "\". Gunakan " + expectedTerm.word + "（" + expectedTerm.kana +
        "） agar maknanya sesuai.",
    });
  }

  return corrections;
}

const LEVEL_ORDER: Record<string, number> = {
  N5: 5,
  N4: 4,
  N3: 3,
  N2: 2,
  N1: 1,
};

function isAheadInCurriculum(
  targetLevel: string,
  targetBab: number,
  currentLevel: string,
  currentBab: number,
): boolean {
  const targetRank = LEVEL_ORDER[targetLevel];
  const currentRank = LEVEL_ORDER[currentLevel];

  if (!targetRank || !currentRank) return false;
  return targetRank < currentRank ||
    (targetRank === currentRank && targetBab > currentBab);
}

function curriculumDistance(
  targetLevel: string,
  targetBab: number,
  currentLevel: string,
  currentBab: number,
): number {
  const targetRank = LEVEL_ORDER[targetLevel];
  const currentRank = LEVEL_ORDER[currentLevel];
  if (!targetRank || !currentRank) return Number.MAX_SAFE_INTEGER;
  if (targetRank === currentRank) return targetBab - currentBab;
  return (currentRank - targetRank) * 100 + targetBab;
}

function hasGrammarMarker(value: string, kanaValue: string, marker: string): boolean {
  const markerRaw = normalizeAnswer(marker);
  const markerKana = normalizeAnswer(toHiragana(toKana(marker)));
  if (markerRaw.length < 2) return false;

  const hasRaw = value.includes(markerRaw);
  const hasKana = kanaValue.includes(markerKana);
  if (!hasRaw && !hasKana) return false;

  // あの人 sudah menjadi kosakata orang pada N5 Bab 1, bukan pola demonstrativa Bab 2.
  if (marker === "あの") {
    return !value.includes("あの人") && !kanaValue.includes("あのひと");
  }

  // 「言いました／言います」 berasal dari kata kerja 言う, bukan adjektiva いい.
  if (marker === "いい" && isIuVerbInflection(value + " " + kanaValue)) {
    return false;
  }

  // 「なくて」 sebagai alasan tidak sama dengan 「なくても」 (meskipun tidak ...).
  if (marker === "なくて" && (value.includes("なくても") || kanaValue.includes("なくても"))) {
    return false;
  }

  // Pola N4 Bab 31 adalah 「まだ Vていません」. Bentuk 「Vていません」
  // tanpa まだ sudah digunakan lebih awal untuk keadaan/kebiasaan negatif.
  if (marker === "ていません" && !value.includes("まだ") && !kanaValue.includes("まだ")) {
    return false;
  }

  // 「食べてみたいです」 adalah "ingin mencoba makan", bukan pola みたいです (seperti/tampaknya).
  if (marker === "みたいです" && (value.includes("てみたいです") || kanaValue.includes("てみたいです"))) {
    return false;
  }

  // 「はい、そうです」 adalah ungkapan "ya, benar", bukan grammar hearsay/appearance.
  if (marker === "そうです" && (
    value === "そうです" ||
    kanaValue === "そうです" ||
    value === "はいそうです" ||
    kanaValue === "はいそうです"
  )) {
    return false;
  }

  // 「何もしませんでした」 artinya tidak melakukan apa pun; bukan もし + pengandaian.
  if (marker === "もし" && (
    value.includes("何もし") ||
    kanaValue.includes("なにもし") ||
    value.includes("おもしろ") ||
    kanaValue.includes("おもしろ")
  )) {
    return false;
  }

  // 前に + あります／います pada pola lokasi (駅の前にあります) bukan "sebelum".
  if (marker === "前に" && (
    (value.includes("の前に") || kanaValue.includes("のまえに")) &&
    (value.endsWith("あります") || value.endsWith("います") ||
      kanaValue.endsWith("あります") || kanaValue.endsWith("います"))
  )) {
    return false;
  }

  // XとYの間に pada konteks lokasi berarti "di antara X dan Y", bukan rentang waktu N3.
  if (marker === "の間に" && (
    /と.+の間に/u.test(value) ||
    /と.+のあいだに/u.test(kanaValue)
  )) {
    return false;
  }

  // Bentuk lampau い-adjektiva seperti 忙しかった berakhir dengan しかった;
  // itu bukan partikel しか yang berarti "hanya".
  if (marker === "しか" && (
    value.includes("欲しかった") ||
    kanaValue.includes("ほしかった") ||
    value.includes("しかった") ||
    kanaValue.includes("しかった")
  )) {
    return false;
  }

  // 「出かける」 adalah kosakata "pergi keluar", bukan pola ます-stem + かける.
  if (marker === "かける" && (
    value.includes("出かける") ||
    kanaValue.includes("でかける")
  )) {
    return false;
  }

  // 「落としてしまう」 adalah てしまう dari 落とす; 「忘れようとしても」 memakai ようとする.
  if (marker === "として" && (
    value.includes("としてしま") ||
    kanaValue.includes("としてしま") ||
    value.includes("ようとして") ||
    kanaValue.includes("ようとして")
  )) {
    return false;
  }

  // 「何と言いましたか」 menanyakan apa yang dikatakan, bukan cara membaca tulisan.
  if (marker === "何と読みます" && (value.includes("何と言いました") || kanaValue.includes("なんといいました"))) {
    return false;
  }

  // 「住みたいです」 adalah keinginan tinggal (N5 たい), bukan "seperti/tampaknya".
  if (marker === "みたいです" && (value.includes("住みたいです") || kanaValue.includes("すみたいです"))) {
    return false;
  }

  // 「くれました／くれます」 adalah verba くれる (N5 Bab 24),
  // bukan bentuk sonkeigo 「れる／られる」 pada Bab 49.
  if (
    ["れます", "れました", "られます", "られました"].includes(marker) &&
    (value.includes("くれます") || value.includes("くれました") ||
      kanaValue.includes("くれます") || kanaValue.includes("くれました"))
  ) {
    return false;
  }

  // Bentuk れる／られる juga dipakai untuk potensial dan pasif di bab lebih awal.
  // Untuk mendeteksi sonkeigo Bab 49, subjeknya harus orang yang dihormati.
  if (["られます", "られました", "れます", "れました"].includes(marker)) {
    const honorificSubject =
      /^(?:先生|社長|部長|お客様|課長|教授|校長)(?:は|が)/u.test(value) ||
      /^(?:せんせい|しゃちょう|ぶちょう|おきゃくさま|かちょう|きょうじゅ|こうちょう)(?:は|が)/u.test(kanaValue);
    if (!honorificSubject) return false;
  }

  // 「子どもらしい考え方」 memakai らしい sebagai akhiran "seperti anak-anak",
  // bukan らしい yang menyatakan dugaan/kabar (N3 Bab 1).
  if (marker === "らしい" && (
    value.includes("子どもらしい") ||
    kanaValue.includes("こどもらしい")
  )) {
    return false;
  }

  // 「忘れようとしても」 adalah bentuk volisional + とする (berusaha),
  // bukan kata benda + として ("sebagai") pada N3 Bab 3.
  if (marker === "として" && (
    value.includes("うとして") ||
    kanaValue.includes("うとして")
  )) {
    return false;
  }

  // 「さんです」 mengandung urutan bunyi んです, tetapi bukan pola penjelasan N4.
  if (marker === "んです" && (value.includes("さんです") || kanaValue.includes("さんです"))) {
    return false;
  }

  // Jangan membaca prefiks それ pada それから sebagai pola それ (Bab 2).
  if (marker === "それ" && (value.includes("それから") || kanaValue.includes("それから"))) {
    return false;
  }

  return true;
}

function isUncoveredFutureGrammarMarker(
  raw: string,
  kana: string,
  marker: string,
  learnedMarkers: Set<string>,
): boolean {
  const learnedRaw = [...learnedMarkers].map(normalizeAnswer);
  const learnedKana = [...learnedMarkers].map((item) =>
    normalizeAnswer(toHiragana(toKana(item))),
  );
  const markerRaw = normalizeAnswer(marker);
  const markerKana = normalizeAnswer(toHiragana(toKana(marker)));

  return hasUncoveredGrammarMarkerOccurrence(raw, markerRaw, learnedRaw) ||
    hasUncoveredGrammarMarkerOccurrence(kana, markerKana, learnedKana);
}

function findFutureGrammarPattern(
  value: string,
  patterns: ReturnType<typeof getSentenceGeneratorGrammarPatterns>,
  currentLevel: string,
  currentBab: number,
): PatternLearningHint | undefined {
  const raw = normalizeAnswer(value);
  const kana = normalizeAnswer(toHiragana(toKana(value)));

  // Di N4 Bab 30, penggunaan まだ untuk keadaan yang belum selesai sudah dicontohkan,
  // termasuk まだ終わっていません / まだ来ていません. Jangan mengarahkan ini ke Bab 31.
  const learnedMadaInN4Bab30 =
    currentLevel === "N4" &&
    currentBab === 30 &&
    (raw.includes("まだ") || kana.includes("まだ"));

  // Bentuk negatif sopan kata benda ini sudah diajarkan di N5 Bab 1.
  // Abaikan deteksi pola lain yang hanya kebetulan cocok dengan potongan
  // di dalamnya, misalnya ません (Bab 4) atau せいで (N3 Bab 2) pada
  // kalimat 「がくせいではありません」.
  const isLearnedN5Bab1PoliteNegative =
    currentLevel === "N5" &&
    currentBab === 1 &&
    (kana.endsWith("じゃありません") || kana.endsWith("ではありません"));

  if (isLearnedN5Bab1PoliteNegative) return undefined;

  // Jangan tandai penanda grammar sebagai "belum dipelajari" jika bentuk yang
  // sama sudah tercatat pada bab saat ini atau bab sebelumnya.
  const learnedMarkers = new Set(
    patterns
      .filter((pattern) =>
        !isAheadInCurriculum(pattern.level, pattern.bab, currentLevel, currentBab),
      )
      .flatMap((pattern) => pattern.markers.map((marker) => normalizeAnswer(marker))),
  );

  const candidates = patterns
    .filter((pattern) =>
      isAheadInCurriculum(pattern.level, pattern.bab, currentLevel, currentBab) &&
      !(learnedMadaInN4Bab30 && pattern.id === "n4-b31-167"),
    )
    .flatMap((pattern) =>
      pattern.markers
        .filter((marker) =>
          !learnedMarkers.has(normalizeAnswer(marker)) &&
          hasGrammarMarker(raw, kana, marker) &&
          isUncoveredFutureGrammarMarker(raw, kana, marker, learnedMarkers),
        )
        .map((marker) => ({ pattern, marker })),
    )
    .sort((a, b) =>
      b.marker.length - a.marker.length ||
      curriculumDistance(a.pattern.level, a.pattern.bab, currentLevel, currentBab) -
        curriculumDistance(b.pattern.level, b.pattern.bab, currentLevel, currentBab),
    );

  const match = candidates[0]?.pattern;
  if (!match) return undefined;

  return {
    id: match.id,
    level: match.level,
    bab: match.bab,
    pattern: match.pattern,
    meaning: match.meaning,
    register: match.register ?? "Netral / bergantung konteks",
    registerNote: match.registerNote ?? "Ragam bahasa mengikuti bentuk akhir kalimat dan konteks penggunaannya.",
  };
}

function diagnoseAnswer(
  value: string,
  exercise: SentenceExercise,
  targetTerms: ReturnType<typeof getN5Bab1VocabularyTermsForExercise>,
  lexicon: KnownVocabularyEntry[],
  patterns: ReturnType<typeof getSentenceGeneratorGrammarPatterns>,
  currentLevel: string,
  currentBab: number,
): Diagnosis[] {
  const diagnoses: Diagnosis[] = [];
  const sentenceTypeDiagnosis = getSentenceTypeDiagnosis(value, exercise);
  if (sentenceTypeDiagnosis) return [sentenceTypeDiagnosis];

  const submitted = normalizeAnswer(value);
  const submittedKana = normalizeKanaSubmission(value, exercise);
  const isKanaOrRomaji = !/[\u3400-\u9fff]/u.test(value);
  const comparable = isKanaOrRomaji ? submittedKana : submitted;
  const expectedComparable = isKanaOrRomaji
    ? normalizeAnswer(exercise.answerKana)
    : normalizeAnswer(exercise.answer);

  const meaningMismatches = findKnownWrongVocabulary(value, targetTerms, lexicon);
  const vocabularyCorrection = meaningMismatches.length > 0
    ? undefined
    : findLikelyVocabularyTypo(submittedKana, targetTerms);

  if (meaningMismatches.length > 0) {
    meaningMismatches.forEach((correction) => {
      diagnoses.push({
        title: "Kata yang digunakan tidak sesuai dengan arti soal",
        detail:
          "Kata yang kamu tulis adalah kosakata Jepang yang benar, tetapi maknanya tidak sesuai dengan bagian kalimat yang diminta.",
        vocabularyCorrection: correction,
      });
    });
  } else if (vocabularyCorrection) {
    diagnoses.push({
      title: "Kemungkinan salah ketik pada kosakata",
      detail:
        "Bagian yang kamu masukkan, \"" + vocabularyCorrection.typedFragment +
        "\", mirip dengan bacaan kosakata yang seharusnya digunakan. Periksa bentuk dan bacaannya di bawah ini.",
      vocabularyCorrection,
    });
  }

  const addDiagnosis = (
    title: string,
    detail: string,
    patternLearningHint?: PatternLearningHint,
  ) => {
    if (!diagnoses.some((item) => item.title === title)) {
      diagnoses.push({ title, detail, patternLearningHint });
    }
  };

  const futurePattern = findFutureGrammarPattern(
    value,
    patterns,
    currentLevel,
    currentBab,
  );
  if (futurePattern?.id === "plain-copula-negative") {
    diagnoses.push({
      title: "Bentuk biasa digunakan pada latihan bentuk sopan",
      detail:
        "じゃない／ではない adalah bentuk negatif kata benda dalam 普通形（bentuk biasa）. Bentuk ini dipelajari di " +
        futurePattern.level + " Bab " + futurePattern.bab +
        ". Latihan ini sedang menguji bentuk sopan: じゃありません／ではありません.",
      patternLearningHint: futurePattern,
    });
  } else if (futurePattern) {
    diagnoses.push({
      title: "Pola grammar di luar materi yang sedang dilatih",
      detail:
        "Jawabanmu menggunakan pola 「" + futurePattern.pattern + "」. Pola ini digunakan untuk " +
        futurePattern.meaning + " dan dipelajari di " + futurePattern.level + " Bab " +
        futurePattern.bab + ".",
      patternLearningHint: futurePattern,
    });
  }

  if (
    exercise.grammarIndex === 1 &&
    (comparable.endsWith("じゃありません") || comparable.endsWith("ではありません")) &&
    !/[^で]は/u.test(comparable)
  ) {
    const learnedNegativePattern = patterns.find((pattern) =>
      pattern.level === currentLevel &&
      pattern.bab === currentBab &&
      pattern.markers.some((marker) =>
        marker === "じゃありません" || marker === "ではありません",
      ),
    );

    addDiagnosis(
      "Pola negatif sudah benar, tetapi topik kalimat belum dicantumkan",
      "じゃありません／ではありません adalah bentuk negatif sopan dan memang sudah dipelajari di " +
        currentLevel + " Bab " + currentBab +
        ". Namun, jawabanmu belum menyebutkan siapa atau apa yang sedang dibicarakan dengan partikel は. " +
        "Untuk kalimat ini, tuliskan topik dan kata bendanya juga. Contoh: 「" +
        exercise.answer.replace(/じゃありません/g, "ではありません") +
        "」. Ragam bahasanya tetap sopan (丁寧体).",
      learnedNegativePattern ? {
        id: learnedNegativePattern.id,
        level: learnedNegativePattern.level,
        bab: learnedNegativePattern.bab,
        pattern: learnedNegativePattern.pattern,
        meaning: learnedNegativePattern.meaning,
        register: learnedNegativePattern.register,
        registerNote: learnedNegativePattern.registerNote,
      } : undefined,
    );
  }

  const topicParticle = exercise.grammarIndex === 4 ? "も" : "は";
  const expectedTopicIndex = expectedComparable.indexOf(topicParticle);

  if (expectedTopicIndex > 0) {
    const subject = expectedComparable.slice(0, expectedTopicIndex);
    if (comparable.startsWith(subject)) {
      const typedParticle = comparable.slice(subject.length, subject.length + 1);

      if (typedParticle && typedParticle !== topicParticle) {
        if (exercise.grammarIndex === 4 && typedParticle === "は") {
          addDiagnosis(
            "Partikel は digunakan, padahal yang diminta adalah も",
            "は menandai topik biasa, sedangkan も menambahkan arti 'juga'. Karena kalimat Indonesia memakai kata 'juga', も harus menggantikan は pada posisi topik.",
          );
        } else if (exercise.grammarIndex !== 4 && typedParticle === "の") {
          const noPattern = patterns.find((pattern) =>
            pattern.level === currentLevel &&
            pattern.bab === currentBab &&
            pattern.id === "affiliation-no",
          );
          addDiagnosis(
            "の digunakan sebagai pengganti は",
            "の menghubungkan dua kata benda, misalnya nama organisasi dengan jabatan atau peran. Pola の memang sudah dipelajari, tetapi fungsinya berbeda. Soal ini sedang menyatakan identitas Wat, jadi setelah ワットさん gunakan は sebagai penanda topik. の tidak dapat menggantikan は di posisi ini.",
            noPattern ? {
              id: noPattern.id,
              level: noPattern.level,
              bab: noPattern.bab,
              pattern: noPattern.pattern,
              meaning: noPattern.meaning,
              register: noPattern.register,
              registerNote: noPattern.registerNote,
            } : undefined,
          );
        } else if (exercise.grammarIndex !== 4 && typedParticle !== "は") {
          addDiagnosis(
            "Partikel topik belum tepat",
            "Pola ini memakai は untuk menandai orang atau hal yang sedang dibicarakan. Partikel lain seperti が atau を memiliki fungsi berbeda, sehingga tidak bisa otomatis menggantikan は di sini.",
          );
        }
      }

      if (!typedParticle) {
        addDiagnosis(
          "Partikel setelah topik belum ditulis",
          "Setelah subjek/topik, pola ini memerlukan は (atau も untuk makna 'juga'). Partikel tersebut menunjukkan hubungan antara topik dan informasi yang diterangkan.",
        );
      }
    }
  }

  if (exercise.grammarIndex === 0 && comparable.includes("の")) {
    const noPattern = patterns.find((pattern) =>
      pattern.level === currentLevel &&
      pattern.bab === currentBab &&
      pattern.id === "affiliation-no",
    );

    addDiagnosis(
      "の membentuk hubungan yang tidak diminta oleh soal",
      "Pada pola N1 は N2 です, kata setelah は langsung menjelaskan identitas atau pekerjaan N1. Partikel の menghubungkan dua kata benda untuk menunjukkan kepemilikan atau hubungan. Dalam jawabanmu, 「あなたの社員」 berarti \"karyawan Anda\", bukan identitas yang diminta dalam soal: \"" + exercise.prompt + "\". Gunakan pola N1 は N2 です tanpa の di antara topik dan pekerjaan.",
      noPattern ? {
              id: noPattern.id,
              level: noPattern.level,
              bab: noPattern.bab,
              pattern: noPattern.pattern,
              meaning: noPattern.meaning,
              register: noPattern.register,
              registerNote: noPattern.registerNote,
            } : undefined,
    );
  }

  if (exercise.grammarIndex === 0) {
    const negativeEnding = comparable.endsWith("じゃありません") ||
      comparable.endsWith("ではありません");

    if (negativeEnding) {
      const negativePattern = patterns.find((pattern) =>
        pattern.level === currentLevel &&
        pattern.bab === currentBab &&
        pattern.markers.some((marker) =>
          marker === "じゃありません" || marker === "ではありません",
        ),
      );

      addDiagnosis(
        "Bentuk negatif digunakan, padahal soal meminta pernyataan positif",
        "じゃありません／ではありません digunakan untuk menyangkal identitas dan berarti 'bukan'. Soal ini meminta pernyataan positif: \"" + exercise.prompt + "\". Karena itu, gunakan bentuk afirmatif です. Pola penyangkalan dipelajari di " +
          (negativePattern ? negativePattern.level + " Bab " + negativePattern.bab : currentLevel + " Bab " + currentBab) + ".",
        negativePattern ? {
          level: negativePattern.level,
          bab: negativePattern.bab,
          pattern: negativePattern.pattern,
          meaning: negativePattern.meaning,
        } : undefined,
      );
    } else if (comparable.endsWith("ですか")) {
      addDiagnosis(
        "Kamu menulis bentuk pertanyaan, padahal soal meminta pernyataan",
        "Akhiran ですか mengubah kalimat menjadi pertanyaan 'Apakah ...?'. Soal ini meminta pernyataan identitas, jadi gunakan です saja. Dalam Romaji, ubah 'desuka' menjadi 'desu' dengan menghilangkan 'ka'.",
      );
    } else if (!comparable.endsWith("です")) {
      addDiagnosis(
        "Akhiran kalimat sopan belum lengkap",
        "Pola pernyataan identitas memerlukan です setelah kata benda yang menjelaskan identitas atau status. Pastikan kalimat diakhiri です, bukan bentuk tanya atau bentuk negatif.",
      );
    }
  }

  const isPlainNegativeForm =
    comparable.endsWith("じゃない") ||
    comparable.endsWith("ではない") ||
    comparable.endsWith("じゃないです") ||
    comparable.endsWith("ではないです");

  const isBareNaiAfterNoun =
    exercise.grammarIndex === 1 &&
    comparable.endsWith("はない") &&
    !isPlainNegativeForm;

  if (isBareNaiAfterNoun) {
    const plainNegativePattern = patterns.find(
      (pattern) => pattern.id === "plain-copula-negative",
    );

    addDiagnosis(
      "ない tidak langsung digunakan untuk menyangkal kata benda",
      "ない digunakan sebagai bentuk negatif kata kerja atau untuk menyatakan ketiadaan. Setelah kata benda seperti 医者, jangan langsung memakai 「はない」 untuk mengatakan “bukan dokter”. 「医者はいない」 berarti “tidak ada dokter”, sedangkan “Saya bukan dokter” menggunakan 「私は医者じゃない」 atau 「私は医者ではない」. Pola negatif kata benda bentuk biasa ini dipelajari di N5 Bab 20. Latihan ini meminta bentuk sopan: 「私は医者じゃありません」 atau 「私は医者ではありません」.",
      plainNegativePattern ? {
        id: plainNegativePattern.id,
        level: plainNegativePattern.level,
        bab: plainNegativePattern.bab,
        pattern: plainNegativePattern.pattern,
        meaning: plainNegativePattern.meaning,
        register: plainNegativePattern.register,
        registerNote: plainNegativePattern.registerNote,
      } : undefined,
    );
  }

  if (
    exercise.grammarIndex === 1 &&
    !isPlainNegativeForm &&
    !isBareNaiAfterNoun &&
    !comparable.endsWith("じゃありません") &&
    !comparable.endsWith("ではありません")
  ) {
    addDiagnosis(
      "Bentuk negatif belum digunakan dengan tepat",
      "Kalimat Indonesia memakai 'bukan', jadi identitas setelah は harus disangkal dengan bentuk negatif sopan じゃありません atau ではありません.",
    );
  }

  if (exercise.grammarIndex === 2 && !comparable.endsWith("ですか")) {
    addDiagnosis(
      "Penanda pertanyaan か belum ada",
      "Kalimat ini menanyakan apakah suatu identitas benar. Tambahkan か setelah です. Urutan kata lainnya tidak perlu dibalik.",
    );
  }

  if (exercise.grammarIndex === 3) {
    const expectedParts = expectedComparable.split("の");
    if (expectedParts.length === 2) {
      const beforeNo = expectedParts[0];
      const afterNo = expectedParts[1].replace(/です$/, "");
      const missingNo = beforeNo + afterNo;
      if (comparable.includes(missingNo) && !comparable.includes("の")) {
        addDiagnosis(
          "Partikel penghubung の belum ada",
          "の diperlukan untuk menghubungkan nama organisasi/tempat dengan peran seseorang di sana. Susunannya adalah organisasi + の + pekerjaan/peran, bukan menempelkan kedua kata benda begitu saja.",
        );
      }
    }
  }

  if (exercise.grammarIndex === 4 && comparable.includes("は") && !comparable.includes("も")) {
    addDiagnosis(
      "Makna 'juga' belum ditandai",
      "も menggantikan は ketika topik kedua memiliki informasi yang sama dengan topik sebelumnya. Menggunakan は saja membuat kalimat menjadi pernyataan biasa dan menghilangkan makna 'juga'.",
    );
  }

  if (exercise.grammarIndex === 5 &&
      !comparable.includes("さい") &&
      !comparable.includes("はたち") &&
      !comparable.includes("歳") &&
      !comparable.includes("才")) {
    addDiagnosis(
      "Penghitung usia belum tepat",
      "Umur memerlukan penghitung 歳. Perhatikan bacaan khusus seperti 十歳（じゅっさい） dan 二十歳（はたち）. Jangan menerjemahkan angka ke bahasa Jepang tanpa menyertakan penghitung usianya.",
    );
  }

  if (diagnoses.length === 0) {
    diagnoses.push({
      title: "Jawaban belum cocok dengan variasi yang tersimpan",
      detail:
        "Belum tentu seluruh kalimatmu salah. Prototipe ini memeriksa kecocokan dengan jawaban dan variasi yang sudah didaftarkan. Periksa kembali kosakata, partikel, urutan kata, serta akhiran kalimat. Susunan alternatif yang benar bisa saja belum masuk ke daftar jawaban.",
    });
  }

  return diagnoses;
}

function getCumulativeVocabularyWords(
  currentLevel: string,
  currentBab: number,
  currentVocabulary: SentenceGeneratorVocabEntry[],
  chapterGrammar: NonNullable<SentencePracticeProps["chapterGrammar"]> = [],
): Set<string> {
  const lexicon = getSentenceGeneratorLexicon();
  const learnedWords = lexicon
    .filter((entry) =>
      !isAheadInCurriculum(entry.level, entry.bab, currentLevel, currentBab),
    )
    .map((entry) => entry.word);

  currentVocabulary.forEach((entry) => learnedWords.push(entry.kanji));

  // Kosakata yang sudah muncul pada contoh grammar bab ini juga dianggap
  // sudah diperkenalkan, meskipun entri kamus menempatkan kata itu di bab lain.
  const examples = chapterGrammar.flatMap((item) =>
    (item.examples ?? []).map((example) => example.kanji ?? ""),
  );
  const exampleSurface = normalizeAnswer(
    examples
      .map((value) =>
        value
          .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
          .replace(/<[^>]+>/g, ""),
      )
      .join(" "),
  );
  const exampleKana = normalizeAnswer(
    examples
      .map((value) =>
        value
          .replace(
            /<ruby\b[^>]*>[\s\S]*?<rt\b[^>]*>([\s\S]*?)<\/rt>[\s\S]*?<\/ruby>/gi,
            "$1",
          )
          .replace(/<[^>]+>/g, ""),
      )
      .join(" "),
  );

  for (const entry of lexicon) {
    const surface = normalizeAnswer(entry.word);
    const reading = normalizeAnswer(entry.kana);
    if (
      (surface.length > 1 && exampleSurface.includes(surface)) ||
      (reading.length > 1 && exampleKana.includes(reading))
    ) {
      learnedWords.push(entry.word);
    }
  }

  return new Set(learnedWords.filter(Boolean));
}

function findFutureVocabulary(
  value: string,
  lexicon: KnownVocabularyEntry[],
  cumulativeVocabulary: Set<string>,
  currentLevel: string,
  currentBab: number,
): KnownVocabularyEntry | undefined {
  const raw = normalizeAnswer(value.normalize("NFKC"));
  const kana = normalizeAnswer(toHiragana(toKana(value)));

  const includesAtWordBoundary = (text: string, fragment: string) => {
    if (!fragment || fragment.length < 2) return false;

    let position = text.indexOf(fragment);
    while (position >= 0) {
      const before = position > 0 ? Array.from(text.slice(0, position)).at(-1) ?? "" : "";
      const afterText = text.slice(position + fragment.length);
      const leftBoundary =
        !before || /[\s、。！？?!,.・:;「」『』（）()はがをにへのもとで]/u.test(before);
      const rightBoundary =
        !afterText ||
        /^[\s、。！？?!,.・:;「」『』（）()はがをにへのもとで]/u.test(afterText) ||
        /^(?:です|でした|だ|じゃ|では|ます|ました|する|して|した|くない|くて|かった)/u.test(afterText);

      if (leftBoundary && rightBoundary) return true;
      position = text.indexOf(fragment, position + 1);
    }

    return false;
  };

  return lexicon
    .filter((entry) =>
      !cumulativeVocabulary.has(entry.word) &&
      isAheadInCurriculum(entry.level, entry.bab, currentLevel, currentBab) &&
      entry.word.length > 1,
    )
    .sort((left, right) => right.word.length - left.word.length)
    .find((entry) => {
      const surface = normalizeAnswer(entry.word);
      const reading = normalizeAnswer(toHiragana(entry.kana));
      return includesAtWordBoundary(raw, surface) ||
        includesAtWordBoundary(kana, reading);
    });
}

function diagnoseChapterAnswer(
  value: string,
  exercise: SentenceExercise,
  lexicon: KnownVocabularyEntry[],
  cumulativeVocabulary: Set<string>,
  patterns: ReturnType<typeof getSentenceGeneratorGrammarPatterns>,
  currentLevel: string,
  currentBab: number,
): Diagnosis[] {
  const diagnoses: Diagnosis[] = [];
  const sentenceTypeDiagnosis = getSentenceTypeDiagnosis(value, exercise);
  if (sentenceTypeDiagnosis) return [sentenceTypeDiagnosis];

  const futurePattern = findFutureGrammarPattern(
    value,
    patterns,
    currentLevel,
    currentBab,
  );

  if (futurePattern) {
    diagnoses.push({
      title: "Pola grammar belum dipelajari pada bab ini",
      detail:
        "Jawabanmu menggunakan pola 「" + futurePattern.pattern + "」. Pola ini berarti " +
        futurePattern.meaning + " dan baru dipelajari di " +
        futurePattern.level + " Bab " + futurePattern.bab + ".",
      patternLearningHint: futurePattern,
    });
  }

  const futureVocabulary = findFutureVocabulary(
    value,
    lexicon,
    cumulativeVocabulary,
    currentLevel,
    currentBab,
  );

  if (futureVocabulary) {
    diagnoses.push({
      title: "Kosakata berasal dari bab yang belum dipelajari",
      detail:
        futureVocabulary.word + "（" + futureVocabulary.kana + "） tercatat di " +
        futureVocabulary.level + " Bab " + futureVocabulary.bab +
        ". Daftar kosakata latihan saat ini baru mencakup materi sampai " +
        currentLevel + " Bab " + currentBab + ".",
    });
  }

  if (diagnoses.length === 0) {
    diagnoses.push({
      title: "Jawaban belum cocok dengan contoh yang tersedia",
      detail:
        "Contoh untuk pola ini berasal dari materi bab yang sedang dipelajari. Periksa kembali kosakata, partikel, bentuk kata, dan akhiran kalimat. Susunan lain yang benar mungkin belum tercatat sebagai variasi jawaban.",
    });
  }

  return diagnoses;
}

export default function SentencePractice({
  grammarIndex,
  grammar,
  vocabulary,
  chapterGrammar = [],
  level = "N5",
  bab = 1,
}: SentencePracticeProps) {
  const isLegacyBab1 = level === "N5" && bab === 1;
  const pool = useMemo(
    () => isLegacyBab1
      ? buildN5Bab1ExercisePool(grammarIndex, vocabulary)
      : buildChapterExampleExercisePool(grammarIndex, grammar, level, bab),
    [grammarIndex, vocabulary, grammar, level, bab, isLegacyBab1],
  );
  const cumulativeVocabulary = useMemo(
    () => getCumulativeVocabularyWords(level, bab, vocabulary, chapterGrammar),
    [level, bab, vocabulary, chapterGrammar],
  );

  const [queue, setQueue] = useState<SentenceExercise[]>([]);
  const [currentExercise, setCurrentExercise] = useState<SentenceExercise | null>(null);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [showUpdatedNotice, setShowUpdatedNotice] = useState(false);
  const [isAiChecking, setIsAiChecking] = useState(false);
  const [aiExercises, setAiExercises] = useState<SentenceExercise[]>([]);
  const allPool = useMemo(() => [...pool, ...aiExercises], [pool, aiExercises]);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const resetTimeout = window.setTimeout(() => {
      const nextQueue = shuffle(pool);
      setQueue(nextQueue);
      setCurrentExercise(nextQueue[0] ?? null);
      setSeenIds(nextQueue[0] ? [nextQueue[0].id] : []);
      setAnswer("");
      setFeedback(null);
    }, 0);

    return () => window.clearTimeout(resetTimeout);
  }, [pool]);

  // Muat soal tambahan dari AI agar latihan tidak berulang.
  useEffect(() => {
    let active = true;

    async function loadAiExercises() {
      try {
        const response = await fetch("/api/generate-exercises", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            level,
            bab,
            grammarIndex,
            grammar: {
              pattern: grammar.pattern,
              formula: grammar.formula,
              meaning: grammar.meaning,
              explanation: grammar.explanation,
            },
            vocabulary: vocabulary.slice(0, 60),
            count: 4,
          }),
        });

        if (!response.ok || !active) return;
        const data = (await response.json()) as {
          exercises?: Array<{
            prompt?: string;
            answer?: string;
            answerKana?: string;
            sentenceType?: string;
          }>;
        };

        if (!active || !Array.isArray(data.exercises)) return;

        const mapped: SentenceExercise[] = data.exercises.map((item, index) => ({
          id: `ai-${level}-${bab}-${grammarIndex}-${Date.now()}-${index}`,
          grammarIndex,
          prompt: item.prompt ?? "",
          answer: item.answer ?? "",
          answerKana: item.answerKana ?? item.answer ?? "",
          sentenceType:
            item.sentenceType === "question" || item.sentenceType === "transformation"
              ? item.sentenceType
              : "statement",
          acceptedAnswers: [item.answer ?? ""],
          acceptedKanaAnswers: [item.answerKana ?? item.answer ?? ""],
        }));

        setAiExercises(mapped.filter((exercise) => exercise.prompt && exercise.answer));
      } catch {
        // AI tidak wajib; latihan lokal tetap jalan.
      }
    }

    loadAiExercises();

    return () => {
      active = false;
    };
  }, [level, bab, grammarIndex, grammar?.pattern, grammar?.meaning]);

  useEffect(() => {
    if (aiExercises.length === 0) return;
    setQueue((previous) => {
      const existingIds = new Set(previous.map((item) => item.id));
      const additions = aiExercises.filter((item) => !existingIds.has(item.id));
      if (additions.length === 0) return previous;
      return [...previous, ...shuffle(additions)];
    });
  }, [aiExercises]);

  useEffect(() => () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
  }, []);

  const moveToNextExercise = () => {
    if (!currentExercise) return;

    const nextExercise = queue.find((item) => !seenIds.includes(item.id));

    if (nextExercise) {
      setCurrentExercise(nextExercise);
      setSeenIds((previous) => [...previous, nextExercise.id]);
      return;
    }

    const nextQueue = shuffle(allPool.filter((item) => item.id !== currentExercise.id));
    setQueue(nextQueue);
    setSeenIds(nextQueue[0] ? [nextQueue[0].id] : [currentExercise.id]);
    setCurrentExercise(nextQueue[0] ?? currentExercise);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentExercise || !answer.trim() || isAiChecking) return;

    const submittedAnswer = answer.trim();
    const correct = checkAnswer(submittedAnswer, currentExercise);

    const localDiagnoses = correct ? undefined : isLegacyBab1
      ? diagnoseAnswer(
        submittedAnswer,
        currentExercise,
        getN5Bab1VocabularyTermsForExercise(currentExercise),
        getSentenceGeneratorLexicon(),
        getSentenceGeneratorGrammarPatterns(),
        level,
        bab,
      )
      : diagnoseChapterAnswer(
        submittedAnswer,
        currentExercise,
        getSentenceGeneratorLexicon(),
        cumulativeVocabulary,
        getSentenceGeneratorGrammarPatterns(),
        level,
        bab,
      );

    setFeedback({
      exercise: currentExercise,
      userAnswer: submittedAnswer,
      correct,
      diagnoses: localDiagnoses,
    });
    setAnswer("");

    if (correct) {
      moveToNextExercise();
      setShowUpdatedNotice(true);

      if (noticeTimer.current) clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setShowUpdatedNotice(false), 2000);
      return;
    }

    setShowUpdatedNotice(false);

    // Jika jawaban tidak persis cocok, coba pemeriksaan AI sebagai penilai kedua.
    setIsAiChecking(true);
    setFeedback((previous) =>
      previous
        ? { ...previous, aiFeedback: "Memeriksa dengan AI..." }
        : previous,
    );

    try {
      const response = await fetch("/api/grade-translation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: currentExercise.prompt,
          expected: currentExercise.answer,
          accepted: [
            ...currentExercise.acceptedAnswers,
            ...currentExercise.acceptedKanaAnswers,
          ],
          userAnswer: submittedAnswer,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          correct?: boolean;
          feedback?: string;
          suggested?: string;
        };

        if (data.correct === true) {
          setFeedback({
            exercise: currentExercise,
            userAnswer: submittedAnswer,
            correct: true,
            aiFeedback: data.feedback,
            aiSuggested: data.suggested,
          });
          moveToNextExercise();
          setShowUpdatedNotice(true);
          if (noticeTimer.current) clearTimeout(noticeTimer.current);
          noticeTimer.current = setTimeout(() => setShowUpdatedNotice(false), 2000);
          return;
        }

        setFeedback((previous) =>
          previous
            ? {
                ...previous,
                correct: false,
                aiFeedback: data.feedback || "AI menilai jawaban belum tepat.",
                aiSuggested: data.suggested,
              }
            : previous,
        );
      } else {
        let detail = "AI tidak tersedia; diagnosis lokal ditampilkan.";
        try {
          const errorData = (await response.json()) as { error?: string };
          if (errorData?.error) detail = "AI tidak tersedia (" + errorData.error + ").";
        } catch {
          // Abaikan body yang tidak bisa dibaca.
        }
        setFeedback((previous) =>
          previous
            ? {
                ...previous,
                aiFeedback: detail,
              }
            : previous,
        );
      }
    } catch {
      setFeedback((previous) =>
        previous
          ? {
              ...previous,
              aiFeedback: "AI tidak tersedia; diagnosis lokal ditampilkan.",
            }
          : previous,
      );
    } finally {
      setIsAiChecking(false);
    }
  };

  if (!currentExercise) {
    return (
      <section className="fude-translation-practice mt-5 rounded-xl border border-[#45413B] bg-[#1A1917] p-4 md:p-5">
        <h4 className="font-bold text-[#EAE6DD]">Latihan menerjemahkan</h4>
        <p className="mt-2 text-sm leading-6 text-[#A3A099]">
          Contoh pada pola ini belum memiliki pasangan terjemahan dan bacaan yang cukup lengkap untuk dijadikan soal otomatis.
        </p>
      </section>
    );
  }

  const guide = isLegacyBab1 ? PATTERN_GUIDES[grammarIndex] : undefined;

  return (
    <section className="fude-translation-practice mt-5 rounded-xl border border-[#B8860B]/30 bg-[#1A1917] p-4 md:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-bold text-[#EAE6DD]">Latihan menerjemahkan</h4>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#B8860B]/30 bg-[#B8860B]/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#D6AD4F]">
            LATIHAN OPSIONAL
          </span>
          <span className="text-[10px] text-[#817A73]">
            Referensi kosakata: {cumulativeVocabulary.size} kata hingga {level} Bab {bab}
          </span>
        </div>
      </div>

      <div className="mb-2 flex items-center gap-2">
        <span className="rounded-full border border-[#B8860B]/25 bg-[#B8860B]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#D6AD4F]">
          {currentExercise.sentenceType === "question"
            ? "Pertanyaan"
            : currentExercise.sentenceType === "transformation"
              ? "Konjugasi"
              : "Pernyataan"}
        </span>
        <p className="text-xs text-[#A3A099]">
          {currentExercise.sentenceType === "transformation"
            ? "Ubah bentuk kata sesuai instruksi:"
            : "Terjemahkan kalimat berikut ke bahasa Jepang:"}
        </p>
      </div>
      <p className="mb-4 text-base font-semibold leading-relaxed text-[#EAE6DD]">
        {currentExercise.prompt}
      </p>

      <form onSubmit={handleSubmit} className="space-y-2">
        <label className="sr-only" htmlFor={"sentence-answer-" + grammarIndex}>
          Jawaban bahasa Jepang
        </label>
        <input
          id={"sentence-answer-" + grammarIndex}
          type="text"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          placeholder={currentExercise.answerKana ? "Ketik dalam bahasa Jepang atau Romaji..." : "Ketik kalimat Jepang dengan kanji sesuai contoh..."}
          autoComplete="off"
          className="font-mincho w-full rounded-lg border border-[#45413B] bg-[#121110] px-3.5 py-3 text-base text-[#EAE6DD] outline-none transition placeholder:text-[#77716A] focus:border-[#B8860B] focus:ring-1 focus:ring-[#B8860B]/40"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-[#817A73]">
            {currentExercise.answerKana
              ? "Bisa menggunakan kanji, kana, atau Romaji."
              : "Gunakan tulisan Jepang/kanji sesuai contoh; variasi kana dan Romaji belum tersedia untuk latihan ini."}
          </p>
          <button
            type="submit"
            disabled={!answer.trim() || isAiChecking}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B8860B] px-4 py-2.5 text-sm font-bold text-[#171512] transition hover:bg-[#D6AD4F] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={14} />
            Periksa jawaban
          </button>
        </div>
      </form>

      {showUpdatedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300"
        >
          <Check size={13} />
          Benar! Kalimat diperbarui.
        </div>
      )}

      {feedback && (
        <div className="mt-4 space-y-3 border-t border-[#393530] pt-4">
          <div className="flex items-center gap-2">
            {feedback.correct ? (
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-300">
                Jawaban benar
              </span>
            ) : (
              <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-300">
                Perlu diperbaiki
              </span>
            )}
          </div>

          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#817A73]">
              Kalimat yang tadi dijawab
            </p>
            <p className="text-sm text-[#C7C1B7]">{feedback.exercise.prompt}</p>
          </div>

          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#817A73]">
              Jawaban kamu
            </p>
            <p className="break-words text-base leading-relaxed text-[#EAE6DD]">
              {feedback.userAnswer}
            </p>
          </div>

          {!feedback.correct && feedback.diagnoses && feedback.diagnoses.length > 0 && (
            <div className="space-y-2">
              {feedback.diagnoses.map((diagnosis, index) => (
                <div
                  key={diagnosis.title + "-" + index}
                  className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3"
                >
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                    {diagnosis.vocabularyCorrection ? "Perbaikan kosakata" : "Bagian yang perlu diperiksa"}
                  </p>
                  <p className="text-sm font-semibold text-[#EAE6DD]">
                    {diagnosis.title}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[#C7C1B7]">
                    {diagnosis.detail}
                  </p>
                  {diagnosis.patternLearningHint && (
                    <div className="mt-3 rounded-md border border-sky-500/20 bg-sky-500/5 p-3">
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-sky-300">
                        Letak materi grammar
                      </p>
                      <p className="text-sm font-semibold text-[#EAE6DD]">
                        {diagnosis.patternLearningHint.level} Bab {diagnosis.patternLearningHint.bab}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#C7C1B7]">
                        {diagnosis.patternLearningHint.pattern}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#A3A099]">
                        {diagnosis.patternLearningHint.meaning}
                      </p>
                      {diagnosis.patternLearningHint.register && (
                        <p className="mt-2 border-t border-sky-500/10 pt-2 text-xs text-[#C7C1B7]">
                          Ragam bahasa: <span className="font-semibold text-sky-200">{diagnosis.patternLearningHint.register}</span>
                        </p>
                      )}
                      {diagnosis.patternLearningHint.registerNote && (
                        <p className="mt-1 text-xs leading-5 text-[#A3A099]">
                          {diagnosis.patternLearningHint.registerNote}
                        </p>
                      )}
                    </div>
                  )}
                  {diagnosis.vocabularyCorrection && (
                    <div className="mt-3 space-y-3 rounded-md border border-[#B8860B]/20 bg-[#121110]/70 p-3">
                      {diagnosis.vocabularyCorrection.usedTerm && (
                        <div>
                          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                            Kata yang kamu gunakan
                          </p>
                          <JapaneseReading
                            kana={diagnosis.vocabularyCorrection.usedTerm.kana}
                            translation={<span>{diagnosis.vocabularyCorrection.usedTerm.meaning}</span>}
                            contentClassName="text-[#EAE6DD] text-lg md:text-xl font-mincho leading-[2.3] tracking-wide"
                            kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
                            romajiClassName="mt-1 text-xs italic text-[#B8860B]"
                            translationClassName="mt-1 text-xs text-[#A3A099]"
                            allowIndexFallback
                          >
                            {diagnosis.vocabularyCorrection.usedTerm.word}
                          </JapaneseReading>
                          <p className="mt-1 text-[10px] text-[#817A73]">
                            {isAheadInCurriculum(
                              diagnosis.vocabularyCorrection.usedTerm.level,
                              diagnosis.vocabularyCorrection.usedTerm.bab,
                              level,
                              bab,
                            )
                              ? "Materi ini baru diperkenalkan di " + diagnosis.vocabularyCorrection.usedTerm.level + " Bab " + diagnosis.vocabularyCorrection.usedTerm.bab + "; kosakata ini belum muncul sampai " + level + " Bab " + bab + "."
                              : "Ditemukan di kosakata " + diagnosis.vocabularyCorrection.usedTerm.level + " Bab " + diagnosis.vocabularyCorrection.usedTerm.bab + "."}
                          </p>
                        </div>
                      )}
                      <div>
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[#D6AD4F]">
                          {diagnosis.vocabularyCorrection.usedTerm ? "Kata yang sesuai dengan soal" : "Kosakata yang seharusnya"}
                        </p>
                        <JapaneseReading
                          kana={diagnosis.vocabularyCorrection.kana}
                          translation={<span>{diagnosis.vocabularyCorrection.meaning}</span>}
                          contentClassName="text-[#EAE6DD] text-lg md:text-xl font-mincho leading-[2.3] tracking-wide"
                          kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
                          romajiClassName="mt-1 text-xs italic text-[#B8860B]"
                          translationClassName="mt-1 text-xs text-[#A3A099]"
                          allowIndexFallback
                        >
                          {diagnosis.vocabularyCorrection.word}
                        </JapaneseReading>
                      </div>
                      <JapaneseReading
                        html={diagnosis.vocabularyCorrection.explanation}
                        showKana={false}
                        showRomaji={false}
                        allowIndexFallback
                        contentClassName="text-xs leading-5 text-[#C7C1B7]"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {(isAiChecking || feedback.aiFeedback) && (
            <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-sky-300">
                Pemeriksaan AI
              </p>
              <p className="text-sm leading-6 text-[#C7C1B7]">
                {isAiChecking ? "Memeriksa jawaban dengan AI..." : feedback.aiFeedback}
              </p>
              {!isAiChecking && feedback.aiSuggested && (
                <p className="mt-2 text-sm text-[#EAE6DD]">
                  <span className="font-semibold text-sky-200">Saran: </span>
                  {feedback.aiSuggested}
                </p>
              )}
            </div>
          )}

          <div className="rounded-lg border border-[#B8860B]/20 bg-[#121110]/70 p-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#D6AD4F]">
              Jawaban yang lebih tepat
            </p>
            <FitLine
              watch={feedback.exercise.answerHtml ?? feedback.exercise.answer}
              lineSelector=":scope > span > span:first-child"
            >
              <JapaneseReading
                html={feedback.exercise.answerHtml ?? feedback.exercise.answer}
                kana={feedback.exercise.answerKana}
                contentClassName="text-[#EAE6DD] text-lg md:text-xl font-mincho leading-[2.4] tracking-wide"
                kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
                romajiClassName="mt-1 text-xs italic text-[#B8860B]"
                allowIndexFallback
              />
            </FitLine>
          </div>

          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#817A73]">
              Pembahasan pola grammar
            </p>
            {guide && (
              <>
                <JapaneseReading
                  html={guide.structure}
                  showKana={false}
                  showRomaji={false}
                  allowIndexFallback
                  contentClassName="mb-1 font-semibold text-[#EAE6DD]"
                />
                <JapaneseReading
                  html={guide.explanation}
                  showKana={false}
                  showRomaji={false}
                  allowIndexFallback
                  contentClassName="text-sm leading-6 text-[#C7C1B7]"
                />
              </>
            )}
            {grammar.explanation && (
              <div className="mt-2 border-t border-[#393530] pt-2">
                <JapaneseReading
                  html={grammar.explanation}
                  showKana={false}
                  showRomaji={false}
                  allowIndexFallback
                  contentClassName="text-sm leading-6 text-[#A3A099]"
                />
              </div>
            )}
          </div>
        </div>
      )}

    </section>
  );
}