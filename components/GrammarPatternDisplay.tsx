"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import JapaneseReading from "@/components/JapaneseReading";
import { kanaToRomaji } from "@/lib/kana-romaji";
import { romanizeJapaneseSource } from "@/lib/japanese-romaji";
import { GRAMMAR_ROMAJI_WORDS } from "@/lib/grammar-romaji-data";
import {
  addRubyFromParentheticalReadings,
  addRubyFromReadingIndex,
  formatGrammarNotation,
} from "@/lib/japanese-text";

export type GrammarRole =
  | "topic"
  | "predicate"
  | "action"
  | "object"
  | "subject"
  | "reason"
  | "destination"
  | "location"
  | "method"
  | "time"
  | "quantity"
  | "relation"
  | "question"
  | "qmark"
  | "polite"
  | "modifier"
  | "complement";

export type GrammarColorSegment = {
  /** Kata beserta partikel/akhirannya tetap satu blok (です／か tidak dipisah). */
  whole?: boolean;
  text: string;
  role?: GrammarRole;
  /** Identitas pasangan kata Jepang–Indonesia; membuat warna dan nomor cocok per kata, bukan per peran. */
  pairId?: string;
  /** Catatan khusus blok ini, tampil di tooltip (mis. arti blok atau alasan pemilihan kata). */
  note?: string;
  /** Warna visual khusus untuk chip, misalnya warna kelompok konjugasi. */
  visualColor?: string;
  /** Jangan gabungkan dengan blok sejenis di sebelahnya (mis. “Ini adalah” + “toko”). */
  split?: boolean;
};

export type GrammarExampleVisual = {
  japanese?: GrammarColorSegment[];
  translation?: GrammarColorSegment[];
};

export type GrammarFormulaTable = {
  title: string;
  description?: string;
  columns: string[];
  rows: string[][];
  note?: string;
  /** Tata letak khusus untuk satu tabel konjugasi bentuk て yang dikelompokkan berdasarkan warna. */
  layout?: "te-form";
};

export type GrammarPatternVisual = {
  /** Rumus versi pemula: pola Jepang dan artinya, dengan warna yang berpasangan. */
  formulaGuide?: (GrammarExampleVisual & { label: string })[];
  formulaSegments?: GrammarColorSegment[];
  /** Perataan rumus lengkap yang berasal dari materi bab. */
  formulaAlign?: "start" | "center";
  formulaRows?: {
    label: string;
    segments: GrammarColorSegment[];
  }[];
  /** Rumus dengan satu bagian yang sama dan dua bentuk alternatif di sekelilingnya. */
  formulaChoice?: {
    prefix: GrammarColorSegment[];
    shared: GrammarColorSegment[];
    alternatives: GrammarColorSegment[][];
  };
  /** Tabel langkah perubahan bentuk kata atau susunan pola. */
  formulaTables?: GrammarFormulaTable[];
  examples?: GrammarExampleVisual[];
  /** Segmentasi warna manual untuk percakapan singkat di bawah materi. */
  dialogue?: GrammarExampleVisual[];
  explanations?: {
    role: GrammarRole;
    title: string;
    text: string;
  }[];
};

export type GrammarPatternExample = {
  japanese?: string;
  japaneseNode?: ReactNode;
  translation?: string;
  translationNode?: ReactNode;
  romaji?: string;
};

export type GrammarDialogueTurn = {
  speaker: string;
  japanese: string;
  translation: string;
};

type GrammarTeachingSection = {
  heading: string;
  paragraphs?: string[];
  points?: string[];
};

type GrammarPatternDisplayProps = {
  title?: string;
  intro?: ReactNode;
  formula?: string;
  explanation?: string;
  teachingSections?: GrammarTeachingSection[];
  note?: ReactNode;
  examples?: GrammarPatternExample[];
  dialogue?: GrammarDialogueTurn[];
  visual?: GrammarPatternVisual;
  /** Kamus kecil (mis. kosakata bab) agar tooltip bisa menjelaskan arti kata yang di-hover. */
  glossary?: GrammarGlossaryEntry[];
  /** Sembunyikan daftar contoh terpisah saat contoh yang sama sudah ditampilkan dalam tabel khusus. */
  hideExamples?: boolean;
  className?: string;
};

// Palet terang agar kontras di latar gelap (±7:1 atau lebih).
export const GRAMMAR_ROLE_COLORS: Record<GrammarRole, string> = {
  topic: "#B8A5FF",
  predicate: "#FDE047",
  action: "#6EE7A8",
  object: "#FF8C9A",
  subject: "#F9A8D4",
  reason: "#E8C39A",
  destination: "#7DD3FC",
  location: "#5EEAD4",
  method: "#FBBF5C",
  time: "#A5C8FF",
  quantity: "#C7F36B",
  relation: "#F0ABFC",
  question: "#FDBA74",
  // Penanda pertanyaan: か／ですか memakai pink raspberry yang konsisten.
  qmark: "#FF4D8D",
  // Penutup sopan です／でした memakai abu-abu terang agar jelas berbeda dari warna topik.
  polite: "#E2E8F0",
  modifier: "#FF7A45", // jingga bata: beda dari merah muda (objek), kuning (keterangan), dan amber (sarana)
  complement: "#D8B4FE", // lavender: kata yang ditambahkan agar terjemahan Indonesia lebih jelas dan alami
};

/** Palet pasangan kata: satu warna untuk satu kata/frasa Jepang beserta padanan Indonesianya. */
const WORD_PAIR_PALETTE = [
  "#7DD3FC", "#F9A8D4", "#FCD34D", "#86EFAC",
  "#C4B5FD", "#FDBA74", "#67E8F9", "#BEF264",
  "#F0ABFC", "#FDA4AF", "#A5B4FC", "#A7F3D0",
] as const;

function getWordPairColor(pairId: string): string {
  const numericSuffix = pairId.match(/(\d+)$/)?.[1];
  const hash = numericSuffix
    ? Math.max(0, Number(numericSuffix) - 1)
    : Array.from(pairId).reduce((value, char) => value + char.charCodeAt(0), 0);
  return WORD_PAIR_PALETTE[hash % WORD_PAIR_PALETTE.length];
}

const DEFAULT_GRAMMAR_ROLE_EXPLANATIONS: Record<
  GrammarRole,
  { title: string; text: string }
> = {
  topic: {
    title: "Topik",
    text: "Menandai orang atau hal yang sedang dibicarakan. Dalam banyak pola, topik diikuti partikel は.",
  },
  predicate: {
    title: "Predikat atau keterangan",
    text: "Memberikan informasi tentang topik, misalnya identitas, status, sifat, atau keadaan.",
  },
  action: {
    title: "Tindakan",
    text: "Menunjukkan kegiatan atau perbuatan yang dilakukan, biasanya dinyatakan dengan kata kerja.",
  },
  object: {
    title: "Objek",
    text: "Menunjukkan hal yang dikenai tindakan. Dalam banyak kalimat, objek langsung ditandai partikel を.",
  },
  subject: {
    title: "Subjek",
    text: "Menunjukkan pihak atau hal yang melakukan tindakan, mengalami keadaan, atau menjadi fokus suatu pernyataan.",
  },
  reason: {
    title: "Alasan atau sebab",
    text: "Menjelaskan alasan atau keadaan yang menyebabkan suatu peristiwa.",
  },
  destination: {
    title: "Tujuan atau arah",
    text: "Menunjukkan tempat atau arah yang menjadi tujuan perpindahan.",
  },
  location: {
    title: "Lokasi",
    text: "Menunjukkan tempat terjadinya kegiatan atau keberadaan sesuatu. Partikel yang dipakai bergantung pada fungsi tempat tersebut.",
  },
  method: {
    title: "Alat, sarana, atau cara",
    text: "Menunjukkan alat, kendaraan, bahasa, atau cara yang digunakan untuk melakukan sesuatu. Partikel で sering dipakai untuk fungsi ini.",
  },
  time: {
    title: "Waktu",
    text: "Menunjukkan kapan suatu kegiatan atau peristiwa berlangsung.",
  },
  quantity: {
    title: "Jumlah atau kuantitas",
    text: "Menunjukkan angka, jumlah, usia, harga, atau banyaknya sesuatu sesuai konteks.",
  },
  relation: {
    title: "Hubungan",
    text: "Menghubungkan kata atau frasa, misalnya untuk menunjukkan kepemilikan, asal, penerima, atau hubungan antarklausa.",
  },
  question: {
    title: "Pertanyaan",
    text: "Menandai bagian yang digunakan untuk menanyakan informasi, seperti kata tanya atau partikel か.",
  },
  qmark: {
    title: "Penanda tanya",
    text: "ですか／か di akhir kalimat berfungsi seperti tanda tanya (?). Pola ini bertanya dengan nada sopan; di terjemahan, padanannya hanya tanda tanya.",
  },
  polite: {
    title: "Penutup sopan",
    text: "です／でした membuat kalimat terdengar sopan. Tidak menambah arti baru, jadi biasanya tidak punya padanan kata di terjemahan.",
  },
  modifier: {
    title: "Penerang",
    text: "Kata yang menerangkan kata lain, misalnya kata sifat sebelum kata benda (新しい = “baru”, 静かな = “yang tenang”) atau kata keterangan tingkat (とても = “sangat”). Warnanya sama dengan padanannya di terjemahan.",
  },
  complement: {
    title: "Pelengkap terjemahan",
    text: "Kata ini ditambahkan dalam bahasa Indonesia agar maksud kalimat lebih jelas atau alami. Kata tersebut tidak ditulis sebagai kata tersendiri dalam kalimat Jepang; maknanya dipahami dari konteks.",
  },
};

function getCompleteVisualExplanations(visual?: GrammarPatternVisual) {
  if (!visual) return [];

  const usedRoles = new Set<GrammarRole>();
  mergeSegments(visual.formulaSegments ?? []).forEach((segment) => {
    if (segment.role) usedRoles.add(segment.role);
  });
  visual.formulaRows?.forEach((row) => {
    mergeSegments(row.segments).forEach((segment) => {
      if (segment.role) usedRoles.add(segment.role);
    });
  });
  if (visual.formulaChoice) {
    [
      visual.formulaChoice.prefix,
      visual.formulaChoice.shared,
      ...visual.formulaChoice.alternatives,
    ].forEach((segments) => {
      mergeSegments(segments).forEach((segment) => {
        if (segment.role) usedRoles.add(segment.role);
      });
    });
  }
  [...(visual.formulaGuide ?? []), ...(visual.examples ?? [])].forEach((example) => {
    mergeSegments(example.japanese ?? []).forEach((segment) => {
      if (segment.role) usedRoles.add(segment.role);
    });
    mergeSegments(example.translation ?? []).forEach((segment) => {
      if (segment.role) usedRoles.add(segment.role);
    });
    if (analyzeExample(example).id.some((item) => item.role === "complement")) {
      usedRoles.add("complement");
    }
  });

  const explanations = [...(visual.explanations ?? [])];
  const explainedRoles = new Set(explanations.map((item) => item.role));

  usedRoles.forEach((role) => {
    if (explainedRoles.has(role)) return;
    explanations.push({
      role,
      ...DEFAULT_GRAMMAR_ROLE_EXPLANATIONS[role],
    });
    explainedRoles.add(role);
  });

  return explanations;
}

function renderGlossedSegment(value: string): string {
  return addRubyFromReadingIndex(
    addRubyFromParentheticalReadings(formatGrammarNotation(value))
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInlineLearningText(value: string): string {
  const source = formatGrammarNotation(value);
  const pattern = /([\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶー]+)\s*[（(]([ぁ-ゖァ-ヺー]+)(?:\s*=\s*|\s*[／/]\s*)([^）)]*)[）)]/gu;
  let cursor = 0;
  let result = "";
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(source)) !== null) {
    const before = source.slice(cursor, match.index);
    result += addRubyFromReadingIndex(
      addRubyFromParentheticalReadings(before)
    );
    result +=
      '<span class="furigana-parenthetical-group">' +
      '<span class="furigana-parenthetical-word font-mincho">' + escapeHtml(match[1]) + '</span>' +
      '<span class="furigana-parenthetical-reading">(' +
      escapeHtml(match[2]) + ' = ' + escapeHtml(match[3].trim()) +
      ')</span></span>';
    cursor = pattern.lastIndex;
  }

  result += addRubyFromReadingIndex(
    addRubyFromParentheticalReadings(source.slice(cursor))
  );
  return result;
}

export function GrammarInlineText({
  value,
  className = "text-sm leading-6 text-[#C7C1B5]",
}: {
  value: string;
  className?: string;
}) {
  return (
    <span
      className={`furigana-inline ${className}`}
      dangerouslySetInnerHTML={{ __html: renderInlineLearningText(value) }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Nama pendek peran, utilitas segmen, tooltip                         */
/* ------------------------------------------------------------------ */
const ROLE_SHORT: Record<GrammarRole, string> = {
  topic: "Topik",
  predicate: "Keterangan",
  action: "Tindakan",
  object: "Objek",
  subject: "Subjek",
  reason: "Alasan",
  destination: "Tujuan",
  location: "Lokasi",
  method: "Sarana",
  time: "Waktu",
  quantity: "Jumlah",
  relation: "Hubungan",
  question: "Tanya",
  qmark: "Tanda tanya",
  polite: "Penutup sopan",
  modifier: "Penerang",
  complement: "Pelengkap",
};

const LATIN_FIRST_FONT =
  "var(--font-inter), Inter, 'Shippori Mincho', 'Yu Mincho', 'YuMincho', 'Hiragino Mincho ProN', system-ui, sans-serif";

/** Singkatan yang dipakai di rumus (KB, KK, KKp, KS, KT) beserta artinya, hanya yang muncul di rumus ini. */
function formulaAbbreviations(segments?: Array<GrammarColorSegment | string>): string[] {
  if (!segments?.length) return [];
  const text = segments
    .map((segment) => (typeof segment === "string" ? segment : segment.text))
    .join(" ");
  const has = (word: string) => new RegExp("(?<![A-Za-z])" + word + "(?![A-Za-z])").test(text);
  const out: string[] = [];
  if (has("KB")) out.push("KB = kata benda (N / nomina)");
  if (has("N")) out.push("N = kata benda (nomina)");
  if (/\bKB[1-9]\b/.test(text)) out.push("KB1, KB2, dst. = slot kata benda yang mengisi peran berbeda dalam kalimat");
  if (has("KK")) out.push("KK = kata kerja (V / verba)");
  if (has("V")) out.push("V = kata kerja (verba)");
  if (/\bKK[1-3]\b/.test(text)) out.push("KK1, KK2, KK3 = kelompok kata kerja I, II, dan III");
  if (/KK-/.test(text)) out.push("KK-ます, KK-て, dst. = kata kerja dalam bentuk itu");
  const hasKsI = /KS-い/u.test(text);
  const hasKsNa = /KS-な/u.test(text);
  if (hasKsI) out.push("Kata sifat -い = kelompok kata sifat yang umumnya berakhiran い");
  if (hasKsNa) out.push("Kata sifat -な = kelompok yang memakai な saat menerangkan kata benda");
  if (has("KS") && !hasKsI && !hasKsNa) out.push("Kata sifat (adjektiva)");
  if (has("KT")) out.push("KT = kata tanya");
  return out;
}

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// です／ます hanya membuat kalimat sopan, jadi menempel ke kata sebelumnya.
const POLITE_TAIL = /^(ます|ました)[。．.]?$/;
// です／でした berdiri sendiri sebagai blok “penutup sopan”; ですか／でしたか menjadi satu blok tanda tanya.
const DIALOGUE_LABEL = /^\s*(?:<br\s*\/?>\s*)?([AB])\s*[:：]\s*/;
const DIALOGUE_BREAK = /^\s*<br\s*\/?>\s*/;
type ParsedDialogueTurn = {
  label: string;
  segments: GrammarColorSegment[];
};

/**
 * Pisahkan percakapan dari segmen sumber, sebelum merge/pewarnaan renderer.
 * Menangani A: dan <br />B: baik sebagai segmen tersendiri maupun dalam satu teks.
 */
function splitDialogueSegments(
  segments: GrammarColorSegment[] | undefined,
): ParsedDialogueTurn[] {
  if (!segments?.length) return [];

  const rows: ParsedDialogueTurn[] = [];
  let current: ParsedDialogueTurn | null = null;
  // Pisahkan tanda em dash/en dash, atau label A:/B: yang dipakai pada dialog manual.
  // Tanda pisah boleh berada di segmen warna tersendiri (mis. segmentasi Bab 31 dan 33).
  const marker = /([—–])|(?:^|<br\s*\/?>\s*|(?<=[.!?。！？]))\s*([AB])\s*[:：]\s*/gu;

  for (const segment of segments) {
    const raw = segment.text;
    if (DIALOGUE_BREAK.test(raw) && !/[AB]\s*[:：]/u.test(raw)) continue;

    marker.lastIndex = 0;
    let cursor = 0;
    let match: RegExpExecArray | null;

    while ((match = marker.exec(raw)) !== null) {
      const before = raw.slice(cursor, match.index);
      if (before) {
        if (!current) {
          current = { label: "", segments: [] };
          rows.push(current);
        }
        current.segments.push({ ...segment, text: before });
      }

      current = { label: match[2] ?? "", segments: [] };
      rows.push(current);
      cursor = match.index + match[0].length;
    }

    const remainder = raw.slice(cursor);
    if (remainder) {
      if (!current) {
        current = { label: "", segments: [] };
        rows.push(current);
      }
      current.segments.push({ ...segment, text: remainder });
    }
  }

  const parsed = rows
    .map((row) => ({
      ...row,
      segments: row.segments.filter((segment) => segment.text.length > 0),
    }))
    .filter((row) => row.segments.some((segment) => segment.text.trim().length > 0));

  return parsed.length >= 2 ? parsed : [];
}

const DESUKA = /^(.*?)(でしたか|ですか)([。．.]?)$/;
const POLITE_COPULA = /^(.*?)(でした|です)([。．.]?)$/;

const isQuestionMark = (text: string) => /^[?？]$/.test(text.trim());

// か penutup kalimat tanya: didahului です／ます dst. (kata tak tentu seperti どこか tidak ikut terpecah).
const FINAL_KA = /^(.*(?:です|でした|ます|ました|ません|ませんでした|でしょう))か([。．]?)$/;

/**
 * Jadikan penanda tanya blok sendiri berperan "qmark": "?" di ujung terjemahan dan か di ujung kalimat
 * Jepang. Dengan begitu keduanya satu warna dan saling dipasangkan.
 */
function splitEveryQuestionMark(segment: GrammarColorSegment): GrammarColorSegment[] | null {
  if (!/[?？]/u.test(segment.text)) return null;

  const parts = segment.text.split(/([?？]+)/u).filter((part) => part.length > 0);
  return parts.map((part) =>
    /^[?？]+$/u.test(part)
      ? { text: part, role: "qmark", split: true }
      : { ...segment, text: part },
  );
}

function splitCopulaConjunctionGa(segment: GrammarColorSegment): GrammarColorSegment[] | null {
  const match = segment.text.match(/^(.*?)(でした|です)(が)([、，,]?)([。．.]?)$/u);
  if (!match) return null;

  const [, prefix, copula, particle, comma, ending] = match;
  const parts: GrammarColorSegment[] = [];
  if (prefix) {
    parts.push({
      ...segment,
      text: prefix,
      role: segment.role === "relation" ? "predicate" : segment.role,
    });
  }
  parts.push({ text: copula, role: "polite", split: true });
  parts.push({ text: particle + comma, role: "relation", split: true });
  if (ending) parts.push({ text: ending });
  return parts;
}

function splitQuestionMark(segment: GrammarColorSegment): GrammarColorSegment[] {
  const conjunction = splitCopulaConjunctionGa(segment);
  if (conjunction) return conjunction;

  const marked = splitEveryQuestionMark(segment);
  if (marked) {
    return marked.flatMap((part) =>
      part.role === "qmark" ? [part] : splitQuestionMark(part),
    );
  }

  const text = segment.text;
  const trimmed = text.trim();
  if (isQuestionMark(trimmed)) return [{ ...segment, role: "qmark" }];

  const lone = trimmed.match(/^か([。．]?)$/u);
  if (lone) {
    return [{ ...segment, text: "か", role: "qmark" }, ...(lone[1] ? [{ text: lone[1] }] : [])];
  }

  // Tanda tanya dipisah dari kata sebelumnya. Kata bantu tanya yang ikut
  // memakai role qmark akan dinormalisasi menjadi Pelengkap pada rekursi ini.
  const mark = text.match(/^(.*\S)\s*([?？])\s*$/u);
  if (mark) {
    return [...splitQuestionMark({ ...segment, text: mark[1] }), { text: mark[2], role: "qmark" as const }];
  }

  const isApakahHelper = /^apakah\b/i.test(plainText(trimmed));
  if (
    !/[぀-ヿ㐀-鿿]/u.test(trimmed) &&
    (segment.role === "qmark" || (segment.role === "question" && isApakahHelper))
  ) {
    return [{
      ...segment,
      role: "complement",
      pairId: undefined,
      note: segment.note ?? "Kata bantu tanya ini ditambahkan dalam bahasa Indonesia. Penanda ですか／か di bahasa Jepang dipasangkan dengan tanda tanya di akhir.",
    }];
  }

  const desuka = trimmed.match(DESUKA);
  if (desuka) {
    const copula = desuka[2].slice(0, -1);
    return [
      ...(desuka[1] ? [{ ...segment, text: desuka[1] }] : []),
      { text: copula, role: "polite" as const, split: true },
      { text: "か", role: "qmark" as const, split: true },
      ...(desuka[3] ? [{ text: desuka[3] }] : []),
    ];
  }

  const cop = trimmed.match(POLITE_COPULA);
  if (cop && /[぀-ヿ㐀-鿿]/u.test(trimmed)) {
    return [
      ...(cop[1] ? [{ ...segment, text: cop[1] }] : []),
      { text: cop[2], role: "polite" as const },
      ...(cop[3] ? [{ text: cop[3] }] : []),
    ];
  }

  const ka = trimmed.match(FINAL_KA);
  if (ka) {
    return [
      { ...segment, text: ka[1] },
      { text: "か", role: "qmark" as const },
      ...(ka[2] ? [{ text: ka[2] }] : []),
    ];
  }
  return [segment];
}
/** Pisahkan tanda tanya, です／でした, dan ですか dari kata sebelumnya. */
function splitWholeCopulaEnding(segment: GrammarColorSegment): GrammarColorSegment[] {
  const conjunction = splitCopulaConjunctionGa(segment);
  if (conjunction) return conjunction;

  const marked = splitEveryQuestionMark(segment);
  if (marked) {
    return marked.flatMap((part) =>
      part.role === "qmark" ? [part] : splitWholeCopulaEnding(part),
    );
  }

  const text = segment.text;

  // Pecah tanda tanya terjemahan supaya menjadi pasangan ですか／か Jepang.
  const mark = text.match(/^(.*\S)\s*([?？])\s*$/u);
  if (mark) {
    const prefix = { ...segment, text: mark[1], whole: true };
    return [
      ...splitQuestionMark(prefix),
      { text: mark[2], role: "qmark", whole: true, split: true },
    ];
  }

  const clean = plainText(text).trim();
  if (/^[?？]$/.test(clean)) return [{ ...segment, role: "qmark" }];
  if (/^か[。．.]*$/u.test(clean)) return [{ ...segment, role: "qmark" }];

  // Kata bantu seperti "Apakah" atau "Anda" yang sebelumnya keliru
  // diberi role qmark harus menjadi Pelengkap, bukan pasangan ですか／か.
  if (
    !/[぀-ヿ㐀-鿿]/u.test(clean) &&
    (segment.role === "qmark" || (segment.role === "question" && /^apakah\b/i.test(clean)))
  ) {
    return splitQuestionMark(segment);
  }

  const match = text.match(/(ですか|でしたか|です|でした)([。．.]*)$/u);
  if (!match || match.index === undefined) return [segment];

  const prefixText = text.slice(0, match.index);
  const hasQuestionParticle = /か/u.test(match[1]);
  const copula = hasQuestionParticle ? match[1].slice(0, -1) : match[1];
  const punctuation = match[2] ?? "";

  const endingSegments: GrammarColorSegment[] = hasQuestionParticle
    ? [
        { text: copula, role: "polite", whole: true, split: true, ...(segment.note ? { note: segment.note } : {}) },
        { text: "か" + punctuation, role: "qmark", whole: true, split: true },
      ]
    : [{ text: copula + punctuation, role: "polite", whole: true, split: true, ...(segment.note ? { note: segment.note } : {}) }];

  if (!prefixText) {
    return endingSegments.map((ending) => ({ ...segment, ...ending }));
  }

  return [
    { ...segment, text: prefixText, whole: true },
    ...endingSegments,
  ];
}

/** Bentuk negatif yang lazim mengikuti あまり dalam pola “tidak terlalu…”. */
const AMARI_NEGATIVE_PREDICATE =
  /(?:ませんでした|じゃありませんでした|ではありませんでした|じゃありません|ではありません|じゃなかった|ではなかった|じゃない|ではない|なかった|くなかった|くない|なさそう|ません|ない|なくて|なく|ず|ぬ)/u;

/** Gabungkan segmen sejenis tanpa menempelkan penutup sopan ke kata sebelumnya. */
function mergeSegments(segments: GrammarColorSegment[]): GrammarColorSegment[] {
  const normalized = segments.flatMap((segment) =>
    segment.whole ? splitWholeCopulaEnding(segment) : splitQuestionMark(segment),
  );
  const out: GrammarColorSegment[] = [];

  for (let i = 0; i < normalized.length; i += 1) {
    let segment = normalized[i];

    // Terjemahan "tidak terlalu" harus menyatu dengan predikat sesudahnya.
    // Misalnya: "tidak terlalu" + "luas" → "tidak terlalu luas".
    // Penggabungan berhenti sebelum subjek, objek, atau keterangan kalimat.
    if (/^tidak\s+terlalu$/iu.test(plainText(segment.text).trim())) {
      let phraseEnd = -1;
      let finalPredicateIndex = -1;

      for (let j = i + 1; j < normalized.length; j += 1) {
        const candidate = plainText(normalized[j].text).trim();
        if (!candidate) {
          phraseEnd = j;
          continue;
        }

        const role = normalized[j].role;
        const isPredicatePart = role === "modifier" || role === "predicate" || role === "action";
        if (!isPredicatePart) {
          if (/^[.!?。．？！]+$/u.test(candidate)) phraseEnd = j;
          break;
        }

        phraseEnd = j;
        if (role === "predicate" || role === "action") finalPredicateIndex = j;
        if (/[.!?。．？！]/u.test(candidate)) break;
      }

      if (phraseEnd > i && finalPredicateIndex > i) {
        const parts = normalized.slice(i, phraseEnd + 1);
        const finalPredicate = normalized[finalPredicateIndex];
        segment = {
          ...segment,
          text: parts.map((part) => part.text).join(""),
          role: finalPredicate.role ?? segment.role,
          pairId: finalPredicate.pairId ?? segment.pairId,
          note: parts.find((part) => part.note)?.note ?? segment.note,
          whole: false,
        };
        i = phraseEnd;
      }
    }

    // あまり + predikat negatif adalah satu frasa makna, bukan dua blok warna.
    // Cari sampai bagian negatif pertama agar tetap bekerja ketika predikatnya
    // tersusun dari beberapa segmen, misalnya あまり + 分かり + ません.
    if (plainText(segment.text).trim() === "あまり") {
      let negativeEnd = -1;
      for (let j = i + 1; j < normalized.length; j += 1) {
        const candidate = plainText(normalized[j].text).trim();
        if (!candidate) continue;
        if (/[。．.!?？]/u.test(candidate)) break;
        if (AMARI_NEGATIVE_PREDICATE.test(candidate)) {
          negativeEnd = j;
          break;
        }
      }

      if (negativeEnd >= 0) {
        const parts = normalized.slice(i, negativeEnd + 1);
        const negativePart = parts[parts.length - 1];
        segment = {
          ...segment,
          text: parts.map((part) => part.text).join(""),
          role: negativePart.role ?? segment.role,
          pairId: negativePart.pairId ?? segment.pairId,
          note: parts.find((part) => part.note)?.note ?? segment.note,
          whole: false,
        };
        i = negativeEnd;
      }
    }

    const last = out[out.length - 1];

    // Partikel berdiri secara tata bahasa, tetapi secara visual menempel pada kata sebelumnya.
    // Romaji tetap diberi spasi oleh tokenizer/segmentRomaji agar terbaca "kodomo ga".
    const leadingParticle = segment.text.match(/^\s*(?:\+\s*)?(から|まで|より|だけ|しか|は|が|を|に|へ|で|と|も|の|や)([。．、，,.!?！？]*)(?=\s|$)/u);
    if (last && leadingParticle && plainText(last.text).trim()) {
      last.text += leadingParticle[1] + leadingParticle[2];
      if (segment.note && !last.note) last.note = segment.note;
      const remaining = segment.text.slice(leadingParticle[0].length);
      if (!remaining.trim()) continue;
      segment = { ...segment, text: remaining.trimStart() };
    }

    // Akhiran て adalah bagian dari kata kerja sebelumnya, bukan blok tersendiri.
    // で juga menempel pada verba godan yang berubah menjadi bentuk -んで/-いで.
    // Jangan gabungkan で pada pola negatif ないで (makna "tanpa melakukan").
    const teSuffix = plainText(segment.text).trim().match(/^(て|で)([、。．,.]*)$/u);
    const previousText = last ? plainText(last.text).trim() : "";
    const voicedTeForm =
      teSuffix?.[1] === "で" &&
      !/ない$/u.test(previousText) &&
      /[んびみぎい]$/u.test(previousText);
    if (
      last?.role === "action" &&
      teSuffix &&
      (teSuffix[1] === "て" || voicedTeForm)
    ) {
      last.text += segment.text;
      if (segment.note && !last.note) last.note = segment.note;
      continue;
    }

    const sameRole = last && segment.role && last.role === segment.role && !segment.split && !last.pairId && !segment.pairId;
    const politeTail = last?.role && POLITE_TAIL.test(segment.text.trim()) && !segment.pairId;
    if (sameRole || politeTail) {
      last.text += segment.text;
      if (segment.note && !last.note) last.note = segment.note;
    } else {
      out.push({ ...segment });
    }
  }
  return out;
}

function rolesInOrder(segments?: GrammarColorSegment[]): GrammarRole[] {
  return mergeSegments(segments ?? [])
    .filter((segment) => segment.role)
    .map((segment) => segment.role as GrammarRole);
}

/** Catatan perbandingan urutan Jepang vs Indonesia untuk satu contoh. */
function describeOrder(visual?: GrammarExampleVisual): string | null {
  if ([...(visual?.japanese ?? []), ...(visual?.translation ?? [])].some((segment) => segment.pairId)) return null;
  const jp = rolesInOrder(visual?.japanese);
  const id = rolesInOrder(visual?.translation);
  const jpCommon = jp.filter((role) => id.includes(role));
  const idCommon = id.filter((role) => jp.includes(role));
  if (jpCommon.length < 2) return null;
  const names = (roles: GrammarRole[]) => roles.map((role) => ROLE_SHORT[role]).join(" → ");
  return jpCommon.join(">") === idCommon.join(">")
    ? "Urutannya sama dengan bahasa Indonesia: " + names(jpCommon) + "."
    : "Urutan beda. Jepang: " + names(jpCommon) + ". Indonesia: " + names(idCommon) + ".";
}

/* ------------------------------------------------------------------ */
/*  Romaji (Hepburn) untuk tooltip                                      */
/* ------------------------------------------------------------------ */
const JP_CHAR = /[぀-ヿ㐀-鿿]/u;

/** Ubah HTML ruby yang sudah diperkaya indeks bacaan menjadi sumber romanisasi berbasis batas kata. */
function romanizeRenderedJapanese(value: string): string {
  const html = renderGlossedSegment(value.trim());
  const parts = html.match(/<ruby\b[\s\S]*?<\/ruby>|<[^>]+>|[^<]+/giu) ?? [html];
  let surface = "";
  const rubySpans: { start: number; end: number; reading: string }[] = [];

  for (const part of parts) {
    if (/^<ruby\b/iu.test(part)) {
      const base = part.match(/^<ruby\b[^>]*>([\s\S]*?)(?=<rt\b|<\/ruby>)/iu)?.[1]
        ?.replace(/<[^>]+>/gu, "") ?? "";
      const reading = part.match(/<rt\b[^>]*>([\s\S]*?)<\/rt>/iu)?.[1]
        ?.replace(/<[^>]+>/gu, "");
      const start = surface.length;
      surface += base;
      if (base && reading) rubySpans.push({ start, end: surface.length, reading });
      continue;
    }
    if (/^<br\b/iu.test(part)) {
      surface += " ";
      continue;
    }
    if (/^<[^>]+>$/u.test(part)) continue;
    surface += part
      .replace(/&nbsp;/giu, " ")
      .replace(/&amp;/giu, "&")
      .replace(/&lt;/giu, "<")
      .replace(/&gt;/giu, ">");
  }

  try {
    return romanizeJapaneseSource({ surface, rubySpans }) ?? "";
  } catch {
    return "";
  }
}

/** Romaji dari satu blok. Kanji dibaca lewat furigana yang sudah ditempel; kanji tanpa bacaan dibiarkan. */
const STEM_BEFORE_PARTICLE =
  "これ|それ|あれ|どれ|ここ|そこ|あそこ|どこ|こちら|そちら|あちら|どちら|だれ|なに|なん|わたし|あなた|あのひと|あのかた|みなさん|いま|きょう|あした|きのう|まいにち|ともだち|せんせい|がくせい|かいしゃいん|ひと|みせ|やすみ|ミラー|いっしょ";
const NA_ADJ_STEM = "きれい|げんき|ひま|すき|きらい|にぎやか|しんせつ|たいへん|いや|まじめ|ていねい|じょうず|へた|べんり|ゆうめい|しずか";

function segmentRomaji(rawText: string): string {
  const html = renderGlossedSegment(rawText.trim());
  let kana = html
    .replace(/<ruby>[^<]*<rt>([^<]*)<\/rt><\/ruby>/g, "\u0001$1\u0002")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/g, "")
    .replace(/[（(][ぁ-ゖァ-ヺー]+[）)]/g, "")
    .replace(/[〜～]/g, "~");
  // Partikel setelah kata benda (kanji／katakana／さん／kata dasar umum); kata utuh seperti えいが, さかな, とても tidak dipecah.
  kana = kana
    .replace(/([\u0002ァ-ヺー]|さん|ちゃん|くん)([はがをのにでとも])(?![ぁ-ゖ])/g, "$1 $2 ")
    // Anak-anak: furigana 子（こ） diikuti kana ども; pisahkan partikel setelah seluruh kata.
    .replace(/(\u0002ども)([はがをもにでとへ])(?![ぁ-ゖ])/g, "$1 $2 ")
    .replace(new RegExp("(^|\\s)(" + STEM_BEFORE_PARTICLE + ")(は|が|を|も|に|で|と|へ|の)(?![ぁ-ゖ])", "g"), "$1$2 $3 ")
    // Waktu makan: 朝／昼／晩 + ご飯 → asa gohan, hiru gohan, ban gohan
    .replace(/(あさ|ひる|ばん)(\u0002)?(?=\u0001?ご)/g, "$1$2 ")
    // を selalu partikel; partikel setelah ん (ごはん／ほん／にほん + は・が・も…) juga dipisah, kecuali こんにちは
    .replace(/(?<=.)を/g, " を ")
    .replace(/(ん)([はがもにでとへ])(?![ぁ-ゖ])/g, (m, n, pt, off, str) => (str.slice(Math.max(0, off - 1), off + 3) === "こんにち" || str.slice(Math.max(0, off - 3), off + 2) === "こんばんは" ? m : n + " " + pt + " "))
    .replace(/(.)(でしたか|ですか|ですが|でした|です)([。、．，.,?？]*)$/, "$1 $2$3")
    // ます／ません tetap menempel pada kata kerja (imasu, arimasu); hanya か, でした, じゃ／では yang dipisah
    .replace(/(ません)(でした)/g, "$1 $2")
    // じゃ／では harus menjadi kata tersendiri meskipun berada di awal blok.
    .replace(/^(じゃ|では)(?=あり|ない)/g, "$1 ")
    .replace(/(?<=.)(じゃ|では)(?=あり|ない)/g, " $1 ")
    // な-adjektiva: 有名な → yuumei na, きれいな → kirei na (bukan さかな, どんな, おおきな)
    .replace(/([\u0002ァ-ヺー])な(?![ぁ-ゖ])/g, "$1 な")
    .replace(/(\u0002[ぁ-ゖ]{0,2}か)な$/, "$1 な")
    .replace(new RegExp("(" + NA_ADJ_STEM + ")な$"), "$1 な")
    .replace(/(?<!どん|こん|そん|あん)(?<=[\u0002ァ-ヺーぁ-ゖ])な(?=\u0001)/g, " な ")
    // Frasa tetap
    .replace(/(どんな|こんな|そんな|あんな|この|その|あの|どの)(?=\u0001|ひと|かた)/g, "$1 ")
    .replace(/(?<=.)(ございます)/g, " $1")
    .replace(/(どうぞ|ありがとう)(?=.)/g, (m, w, off, str) => (str.slice(off + w.length).startsWith("ござい") ? m : w + " "))
    .replace(/(でした|です|ました|ます|ません|ましょう)(か|が)/g, "$1 $2");
  kana = kana.replace(/\u0001/g, "").replace(/\u0002/g, "");
  return kanaToRomaji(kana).replace(/。|．/g, ".").replace(/、|，/g, ",").replace(/？/g, "?").replace(/\s+/g, " ").replace(/\s+([.,?])/g, "$1").trim();
}

/** Teks blok untuk pencocokan romaji: tanpa label A:/B:, tag, furigana kurung, dan spasi. */
function romajiKeyText(text: string): string {
  return plainText(text.replace(DIALOGUE_LABEL, "").replace(DIALOGUE_BREAK, "")).replace(/\s+/g, "");
}

/**
 * Romaji tiap blok (setelah digabung). Utama: hasil tokenizer di GRAMMAR_ROMAJI_WORDS (dibuat oleh
 * scripts/generate-grammar-romaji.ts dari seluruh kalimat, jadi spasi antar kata mengikuti kata, bukan tebakan).
 * Bila kalimatnya belum ada di data, jatuh ke aturan sederhana segmentRomaji.
 */
function chunkRomajis(segments: GrammarColorSegment[] | undefined): string[] {
  const chunks = mergeSegments(segments ?? []);
  const texts = chunks.map((chunk) => romajiKeyText(chunk.text));
  const words = GRAMMAR_ROMAJI_WORDS[texts.join("")];
  let offset = 0;
  return chunks.map((chunk, index) => {
    const start = offset;
    offset += texts[index].length;
    if (!JP_CHAR.test(texts[index])) return "";

    // Gunakan pembacaan berbasis ruby dan batas kata terlebih dahulu.
    // Ini mencegah へ menempel sebagai "he" dan は pada 母は berubah menjadi "wa" di dalam "haha".
    const contextual = romanizeRenderedJapanese(chunk.text);
    if (contextual) return contextual;

    // Data romaji terkurasi menjadi fallback saat teks tidak punya furigana yang cukup.
    if (words) {
      const own = words.filter(([at]) => at >= start && at < offset).map(([, romaji]) => romaji);
      if (own.length > 0) return own.join(" ").replace(/\s+([.,?])/g, "$1");
    }
    return segmentRomaji(chunk.text);
  });
}

/** Hapus tag ruby dan bacaan kana di dalam kurung, sisakan teks yang tampak. */
function plainText(value: string): string {
  return value
    .replace(/<rt>[^<]*<\/rt>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[（(][ぁ-ゖァ-ヺー]+[）)]/g, "")
    .trim();
}

/** Entri kamus kecil untuk tooltip (mis. dari kosakata bab). */
export type GrammarGlossaryEntry = { word: string; reading?: string; meaning: string };

/** Cari kata di dalam teks blok yang ada di glosarium: utamakan yang terpanjang, tanpa tumpang tindih. */
function lookupWords(text: string, glossary?: GrammarGlossaryEntry[]): GrammarGlossaryEntry[] {
  if (!glossary?.length || !text) return [];
  const clean = text.replace(/[。．、？?！!\s]/g, "");
  const hits: { start: number; end: number; entry: GrammarGlossaryEntry }[] = [];
  for (const entry of glossary) {
    const forms = [entry.word, entry.reading]
      .filter((value): value is string => Boolean(value))
      .flatMap((value) => value.split(/[／/]/))
      .map((value) => value.replace(/[〜～]/g, "").trim())
      .filter(Boolean);
    for (const form of forms) {
      if (form.length < 2 && /^[\u3040-\u309f]$/.test(form)) continue; // satu huruf hiragana terlalu ambigu
      const at = clean.indexOf(form);
      if (at >= 0) hits.push({ start: at, end: at + form.length, entry });
    }
  }
  hits.sort((x, y) => y.end - y.start - (x.end - x.start) || x.start - y.start);
  const taken: typeof hits = [];
  for (const hit of hits) {
    const overlaps = taken.some((t) => hit.start < t.end && t.start < hit.end);
    if (!overlaps && !taken.some((t) => t.entry === hit.entry)) taken.push(hit);
  }
  return taken
    .sort((x, y) => x.start - y.start)
    .slice(0, 4)
    .map((hit) => hit.entry);
}

type ChunkInfo = {
  /** Nomor blok mengikuti urutan kalimat Jepang. null = tidak punya padanan di kalimat Jepang. */
  n: number | null;
  /** Role visual dapat berubah menjadi Pelengkap jika tidak ada padanan kata Jepang. */
  role?: GrammarRole;
  /** Teks padanan di baris satunya (Jepang ↔ Indonesia). */
  pair?: string;
  /** Romaji dari padanan Jepang (dipakai di blok terjemahan). */
  pairRomaji?: string;
  /** ID warna pasangan kata, dibuat dari pasangan eksplisit atau kecocokan urutan per peran. */
  pairColorId?: string;
};

/**
 * Cocokkan blok Jepang dengan blok terjemahan berdasarkan peran (blok ke-k berperan X di Jepang
 * dipasangkan dengan blok ke-k berperan X di terjemahan). Nomor terjemahan mengikuti nomor Jepang,
 * jadi terjemahan boleh tampil 2, 1 atau 1, 3, 2.
 */
function analyzeExample(visual?: GrammarExampleVisual): {
  jp: ChunkInfo[];
  id: ChunkInfo[];
  hasUnmatched: boolean;
} {
  const jp = mergeSegments(visual?.japanese ?? []);
  const id = mergeSegments(visual?.translation ?? []);
  const jpRomaji = chunkRomajis(visual?.japanese);

  const indexByRole = (chunks: GrammarColorSegment[]) => {
    const map = new Map<GrammarRole, number[]>();
    chunks.forEach((chunk, index) => {
      if (chunk.role) map.set(chunk.role, [...(map.get(chunk.role) ?? []), index]);
    });
    return map;
  };
  const jpByRole = indexByRole(jp);
  const idByRole = indexByRole(id);
  const jpByPairId = new Map<string, number>();
  const idByPairId = new Map<string, number>();
  jp.forEach((chunk, index) => {
    if (chunk.pairId) jpByPairId.set(chunk.pairId, index);
  });
  id.forEach((chunk, index) => {
    if (chunk.pairId) idByPairId.set(chunk.pairId, index);
  });

  let order = 0;
  const jpNumber = jp.map((chunk) => (chunk.role ? ++order : null));

  const jpInfo: ChunkInfo[] = jp.map((chunk, index) => {
    if (!chunk.role) return { n: null };
    const nth = (jpByRole.get(chunk.role) ?? []).indexOf(index);
    const match =
      (chunk.pairId ? idByPairId.get(chunk.pairId) : undefined) ??
      idByRole.get(chunk.role)?.[nth];
    return {
      n: jpNumber[index],
      pair: match === undefined ? undefined : plainText(id[match].text),
      pairColorId:
        match === undefined
          ? undefined
          : chunk.pairId ?? id[match].pairId ?? "auto-word-" + (jpNumber[index] ?? index + 1),
    };
  });

  let hasUnmatched = false;
  const idInfo: ChunkInfo[] = id.map((chunk, index) => {
    if (!chunk.role) return { n: null };
    const nth = (idByRole.get(chunk.role) ?? []).indexOf(index);
    const match = chunk.role === "complement"
      ? undefined
      : (chunk.pairId ? jpByPairId.get(chunk.pairId) : undefined) ??
        jpByRole.get(chunk.role)?.[nth];
    if (match === undefined) {
      hasUnmatched = true;
      return {
        n: null,
        ...(chunk.role === "question" ? { role: "complement" as const } : {}),
      };
    }
    return {
      n: jpNumber[match],
      pair: romajiKeyText(jp[match].text) || plainText(jp[match].text),
      pairRomaji: jpRomaji[match] || undefined,
      pairColorId:
        jp[match].pairId ?? chunk.pairId ?? "auto-word-" + (jpNumber[match] ?? match + 1),
    };
  });

  return { jp: jpInfo, id: idInfo, hasUnmatched };
}

/* Penjelasan partikel yang otomatis muncul di tooltip blok Jepang. */
const PARTICLE_HELP: Record<string, string> = {
  ですか: "です = penutup sopan, か = penanda pertanyaan (padanan tanda tanya di terjemahan).",
  でしたか: "でした = penutup sopan bentuk lampau, か = penanda pertanyaan.",
  ませんか: "Ajakan atau pertanyaan sopan, mis. “maukah Anda…?”.",
  ましょう: "Ajakan: “mari…” atau “ayo…”.",
  ません: "Bentuk negatif sopan: “tidak…”.",
  ましたか: "Pertanyaan sopan bentuk lampau, mis. “sudahkah…?”.",
  から: "“Dari” (titik awal) atau “karena” (alasan).",
  まで: "“Sampai” (titik akhir waktu atau tempat).",
  です: "Penutup sopan. Tidak menambah arti, hanya membuat kalimat jadi sopan.",
  でした: "Penutup sopan untuk bentuk lampau.",
  ます: "Akhiran kata kerja sopan.",
  ました: "Akhiran kata kerja sopan bentuk lampau.",
  は: "Penanda topik: hal yang sedang dibicarakan.",
  が: "Penanda subjek: menegaskan siapa atau apa yang melakukan atau mengalami.",
  を: "Penanda objek: hal yang dikenai tindakan.",
  に: "Menunjukkan tujuan, waktu tertentu, atau penerima.",
  へ: "Menunjukkan arah tujuan.",
  で: "Menunjukkan tempat kegiatan, atau alat dan cara.",
  の: "Menyambung dua kata benda (milik, asal, atau jenis). Bagian sebelum の menerangkan bagian sesudahnya.",
  も: "“Juga”: menggantikan は, が, atau を untuk hal yang sama.",
  と: "“Dan” atau “bersama”.",
  か: "Penanda pertanyaan di akhir kalimat, seperti tanda tanya (?).",
  や: "“Dan” untuk daftar contoh (tidak lengkap).",
  な: "Menyambung KS-な ke kata benda: ～な + N = “N yang …”.",
};

// Urutan penting: yang panjang dicek lebih dulu.
const PARTICLE_KEYS = [
  "ですか", "でしたか", "ませんか", "ましたか", "ましょう", "から", "まで", "でした", "ました", "ません",
  "です", "ます", "は", "が", "を", "に", "へ", "で", "の", "も", "と", "か", "や", "な",
];

// Kata ber-の yang bukan partikel penyambung.
const NOT_PARTICLE = new Set(["この", "その", "あの", "どの"]);

/** Partikel yang menempel di blok Jepang (di ujung blok, atau の di dalam frasa). */
function findParticles(text: string): string[] {
  const clean = text.replace(/[\s。．、，.,!?！？「」]+$/g, "").trim();
  if (!clean || NOT_PARTICLE.has(clean)) return [];
  const found: string[] = [];
  const tail = PARTICLE_KEYS.find(
    (key) => clean.endsWith(key) && (clean.length > key.length || clean === key),
  );
  if (tail !== "の" && /[\u4e00-\u9fff々ァ-ヺー]の[\u3040-\u30ff\u4e00-\u9fff]/.test(clean)) {
    found.push("の");
  }
  if (tail) found.push(tail);
  return found;
}

type TipInfo = {
  /** Keterangan kecil di kanan judul tooltip, mis. "Blok 2 di kalimat Jepang". */
  meta?: string;
  /** undefined = sorot semua blok seperan; angka = sorot blok bernomor sama; null = hanya blok ini. */
  n?: number | null;
  uid?: string;
  /** Padanan di baris satunya. */
  pair?: { label: string; text: string; romaji?: string };
  /** Cara baca (romaji) blok Jepang ini. */
  romaji?: string;
  particles?: string[];
  /** Arti kata dari glosarium. */
  words?: GrammarGlossaryEntry[];
  /** Catatan khusus blok dari data. */
  note?: string;
  /** Warna khusus untuk pasangan kata, berbeda dari warna peran tata bahasa. */
  color?: string;
};

type TipState = {
  el: HTMLElement;
  rect: DOMRect;
  role: GrammarRole;
  scope: string;
  info: TipInfo;
};

type TipApi = {
  show: (el: HTMLElement, role: GrammarRole, scope: string, info?: TipInfo) => void;
  hide: () => void;
  toggle: (el: HTMLElement, role: GrammarRole, scope: string, info?: TipInfo) => void;
};

type Link = { role: GrammarRole; scope: string; n?: number | null; uid?: string } | null;

/**
 * Mouse: tooltip muncul saat hover. Sentuh/keyboard: ketuk untuk buka/tutup.
 * Tooltip dirender melayang (portal) sehingga tidak menggeser tata letak.
 */
function tipHandlers(api: TipApi, role: GrammarRole, scope: string, info?: TipInfo) {
  return {
    "data-tip-source": "",
    onPointerEnter: (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") api.show(event.currentTarget, role, scope, info);
    },
    onPointerLeave: (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") api.hide();
    },
    onClick: (event: ReactMouseEvent<HTMLElement>) => {
      const pointerType = (event.nativeEvent as PointerEvent).pointerType;
      if (pointerType === "mouse") return;
      api.toggle(event.currentTarget, role, scope, info);
    },
  };
}

function RoleTooltip({
  tip,
  explanation,
}: {
  tip: TipState;
  explanation?: { title: string; text: string };
}) {
  const { info } = tip;
  const color = info.color ?? GRAMMAR_ROLE_COLORS[tip.role];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(320, vw - 16);
  const center = tip.rect.left + tip.rect.width / 2;
  const left = Math.max(8, Math.min(center - width / 2, vw - width - 8));
  const arrowLeft = Math.max(16, Math.min(center - left, width - 16));
  const above = tip.rect.top > 170 || tip.rect.top > vh - tip.rect.bottom;
  const title = (explanation?.title ?? "").replace(/^[^—]*—\s*/, "");
  const edge = "1px solid color-mix(in srgb, " + color + " 60%, transparent)";

  return createPortal(
    <div
      role="tooltip"
      className="pointer-events-none fixed z-[1000] rounded-xl bg-[#0D1014] px-3.5 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
      style={{
        left,
        width,
        ...(above ? { bottom: vh - tip.rect.top + 10 } : { top: tip.rect.bottom + 10 }),
        border: edge,
      }}
    >
      <span
        aria-hidden="true"
        className="absolute h-2.5 w-2.5 rotate-45 bg-[#0D1014]"
        style={{
          left: arrowLeft - 5,
          ...(above
            ? { bottom: -6, borderRight: edge, borderBottom: edge }
            : { top: -6, borderLeft: edge, borderTop: edge }),
        }}
      />
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-sm font-bold" style={{ color }}>{ROLE_SHORT[tip.role]}</span>
        {info.meta && <span className="ml-auto text-[11px] text-[#B3BAC6]">{info.meta}</span>}
      </div>
      {title && <p className="mt-1 text-xs font-semibold text-[#E5E1D8]">{title}</p>}
      {info.note ? (
        <p className="mt-1 text-xs leading-5 text-[#E5E1D8]">{info.note}</p>
      ) : (
        explanation && (
          <GrammarInlineText value={explanation.text} className="mt-1 block text-xs leading-5 text-[#C7C1B5] [&_.furigana-parenthetical-word]:font-mincho" />
        )
      )}
      {info.romaji && (
        <div className="mt-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#B3BAC6]">Cara baca</p>
          <p className="mt-0.5 text-base font-bold italic" style={{ color }}>{info.romaji}</p>
        </div>
      )}
      {info.pair && (
        <div className="mt-2 rounded-lg bg-white/[0.05] px-2.5 py-1.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#B3BAC6]">{info.pair.label}</p>
          <p className="mt-0.5 text-sm font-semibold text-[#F1EBDD]">{info.pair.text}</p>
          {info.pair.romaji && <p className="mt-0.5 text-sm font-bold italic" style={{ color }}>{info.pair.romaji}</p>}
        </div>
      )}
      {info.words && info.words.length > 0 && (
        <div className="mt-2 space-y-0.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#B3BAC6]">Arti kata</p>
          {info.words.map((entry) => (
            <p key={entry.word} className="text-xs leading-5 text-[#E5E1D8]">
              <span className="font-mincho font-bold" style={{ color }}>{entry.word}</span>
              {entry.reading && entry.reading !== entry.word && (
                <span className="text-[#B3BAC6]"> ({entry.reading})</span>
              )}
              {" = "}
              {entry.meaning}
            </p>
          ))}
        </div>
      )}
      {info.particles && info.particles.length > 0 && (
        <ul className="mt-2 space-y-1 border-t border-white/10 pt-2">
          {info.particles.map((key) => (
            <li key={key} className="text-xs leading-5 text-[#C7C1B5]">
              <span className="mr-1.5 font-mincho font-bold" style={{ color }}>{key}</span>
              {PARTICLE_HELP[key]}
            </li>
          ))}
        </ul>
      )}
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/*  Baris berwarna                                                      */
/* ------------------------------------------------------------------ */
/** Hilangkan tanda + dari rumus dan ganti KKp dengan istilah yang langsung dipahami pemula. */
function splitFormulaPlusSeparators(segments: GrammarColorSegment[]): GrammarColorSegment[] {
  return segments.flatMap((segment) => {
    const text = segment.text
      .replace(/\bKKp\b/gu, "pangkal kata kerja")
      .replace(/\s*\+\s*/gu, " ");
    return text.trim() ? [{ ...segment, text }] : [];
  });
}

/**
 * Pilihan kata/daftar leksikal tetap sejajar. Dua bentuk rumus yang benar-benar
 * alternatif (mis. positif/negatif, partikel, waktu, atau konjugasi) ditumpuk.
 */
function shouldStackFormulaAlternatives(text: string): boolean {
  const parts = text.split(/[／/]/u).map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) return false;

  const normalized = parts.join("／");
  const keepInline = [
    /^どのくらい／どれくらい$/u,
    /^やります／あげます$/u,
    /^この／その／あの$/u,
    /^ここ／そこ／あそこ$/u,
    /^こちら／そちら／あちら$/u,
    /^行きます／来ます／帰ります$/u,
    /^〜本／〜冊／〜匹$/u,
    /^話します／調べます／考えます$/u,
    /^申します／拝見します／伺います$/u,
  ];
  if (keepInline.some((pattern) => pattern.test(normalized))) return false;

  if (parts.length === 2) return true;
  if (parts.every((part) => part.includes("→"))) return true;

  // Tiga pola pembentuk nomina: bentuk biasa, KS-な + な, dan KB + の.
  return (
    parts.length === 3 &&
    /bentuk biasa/u.test(normalized) &&
    normalized.includes("KS-な") &&
    /N\s*\+\s*の/u.test(normalized)
  );
}

/** Pecah rumus A／B menjadi baris vertikal, sambil mengulang bagian rumus yang sama. */
function splitFormulaAlternativeRows(
  segments: GrammarColorSegment[],
): GrammarColorSegment[][] {
  let rows: GrammarColorSegment[][] = [segments];

  // Berhenti setelah 20 putaran sebagai pengaman untuk rumus yang sangat panjang.
  for (let pass = 0; pass < 20; pass += 1) {
    let changed = false;
    const nextRows: GrammarColorSegment[][] = [];

    for (const row of rows) {
      let splitRow = false;

      for (let index = 0; index < row.length; index += 1) {
        const segment = row[index];
        const raw = segment.text;
        const clean = plainText(raw).trim();

        // Separator mandiri membagi dua rumus lengkap, misalnya pernyataan／pertanyaan.
        if (/^[／/]+$/u.test(clean)) {
          if (index > 0 && index < row.length - 1) {
            nextRows.push(row.slice(0, index), row.slice(index + 1));
            changed = true;
            splitRow = true;
            break;
          }
          continue;
        }

        const delimiter = raw.match(/[／/]/u);
        if (!delimiter || delimiter.index === undefined) continue;

        const beforeRaw = raw.slice(0, delimiter.index);
        const afterRaw = raw.slice(delimiter.index + delimiter[0].length);
        const before = beforeRaw.trim();
        const after = afterRaw.trim();

        // Separator di awal segmen memisahkan dua susunan lengkap yang sudah ditulis
        // sebagai segmen-segmen terpisah (contohnya akhiran konjugasi).
        if (!before) {
          if (index > 0 && after) {
            nextRows.push(
              row.slice(0, index),
              [{ ...segment, text: afterRaw }, ...row.slice(index + 1)],
            );
            changed = true;
            splitRow = true;
            break;
          }
          continue;
        }

        if (!after) {
          if (index < row.length - 1) {
            nextRows.push(
              [...row.slice(0, index), { ...segment, text: beforeRaw }],
              row.slice(index + 1),
            );
            changed = true;
            splitRow = true;
            break;
          }
          continue;
        }

        if (!shouldStackFormulaAlternatives(raw)) continue;

        const options = raw.split(/[／/]/u).map((part) => part.trim()).filter(Boolean);
        const isThreeNounForms =
          options.length === 3 &&
          /bentuk biasa/u.test(raw) &&
          raw.includes("KS-な") &&
          /N\s*\+\s*の/u.test(raw);
        if (isThreeNounForms) {
          for (const option of options) {
            nextRows.push([
              ...row.slice(0, index),
              { ...segment, text: option },
              ...row.slice(index + 1),
            ]);
          }
          changed = true;
          splitRow = true;
          break;
        }

        // Jika bagian kiri berakhir dengan "+", bagian sebelum operator itu
        // merupakan dasar yang dipakai bersama oleh kedua alternatif.
        const plusIndex = beforeRaw.lastIndexOf("+");
        const sharedPrefix =
          plusIndex >= 0 && !beforeRaw.slice(plusIndex + 1).trim()
            ? beforeRaw.slice(0, plusIndex + 1).trimEnd() + " "
            : "";
        const leftOption = sharedPrefix
          ? beforeRaw.slice(plusIndex + 1).trim()
          : before;
        const rightOption = after;

        nextRows.push(
          [
            ...row.slice(0, index),
            { ...segment, text: sharedPrefix + leftOption },
            ...row.slice(index + 1),
          ],
          [
            ...row.slice(0, index),
            { ...segment, text: sharedPrefix + rightOption },
            ...row.slice(index + 1),
          ],
        );
        changed = true;
        splitRow = true;
        break;
      }

      if (!splitRow) nextRows.push(row);
    }

    rows = nextRows;
    if (!changed) break;
  }

  return rows;
}

function splitFormulaSegmentsByWord(
  segments: GrammarColorSegment[],
): GrammarColorSegment[] {
  const Segmenter = (Intl as unknown as {
    Segmenter?: new (
      locales: string | string[],
      options: { granularity: "word" },
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
  }).Segmenter;
  const segmenter = Segmenter ? new Segmenter("ja", { granularity: "word" }) : null;
  const result: GrammarColorSegment[] = [];

  const append = (text: string, original: GrammarColorSegment) => {
    if (!text) return;
    if (/^\s+$/u.test(text)) {
      if (result.length) result[result.length - 1].text += text;
      return;
    }
    if (/^[、。．,.;:：!?！？）】」』]+$/u.test(text) && result.length) {
      result[result.length - 1].text += text;
      return;
    }
    result.push({ ...original, text, split: Boolean(original.role) || original.split });
  };

  for (const original of segments) {
    const parts = original.text.match(/<ruby\b[\s\S]*?<\/ruby>|<[^>]+>|[^<]+/giu) ?? [original.text];
    for (const part of parts) {
      if (/^<ruby\b/iu.test(part)) {
        append(part, original);
        continue;
      }
      if (/^<[^>]+>$/u.test(part)) {
        if (result.length) result[result.length - 1].text += part;
        else append(part, original);
        continue;
      }

      const tokens = segmenter
        ? Array.from(segmenter.segment(part), (item) => item.segment)
        : part.match(/\s+|[A-Za-z0-9_-]+|[ぁ-ゖァ-ヺー]+|[㐀-䶿一-鿿々〆ヵヶ]+|[、。．,.;:：!?！？（）()［］\[\]{}「」『』]|./gu) ?? [part];
      tokens.forEach((token) => append(token, original));
    }
  }
  return result;
}

type FormulaSourceRow = {
  label: string;
  segments: GrammarColorSegment[];
};

function inferFormulaTokenRole(
  token: string,
  nextToken: string,
  rowLabel: string,
  fallbackRole: GrammarRole,
): GrammarRole | undefined {
  const clean = plainText(token).replace(/^[\[（(「『]+|[\]）)」』。．、,;:：!?！？]+$/gu, "").trim();
  if (!clean || /^[+＋→＝=／/・〜～…—–]+$/u.test(clean)) return undefined;

  const next = plainText(nextToken).trim();
  const line = rowLabel.toLowerCase();
  const nounFollowingParticle = () => {
    if (next === "は") return "topic" as const;
    if (next === "が") return "subject" as const;
    if (next === "を") return "object" as const;
    if (next === "へ") return "destination" as const;
    if (next === "で") return /alat|sarana|kendaraan|bahasa/u.test(line) ? "method" as const : "location" as const;
    if (next === "に") return /waktu|jam|tanggal|frekuensi|periode/u.test(line) ? "time" as const : "relation" as const;
    if (next === "の") return "relation" as const;
    return undefined;
  };

  if (/^(?:は|が|を)$/u.test(clean)) {
    return clean === "は" ? "topic" : clean === "が" ? "subject" : "object";
  }
  if (clean === "へ") return "destination";
  if (clean === "で") return /alat|sarana|kendaraan|bahasa/u.test(line) ? "method" : "location";
  if (clean === "に") return /waktu|jam|tanggal|frekuensi|periode/u.test(line) ? "time" : "relation";
  if (/^(?:の|と|から|まで|より|や|も|だけ|しか)$/u.test(clean)) return "relation";

  if (/^(?:KB\d*|N\d*)$/iu.test(clean) || /kata benda|nomina|nama orang|nama benda/iu.test(clean)) {
    return nounFollowingParticle() ?? (/pemilik|topik|orang|subjek/u.test(line) ? "topic" : "subject");
  }
  if (/^(?:KK\d*|V\d*|KKp|V|kata kerja|verba|tindakan utama)$/iu.test(clean)) return "action";
  if (/^(?:KS(?:-[いな])?|A|adjektiva|kata sifat)$/iu.test(clean)) return "modifier";
  if (/^(?:KT|kata tanya|pertanyaan)$/iu.test(clean)) return "question";
  if (/topik|pemilik|orang\/topik/u.test(clean)) return "topic";
  if (/objek/u.test(clean)) return "object";
  if (/subjek|pelaku/u.test(clean)) return "subject";
  if (/pelengkap/u.test(clean)) return "complement";
  if (/tujuan|arah/u.test(clean)) return "destination";
  if (/tempat|lokasi/u.test(clean)) return "location";
  if (/alat|sarana|bahasa yang digunakan/u.test(clean)) return "method";
  if (/waktu|durasi|periode|tanggal|jam|hari|bulan|tahun/u.test(clean)) return "time";
  if (/jumlah|angka|frekuensi|kuantitas/u.test(clean)) return "quantity";
  if (/pertanyaan|kata tanya|memastikan/u.test(clean)) return "question";

  if (/^(?:です|だ|だった|じゃない|じゃなかった|ではない|ではなかった)$/u.test(clean)) return "predicate";
  if (/^(?:ます|ません|ました|ませんでした|て|で|ない|なかった|る|た|する|できる)$/u.test(clean)) {
    return /pertanyaan|tanya/u.test(line) ? "question" : "action";
  }
  if (/^(?:何|誰|だれ|どこ|どちら|どれ|いつ|いくら|どう|何人|何回|何枚|何台)$/u.test(clean)) return "question";
  if (/^(?:毎日|今日|明日|昨日|先週|来週|今週|毎朝|毎晩|午前|午後|時|分|月|曜日)$/u.test(clean)) return "time";
  if (/[㐀-䶿一-鿿ぁ-ゖァ-ヺ]/u.test(clean)) {
    const byParticle = nounFollowingParticle();
    if (byParticle) return byParticle;
    if (/^(?:行き|来|帰り|食べ|飲み|読み|書き|見|話し|働き|勉強し|します|でき|あります|います)/u.test(clean) ||
        /(?:ます|ません|ました|ませんでした|る|ない|なかった|た|て|できる|する)$/u.test(clean)) {
      return "action";
    }
    if (/(?:い|くない|かった|くなかった|そう|すぎる)$/u.test(clean)) return "modifier";
    if (/静か|便利|元気|きれい|有名|親切|暇/u.test(clean)) return "modifier";
    if (/どんな|どう/u.test(clean)) return "question";
    return fallbackRole;
  }

  if (/bentuk|nonlampau|lampau|positif|negatif|sopan|biasa|contoh|kelompok|langkah|perubahan|akhiran|rumus|aturan|hilangkan|tambahkan|gunakan|ikuti|pola|kalimat|utama|berikutnya|pilihan|jika|setelah|sebelum|dengan|tanpa|untuk|menjadi|berarti|artinya|menyatakan|menanyakan|susunan|terjemahan/u.test(clean.toLowerCase())) {
    return undefined;
  }

  return undefined;
}

function buildFormulaSourceRows(
  formula: string | undefined,
  fallbackRole: GrammarRole,
): FormulaSourceRow[] {
  if (!formula?.trim()) return [];
  const lines = formula
    .split(/<br\s*\/?>/giu)
    .map((line) => line.trim())
    .filter(Boolean);
  const rows: FormulaSourceRow[] = [];

  for (const line of lines) {
    let label = "";
    let body = line;
    const boldLabel = line.match(/^\s*<(?:b|strong)\b[^>]*>([\s\S]*?)<\/(?:b|strong)>\s*[:：]?\s*([\s\S]*)$/iu);
    if (boldLabel) {
      label = plainText(boldLabel[1]).replace(/[:：]\s*$/u, "").trim();
      body = boldLabel[2].trim();
    } else {
      const colonLabel = line.match(/^\s*([^:：]{1,36})[:：]\s+([\s\S]+)$/u);
      if (colonLabel && !/[。．！？?]/u.test(colonLabel[1])) {
        label = plainText(colonLabel[1]).trim();
        body = colonLabel[2].trim();
      }
    }
    if (!body) continue;

    const rawSegments: GrammarColorSegment[] = [];
    const parts = body.match(/<ruby\b[\s\S]*?<\/ruby>|<[^>]+>|[^<]+/giu) ?? [body];
    for (const part of parts) {
      if (/^<[^>]+>$/u.test(part) && !/^<ruby\b/iu.test(part)) {
        if (rawSegments.length) rawSegments[rawSegments.length - 1].text += part;
        else rawSegments.push({ text: part });
        continue;
      }
      if (/^<ruby\b/iu.test(part)) {
        rawSegments.push({ text: part, role: inferFormulaTokenRole(part, "", label, fallbackRole), whole: true });
        continue;
      }

      const Segmenter = (Intl as unknown as {
        Segmenter?: new (
          locales: string | string[],
          options: { granularity: "word" },
        ) => { segment: (input: string) => Iterable<{ segment: string }> };
      }).Segmenter;
      const tokens = Segmenter
        ? Array.from(new Segmenter("ja", { granularity: "word" }).segment(part), (item) => item.segment)
        : part.match(/\s+|[A-Za-z0-9_-]+|[ぁ-ゖァ-ヺー]+|[㐀-䶿一-鿿々〆ヵヶ]+|./gu) ?? [part];
      const visibleTokens = tokens.filter((token) => !/^\s+$/u.test(token));
      let visibleIndex = 0;
      for (const token of tokens) {
        if (/^\s+$/u.test(token)) {
          if (rawSegments.length) rawSegments[rawSegments.length - 1].text += token;
          continue;
        }
        const next = visibleTokens[visibleIndex + 1] ?? "";
        const role = inferFormulaTokenRole(token, next, label, fallbackRole);
        rawSegments.push({ text: token, ...(role ? { role } : {}), split: Boolean(role) });
        visibleIndex += 1;
      }
    }
    rows.push({ label, segments: rawSegments });
  }
  return rows;
}

function ColorSegments({
  segments,
  size = "large",
  numbered = false,
  fit = false,
  scope,
  lineLabel,
  link,
  api,
  info,
  glossary,
  onlyTurn,
  compact = false,
  align = "center",
  romajiPosition = "below",
}: {
  segments: GrammarColorSegment[];
  align?: "start" | "center";
  /** Posisi romaji di sekitar teks Jepang; rumus alternatif dapat meletakkannya di atas. */
  romajiPosition?: "above" | "below";
  size?: "large" | "formula" | "translation";
  /** Beri nomor di bawah tiap blok berwarna. */
  numbered?: boolean;
  /** Kecilkan huruf otomatis agar satu baris tidak turun ke bawah. */
  fit?: boolean;
  scope: string;
  lineLabel?: string;
  link: Link;
  api: TipApi;
  /**
   * Pasangan Jepang ↔ terjemahan (hasil analyzeExample), sejajar dengan blok setelah digabung.
   * Dengan ini nomor mengikuti kalimat Jepang. Tanpa ini nomor berurutan 1, 2, 3.
   */
  info?: ChunkInfo[];
  /** Kamus kecil untuk menjelaskan arti kata di tooltip. */
  glossary?: GrammarGlossaryEntry[];
  /** Tampilkan hanya giliran bicara ke-n (untuk percakapan: Jepang lalu terjemahan per giliran). */
  onlyTurn?: number;
  /** Tata letak ringkas untuk label yang berada di antara garis pemisah rumus. */
  compact?: boolean;
}) {
  const sizeClass =
    size === "formula"
      ? "text-sm md:text-xl font-semibold [&_rt]:text-[10px] md:[&_rt]:text-[12px]"
      : size === "translation"
        ? "text-sm md:text-lg font-semibold"
        : "text-[clamp(15px,calc(4.5vw_-_1.875px),24px)] font-bold [&_rt]:text-[clamp(9px,calc(0.5vw_+_8px),12px)]";
  const fontClass = size === "translation" ? "" : "font-mincho";
  const preparedSegments = useMemo(
    () => size === "formula" ? splitFormulaSegmentsByWord(segments) : segments,
    [segments, size],
  );
  const mergedSegments = useMemo(() => mergeSegments(preparedSegments), [preparedSegments]);
  const formulaAlternatives = useMemo(
    () => size === "formula" ? splitFormulaAlternativeRows(mergedSegments) : [mergedSegments],
    [mergedSegments, size],
  );
  const chunks = useMemo(
    () => size === "formula"
      ? mergeSegments(splitFormulaPlusSeparators(preparedSegments))
      : mergedSegments,
    [preparedSegments, size, mergedSegments],
  );
  const romajis = useMemo(() => chunkRomajis(chunks), [chunks]);
  const reserveFormulaRomajiSlot = size === "formula" && romajis.some(Boolean);

  const wrapRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [fitScale, setFitScale] = useState(1);
  const [wrapLines, setWrapLines] = useState(false);

  useIsoLayoutEffect(() => {
    if (!fit) return;
    const wrap = wrapRef.current;
    const measurer = measureRef.current;
    if (!wrap || !measurer) return;

    const measure = () => {
      const available = wrap.clientWidth;
      const needed = measurer.offsetWidth;
      if (!available || !needed) return;
      const scale = (available / needed) * 0.97;
      if (scale >= 1) {
        setFitScale(1);
        setWrapLines(false);
      } else if (scale >= 0.7) {
        setFitScale(scale);
        setWrapLines(false);
      } else {
        // Terlalu panjang untuk satu baris tanpa membuat huruf terlalu kecil:
        // pindahkan blok utuh ke baris berikutnya (blok tidak dipotong).
        setFitScale(0.85);
        setWrapLines(true);
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [fit, chunks]);

  // Percakapan: "A:" / "B:" (dan <br />) dipisah dari isi blok supaya tiap giliran bicara jadi baris sendiri.
  const turns = useMemo(() => {
    return chunks.map((raw) => {
      const m = raw.text.match(DIALOGUE_LABEL);
      if (m) return { seg: { ...raw, text: raw.text.slice(m[0].length) }, starts: m[1] as string };
      if (DIALOGUE_BREAK.test(raw.text)) return { seg: { ...raw, text: raw.text.replace(DIALOGUE_BREAK, "") }, starts: "" };
      return { seg: raw, starts: null as string | null };
    });
  }, [chunks]);
  const hasTurns = turns.some((t) => t.starts !== null);
  const turnIdx = useMemo(() => {
    let k = -1;
    return turns.map((t) => {
      if (t.starts !== null || k < 0) k++;
      return k;
    });
  }, [turns]);

  // Semua alternatif rumus A／B ditampilkan bertumpuk, dengan pemisah tipis.
  if (size === "formula" && formulaAlternatives.length > 1) {
    return (
      <span
        ref={wrapRef}
        className={`relative flex w-full flex-col items-center ${fontClass} ${sizeClass}`}
      >
        {formulaAlternatives.map((alternative, index) => (
          <span
            key={index}
            className="flex w-full min-w-0 justify-center border-b border-white/[0.08] py-1.5 last:border-b-0"
          >
            <ColorSegments
              segments={alternative}
              size="formula"
              numbered={numbered}
              fit={fit}
              scope={scope + "-alternative-" + index}
              lineLabel={lineLabel}
              link={link}
              api={api}
              glossary={glossary}
              align={align}
              romajiPosition={romajiPosition}
              compact={compact}
            />
          </span>
        ))}
      </span>
    );
  }

  const render = (interactive: boolean, forceNoWrap = false) => {
    let order = 0;
    // Mode "fit": satu baris (nowrap) selama muat. Kalau terlalu panjang (wrapLines), isi chip
    // boleh turun baris supaya tidak meluber keluar kartu di HP. Pengukur selalu nowrap.
    const keepOneLine = fit && (forceNoWrap || !wrapLines);
    const chunkWrap = keepOneLine ? "whitespace-nowrap" : "whitespace-pre-wrap";
    return turns.map(({ seg: segment }: { seg: GrammarColorSegment }, index: number) => {
      if (!segment.role && !segment.text.trim()) return null;
      const isJapanese = /[぀-ヿ㐀-鿿]/u.test(segment.text);
      const html = renderGlossedSegment(segment.role ? segment.text.trim() : segment.text);

      if (!segment.role) {
        return (
          <span
            key={index}
            className={(keepOneLine ? "whitespace-pre" : "whitespace-pre-wrap") + " text-[#C8C5BC]/80"}
            lang={isJapanese ? "ja" : undefined}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      }

      const chunkInfo = info?.[index];
      const role = chunkInfo?.role ?? segment.role;
      // Penutup sopan, penanda tanya, dan pelengkap memakai warna fungsi khusus,
      // bukan warna pairId kata.
      const color = segment.visualColor ?? (
        role === "polite" || role === "qmark" || role === "complement"
          ? GRAMMAR_ROLE_COLORS[role]
          : segment.pairId
            ? getWordPairColor(segment.pairId)
            : chunkInfo?.pairColorId
              ? getWordPairColor(chunkInfo.pairColorId)
              : GRAMMAR_ROLE_COLORS[role]
      );
      const badge = numbered ? (info ? (chunkInfo?.n ?? null) : ++order) : null;
      const unmatched = numbered && Boolean(info) && badge === null;
      const uid = scope + ":" + (lineLabel ?? "rumus") + ":" + index;
      const plain = plainText(segment.text);

      // Sorot: lewat nomor (blok pasangannya di baris satunya) atau, bila tanpa nomor, lewat peran.
      let linked = false;
      if (link && (link.scope === scope || link.scope === "*")) {
        if (link.n === undefined) linked = link.role === role;
        else if (link.n === null) linked = link.uid === uid;
        else linked = link.scope === scope && badge === link.n;
      }

      let meta: string | undefined;
      if (numbered && lineLabel) {
        if (!info) {
          meta = badge !== null ? "Blok " + badge + (lineLabel === "Jepang" ? " di kalimat Jepang" : " di terjemahan") : undefined;
        } else if (lineLabel === "Jepang") {
          meta = "Blok " + badge + " di kalimat Jepang";
        } else {
          meta = badge !== null ? "Padanan blok " + badge + " Jepang" : "Tidak ada di kalimat Jepang";
        }
      }

      const showRomaji =
        isJapanese &&
        !(size === "formula" && /[A-Za-z]/.test(plain)) &&
        Boolean(romajis[index]);

      const tipInfo: TipInfo = {
        color,
        meta,
        n: numbered && info ? badge : undefined,
        uid,
        pair: chunkInfo?.pair
          ? {
              label: lineLabel === "Jepang" ? "Padanan di terjemahan" : "Padanan di kalimat Jepang",
              text: chunkInfo.pair,
              romaji: chunkInfo.pairRomaji ?? (JP_CHAR.test(chunkInfo.pair) ? segmentRomaji(chunkInfo.pair) : undefined),
            }
          : undefined,
        romaji: isJapanese && !(size === "formula" && /[A-Za-z]/.test(plain)) ? (romajis[index] || undefined) : undefined,
        // Blok Jepang: jelaskan isinya sendiri. Blok terjemahan: jelaskan padanan Jepangnya.
        particles:
          isJapanese
              ? findParticles(plain)
              : chunkInfo?.pair
                ? findParticles(chunkInfo.pair)
                : undefined,
        words: lookupWords(isJapanese ? plain : (chunkInfo?.pair ?? ""), glossary),
        note: segment.note,
      };

      const ring = "0 0 0 2px color-mix(in srgb, " + color + " 65%, transparent)";
      // Penanda tanya berupa blok penuh supaya langsung beda dari kata tanya (oranye).
      const baseStyle = {
        color,
        background: "color-mix(in srgb, " + color + " " + (linked ? 30 : 15) + "%, transparent)",
        boxShadow: "inset 0 -2.5px 0 " + color + (linked ? ", " + ring : ""),
      };
      // Blok yang berisi huruf Latin (mis. "[Kegiatan] + を") jangan serif: Latin dari Inter,
      // kanji/kana otomatis jatuh ke Mincho karena Inter tidak punya glyph-nya.
      const style = /[A-Za-z]/.test(segment.text)
        ? { ...baseStyle, fontFamily: LATIN_FIRST_FONT }
        : baseStyle;

      return (
        <span key={index} className="inline-flex max-w-full flex-col items-center gap-0.5">
          {romajiPosition === "above" && (
            showRomaji ? (
              <span
                lang="ja-Latn"
                className="font-sans text-[10px] font-medium italic leading-tight sm:text-[11px] md:text-xs"
                style={{ color, opacity: 0.9 }}
              >
                {romajis[index]}
              </span>
            ) : reserveFormulaRomajiSlot ? (
              <span aria-hidden="true" className="font-sans text-[10px] leading-tight sm:text-[11px] md:text-xs">&nbsp;</span>
            ) : null
          )}
          {interactive ? (
            <button
              type="button"
              aria-label={ROLE_SHORT[role] + ": " + plain}
              {...tipHandlers(api, role, scope, tipInfo)}
              className={"cursor-help rounded-lg px-1.5 " + (align === "start" ? "text-left " : "text-center ") + "transition-[background-color,box-shadow] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/50 " + chunkWrap}
              style={style}
              lang={isJapanese ? "ja" : undefined}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ) : (
            <span className={"rounded-lg px-1.5 " + (align === "start" ? "text-left " : "text-center ") + chunkWrap} style={style} dangerouslySetInnerHTML={{ __html: html }} />
          )}
          {romajiPosition === "below" && (
            showRomaji ? (
              <span
                lang="ja-Latn"
                className="font-sans text-[10px] font-medium italic leading-tight sm:text-[11px] md:text-xs"
                style={{ color, opacity: 0.9 }}
              >
                {romajis[index]}
              </span>
            ) : reserveFormulaRomajiSlot ? (
              <span aria-hidden="true" className="font-sans text-[10px] leading-tight sm:text-[11px] md:text-xs">&nbsp;</span>
            ) : null
          )}
          {badge !== null ? (
            <span
              aria-hidden="true"
              className="grid h-4 w-4 place-items-center rounded-full font-sans text-[10px] font-black leading-none text-[#12161B]"
              style={{ backgroundColor: color }}
            >
              {badge}
            </span>
          ) : unmatched ? (
            <span
              aria-hidden="true"
              className="grid h-4 w-4 place-items-center rounded-full font-sans text-[10px] font-black leading-none"
              style={{ border: "1.5px dashed " + color, color }}
            >
              –
            </span>
          ) : null}
        </span>
      );
    });
  };

  const nowrap = fit && !wrapLines;

  if (onlyTurn !== undefined) {
    const nodes = render(true).map((node: ReactNode, i: number) => (turnIdx[i] === onlyTurn ? node : null));
    return (
      <span ref={wrapRef} className={`relative flex w-full justify-center text-center leading-[2.1] tracking-wide ${fontClass} ${sizeClass}`}>
        <span className="flex max-w-full flex-wrap items-end justify-center gap-x-1 gap-y-1">{nodes}</span>
      </span>
    );
  }

  // Setiap giliran percakapan harus punya baris sendiri, termasuk mode fit.
  // Sebelumnya mode fit melewati cabang ini sehingga A dan B kembali sejajar.
  if (hasTurns) {
    const nodes = render(true);
    const rows: { label: string; nodes: ReactNode[] }[] = [];
    turns.forEach((t, i) => {
      if (t.starts !== null || rows.length === 0) rows.push({ label: t.starts ?? "", nodes: [] });
      rows[rows.length - 1].nodes.push(nodes[i]);
    });
    return (
      <span ref={wrapRef} className={`relative flex w-full flex-col gap-3 text-center leading-[2.1] tracking-wide ${fontClass} ${sizeClass}`}>
        {rows.map((row, r) => (
          <span key={r} className="flex w-full max-w-full flex-col items-center gap-1.5">
            {row.label && (
              <span aria-hidden="true" className="inline-flex items-center justify-center font-sans text-[0.8em] font-black leading-none text-[#B3BAC6]">
                {row.label}:
              </span>
            )}
            <span className="flex max-w-full flex-wrap items-end justify-center gap-x-1 gap-y-1">
              {row.nodes}
            </span>
          </span>
        ))}
      </span>
    );
  }

  return (
    <span
      ref={wrapRef}
      className={`relative flex ${compact ? "w-fit max-w-full" : "w-full"} ${align === "start" ? "justify-start text-left" : "justify-center text-center"} overflow-x-clip ${compact ? "leading-[1.45] tracking-normal" : size === "large" ? "leading-[1.85] md:leading-[2.1] tracking-wide" : "leading-[1.85] md:leading-[2] tracking-wide"} ${fontClass} ${sizeClass}`}
    >
      {fit && (
        <span
          ref={measureRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute left-0 top-0 flex flex-nowrap items-end gap-x-1 whitespace-nowrap"
        >
          {render(false, true)}
        </span>
      )}
      <span
        className={`flex max-w-full items-end ${align === "start" ? "justify-start gap-x-0" : "justify-center gap-x-1"} gap-y-1 ${nowrap ? "flex-nowrap" : "flex-wrap"}`}
        style={fit ? { fontSize: fitScale + "em" } : undefined}
      >
        {render(true)}
      </span>
    </span>
  );
}

function splitTrailingExampleAnnotation(value: string | undefined): {
  text: string;
  suffix?: string;
  note?: string;
} {
  if (!value) return { text: value ?? "" };

  // Catatan instruksional di akhir terjemahan (mis. "(Nができます)") dipindah
  // ke bawah contoh agar tidak ikut memanjangkan baris terjemahan/romaji.
  const match = value.match(/((?:\s*(?:\([^()\n]*\)|（[^（）\n]*）))+\s*)$/u);
  if (!match || match.index === undefined) return { text: value };

  return {
    text: value.slice(0, match.index).trimEnd(),
    suffix: match[1],
    note: match[1].trim(),
  };
}

function removeTrailingAnnotationSegments(
  segments: GrammarColorSegment[] | undefined,
  suffix: string | undefined,
): GrammarColorSegment[] | undefined {
  if (!segments?.length || !suffix) return segments;

  const joined = segments.map((segment) => segment.text).join("");
  if (!joined.endsWith(suffix)) return segments;

  let remaining = suffix.length;
  const result = segments.map((segment) => ({ ...segment }));

  for (let index = result.length - 1; index >= 0 && remaining > 0; index -= 1) {
    const segment = result[index];
    const removeCount = Math.min(segment.text.length, remaining);
    segment.text = segment.text.slice(0, segment.text.length - removeCount);
    remaining -= removeCount;
  }

  return result.filter((segment) => segment.text.length > 0);
}

function GrammarExampleView({
  example,
  visual,
  orderNote,
  scope,
  link,
  api,
  first = false,
  glossary,
}: {
  glossary?: GrammarGlossaryEntry[];
  example: GrammarPatternExample;
  visual?: GrammarExampleVisual;
  orderNote?: string | null;
  scope: string;
  link: Link;
  api: TipApi;
  first?: boolean;
}) {
  const annotationParts = useMemo(
    () => splitTrailingExampleAnnotation(example.translation),
    [example.translation],
  );
  const exampleTranslation = annotationParts.text;
  const displayVisual = useMemo(() => {
    if (!visual || !annotationParts.suffix || !visual.translation) return visual;
    return {
      ...visual,
      translation: removeTrailingAnnotationSegments(visual.translation, annotationParts.suffix),
    };
  }, [visual, annotationParts.suffix]);

  const hasJapaneseSegments = Boolean(displayVisual?.japanese?.length);
  const hasTranslationSegments = Boolean(displayVisual?.translation?.length);
  const analysis = useMemo(() => analyzeExample(displayVisual), [displayVisual]);

  // Deteksi dan pecah giliran dari segmen mentah; jangan bergantung pada mergeSegments.
  const jpTurns = splitDialogueSegments(displayVisual?.japanese);
  const idTurns = splitDialogueSegments(displayVisual?.translation);
  const isDialogue =
    hasJapaneseSegments &&
    hasTranslationSegments &&
    jpTurns.length >= 2 &&
    jpTurns.length === idTurns.length;

  if (isDialogue) {
    return (
      <div className={first ? "space-y-4" : "space-y-4 rounded-xl border border-white/[0.09] bg-[#17191D] px-3 py-4 md:px-5"}>
        {jpTurns.map((turn, k) => {
          const translationTurn = idTurns[k];
          const turnAnalysis = analyzeExample({
            japanese: turn.segments,
            translation: translationTurn.segments,
          });
          const turnScope = scope + "-dialogue-" + k;
          return (
            <div key={k} className="space-y-2">
              <div className="flex min-w-0 items-start gap-2">
                <span className="shrink-0 pt-1 text-sm font-bold text-[#A9B0BC]">
                  -{turn.label ? " " + turn.label + ":" : ""}
                </span>
                <div className="min-w-0 flex-1">
                  <ColorSegments
                    segments={turn.segments}
                    numbered
                    scope={turnScope}
                    lineLabel="Jepang"
                    link={link}
                    api={api}
                    info={turnAnalysis.jp}
                    glossary={glossary}
                    align="start"
                  />
                </div>
              </div>
              <div className="ml-5 border-l border-white/[0.08] pl-3">
                <ColorSegments
                  segments={translationTurn.segments}
                  size="translation"
                  numbered
                  scope={turnScope}
                  lineLabel="Indonesia"
                  link={link}
                  api={api}
                  info={turnAnalysis.id}
                  glossary={glossary}
                  align="start"
                />
              </div>
              {k < jpTurns.length - 1 && <div className="border-b border-white/[0.08] pt-2" />}
            </div>
          );
        })}
        {annotationParts.note && (
          <p className="text-center text-xs leading-5 text-[#A9B0BC]">
            <span className="font-semibold text-[#D6AD4F]">Keterangan:</span>{" "}<GrammarInlineText value={annotationParts.note} className="inline text-xs leading-5 text-[#A9B0BC]" />
          </p>
        )}
        {orderNote && (
          <p className="text-center text-xs leading-5 text-[#A9B0BC]">
            <span aria-hidden="true">💡 </span>
            {orderNote}
          </p>
        )}
      </div>
    );
  }

  const japaneseContent = hasJapaneseSegments ? (
    <ColorSegments segments={displayVisual!.japanese!} numbered scope={scope} lineLabel="Jepang" link={link} api={api} info={analysis.jp} glossary={glossary} />
  ) : example.japaneseNode !== undefined ? (
    <div className="text-center">
      <JapaneseReading romaji={example.romaji} allowIndexFallback showRomaji={false} contentClassName="text-center font-mincho text-[clamp(15px,calc(4.5vw_-_1.875px),24px)] font-semibold leading-[1.85] text-[#F1EBDD] md:leading-[2.3] [&_rt]:text-[0.55em]">
        {example.japaneseNode}
      </JapaneseReading>
    </div>
  ) : example.japanese ? (
    <JapaneseReading html={example.japanese} showKana={false} showRomaji={false} allowIndexFallback rubyDisplay="over" contentClassName="text-center font-mincho text-[clamp(15px,calc(4.5vw_-_1.875px),24px)] font-semibold leading-[1.85] text-[#F1EBDD] md:leading-[2.3] [&_rt]:text-[0.55em]" />
  ) : null;

  const translationContent = hasTranslationSegments ? (
    <ColorSegments segments={displayVisual!.translation!} size="translation" numbered scope={scope} lineLabel="Indonesia" link={link} api={api} info={hasJapaneseSegments ? analysis.id : undefined} glossary={glossary} />
  ) : example.translationNode !== undefined ? (
    <div className="text-center text-sm leading-7 text-[#E1DDD4] md:text-lg">{example.translationNode}</div>
  ) : exampleTranslation ? (
    <p className="text-center text-sm leading-7 text-[#E1DDD4] md:text-lg">{exampleTranslation}</p>
  ) : null;

  return (
    <div className={first ? "space-y-3" : "space-y-3 rounded-xl border border-white/[0.09] bg-[#17191D] px-3 py-4 md:px-5"}>
      {japaneseContent && <div className="pb-3">{japaneseContent}</div>}
      {translationContent && (
        <div className={japaneseContent ? "border-t border-white/[0.10] pt-3" : ""}>
          {translationContent}
        </div>
      )}
      {annotationParts.note && (
        <p className="text-center text-xs leading-5 text-[#A9B0BC]">
          <span className="font-semibold text-[#D6AD4F]">Keterangan:</span>{" "}<GrammarInlineText value={annotationParts.note} className="inline text-xs leading-5 text-[#A9B0BC]" />
        </p>
      )}

      {orderNote && (
        <p className="text-center text-xs leading-5 text-[#A9B0BC]">
          <span aria-hidden="true">💡 </span>
          {orderNote}
        </p>
      )}
    </div>
  );
}

function RoleLegend({
  roles,
  explanations,
  api,
  hasUnmatched = false,
  hasWordPairs = false,
}: {
  roles: GrammarRole[];
  explanations: ReturnType<typeof getCompleteVisualExplanations>;
  api: TipApi;
  hasUnmatched?: boolean;
  hasWordPairs?: boolean;
}) {
  const legendExplanations = hasWordPairs
    ? explanations.filter((item) =>
        item.role === "complement" || item.role === "polite" || item.role === "qmark",
      )
    : explanations;

  return (
    <section className="space-y-3 rounded-xl border border-white/[0.08] bg-[#1B1D22] p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#C8C5BC]">Arti warna</p>
        <p className="text-xs text-[#B3BAC6]">Arahkan kursor atau ketuk warna untuk melihat artinya</p>
      </div>

      {roles.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {roles.map((role) => {
          const color = GRAMMAR_ROLE_COLORS[role];
          return (
            <button
              key={role}
              type="button"
              {...tipHandlers(api, role, "*")}
              className="inline-flex cursor-help items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold"
              style={{
                color,
                background: "color-mix(in srgb, " + color + " 14%, transparent)",
                border: "1px solid color-mix(in srgb, " + color + " 55%, transparent)",
              }}
            >
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
              {ROLE_SHORT[role]}
            </button>
          );
          })}
        </div>
      )}

      <p className="text-xs leading-5 text-[#B3BAC6]">
        Angka di bawah blok mengikuti urutan kalimat Jepang. Di terjemahan, angka yang sama menunjukkan padanannya, jadi urutannya bisa terlihat terbalik.
        {hasWordPairs && " Pada contoh, setiap warna menghubungkan satu kata/frasa Jepang dengan padanan Indonesianya; partikel tetap menempel pada kata sebelumnya. Penutup sopan (です) dan penanda tanya (ですか／か／?) memakai warna fungsi yang konsisten."}
        {hasUnmatched && " Tanda – menandai pelengkap terjemahan yang tidak ditulis langsung dalam kalimat Jepang."}
      </p>

      {legendExplanations.length > 0 && (
        <details>
          <summary className="cursor-pointer select-none text-xs font-semibold text-[#C8C5BC] hover:text-white">
            Lihat penjelasan semua warna
          </summary>
          <div className="mt-3 space-y-3">
            {legendExplanations.map((item, index) => (
              <div key={`${item.role}-${index}`} className="flex items-start gap-3">
                <span aria-hidden="true" className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-sm ring-1 ring-white/20" style={{ backgroundColor: GRAMMAR_ROLE_COLORS[item.role] }} />
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-bold" style={{ color: GRAMMAR_ROLE_COLORS[item.role] }}>{item.title}</p>
                  <GrammarInlineText value={item.text} />
                </div>
              </div>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}

function formatTransformationGroupLabel(label: string): string {
  return formatGrammarNotation(
    label
      .replace(/^Kelompok I\b/u, "Kelompok I (Godan)")
      .replace(/^Kelompok II\b/u, "Kelompok II (Ichidan)")
      .replace(/^Kelompok III\b/u, "Kelompok III (tidak beraturan)")
  );
}

function getTransformationGroupColor(label: string, index = 0): string {
  if (/Kelompok I\b|Godan/iu.test(label)) return "#68D4F2";
  if (/Kelompok II\b|Ichidan/iu.test(label)) return "#83DDA8";
  if (/Kelompok III\b/iu.test(label)) return "#C3A6FF";
  if (/Pengecualian|Khusus/iu.test(label)) return "#F5B477";
  if (/KS-い/u.test(label)) return "#F3A5BB";
  if (/KS-な/u.test(label)) return "#C5A8FA";
  if (/kata benda/iu.test(label)) return "#E8CC78";
  const fallback = ["#A8C5F0", "#91D5C7", "#D2B1E8", "#E6B79C"];
  return fallback[index % fallback.length];
}

function TransformationExampleLine({
  value,
  color,
  link,
  api,
  scope,
}: {
  value: string;
  color: string;
  link: Link;
  api: TipApi;
  scope: string;
}) {
  const steps = value.split(/\s*→\s*/u).map((step) => step.trim()).filter(Boolean);

  if (steps.length < 2) {
    return (
      <div className="mx-auto w-full max-w-xl rounded-lg bg-black/[0.16] px-3 py-2.5 text-center">
        <ColorSegments
          segments={[{ text: value, role: "action", visualColor: color }]}
          size="formula"
          scope={scope}
          link={link}
          api={api}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-1.5 rounded-lg bg-black/[0.16] px-3 py-3">
      {steps.map((step, index) => (
        <div key={index} className="flex min-w-0 flex-col items-center gap-1.5">
          <div className="w-full rounded-lg bg-white/[0.025] px-2 py-2 text-center">
            <ColorSegments
              segments={[{ text: step, role: "action", visualColor: color }]}
              size="formula"
              scope={scope + "-" + index}
              link={link}
              api={api}
              align="center"
            />
          </div>
          {index < steps.length - 1 && (
            <span aria-hidden="true" className="text-xs font-semibold text-[#8D98A7]">↓</span>
          )}
        </div>
      ))}
    </div>
  );
}

function TransformationTableRow({
  row,
  columns,
  rowIndex,
  link,
  api,
}: {
  row: string[];
  columns: string[];
  rowIndex: number;
  link: Link;
  api: TipApi;
}) {
  const label = row[0] ?? "";
  const matrixByVerbGroup =
    /^bentuk$/iu.test((columns[0] ?? "").trim()) &&
    columns.slice(1).some((column) => /kelompok/iu.test(column));

  if (matrixByVerbGroup) {
    return (
      <section className="mx-auto w-full max-w-2xl space-y-3 rounded-xl border border-white/[0.08] bg-white/[0.018] p-3 md:p-4">
        <h6 className="text-center text-sm font-bold leading-6 text-[#E5E1D8]">{label}</h6>
        <div className="flex flex-col gap-3">
          {columns.slice(1).map((column, index) => {
            const color = getTransformationGroupColor(column, index);
            const value = row[index + 1] ?? "";
            return (
              <div
                key={column}
                className="min-w-0 space-y-2 rounded-lg border p-2.5"
                style={{ borderColor: color + "55", backgroundColor: color + "0A" }}
              >
                <p className="text-xs font-bold leading-5" style={{ color }}>
                  {formatTransformationGroupLabel(column)}
                </p>
                <div className="space-y-2">
                  {value.split(/\r?\n/u).map((line, lineIndex) => (
                    <TransformationExampleLine key={lineIndex} value={line} color={color} link={link} api={api} scope={"verb-table-" + rowIndex + "-" + index + "-" + lineIndex} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  const color = getTransformationGroupColor(label, rowIndex);
  const instructions = row.slice(1, -1).map((value, index) => ({
    value,
    label: columns[index + 1] ?? "Cara mengubah",
  }));
  const examples = (row[row.length - 1] ?? "").split(/\r?\n/u).map((line) => line.trim()).filter(Boolean);

  return (
    <section
      className="mx-auto w-full max-w-2xl space-y-3 rounded-xl border p-3 md:p-4"
      style={{ borderColor: color + "55", backgroundColor: color + "0A" }}
    >
      <h6 className="text-center text-sm font-bold leading-6 md:text-base" style={{ color }}>
        {formatTransformationGroupLabel(label)}
      </h6>

      {instructions.filter((item) => item.value.trim()).map((item, index) => (
        <p key={index} className="text-xs leading-6 text-[#C7CED8] md:text-sm">
          <span className="font-semibold text-[#E5E1D8]">{item.label}: </span>
          <GrammarInlineText value={item.value} className="inline text-xs leading-6 md:text-sm" />
        </p>
      ))}

      {examples.length > 0 && (
        <div className="space-y-2.5">
          {examples.map((example, index) => (
            <TransformationExampleLine key={index} value={example} color={color} link={link} api={api} scope={"verb-table-" + rowIndex + "-" + index} />
          ))}
        </div>
      )}
    </section>
  );
}

function TeFormTransformationTable({
  table,
  link,
  api,
}: {
  table: GrammarFormulaTable;
  link: Link;
  api: TipApi;
}) {
  const groups = [
    {
      id: "godan",
      title: "Kelompok I (Godan)",
      color: "#58D2EE",
      rows: table.rows.filter((row) => row[0]?.startsWith("Kelompok I") || row[0]?.startsWith("Pengecualian Kelompok I")),
    },
    {
      id: "ichidan",
      title: "Kelompok II (Ichidan)",
      color: "#78DDA6",
      rows: table.rows.filter((row) => row[0]?.startsWith("Kelompok II")),
    },
    {
      id: "irregular",
      title: "Kelompok III (tidak beraturan)",
      color: "#C3A6FF",
      rows: table.rows.filter((row) => row[0]?.startsWith("Kelompok III")),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-3 p-3 md:p-4">
      {table.description && (
        <p className="rounded-lg border border-white/[0.07] bg-black/[0.12] px-3 py-3 text-xs leading-6 text-[#C7CED8] md:text-sm">
          <GrammarInlineText value={table.description} className="text-xs leading-6 text-[#D5D9E0] md:text-sm" />
        </p>
      )}

      {groups.filter((group) => group.rows.length > 0).map((group) => (
        <section
          key={group.id}
          className="mx-auto w-full max-w-2xl space-y-3 rounded-xl border p-3 md:p-4"
          style={{ borderColor: group.color + "70", backgroundColor: group.color + "0B" }}
        >
          <h6
            className="text-center text-sm font-bold leading-6 md:text-base"
            style={{ color: group.color }}
          >
            {group.title}
          </h6>

          <div className="space-y-3">
            {group.rows.map((row, rowIndex) => {
              const label = (row[0] ?? "")
                .replace(/^Kelompok I:\s*/u, "Akhiran pangkal: ")
                .replace(/^Kelompok II:\s*Ichidan$/u, "Aturan umum")
                .replace(/^Kelompok III:\s*tidak beraturan$/u, "Bentuk khusus");
              const examples = (row[2] ?? "")
                .split(/\r?\n/u)
                .map((example) => example.trim())
                .filter(Boolean);

              return (
                <div
                  key={row[0] + "-" + rowIndex}
                  className="space-y-2.5 border-t border-white/[0.08] pt-3 first:border-t-0 first:pt-0"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-md px-2 py-1 text-xs font-bold leading-5"
                      style={{
                        color: group.color,
                        backgroundColor: group.color + "18",
                      }}
                    >
                      {label}
                    </span>
                  </div>

                  {row[1] && (
                    <p className="text-xs leading-6 text-[#C7CED8] md:text-sm">
                      <span className="font-semibold text-[#E5E1D8]">Cara mengubah: </span>
                      <GrammarInlineText value={row[1]} className="inline text-xs leading-6 text-[#C7CED8] md:text-sm" />
                    </p>
                  )}

                  <div className="space-y-2.5">
                    {examples.map((example, exampleIndex) => (
                      <TransformationExampleLine
                        key={exampleIndex}
                        value={example}
                        color={group.color}
                        link={link}
                        api={api}
                        scope={"te-form-" + group.id + "-" + rowIndex + "-" + exampleIndex}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {table.note && (
        <p className="rounded-lg border border-white/[0.07] bg-black/[0.12] px-3 py-3 text-xs leading-6 text-[#C7CED8] md:text-sm">
          <GrammarInlineText value={table.note} className="text-xs leading-6 text-[#C7CED8] md:text-sm" />
        </p>
      )}
    </div>
  );
}

function isTransformationFormulaTable(table: GrammarFormulaTable): boolean {
  return table.rows.some((row) => row.some((cell) => /→/u.test(cell)));
}

export default function GrammarPatternDisplay({
  title,
  intro,
  formula,
  explanation,
  teachingSections = [],
  note,
  examples = [],
  dialogue = [],
  visual,
  glossary,
  hideExamples = false,
  className = "",
}: GrammarPatternDisplayProps) {
  const openingText = intro ?? explanation;
  const firstExample = hideExamples ? undefined : examples[0];
  const additionalExamples = hideExamples ? [] : examples.slice(1);
  const hasFormulaContent = Boolean(
    formula?.trim() ||
    visual?.formulaGuide?.length ||
    visual?.formulaChoice ||
    visual?.formulaRows?.length ||
    visual?.formulaSegments?.length ||
    visual?.formulaTables?.length
  );
  const visualExplanations = getCompleteVisualExplanations(visual);
  const formulaSourceRows = useMemo(
    () => buildFormulaSourceRows(formula, visual?.examples?.length ? "predicate" : "action"),
    [formula, visual],
  );
  const hasWordPairs = (visual?.examples ?? []).some((item) => {
    const hasExplicitPairs = [...(item.japanese ?? []), ...(item.translation ?? [])]
      .some((segment) => Boolean(segment.pairId));
    if (hasExplicitPairs) return true;
    const analysis = analyzeExample(item);
    return analysis.jp.some((chunk) => Boolean(chunk.pairColorId)) ||
      analysis.id.some((chunk) => Boolean(chunk.pairColorId));
  });

  const [tip, setTip] = useState<TipState | null>(null);
  const api = useMemo<TipApi>(
    () => ({
      show: (el, role, scope, info = {}) => setTip({ el, rect: el.getBoundingClientRect(), role, scope, info }),
      hide: () => setTip(null),
      toggle: (el, role, scope, info = {}) =>
        setTip((current) =>
          current && current.el === el
            ? null
            : { el, rect: el.getBoundingClientRect(), role, scope, info },
        ),
    }),
    [],
  );
  const link: Link = tip ? { role: tip.role, scope: tip.scope, n: tip.info.n, uid: tip.info.uid } : null;

  useEffect(() => {
    if (!tip) return;
    const close = () => setTip(null);
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-tip-source]")) return;
      close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [tip]);

  const tipExplanation = tip
    ? visualExplanations.find((item) => item.role === tip.role)
    : undefined;

  const formulaAbbr = useMemo(
    () => formulaAbbreviations([
      // Jika ada rumus versi pemula, keterangan singkatan diambil dari rumus itu.
      ...(visual?.formulaGuide ? visual.formulaGuide.flatMap((row) => row.japanese ?? []) : [
        ...(visual?.formulaSegments ?? []),
        ...(visual?.formulaRows?.flatMap((row) => row.segments) ?? []),
        ...(visual?.formulaChoice?.prefix ?? []),
        ...(visual?.formulaChoice?.shared ?? []),
        ...(visual?.formulaChoice?.alternatives?.flat() ?? []),
      ]),
      ...(visual?.formulaTables?.flatMap((table) => table.rows.flat()) ?? []),
      ...formulaSourceRows.flatMap((row) => row.segments),
    ]),
    [visual, formulaSourceRows],
  );

  // Peran yang dipakai, urut kemunculan (rumus dulu, lalu contoh).
  const usedRoles = useMemo(() => {
    const seen: GrammarRole[] = [];
    const add = (segments?: GrammarColorSegment[]) =>
      mergeSegments(segments ?? []).forEach((segment) => {
        if (
          segment.role &&
          (!segment.pairId || segment.role === "polite" || segment.role === "qmark") &&
          !seen.includes(segment.role)
        ) {
          seen.push(segment.role);
        }
      });
    add(visual?.formulaSegments);
    visual?.formulaRows?.forEach((row) => add(row.segments));
    formulaSourceRows.forEach((row) => add(row.segments));
    if (visual?.formulaChoice) {
      add(visual.formulaChoice.prefix);
      add(visual.formulaChoice.shared);
      visual.formulaChoice.alternatives.forEach(add);
    }
    visual?.examples?.forEach((example) => {
      add(example.japanese);
      add(example.translation);
      if (
        analyzeExample(example).id.some((item) => item.role === "complement") &&
        !seen.includes("complement")
      ) {
        seen.push("complement");
      }
    });
    return seen;
  }, [visual, formulaSourceRows]);

  // Ada blok terjemahan yang tidak punya padanan di kalimat Jepang? (untuk keterangan tanda –)
  const hasUnmatched = useMemo(
    () =>
      (visual?.examples ?? []).some(
        (example) =>
          Boolean(example.japanese?.length && example.translation?.length) &&
          analyzeExample(example).hasUnmatched,
      ),
    [visual],
  );

  // Catatan urutan yang sama cukup ditampilkan sekali per pola.
  const orderNotes = useMemo(() => {
    const shown = new Set<string>();
    return (visual?.examples ?? []).map((example) => {
      const note = describeOrder(example);
      if (!note || shown.has(note)) return null;
      shown.add(note);
      return note;
    });
  }, [visual]);

  return (
    <article className={`space-y-4 ${className}`}>
      {title && (
        <h4 className="text-center font-bold text-base leading-7 text-[#EAE6DD] md:text-lg">
          <GrammarInlineText value={title} className="inline text-center font-bold text-base leading-7 text-[#EAE6DD] md:text-lg" />
        </h4>
      )}

      {openingText && (
        <div className="rounded-xl border border-white/[0.08] bg-[#202127] px-4 py-3 md:px-5">
          {typeof openingText === "string" ? (
            <GrammarInlineText value={openingText} className="block text-sm leading-7 text-[#E5E1D8] md:text-base" />
          ) : openingText}
        </div>
      )}

      {(hasFormulaContent || firstExample) && (
        <section aria-label="Rumus dan contoh pertama" className="space-y-4 rounded-2xl border border-white/[0.14] bg-[#12161B] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.22)] md:p-5">
          {hasFormulaContent && (
            <div className="space-y-2">
              <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-[#C8C5BC]">Rumus</p>
              <div className="rounded-xl border border-white/[0.10] bg-[#1D2229] px-3 py-4 md:px-5">
                {visual?.formulaGuide?.length ? (
                  <div>
                    {visual.formulaGuide.map((row, rowIndex) => {
                      const analysis = analyzeExample(row);
                      const scope = "formula-guide-" + rowIndex;
                      return (
                        <div key={rowIndex} className="space-y-2 border-b border-white/[0.10] py-4 first:pt-0 last:border-b-0 last:pb-0">
                          {row.label && (
                            <p className="text-center text-xs font-semibold text-[#B8C0CC]">{row.label}</p>
                          )}
                          <ColorSegments segments={row.japanese ?? []} size="formula" numbered scope={scope} lineLabel="Jepang" link={link} api={api} info={analysis.jp} />
                          <ColorSegments segments={row.translation ?? []} size="translation" numbered scope={scope} lineLabel="Indonesia" link={link} api={api} info={analysis.id} />
                        </div>
                      );
                    })}
                  </div>
                ) : visual?.formulaChoice ? (
                  <div className="flex w-full items-center justify-center gap-x-1.5 py-1.5 sm:gap-x-2">
                    <ColorSegments
                      segments={[
                        ...visual.formulaChoice.prefix,
                        ...visual.formulaChoice.shared,
                      ]}
                      size="formula"
                      compact
                      scope="formula-choice-core"
                      link={link}
                      api={api}
                    />
                    <div className="flex w-max shrink-0 flex-col items-center gap-1.5">
                      {visual.formulaChoice.alternatives.map((alternative, alternativeIndex) => (
                        <div key={alternativeIndex} className="flex w-full flex-col items-center">
                          {alternativeIndex > 0 && (
                            <span aria-hidden="true" className="my-1.5 h-px w-4/5 bg-white/[0.32]" />
                          )}
                          <ColorSegments
                            segments={alternative}
                            size="formula"
                            compact
                            romajiPosition={alternativeIndex === 0 ? "above" : "below"}
                            scope={"formula-choice-alternative-" + alternativeIndex}
                            link={link}
                            api={api}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : visual?.formulaRows?.length ? (
                  <div className="flex w-full flex-col items-center">
                    {visual.formulaRows.map((row, rowIndex) => (
                      <div
                        key={rowIndex}
                        className="flex w-full min-w-0 flex-col items-center gap-2 border-b border-white/[0.07] py-3 first:pt-0 last:border-b-0 last:pb-0"
                      >
                        {row.label.trim() && (
                          <span className="inline-flex max-w-full rounded-md bg-white/[0.045] px-2.5 py-1 text-center text-[11px] font-semibold leading-5 text-[#B8C0CC] sm:text-xs">
                            {row.label}
                          </span>
                        )}
                        <div className="w-full min-w-0">
                          <ColorSegments segments={row.segments} size="formula" align="center" scope={"formula-" + rowIndex} link={link} api={api} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : visual?.formulaSegments?.length ? (
                  <ColorSegments
                    segments={visual.formulaSegments}
                    size="formula"
                    fit
                    align="center"
                    scope="formula"
                    link={link}
                    api={api}
                  />
                ) : formulaSourceRows.length ? (
                  <div className="flex w-full flex-col gap-2.5">
                    {formulaSourceRows.map((row, rowIndex) => (
                      <div
                        key={rowIndex}
                        className="space-y-2 rounded-xl border border-white/[0.07] bg-black/[0.12] px-3 py-3"
                      >
                        {row.label && (
                          <p className="text-xs font-semibold leading-5 text-[#D6AD4F]">
                            {row.label}
                          </p>
                        )}
                        <ColorSegments
                          segments={row.segments}
                          size="formula"
                          scope={"formula-primary-" + rowIndex}
                          link={link}
                          api={api}
                          align="start"
                        />
                      </div>
                    ))}
                  </div>
                ) : formula?.trim() ? (
                  <div className="flex w-full justify-center text-center">
                    <JapaneseReading
                      html={formatGrammarNotation(
                        formula
                          .replace(/\bKKp\b/gu, "pangkal kata kerja")
                          .replace(/\s*\+\s*/gu, " "),
                      )}
                      showKana={false}
                      showRomaji={false}
                      allowIndexFallback
                      rubyDisplay="over"
                      contentClassName="block text-center text-sm font-medium leading-7 text-[#F7F3EA] md:text-base md:leading-8 [&_rt]:text-[0.55em]"
                    />
                  </div>
                ) : null}
                {(visual?.formulaGuide?.length ||
                  visual?.formulaChoice ||
                  visual?.formulaRows?.length ||
                  visual?.formulaSegments?.length) &&
                  formula?.trim() && (
                    <div className="mt-4 border-t border-white/[0.09] pt-4">
                      <p className="mb-3 text-xs font-bold text-[#B8C0CC]">
                        Susunan pola dan cara menggunakannya
                      </p>
                      <div className="space-y-2.5">
                        {formulaSourceRows.map((row, rowIndex) => (
                          <div
                            key={rowIndex}
                            className="space-y-2 rounded-xl border border-white/[0.07] bg-black/[0.12] px-3 py-3"
                          >
                            {row.label && (
                              <p className="text-xs font-semibold leading-5 text-[#D6AD4F]">
                                {row.label}
                              </p>
                            )}
                            <ColorSegments
                              segments={row.segments}
                              size="formula"
                              scope={"formula-source-" + rowIndex}
                              link={link}
                              api={api}
                              align="start"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                {visual?.formulaTables?.map((table, tableIndex) => (
                  table.layout === "te-form" ? (
                    <TeFormTransformationTable
                      key={table.title + "-" + tableIndex}
                      table={table}
                      link={link}
                      api={api}
                    />
                  ) : (
                    <section
                      key={table.title + "-" + tableIndex}
                      className="mx-auto mt-4 w-full max-w-3xl overflow-hidden rounded-xl border border-white/[0.10] bg-[#171C22]"
                    >
                      <div className="border-b border-white/[0.08] px-3 py-3 md:px-4">
                        <h5 className="text-xs font-bold leading-5 text-[#D6AD4F] md:text-sm">
                          {table.title}
                        </h5>
                        {table.description && (
                          <GrammarInlineText
                            value={table.description}
                            className="mt-1 block text-xs leading-6 text-[#BFC5CE] md:text-sm"
                          />
                        )}
                      </div>
                      {isTransformationFormulaTable(table) ? (
                        <div className="mx-auto w-full max-w-2xl space-y-3 p-3 md:p-4">
                          {table.rows.map((row, rowIndex) => (
                            <TransformationTableRow
                              key={rowIndex}
                              row={row}
                              columns={table.columns}
                              rowIndex={rowIndex}
                              link={link}
                              api={api}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[520px] border-collapse text-left">
                            <thead>
                              <tr className="bg-white/[0.035]">
                                {table.columns.map((column, columnIndex) => (
                                  <th
                                    key={columnIndex}
                                    className="border-b border-white/[0.08] px-3 py-2.5 text-[10px] font-bold leading-5 text-[#AEB8C5] md:px-4 md:text-xs"
                                  >
                                    {column}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {table.rows.map((row, rowIndex) => (
                                <tr key={rowIndex} className="border-b border-white/[0.06] last:border-0">
                                  {table.columns.map((_, cellIndex) => (
                                    <td
                                      key={cellIndex}
                                      className="px-3 py-2.5 align-top text-xs leading-6 text-[#E5E1D8] md:px-4 md:py-3 md:text-sm"
                                    >
                                      <GrammarInlineText
                                        value={row[cellIndex] ?? "—"}
                                        className="whitespace-pre-line text-xs leading-6 text-[#E5E1D8] md:text-sm"
                                      />
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                      {table.note && (
                        <div className="border-t border-white/[0.08] px-3 py-3 md:px-4">
                          <GrammarInlineText
                            value={table.note}
                            className="block text-xs leading-6 text-[#BFC5CE] md:text-sm"
                          />
                        </div>
                      )}
                    </section>
                  )
                ))}
              </div>
              {formulaAbbr.length > 0 && (
                <p className="text-center text-[11px] leading-5 text-[#B3BAC6]">
                  {formulaAbbr.join("  ·  ")}
                </p>
              )}
            </div>
          )}

          {firstExample && (
            <div className={formula ? "border-t border-white/[0.12] pt-4" : ""}>
              <GrammarExampleView example={firstExample} visual={visual?.examples?.[0]} orderNote={orderNotes[0]} scope="ex0" link={link} api={api} first glossary={glossary} />
            </div>
          )}
        </section>
      )}

      {!hideExamples && (usedRoles.length > 0 || hasWordPairs) && (
        <RoleLegend roles={usedRoles} explanations={visualExplanations} api={api} hasUnmatched={hasUnmatched} hasWordPairs={hasWordPairs} />
      )}

      {teachingSections.length > 0 && (
        <section className="space-y-4 rounded-xl border border-white/[0.08] bg-[#1B1D22] p-4 md:p-5">
          {teachingSections.map((section, index) => (
            <div
              key={`${section.heading}-${index}`}
              className={index > 0 ? "space-y-2 border-t border-white/[0.09] pt-4" : "space-y-2"}
            >
              <h5 className="text-sm font-bold leading-6 text-[#D6AD4F] md:text-base">{section.heading}</h5>
              {section.paragraphs?.map((paragraph, paragraphIndex) => (
                <GrammarInlineText
                  key={paragraphIndex}
                  value={paragraph}
                  className="block text-sm leading-7 text-[#C7C1B5] md:text-base"
                />
              ))}
              {section.points && section.points.length > 0 && (
                <ul className="list-disc space-y-1.5 pl-5 marker:text-[#D6AD4F]">
                  {section.points.map((point, pointIndex) => (
                    <li key={pointIndex}>
                      <GrammarInlineText value={point} className="text-sm leading-7 text-[#C7C1B5] md:text-base" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {additionalExamples.length > 0 && (
        <section className="space-y-3">
          {additionalExamples.map((example, index) => (
            <GrammarExampleView key={index + 1} example={example} visual={visual?.examples?.[index + 1]} orderNote={orderNotes[index + 1]} scope={"ex" + (index + 1)} link={link} api={api} glossary={glossary} />
          ))}
        </section>
      )}


      {dialogue.length > 0 && (
        <section className="space-y-3 rounded-xl border border-white/[0.09] bg-[#1B1D22] p-4 md:p-5">
          <h5 className="text-xs font-bold uppercase tracking-[0.12em] text-[#C8C5BC]">Percakapan singkat</h5>
          <div className="space-y-2.5">
            {dialogue.map((turn, index) => {
              const turnVisual = visual?.dialogue?.[index];
              const turnAnalysis = analyzeExample(turnVisual);
              const turnScope = "short-dialogue-" + (title ?? "pattern") + "-" + index;
              return (
                <div key={index} className="w-full min-w-0 rounded-xl border border-white/[0.07] bg-[#14171C] px-3 py-3 md:px-4">
                  <div className="flex min-w-0 items-start gap-2">
                    <span className="shrink-0 pt-1 text-sm font-bold text-[#A9B0BC]">
                      - {turn.speaker}:
                    </span>
                    <div className="min-w-0 flex-1">
                      {turnVisual?.japanese?.length ? (
                        <ColorSegments
                          segments={turnVisual.japanese}
                          numbered
                          scope={turnScope}
                          lineLabel="Jepang"
                          link={link}
                          api={api}
                          info={turnAnalysis.jp}
                          glossary={glossary}
                          align="start"
                        />
                      ) : (
                        <JapaneseReading
                          html={turn.japanese}
                          showKana={false}
                          showRomaji={false}
                          allowIndexFallback
                          rubyDisplay="over"
                          contentClassName="text-left font-mincho text-base font-semibold leading-[2.2] text-[#F1EBDD] md:text-xl [&_rt]:text-[0.55em]"
                        />
                      )}
                    </div>
                  </div>
                  <div className="ml-5 mt-2 border-l border-white/[0.08] pl-3">
                    {turnVisual?.translation?.length ? (
                      <ColorSegments
                        segments={turnVisual.translation}
                        size="translation"
                        numbered
                        scope={turnScope}
                        lineLabel="Indonesia"
                        link={link}
                        api={api}
                        info={turnAnalysis.id}
                        glossary={glossary}
                        align="start"
                      />
                    ) : (
                      <GrammarInlineText
                        value={turn.translation}
                        className="block text-left text-sm leading-6 text-[#C7C1B5] md:text-base"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {note && (
        <div className="rounded-xl border border-white/[0.08] bg-black/15 px-4 py-3 text-sm leading-6 text-[#C7C1B5]">
          {typeof note === "string" ? <GrammarInlineText value={note} /> : note}
        </div>
      )}
      {tip && typeof document !== "undefined" && (
        <RoleTooltip tip={tip} explanation={tipExplanation} />
      )}
    </article>
  );
}