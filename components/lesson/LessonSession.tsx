"use client";

import {
  Fragment,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Languages,
  Lightbulb,
  RotateCcw,
  Trophy,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { hasTranslationPracticeBank } from "@/lib/translation-practice-availability";
import {
  GrammarInlineText,
  type GrammarColorSegment,
  type GrammarRole,
} from "@/components/GrammarPatternDisplay";
import { getMinnaGrammarVisual } from "@/lib/grammar-visuals";
import { kanaToRomaji, romanizeJapaneseSource, type RomajiRubySpan } from "@/lib/japanese-romaji";
import { getLessonIdKeywords } from "@/lib/lesson-id-keywords";
import type { PracticeSentence } from "@/lib/sentence-practice";
import MateriIllustration from "./MateriIllustration";
import KanjiTooltipLayer from "./KanjiTooltip";
import ReferenceLab from "@/components/ReferenceLab";
import { getReferenceLesson, type ReferenceLesson } from "@/lib/reference-lists";
import type {
  LearningBabData,
  LearningGrammarEntry,
  LearningSentencePattern,
  LearningVocabEntry,
  LearningVocabLesson,
} from "@/data/learning-types";
import {
  getLessonBabProgress,
  saveLessonBabProgress,
  type LessonBabProgress,
} from "@/lib/lesson-session-progress";
import {
  CONJ_FORMS,
  ConjugationLab,
  SentenceChangeDemo,
  getConjugationForm,
  getConjugationLesson,
  type ConjFormId,
} from "./widgets";
import "./lesson-v2.css";
import "./lesson-session.css";

/* ------------------------------------------------------------------ */
/*  Konfigurasi pola (prototipe Bab 1)                                 */
/* ------------------------------------------------------------------ */

type PatternMeta = {
  /** Inti 1 baris, bahasa manusia. */
  goal: string;
  /** Fungsi pola untuk kepala bab — 1 baris saja. */
  func: string;
  /** Penjelasan singkat saat jawaban benar. */
  short: string;
  /** Chip rumus pola. */
  formula: string[];
  /** Label pola ringkas. */
  patternLabel: string;
};

const BAB1_META: Record<number, PatternMeta> = {
  0: {
    goal: "Mengenalkan diri: A itu B.",
    func: "Mengatakan A itu B — mulai dari perkenalan diri (nama), lalu profesi atau kewarganegaraan.",
    short: "は menandai topik (dibaca wa), です membuat kalimat jadi sopan. Mulai dari nama sendiri, lalu profesi.",
    formula: ["KB1", "は", "KB2", "です"],
    patternLabel: "KB1 は KB2 です",
  },
  1: {
    goal: "Bilang: A bukan B.",
    func: "Menyangkal: A bukan B.",
    short: "じゃありません artinya 'bukan' (sopan). Jangan tambah です lagi setelahnya.",
    formula: ["KB1", "は", "KB2", "じゃありません"],
    patternLabel: "KB1 は KB2 じゃありません",
  },
  2: {
    goal: "Tanya: Apakah A itu B?",
    func: "Menanyakan: apakah A itu B?",
    short: "Tambahkan か di akhir kalimat. Urutan kalimatnya tidak berubah.",
    formula: ["KB1", "は", "KB2", "です", "か"],
    patternLabel: "KB1 は KB2 ですか",
  },
  3: {
    goal: "Sebut asal/afiliasi: A dari B.",
    func: "Menyebut asal atau afiliasi: A dari B.",
    short: "の menghubungkan organisasi lalu jabatan: [organisasi] の [jabatan].",
    formula: ["KB1", "は", "KB2", "の", "KB3", "です"],
    patternLabel: "KB1 は KB2 の KB3 です",
  },
  4: {
    goal: "Bilang: A juga B.",
    func: "Mengatakan A juga B.",
    short: "も menggantikan は untuk topik kedua. Jangan menulis はも sekaligus.",
    formula: ["KB1", "も", "KB2", "です"],
    patternLabel: "KB1 も KB2 です",
  },
  5: {
    goal: "Sebut dan tanya umur.",
    func: "Menyebut dan menanyakan umur.",
    short: "Umur memakai 歳 (さい); 何歳 = berapa umur. 1, 8, 10, 20 tahun punya bacaan khusus.",
    formula: ["KB", "は", "angka", "歳", "です"],
    patternLabel: "KB は ～歳です",
  },
};

function stripTags(html: string): string {
  return html
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]+>/g, "");
}

/* Singkatan kelas kata untuk chip rumus: KB (kata benda), KK (kata kerja),
   KS (kata sifat), KKu (kata keterangan); angka ditulis "angka" apa adanya. */
function formulaCategory(label: string): string {
  const explicit = label.match(/\b(KB|KK|KS|KKu)\s*\d*\b/i);
  if (explicit) {
    const code = explicit[1].toUpperCase() === "KKU" ? "KKu" : explicit[1].toUpperCase();
    const num = explicit[0].match(/\d+/)?.[0] ?? "";
    return `${code}${num}`;
  }
  const lower = label.toLowerCase();
  if (/kerja|verba/.test(lower)) return "KK";
  if (/sifat/.test(lower)) return "KS";
  if (/angka|umur|harga|jumlah|bilangan/.test(lower)) return "angka";
  if (/keterangan|\bwaktu\b|\bcara\b/.test(lower)) return "KKu";
  return "KB";
}

/** Rumus dari data kurikulum dirapikan jadi chip berlabel kelas kata. */
function normalizeFormula(raw: string): string[] {
  const firstLine = (raw ?? "").split(/<br\s*\/?>/i)[0] ?? "";
  let text = stripTags(firstLine).trim();
  // Hanya buang label pembuka yang pendek (mis. "Kelompok I:"), bukan prosa
  // panjang yang kebetulan memuat titik dua di tengah kalimat.
  text = text.replace(/^[^:：]{1,24}[:：]\s*/u, "");
  // Buang contoh lanjutan dan varian kedua supaya chip tetap ringkas.
  text = text.split(/\bContoh\s*:/i)[0];
  text = text.replace(/（[^）]*）/gu, "").replace(/\([^)]*\)/g, "");
  text = text.replace(/\s+([.,:;!?])/g, "$1");
  text = text.split(/[;；]/u)[0];
  text = text.replace(/\[([^\]]+)\]/gu, (_match, inner: string) => formulaCategory(inner));
  text = text.replace(/[[\]]/g, "");
  text = text.replace(/[:：]\s*$/u, "");
  text = text.replace(/[。．.]\s*$/u, "");
  const rawParts = text.includes("+")
    ? text.split("+")
    : text.includes("→")
      ? text.split(/(→)/u)
      : [text];
  let parts = rawParts
    .map((part) =>
      part
        .replace(/([。．])\s*→.*$/u, "$1")
        .replace(/\s*[—–]\s*/gu, " — ")
        .replace(/[。．.]\s*$/u, "")
        .trim(),
    )
    .filter(Boolean);
  // Satu chip prosa yang panjang dipecah supaya tidak jadi satu pil raksasa:
  // daftar bentuk positif/negatif pada garis miring, atau per kalimat.
  if (parts.length === 1 && parts[0].length > 40) {
    if (parts[0].includes("／")) {
      parts = parts[0].split("／").map((part) => part.trim()).filter(Boolean);
    } else if (/\S[.!?]\s+\S/.test(parts[0])) {
      parts = parts[0].split(/(?<=[.!?])\s+/u).map((part) => part.trim()).filter(Boolean);
    }
  }
  return parts.slice(0, 7);
}

/** Rumus N3: buang label pembuka (bisa panjang) dan rapikan kurung siku lebar. */
function prepareN3Formula(raw: string): string {
  const withoutLabel = raw.replace(/^\s*<b>[\s\S]*?<\/b>\s*[:：]?\s*/i, "");
  const text = withoutLabel.trim() ? withoutLabel : raw;
  return text.replace(/［/g, "[").replace(/］/g, "]");
}

function getPatternMeta(babData: LearningBabData, index: number): PatternMeta {
  if (Number(babData.bab) === 1 && BAB1_META[index]) return BAB1_META[index];
  const g = babData.grammar[index];
  const isN3 = Number(babData.bab) > 50 || babData.level === "N3";
  const [pattern, ...rest] = (g?.displayPattern ?? g?.pattern ?? "").split(/\s+—\s+/);
  const meaning = stripTags(g?.meaning ?? rest.join(" — ") ?? pattern ?? "").trim();
  const gloss = stripTags(rest.join(" — ")).trim();
  const firstSentence = stripTags((g?.explanation ?? "").split(/(?<=[.!?])\s/u)[0] ?? "").trim();
  const rawFormula = isN3 ? prepareN3Formula(g?.formula ?? "") : g?.formula ?? "";
  const formula = normalizeFormula(rawFormula);
  const goal = meaning || gloss || stripTags(pattern ?? "").trim();
  return {
    goal: goal || "Materi",
    func: gloss || meaning || stripTags(pattern ?? "").trim() || "Materi",
    short: firstSentence || goal,
    formula: formula.length ? formula : rawFormula ? [stripTags(rawFormula).trim()] : [],
    patternLabel: stripTags(pattern ?? "").trim(),
  };
}

/* Sesudah sesi "cara ubah bentuk", sesi materi tidak mengulang cara membentuk.
   Materi pola pertama bab konjugasi menampilkan contoh kalimat yang memakai
   bentuk itu; rumus pembentukan (garis besar perubahan) disembunyikan. */
function applyConjExampleMeta(meta: PatternMeta, bab: number, patternIndex: number): PatternMeta {
  const form = getConjugationForm(bab, patternIndex);
  if (!form) return meta;
  const info = CONJ_FORMS[form];
  const howToFormula =
    /→|Kelompok|ubah|baris|buang|hilangkan|tambahkan|bunyi akhir/i.test(meta.formula.join(" "));
  // Bab 14 pola pertama isinya murni panduan membentuk bentuk て.
  if (bab === 14) {
    return {
      goal: `Contoh kalimat yang memakai ${info.label.toLowerCase()}.`,
      func: info.hint,
      short: info.hint,
      formula: [],
      patternLabel: "",
    };
  }
  if (!howToFormula) return meta;
  return { ...meta, formula: [], patternLabel: "" };
}

/* ------------------------------------------------------------------ */
/*  Tokenisasi kalimat jadi kartu kata                                 */
/* ------------------------------------------------------------------ */

const PARTICLES = new Set(["は", "も", "の", "か", "が", "を", "に", "で", "へ", "と", "や"]);
const KANJI_RE = /[\u3400-\u9fff]/u;

function splitPunct(text: string): { base: string; punct: string } {
  const match = text.match(/^(.*?)([。、！？!?.,]+)$/u);
  return match ? { base: match[1], punct: match[2] } : { base: text, punct: "" };
}

/* Kata yang kebetulan berakhiran partikel/です tetap satu kartu:
   na-adjektiva (静か), kata tunjuk (この, その), こと, もの, ちょっと, まで, ので, dst. */
const SPLIT_KEEP_WORDS = new Set([
  "あの人", "子ども", "こども",
  "静か", "しずか", "にぎやか", "暖か", "あたたか", "のどか", "穏やか", "おだやか",
  "華やか", "はなやか", "さわやか", "明らか", "あきらか", "豊か", "ゆたか", "確か", "たしか",
  "こと", "もの", "あと", "この", "その", "あの", "どの",
  "ちょっと", "もっと", "きっと", "ずっと", "やっと", "きちんと", "ちゃんと",
  "しか", "なか", "ほか", "まで", "ので", "のに", "でも", "ても",
]);

function splitToken(raw: string): string[] {
  let text = raw.trim();
  if (!text) return [];
  const { base: baseText, punct } = splitPunct(text);
  text = baseText;
  if (SPLIT_KEEP_WORDS.has(text)) return [text + punct];
  const parts: string[] = [];
  let changed = true;
  while (changed && text.length > 1) {
    changed = false;
    // Jangan kupas partikel dari kata di daftar kecuali (mis. 子ども, こと, この).
    if (SPLIT_KEEP_WORDS.has(text)) break;
    const last = text.slice(-1);
    if (PARTICLES.has(last)) {
      parts.unshift(last);
      text = text.slice(0, -1);
      changed = true;
      continue;
    }
    if (text.endsWith("です") && text.length > 2) {
      parts.unshift("です");
      text = text.slice(0, -2);
      changed = true;
    }
  }
  const result = [text, ...parts].filter(Boolean);
  if (punct && result.length) result[result.length - 1] += punct;
  return result;
}

/* Bacaan kana untuk kata berkanji (dipakai mode kana dulu di bab 1–9). */
const KANA_READINGS: Record<string, string> = {
  私: "わたし",
  学生: "がくせい",
  会社員: "かいしゃいん",
  社員: "しゃいん",
  銀行員: "ぎんこういん",
  先生: "せんせい",
  教師: "きょうし",
  医者: "いしゃ",
  研究者: "けんきゅうしゃ",
  大学: "だいがく",
  大学生: "だいがくせい",
  東京大学: "とうきょうだいがく",
  銀行: "ぎんこう",
  病院: "びょういん",
  彼女: "かのじょ",
  看護師: "かんごし",
  田中: "たなか",
  山田: "やまだ",
  木村: "きむら",
  妹: "いもうと",
  弟: "おとうと",
  姉: "あね",
  お兄さん: "おにいさん",
  父: "ちち",
  母: "はは",
  子ども: "こども",
  何歳: "なんさい",
  歳: "さい",
  十歳: "じゅっさい",
  十五歳: "じゅうごさい",
  二十五歳: "にじゅうごさい",
  四十五歳: "よんじゅうごさい",
  人: "ひと",
  日本人: "にほんじん",
  ブラジル人: "ブラジルじん",
  インドネシア人: "インドネシアじん",
  誰: "だれ",
  皆さん: "みなさん",
  君: "くん",
  あの人: "あのひと",
  初めまして: "はじめまして",
};

type RubyPair = { base: string; reading: string };

function parseRubyText(raw: string): { plain: string; pairs: RubyPair[] } {
  const pairs: RubyPair[] = [];
  const withBases = raw.replace(
    /<ruby\b[^>]*>([\s\S]*?)<rt\b[^>]*>([\s\S]*?)<\/rt>\s*<\/ruby>/gi,
    (_match, base: string, reading: string) => {
      const cleanBase = stripTags(base).trim();
      const cleanReading = stripTags(reading).trim();
      if (cleanBase && cleanReading) pairs.push({ base: cleanBase, reading: cleanReading });
      return cleanBase;
    },
  );
  return { plain: stripTags(withBases), pairs };
}

function readingOf(surface: string, pairs: RubyPair[]): string | undefined {
  if (!KANJI_RE.test(surface)) return undefined;
  const exact = pairs.find((pair) => pair.base === surface);
  if (exact) return exact.reading;
  // Gabungkan bacaan untuk kata seperti ブラジル人 → ブラジル + じん.
  let composed = surface;
  let changed = false;
  const sorted = [...pairs].sort((a, b) => b.base.length - a.base.length);
  for (const pair of sorted) {
    if (pair.base && pair.base !== surface && composed.includes(pair.base)) {
      composed = composed.replace(pair.base, pair.reading);
      changed = true;
    }
  }
  if (changed && !KANJI_RE.test(composed)) return composed;
  const exactDict = KANA_READINGS[surface];
  if (exactDict) return exactDict;
  // Nama + akhiran sopan: 田中さん → たなか + さん.
  if (surface.endsWith("さん") && KANA_READINGS[surface.slice(0, -2)]) {
    return `${KANA_READINGS[surface.slice(0, -2)]}さん`;
  }
  return undefined;
}

type Token = { plain: string; kana?: string; role?: GrammarRole; distractor?: boolean; colorIndex?: number };
type BaseTile = Token & { id: number };

function makeToken(piece: string, pairs: RubyPair[], role?: GrammarRole): Token {
  const { base } = splitPunct(piece);
  if (!KANJI_RE.test(base)) return { plain: piece, role };
  const reading = readingOf(base, pairs);
  return { plain: piece, kana: reading && reading !== base ? reading : undefined, role };
}

/* Contoh kalimat N3 berupa satu rangkaian ber-ruby tanpa spasi. Tokenizer ini
   memecahnya jadi potongan frasa alami (4–8 kartu) agar latihan susun kalimat
   tetap nyaman, bukan satu kartu raksasa. */
const SMART_OPENERS = new Set(["「", "（", "("]);
const SMART_ATTACH_PREV = new Set(["、", "。", "！", "？", "!", "?", ".", ",", ":", "：", "」", "）", ")"]);
const SMART_PARTICLES = new Set(["は", "が", "を", "に", "で", "と", "も", "の", "へ", "や", "か", "ね", "よ", "な", "さ"]);
const SMART_WORDS = [
  "から", "まで", "より", "など", "なんか", "なんて", "ばかり", "ほど", "くらい", "ぐらい", "だけ",
  "でも", "ても", "では", "には", "とは", "とも", "です", "ます", "でした", "ました", "ません",
  "でしょう", "だろう", "ください", "くださいませ", "して", "してください", "くださる", "いただく",
  "いただいた", "もらう", "もらった", "くれる", "くれた", "あげる", "あげた", "いく", "いった",
  "いって", "くる", "きた", "きて", "おく", "おいた", "おいて", "みる", "みた", "みて",
  "しまう", "しまって", "しまいます", "しまいました", "ない", "なかった", "ている", "ています",
  "ておく", "おいた", "しまう", "しまった", "した", "しない", "する", "しながら", "ながら", "ながらも",
  "ものの", "ので", "のに", "けど", "けれど", "けれども", "からといって", "ということ", "という",
  "ような", "ように", "みたい", "そう", "らしい", "っぽい", "やすい", "やすく", "にくい", "にくく", "すぎる", "たい",
  "たがる", "つもり", "ため", "せい", "おかげ", "わけ", "はず", "こと", "もの", "ところ", "うち",
  "あいだ", "最中", "たび", "とたん", "一方", "くせに", "にもかかわらず", "とは限らない",
  "わけではない", "わけにはいかない", "ないことはない", "ないことには", "なければならない",
  "なくてもいい", "てはいけない", "てもいい", "ほうがいい", "かもしれない", "かもしれません",
  "だが", "しかし", "ところが", "ところで", "それとも", "つまり", "まさか", "まるで", "つい",
  "なぜなら", "たとえ", "もし", "いくら", "どんなに", "この", "その", "あの", "どの", "こんな",
  "そんな", "あんな", "どんな", "そして", "それで", "それに", "また", "さらに", "なお", "もっとも",
  "ただし", "たしか", "きっと", "やはり", "やっぱり", "さすが", "せめて", "せっかく", "わざわざ",
  "わざと", "そもそも", "いったい", "ほとんど", "まったく", "ひとまず", "あらかじめ", "あらためて",
  "あえて", "あっという間に", "あちこち", "あら", "あくまで", "あくまでも", "ごとに", "ごと",
  "おきに", "たびに", "うちに", "あいだに", "まま", "とおり", "とおりに", "ほう", "もっと", "ずっと",
  "ちゃんと", "ゆっくり", "はっきり", "しっかり", "たぶん", "ぜひ", "なかなか", "まだまだ", "まだ",
  "もう", "すでに", "やがて", "しばらく", "いつも", "いつか", "だんだん", "どんどん", "そろそろ",
  "すぐ", "すぐに", "よかった", "よければ", "よい", "よく", "なった", "なって", "ならない", "なら",
  "なれば", "なり", "なる", "なりました", "なりません", "できた", "できて", "できる", "できない",
  "できません", "しました", "しません", "します", "して", "いた", "います", "いる", "いない",
  "いれば", "あって", "あった", "ある", "あります", "ありません", "くださる", "おく", "しまって",
  "さん", "ちゃん", "くん", "様", "さま",
  "ばんごはん", "あさごはん", "ひるごはん", "どこの", "みなさん",
  "じゃありません", "じゃない", "じゃなかった", "じゃなくて", "ではありません", "ではない",
  "していません", "しています", "していました", "していて", "している", "していない",
  "したい", "したく", "したかった", "したくない", "したくて",
  "のです", "んです", "だった", "とき", "ぶどう", "しか", "しよう", "しましょう",
  "どう", "あれば", "であれば",
  "ていました", "ていた", "ていて", "ていません", "ていない",
  "でいました", "でいます", "でいた", "でいて", "でいる", "でいない",
  "ようだ", "ようです", "ようでした", "ようで",
  "てもらいました", "てもらいます", "てもらった", "てもらう", "てもらって",
  "てくれました", "てくれます", "てくれた", "てくれる", "てくれ",
  "みました", "みます", "みません", "みましょう",
  "わからなく", "わからない", "わからなかった", "わからなくて", "わかります", "わかりません", "わかりました",
  "ひかない", "ひきます", "ひきました", "ひいて",
  "おもしろく", "おもしろい", "おもしろかった", "おもしろくない", "おもしろくて",
  "すぎない", "すぎて", "すぎた", "すぎました", "すぎる",
  "いけない", "いけません", "いけなかった", "いけなくて",
  "よう", "ようと", "ようが",
  "べき", "べきだ", "べきです", "べきでした",
  "について", "については", "についての", "によって", "によると", "によれば", "といえば",
  "さえ", "いかが", "いかがですか", "くらくら",
  "ありがとう", "ありがとうございます", "ありがとうございました",
  "ございます", "ございました", "ございません",
];
const SMART_WORDS_SORTED = Array.from(new Set(SMART_WORDS)).sort((a, b) => b.length - a.length);
const HONORIFIC_TOKENS = new Set(["さん", "ちゃん", "くん", "様", "さま"]);
const SMART_GRAMMAR_HEADS = [
  "じゃありません", "じゃなかった", "じゃなくて", "じゃない",
  "ではありません", "ではなかった", "ではなくて", "ではない",
  "でしょう", "でした", "だった", "だろう", "です", "ます", "ました", "ません", "ましょう", "まして",
];
const FUNCTIONAL_SUFFIXES = [
  "じゃありませんでした", "ではありませんでした", "じゃありません", "ではありません",
  "じゃなかった", "ではなかった", "じゃなくて", "ではなくて", "じゃない", "ではない",
  "でしょう", "でした", "だった", "です", "だ",
].sort((a, b) => b.length - a.length);
function functionalSuffixOf(text: string): string | null {
  for (const suffix of FUNCTIONAL_SUFFIXES) {
    if (text.length > suffix.length && text.endsWith(suffix)) return suffix;
  }
  return null;
}
const SMART_FUNCTION = new Set([
  ...SMART_PARTICLES,
  ...SMART_WORDS.filter((word) => word.length <= 5),
  "だ", "だった", "であり", "である",
]);

function isKnownWordStart(text: string, pos: number): boolean {
  if (SMART_PARTICLES.has(text[pos])) return true;
  return SMART_WORDS_SORTED.some((word) => word.length > 1 && text.startsWith(word, pos));
}

/* Okurigana yang diawali huruf partikel (mis. 分かり, 書かない) tetap menempel
   ke kanji bila gabungannya kata yang dikenal kamus. Tanpa ini 分かりやすくなる
   terpotong jadi 分 / か / り / やすく / なる. Kembalikan panjang kana terpanjang
   (2–5 huruf) yang membentuk kata kamus, supaya 来ました / 得なかった /
   出かけません tidak dipotong di tengah; akhiran kopula (です, だ, なら) tidak ikut. */
const PROGRESSIVE_AUX = "(?:い(?:ませんでした|ません|ましたか|ますか|ました|ます|る|た|ない|なかった|れば))";
const OKURIGANA_STOP_SUFFIXES = [
  "いませんでした", "いません", "いましたか", "いますか", "いました", "います", "いない", "いなかった", "いれば", "いる", "いた",
  "たくなかった", "たかった", "たくない", "たくて", "たいです", "たい", "たく", "たがる",
  "ましょう", "まして", "ません", "ました", "ます",
  "でしょう", "だろう", "でした", "です", "だった", "ならば", "なら", "だ", "じゃ", "では", "であり", "である", "ませ", "まし",
].sort((a, b) => b.length - a.length);
const PROGRESSIVE_AHEAD_RE = new RegExp(`^(?:て|で)?${PROGRESSIVE_AUX}(.*)$`, "u");
const PROGRESSIVE_JOIN_RE = new RegExp(`^(?:${PROGRESSIVE_AUX}|て${PROGRESSIVE_AUX}|で${PROGRESSIVE_AUX})$`, "u");
const PROGRESSIVE_TAIL_ONLY_RE = /^(?:です|でした|でしょう|か|ね|よ|の|ん|んです|ます|ました|ません|ませんでした)?[。、！？!?]*$/u;
function isProgressiveAheadOnly(ahead: string): boolean {
  const match = ahead.match(PROGRESSIVE_AHEAD_RE);
  return Boolean(match && PROGRESSIVE_TAIL_ONLY_RE.test(match[1]));
}
const POLITE_JOIN_RE = /^(?:ます|ました|ません|ませんでした|ましょう|まして|ましたか|ますか)$/u;

const DESIRE_TOKENS = ["たくなかった", "たくない", "たかった", "たくて", "たく", "たい", "たがる"];
const DESIRE_AUX = `(?:${DESIRE_TOKENS.join("|")})`;
const DESIRE_AHEAD_RE = new RegExp(`^${DESIRE_AUX}(?:です|でした|でしょう)?`, "u");
const DESIRE_AUX_RE = new RegExp(`^${DESIRE_AUX}(?:です|でした)?$`, "u");
function desireTokenAt(run: string, p: number): string | null {
  for (const word of DESIRE_TOKENS) {
    if (!run.startsWith(word, p)) continue;
    const rest = run.slice(p + word.length);
    if (rest && !/^(?:です|でした|でしょう|か|ね|よ|の|んです)/u.test(rest)) continue;
    return word;
  }
  return null;
}

/** Buang akhiran tata bahasa di ujung kana (です, ています, たくない, …) supaya
    batas okurigana mengikuti kata kerja, bukan potongan yang kebetulan ada di kamus. */
function trimOkuriganaTails(kana: string): string {
  let out = kana;
  for (;;) {
    const suffix = OKURIGANA_STOP_SUFFIXES.find((item) => out.endsWith(item));
    if (!suffix) return out;
    if (suffix.length === out.length) return "";
    out = out.slice(0, -suffix.length);
  }
}
function knownOkuriganaLength(kanji: string, ahead: string): number {
  const lexicon = getLessonIdKeywords();
  let run = "";
  for (const ch of ahead) {
    if (!/[\u3040-\u309f]/u.test(ch)) break;
    run += ch;
  }
  const core = trimOkuriganaTails(run);
  let best = 0;
  const check = (source: string) => {
    for (let len = 1; len <= Math.min(source.length, 5); len++) {
      const kana = source.slice(0, len);
      const combined = kanji + kana;
      // Kopula (学生です) tetap token sendiri; jangan tertelan sebagai okurigana.
      if (functionalSuffixOf(combined)) continue;
      // 話した + い: akhiran た/て/だ/で sebelum aux (たい, います) bukan okurigana.
      if (/[ただてで]$/u.test(combined) && /[いく]/u.test(source[len] ?? "")) continue;
      if (jpDictionaryForms(combined).some((form) => lexicon.has(form))) best = len;
    }
  };
  check(run);
  if (best === 0) check(core);
  return best;
}

const SMART_POLITE_TAILS = ["ました", "ません", "ましょう", "まして", "ます"];

function hasLexiconPrefixAt(lexicon: Map<string, string[]>, text: string, pos: number, minLen = 2): boolean {
  const maxLen = Math.min(jpMaxKeyLen(), text.length - pos);
  for (let len = maxLen; len >= minLen; len--) {
    if (lexicon.has(text.slice(pos, pos + len))) return true;
  }
  return false;
}

function hasDictionaryLexiconPrefixAt(lexicon: Map<string, string[]>, text: string, pos: number, minLen = 2): boolean {
  const maxLen = Math.min(10, text.length - pos);
  for (let len = maxLen; len >= minLen; len--) {
    const part = text.slice(pos, pos + len);
    // Bentuk spekulatif (のせい → のせる) tidak boleh menelan partikel + kata tata bahasa.
    if (jpMainDictionaryForms(part).some((form) => form !== part && lexicon.has(form))) return true;
  }
  return false;
}

function smartTokenizeRaw(raw: string): string[] {
  type SmartAtom = { type: "ruby" | "plain" | "space" | "punct" | "open"; text: string };
  const atoms: SmartAtom[] = [];
  const pushPlain = (text: string) => {
    for (const ch of text) {
      if (/\s/.test(ch)) atoms.push({ type: "space", text: " " });
      else if (SMART_OPENERS.has(ch)) atoms.push({ type: "open", text: ch });
      else if (SMART_ATTACH_PREV.has(ch)) atoms.push({ type: "punct", text: ch });
      else atoms.push({ type: "plain", text: ch });
    }
  };
  const rubyRe = /<ruby\b[^>]*>([\s\S]*?)<rt\b[^>]*>([\s\S]*?)<\/rt>\s*<\/ruby>/gi;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = rubyRe.exec(raw))) {
    pushPlain(stripTags(raw.slice(last, match.index)).replace(/\n/g, " "));
    atoms.push({ type: "ruby", text: stripTags(match[1]).trim() });
    last = rubyRe.lastIndex;
  }
  pushPlain(stripTags(raw.slice(last)).replace(/\n/g, " "));

  const tokens: string[] = [];
  const add = (token: string) => {
    if (token) tokens.push(token);
  };
  const isKana = (ch: string) => /[\u3040-\u309f]/u.test(ch);
  let i = 0;
  while (i < atoms.length) {
    const atom = atoms[i];
    if (atom.type === "space") {
      i++;
      continue;
    }
    if (atom.type === "punct") {
      if (tokens.length) tokens[tokens.length - 1] += atom.text;
      else add(atom.text);
      i++;
      continue;
    }
    if (atom.type === "open") {
      add(atom.text);
      i++;
      continue;
    }
    if (atom.type === "ruby") {
      let token = atom.text;
      i++;
      let okurigana = 0;
      let ahead = "";
      for (let j = i; j < atoms.length && atoms[j].type === "plain"; j++) ahead += atoms[j].text;
      // Okurigana yang membentuk kata kamus dikenal (分かり, 来ました, 忘れない,
      // 貯めて) ditempel utuh; akhiran sopan/progresif/keinginan tidak ikut
      // supaya 貯めて + います dan 働き + たい tetap terpisah.
      if (i < atoms.length && atoms[i].type === "plain" && isKana(atoms[i].text)) {
        const matched = knownOkuriganaLength(atom.text, ahead);
        let consume = matched;
        if (consume === 0 && okurigana === 0) {
          // 働き + たい, 食べ + たい: okurigana sebelum たい ikut kata kerja
          // walau awal kana kebetulan sama dengan kata lain (きた).
          // 先生みたいに: み + たい bukan okurigana + keinginan.
          const mitaLike = /^みたい(?:に|な|だ|で|じゃ|です|でした)/u.test(ahead);
          const desire = mitaLike ? null : ahead.match(new RegExp(`^([\\u3040-\\u309f]{1,2}?)${DESIRE_AUX}`, "u"));
          if (desire && desire[1]) consume = desire[1].length;
        }
        if (consume > 0) {
          for (let n = 0; n < consume && i < atoms.length && atoms[i].type === "plain" && isKana(atoms[i].text); n++) {
            token += atoms[i].text;
            i++;
            okurigana++;
          }
          ahead = "";
          for (let j = i; j < atoms.length && atoms[j].type === "plain"; j++) ahead += atoms[j].text;
        }
      }
      // Hiragana setelah kanji adalah okurigana, berhenti sebelum partikel/kata fungsi.
      while (i < atoms.length && okurigana < 2 && atoms[i].type === "plain" && isKana(atoms[i].text)) {
        if (DESIRE_AHEAD_RE.test(ahead) || isProgressiveAheadOnly(ahead)) break;
        if (isKnownWordStart(ahead, 0)) {
          // Partikel diikuti kana lain (明かり, 出かける) masih okurigana; partikel tunggal tetap memotong.
          const nextCh = ahead[1] ?? "";
          const particleAsOkurigana =
            okurigana === 0 && ahead[0] === "か" && ahead.length > 1 && isKana(nextCh) && !SMART_PARTICLES.has(nextCh) &&
            !isKnownWordStart(ahead.slice(1), 0);
          if (!particleAsOkurigana) break;
        }
        token += atoms[i].text;
        i++;
        okurigana++;
        ahead = "";
        for (let j = i; j < atoms.length && atoms[j].type === "plain"; j++) ahead += atoms[j].text;
      }
      // Akhiran sopan setelah okurigana tetap menempel pada kata kerja: 買いました, 行きません.
      if (okurigana > 0) {
        let tail = "";
        for (let j = i; j < atoms.length && atoms[j].type === "plain"; j++) tail += atoms[j].text;
        const polite = SMART_POLITE_TAILS.find((suffix) => tail.startsWith(suffix));
        if (polite) {
          token += polite;
          i += polite.length;
        }
      }
      // Kata sifat-na satu kanji: 静か, 嫌い, dsb.
      if (
        okurigana === 0 &&
        atom.text.length === 1 &&
        i + 1 < atoms.length &&
        atoms[i].type === "plain" &&
        ["か", "や"].includes(atoms[i].text) &&
        atoms[i + 1].type === "plain" &&
        ["な", "で", "だ", "に", "そ"].includes(atoms[i + 1].text)
      ) {
        token += atoms[i].text;
        i++;
      }
      add(token);
      continue;
    }
    let run = "";
    while (i < atoms.length && atoms[i].type === "plain") {
      run += atoms[i].text;
      i++;
    }
    // Rangkaian kana utuh yang merupakan bentuk kata dikenal (かかります, ひかない,
    // メモします) jangan dipecah jadi partikel + potongan kana.
    const lexicon = getLessonIdKeywords();
    if (run.length >= 2 && lexicon.has(run)) {
      add(run);
      continue;
    }
    if (/^[\u3040-\u30ffー]+$/u.test(run) && run.length >= 3) {
      let core = run;
      let trailingKa = "";
      if (core.endsWith("か") && core.length >= 4 && !jpDictionaryForms(core).some((form) => lexicon.has(form))) {
        const withoutKa = core.slice(0, -1);
        if (jpDictionaryForms(withoutKa).some((form) => lexicon.has(form))) {
          core = withoutKa;
          trailingKa = "か";
        }
      }
      const startsWithSmart = SMART_WORDS_SORTED.some((word) => word.length >= 2 && core !== word && core.startsWith(word));
      const tail = functionalSuffixOf(core);
      const tailStem = tail ? core.slice(0, -tail.length) : null;
      // ミラーです / がくせいだ: bentuk kamus menipu (です dibuang) sehingga kopula ikut tertelan.
      const copulaMerge = !!tailStem && !lexicon.has(core) && lexicon.has(tailStem);
      if (!startsWithSmart && !desireTokenAt(core, 0) && !copulaMerge && jpDictionaryForms(core).some((form) => lexicon.has(form))) {
        add(core);
        if (trailingKa) add(trailingKa);
        continue;
      }
    }
    let p = 0;
    while (p < run.length) {
      let found: string | null = desireTokenAt(run, p);
      for (const word of SMART_WORDS_SORTED) {
        if (found) break;
        // くださいませんか = ください + ません + か, bukan くださいませ + ん.
        if (word === "くださいませ" && run[p + word.length] === "ん") continue;
        // のです = の + です, bukan ので + す.
        if (word === "ので" && run[p + word.length] === "す") continue;
        if (run.startsWith(word, p)) {
          found = word;
          break;
        }
      }
      // Kata kana utuh dari kamus (にぎやかな, あした, みかん, どこの) menang atas partikel,
      // kecuali partikel diikuti bentuk tata bahasa (か + じゃありません ≠ 火事).
      const grammarAhead =
        SMART_PARTICLES.has(run[p]) &&
        SMART_GRAMMAR_HEADS.some((head) => run.startsWith(head, p + 1));
      // Kata kana yang dimulai dengan huruf partikel (かかります, がかかります)
      // harus dikenali utuh dari kamus sebelum huruf pertamanya dianggap partikel.
      const wordStartsHere =
        SMART_PARTICLES.has(run[p]) &&
        (hasLexiconPrefixAt(lexicon, run, p, 3) ||
          hasDictionaryLexiconPrefixAt(lexicon, run, p, 3));
      const particleBeforeWord =
        SMART_PARTICLES.has(run[p]) &&
        !wordStartsHere &&
        (hasLexiconPrefixAt(lexicon, run, p + 1) ||
          hasDictionaryLexiconPrefixAt(lexicon, run, p + 1) ||
          SMART_WORDS_SORTED.some((word) => word.length >= 2 && run.startsWith(word, p + 1)));
      if (!grammarAhead && !particleBeforeWord) {
        const maxLex = Math.min(jpMaxKeyLen(), run.length - p);
        for (let len = maxLex; len >= 2; len--) {
          const sub = run.slice(p, p + len);
          const exactKnown = lexicon.has(sub);
          const copulaSuffix = functionalSuffixOf(sub);
          const copulaBlock =
            !!copulaSuffix &&
            // 読んだ/飲んだ tetap cocok lewat bentuk kamus; だ tunggal di sini milik kopula.
            (copulaSuffix !== "だ" || !/んだ$/u.test(sub));
          const known =
            exactKnown ||
            (len >= 3 && !copulaBlock && jpDictionaryForms(sub).some((form) => lexicon.has(form)));
          if (!known) continue;
          // ないで + す (ないです) bukan kata utuh.
          if (sub.endsWith("で") && run[p + len] === "す") continue;
          // ない + よう/そう (grammar) jangan ditelan jadi 内容.
          if (found && sub.startsWith(found) && /^(?:よう|そう|みたい|はず|わけ|つもり|こと|ため)/u.test(sub.slice(found.length))) continue;
          if (!found || sub.length > found.length) found = sub;
          break;
        }
      }
      if (found) {
        add(found);
        p += found.length;
        continue;
      }
      const ch = run[p];
      if (SMART_PARTICLES.has(ch)) {
        add(ch);
        p++;
        continue;
      }
      let unknown = ch;
      p++;
      while (p < run.length && !isKnownWordStart(run, p) && (KANJI_RE.test(unknown) || !hasLexiconPrefixAt(lexicon, run, p, 3))) {
        unknown += run[p];
        p++;
      }
      add(unknown);
    }
  }
  // Tanda buka menempel ke token berikutnya (atau sebelumnya bila di akhir).
  for (let k = 0; k < tokens.length; k++) {
    if (!SMART_OPENERS.has(tokens[k])) continue;
    if (k + 1 < tokens.length) {
      tokens[k + 1] = tokens[k] + tokens[k + 1];
      tokens.splice(k, 1);
      k--;
    } else if (k > 0) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // Awalan hormat お/ご yang terpisah dari kanji berikutnya (お金, お弁当) disatukan.
  for (let k = 0; k < tokens.length - 1; k++) {
    if ((tokens[k] === "お" || tokens[k] === "ご") && KANJI_RE.test(tokens[k + 1])) {
      tokens[k] += tokens[k + 1];
      tokens.splice(k + 1, 1);
    }
  }
  // Akhiran sapaan (さん, ちゃん, くん, 様, さま) menempel ke nama di depannya.
  for (let k = 1; k < tokens.length; k++) {
    if (!HONORIFIC_TOKENS.has(tokens[k])) continue;
    if (splitPunct(tokens[k - 1]).punct) continue;
    tokens[k - 1] += tokens[k];
    tokens.splice(k, 1);
    k--;
  }
  // たり / だり (menggabungkan り yang terlepas dari た/だ di belakangnya).
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (
      base === "たり" || base === "だり" ||
      (base === "り" && /[ただ]$/u.test(prevBase)) ||
      (base === "ら" && /[ただ]$/u.test(prevBase))
    ) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // ました / ましょう / でした / でしょう yang terbelah di ekor sopan.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (!prevBase) continue;
    if (/[まで]し$/u.test(prevBase) && (base === "た" || base === "ょう" || base === "ょ" || base === "う")) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // ましょう yang terbelah setelah ま (ておきま + しょう, けま + しょう).
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (base === "しょう" && /ま$/u.test(prevBase)) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // ことにする: にし + た/て disatukan supaya tidak terbaca 西 (にし).
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (prevBase === "にし" && (base === "た" || base === "て" || base === "ました" || base === "ています")) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // ました / ません / ましょう menempel ke kata kerja ber-kanji di depannya: 来てくれました.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (!prevBase || splitPunct(tokens[k - 1]).punct) continue;
    if (["ました", "ません", "ましょう", "まして", "ます"].includes(base) &&
        KANJI_RE.test(prevBase) && /[\u3040-\u309f]$/u.test(prevBase)) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // て/で + いました (progresif) menempel ke kata kerja di depannya: 住んでいました.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (!prevBase || splitPunct(tokens[k - 1]).punct) continue;
    if (/^[てで](?:いました|います|いた|いて|いる|いない|いません|いませんでした)$/u.test(base) &&
        KANJI_RE.test(prevBase) && /[\u3040-\u309f]$/u.test(prevBase)) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // て/で (bentuk sambung kata kerja) menempel ke kata kerja di depannya: 終わらせて, 読んで.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevFull = tokens[k - 1];
    const prevBase = splitPunct(prevFull).base;
    if (!prevBase || splitPunct(prevFull).punct) continue;
    if ((base === "て" || base === "で") &&
        (KANJI_RE.test(prevBase) || /[\u3400-\u9fff]/u.test(prevBase)) &&
        /[いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれんっ]$/u.test(prevBase)) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // すぎる menempel ke kata kerja di depannya: 食べすぎました.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (!prevBase || splitPunct(tokens[k - 1]).punct) continue;
    if (/^すぎ(?:ました|ます|ません|た|て|る|ない)$/u.test(base) &&
        (KANJI_RE.test(prevBase) || /^[\u3040-\u309f]+$/u.test(prevBase))) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // よう (bentuk volisional) menempel ke kata kerja: 出かけよう, 片づけようと.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (!prevBase || splitPunct(tokens[k - 1]).punct) continue;
    if (/^よう(?:と|が)?$/u.test(base) && KANJI_RE.test(prevBase) && /[\u3040-\u309f]$/u.test(prevBase)) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // です yang terbelah (ご存じで + す).
  for (let k = 1; k < tokens.length; k++) {
    if (splitPunct(tokens[k]).base === "す" && /で$/u.test(splitPunct(tokens[k - 1]).base)) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // だ setelah そう/よう/みたい/らしい/はず/わけ/もの/こと/べき: そうです → そうだ.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (base === "だ" && /(?:そう|よう|みたい|らしい|はず|わけ|もの|こと|べき)$/u.test(prevBase)) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // だ lampau menempel setelah ん/っ: 惜しんだ.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (base === "だ" && KANJI_RE.test(prevBase) && /[んっ]$/u.test(prevBase) && !splitPunct(tokens[k - 1]).punct) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // ば setelah あれ/なれ/いれ: であれば.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (base === "ば" && /(?:あれ|なれ|いれ|すれ|くれ)$/u.test(prevBase) && !splitPunct(tokens[k - 1]).punct) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // れ / られ (bentuk pasif/kausatif) menempel ke batang di depannya: 来てくれ, 愛され.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (!prevBase || !/^[぀-ゟ]+$/u.test(base)) continue;
    const passiveTail = base === "れ" || base === "られ";
    const passiveStem = (base === "さ" || base === "させ") && /[㐀-鿿]$/u.test(prevBase);
    if (passiveTail || passiveStem) {
      tokens[k - 1] += tokens[k];
      tokens.splice(k, 1);
      k--;
    }
  }
  // Kata majemuk yang terbelah okurigana + kanji (忘れ + 物 → 忘れ物) disatukan
  // bila gabungannya kata yang dikenal kamus.
  {
    const lexicon = getLessonIdKeywords();
    for (let k = 0; k < tokens.length - 1; k++) {
      const left = splitPunct(tokens[k]).base;
      const right = splitPunct(tokens[k + 1]).base;
      if (!left || !right) continue;
      if (!/[\u3040-\u309f]$/u.test(left) || !/^[\u3400-\u9fff]/u.test(right)) continue;
      if (splitPunct(tokens[k]).punct || splitPunct(tokens[k + 1]).punct) continue;
      const combined = left + right;
      if (jpDictionaryForms(combined).some((form) => lexicon.has(form))) {
        tokens[k] += tokens[k + 1];
        tokens.splice(k + 1, 1);
        k--;
      }
    }
  }
  // 送っ + てくれました → 送って + くれました; 見 + ていた → 見て + いた.
  // Tokenizer memotong auxiliar て/で dari batang kata kerja setelah ruby.
  for (let k = 1; k < tokens.length; k++) {
    const base = splitPunct(tokens[k]).base;
    if (base.length <= 1) continue;
    if (!/^[てで](?:くれ|いた|い(?:る|た|ます|ました|ない|なかった|れば)|しま|お|み|くだ|あ|もら|あげ|ほし)/u.test(base)) continue;
    // Progresif murni (ている/ています/…) biarkan utuh agar romanizer memberi spasi.
    if (/^[てで]い(?:る|ます|た|ました|ない|なかった|れば|ません|ませんでした|ますか|ましたか)$/u.test(base)) continue;
    const prevBase = splitPunct(tokens[k - 1]).base;
    if (!KANJI_RE.test(prevBase)) continue;
    const stemOk =
      prevBase.length === 1 ||
      /[いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれんっ]$/u.test(prevBase);
    if (!stemOk) continue;
    const { punct } = splitPunct(tokens[k]);
    tokens[k - 1] += base.slice(0, 1);
    tokens[k] = base.slice(1) + (punct || "");
  }
  // 書いていた + だけ + ません → 書いて + いた + だけ + ません.
  for (let k = 0; k < tokens.length - 2; k++) {
    const { base, punct } = splitPunct(tokens[k]);
    if (!KANJI_RE.test(base) || !/ていた$/u.test(base)) continue;
    if (splitPunct(tokens[k + 1]).base !== "だけ") continue;
    if (!/^(?:ません|ます|ました|ませんでした|ない|なかった|る|れば|ますか|ませんか)$/u.test(splitPunct(tokens[k + 2]).base)) continue;
    tokens[k] = base.slice(0, -2) + (punct || "");
    tokens.splice(k + 1, 0, "いた");
    k += 1;
  }
  // 一 + か + 月かけて → 一 + か + 月 + かけて (月 membaca げつ).
  for (let k = 2; k < tokens.length; k++) {
    if (tokens[k - 2] !== "一" || tokens[k - 1] !== "か") continue;
    const { base, punct } = splitPunct(tokens[k]);
    if (!base.startsWith("月") || base.length <= 1) continue;
    tokens.splice(k, 1, "月", base.slice(1) + (punct || ""));
    k += 1;
  }
  // は + いません (partikel topik + いる negatif) terbelah rapi.
  for (let k = 0; k < tokens.length; k++) {
    const { base, punct } = splitPunct(tokens[k]);
    if (base !== "はいません") continue;
    tokens.splice(k, 1, "は", "いません" + (punct || ""));
    k++;
  }
  // に + くい (〜にくい) yang terpotong: 覚えに + くいです → 覚えにくい + です.
  for (let k = 0; k < tokens.length - 1; k++) {
    const { base, punct } = splitPunct(tokens[k]);
    const next = splitPunct(tokens[k + 1]);
    if (!KANJI_RE.test(base) || !/に$/u.test(base)) continue;
    if (!/^くい/u.test(next.base)) continue;
    tokens[k] = base + "くい" + (punct || "");
    const rest = next.base.slice(2);
    if (rest) tokens[k + 1] = rest + (next.punct || "");
    else tokens.splice(k + 1, 1);
    k++;
  }
  // Akhiran kopula です/でした/でしょう yang menempel pada token hiragana.
  for (let k = 0; k < tokens.length; k++) {
    const { base, punct } = splitPunct(tokens[k]);
    if (base.length <= 2 || !/^[ぁ-ゟ]+$/u.test(base)) continue;
    const match = base.match(/^(.+)(です|でした|でしょう)$/u);
    if (!match || match[1].length < 2 || match[1].endsWith("ん")) continue;
    tokens.splice(k, 1, match[1], match[2] + (punct || ""));
    k++;
  }
  // Partikel の/な + せい (＋ akhiran) yang menempel: 私のせいです → 私|の|せい|です.
  for (let k = 0; k < tokens.length; k++) {
    const { base, punct } = splitPunct(tokens[k]);
    const match = base.match(/^(の|な)(せい)(だった|でした|です|だ|で|か)?$/u);
    if (!match) continue;
    const parts = [match[1], match[2]];
    if (match[3]) parts.push(match[3]);
    parts[parts.length - 1] += punct || "";
    tokens.splice(k, 1, ...parts);
    k += parts.length - 1;
  }
  // せい + akhiran yang masih menempel setelah の/な: なせいか → な|せい|か.
  for (let k = 1; k < tokens.length; k++) {
    const prev = splitPunct(tokens[k - 1]).base;
    if (prev !== "の" && prev !== "な") continue;
    const { base, punct } = splitPunct(tokens[k]);
    const match = base.match(/^(せい)(だった|でした|です|だ|で|か)?$/u);
    if (!match || !match[2]) continue;
    tokens.splice(k, 1, match[1], match[2] + (punct || ""));
    k++;
  }
  // Potongan hiragana/kanji yang sebenarnya satu kata (うっかり, おめでとう,
  // かなう, やみそう, やり遂げ, 一か月, あっという間に) disatukan.
  const EXTRA_SMART_MERGES = new Set([
    "うっかり", "おめでとう", "かなう", "やみそう", "やり遂げ",
    "一か月", "あっという間", "あっという間に", "あいさつ",
  ]);
  for (let k = 0; k < tokens.length; k++) {
    for (let n = 2; n <= 4 && k + n <= tokens.length; n++) {
      const combined = tokens.slice(k, k + n).join("");
      const { base } = splitPunct(combined);
      if (!EXTRA_SMART_MERGES.has(base)) continue;
      tokens.splice(k, n, combined);
      break;
    }
  }
  // いた + だけ + ませんか → いただけません + か (bentuk hormat ～ていただけませんか).
  for (let k = 0; k < tokens.length - 2; k++) {
    if (tokens[k] !== "いた" || tokens[k + 1] !== "だけ") continue;
    const suffix = splitPunct(tokens[k + 2]).base;
    if (!/^(?:ません|ます|ました|ませんでした|ない|なかった|る|れば|ますか|ませんか)$/u.test(suffix)) continue;
    tokens[k] = "いただけ" + tokens[k + 2];
    tokens.splice(k + 1, 2);
  }
  return tokens;
}

function mergeSmartTokens(tokens: string[], target: number): string[] {
  const merged = [...tokens];
  while (merged.length > target) {
    let best = Number.POSITIVE_INFINITY;
    let bestIndex = 0;
    for (let i = 0; i < merged.length - 1; i++) {
      const left = merged[i];
      const right = merged[i + 1];
      let cost = 10;
      const lastChar = left.slice(-1);
      if ("。！？!?".includes(lastChar)) cost += 80;
      else if (lastChar === "、") cost += 45;
      else if ("」）)".includes(lastChar)) cost += 30;
      if (SMART_FUNCTION.has(right)) cost -= 6;
      if (SMART_FUNCTION.has(left)) cost -= 3;
      if (left.startsWith("「") || left.startsWith("（") || left.startsWith("(")) cost -= 2;
      cost += Math.min(left.length, right.length) * 0.2;
      if (cost < best) {
        best = cost;
        bestIndex = i;
      }
    }
    merged.splice(bestIndex, 2, merged[bestIndex] + merged[bestIndex + 1]);
  }
  return merged;
}

function smartSegmentsToTokens(raw: string, role?: GrammarRole): Token[] {
  const fine = smartTokenizeRaw(raw);
  if (!fine.length) return [];
  const plainLength = stripTags(raw).replace(/\s+/gu, "").length;
  const target = Math.min(8, Math.max(4, Math.ceil(plainLength / 4.5)));
  const pieces = mergeSmartTokens(fine, target);
  const { pairs } = parseRubyText(raw);
  return pieces.map((piece) => makeToken(piece, pairs, role));
}

function segmentsToTokens(segments: GrammarColorSegment[]): Token[] {
  const out: Token[] = [];
  for (const seg of segments) {
    const { plain, pairs } = parseRubyText(seg.text);
    if (!plain.trim()) continue;
    const pieces = smartTokenizeRaw(seg.text);
    for (const piece of pieces) {
      out.push(makeToken(piece, pairs, seg.role));
    }
  }
  return out;
}

function isLongUnspacedJapanese(segText: string): boolean {
  const raw = segText.trim();
  const plain = stripTags(raw).trim();
  return Boolean(raw && !/\s/u.test(plain) && plain.length > 8 && /[\u3040-\u30ff\u3400-\u9fff]/u.test(plain));
}

function buildTarget(sentence: PracticeSentence): Token[] {
  // Contoh N3 datang sebagai satu segmen panjang tanpa spasi: pecah dengan tokenizer frasa.
  if (sentence.segments.length === 1) {
    const [seg] = sentence.segments;
    if (isLongUnspacedJapanese(seg.text)) {
      return smartSegmentsToTokens(seg.text.trim(), seg.role);
    }
  }
  return segmentsToTokens(sentence.segments);
}

/* Tampilan materi memakai kata utuh (tanpa penggabungan frasa latihan) supaya
   tiap kata punya satu warna & pasangan arti yang jelas. */
function buildDisplayTokens(sentence: PracticeSentence): Token[] {
  if (sentence.segments.length === 1) {
    const [seg] = sentence.segments;
    if (isLongUnspacedJapanese(seg.text)) {
      const raw = seg.text.trim();
      const { pairs } = parseRubyText(raw);
      return smartTokenizeRaw(raw).map((piece) => makeToken(piece, pairs, seg.role));
    }
  }
  return buildTarget(sentence);
}

/** Teks token untuk pesan umpan balik, mengikuti tahap kanji yang sedang dipakai. */
function tokenDisplay(token: { plain: string; kana?: string }, stage: KanjiStage): string {
  if (!token.kana) return token.plain;
  const { base, punct } = splitPunct(token.plain);
  if (showKanjiFor(stage, base)) return token.plain;
  return `${token.kana} (${base})${punct}`;
}

/** Kalimat mentah ber-ruby (mis. contoh di kepala bab) jadi token; tampilannya ikut tahap bab. */
function rawToKanaTokens(raw: string): Token[] {
  const { plain, pairs } = parseRubyText(raw);
  const tokens: Token[] = [];
  for (const chunk of plain.trim().split(/\s+/u)) {
    if (!chunk) continue;
    for (const piece of splitToken(chunk)) tokens.push(makeToken(piece, pairs));
  }
  return tokens;
}

function hashText(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/* Tahap aksara per bab: bab 1–9 khusus pemula, kalimat tampil dalam kana
   (kanji hanya furigana kecil); mulai bab 10 kalimat memakai kanji. */
type KanjiStage = {
  kanaFirst: boolean;
  ratio: number;
  order: Map<string, number>;
  vocabCount: number;
};

function getKanjiStage(bab: number, vocab?: LearningBabData["vocab"]): KanjiStage {
  const order = new Map<string, number>();
  (vocab ?? []).forEach((item, index) => {
    const key = item.kanji.replace(/^～|～$/g, "");
    if (key && !order.has(key)) order.set(key, index);
  });
  const vocabCount = Math.max(1, (vocab ?? []).length);
  if (bab < 10) return { kanaFirst: true, ratio: 0, order, vocabCount };
  return { kanaFirst: false, ratio: 1, order, vocabCount };
}

function showKanjiFor(stage: KanjiStage, word: string): boolean {
  if (stage.ratio >= 1) return true;
  if (stage.ratio <= 0) return false;
  const index = stage.order.get(word);
  const rank = index != null ? index / stage.vocabCount : (hashText(word) % 1000) / 1000;
  return rank < stage.ratio;
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const result = [...items];
  let state = seed || 1;
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildTiles(sentence: PracticeSentence, nonce: number, vocab?: LearningBabData["vocab"]) {
  const target = buildTarget(sentence);
  const colorByWord = tokenColorByWord(target);
  const readings = new Map<string, string>();
  for (const item of vocab ?? []) {
    const key = item.kanji.replace(/^～|～$/g, "");
    if (key && item.kana && !readings.has(key)) readings.set(key, item.kana);
  }
  const distractors = (sentence.distractors ?? [])
    .map((item) => stripTags(item).trim())
    .filter((item) => item && !target.some((tile) => tile.plain === item));
  const all: BaseTile[] = [
    ...target.map((tile, index) => ({
      id: index,
      plain: tile.plain,
      kana: tile.kana,
      role: tile.role,
      colorIndex: colorByWord.get(splitPunct(tile.plain).base),
    })),
    ...distractors.map((text, index) => {
      const { base } = splitPunct(text);
      const reading = KANJI_RE.test(base) ? readings.get(base) ?? KANA_READINGS[base] : undefined;
      return {
        id: target.length + index,
        plain: text,
        kana: reading && reading !== base ? reading : undefined,
        distractor: true,
      };
    }),
  ];
  const seed = hashText(`${sentence.translation}|${nonce}|${target.map((t) => t.plain).join("")}`);
  const tray = seededShuffle(
    all.map((tile) => tile.id),
    seed,
  );
  return { target, all, tray };
}

/* ------------------------------------------------------------------ */
/*  Kosakata untuk petunjuk                                            */
/* ------------------------------------------------------------------ */

const EXTRA_GLOSSARY: Record<string, string> = {
  ミラー: "Miller",
  サントス: "Santos",
  ワット: "Wat",
  田中: "Tanaka",
  山田: "Yamada",
  木村: "Kimura",
  ブラジル: "Brasil",
  ブラジル人: "orang Brasil",
  インドネシア: "Indonesia",
  インドネシア人: "orang Indonesia",
  日本人: "orang Jepang",
  東京大学: "Universitas Tokyo",
  IMC: "nama perusahaan",
  大学生: "mahasiswa",
  看護師: "perawat",
  彼女: "dia (perempuan)",
  社員: "karyawan",
  銀行: "bank",
  何歳: "berapa umur",
  歳: "tahun (penghitung umur)",
  十歳: "10 tahun",
  十五歳: "15 tahun",
  二十五歳: "25 tahun",
  四十五歳: "45 tahun",
  妹: "adik perempuan",
  弟: "adik laki-laki",
  姉: "kakak perempuan",
  お兄さん: "kakak laki-laki",
  父: "ayah",
  母: "ibu",
  子ども: "anak",
  はい: "ya",
  いいえ: "tidak",
  そう: "begitu / benar",
  そうです: "ya, benar begitu",
};

const PARTICLE_MEANING: Record<string, string> = {
  は: "partikel topik (dibaca wa)",
  も: "juga (partikel)",
  の: "partikel penghubung 'dari / milik'",
  か: "partikel tanya",
  です: "penutup kalimat sopan",
  じゃありません: "bukan (sopan)",
  ではありません: "bukan (lebih formal)",
};

function buildMeaningDict(vocab: LearningBabData["vocab"]): Map<string, string> {
  const dict = new Map<string, string>();
  for (const item of vocab ?? []) {
    const key = item.kanji.replace(/^～|～$/g, "");
    if (key && !dict.has(key)) dict.set(key, item.meaning);
    if (item.kana && !dict.has(item.kana)) dict.set(item.kana, item.meaning);
  }
  for (const [key, value] of Object.entries(EXTRA_GLOSSARY)) {
    if (!dict.has(key)) dict.set(key, value);
  }
  return dict;
}

function resolveWordMeaning(dict: Map<string, string>, word: string): string | undefined {
  const direct = dict.get(word);
  if (direct) return direct;
  if (word.endsWith("さん")) {
    const base = word.slice(0, -2);
    const baseMeaning = dict.get(base);
    if (baseMeaning) return `${baseMeaning} + さん`;
  }
  if (word.endsWith("人")) {
    const base = word.slice(0, -1);
    const baseMeaning = dict.get(base);
    if (baseMeaning) return `orang ${baseMeaning}`;
  }
  return undefined;
}

type GlossaryEntry = { word: string; kana?: string; role?: GrammarRole; meaning: string; color?: number };

function buildGlossary(
  target: Token[],
  vocab: LearningBabData["vocab"],
  colorByWord?: Map<string, number>,
): GlossaryEntry[] {
  const dict = buildMeaningDict(vocab);
  const entries: GlossaryEntry[] = [];
  const seen = new Set<string>();
  for (const tile of target) {
    const word = splitPunct(tile.plain).base;
    if (!word || seen.has(word)) continue;
    const meaning = PARTICLE_MEANING[word] ?? resolveWordMeaning(dict, word);
    if (meaning) {
      seen.add(word);
      entries.push({ word, kana: tile.kana, role: tile.role, meaning, color: colorByWord?.get(word) });
    }
  }
  return entries;
}

/* ------------------------------------------------------------------ */
/*  Susunan item satu sesi (1 pola)                                    */
/* ------------------------------------------------------------------ */

type SessionItem =
  | { kind: "conj"; forms: ConjFormId[]; label: string; hint: string }
  | { kind: "ref"; lesson: ReferenceLesson }
  | { kind: "intro"; sentence: PracticeSentence; examples: PracticeSentence[] }
  | { kind: "arrange"; sentence: PracticeSentence; caption: string; review?: boolean }
  | { kind: "translate"; sentence: PracticeSentence; caption: string; review?: boolean }
  | { kind: "choice"; sentence: PracticeSentence; options: string[]; caption: string; review?: boolean };

function buildChoiceOptions(sentence: PracticeSentence, pool: PracticeSentence[]): string[] {
  const correct = sentence.translation;
  const others = Array.from(new Set(pool.map((item) => item.translation).filter((text) => text !== correct)));
  const picked = seededShuffle(others, hashText(`${correct}|opesi`)).slice(0, 3);
  return seededShuffle([correct, ...picked], hashText(`${correct}|opsi`));
}

/* Contoh kalimat di data kurikulum dipakai sebagai cadangan bila bank latihan
   belum memuat pola ini (mis. bab yang belum punya bank kalimat). */
function sentenceFromExample(example: { kanji?: string; id?: string; translation?: string }): PracticeSentence | null {
  const raw = (example.kanji ?? "").trim();
  const translation = (example.id ?? example.translation ?? "").trim();
  if (!raw || !translation) return null;
  return { segments: [{ text: raw }], translation };
}

function exampleSentences(grammar: LearningBabData["grammar"][number] | undefined): PracticeSentence[] {
  const out: PracticeSentence[] = [];
  for (const example of grammar?.examples ?? []) {
    // Pasangan perubahan bentuk ("待ちます → 待って") hanya untuk penjelasan,
    // bukan kalimat latihan.
    if (example.kanji?.includes("→") || example.id?.includes("→")) continue;
    const sentence = sentenceFromExample(example);
    if (sentence && !out.some((item) => item.translation === sentence.translation)) out.push(sentence);
  }
  return out;
}

/* Bab kosakata N3 (tanpa grammar) dijalankan dengan alur sesi yang sama:
   tiap kelompok kosakata dipetakan menjadi satu "pola" agar kepala bab, contoh
   berwarna, latihan susun/pilih arti, progres, dan kuis tetap bekerja. */
function buildVocabGrammar(babData: LearningBabData): LearningGrammarEntry[] {
  const entries: LearningGrammarEntry[] = (babData.vocabLessons ?? []).map((lesson) => {
    const pattern = lesson.sentencePatterns?.[0];
    return {
      pattern: lesson.title,
      displayPattern: pattern ? `${lesson.title} — ${pattern.title}` : lesson.title,
      meaning: lesson.title,
      explanation: pattern?.explanation ?? lesson.explanation,
      formula: pattern?.formula ?? lesson.focusWords.join(" / "),
      examples: (lesson.examples ?? []).map((example) => ({
        kanji: example.kanji,
        translation: example.translation,
      })),
    };
  });
  const extra = babData.sentencePatterns ?? [];
  if (extra.length) {
    entries.push({
      pattern: "Pola kalimat tambahan",
      displayPattern: "Pola kalimat tambahan — Terapkan kosakata dalam pola baru",
      meaning: "Pola kalimat tambahan",
      explanation: "Terapkan kosakata bab ini dalam pola kalimat tambahan.",
      formula: "",
      examples: extra
        .filter((pattern) => pattern.example && pattern.translation)
        .map((pattern) => ({
          kanji: pattern.example as string,
          translation: pattern.translation as string,
        })),
    });
  }
  return entries;
}

/* Pengenalan awal Bab 1 selalu dimulai dari perkenalan diri (nama), baru profesi dll. */
const BAB1_SELF_INTRO: PracticeSentence = {
  segments: [
    { text: "<ruby>私<rt>わたし</rt></ruby>は", role: "topic" },
    { text: "ミラー", role: "predicate" },
    { text: "です。", role: "polite" },
  ],
  translation: "Nama saya Miller.",
  distractors: ["学生"],
};

function buildSessionItems(
  bab: number,
  patternIndex: number,
  bank: Record<string, PracticeSentence[]> | null,
  grammarEntry: LearningBabData["grammar"][number] | undefined,
  pool: PracticeSentence[],
): SessionItem[] {
  let list = bank?.[`${bab}:${patternIndex}`] ?? [];
  if (list.length < 5) {
    // Lengkapi dari contoh grammar bab ini supaya sesi tetap punya cukup kalimat.
    const extras = exampleSentences(grammarEntry).filter(
      (sentence) => !list.some((item) => item.translation === sentence.translation),
    );
    list = [...list, ...extras];
  }
  if (bab === 1 && patternIndex === 0 && !list.some((item) => item.translation === BAB1_SELF_INTRO.translation)) {
    list = [BAB1_SELF_INTRO, ...list];
  }
  if (!list.length) return [];
  const at = (index: number) => list[index % list.length];
  const choicePool = pool.some((item) => item.translation !== at(3).translation) ? pool : list;
  const choicePoolLate = pool.some((item) => item.translation !== at(4).translation) ? pool : list;
  // Contoh tambahan di kartu materi: dua kalimat lain dari daftar yang sama.
  // list[1] (kalimat di kepala materi) dilewati supaya tidak tampil dobel.
  const examples: PracticeSentence[] = [];
  for (const index of [2, 3, 4, 5, 6, 1]) {
    const candidate = at(index);
    if (candidate.translation === at(0).translation) continue;
    if (examples.some((item) => item.translation === candidate.translation)) continue;
    examples.push(candidate);
    if (examples.length >= 2) break;
  }
  // Sesi khusus cara mengubah bentuk kata kerja, baru sesi materi.
  const conjLesson = getConjugationLesson(bab, patternIndex);
  const conjItem: SessionItem[] = conjLesson
    ? [{ kind: "conj", forms: conjLesson.forms, label: conjLesson.label, hint: conjLesson.hint }]
    : [];
  const refLesson = getReferenceLesson(bab, patternIndex);
  const refItem: SessionItem[] = refLesson ? [{ kind: "ref", lesson: refLesson }] : [];
  return [
    ...conjItem,
    ...refItem,
    { kind: "intro", sentence: at(0), examples },
    { kind: "arrange", sentence: at(0), caption: "Rangkai kartu kata jadi kalimat" },
    { kind: "arrange", sentence: at(1), caption: "Sekarang coba kalimat lain" },
    { kind: "translate", sentence: at(2), caption: "Rangkai kartu kata jadi kalimat" },
    { kind: "choice", sentence: at(3), options: buildChoiceOptions(at(3), choicePool), caption: "Pilih arti yang tepat" },
    {
      kind: "arrange",
      sentence: at(1),
      caption: "Ulangan — susun lagi kalimatnya",
      review: true,
    },
    {
      kind: "choice",
      sentence: at(4),
      options: buildChoiceOptions(at(4), choicePoolLate),
      caption: "Ulangan — pilih arti yang tepat",
      review: true,
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  Komponen kecil                                                     */
/* ------------------------------------------------------------------ */

/* Warna netral untuk partikel, penutup sopan, dan pengecoh. */
const NEUTRAL_TONE = "var(--ls-mut)";

/* Romaji sebagai alat bantu baca (default mati, bisa dinyalakan dari nav sesi). */
const RomajiContext = createContext(false);

const ROMAJI_STORAGE_KEY = "fude:lesson-romaji";
// Petunjuk "Coba!" pada tombol Romaji hanya tampil sampai pertama kali diklik.
const ROMAJI_HINT_KEY = "fude:romaji-hint-seen";

type RubyPart = { text: string; reading?: string };

/**
 * Pecah kata ber-kanji + bacaannya jadi bagian-bagian sejajar okurigana:
 * 会った / あった → [{会, あ}, {った}] ; お母さん / おかあさん → [{お}, {母, かあ}, {さん}].
 * Deretan kanji berdampingan (勉強, 今日) tetap satu bagian. Kalau bacaan dan
 * tulisannya tidak cocok, kembalikan null supaya pemanggil pakai ruby utuh.
 */
function splitRubyParts(base: string, reading: string): RubyPart[] | null {
  if (!base || !reading) return null;
  const segments: { text: string; kanji: boolean }[] = [];
  for (const char of base) {
    const kanji = KANJI_RE.test(char);
    const last = segments[segments.length - 1];
    if (last && last.kanji === kanji) last.text += char;
    else segments.push({ text: char, kanji });
  }
  if (!segments.some((segment) => segment.kanji)) return null;

  // Samakan katakana dengan hiragana untuk mencocokkan jangkar (口コミ / くちこみ).
  const anchorText = (text: string) => {
    let out = "";
    for (const char of text) {
      const code = char.charCodeAt(0);
      out += code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : char;
    }
    return out;
  };

  const parts: RubyPart[] = [];
  const walk = (segIndex: number, readIndex: number): boolean => {
    if (segIndex === segments.length) return readIndex === reading.length;
    const segment = segments[segIndex];
    if (!segment.kanji) {
      if (!reading.startsWith(anchorText(segment.text), readIndex)) return false;
      parts.push({ text: segment.text });
      if (walk(segIndex + 1, readIndex + segment.text.length)) return true;
      parts.pop();
      return false;
    }
    // Bagian kanji boleh sepanjang apa pun (minimal 1 mora); bagian kana
    // berikutnya yang jadi jangkar batasnya.
    for (let end = readIndex + 1; end <= reading.length; end += 1) {
      parts.push({ text: segment.text, reading: reading.slice(readIndex, end) });
      if (walk(segIndex + 1, end)) return true;
      parts.pop();
    }
    return false;
  };
  return walk(0, 0) ? parts : null;
}

/**
 * Satu token kalimat. Bab 1–9 (mode pemula): kana jadi teks utama, kanji jadi
 * "furigana" kecil di atasnya (mis. わたし dengan 私 kecil di atasnya).
 * Bab 10 ke atas: kanji jadi teks utama dengan kana kecil di atasnya.
 * Furigana dipasang per bagian: 会った → 会(あ) + った, bukan 会った(あった) utuh.
 */
function TokenText({ token, kanaFirst, stage }: { token: { plain: string; kana?: string }; kanaFirst: boolean; stage?: KanjiStage }) {
  if (!token.kana) return <>{token.plain}</>;
  const { base, punct } = splitPunct(token.plain);
  const kanjiMain = stage ? showKanjiFor(stage, base) : !kanaFirst;
  const parts = splitRubyParts(base, token.kana);
  let body: ReactNode;
  if (parts) {
    body = parts.map((part, index) => {
      if (!part.reading) {
        return (
          <span key={index} className="ls-plain">
            {part.text}
          </span>
        );
      }
      return kanjiMain ? (
        <ruby key={index} className="ls-ruby">
          {part.text}
          <rt>{part.reading}</rt>
        </ruby>
      ) : (
        <ruby key={index} className="ls-ruby">
          {part.reading}
          <rt>{part.text}</rt>
        </ruby>
      );
    });
  } else {
    body = kanjiMain ? (
      <ruby className="ls-ruby">
        {base}
        <rt>{token.kana}</rt>
      </ruby>
    ) : (
      <ruby className="ls-ruby">
        {token.kana}
        <rt>{base}</rt>
      </ruby>
    );
  }
  return (
    <>
      <span className="ls-token" data-ls-word={base} data-ls-kana={token.kana}>
        {body}
      </span>
      {punct ? <span className="ls-punct">{punct}</span> : null}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Romaji alat bantu baca                                             */
/* ------------------------------------------------------------------ */

const ROMAJI_PUNCT: Record<string, string> = {
  "。": ".",
  "、": ",",
  "！": "!",
  "？": "?",
  "「": '"',
  "」": '"',
  "『": '"',
  "』": '"',
};

function fallbackTokenRomaji(token: Token): { latin: string; trailing: string } {
  const { base, punct } = splitPunct(token.plain);
  const reading = KANJI_RE.test(base) ? token.kana ?? KANA_READINGS[base] : base;
  let latin = "";
  if (reading) {
    if (base === "は") latin = "wa";
    else if (base === "へ") latin = "e";
    else if (base === "を") latin = "o";
    else latin = kanaToRomaji(reading);
  }
  let trailing = "";
  for (const char of punct) trailing += ROMAJI_PUNCT[char] ?? "";
  return { latin, trailing };
}

function fallbackRomaji(tokens: Token[]): string {
  const out: string[] = [];
  for (const token of tokens) {
    const { latin, trailing } = fallbackTokenRomaji(token);
    if (latin) out.push(latin);
    if (!trailing) continue;
    if (/^[.,!?]+$/u.test(trailing) && out.length > 0) out[out.length - 1] += trailing;
    else out.push(trailing);
  }
  return out.join(" ");
}

/** Kata majemuk yang tetap satu token di kartu kata, tetapi romajinya dipisah per kata. */
const ROMAJI_SPLIT_COMPOUNDS: Record<string, RubyPart[]> = {
  東京大学: [
    { text: "東京", reading: "とうきょう" },
    { text: "大学", reading: "だいがく" },
  ],
};

/** Romaji satu kalimat dari token: utamakan Segmenter + bacaan ruby (partikel は→wa, へ→e, を→o). */
function sentenceRomaji(tokens: Token[]): string {
  if (!tokens.length) return "";
  const lexicon = getLessonIdKeywords();
  let surface = "";
  const rubySpans: RomajiRubySpan[] = [];
  let prevBase = "";
  for (const token of tokens) {
    const { base, punct } = splitPunct(token.plain);
    // 働き + たい, 食べ + たい: auxiliar keinginan menempel pada batang verba.
    const progressiveAux = PROGRESSIVE_JOIN_RE.test(base);
    const progressiveJoin =
      progressiveAux &&
      // 二人 います / 何人 います: kata benda + います tidak disatukan.
      (/^(?:て|で)/u.test(base) || /[てで]$/u.test(prevBase));
    const joinAux =
      (DESIRE_AUX_RE.test(base) || progressiveJoin || POLITE_JOIN_RE.test(base)) &&
      prevBase !== "" &&
      !SMART_PARTICLES.has(prevBase) &&
      !SMART_FUNCTION.has(prevBase) &&
      !ATTACHED_WORDS.has(prevBase);
    const joinAfterPlease = POLITE_JOIN_RE.test(base) && (prevBase.endsWith("ください") || prevBase === "くださいませ");
    const joinAdjSuffix =
      /^(?:やすい|にくい|やすかった|にくかった|やすく|にくく|やすくて|にくくて)$/u.test(base) ||
      (base === "ない" && /(?:やすく|にくく|よく|わるく)$/u.test(prevBase)) ||
      (prevBase === "つい" && base.startsWith("てい"));
    // Lanjutan okurigana/aux setelah kata berkanji (行か + なければ, 近づけ + る,
    // 覚えに + くい, 来 + なくて) disatukan di surface; Segmenter yang memisahkan
    // kata dengan benar. Kata benda kanji (日曜日 + なのに) tetap diberi spasi.
    const kanaContinuation =
      /^[\u3040-\u309f]+$/u.test(base) &&
      KANJI_RE.test(prevBase) &&
      (/[\u3040-\u309f]$/u.test(prevBase) || prevBase.length === 1) &&
      !(/だ$/u.test(prevBase) && /^し/u.test(base)) &&
      (base.length === 1 ||
        /^(?:っ|なく|ない|なかった|なければ|くい|にく|やす|すぎ|ざる|せる|れる|られる|させる)/u.test(base));
    const joinKanaRun =
      kanaContinuation ||
      (prevBase === "おい" && /^しそう/u.test(base)) ||
      (prevBase === "や" && /^んだら/u.test(base)) ||
      (prevBase === "な" && /^(?:あ+|のに|ので|のだ|んだ|んです)/u.test(base));
    if (surface && !joinAux && !joinAfterPlease && !joinAdjSuffix && !joinKanaRun) surface += " ";
    if (token.kana && KANJI_RE.test(base)) {
      // Kata berkanji berakhiran okurigana (忙しかった, 明るくて, 食べたく) dibaca
      // utuh dari bacaan token; tanpa ini Segmenter memotong "isoga shikatta".
      // Pengecualian: verba する (benkyou shimasu), progresif (sunde imasu),
      // honorifik (tanaka san), kopula だ (shizuka da), dan sambungan kana.
      const kanaTail = token.kana;
      const suruVerb =
        (base.length > 2 && base.endsWith("する")) ||
        (base.length > 1 && base.endsWith("し") && lexicon.has(base.slice(0, -1) + "する")) ||
        jpDictionaryForms(base).some(
          (form) => form !== base && form.endsWith("する") && lexicon.has(form),
        );
      const progressiveTail =
        /(?:て|で)(?:います|いる|いた|いました|いません|いなかった|いて|おく|おいた|しまう|しまった|しまいました|みる|みた|ください|くださいませ|ほしい)$/u.test(base);
      const honorificTail = /(?:さん|ちゃん|くん|様|さま)$/u.test(base);
      const copulaTail = /(?<!ん)だ$/u.test(base);
      const fullWordSpan =
        !joinKanaRun &&
        /[\u3040-\u309f]$/u.test(base) &&
        !suruVerb &&
        !progressiveTail &&
        !honorificTail &&
        !copulaTail;
      const parts =
        ROMAJI_SPLIT_COMPOUNDS[base] ??
        (fullWordSpan || /せざ$/u.test(base) ? [{ text: base, reading: kanaTail }] : null) ??
        splitRubyParts(base, kanaTail) ??
        [{ text: base, reading: kanaTail }];
      parts.forEach((part) => {
        // Okurigana (育てられている → 育(そだ) + てられている) menyatu dengan kanji;
        // spasi di sini bikin romaji terpotong ("soda terarete", "chiga i").
        const start = surface.length;
        surface += part.text;
        if (part.reading) rubySpans.push({ start, end: surface.length, reading: part.reading });
      });
      surface += punct;
    } else if (/^[\u3040-\u309f\u30a0-\u30ffー]+$/u.test(base)) {
      const hiragana = /[\u3040-\u309f]/u.test(base);
      const katakana = /[\u30a0-\u30ff]/u.test(base);
      const grammarPattern = /^(?:かどうか|かしら|でしょうか|ので|のに)/u.test(base);
      const contentWord =
        !ATTACHED_WORDS.has(base) &&
        !SMART_PARTICLES.has(base) &&
        !grammarPattern &&
        base.length >= 3 &&
        (!lexicon.has(base) ||
          /^(?:やすい|やすく|やすかった|やすくて|にくい|にくく|にくかった|にくくて)$/u.test(base)) &&
        !/(?:て|で)(?:います|いる|いた|いました|いません|いなかった|いて|いますか|いましたか|いましょう|いれば|いるか)$/u.test(base) &&
        base !== "わけではない" &&
        base !== "おきに" &&
        jpDictionaryForms(base).some(
          (form) =>
            form !== base &&
            lexicon.has(form) &&
            !/(?:ます|です|でした|ません|ました)$/u.test(form),
        );
      const grammarWord =
        !contentWord &&
        (base.length < 3 ||
          SMART_WORDS.includes(base) ||
          ATTACHED_WORDS.has(base) ||
          SMART_FUNCTION.has(base) ||
          grammarPattern);
      if (hiragana && katakana) {
        // Kata campur katakana + hiragana (メモします) dipecah per jenis aksara
        // supaya terbaca memo shimasu, bukan memoshimasu.
        const runs: string[] = [];
        let current = "";
        let currentType: "h" | "k" | "" = "";
        for (const ch of base) {
          const type: "h" | "k" | "" = /[\u30a0-\u30ff]/u.test(ch) ? "k" : ch === "ー" ? currentType : "h";
          if (current && type !== currentType) {
            runs.push(current);
            current = "";
          }
          current += ch;
          currentType = type || currentType;
        }
        if (current) runs.push(current);
        runs.forEach((run, index) => {
          if (index > 0) surface += " ";
          const start = surface.length;
          surface += run;
          rubySpans.push({ start, end: surface.length, reading: run });
        });
        surface += punct;
      } else if (hiragana && !grammarWord && !joinKanaRun) {
        // Token hiragana utuh (ひかない, かぶります) dibaca sebagai satu kata,
        // bukan dipecah Segmenter jadi hi ka nai. Lanjutan okurigana yang
        // menyatu dengan token sebelumnya dibiarkan polos agar tidak terpotong.
        const start = surface.length;
        surface += base;
        rubySpans.push({ start, end: surface.length, reading: base });
        surface += punct;
      } else {
        surface += token.plain;
      }
    } else {
      surface += token.plain;
    }
    prevBase = base;
  }
  try {
    const result = romanizeJapaneseSource({ surface, rubySpans });
    if (result) return result;
  } catch {
    /* jatuh ke romaji per token */
  }
  return fallbackRomaji(tokens);
}

/** Romaji untuk satu kata di daftar kosakata. */
function wordRomaji(word: string, kana?: string): string {
  const { base } = splitPunct(word);
  if (!base) return "";
  const reading = KANJI_RE.test(base) ? kana ?? KANA_READINGS[base] : base;
  if (!reading) return "";
  return kanaToRomaji(reading);
}

/* ------------------------------------------------------------------ */
/*  Warna per kata: tiap kata Jepang & arti pasangannya punya warna    */
/*  sendiri, supaya arti bisa dibaca dari pasangan warnanya.           */
/* ------------------------------------------------------------------ */

const WORD_COLOR_VARS = [
  "var(--ls-p1)",
  "var(--ls-p2)",
  "var(--ls-p3)",
  "var(--ls-p4)",
  "var(--ls-p5)",
  "var(--ls-p6)",
];

function wordColor(index: number | null | undefined): string | undefined {
  if (index == null || index < 0) return undefined;
  return WORD_COLOR_VARS[index % WORD_COLOR_VARS.length];
}

/* ------------------------------------------------------------------ */
/*  Kamus padanan Jepang → Indonesia untuk pewarnaan pasangan kata    */
/* ------------------------------------------------------------------ */

/* Kata isi (benda, verba, adjektiva, angka, nama) diambil dari tabel hasil
   generate: lib/lesson-id-keywords.ts (scripts/generate-lesson-id-keywords.mjs).
   Bentuk sopan/inflektif di kalimat (食べました, 行った, 読める, 静かじゃありませんでした, …)
   dinormalkan dulu ke bentuk kamus oleh jpDictionaryForms. */
type JpFormsEntry = { main: string[]; all: string[] };
const JP_FORMS_CACHE = new Map<string, JpFormsEntry>();
let JP_MAX_KEY_LEN = 0;

function jpMaxKeyLen(): number {
  if (!JP_MAX_KEY_LEN) {
    let max = 1;
    for (const key of getLessonIdKeywords().keys()) {
      if (key.length > max) max = key.length;
    }
    JP_MAX_KEY_LEN = Math.min(max, 12);
  }
  return JP_MAX_KEY_LEN;
}

const MASU_STEM_ROW: Record<string, string> = {
  き: "く", ぎ: "ぐ", し: "す", ち: "つ", に: "ぬ", ひ: "ふ", び: "ぶ", み: "む", り: "る",
  い: "う", え: "う", け: "く", げ: "ぐ", せ: "す", て: "つ", ね: "ぬ", へ: "ふ", べ: "ぶ", め: "む", れ: "る",
};
const GODAN_NEGATIVE_ROW: Record<string, string> = {
  か: "く", が: "ぐ", さ: "す", た: "つ", な: "ぬ", ば: "ぶ", ま: "む", ら: "る", わ: "う",
};
const E_ROW_ROW: Record<string, string> = {
  え: "う", け: "く", げ: "ぐ", せ: "す", て: "つ", ね: "ぬ", へ: "ふ", べ: "ぶ", め: "む", れ: "る",
};
const I_ROW_ROW: Record<string, string> = {
  い: "う", き: "く", ぎ: "ぐ", し: "す", ち: "つ", に: "ぬ", ひ: "ふ", び: "ぶ", み: "む", り: "る",
};
const TE_TA_FORMS: [string, string[]][] = [
  ["って", ["う", "つ", "る", "く"]], ["んで", ["む", "ぶ", "ぬ"]], ["いて", ["く"]], ["いで", ["ぐ"]], ["して", ["す", "する"]],
  ["った", ["う", "つ", "る", "く"]], ["んだ", ["む", "ぶ", "ぬ"]], ["いた", ["く"]], ["いだ", ["ぐ"]], ["した", ["す", "する"]],
];
const VOLITIONAL_ROW: Record<string, string> = {
  お: "う", こ: "く", ご: "ぐ", そ: "す", と: "つ", の: "ぬ", ぼ: "ぶ", も: "む", ろ: "る",
};
const HONORIFIC_SUFFIXES = ["さん", "ちゃん", "くん", "様"];

/* Bentuk tak beraturan yang tidak bisa diturunkan dari aturan akhiran. */
const JP_IRREGULAR: Record<string, string[]> = {
  感じ: ["感じる"],
  行った: ["行く"], 行って: ["行く"], いった: ["行く"], いって: ["行く"],
  来た: ["来る"], 来て: ["来る"], きた: ["来る"], きて: ["来る"],
  来よう: ["来る"], こよう: ["来る"], 来い: ["来る"], こい: ["来る"],
  した: ["する"], して: ["する"], しない: ["する"], しなかった: ["する"],
  しよう: ["する"], したら: ["する"], すれば: ["する"], される: ["する"], された: ["する"],
  させた: ["する"], させて: ["する"], させる: ["する"], させます: ["する"], させました: ["する"],
};
const CAUSATIVE_TAILS = "ます|ました|ません|ませんでした|ていました|ています|ていた|ている|て|た|る|れば|よう|ない|なかった|られました|られます|られた|られて|られる";
const CAUSATIVE_RE = new RegExp(`^(.*?)させ(?:${CAUSATIVE_TAILS})?$`, "u");
const GODAN_CAUSATIVE_RE = new RegExp(`^(.*?)([わかがさただなばまら])せ(?:${CAUSATIVE_TAILS})?$`, "u");
const ICHIDAN_PASSIVE_RE = new RegExp(`^(.*?)られ(?:${CAUSATIVE_TAILS})?$`, "u");
const GODAN_PASSIVE_RE = new RegExp(`^(.*?)([わかがさただなばまら])れ(?:${CAUSATIVE_TAILS})?$`, "u");

/** Kandidat bentuk kamus dari satu kata Jepang (hasil: teks asli dulu, lalu bentuk kamus).
    Bentuk dari aturan E/I-row (bagian paling spekulatif, mis. わたし → わたす) dipisah di `spec`
    agar penggabungan arti hanya memakai bentuk yang benar-benar turunan (main). */
function jpFormsEntry(text: string): JpFormsEntry {
  const cached = JP_FORMS_CACHE.get(text);
  if (cached) return cached;
  const forms: string[] = [];
  const spec = new Set<string>();
  const add = (value: string) => {
    if (value && !forms.includes(value)) forms.push(value);
  };
  const addSpec = (value: string) => {
    if (!value || forms.includes(value)) return;
    forms.push(value);
    spec.add(value);
  };
  const process = (t: string) => {
    if (!t) return;
    add(t);
    const irregular = JP_IRREGULAR[t];
    if (irregular) for (const form of irregular) add(form);
    // Progresif: 書いています → 書いて → 書く, 勉強しています → 勉強して → 勉強する,
    // 貯めています → 貯めて → 貯める.
    for (const tail of [
      "ていませんでした", "ていました", "ています", "ていない", "ていなかった",
      "ていて", "ていれば", "ている", "てる",
    ]) {
      if (t.length > tail.length && t.endsWith(tail)) {
        const teForm = t.slice(0, t.length - tail.length + 1);
        add(teForm + "ます");
        process(teForm);
      }
    }
    // Bentuk keinginan: 働きたい → 働き → 働く, 食べたくない → 食べ → 食べる.
    for (const suffix of ["たくなかった", "たかった", "たくない", "たくて", "たいです", "たい", "たく"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        if (stem.endsWith("し")) add(stem.slice(0, -1) + "する");
        else if (stem === "来" || stem === "き") add("来る");
        else {
          add(stem + "る");
          const row = MASU_STEM_ROW[stem.slice(-1)];
          if (row) add(stem.slice(0, -1) + row);
        }
      }
    }
    // Kausatif: 読ませました → 読む, 習わせています → 習う, 出張させます → 出張する.
    const causative = t.match(CAUSATIVE_RE);
    if (causative && causative[1]) {
      add(causative[1] + "する");
      add(causative[1] + "る");
    }
    const godanCausative = t.match(GODAN_CAUSATIVE_RE);
    if (godanCausative && godanCausative[1] !== undefined) {
      const ending = GODAN_NEGATIVE_ROW[godanCausative[2]];
      if (ending) {
        add(godanCausative[1] + ending);
        // Kausatif-passif: 書かされました → 書く.
        const prefixLast = godanCausative[1].slice(-1);
        const prefixRow = GODAN_NEGATIVE_ROW[prefixLast];
        if (godanCausative[1].length >= 1 && prefixRow) add(godanCausative[1].slice(0, -1) + prefixRow);
      }
    }
    // Passif: 褒められました → 褒める, 招待されました → 招待する, 書かれた → 書く, 言われました → 言う.
    const ichidanPassive = t.match(ICHIDAN_PASSIVE_RE);
    if (ichidanPassive && ichidanPassive[1]) {
      add(ichidanPassive[1] + "る");
      add(ichidanPassive[1] + "する");
    }
    const godanPassive = t.match(GODAN_PASSIVE_RE);
    if (godanPassive && godanPassive[1]) {
      const ending = GODAN_NEGATIVE_ROW[godanPassive[2]];
      if (ending) add(godanPassive[1] + ending);
    }
    for (const suffix of HONORIFIC_SUFFIXES) {
      if (t.length > suffix.length + 1 && t.endsWith(suffix)) add(t.slice(0, -suffix.length));
    }
    if (t.length > 2 && (t.endsWith("です") || t.endsWith("だ") || t.endsWith("である"))) {
      const stem = t.replace(/(です|である|だ)$/u, "");
      add(stem);
      process(stem);
      return;
    }
    // na-adjektiva / kata benda: negatif, lampau, bentuk -te, pengandaian.
    for (const suffix of [
      "じゃありませんでした", "ではありませんでした", "じゃなかった", "ではなかった",
      "じゃありません", "ではありません", "じゃなくて", "ではなくて",
      "じゃない", "ではない", "でした", "だった", "ならば", "なら",
    ]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        add(stem);
        process(stem);
      }
    }
    // adjektiva -i: 寒かった → 寒い, 高くない → 高い, 高くて → 高い.
    for (const suffix of ["くありませんでした", "くありません", "くなかった", "くない", "くて", "ければ", "かった"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) add(t.slice(0, -suffix.length) + "い");
    }
    // bentuk sopan: 食べました → 食べる, 行きました → 行く, 話せます → 話せる → 話す.
    for (const suffix of ["ませんでした", "ましょう", "まして", "ました", "ません", "ます"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        add(stem + "ます");
        if (stem === "し") add("する");
        else if (stem === "来" || stem === "き") add("来る");
        else if (stem.endsWith("し")) {
          // verba する: 安心しました → 安心する, 勉強しました → 勉強する.
          add(stem.slice(0, -1) + "する");
        } else {
          add(stem + "る");
          const row = MASU_STEM_ROW[stem.slice(-1)];
          if (row) add(stem.slice(0, -1) + row);
          if (stem.endsWith("られ")) add(stem.slice(0, -1) + "る");
        }
      }
    }
    // bentuk -te / -ta: 食べた → 食べる, 行って → 行く, 飲んだ → 飲む.
    for (const [suffix, endings] of TE_TA_FORMS) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        for (const ending of endings) add(stem + ending);
      }
    }
    if (t.length > 2 && (t.endsWith("て") || t.endsWith("で"))) add(t.slice(0, -1) + "る");
    if (t.length > 2 && t.endsWith("た")) {
      add(t.slice(0, -1) + "る");
      add(t.slice(0, -1) + "だ");
    }
    if (t.length > 2 && t.endsWith("だ")) add(t.slice(0, -1) + "る");
    // bentuk ringkas: 食べちゃった → 食べる, 飲んじゃった → 飲む.
    if (t.length > 4 && t.endsWith("ちゃった")) add(t.slice(0, -4) + "る");
    if (t.length > 4 && t.endsWith("ちゃう")) add(t.slice(0, -3) + "る");
    if (t.length > 4 && t.endsWith("じゃった")) {
      const stem = t.slice(0, -4);
      if (stem.endsWith("ん")) for (const ending of ["む", "ぶ", "ぬ"]) add(stem.slice(0, -1) + ending);
      if (stem.endsWith("し")) add(stem + "する");
    }
    // bentuk negatif: 行かない → 行く, 食べない → 食べる, しない → する, 来ない → 来る.
    for (const suffix of ["なかった", "ない"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        if (stem.endsWith("し")) add(stem.slice(0, -1) + "する");
        else {
          add(stem + "る");
          const row = GODAN_NEGATIVE_ROW[stem.slice(-1)];
          if (row) add(stem.slice(0, -1) + row);
        }
        if (stem === "し") add("する");
        if (stem === "こ" || stem === "来" || stem === "き") add("来る");
      }
    }
    // bentuk kamus: 読める → 読む, 急げ → 急ぐ, 逃げる, 食べ(ます) → 食べる, 買い → 買う, 帰らせ → 帰る.
    if (t.length >= 2) {
      const last = t.slice(-1);
      const stem = t.slice(0, -1);
      if (last === "く") addSpec(stem + "い");
      if (E_ROW_ROW[last]) {
        addSpec(stem + "る");
        addSpec(stem + E_ROW_ROW[last]);
        if (last === "せ") addSpec(stem + "する");
      }
      if (I_ROW_ROW[last]) {
        addSpec(stem + "る");
        addSpec(stem + I_ROW_ROW[last]);
      }
    }
    // bentuk ajakan: 帰ろう → 帰る, 行こう → 行く, 飲もう → 飲む, しよう → する, 食べよう → 食べる.
    if (t.length > 2 && t.endsWith("う")) {
      const before = t.slice(-2, -1);
      if (t.endsWith("しよう")) add(t.slice(0, -3) + "する");
      else if (VOLITIONAL_ROW[before]) add(t.slice(0, -2) + VOLITIONAL_ROW[before]);
      if (t.endsWith("よう")) {
        const volitionalStem = t.slice(0, -2);
        // のよう (seperti) bukan bentuk volisional dari のる.
        if (volitionalStem && !(volitionalStem.length === 1 && SMART_PARTICLES.has(volitionalStem))) {
          add(volitionalStem + "る");
        }
      }
    }
    // bentuk pengandaian: あれば → ある, 行けば → 行く, 押せば → 押す, すれば → する.
    if (t.length > 2 && t.endsWith("ば")) {
      const before = t.slice(-2, -1);
      if (before === "れ" && t.endsWith("すれば")) add(t.slice(0, -3) + "する");
      else if (E_ROW_ROW[before]) add(t.slice(0, -2) + E_ROW_ROW[before]);
    }
  };
  process(text);
  const entry: JpFormsEntry = { main: forms.filter((form) => !spec.has(form)), all: forms };
  if (JP_FORMS_CACHE.size > 8000) JP_FORMS_CACHE.clear();
  JP_FORMS_CACHE.set(text, entry);
  return entry;
}

function jpDictionaryForms(text: string): string[] {
  return jpFormsEntry(text).all;
}

function jpMainDictionaryForms(text: string): string[] {
  return jpFormsEntry(text).main;
}

/* Bentuk potensial (話せます, 読めます, 行けます, 食べられます) berpasangan dengan "bisa/dapat". */
const E_ROW_KANA_RE = /[えけげせぜてでねへべめれ]/u;
function isPotentialForm(text: string): boolean {
  const match = text.match(/^(.*?)(ませんでした|ません|ました|ます)$/u);
  if (!match) return false;
  const stem = match[1];
  if (!stem) return false;
  if (stem.endsWith("られ")) return true;
  if (!E_ROW_KANA_RE.test(stem.slice(-1))) return false;
  // Verba godan: 話せます → 話せる → 話す (bukan 食べます → 食べる yang ichidan).
  return jpDictionaryForms(text).some((form, index) => index > 0 && /[うくぐすつぬぶむ]$/u.test(form));
}

/* Bentuk kausatif: 読ませました, 習わせています, 出張させます → berpasangan dengan "menyuruh/mengizinkan". */
function isCausativeForm(text: string): boolean {
  if (text.length < 4) return false;
  const godan = text.match(GODAN_CAUSATIVE_RE);
  if (godan && godan[1] && godan[2] !== "さ") return true;
  const ichidan = text.match(CAUSATIVE_RE);
  return !!(ichidan && ichidan[1] && ichidan[1].length >= 1);
}

/* Batang satu kanji yang berdiri sendiri di data (出 = 出る, 見 = 見る, …). */
const JP_SINGLE_KANJI_FORMS: Record<string, string[]> = {
  出: ["出る", "出ます"], 見: ["見る", "見ます"], 来: ["来る", "来ます"], 寝: ["寝る", "寝ます"], 着: ["着る", "着ます"],
};

type JpKeywordHit = { kws: string[]; start: number; end: number };

/** Cari kata isi di teks Jepang (satu grup token); hasil berurutan sesuai posisi. */
function scanJpKeywords(text: string): JpKeywordHit[] {
  const lexicon = getLessonIdKeywords();
  const maxLen = jpMaxKeyLen();
  const found: JpKeywordHit[] = [];
  let i = 0;
  while (i < text.length) {
    let matched: JpKeywordHit | null = null;
    const limit = Math.min(text.length - i, maxLen);
    for (let len = limit; len >= 1 && !matched; len--) {
      const prefix = text.slice(i, i + len);
      let kws: string[] | undefined;
      if (len === 1) {
        // Satu huruf hanya cocok untuk kanji (kana tunggal = partikel).
        if (KANJI_RE.test(prefix)) {
          const merged: string[] = [];
          for (const form of [prefix, ...(JP_SINGLE_KANJI_FORMS[prefix] ?? [])]) {
            const list = lexicon.get(form);
            if (!list) continue;
            for (const kw of list) if (!merged.includes(kw)) merged.push(kw);
          }
          if (merged.length) kws = merged;
        }
      } else {
        // Gabungkan padanan dari bentuk asli & bentuk kamus. Kalau teks aslinya sudah kata kamus (わたし),
        // jangan bawa turunan spekulatif (わたす → memberikan); kalau belum (降り, 調べます), pakai semua bentuk.
        const merged: string[] = [];
        const tail = functionalSuffixOf(prefix);
        const copulaOnly = !!tail && !lexicon.has(prefix) && lexicon.has(prefix.slice(0, -tail.length));
        if (!copulaOnly) {
          const forms = lexicon.get(prefix) ? jpMainDictionaryForms(prefix) : jpDictionaryForms(prefix);
          for (const form of forms) {
            const list = lexicon.get(form);
            if (!list) continue;
            for (const kw of list) if (!merged.includes(kw)) merged.push(kw);
          }
        }
        if (merged.length) kws = merged;
      }
      if (kws) matched = { kws, start: i, end: i + len };
    }
    if (matched) {
      found.push(matched);
      i = matched.end;
    } else {
      i++;
    }
  }
  return found;
}

/* Partikel, penutup sopan, dan bentuk tata bahasa: kata Indonesia yang menjadi pasangannya. */
const ID_GLUE_KEYWORDS: Record<string, string[]> = {
  じゃありません: ["bukan", "tidak"],
  ではありません: ["bukan", "tidak"],
  じゃない: ["bukan", "tidak"],
  ではない: ["bukan", "tidak"],
  じゃありませんでした: ["bukan", "tidak"],
  ではありませんでした: ["bukan", "tidak"],
  じゃなかった: ["bukan", "tidak"],
  ではなかった: ["bukan", "tidak"],
  ません: ["tidak"],
  ませんでした: ["tidak"],
  しない: ["tidak"],
  しません: ["tidak"],
  しませんでした: ["tidak"],
  ない: ["tidak"],
  なかった: ["tidak"],
  なくて: ["tidak"],
  ませんで: ["tidak"],
  か: ["apakah"],
  ですか: ["apakah"],
  ますか: ["apakah"],
  も: ["juga", "sampai"],
  に: ["di", "ke", "pada", "jam", "pukul"],
  には: ["di", "ke", "pada", "untuk"],
  で: ["di", "dengan", "oleh", "memakai"],
  へ: ["ke"],
  から: ["dari", "karena", "sejak"],
  まで: ["sampai", "hingga"],
  より: ["daripada", "lebih"],
  と: ["dan", "dengan", "bersama", "kalau"],
  や: ["dan"],
  だけ: ["hanya"],
  しか: ["hanya"],
  など: ["dan lain-lain", "dll"],
  でしょう: ["mungkin", "ya", "kan", "akan"],
  だろう: ["mungkin", "ya"],
  だっけ: ["ya", "tadi"],
  っけ: ["ya", "tadi"],
  ましょう: ["mari", "ayo"],
  ましょうか: ["mari", "bagaimana kalau"],
  ください: ["tolong", "silakan", "mohon"],
  くださいませんか: ["tolong", "bisakah"],
  てください: ["tolong", "silakan"],
  ないでください: ["jangan"],
  ことができます: ["bisa", "dapat"],
  できます: ["bisa", "dapat"],
  できる: ["bisa", "dapat"],
  いいですか: ["bolehkah", "boleh"],
  てもいいですか: ["bolehkah", "boleh"],
  なければなりません: ["harus"],
  なくてはいけません: ["harus"],
  なくてもいい: ["boleh"],
  てもいい: ["boleh"],
  てもいいです: ["boleh"],
  たい: ["ingin", "mau"],
  たいです: ["ingin", "mau"],
  たがる: ["ingin", "mau"],
  ほしい: ["ingin", "mau"],
  欲しい: ["ingin", "mau"],
  があります: ["ada"],
  がある: ["ada"],
  あります: ["ada"],
  ある: ["ada"],
  がいます: ["ada"],
  がいる: ["ada"],
  います: ["ada"],
  いる: ["ada"],
  ありません: ["tidak ada", "tidak"],
  がない: ["tidak ada", "tidak"],
  ないです: ["tidak ada", "tidak"],
  しています: ["sedang"],
  ている: ["sedang"],
  ています: ["sedang"],
  ていました: ["sedang"],
  と思います: ["menurut", "pikir", "rasa"],
  と思っています: ["berpikir", "merasa"],
  つもり: ["berniat", "berencana"],
  つもりです: ["berniat", "berencana"],
  ほうがいい: ["sebaiknya", "lebih baik"],
  ほうがいいです: ["sebaiknya", "lebih baik"],
  たほうがいい: ["sebaiknya"],
  ないほうがいい: ["sebaiknya tidak"],
  かもしれない: ["mungkin"],
  かもしれません: ["mungkin"],
  ので: ["karena"],
  からです: ["karena"],
  のに: ["padahal", "meskipun", "untuk"],
  けど: ["tapi", "tetapi"],
  けれど: ["tapi", "tetapi"],
  けれども: ["tapi", "tetapi"],
  しかし: ["tetapi", "tapi"],
  でも: ["tetapi", "tapi"],
  ところが: ["tetapi", "ternyata"],
  それとも: ["atau"],
  ながら: ["sambil"],
  まえに: ["sebelum"],
  前に: ["sebelum"],
  あとで: ["setelah", "nanti"],
  後で: ["setelah", "nanti"],
  てから: ["setelah"],
  たあとで: ["setelah"],
  とき: ["ketika", "saat"],
  時: ["ketika", "saat", "waktu"],
  ときは: ["ketika"],
  あいだ: ["selama", "antara"],
  間: ["selama", "antara"],
  あいだに: ["selama"],
  までに: ["sebelum", "paling lambat"],
  たり: ["dan", "kadang-kadang"],
  たりします: ["dan"],
  し: ["dan"],
  て: ["dan", "lalu"],
  ため: ["untuk", "karena", "demi"],
  ために: ["untuk", "demi", "karena"],
  ように: ["seperti", "agar", "supaya"],
  ようにする: ["berusaha"],
  ようになる: ["menjadi"],
  ことがある: ["pernah"],
  たことがある: ["pernah"],
  ことがあります: ["pernah"],
  ば: ["kalau"],
  たら: ["kalau", "jika"],
  なら: ["kalau"],
  れば: ["kalau"],
  そう: ["tampak", "kelihatan", "sepertinya"],
  そうです: ["katanya", "sepertinya", "kelihatan"],
  そうだ: ["katanya"],
  そうな: ["sepertinya", "tampak"],
  そうに: ["sepertinya", "tampak"],
  よう: ["ayo", "mari"],
  のは: ["itu"],
  てあります: ["sudah", "telah"],
  てある: ["sudah", "telah"],
  すぎて: ["sehingga", "sampai"],
  せいで: ["gara-gara", "karena", "sebab"],
  場合は: ["jika", "kalau", "apabila", "bila"],
  場合: ["jika", "kalau", "apabila", "bila"],
  らしい: ["sepertinya"],
  みたい: ["seperti"],
  ような: ["seperti"],
  ほど: ["daripada", "sampai"],
  くらい: ["sekitar", "kira-kira"],
  ぐらい: ["sekitar", "kira-kira"],
  ごろ: ["sekitar"],
  約: ["sekitar"],
  くらいです: ["kira-kira"],
  ばかり: ["hanya", "terus"],
  しかありません: ["hanya"],
  だけです: ["hanya"],
  ずつ: ["tiap", "masing-masing"],
  おきに: ["setiap"],
  ごとに: ["setiap"],
  がほしい: ["ingin"],
  てほしい: ["ingin"],
  てもらう: ["minta"],
  てもらいます: ["minta", "menerima"],
  てくれる: ["memberi"],
  てくれます: ["memberi"],
  てあげる: ["memberi"],
  てあげます: ["memberi"],
  ていきます: ["terus"],
  てきます: ["mulai"],
  てしまう: ["sudah", "selesai"],
  てしまいます: ["sudah", "selesai"],
  てしまいました: ["sudah", "selesai"],
  かもしれないです: ["mungkin"],
  はず: ["seharusnya", "pasti"],
  はずです: ["seharusnya", "pasti"],
  わけ: ["berarti", "karena"],
  わけです: ["berarti"],
  こと: ["hal"],
  もの: ["hal", "barang"],
  ところ: ["tempat"],
  ところです: ["sedang"],
  ばかりです: ["baru saja"],
  すぎる: ["terlalu"],
  やすい: ["mudah"],
  にくい: ["sulit"],
  たやすい: ["mudah"],
  // Bentuk bantu & pola lanjutan N3.
  について: ["tentang", "mengenai", "soal"],
  によって: ["oleh", "dengan", "tergantung"],
  による: ["oleh"],
  によると: ["menurut"],
  として: ["sebagai"],
  に対して: ["terhadap"],
  に関する: ["tentang", "mengenai"],
  にとって: ["bagi"],
  という: ["bernama", "yang"],
  してください: ["tolong", "silakan", "harap", "mohon"],
  しましょう: ["mari", "ayo"],
  している: ["sedang"],
  していた: ["sedang"],
  してる: ["sedang"],
  されます: ["akan"],
  されました: ["akan"],
  される: ["akan"],
  なければならない: ["harus"],
  なくてはいけない: ["harus"],
  てはいけない: ["tidak boleh"],
  にします: ["makan", "memilih", "memutuskan", "membuat"],
  にした: ["memutuskan", "memilih"],
  ことになった: ["akan", "diputuskan", "jadi"],
  ことになりました: ["akan", "diputuskan", "jadi"],
  てしまった: ["sudah", "selesai"],
  ておく: ["dulu", "sebelumnya", "memastikan"],
  ておいた: ["dulu", "sebelumnya"],
  ておきます: ["dulu", "sebelumnya", "memastikan"],
  てみる: ["mencoba"],
  てみた: ["mencoba"],
  てくる: ["datang", "menjadi"],
  ていく: ["pergi", "terus"],
};

/* Kata sambung/fungsi yang lebih suka menempel ke kata di sebelahnya saat tidak punya pasangan. */
const FOLLOW_GLUE_WORDS = new Set([
  "di", "yang", "ke", "dari", "seorang", "untuk", "dengan", "para", "pada",
  "sebuah", "sana", "sini", "milik", "punya", "kepada", "bagi", "buat",
  "ayo", "mari", "jangan", "tolong", "bisa", "dapat", "akan", "sebelumnya",
  "segera", "benar", "lebih",
]);

/* Kata fungsi Indonesia yang tidak dihitung sebagai kata isi saat mengisi grup yang belum punya pasangan. */
const ID_STOP = new Set([
  "yang", "dan", "di", "ke", "dari", "untuk", "dengan", "adalah", "ialah", "ini", "itu", "sebuah", "seorang", "para", "atau",
  "tidak", "bukan", "ada", "akan", "sudah", "belum", "juga", "sangat", "lebih", "paling", "bisa", "dapat", "harus",
  "mau", "ingin", "sedang", "telah", "oleh", "karena", "jika", "kalau", "ketika", "saat", "pada", "dalam", "atas",
  "bawah", "lagi", "pun", "ya", "apa", "apakah", "sana", "sini", "situ", "sebagai", "secara", "agar", "supaya",
  "bahwa", "tersebut", "milik", "punya", "kepada", "bagi", "buat", "tapi", "tetapi", "namun", "lalu", "kemudian",
  "setelah", "sebelum", "sampai", "hingga", "sejak", "selama", "tanpa", "tentang", "antara", "dll", "pernah",
  "masih", "tetap", "hanya", "saja", "sekitar", "kira-kira", "mungkin", "pasti", "tentu", "sepertinya", "tampak",
  "kelihatan", "nya", "the", "saya", "aku", "kita", "kami", "kamu", "anda", "dia", "mereka", "beliau",
  "segera", "benar",
]);

type IdWord = { raw: string; norm: string; group: number | null; token: number | null };

function normalizeIdPhrase(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-zà-ÿ0-9]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* Tabel bentuk tata bahasa: kunci Jepang → frasa Indonesia (sudah dinormalkan). */
const GLUE: Map<string, string[]> = (() => {
  const table = new Map<string, string[]>();
  for (const [key, list] of Object.entries(ID_GLUE_KEYWORDS)) {
    const phrases: string[] = [];
    for (const item of list) {
      const phrase = normalizeIdPhrase(item);
      if (phrase && !phrases.includes(phrase)) phrases.push(phrase);
    }
    if (phrases.length) table.set(key, phrases);
  }
  return table;
})();
const GLUE_MULTI = [...GLUE.entries()].filter(([key]) => key.length > 1);

function tokenizeIdWords(text: string): IdWord[] {
  const out: IdWord[] = [];
  for (const chunk of text.trim().split(/\s+/u)) {
    if (!chunk) continue;
    for (const part of chunk.match(/[A-Za-zÀ-ÿ0-9]+|[^A-Za-zÀ-ÿ0-9]+/gu) ?? [chunk]) {
      const norm = part.toLowerCase().replace(/[^a-zà-ÿ0-9]/gu, "");
      if (!norm) {
        // Tanda tanya berdiri sendiri supaya bisa dipasangkan dengan partikel か.
        if (part.includes("?") && out.length) {
          out.push({ raw: part, norm: part, group: null, token: null });
        } else if (out.length) {
          out[out.length - 1].raw += part;
        } else {
          out.push({ raw: part, norm: "", group: null, token: null });
        }
      } else {
        out.push({ raw: part, norm, group: null, token: null });
      }
    }
  }
  return out;
}

/* Partikel & penutup sopan menempel ke kata sebelumnya saat ditampilkan:
   わたし + は → わたしは, がくせい + です → がくせいです, 静か + じゃありませんでした.
   Chip susun tetap terpisah. */
const ATTACHED_WORDS = new Set([
  ...PARTICLES,
  "です", "だ", "である", "でした", "だった",
  "じゃありません", "ではありません", "じゃない", "ではない",
  "じゃありませんでした", "ではありませんでした", "じゃなかった", "ではなかった",
  "ません", "ませんでした", "ました", "ましょう", "ます", "ますか", "ましたか",
  "かった", "くない", "くなかった", "くて", "ければ", "くありません", "くありませんでした",
  // Kata bantu verba: progresif, sopan, する, dan bentuk keinginan.
  "ています", "ていました", "ていた", "ていて", "ている", "ていません", "ていませんでした",
  "ていますか", "ていましたか", "ていますね",
  "います", "いる", "いました", "いた", "いません", "いない", "いますか", "いましたか", "いるか",
  "して", "します", "しました", "しません", "しない", "した", "する", "すれば", "しよう", "しなかった",
  "たい", "たいです", "たく", "たかった", "たくない", "たくなかった", "たくて", "たがる",
  // Penanda frasa: nominalisator dan partikel majemuk.
  "ため", "ために", "よう", "ように", "ような", "こと", "もの", "ところ", "わけ", "はず",
  "つもり", "ほう", "とき", "時", "前", "後", "間", "あいだ", "うち", "まま", "とおり", "たび",
  "から", "まで", "までに", "より", "だけ", "ほど", "くらい", "ぐらい", "など", "ばかり", "しか",
  // Penutup bentuk bantu & pasif yang menempel pada kata di depannya.
  "た", "て", "で",
  "しまった", "しまいました", "しまう", "しまって",
  "おいた", "おきます", "おく", "おいて",
  "はいけ", "はいけない", "てはいけない", "なければ", "なければならない", "なくては",
]);

function groupTokenIndices(tokens: Token[]): number[][] {
  const groups: number[][] = [];
  tokens.forEach((token, index) => {
    const { base } = splitPunct(token.plain);
    // Tanda baca yang berdiri sebagai token sendiri ikut grup sebelumnya,
    // supaya tidak membentuk grup pasangan palsu yang merebut kata Indonesia.
    const attached = ATTACHED_WORDS.has(base) || !base.trim();
    if (attached && groups.length) {
      groups[groups.length - 1].push(index);
    } else {
      groups.push([index]);
    }
  });
  return groups;
}

function groupEndsSentence(tokens: Token[], group: number[]): boolean {
  const last = tokens[group[group.length - 1]];
  return /[。！？!?]$/u.test((last?.plain ?? "").trim());
}

function wordEndsSentence(word: { raw: string }): boolean {
  return /[.!?]["')\]]*$/u.test(word.raw);
}

type AlignedWord = { group: number | null; token: number | null };

/* Kata Indonesia berimbuhan: "dibaca" → "baca", "membacanya" → "baca", "pekerjaan" → "kerja"? (hanya imbuhan umum). */
function idVariants(word: string): Set<string> {
  const out = new Set<string>([word]);
  const add = (value: string) => {
    if (value && value.length >= 3) out.add(value);
  };
  const suffixes = ["nya", "lah", "kah", "pun", "kan", "an", "i"];
  const prefixes = ["di", "me", "mem", "men", "meng", "meny", "ber", "ter", "ke", "se", "pe", "per"];
  for (const suffix of suffixes) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 4) {
      const stem = word.slice(0, -suffix.length);
      add(stem);
      for (const prefix of prefixes) {
        if (stem.startsWith(prefix) && stem.length - prefix.length >= 4) add(stem.slice(prefix.length));
      }
    }
  }
  for (const prefix of prefixes) {
    if (word.startsWith(prefix) && word.length - prefix.length >= 4) {
      const stem = word.slice(prefix.length);
      add(stem);
      for (const suffix of suffixes) {
        if (stem.endsWith(suffix) && stem.length - suffix.length >= 4) add(stem.slice(0, -suffix.length));
      }
    }
  }
  // Imbuhan nasal: disusun ↔ menyusun (susun), memuji ↔ dipuji (puji), menulis ↔ ditulis (tulis), mengirim (kirim).
  const nasals: [string, string][] = [["meny", "s"], ["menge", ""], ["meng", "k"], ["men", "t"], ["mem", "p"], ["pen", "t"]];
  for (const value of [...out]) {
    for (const [prefix, restored] of nasals) {
      if (!value.startsWith(prefix)) continue;
      const rest = value.slice(prefix.length);
      if (rest.length < 3) continue;
      add(rest);
      if (restored) add(restored + rest);
    }
  }
  return out;
}

function matchIdPhrase(phrase: string[], norms: string[], idVars: Set<string>[], start: number): boolean {
  if (start + phrase.length > norms.length) return false;
  for (let k = 0; k < phrase.length; k++) {
    const variants = idVars[start + k];
    let ok = false;
    for (const variant of idVariants(phrase[k])) {
      if (variants.has(variant)) {
        ok = true;
        break;
      }
    }
    if (!ok) return false;
  }
  return true;
}

type GroupSpan = { tokens: Token[]; tokenIndices: number[]; index: number };

/** Sejajarkan kata-kata Indonesia dengan grup & kata Jepang dalam satu klausa. */
function alignClause(groups: GroupSpan[], words: IdWord[]): AlignedWord[] {
  const result: AlignedWord[] = words.map(() => ({ group: null, token: null }));
  if (!groups.length || !words.length) return result;
  const norms = words.map((word) => word.norm);
  const idVars = norms.map((norm) => idVariants(norm));

  type KwMatch = { phrase: string[]; group: number; token: number; glue: boolean; bias: number; order: number };
  const matches: KwMatch[] = [];
  const interjections = new Set<number>();
  let order = 0;
  const seenMatches = new Set<string>();
  const pushMatch = (phrase: string[], group: number, token: number, glue: boolean, bias = 0) => {
    const parts = phrase.filter(Boolean);
    if (!parts.length) return;
    const key = `${group}|${token}|${glue ? "g" : "c"}|${parts.join(" ")}`;
    if (seenMatches.has(key)) return;
    seenMatches.add(key);
    matches.push({ phrase: parts, group, token, glue, bias, order: order++ });
  };

  for (const g of groups) {
    const bases = g.tokens.map((token) => splitPunct(token.plain).base);
    const joined = bases.join("");
    const tokenStart: number[] = [];
    let offset = 0;
    for (const base of bases) {
      tokenStart.push(offset);
      offset += base.length;
    }
    const tokenAt = (at: number) => {
      let idx = g.tokenIndices[0];
      for (let k = 0; k < tokenStart.length; k++) if (at >= tokenStart[k]) idx = g.tokenIndices[k];
      return idx;
    };
    if (bases.some((base) => base === "はい" || base === "いいえ" || base === "うん" || base === "いや")) {
      interjections.add(g.index);
    }
    // Kata isi dari kamus. Satu grup bisa memuat beberapa kata (mis. 静か + じゃありませんでした).
    for (const hit of scanJpKeywords(joined)) {
      const surfaceHit = joined.slice(hit.start, hit.end);
      if (/^[\u3040-\u309f\u30a0-\u30ffー]+$/u.test(surfaceHit)) {
        // Kecocokan kana yang melintasi batas token (ない + ように → ないよう = 内容) palsu.
        const startToken = tokenAt(hit.start);
        const endToken = tokenAt(hit.end - 1);
        if (startToken !== endToken) {
          const startPos = g.tokenIndices.indexOf(startToken);
          const endPos = g.tokenIndices.indexOf(endToken);
          const startsAtBoundary = hit.start === tokenStart[startPos];
          const endsAtBoundary = hit.end === tokenStart[endPos] + bases[endPos].length;
          if (!(startsAtBoundary && endsAtBoundary)) continue;
        }
      }
      const tokenIndex = tokenAt(hit.start);
      for (const keyword of hit.kws) pushMatch(keyword.split(" "), g.index, tokenIndex, false);
    }
    // Partikel / penutup sopan yang berdiri sebagai token sendiri.
    for (let k = 0; k < bases.length; k++) {
      const glue = GLUE.get(bases[k]);
      // Partikel へ didahulukan untuk "ke" agar tidak direbut に pada klausa yang sama.
      const bias = bases[k] === "へ" ? -1 : 0;
      if (glue) for (const keyword of glue) pushMatch(keyword.split(" "), g.index, g.tokenIndices[k], true, bias);
      // Partikel tanya か berpasangan dengan tanda tanya.
      if (bases[k] === "か") pushMatch(["?"], g.index, g.tokenIndices[k], true, bias);
    }
    // Bentuk tata bahasa yang menempel pada kata (てください, ことができます, より, だけ, …).
    for (const [key, kws] of GLUE_MULTI) {
      const at = joined.lastIndexOf(key);
      if (at < 0) continue;
      for (const keyword of kws) pushMatch(keyword.split(" "), g.index, tokenAt(at), true);
    }
    if (isPotentialForm(joined)) pushMatch(["bisa"], g.index, g.tokenIndices[0], true);
    if (isCausativeForm(joined)) {
      for (const keyword of ["menyuruh", "mengizinkan"]) pushMatch([keyword], g.index, g.tokenIndices[0], true);
    }
  }

  // Urutan prioritas: frasa panjang (karyawan perusahaan) → kata tunggal → bentuk tata bahasa.
  const longPhrases = matches.filter((m) => !m.glue && m.phrase.length >= 2).sort((a, b) => b.phrase.length - a.phrase.length || a.order - b.order);
  // Kata kunci yang persis sama dengan kata terjemahan didahulukan atas cocok turunan
  // (mis. digunakan → 使う menang atas kegunaan → guna milik のに).
  const isExactSingle = (m: KwMatch) => m.phrase.length === 1 && norms.includes(m.phrase[0]);
  const singleWords = matches
    .filter((m) => !m.glue && m.phrase.length === 1)
    .sort((a, b) => Number(isExactSingle(b)) - Number(isExactSingle(a)) || a.order - b.order);
  const glueMatches = matches.filter((m) => m.glue).sort((a, b) => b.phrase.length - a.phrase.length || a.bias - b.bias || a.order - b.order);
  // Grup yang punya kata tunggal cocok di posisi tertentu; frasa panjang tidak boleh merebut kata milik grup lain,
  // kecuali grup lain itu masih punya kata tunggalnya di posisi lain (mis. "hari ini" vs "hari" milik 祝日).
  const singleGroupsAt: Map<number, Set<number>> = new Map();
  const singlePositionsByGroup: Map<number, Set<number>> = new Map();
  for (const m of singleWords) {
    for (let i = 0; i < norms.length; i++) {
      if (!matchIdPhrase(m.phrase, norms, idVars, i)) continue;
      let set = singleGroupsAt.get(i);
      if (!set) {
        set = new Set();
        singleGroupsAt.set(i, set);
      }
      set.add(m.group);
      let positions = singlePositionsByGroup.get(m.group);
      if (!positions) {
        positions = new Set();
        singlePositionsByGroup.set(m.group, positions);
      }
      positions.add(i);
    }
  }
  const glueAt = new Set<number>();
  // Satu kata Jepang hanya berpasangan dengan satu kata/frasa Indonesia;
  // padanan lain (sinonim) tidak boleh merebut kata milik kemunculan lain.
  const usedContentTokens = new Set<number>();
  for (const list of [longPhrases, singleWords, glueMatches]) {
    for (const m of list) {
      if (!m.glue && usedContentTokens.has(m.token)) continue;
      for (let i = 0; i + m.phrase.length <= norms.length; i++) {
        let free = true;
        for (let k = 0; k < m.phrase.length; k++) {
          if (result[i + k].group != null) {
            free = false;
            break;
          }
        }
        if (!free) continue;
        if (!matchIdPhrase(m.phrase, norms, idVars, i)) continue;
        if (!m.glue && m.phrase.length >= 2) {
          let clash = false;
          for (let k = 0; k < m.phrase.length; k++) {
            const set = singleGroupsAt.get(i + k);
            if (!set) continue;
            for (const otherGroup of set) {
              if (otherGroup === m.group) continue;
              const positions = singlePositionsByGroup.get(otherGroup);
              let hasOtherSpot = false;
              if (positions) {
                for (const pos of positions) {
                  if (pos < i || pos >= i + m.phrase.length) {
                    hasOtherSpot = true;
                    break;
                  }
                }
              }
              if (!hasOtherSpot) {
                clash = true;
                break;
              }
            }
            if (clash) break;
          }
          if (clash) continue;
        }
        for (let k = 0; k < m.phrase.length; k++) {
          result[i + k] = { group: m.group, token: m.token };
          if (m.glue) glueAt.add(i + k);
        }
        if (!m.glue) usedContentTokens.add(m.token);
        break;
      }
    }
  }

  const anchors = result.map((value, index) => (value.group != null ? index : -1)).filter((index) => index >= 0);
  const usableAnchors = anchors.filter((index) => !interjections.has(result[index].group as number));
  const anchorPool = usableAnchors.length ? usableAnchors : anchors;
  const groupOrder = groups.map((g) => g.index);
  // Grup yang isinya hanya tanda baca tidak boleh menjadi pasangan kata Indonesia.
  const contentGroupOrder = groups
    .filter((g) => g.tokens.some((token) => splitPunct(token.plain).base))
    .map((g) => g.index);
  const alignableGroups = contentGroupOrder.length ? contentGroupOrder : groupOrder;
  const groupFirstToken = new Map<number, number>();
  for (const g of groups) groupFirstToken.set(g.index, g.tokenIndices[0]);
  const fallbackGroup = alignableGroups[0];

  if (anchorPool.length) {
    // Kata isi yang belum punya pasangan mengisi grup yang belum terpakai secara berurutan.
    const usedGroups = new Set<number>();
    for (const value of result) if (value.group != null) usedGroups.add(value.group);
    const unusedGroups = alignableGroups.filter((group) => !usedGroups.has(group));
    for (let i = 0; i < words.length; i++) {
      if (result[i].group != null || !norms[i] || ID_STOP.has(norms[i])) continue;
      const group = unusedGroups.shift();
      if (group == null) continue;
      result[i] = { group, token: groupFirstToken.get(group) ?? null };
    }
    // Anchor dihitung ulang setelah pengisian supaya sisa kata menempel ke tetangga terdekat yang benar.
    const filledAnchors = result.map((value, index) => (value.group != null ? index : -1)).filter((index) => index >= 0);
    const filledUsable = filledAnchors.filter((index) => !interjections.has(result[index].group as number));
    const finalPool = filledUsable.length ? filledUsable : filledAnchors;
    // Sisanya menempel ke anchor terdekat (kata sambung ikut kata sesudahnya).
    for (let i = 0; i < words.length; i++) {
      if (result[i].group != null || !norms[i]) continue;
      let before: number | null = null;
      let after: number | null = null;
      for (const index of finalPool) {
        if (index < i) before = index;
        if (index > i && after == null) after = index;
      }
      let group: number | null = null;
      let source: number | null = null;
      if (FOLLOW_GLUE_WORDS.has(norms[i])) {
        if (after != null && !(before == null && glueAt.has(after))) {
          group = result[after].group;
          source = after;
        } else if (before != null) {
          group = result[before].group;
          source = before;
        }
      } else if (before == null) {
        // Kata pembuka tanpa anchor di kiri: cari anchor isi terdekat di kanan
        // supaya "Saya" tidak menempel ke kata sambung (sedang/adalah) atau grup pertama.
        if (after != null && !glueAt.has(after)) {
          group = result[after].group;
          source = after;
        } else {
          for (let j = i + 1; j < words.length; j++) {
            if (result[j].group == null || glueAt.has(j) || ID_STOP.has(norms[j])) continue;
            group = result[j].group;
            source = j;
            break;
          }
          if (group == null && after != null) {
            group = result[after].group;
            source = after;
          }
        }
      } else if (after == null) {
        group = result[before].group;
        source = before;
      } else if (i - before <= after - i) {
        group = result[before].group;
        source = before;
      } else {
        group = result[after].group;
        source = after;
      }
      const finalGroup = group ?? fallbackGroup;
      result[i] = { group: finalGroup, token: result[source ?? -1]?.token ?? groupFirstToken.get(finalGroup) ?? null };
    }
  } else {
    // Tidak ada satu pun kata yang cocok: bagi kata isi merata ke semua grup.
    const contentIdx = words.map((_, index) => (norms[index] && !ID_STOP.has(norms[index]) ? index : -1)).filter((index) => index >= 0);
    contentIdx.forEach((wordIndex, k) => {
      const group = alignableGroups[Math.min(alignableGroups.length - 1, Math.floor((k * alignableGroups.length) / contentIdx.length))];
      result[wordIndex] = { group, token: groupFirstToken.get(group) ?? null };
    });
  }

  // Tanda baca & kata tanpa huruf mengikuti kata di sebelahnya.
  for (let i = 0; i < words.length; i++) {
    if (norms[i] || result[i].group != null) continue;
    const prev = i > 0 ? result[i - 1] : null;
    const next = result.slice(i + 1).find((value) => value.group != null) ?? null;
    if (prev && prev.group != null) result[i] = { ...prev };
    else if (next) result[i] = { ...next };
  }
  // "adalah"/"ialah" adalah kata bantu terjemahan, bukan padanan です (atau kata Jepang lain).
  // Biarkan sebagai teks polos tanpa garis & warna pasangan.
  for (let i = 0; i < words.length; i++) {
    if (norms[i] === "adalah" || norms[i] === "ialah") result[i] = { group: null, token: null };
  }
  return result;
}

type PaintedSentence = {
  groups: number[][];
  tokenGroup: number[];
  words: IdWord[];
};

function paintSentence(tokens: Token[], translation?: string): PaintedSentence {
  const groups = groupTokenIndices(tokens);
  const tokenGroup: number[] = tokens.map(() => 0);
  groups.forEach((indices, groupIndex) => {
    indices.forEach((tokenIndex) => {
      tokenGroup[tokenIndex] = groupIndex;
    });
  });
  const words = translation ? tokenizeIdWords(translation) : [];
  if (!translation || !words.length || !groups.length) return { groups, tokenGroup, words };

  const groupClauses: number[][] = [];
  let currentGroups: number[] = [];
  groups.forEach((indices, groupIndex) => {
    currentGroups.push(groupIndex);
    if (groupEndsSentence(tokens, indices)) {
      groupClauses.push(currentGroups);
      currentGroups = [];
    }
  });
  if (currentGroups.length) groupClauses.push(currentGroups);

  const wordClauses: number[][] = [];
  let currentWords: number[] = [];
  words.forEach((word, wordIndex) => {
    currentWords.push(wordIndex);
    if (wordEndsSentence(word)) {
      wordClauses.push(currentWords);
      currentWords = [];
    }
  });
  if (currentWords.length) wordClauses.push(currentWords);

  const groupSpans = (clause: number[]) =>
    clause.map((groupIndex) => ({
      tokens: groups[groupIndex].map((tokenIndex) => tokens[tokenIndex]),
      tokenIndices: groups[groupIndex],
      index: groupIndex,
    }));

  const applyAligned = (ids: number[], aligned: AlignedWord[]) => {
    ids.forEach((wi, k) => {
      words[wi].group = aligned[k].group;
      words[wi].token = aligned[k].token;
    });
  };

  if (groupClauses.length === wordClauses.length) {
    groupClauses.forEach((clause, clauseIndex) => {
      const ids = wordClauses[clauseIndex];
      applyAligned(ids, alignClause(groupSpans(clause), ids.map((wi) => words[wi])));
    });
  } else {
    applyAligned(
      words.map((_, index) => index),
      alignClause(groupSpans(groups.map((_, index) => index)), words),
    );
  }

  // Grup Jepang tanpa pasangan kata Indonesia (mis. お金を saat terjemahan hanya
  // "sedang menabung") digabung ke grup berpasanan terdekat supaya tidak jadi
  // garis bawah & warna yatim.
  const usedGroups = new Set<number>();
  for (const word of words) if (word.group != null) usedGroups.add(word.group);
  const mergeTo = new Map<number, number>();
  if (usedGroups.size) {
    groups.forEach((_, groupIndex) => {
      if (usedGroups.has(groupIndex)) return;
      let target: number | null = null;
      for (let j = groupIndex + 1; j < groups.length; j++) {
        if (usedGroups.has(j)) {
          target = j;
          break;
        }
      }
      if (target == null) {
        for (let j = groupIndex - 1; j >= 0; j--) {
          if (usedGroups.has(j)) {
            target = j;
            break;
          }
        }
      }
      if (target != null) mergeTo.set(groupIndex, target);
    });
  }
  const buckets = new Map<number, number[]>();
  groups.forEach((indices, groupIndex) => {
    const target = mergeTo.get(groupIndex) ?? groupIndex;
    const list = buckets.get(target);
    if (list) list.push(...indices);
    else buckets.set(target, [...indices]);
  });
  const orderedTargets = [...buckets.keys()].sort((a, b) => a - b);
  const mergedGroups: number[][] = [];
  const targetToNew = new Map<number, number>();
  orderedTargets.forEach((target) => {
    targetToNew.set(target, mergedGroups.length);
    mergedGroups.push(buckets.get(target) as number[]);
  });
  const mergedTokenGroup: number[] = tokens.map(() => 0);
  mergedGroups.forEach((indices, groupIndex) => {
    indices.forEach((tokenIndex) => {
      mergedTokenGroup[tokenIndex] = groupIndex;
    });
  });
  for (const word of words) {
    if (word.group == null) continue;
    const target = mergeTo.get(word.group) ?? word.group;
    word.group = targetToNew.get(target) ?? word.group;
  }
  return { groups: mergedGroups, tokenGroup: mergedTokenGroup, words };
}

/** Warna huruf per kata (indeks token) untuk glosarium & kartu kata. */
function tokenColorByWord(tokens: Token[]): Map<string, number> {
  const map = new Map<string, number>();
  tokens.forEach((token, index) => {
    const { base } = splitPunct(token.plain);
    if (base && !map.has(base)) map.set(base, index);
  });
  return map;
}

type PaintedWord = IdWord;
type ActivePair = { kind: "token"; token: number; group: number } | { kind: "group"; group: number };

function wordIsActive(word: IdWord, active: ActivePair | null): boolean {
  if (!active) return false;
  if (active.kind === "token") return word.token === active.token;
  return word.group === active.group;
}

function TranslationText({
  words,
  active,
  onPick,
}: {
  words: PaintedWord[];
  active: ActivePair | null;
  onPick: (word: PaintedWord) => void;
}) {
  const hasActive = active != null;
  return (
    <span className={`ls-tr-parts${hasActive ? " has" : ""}`}>
      {words.map((word, index) => {
        const isPunct = /^[?!.,]+$/u.test(word.raw);
        // Spasi nyata antar kata supaya teks bisa disalin & terbaca pembaca layar
        // (sebelumnya jarak hanya dari margin CSS → "Sayaadalahpelajar.").
        const space = index > 0 && !isPunct ? " " : null;
        if (word.group == null) {
          return (
            <Fragment key={`${index}-${word.raw}`}>
              {space}
              <span className="ls-tr-plain">{word.raw}</span>
            </Fragment>
          );
        }
        const isActive = wordIsActive(word, active);
        return (
          <Fragment key={`${index}-${word.raw}`}>
            {space}
            <button
              type="button"
              className={`ls-trword${isPunct ? " ls-trword--punct" : ""}${isActive ? " is-active" : ""}`}
              style={{
                ["--c" as string]: wordColor(word.token ?? word.group),
                ["--u" as string]: wordColor(word.group),
              }}
              onClick={() => onPick(word)}
              aria-pressed={isActive}
            >
              {word.raw}
            </button>
          </Fragment>
        );
      })}
    </span>
  );
}

/**
 * Pasangan kalimat Jepang + terjemahan Indonesia (mode pemula).
 * - Kana jadi teks utama, kanji (furigana) di atasnya.
 * - Warna huruf tiap kata berbeda (termasuk partikel), dan kata Indonesia
 *   pasangannya memakai warna huruf yang sama.
 * - Garis bawah tetap satu warna per pasangan kata (わたしは / せんせいじゃありません),
 *   jadi batas pasangannya tetap kebaca meski tiap kata beda warna.
 * - Klik kata Jepang atau kata Indonesia: kata & arti pasangannya disorot,
 *   kata lain meredup.
 */
function SentencePair({
  tokens,
  stage,
  translation,
  jpClassName,
  idClassName,
}: {
  tokens: Token[];
  stage: KanjiStage;
  translation?: string;
  jpClassName: string;
  idClassName?: string;
}) {
  const showRomaji = useContext(RomajiContext);
  const romaji = useMemo(() => (showRomaji ? sentenceRomaji(tokens) : ""), [showRomaji, tokens]);
  const [active, setActive] = useState<ActivePair | null>(null);
  const painted = useMemo(() => paintSentence(tokens, translation), [tokens, translation]);
  const groups = painted.groups;
  const hasActive = active != null;

  const selectToken = (tokenIndex: number, groupIndex: number) => {
    const hasWords = painted.words.some((word) => word.token === tokenIndex);
    setActive((prev) => {
      const same =
        !!prev &&
        (prev.kind === "token"
          ? prev.token === tokenIndex
          : prev.group === groupIndex && !hasWords);
      if (same) return null;
      return hasWords
        ? { kind: "token", token: tokenIndex, group: groupIndex }
        : { kind: "group", group: groupIndex };
    });
  };

  const selectWord = (word: PaintedWord) => {
    if (word.group == null) return;
    if (word.token != null) {
      selectToken(word.token, word.group);
    } else {
      setActive((prev) =>
        prev && prev.kind === "group" && prev.group === word.group
          ? null
          : { kind: "group", group: word.group as number },
      );
    }
  };

  const tokenIsActive = (tokenIndex: number, groupIndex: number) => {
    if (!active) return false;
    if (active.kind === "token") return active.token === tokenIndex;
    return active.group === groupIndex;
  };
  const groupIsActive = (groupIndex: number) => active != null && active.group === groupIndex;

  return (
    <>
      <p className={jpClassName}>
        <span className={`ls-words${hasActive ? " has" : ""}`}>
          {groups.map((indices, groupIndex) => (
            <span
              key={`${groupIndex}-${tokens[indices[0]].plain}`}
              className={`ls-word-group${groupIsActive(groupIndex) ? " is-active" : ""}`}
              style={{ ["--u" as string]: wordColor(groupIndex) }}
            >
              {indices.map((tokenIndex) => {
                const token = tokens[tokenIndex];
                const isActive = tokenIsActive(tokenIndex, groupIndex);
                return (
                  <button
                    key={`${tokenIndex}-${token.plain}`}
                    type="button"
                    className={`ls-word${isActive ? " is-active" : ""}`}
                    style={{ ["--c" as string]: wordColor(tokenIndex) }}
                    onClick={() => selectToken(tokenIndex, groupIndex)}
                    aria-pressed={isActive}
                    aria-label={`Sorot ${tokenDisplay(token, stage)}`}
                  >
                    <TokenText token={token} kanaFirst={stage.kanaFirst} stage={stage} />
                  </button>
                );
              })}
            </span>
          ))}
        </span>
      </p>
      {showRomaji && romaji ? (
        <p className="ls-romaji" lang="ja-Latn">
          {romaji}
        </p>
      ) : null}
      {translation && idClassName ? (
        <p className={idClassName}>
          <TranslationText words={painted.words} active={active} onPick={selectWord} />
        </p>
      ) : null}
    </>
  );
}

type ExerciseResult = { firstTry: boolean; hints: number };

function HintPanel({ meta }: { meta: PatternMeta }) {
  return (
    <div className="ls-hint">
      <p className="ls-hint__title">
        <Lightbulb size={13} /> Petunjuk
      </p>
      <div className="ls-hint__formula">
        {meta.formula.length > 0 ? (
          meta.formula.map((part, index) => (
            <span key={index} className="ls-hint__part">
              {part}
            </span>
          ))
        ) : (
          <span className="ls-hint__part">{meta.short}</span>
        )}
      </div>
      <p className="ls-hint__example">
        {meta.formula.length > 0
          ? "Ikuti urutan rumus di atas. Kalau masih bingung, balik ke materi untuk melihat contohnya."
          : "Ingat contoh kalimat di materi, lalu cocokkan bentuk katanya."}
      </p>
    </div>
  );
}

/* Daftar kosakata yang dipakai di soal — tampil langsung (tanpa perlu buka petunjuk),
   disusun seperti glosarium buku pelajaran: kata berwarna peran + artinya. */
function VocabPanel({
  entries,
  stage,
  vocab,
  onPlay,
}: {
  entries: GlossaryEntry[];
  stage: KanjiStage;
  vocab?: LearningBabData["vocab"];
  onPlay?: (entry: LearningVocabEntry) => void;
}) {
  const showRomaji = useContext(RomajiContext);
  if (!entries.length) return null;
  const sorted = [...entries].sort((a, b) => (a.kana || a.word).localeCompare(b.kana || b.word, "ja"));
  const play = (item: GlossaryEntry) => {
    if (!onPlay) return;
    const match =
      vocab?.find((v) => v.kanji === item.word) ??
      vocab?.find((v) => v.kana === item.word || (item.kana && v.kana === item.kana)) ??
      null;
    onPlay(
      match ?? {
        kanji: item.word,
        kana: item.kana || item.word,
        romaji: "",
        meaning: item.meaning,
      },
    );
  };
  return (
    <section className="ls-vocab" aria-label="Kosakata yang dipakai di soal ini">
      <div className="ls-vocab__head">
        <span>Kosakata</span>
        <span>{entries.length} kata</span>
      </div>
      <ul className="ls-vocab__list">
        {sorted.map((item) => {
          const romaji = showRomaji ? wordRomaji(item.word, item.kana) : "";
          return (
            <li
              key={item.word}
              className="ls-vocab__item"
              style={{ ["--c" as string]: wordColor(item.color) ?? NEUTRAL_TONE }}
            >
              <span className="ls-vocab__jp jp">
                <TokenText token={{ plain: item.word, kana: item.kana }} kanaFirst={stage.kanaFirst} stage={stage} />
              </span>
              <span className="ls-vocab__leader" aria-hidden="true" />
              <span className="ls-vocab__meaning">
                {item.meaning}
                {romaji ? (
                  <small className="ls-vocab__romaji" lang="ja-Latn">
                    {romaji}
                  </small>
                ) : null}
              </span>
              {onPlay ? (
                <button
                  type="button"
                  className="ls-vocab__play"
                  aria-label={`Putar suara ${item.kana || item.word}`}
                  onClick={() => play(item)}
                >
                  <Volume2 size={12} aria-hidden="true" />
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------------------- Intro ---------------------------- */

/* Cocokkan contoh kalimat kelompok kosakata dengan pola kalimatnya supaya
   tiap pola punya minimal satu contoh yang sinkron walau data pola tidak
   menyertakan field `example`. */
const JP_MATCH_RUN = /[\u3040-\u30ff\u3400-\u9fff々ー]+/g;
const PATTERN_MATCH_SKIP = new Set([
  "は", "を", "に", "が", "で", "の", "と", "も", "へ", "や", "か", "だ",
  "です", "ます", "する", "した", "している", "ある", "いる", "こと", "もの",
  "あります",
]);

function longestCommonSubstring(a: string, b: string): number {
  let best = 0;
  const row = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    for (let j = b.length; j >= 1; j--) {
      if (a[i - 1] === b[j - 1]) {
        row[j] = row[j - 1] + 1;
        if (row[j] > best) best = row[j];
      } else {
        row[j] = 0;
      }
    }
  }
  return best;
}

function scorePatternExample(pattern: LearningSentencePattern, plain: string): number {
  let score = 0;
  const cleanPlain = plain.replace(/[、。\s]/g, "");
  const source = stripTags(pattern.sourcePhrase ?? "").replace(/[、。〜～\s]/g, "");
  if (source) {
    if (cleanPlain.includes(source)) score += 40;
    score += longestCommonSubstring(source, cleanPlain) * 4;
  }
  const runs = new Set(stripTags(pattern.formula ?? "").match(JP_MATCH_RUN) ?? []);
  for (const run of runs) {
    if (PATTERN_MATCH_SKIP.has(run)) continue;
    if (run.length >= 2 && cleanPlain.includes(run)) {
      score += run.length * 2;
    } else if (run.length >= 3) {
      const stem = run.slice(0, -1);
      if (stem.length >= 2 && cleanPlain.includes(stem)) score += stem.length;
    }
    for (const kanji of run.match(/[\u3400-\u9fff々]+/g) ?? []) {
      if (cleanPlain.includes(kanji)) score += kanji.length * 1.2;
    }
  }
  return score;
}

function pickVocabPatternExample<T extends { kanji: string; translation: string }>(
  pattern: LearningSentencePattern,
  examples: T[],
  used: Set<number>,
): { example: T; index: number } | null {
  if (!examples.length) return null;
  const ranked = examples
    .map((example, index) => ({ index, score: scorePatternExample(pattern, stripTags(example.kanji)) }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  const picked = ranked.find((item) => !used.has(item.index)) ?? ranked[0];
  return picked ? { example: examples[picked.index], index: picked.index } : null;
}

function ConjCard({
  forms,
  label,
  hint,
  patternNumber,
  totalPatterns,
  onNext,
  onBack,
}: {
  forms: ConjFormId[];
  label: string;
  hint: string;
  patternNumber: number;
  totalPatterns: number;
  onNext: () => void;
  onBack?: () => void;
}) {
  const [active, setActive] = useState<ConjFormId>(forms[0]);
  const formName = label.charAt(0).toLowerCase() + label.slice(1);
  return (
    <div className="ls-intro ls-conj">
      {onBack && (
        <button type="button" className="ls-back" onClick={onBack}>
          <ArrowLeft size={14} /> Kembali
        </button>
      )}
      <p className="ls-kicker">CARA UBAH BENTUK · MATERI {patternNumber}/{totalPatterns}</p>
      <h2 className="ls-goal">Cara mengubah kata kerja ke {formName}</h2>
      <p className="ls-conj__lead">
        {hint} Perhatikan kalimat di bawah: semua kata yang berubah diganti bersamaan, lalu coba
        kata kerjanya satu per satu.
      </p>
      <SentenceChangeDemo form={active} />
      <div className="ls-conj__lab">
        <ConjugationLab initialForm={active} forms={forms} onFormChange={setActive} />
      </div>
      <p className="ls-conj__next">
        Setelah paham cara mengubahnya, lanjut ke <b>contoh kalimat</b> yang memakai {formName}.
      </p>
      <div className="ls-actions">
        <button type="button" className="ls-btn ls-btn--primary ls-btn--cta" onClick={onNext}>
          Lanjut ke materi <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}

function RefCard({
  lesson,
  patternNumber,
  totalPatterns,
  onNext,
  onBack,
}: {
  lesson: ReferenceLesson;
  patternNumber: number;
  totalPatterns: number;
  onNext: () => void;
  onBack?: () => void;
}) {
  return (
    <div className="ls-intro ls-conj ls-ref">
      {onBack && (
        <button type="button" className="ls-back" onClick={onBack}>
          <ArrowLeft size={14} /> Kembali
        </button>
      )}
      <p className="ls-kicker">DAFTAR BACAAN · MATERI {patternNumber}/{totalPatterns}</p>
      <h2 className="ls-goal">{lesson.title}</h2>
      <p className="ls-conj__lead">{lesson.hint}</p>
      <div className="ls-conj__lab">
        <ReferenceLab categories={lesson.categories} />
      </div>
      <p className="ls-conj__next">
        Setelah paham cara membacanya, lanjut ke <b>materi</b> dan contoh kalimatnya.
      </p>
      <div className="ls-actions">
        <button type="button" className="ls-btn ls-btn--primary ls-btn--cta" onClick={onNext}>
          Lanjut ke materi <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}

function IntroCard({
  meta,
  grammar,
  sentence,
  examples,
  patternLabel,
  patternNumber,
  totalPatterns,
  stage,
  vocab,
  vocabLesson,
  extraPatterns,
  startLabel,
  exampleLabel,
  onStart,
  onBack,
  backLabel,
}: {
  meta: PatternMeta;
  grammar?: LearningGrammarEntry;
  sentence: PracticeSentence;
  examples: PracticeSentence[];
  patternLabel: string;
  patternNumber: number;
  totalPatterns: number;
  stage: KanjiStage;
  vocab?: LearningBabData["vocab"];
  vocabLesson?: LearningVocabLesson;
  extraPatterns?: LearningSentencePattern[];
  startLabel?: string;
  exampleLabel?: string;
  onStart: () => void;
  onBack?: () => void;
  backLabel?: string;
}) {
  const showRomaji = useContext(RomajiContext);
  const isVocabLesson = !!vocabLesson;
  const isExtraPatterns = !vocabLesson && (extraPatterns?.length ?? 0) > 0;
  const kicker = isVocabLesson ? "KOSAKATA" : isExtraPatterns ? "POLA TAMBAHAN" : "INTI POLA";
  const rawExampleList = useMemo(
    () => [sentence, ...examples].map((item) => ({ id: item.translation, sentence: item, tokens: buildDisplayTokens(item) })),
    [sentence, examples],
  );
  const teachingSteps = useMemo(
    () =>
      (grammar?.teachingSections ?? []).map((section) => ({
        section,
        examples: (section.examples ?? [])
          .map((example) => {
            const exampleSentence = sentenceFromExample(example);
            return exampleSentence
              ? {
                  tokens: buildDisplayTokens(exampleSentence),
                  translation: exampleSentence.translation,
                }
              : null;
          })
          .filter((item): item is { tokens: Token[]; translation: string } => item !== null),
      })),
    [grammar],
  );
  const teachingExampleIds = useMemo(() => {
    const ids = new Set<string>();
    for (const step of teachingSteps) {
      for (const example of step.examples) ids.add(example.translation);
    }
    return ids;
  }, [teachingSteps]);
  const vocabPatterns = useMemo(() => {
    const lessonExamples = vocabLesson?.examples ?? [];
    const used = new Set<number>();
    return (vocabLesson?.sentencePatterns ?? []).map((pattern) => {
      if (pattern.example) {
        const patternSentence = sentenceFromExample({
          kanji: pattern.example,
          translation: pattern.translation ?? pattern.example,
        });
        return patternSentence
          ? { pattern, tokens: buildDisplayTokens(patternSentence), translation: pattern.translation ?? pattern.example }
          : { pattern, tokens: undefined, translation: undefined };
      }
      const picked = pickVocabPatternExample(pattern, lessonExamples, used);
      if (!picked) return { pattern, tokens: undefined, translation: undefined };
      used.add(picked.index);
      const patternSentence = sentenceFromExample(picked.example);
      return patternSentence
        ? { pattern, tokens: buildDisplayTokens(patternSentence), translation: picked.example.translation }
        : { pattern, tokens: undefined, translation: undefined };
    });
  }, [vocabLesson]);
  const extraPatternItems = useMemo(
    () =>
      (extraPatterns ?? []).map((pattern) => {
        if (!pattern.example) return { pattern, tokens: undefined, translation: undefined };
        const patternSentence = sentenceFromExample({
          kanji: pattern.example,
          translation: pattern.translation ?? pattern.example,
        });
        return patternSentence
          ? { pattern, tokens: buildDisplayTokens(patternSentence), translation: pattern.translation ?? pattern.example }
          : { pattern, tokens: undefined, translation: undefined };
      }),
    [extraPatterns],
  );
  const patternExampleIds = useMemo(() => {
    if (!isVocabLesson && !isExtraPatterns) return null;
    const ids = new Set<string>();
    for (const item of vocabPatterns) if (item.translation) ids.add(item.translation);
    for (const item of extraPatternItems) if (item.translation) ids.add(item.translation);
    return ids;
  }, [isVocabLesson, isExtraPatterns, vocabPatterns, extraPatternItems]);
  const exampleList = useMemo(() => {
    let list = rawExampleList;
    if (patternExampleIds?.size) list = list.filter((item) => !patternExampleIds.has(item.id));
    if (teachingExampleIds.size) list = list.filter((item) => !teachingExampleIds.has(item.id));
    return list;
  }, [patternExampleIds, rawExampleList, teachingExampleIds]);
  return (
    <div className="ls-intro">
      {onBack && (
        <button type="button" className="ls-back" onClick={onBack}>
          <ArrowLeft size={14} /> {backLabel ?? "Kembali"}
        </button>
      )}
      <p className="ls-kicker">{kicker} · MATERI {patternNumber}/{totalPatterns}</p>
      <h2 className="ls-goal">{meta.goal}</h2>
      {!isVocabLesson && !isExtraPatterns && grammar && (grammar.explanation || (grammar.teachingSections?.length ?? 0) > 0) && (
        <div className="ls-teaching">
          {grammar.explanation && (
            <GrammarInlineText value={grammar.explanation} className="ls-teaching__lead" />
          )}
          {teachingSteps.map(({ section, examples: stepExamples }, index) => (
            <section key={index} className="ls-teaching__section">
              <p className="ls-insight__title">
                <GrammarInlineText value={section.heading} className="ls-insight__titleText" />
              </p>
              {(section.paragraphs ?? []).map((paragraph, paragraphIndex) => (
                <GrammarInlineText
                  key={paragraphIndex}
                  value={paragraph}
                  className="ls-teaching__text"
                />
              ))}
              {section.points && section.points.length > 0 && (
                <ul className="ls-teaching__points">
                  {section.points.map((point, pointIndex) => (
                    <li key={pointIndex}>
                      <GrammarInlineText value={point} className="ls-teaching__text" />
                    </li>
                  ))}
                </ul>
              )}
              {stepExamples.length > 0 && (
                <div className="ls-teaching__examples">
                  {stepExamples.map((example, exampleIndex) => (
                    <div key={exampleIndex} className="ls-teaching__example">
                      <SentencePair
                        tokens={example.tokens}
                        stage={stage}
                        translation={example.translation}
                        jpClassName="ls-teaching__exjp jp"
                        idClassName="ls-teaching__exid"
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
      {vocabLesson && (
        <div className="ls-lesson">
          <GrammarInlineText value={vocabLesson.explanation} className="ls-vocab-note" />
          {vocabLesson.focusWords && vocabLesson.focusWords.length > 0 && (
            <div className="ls-focus">
              <span className="ls-formula__label">Kata kunci</span>
              <ul className="ls-focus__list">
                {vocabLesson.focusWords.map((word) => {
                  const item = vocab?.find((entry) => entry.kanji === word || entry.kana === word);
                  const romaji = showRomaji ? wordRomaji(word, item?.kana) : "";
                  return (
                    <li key={word} className="ls-focus__item">
                      <span className="ls-focus__jp jp">{word}</span>
                      {item?.kana && item.kana !== word && (
                        <span className="ls-focus__kana jp">{item.kana}</span>
                      )}
                      {romaji && (
                        <span className="ls-focus__romaji" lang="ja-Latn">
                          {romaji}
                        </span>
                      )}
                      {item?.meaning && <span className="ls-focus__meaning">{item.meaning}</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          {vocabPatterns.length > 0 && (
            <div className="ls-patterns">
              <p className="ls-subhead">Pola kalimat</p>
              {vocabPatterns.map(({ pattern, tokens, translation }, index) => (
                <div key={`${pattern.title}-${index}`} className="ls-pattern">
                  <p className="ls-pattern__title">{pattern.title}</p>
                  <div className="ls-pattern__row">
                    <span className="ls-pattern__tag">Rumus</span>
                    <GrammarInlineText value={pattern.formula} className="ls-insight__formula" />
                  </div>
                  <GrammarInlineText value={pattern.explanation} className="ls-insight__text" />
                  {tokens && (
                    <div className="ls-pattern__example">
                      <span className="ls-pattern__tag">Contoh</span>
                      <SentencePair
                        tokens={tokens}
                        stage={stage}
                        translation={translation}
                        jpClassName="ls-pattern__jp jp"
                        idClassName="ls-pattern__id"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          {vocabLesson.usageNotes && vocabLesson.usageNotes.length > 0 && (
            <div className="ls-insight-list">
              <p className="ls-subhead">Catatan pemakaian</p>
              {vocabLesson.usageNotes.map((note, index) => (
                <div key={index} className="ls-insight">
                  <p className="ls-insight__title">
                    <GrammarInlineText value={note.title} className="ls-insight__titleText" />
                  </p>
                  <GrammarInlineText value={note.text} className="ls-insight__text" />
                </div>
              ))}
            </div>
          )}
          {vocabLesson.collocations && vocabLesson.collocations.length > 0 && (
            <div className="ls-colloc">
              <p className="ls-subhead">Pasangan kata yang umum</p>
              <ul className="ls-colloc__list">
                {vocabLesson.collocations.map((item, index) => (
                  <li key={index} className="ls-colloc__item">
                    <span
                      className="ls-colloc__jp jp"
                      dangerouslySetInnerHTML={{ __html: item.phrase }}
                    />
                    <span className="ls-colloc__meaning">{item.meaning}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      {isExtraPatterns && extraPatterns && (
        <div className="ls-lesson">
          <div className="ls-patterns">
            <p className="ls-subhead">Pola kalimat</p>
            {extraPatternItems.map(({ pattern, tokens, translation }, index) => (
              <div key={`${pattern.title}-${index}`} className="ls-pattern">
                <p className="ls-pattern__title">{pattern.title}</p>
                <div className="ls-pattern__row">
                  <span className="ls-pattern__tag">Rumus</span>
                  <GrammarInlineText value={pattern.formula} className="ls-insight__formula" />
                </div>
                <GrammarInlineText value={pattern.explanation} className="ls-insight__text" />
                {tokens && (
                  <div className="ls-pattern__example">
                    <span className="ls-pattern__tag">Contoh</span>
                    <SentencePair
                      tokens={tokens}
                      stage={stage}
                      translation={translation}
                      jpClassName="ls-pattern__jp jp"
                      idClassName="ls-pattern__id"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {meta.formula.length > 0 && !isVocabLesson && (
        <div className="ls-formula-row">
          <span className="ls-formula__label">Rumus</span>
          <div className="ls-formula">
            {meta.formula.map((part, index) => (
              <span key={index} className="ls-formula__part">
                {part}
              </span>
            ))}
          </div>
        </div>
      )}
      {exampleList.length > 0 && (
        <div className="ls-example">
          <p className="ls-example__label">
            {isVocabLesson || isExtraPatterns ? "Contoh lain" : exampleLabel ?? "Contoh"}
          </p>
          <div className="ls-example__list">
            {exampleList.map((example, index) => (
              <div key={`${index}-${example.id}`} className="ls-example__item">
                <SentencePair
                  tokens={example.tokens}
                  stage={stage}
                  translation={example.sentence.translation}
                  jpClassName="ls-example__jp jp"
                  idClassName="ls-example__id"
                />
              </div>
            ))}
          </div>
        </div>
      )}
      {patternLabel && !isVocabLesson && !isExtraPatterns && (
        <p className="ls-pattern-label jp">{patternLabel}</p>
      )}
      <div className="ls-actions">
        <button type="button" className="ls-btn ls-btn--primary ls-btn--cta" onClick={onStart}>
          {startLabel ?? (isVocabLesson || isExtraPatterns ? "Mulai latihan" : "Mulai susun")}{" "}
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}

/* ------------------------- Susun kalimat ------------------------ */

type DragInfo = {
  id: number;
  from: "tray" | "board";
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  moved: boolean;
  over: "board" | "tray" | null;
  overIndex: number | null;
  tilt: number;
  /** Titik terakhir celah berpindah (peredam supaya tidak bolak-balik). */
  lockX?: number;
  lockY?: number;
};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* FLIP: kartu meluncur dari posisi lama ke posisi baru (termasuk baki <-> papan).
   Posisi disimpan relatif ke root supaya tidak terpengaruh scroll. */
function useFlip(skipId: number | undefined, deps: unknown[]) {
  const rootRef = useRef<HTMLDivElement>(null);
  const positions = useRef(new Map<string, { x: number; y: number }>());
  const running = useRef(new WeakMap<Element, Animation>());
  const mounted = useRef(false);
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (mounted.current) root.dataset.moved = "1";
    mounted.current = true;
    const base = root.getBoundingClientRect();
    root.querySelectorAll<HTMLElement>("[data-flip]").forEach((el) => {
      const key = el.dataset.flip as string;
      if (key === String(skipId)) return;
      const active = running.current.get(el);
      const visual = active?.playState === "running" ? el.getBoundingClientRect() : null;
      active?.cancel();
      const rect = el.getBoundingClientRect();
      const next = { x: rect.left - base.left, y: rect.top - base.top };
      const prev = visual ? { x: visual.left - base.left, y: visual.top - base.top } : positions.current.get(key);
      positions.current.set(key, next);
      if (!prev || reducedMotion()) return;
      const dx = prev.x - next.x;
      const dy = prev.y - next.y;
      if (Math.abs(dx) + Math.abs(dy) < 2) return;
      running.current.set(
        el,
        el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
          duration: 320,
          easing: "cubic-bezier(0.2, 1.25, 0.4, 1)",
        }),
      );
    });
  }, deps);
  /** Catat titik lepas, supaya kartu mendarat dari posisi jari/kursor. */
  const dropFrom = useCallback((id: number, left: number, top: number) => {
    const base = rootRef.current?.getBoundingClientRect();
    if (base) positions.current.set(String(id), { x: left - base.left, y: top - base.top });
  }, []);
  return { rootRef, dropFrom };
}

function ArrangeExercise({
  item,
  meta,
  vocab,
  nonce,
  step,
  stepTotal,
  isLast,
  stage,
  onDone,
  onNext,
  onBack,
  onMaterial,
  onPlayVocab,
}: {
  item: Extract<SessionItem, { kind: "arrange" | "translate" }>;
  meta: PatternMeta;
  vocab: LearningBabData["vocab"];
  nonce: number;
  step: number;
  stepTotal: number;
  isLast: boolean;
  stage: KanjiStage;
  onDone: (result: ExerciseResult) => void;
  onNext: () => void;
  onBack?: () => void;
  onMaterial?: () => void;
  onPlayVocab?: (entry: LearningVocabEntry) => void;
}) {
  const built = useMemo(() => buildTiles(item.sentence, nonce, vocab), [item.sentence, nonce, vocab]);
  const tileById = useMemo(() => new Map(built.all.map((tile) => [tile.id, tile])), [built]);
  const targetTexts = useMemo(() => built.target.map((tile) => tile.plain), [built]);
  const targetDisplay = useMemo(
    () => built.target.map((tile) => tokenDisplay(tile, stage)),
    [built, stage],
  );
  const glossary = useMemo(
    () => buildGlossary(built.target, vocab, tokenColorByWord(built.target)),
    [built, vocab],
  );

  const [tray, setTray] = useState<number[]>(built.tray);
  const [answer, setAnswer] = useState<number[]>([]);
  const [status, setStatus] = useState<"idle" | "wrong" | "correct">("idle");
  const [attempts, setAttempts] = useState(0);
  const [hintStage, setHintStage] = useState(0);
  const [hintUsage, setHintUsage] = useState(0);
  const [message, setMessage] = useState("");
  const doneRef = useRef(false);

  const total = targetTexts.length;

  const [drag, setDrag] = useState<DragInfo | null>(null);
  const dragRef = useRef<DragInfo | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const suppressClickRef = useRef(false);

  const resetStatus = useCallback(() => {
    setStatus((current) => (current === "correct" ? current : "idle"));
  }, []);

  const place = (id: number) => {
    if (suppressClickRef.current || status === "correct") return;
    setTray((current) => current.filter((value) => value !== id));
    setAnswer((current) => [...current, id]);
    resetStatus();
    setMessage("");
  };

  const unplace = (id: number) => {
    if (suppressClickRef.current || status === "correct") return;
    setAnswer((current) => current.filter((value) => value !== id));
    setTray((current) => (current.includes(id) ? current : [...current, id]));
    resetStatus();
    setMessage("");
  };

  const clearAll = () => {
    if (status === "correct") return;
    setTray([...tray, ...answer]);
    setAnswer([]);
    resetStatus();
    setMessage("");
  };

  const moveInBoard = (from: number, to: number) => {
    if (status === "correct") return;
    if (to < 0 || to >= answer.length || from === to) return;
    setAnswer((current) => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    resetStatus();
    setMessage("");
  };

  /* Titik lepas: apakah kursor di atas papan atau baki, dan kartu ke berapa di papan. */
  const hitTest = useCallback((x: number, y: number): { over: "board" | "tray" | null; overIndex: number | null } => {
    const inside = (rect: DOMRect) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    const boardEl = boardRef.current;
    if (boardEl && inside(boardEl.getBoundingClientRect())) {
      const box = boardEl.getBoundingClientRect();
      const px = x - box.left - boardEl.clientLeft;
      const py = y - box.top - boardEl.clientTop;
      const chips = Array.from(boardEl.querySelectorAll<HTMLElement>("[data-ans-index]")).filter(
        (chip) => chip.dataset.flip !== String(dragRef.current?.id),
      );
      let overIndex = chips.length;
      for (let k = 0; k < chips.length; k++) {
        const chip = chips[k];
        const bottom = chip.offsetTop + chip.offsetHeight;
        if (py < chip.offsetTop || (py <= bottom && px < chip.offsetLeft + chip.offsetWidth / 2)) {
          overIndex = k;
          break;
        }
      }
      return { over: "board", overIndex };
    }
    const trayEl = trayRef.current;
    if (trayEl && inside(trayEl.getBoundingClientRect())) return { over: "tray", overIndex: null };
    return { over: null, overIndex: null };
  }, []);

  const startDrag = (event: React.PointerEvent<HTMLButtonElement>, id: number, from: "tray" | "board") => {
    if (status === "correct") return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    dragRef.current = {
      id,
      from,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      moved: false,
      over: from === "board" ? "board" : null,
      overIndex: null,
      tilt: 0,
    };
  };

  const draggedId = drag?.moved ? drag.id : undefined;
  const { rootRef, dropFrom } = useFlip(draggedId, [tray, answer, draggedId, drag?.over, drag?.overIndex, status]);

  useEffect(() => {
    let settle = 0;
    const handleMove = (event: PointerEvent) => {
      const current = dragRef.current;
      if (!current || event.pointerId !== current.pointerId) return;
      if (!current.moved) {
        const dx = event.clientX - current.startX;
        const dy = event.clientY - current.startY;
        if (Math.hypot(dx, dy) < 7) return;
        current.moved = true;
        suppressClickRef.current = true;
        navigator.vibrate?.(8);
      }
      current.tilt = reducedMotion() ? 0 : Math.max(-10, Math.min(10, (event.clientX - current.x) * 0.9));
      window.clearTimeout(settle);
      settle = window.setTimeout(() => setDrag((value) => (value ? { ...value, tilt: 0 } : value)), 90);
      const { over, overIndex } = hitTest(event.clientX, event.clientY);
      current.x = event.clientX;
      current.y = event.clientY;
      let nextIndex = overIndex;
      if (over === "board" && current.over === "board" && current.overIndex != null && overIndex !== current.overIndex) {
        const slot = boardRef.current?.querySelector(".ls-drop-slot")?.getBoundingClientRect();
        const inSlot =
          !!slot &&
          event.clientX >= slot.left && event.clientX <= slot.right &&
          event.clientY >= slot.top && event.clientY <= slot.bottom;
        const barelyMoved =
          Math.hypot(event.clientX - (current.lockX ?? -999), event.clientY - (current.lockY ?? -999)) < 14;
        // Tahan celah di tempatnya kalau jari masih di atasnya atau baru saja pindah.
        if (inSlot || barelyMoved) nextIndex = current.overIndex;
        else {
          current.lockX = event.clientX;
          current.lockY = event.clientY;
        }
      }
      current.over = over;
      current.overIndex = nextIndex;
      setDrag({ ...current });
    };

    const finish = (event: PointerEvent) => {
      const current = dragRef.current;
      if (!current || event.pointerId !== current.pointerId) return;
      dragRef.current = null;
      window.clearTimeout(settle);
      setDrag(null);
      if (!current.moved) return;
      dropFrom(current.id, event.clientX - current.offsetX, event.clientY - current.offsetY);
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);
      const { over, overIndex } = current;
      if (current.from === "tray") {
        if (over !== "board") return;
        setTray((list) => list.filter((value) => value !== current.id));
        setAnswer((list) => {
          const next = [...list];
          const at = Math.max(0, Math.min(overIndex ?? next.length, next.length));
          next.splice(at, 0, current.id);
          return next;
        });
        resetStatus();
        setMessage("");
        return;
      }
      if (over === "board") {
        setAnswer((list) => {
          const from = list.indexOf(current.id);
          if (from < 0) return list;
          const next = list.filter((value) => value !== current.id);
          const to = Math.max(0, Math.min(overIndex ?? next.length, next.length));
          next.splice(to, 0, current.id);
          return next;
        });
        resetStatus();
        setMessage("");
      } else if (over === "tray") {
        setAnswer((list) => list.filter((value) => value !== current.id));
        setTray((list) => (list.includes(current.id) ? list : [...list, current.id]));
        resetStatus();
        setMessage("");
      }
    };

    const cancel = (event: PointerEvent) => {
      const current = dragRef.current;
      if (!current || event.pointerId !== current.pointerId) return;
      dragRef.current = null;
      setDrag(null);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", cancel);
      window.clearTimeout(settle);
    };
  }, [hitTest, resetStatus, dropFrom]);

  const hintFirstToken = () => {
    if (status === "correct") return;
    let prefix = 0;
    while (prefix < answer.length && prefix < total && tileById.get(answer[prefix])?.plain === targetTexts[prefix]) {
      prefix += 1;
    }
    if (prefix >= total) return;
    const targetId = prefix;
    setAnswer([...answer.slice(0, prefix), targetId]);
    setTray([...answer.slice(prefix), ...tray].filter((id) => id !== targetId));
    setStatus("idle");
    setMessage("");
  };

  const openHint = () => {
    if (status === "correct") return;
    setHintUsage((value) => value + 1);
    if (hintStage === 0) {
      setHintStage(1);
      return;
    }
    if (hintStage === 1) {
      hintFirstToken();
      setHintStage(2);
    }
  };

  const checkAnswer = () => {
    if (status === "correct" || answer.length === 0) return;
    const userTexts = answer.map((id) => tileById.get(id)?.plain ?? "");
    const solved = answer.length === total && userTexts.every((text, index) => text === targetTexts[index]);
    if (solved) {
      setStatus("correct");
      setMessage(meta.short);
      if (!doneRef.current) {
        doneRef.current = true;
        onDone({ firstTry: attempts === 0, hints: hintUsage });
      }
      return;
    }
    // Cari letak kesalahan pertama.
    let firstBad = -1;
    for (let index = 0; index < total; index++) {
      if (!userTexts[index] || userTexts[index] !== targetTexts[index]) {
        firstBad = index;
        break;
      }
    }
    const extras = answer
      .map((id) => tileById.get(id))
      .filter((tile): tile is BaseTile => !!tile && !!tile.distractor)
      .map((tile) => `「${tokenDisplay(tile, stage)}」`);
    const parts: string[] = [];
    if (extras.length > 0) parts.push(`Ada kartu yang tidak perlu: ${extras.join(", ")}.`);
    if (firstBad >= 0) {
      const userTile = tileById.get(answer[firstBad]);
      if (userTile) {
        parts.push(
          `Kartu ke-${firstBad + 1} belum tepat: kamu menaruh 「${tokenDisplay(userTile, stage)}」, seharusnya 「${targetDisplay[firstBad]}」.`,
        );
      } else {
        parts.push(`Kartu ke-${firstBad + 1} belum ada. Di posisi itu seharusnya 「${targetDisplay[firstBad]}」.`);
      }
    } else if (answer.length < total) {
      parts.push(`Masih kurang ${total - answer.length} kartu.`);
    } else if (answer.length > total) {
      parts.push(`Kartu terlalu banyak ${answer.length - total}.`);
    }
    if (parts.length === 0) parts.push("Susunan belum tepat. Coba periksa lagi.");
    setStatus("wrong");
    setAttempts((value) => value + 1);
    setMessage(parts.join(" "));
  };

  const markOf = (id: number, index: number): "ok" | "bad" | undefined => {
    if (status === "correct") return "ok";
    if (status === "wrong") {
      return tileById.get(id)?.plain === targetTexts[index] ? "ok" : "bad";
    }
    return undefined;
  };

  const dragTile = drag?.moved ? tileById.get(drag.id) : undefined;
  const boardDragging = !!drag?.moved && drag.over === "board";
  const trayDragging = !!drag?.moved && drag.over === "tray" && drag.from === "board";

  return (
    <div ref={rootRef} className={`ls-item ls-item--arrange${drag?.moved ? " is-dragging" : ""}`}>
      <div className="ls-prompt">
        <div className="ls-prompt__nav">
          {onBack ? (
            <button type="button" className="ls-back" onClick={onBack}>
              <ArrowLeft size={14} /> Kembali
            </button>
          ) : (
            <span />
          )}
          {onMaterial && (
            <button type="button" className="ls-back ls-back--material" onClick={onMaterial}>
              <BookOpen size={13} /> Belajar lagi materinya
            </button>
          )}
        </div>
        <div className="ls-prompt__meta">
          <p className="ls-kicker">
            {item.review ? "ULANGAN" : item.kind === "translate" ? "TERJEMAHAN" : "SUSUN KALIMAT"}
          </p>
          <span className="ls-prompt__step">
            Soal {step}/{stepTotal}
          </span>
        </div>
        <p className="ls-prompt__label">
          {item.kind === "translate" ? "Terjemahkan ke bahasa Jepang" : "Artinya"}
        </p>
        <p className="ls-prompt__id">{item.sentence.translation}</p>
        <p className="ls-prompt__sub">{item.caption}</p>
      </div>

      <VocabPanel entries={glossary} stage={stage} vocab={vocab} onPlay={onPlayVocab} />

      <div className="ls-board-wrap">
        <div className="ls-board-head">
          <span>Kalimatmu</span>
          <span className={`ls-board__count${answer.length === total ? " is-full" : ""}`}>{answer.length}/{total}</span>
        </div>
        <div
          ref={boardRef}
          className={`ls-board${status === "wrong" ? " is-wrong" : ""}${status === "correct" ? " is-correct" : ""}${boardDragging ? " is-dragover" : ""}`}
        >
          {answer.length === 0 && !boardDragging && (
            <span className="ls-board__empty">Ketuk kartu di bawah, atau seret ke sini untuk menyusun kalimat</span>
          )}
          {answer.map((id, index) => {
            const tile = tileById.get(id);
            if (!tile) return null;
            const mark = markOf(id, index);
            const isDragging = !!drag?.moved && drag.id === id;
            const draggedAt = drag?.moved ? answer.indexOf(drag.id) : -1;
            const slotIndex = index - (draggedAt >= 0 && draggedAt < index ? 1 : 0);
            const showSlot = boardDragging && drag?.overIndex === slotIndex && !isDragging;
            return (
              <Fragment key={id}>
                {showSlot && <span className="ls-drop-slot" style={{ width: drag?.width, height: drag?.height }} aria-hidden="true" />}
                <button
                  type="button"
                  data-ans-index={index}
                  data-flip={id}
                  data-token={tile.plain}
                  className={`ls-chip ls-chip--answer${mark ? ` is-${mark}` : ""}${status === "correct" ? " is-pop" : ""}${isDragging ? " is-dragging" : ""}`}
                  style={{ ["--role" as string]: wordColor(tile.colorIndex) ?? NEUTRAL_TONE,
                    ["--i" as string]: index,
                    // Inline supaya tidak bisa kalah oleh aturan CSS lain.
                    ...(isDragging
                      ? { position: "absolute", visibility: "hidden", pointerEvents: "none", transition: "none" }
                      : null),
                  }}
                  onPointerDown={(event) => startDrag(event, id, "board")}
                  onClick={() => unplace(id)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowLeft") {
                      event.preventDefault();
                      moveInBoard(index, index - 1);
                    } else if (event.key === "ArrowRight") {
                      event.preventDefault();
                      moveInBoard(index, index + 1);
                    }
                  }}
                  disabled={status === "correct"}
                  aria-label={`Kartu ${tokenDisplay(tile, stage)} di posisi ${index + 1}. Klik untuk mengembalikan, seret atau pakai panah kiri-kanan untuk memindah.`}
                >
                  <TokenText token={tile} kanaFirst={stage.kanaFirst} stage={stage} />
                </button>
              </Fragment>
            );
          })}
          {boardDragging && drag?.overIndex === answer.filter((id) => id !== drag.id).length && (
            <span className="ls-drop-slot" style={{ width: drag.width, height: drag.height }} aria-hidden="true" />
          )}
          {status === "correct" && (
            <span className="ls-stamp" aria-hidden="true">
              正
            </span>
          )}
        </div>
      </div>

      <div className="ls-tray-wrap">
        <div className="ls-board-head">
          <span>Kartu kata</span>
          <span>ketuk atau seret</span>
        </div>
        <div
          ref={trayRef}
          className={`ls-tray${trayDragging ? " is-dragover" : ""}`}
          aria-label="Kartu kata"
        >
          {tray.map((id, index) => {
            const tile = tileById.get(id);
            if (!tile) return null;
            return (
              <button
                key={id}
                type="button"
                data-token={tile.plain}
                data-flip={id}
                className={`ls-chip ls-chip--tray${drag?.moved && drag.id === id ? " is-dragging" : ""}`}
                style={{ ["--role" as string]: wordColor(tile.colorIndex) ?? NEUTRAL_TONE, ["--i" as string]: index }}
                onPointerDown={(event) => startDrag(event, id, "tray")}
                onClick={() => place(id)}
                disabled={status === "correct"}
              >
                <TokenText token={tile} kanaFirst={stage.kanaFirst} stage={stage} />
              </button>
            );
          })}
          {tray.length === 0 && (
            <span className="ls-tray__empty">Semua kartu sudah dipakai.</span>
          )}
        </div>
      </div>

      <div role="status" aria-live="polite" className="ls-feedback-slot">
        {status === "wrong" && message && (
          <p className="ls-feedback ls-feedback--bad">
            <XCircle size={16} /> <span>{message}</span>
          </p>
        )}
        {status === "correct" && (
          <p className="ls-feedback ls-feedback--ok">
            <CheckCircle2 size={16} /> <span>
              <b>{attempts === 0 ? "Tepat!" : "Benar!"}</b> {message}
            </span>
          </p>
        )}
      </div>

      {hintStage > 0 && status !== "correct" && <HintPanel meta={meta} />}

      <div className="ls-actions">
        {status !== "correct" ? (
          <>
            <button type="button" className="ls-btn ls-btn--ghost" onClick={openHint} disabled={hintStage >= 2}>
              <Lightbulb size={16} /> Petunjuk{hintUsage > 0 ? ` (${hintUsage})` : ""}
            </button>
            <button
              type="button"
              className="ls-btn ls-btn--ghost ls-btn--icon"
              onClick={clearAll}
              disabled={answer.length === 0}
              aria-label="Hapus semua kartu di jawaban"
            >
              <RotateCcw size={16} />
            </button>
            <button
              type="button"
              className="ls-btn ls-btn--primary ls-btn--grow"
              onClick={checkAnswer}
              disabled={answer.length === 0}
            >
              <Check size={17} /> Periksa
            </button>
          </>
        ) : (
          <button type="button" className="ls-btn ls-btn--primary ls-btn--wide" onClick={onNext}>
            {isLast ? "Lihat hasil" : "Soal berikutnya"} <ArrowRight size={17} />
          </button>
        )}
      </div>

      {drag?.moved && dragTile && typeof document !== "undefined"
        ? createPortal(
            <div
              className="ls ls-drag-ghost"
              style={{
                width: drag.width,
                height: drag.height,
                transform: `translate3d(${drag.x - drag.offsetX}px, ${drag.y - drag.offsetY}px, 0)`,
                ["--role" as string]: wordColor(dragTile.colorIndex) ?? NEUTRAL_TONE,
              }}
              aria-hidden="true"
            >
              <span className="ls-drag-ghost__card" style={{ rotate: `${drag.tilt}deg` }}>
                <TokenText token={dragTile} kanaFirst={stage.kanaFirst} stage={stage} />
              </span>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

/* ------------------------ Pilih arti (JP→ID) --------------------- */

function ChoiceExercise({
  item,
  meta,
  vocab,
  step,
  stepTotal,
  isLast,
  stage,
  onDone,
  onNext,
  onBack,
  onMaterial,
  onPlayVocab,
}: {
  item: Extract<SessionItem, { kind: "choice" }>;
  meta: PatternMeta;
  vocab: LearningBabData["vocab"];
  step: number;
  stepTotal: number;
  isLast: boolean;
  stage: KanjiStage;
  onDone: (result: ExerciseResult) => void;
  onNext: () => void;
  onBack?: () => void;
  onMaterial?: () => void;
  onPlayVocab?: (entry: LearningVocabEntry) => void;
}) {
  const target = useMemo(() => buildTarget(item.sentence), [item.sentence]);
  const glossary = useMemo(
    () => buildGlossary(target, vocab, tokenColorByWord(target)),
    [target, vocab],
  );

  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [hints, setHints] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  const doneRef = useRef(false);

  const pick = (option: string) => {
    if (solved) return;
    if (option === item.sentence.translation) {
      setSolved(true);
      if (!doneRef.current) {
        doneRef.current = true;
        onDone({ firstTry: attempts === 0, hints });
      }
      return;
    }
    setAttempts((value) => value + 1);
    setWrongIds((current) => (current.includes(option) ? current : [...current, option]));
  };

  return (
    <div className="ls-item">
      <div className="ls-prompt">
        <div className="ls-prompt__nav">
          {onBack ? (
            <button type="button" className="ls-back" onClick={onBack}>
              <ArrowLeft size={14} /> Kembali
            </button>
          ) : (
            <span />
          )}
          {onMaterial && (
            <button type="button" className="ls-back ls-back--material" onClick={onMaterial}>
              <BookOpen size={13} /> Belajar lagi materinya
            </button>
          )}
        </div>
        <div className="ls-prompt__meta">
          <p className="ls-kicker">{item.review ? "ULANGAN" : "PILIH ARTI"}</p>
          <span className="ls-prompt__step">
            Soal {step}/{stepTotal}
          </span>
        </div>
        <p className="ls-prompt__sub">{item.caption}</p>
      </div>

      <div className="ls-jp-card">
        <SentencePair tokens={target} stage={stage} jpClassName="ls-jp-card__jp jp" />
      </div>

      <VocabPanel entries={glossary} stage={stage} vocab={vocab} onPlay={onPlayVocab} />

      <div className="ls-options">
        {item.options.map((option) => {
          const isWrong = wrongIds.includes(option);
          const isCorrect = solved && option === item.sentence.translation;
          return (
            <button
              key={option}
              type="button"
              className={`ls-option${isWrong ? " is-wrong" : ""}${isCorrect ? " is-correct" : ""}`}
              onClick={() => pick(option)}
              disabled={isWrong || solved}
            >
              <span>{option}</span>
              {isWrong && <X size={16} />}
              {isCorrect && <Check size={16} />}
            </button>
          );
        })}
      </div>

      <div role="status" aria-live="polite" className="ls-feedback-slot">
        {attempts > 0 && !solved && (
          <p className="ls-feedback ls-feedback--bad">
            <XCircle size={16} /> <span>Belum tepat. Baca lagi kalimat Jepangnya dan cocokkan dengan kosakata di atas.</span>
          </p>
        )}
        {solved && (
          <p className="ls-feedback ls-feedback--ok">
            <CheckCircle2 size={16} /> <span>
              <b>{attempts === 0 ? "Tepat!" : "Benar!"}</b> {meta.short}
            </span>
          </p>
        )}
      </div>

      {hintOpen && !solved && <HintPanel meta={meta} />}

      <div className="ls-actions">
        {!solved ? (
          <button
            type="button"
            className="ls-btn ls-btn--ghost"
            onClick={() => {
              setHints((value) => value + 1);
              setHintOpen(true);
            }}
          >
            <Lightbulb size={16} /> Petunjuk{hints > 0 ? ` (${hints})` : ""}
          </button>
        ) : null}
        {solved && (
          <button type="button" className="ls-btn ls-btn--primary ls-btn--grow" onClick={onNext}>
            {isLast ? "Lihat hasil" : "Soal berikutnya"} <ArrowRight size={17} />
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------------------- Hasil ---------------------------- */

function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = reducedMotion() ? 1 : Math.min(1, (now - start) / 900);
      setShown(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span>{shown}</span>;
}

function DoneCard({
  goal,
  score,
  bestScore,
  firstTry,
  total,
  hints,
  hasNext,
  nextNumber,
  nextGoal,
  nextBabNumber,
  hasNextBab,
  onRepeat,
  onNext,
  onQuiz,
  onBack,
  vocabOnly,
}: {
  goal: string;
  score: number;
  bestScore: number;
  firstTry: number;
  total: number;
  hints: number;
  hasNext: boolean;
  nextNumber: number;
  nextGoal?: string;
  nextBabNumber: number;
  hasNextBab: boolean;
  onRepeat: () => void;
  onNext: () => void;
  onQuiz: () => void;
  onBack?: () => void;
  vocabOnly?: boolean;
}) {
  const praise = score >= 85 ? "Luar biasa!" : score >= 60 ? "Bagus, terus berlatih!" : "Sudah selesai — ulangi sekali lagi biar makin nempel.";
  return (
    <div className="ls-done">
      {onBack && (
        <button type="button" className="ls-back ls-back--center" onClick={onBack}>
          <ArrowLeft size={14} /> Kembali
        </button>
      )}
      <Trophy size={30} className="ls-done__icon" />
      <p className="ls-kicker">SESI SELESAI</p>
      <h2 className="ls-done__title">{goal}</h2>
      <div className="ls-done__score">
        <CountUp value={score} />
        <small>/100</small>
      </div>
      <p className="ls-done__praise">{praise}</p>
      <div className="ls-done__stats">
        <span>
          <b>{firstTry}</b>/{total} benar sekali coba
        </span>
        <span>
          <b>{hints}</b>× petunjuk
        </span>
        <span>
          skor terbaik <b>{bestScore}</b>
        </span>
      </div>
      {hasNext && nextGoal ? (
        <p className="ls-done__next">
          Berikutnya · Materi {nextNumber}: <span>{nextGoal}</span>
        </p>
      ) : hasNextBab ? (
        <p className="ls-done__next">
          Semua {vocabOnly ? "materi" : "pola"} di bab ini sudah selesai. Lanjut ke Bab {nextBabNumber} lewat kuis singkat.
        </p>
      ) : (
        <p className="ls-done__next">
          Semua {vocabOnly ? "materi" : "pola"} di bab ini sudah selesai. Ikuti kuis singkat untuk menuntaskan bab ini.
        </p>
      )}
      <div className="ls-done__actions">
        {hasNext ? (
          <button type="button" className="ls-btn ls-btn--primary ls-btn--wide" onClick={onNext}>
            Lanjut ke Materi {nextNumber} <ArrowRight size={17} />
          </button>
        ) : (
          <button type="button" className="ls-btn ls-btn--primary ls-btn--wide" onClick={onQuiz}>
            <CheckCircle2 size={17} /> {hasNextBab ? `Kuis & Lanjut ke Bab ${nextBabNumber}` : "Kuis Bab Ini"}
          </button>
        )}
        <button type="button" className="ls-btn ls-btn--ghost ls-btn--wide" onClick={onRepeat}>
          <RotateCcw size={16} /> Ulangi materi
        </button>
      </div>
    </div>
  );
}

/* Daftar lengkap kosakata bab (khusus bab kosakata N3): dilipat supaya panggung
   sesi tetap ringkas, tetapi semua kata + audio tetap bisa dibuka kapan saja. */
function VocabAllPanel({
  vocab,
  attribution,
  tips,
  onPlay,
  kanjiTip,
}: {
  vocab: LearningVocabEntry[];
  attribution?: string;
  tips?: string;
  onPlay?: (entry: LearningVocabEntry) => void;
  kanjiTip?: boolean;
}) {
  const showRomaji = useContext(RomajiContext);
  if (!vocab.length) return null;
  const row = (entry: LearningVocabEntry, index: number) => {
    const romaji = showRomaji ? wordRomaji(entry.kanji, entry.kana) : "";
    const body = (
      <>
        <span className="ls-vocaball__jp jp">
          {entry.kanji}
          {entry.kana && entry.kana !== entry.kanji && <small>{entry.kana}</small>}
          {romaji && (
            <small className="ls-vocaball__romaji" lang="ja-Latn">
              {romaji}
            </small>
          )}
        </span>
        <span className="ls-vocaball__leader" aria-hidden="true" />
        <span className="ls-vocaball__meaning">{entry.meaning}</span>
        {onPlay && <Volume2 size={13} className="ls-vocaball__play" aria-hidden />}
      </>
    );
    return (
      <li key={`${entry.kanji}-${index}`} className="ls-vocaball__item">
        {onPlay ? (
          <button
            type="button"
            className="ls-vocaball__row"
            onClick={() => onPlay(entry)}
            aria-label={`Putar suara ${entry.kana || entry.kanji}`}
          >
            {body}
          </button>
        ) : (
          <div className="ls-vocaball__row">{body}</div>
        )}
      </li>
    );
  };
  return (
    <details className="ls-vocaball" data-kanji-tip={kanjiTip ? "on" : undefined}>
      <summary>
        <span>Daftar kosakata bab ini</span>
        <span className="ls-vocaball__count">{vocab.length} kata</span>
      </summary>
      <div className="ls-vocaball__body">
        {tips && (
          <div className="ls-vocaball__tips">
            <GrammarInlineText value={tips} className="ls-vocab-note" />
          </div>
        )}
        <ul className="ls-vocaball__list">{vocab.map(row)}</ul>
        {attribution && <p className="ls-vocaball__attr">{attribution}</p>}
      </div>
    </details>
  );
}

/* ------------------------------------------------------------------ */
/*  Root sesi                                                          */
/* ------------------------------------------------------------------ */

function PatternSession({
  babData,
  practiceBank,
  onQuiz,
  onExit,
  badge,
  quizOpen = false,
  vocabOnly = false,
  onPlayVocab,
}: {
  babData: LearningBabData;
  practiceBank: Record<string, PracticeSentence[]> | null;
  onQuiz: () => void;
  onExit?: () => void;
  badge?: string;
  quizOpen?: boolean;
  vocabOnly?: boolean;
  onPlayVocab?: (entry: LearningVocabEntry) => void;
}) {
  const bab = Number(babData.bab) || 1;
  const translationPracticeHref = hasTranslationPracticeBank(bab)
    ? "/latihan-terjemahan?bab=" + bab
    : null;
  const patterns = babData.grammar ?? [];
  const totalPatterns = patterns.length;

  const [showRomaji, setShowRomaji] = useState(() => {
    try {
      return window.localStorage.getItem(ROMAJI_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [romajiHint, setRomajiHint] = useState(false);
  const [progress, setProgress] = useState<LessonBabProgress>(() => getLessonBabProgress(bab));
  const [patternIndex, setPatternIndex] = useState(() => {
    const initial = getLessonBabProgress(bab).current;
    return Math.min(Math.max(0, initial), Math.max(0, patterns.length - 1));
  });
  const [itemIndex, setItemIndex] = useState(0);
  const [reviewReturn, setReviewReturn] = useState<number | null>(null);
  const [nonce, setNonce] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev" | "repeat">("next");
  const [stats, setStats] = useState({ firstTry: 0, total: 0, hints: 0 });
  const [sessionDone, setSessionDone] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const leaveTimerRef = useRef<number | null>(null);

  const meta = useMemo(
    () => applyConjExampleMeta(getPatternMeta(babData, patternIndex), bab, patternIndex),
    [bab, babData, patternIndex],
  );
  // Kumpulan kalimat satu bab untuk pengecoh pilihan arti: bank latihan bab ini
  // ditambah contoh grammar tiap pola (supaya selalu ada cukup pengecoh).
  const babPool = useMemo(() => {
    const pool: PracticeSentence[] = [];
    const seen = new Set<string>();
    const add = (sentence: PracticeSentence) => {
      if (!sentence.translation || seen.has(sentence.translation)) return;
      seen.add(sentence.translation);
      pool.push(sentence);
    };
    const prefix = `${bab}:`;
    for (const [key, list] of Object.entries(practiceBank ?? {})) {
      if (!key.startsWith(prefix) || !Array.isArray(list)) continue;
      for (const sentence of list) add(sentence);
    }
    for (const grammar of babData.grammar ?? []) {
      for (const sentence of exampleSentences(grammar)) add(sentence);
    }
    return pool;
  }, [bab, babData.grammar, practiceBank]);
  const items = useMemo(
    () => buildSessionItems(bab, patternIndex, practiceBank, babData.grammar?.[patternIndex], babPool),
    [bab, patternIndex, practiceBank, babData.grammar, babPool],
  );
  const currentItem = items[itemIndex];
  const introIndex = useMemo(() => items.findIndex((item) => item.kind === "intro"), [items]);
  const firstExerciseIndex = useMemo(
    () => items.findIndex((item) => item.kind !== "intro" && item.kind !== "conj" && item.kind !== "ref"),
    [items],
  );
  const exerciseTotal = Math.max(1, items.length - Math.max(0, firstExerciseIndex));
  const activeConj = !sessionDone && currentItem?.kind === "conj" ? currentItem : null;
  const navRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [navStuck, setNavStuck] = useState(false);
  const stageKey = `${patternIndex}-${itemIndex}-${sessionDone ? 1 : 0}-${nonce}`;
  const lastStageKeyRef = useRef(stageKey);

  // Mulai sesi dari atas halaman.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(
    () => () => {
      if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current);
    },
    [],
  );

  // Animasi keluar dulu sebelum panggung diganti, supaya perpindahan soal terasa halus.
  const transitionStage = useCallback((action: () => void) => {
    if (leaveTimerRef.current) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      action();
      return;
    }
    setLeaving(true);
    leaveTimerRef.current = window.setTimeout(() => {
      leaveTimerRef.current = null;
      setLeaving(false);
      action();
    }, 190);
  }, []);

  // Tandai saat nav menempel di atas (supaya kontennya menghindari tombol kembali & pil kecepatan audio).
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => setNavStuck(!entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Setelah pindah materi/soal, geser panggung soal dengan lembut ke bawah nav sticky.
  // Kalau panggung sudah pas di posisi itu, jangan menggulir sama sekali supaya tidak terasa lompat.
  useEffect(() => {
    if (lastStageKeyRef.current === stageKey) return;
    lastStageKeyRef.current = stageKey;
    const stage = stageRef.current;
    if (!stage) return;
    const navH = navRef.current?.getBoundingClientRect().height ?? 56;
    const safeTop = navH + 16;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    const rect = stage.getBoundingClientRect();
    const bottomReserve = window.matchMedia("(max-width: 767px)").matches ? 104 : 72;
    const visibleBottom = window.innerHeight - bottomReserve;
    // Kartu hasil: pastikan tombol aksinya kelihatan penuh tanpa harus scroll.
    const doneActions = stage.querySelector<HTMLElement>(".ls-done__actions");
    if (doneActions) {
      const actionsRect = doneActions.getBoundingClientRect();
      if (actionsRect.top >= safeTop && actionsRect.bottom <= visibleBottom + 4) return;
      const fits = rect.height <= visibleBottom - safeTop;
      const target = fits
        ? rect.top + window.scrollY - safeTop
        : actionsRect.bottom + window.scrollY - visibleBottom + 16;
      window.scrollTo({ top: Math.max(0, target), behavior });
      return;
    }
    // Kalau panggung masih di bawah nav (kelihatan / di bawah layar), jangan digulir turun.
    if (rect.top >= safeTop - 6) return;
    const top = Math.max(0, rect.top + window.scrollY - safeTop);
    window.scrollTo({ top, behavior });
  }, [stageKey]);

  const persistProgress = useCallback(
    (next: LessonBabProgress) => {
      setProgress(next);
      saveLessonBabProgress(bab, next);
    },
    [bab],
  );

  const goPattern = useCallback(
    (target: number, mode: "next" | "prev" | "repeat" = "repeat") => {
      if (target < 0 || target >= totalPatterns) return;
      transitionStage(() => {
        setDirection(mode);
        setPatternIndex(target);
        setItemIndex(0);
        setReviewReturn(null);
        setStats({ firstTry: 0, total: 0, hints: 0 });
        setSessionDone(false);
        setFinalScore(0);
        setNonce((value) => value + 1);
        if (target !== progress.current) {
          persistProgress({ ...progress, current: target });
        }
      });
    },
    [persistProgress, progress, totalPatterns, transitionStage],
  );

  const handleDone = useCallback((result: ExerciseResult) => {
    setStats((previous) => ({
      firstTry: previous.firstTry + (result.firstTry ? 1 : 0),
      total: previous.total + 1,
      hints: previous.hints + result.hints,
    }));
  }, []);

  const finishSession = useCallback(() => {
    if (sessionDone) return;
    const total = Math.max(1, stats.total);
    const raw = (stats.firstTry - stats.hints * 0.25) / total;
    const score = Math.max(0, Math.min(100, Math.round(raw * 100)));
    const key = String(patternIndex);
    const previous = progress.completed[key];
    const next: LessonBabProgress = {
      current: patternIndex,
      completed: {
        ...progress.completed,
        [key]: {
          bestScore: Math.max(previous?.bestScore ?? 0, score),
          attempts: (previous?.attempts ?? 0) + 1,
          lastAt: Date.now(),
        },
      },
    };
    setFinalScore(score);
    persistProgress(next);
    setSessionDone(true);
  }, [patternIndex, persistProgress, progress, sessionDone, stats]);

  const handleNext = useCallback(() => {
    if (itemIndex + 1 >= items.length) {
      transitionStage(finishSession);
      return;
    }
    transitionStage(() => {
      setDirection("next");
      setReviewReturn(null);
      setItemIndex((value) => value + 1);
    });
  }, [finishSession, itemIndex, items.length, transitionStage]);

  const handleRepeat = useCallback(() => {
    transitionStage(() => {
      setDirection("repeat");
      setItemIndex(0);
      setReviewReturn(null);
      setStats({ firstTry: 0, total: 0, hints: 0 });
      setSessionDone(false);
      setFinalScore(0);
      setNonce((value) => value + 1);
    });
  }, [transitionStage]);

  const canGoBack = patternIndex > 0 || itemIndex > 0 || sessionDone;
  const handleBack = useCallback(() => {
    if (!canGoBack) return;
    transitionStage(() => {
      setReviewReturn(null);
      if (sessionDone) {
        setDirection("prev");
        setStats({ firstTry: 0, total: 0, hints: 0 });
        setSessionDone(false);
        setFinalScore(0);
        setNonce((value) => value + 1);
        if (patternIndex > 0) {
          const target = patternIndex - 1;
          setPatternIndex(target);
          setItemIndex(0);
          if (target !== progress.current) persistProgress({ ...progress, current: target });
        } else {
          setItemIndex(0);
        }
        return;
      }
      if (itemIndex > 0) {
        setDirection("prev");
        setItemIndex(itemIndex - 1);
        return;
      }
      if (patternIndex > 0) {
        const target = patternIndex - 1;
        setDirection("prev");
        setPatternIndex(target);
        setItemIndex(0);
        setStats({ firstTry: 0, total: 0, hints: 0 });
        setSessionDone(false);
        setFinalScore(0);
        setNonce((value) => value + 1);
        if (target !== progress.current) persistProgress({ ...progress, current: target });
      }
    });
  }, [canGoBack, itemIndex, patternIndex, persistProgress, progress, sessionDone, transitionStage]);

  // Tombol "Belajar lagi materinya": kembali ke kartu materi (intro) tanpa kehilangan posisi soal.
  const openMaterial = useCallback(() => {
    if (itemIndex <= 0) return;
    transitionStage(() => {
      setReviewReturn(itemIndex);
      setDirection("prev");
      setItemIndex(introIndex >= 0 ? introIndex : 0);
    });
  }, [introIndex, itemIndex, transitionStage]);

  const returnToQuestion = useCallback(() => {
    if (reviewReturn == null) return;
    const target = reviewReturn;
    transitionStage(() => {
      setDirection("next");
      setItemIndex(target);
      setReviewReturn(null);
    });
  }, [reviewReturn, transitionStage]);

  const progressPct = sessionDone ? 100 : Math.round((itemIndex / Math.max(1, items.length)) * 100);
  const isLastItem = itemIndex >= items.length - 1;
  const hasNext = patternIndex + 1 < totalPatterns;
  const bestScore = progress.completed[String(patternIndex)]?.bestScore ?? 0;
  const animClass = direction === "next" ? "ls-anim-next" : direction === "prev" ? "ls-anim-prev" : "ls-anim-repeat";

  // Tahap aksara ikut nomor bab: bab 1–9 kana dulu, mulai bab 10 memakai kanji.
  const stage = useMemo(() => getKanjiStage(bab, babData.vocab), [bab, babData.vocab]);

  // Kepala bab ala halaman materi biasa.
  const babNumber = babData.chapterNumber ?? babData.bab;
  // Judul N3 dari data masih membawa awalan "N3 Bunpou N:" / "Kosakata N3 N:";
  // nomor bab sudah tampil terpisah.
  const displayTitle =
    babData.title
      .replace(/^(?:N3\s+(?:Bunpou|Kosakata)\s+\d+|(?:Bunpou|Kosakata)\s+N3\s+\d+)\s*[:：]\s*/i, "")
      .trim() || babData.title;
  const vocabLesson = vocabOnly ? babData.vocabLessons?.[patternIndex] : undefined;
  const extraPatterns = vocabOnly && !vocabLesson ? babData.sentencePatterns : undefined;
  const nextBabNumber = (bab > 50 || babData.level === "N3" ? Number(babNumber) + 1 : bab + 1);
  // Bab 50 adalah bab terakhir Minna; bab 91 adalah bab terakhir N3.
  const hasNextBab = bab < 91 && bab !== 50;
  const firstGrammar = babData.grammar?.[0];
  const firstRaw = firstGrammar?.examples?.[0];
  const firstVisual = firstGrammar
    ? getMinnaGrammarVisual(babData.bab, 0, firstGrammar.examples, firstGrammar.pattern, firstGrammar.formula)?.examples?.[0]
    : undefined;
  const visualJp = Array.isArray(firstVisual?.japanese)
    ? firstVisual.japanese.map((segment) => segment.text).join("")
    : "";
  const firstJp = firstRaw?.kanji ? stripTags(firstRaw.kanji) : stripTags(visualJp);
  const firstVisualSegments = Array.isArray(firstVisual?.japanese) ? firstVisual.japanese : [];
  const firstTokens = firstVisualSegments.length
    ? segmentsToTokens(firstVisualSegments)
    : rawToKanaTokens(firstRaw?.kanji ?? firstJp);
  const firstId =
    firstRaw?.id ??
    firstRaw?.translation ??
    (typeof firstVisual?.translation === "string" ? firstVisual.translation : "");

  // Contoh di kepala materi ikut pola yang sedang dibuka, dan ambil kalimat
  // berbeda dari contoh di kartu materi (items[2] = kalimat kedua di bank).
  const sentenceOf = (item: SessionItem | undefined) =>
    item && "sentence" in item ? item.sentence : undefined;
  const headSentence =
    sentenceOf(items[firstExerciseIndex + 1]) ??
    sentenceOf(introIndex >= 0 ? items[introIndex] : undefined);
  const headTokens = headSentence ? buildTarget(headSentence) : firstTokens;
  const headId = headSentence?.translation ?? firstId;

  // Saat mengerjakan soal, contoh kalimat tidak ditampilkan — materi bisa dibuka lewat tombol.
  const inExercise =
    !sessionDone &&
    !!currentItem &&
    currentItem.kind !== "intro" &&
    currentItem.kind !== "conj" &&
    currentItem.kind !== "ref";

  // Daftar kosakata bab ini untuk panel samping.
  const sideVocab = useMemo(() => {
    const seen = new Set<string>();
    const list: LearningVocabEntry[] = [];
    for (const entry of babData.vocab ?? []) {
      const word = (entry.kanji || entry.kana || "").trim();
      if (!word) continue;
      const key = `${entry.kanji}\u0000${entry.kana}`;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(entry);
    }
    return list;
  }, [babData]);
  const showVocabPanel = !sessionDone && !quizOpen && sideVocab.length > 0;
  // Tooltip kanji hanya aktif di materi, bukan saat mengerjakan soal/kuis.
  const kanjiTipEnabled = !inExercise && !quizOpen;

  // Petunjuk "Coba!" hanya tampil sampai tombol romaji pertama kali diklik.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (window.localStorage.getItem(ROMAJI_HINT_KEY) === "1") return;
        if (window.localStorage.getItem(ROMAJI_STORAGE_KEY) === "1") return;
      } catch {
        return;
      }
      setRomajiHint(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Preferensi romaji disimpan di browser supaya tidak perlu dinyalakan ulang tiap sesi.
  const toggleRomaji = useCallback(() => {
    setRomajiHint(false);
    try {
      window.localStorage.setItem(ROMAJI_HINT_KEY, "1");
    } catch {
      /* abaikan */
    }
    setShowRomaji((value) => {
      const next = !value;
      try {
        window.localStorage.setItem(ROMAJI_STORAGE_KEY, next ? "1" : "0");
      } catch {
        /* abaikan */
      }
      return next;
    });
  }, []);

  return (
    <RomajiContext.Provider value={showRomaji}>
    <article className="ls" aria-label={`Sesi belajar ${babData.title}`}>
      <div ref={sentinelRef} className="ls-sentinel" aria-hidden="true" />
      <nav
        ref={navRef}
        className={`ls-nav${navStuck ? " is-stuck" : ""}`}
        aria-label="Sesi materi"
        data-kanji-tip={kanjiTipEnabled ? "on" : undefined}
      >
        <div className="ls-nav__row">
          <div className="ls-nav__mid">
            <span className="ls-nav__kicker">
              {activeConj
                ? `BAB ${babNumber} · CARA UBAH BENTUK`
                : `BAB ${babNumber} · MATERI ${patternIndex + 1}/${totalPatterns}`}
            </span>
            <span className="ls-nav__title">
              {activeConj ? `Cara ubah bentuk · ${activeConj.label}` : meta.goal}
            </span>
          </div>
          <div className="ls-dots" role="group" aria-label="Pilih materi dalam bab">
            {patterns.map((_, index) => {
              const done = !!progress.completed[String(index)];
              const active = index === patternIndex;
              return (
                <button
                  key={index}
                  type="button"
                  className={`ls-dot${active ? " is-active" : ""}${done ? " is-done" : ""}`}
                  onClick={() => goPattern(index, index >= patternIndex ? "next" : "prev")}
                  aria-label={`Materi ${index + 1}${done ? " (selesai)" : ""}`}
                  aria-current={active ? "step" : undefined}
                >
                  {done && !active ? <Check size={12} strokeWidth={3} /> : index + 1}
                </button>
              );
            })}
          </div>
        </div>
        <div
          className="ls-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
          aria-label="Kemajuan sesi"
        >
          <span style={{ width: `${progressPct}%` }} />
        </div>
      </nav>

      {(onExit || badge || translationPracticeHref) && (
        <div className="ls-exitrow">
          {onExit ? (
            <button type="button" className="ls-back" onClick={onExit}>
              <ArrowLeft size={13} /> <span>Kembali</span>
            </button>
          ) : (
            <span />
          )}
          <div className="ls-exitrow__meta">
            {translationPracticeHref && (
              <Link
                href={translationPracticeHref}
                className="ls-badge ls-badge--link"
              >
                <Languages size={12} /> <span>Latihan terjemahan</span>
              </Link>
            )}
            {badge && (
              <span className="ls-badge">
                <BookOpen size={12} /> {badge}
              </span>
            )}
          </div>
        </div>
      )}

      <header className="ls-head" data-kanji-tip={kanjiTipEnabled ? "on" : undefined}>
        <p className="ls-no" aria-hidden="true">{babNumber}</p>
        <div className="ls-head__row">
          <div className="ls-head__text">
            <p className="ls-chapter">
              <span>Bab {babNumber}</span> · {displayTitle}
            </p>
            <h1 className="ls-title jp">
              {meta.goal}
              <svg className="ls-brush" viewBox="0 0 150 10" aria-hidden="true">
                <path d="M2 6 C30 2, 60 9, 100 5 S140 4, 148 6" />
              </svg>
            </h1>
            <button
              type="button"
              className={`ls-romaji-toggle${romajiHint ? " is-hint" : ""}`}
              aria-pressed={showRomaji}
              aria-label={showRomaji ? "Sembunyikan romaji" : "Tampilkan romaji"}
              title={showRomaji ? "Sembunyikan romaji" : "Tampilkan romaji"}
              onClick={toggleRomaji}
            >
              Romaji
              {romajiHint && (
                <span className="ls-romaji-hint" aria-hidden="true">Coba!</span>
              )}
            </button>
          </div>
          <MateriIllustration
            bab={bab}
            patternIndex={patternIndex}
            formula={meta.formula}
            goal={meta.goal}
            className="ls-head__art"
          />
        </div>
        {!inExercise && (firstJp || headSentence) && (
          <div className="ls-headex">
            <SentencePair
              tokens={headTokens}
              stage={stage}
              translation={headId || undefined}
              jpClassName="ls-headex__jp jp"
              idClassName="ls-headex__id"
            />
          </div>
        )}
        {meta.func && (
          <p className="ls-lead">
            <span className="ls-lead__tag">{vocabOnly ? "Fokus" : "Fungsi"}</span>
            <span>{meta.func}</span>
          </p>
        )}
      </header>

      {vocabOnly && (
        <VocabAllPanel
          vocab={babData.vocab ?? []}
          attribution={babData.vocabAttribution}
          tips={babData.tips}
          onPlay={onPlayVocab}
          kanjiTip={kanjiTipEnabled}
        />
      )}

      {showVocabPanel && (
        <details className="ls-kanji" data-kanji-tip={kanjiTipEnabled ? "on" : undefined}>
          <summary>
            <span>Tampilkan kosakata bab ini</span>
            <span className="ls-kanji__count">{sideVocab.length} kata</span>
          </summary>
          <ul className="ls-kanji__list">
            {sideVocab.map((entry, index) => (
              <li key={`${entry.kanji}-${index}`} className="ls-kanji__item">
                <span className="ls-kanji__text">
                  <span className="ls-kanji__word jp">{entry.kanji}</span>
                  {entry.kana && entry.kana !== entry.kanji && (
                    <span className="ls-kanji__kana jp">{entry.kana}</span>
                  )}
                  <span className="ls-kanji__meaning">{entry.meaning}</span>
                </span>
                {onPlayVocab && (
                  <button
                    type="button"
                    className="ls-kanji__play"
                    aria-label={`Putar suara ${entry.kana || entry.kanji}`}
                    onClick={() => onPlayVocab(entry)}
                  >
                    <Volume2 size={12} aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      <main ref={stageRef} className="ls-main">
        {!items.length ? (
          <p className="ls-loading">Memuat soal sesi…</p>
        ) : sessionDone ? (
          <div
            key={`done-${patternIndex}-${nonce}`}
            className={`ls-stage ${animClass}${leaving ? " is-leaving" : ""}`}
            data-kanji-tip={!quizOpen ? "on" : undefined}
          >
            <DoneCard
              goal={meta.goal}
              score={finalScore}
              bestScore={Math.max(bestScore, finalScore)}
              firstTry={stats.firstTry}
              total={stats.total}
              hints={stats.hints}
              hasNext={hasNext}
              nextNumber={patternIndex + 2}
              nextGoal={hasNext ? getPatternMeta(babData, patternIndex + 1).goal : undefined}
              nextBabNumber={nextBabNumber}
              hasNextBab={hasNextBab}
              onRepeat={handleRepeat}
              onNext={() => goPattern(patternIndex + 1, "next")}
              onQuiz={onQuiz}
              onBack={canGoBack ? handleBack : undefined}
              vocabOnly={vocabOnly}
            />
          </div>
        ) : currentItem ? (
          <div
            key={`${patternIndex}-${itemIndex}-${nonce}`}
            className={`ls-stage ${animClass}${leaving ? " is-leaving" : ""}`}
            data-kanji-tip={kanjiTipEnabled ? "on" : undefined}
          >
            {currentItem.kind === "conj" ? (
              <ConjCard
                forms={currentItem.forms}
                label={currentItem.label}
                hint={currentItem.hint}
                patternNumber={patternIndex + 1}
                totalPatterns={totalPatterns}
                onNext={() =>
                  transitionStage(() => {
                    setDirection("next");
                    setItemIndex(itemIndex + 1);
                  })
                }
                onBack={canGoBack ? handleBack : undefined}
              />
            ) : currentItem.kind === "ref" ? (
              <RefCard
                lesson={currentItem.lesson}
                patternNumber={patternIndex + 1}
                totalPatterns={totalPatterns}
                onNext={() =>
                  transitionStage(() => {
                    setDirection("next");
                    setItemIndex(itemIndex + 1);
                  })
                }
                onBack={canGoBack ? handleBack : undefined}
              />
            ) : currentItem.kind === "intro" ? (
              <IntroCard
                meta={meta}
                grammar={babData.grammar?.[patternIndex]}
                sentence={currentItem.sentence}
                examples={currentItem.examples}
                patternLabel={meta.patternLabel}
                patternNumber={patternIndex + 1}
                totalPatterns={totalPatterns}
                stage={stage}
                vocab={babData.vocab ?? []}
                vocabLesson={vocabLesson}
                extraPatterns={extraPatterns}
                startLabel={reviewReturn != null ? "Lanjut ke soal" : undefined}
                exampleLabel={getConjugationForm(bab, patternIndex) ? "Contoh kalimat" : undefined}
                onStart={
                  reviewReturn != null
                    ? returnToQuestion
                    : () =>
                        transitionStage(() => {
                          setDirection("next");
                          setItemIndex(itemIndex + 1);
                        })
                }
                onBack={reviewReturn != null ? returnToQuestion : canGoBack ? handleBack : undefined}
                backLabel={reviewReturn != null ? "Kembali ke soal" : undefined}
              />
            ) : currentItem.kind === "choice" ? (
              <ChoiceExercise
                key={`${patternIndex}-${itemIndex}-${nonce}`}
                item={currentItem}
                meta={meta}
                vocab={babData.vocab ?? []}
                step={itemIndex - firstExerciseIndex + 1}
                stepTotal={exerciseTotal}
                isLast={isLastItem}
                stage={stage}
                onDone={handleDone}
                onNext={handleNext}
                onBack={canGoBack ? handleBack : undefined}
                onMaterial={openMaterial}
                onPlayVocab={onPlayVocab}
              />
            ) : (
              <ArrangeExercise
                key={`${patternIndex}-${itemIndex}-${nonce}`}
                item={currentItem}
                meta={meta}
                vocab={babData.vocab ?? []}
                nonce={nonce}
                step={itemIndex - firstExerciseIndex + 1}
                stepTotal={exerciseTotal}
                isLast={isLastItem}
                stage={stage}
                onDone={handleDone}
                onNext={handleNext}
                onBack={canGoBack ? handleBack : undefined}
                onMaterial={openMaterial}
                onPlayVocab={onPlayVocab}
              />
            )}
          </div>
        ) : null}
      </main>

      {showVocabPanel && (
        <aside
          className="ls-side"
          aria-label="Daftar kosakata bab ini"
          data-kanji-tip={kanjiTipEnabled ? "on" : undefined}
        >
          <div className="ls-side__head">
            <span>Kosakata</span>
            <span>{sideVocab.length}</span>
          </div>
          <ul className="ls-side__list">
            {sideVocab.map((entry, index) => (
              <li key={`${entry.kanji}-${index}`} className="ls-side__item">
                <span className="ls-side__text">
                  <span className="ls-side__word jp">{entry.kanji}</span>
                  {entry.kana && entry.kana !== entry.kanji && (
                    <span className="ls-side__kana jp">{entry.kana}</span>
                  )}
                  <span className="ls-side__meaning">{entry.meaning}</span>
                </span>
                {onPlayVocab && (
                  <button
                    type="button"
                    className="ls-side__play"
                    aria-label={`Putar suara ${entry.kana || entry.kanji}`}
                    onClick={() => onPlayVocab(entry)}
                  >
                    <Volume2 size={12} aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </aside>
      )}

      {!!items.length && (
        <nav className="ls-foot" aria-label="Navigasi materi">
          {patternIndex > 0 ? (
            <button
              type="button"
              className="ls-foot__btn"
              onClick={() => goPattern(patternIndex - 1, "prev")}
              title={`Materi ${patternIndex}: ${getPatternMeta(babData, patternIndex - 1).goal}`}
            >
              <ArrowLeft size={13} /> <span>Materi {patternIndex}</span>
            </button>
          ) : (
            <span />
          )}
          {hasNext ? (
            <button
              type="button"
              className="ls-foot__btn ls-foot__btn--next"
              onClick={() => goPattern(patternIndex + 1, "next")}
              title={`Materi ${patternIndex + 2}: ${getPatternMeta(babData, patternIndex + 1).goal}`}
            >
              <span>Materi {patternIndex + 2}</span> <ArrowRight size={13} />
            </button>
          ) : (
            <button type="button" className="ls-foot__btn ls-foot__btn--next" onClick={onQuiz}>
              <span>Kuis &amp; Lanjut</span> <ArrowRight size={13} />
            </button>
          )}
        </nav>
      )}

      <KanjiTooltipLayer />
    </article>
    </RomajiContext.Provider>
  );
}

/* Pintu masuk sesi: bab bergrammar memakai pola apa adanya, sedangkan bab
   kosakata N3 (tanpa grammar) memakai pemetaan kelompok kosakata ke alur sesi. */
export default function LessonSession(props: {
  babData: LearningBabData;
  practiceBank: Record<string, PracticeSentence[]> | null;
  onQuiz: () => void;
  onExit?: () => void;
  badge?: string;
  quizOpen?: boolean;
  onPlayVocab?: (entry: LearningVocabEntry) => void;
}) {
  const { babData } = props;
  const vocabOnly = (babData.grammar?.length ?? 0) === 0 && (babData.vocabLessons?.length ?? 0) > 0;
  const effectiveData = useMemo(
    () => (vocabOnly ? { ...babData, grammar: buildVocabGrammar(babData) } : babData),
    [babData, vocabOnly],
  );
  return <PatternSession {...props} babData={effectiveData} vocabOnly={vocabOnly} />;
}