"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode } from "react";

/** True saat elemen terlihat di layar. once=true: berhenti mengamati setelah muncul pertama kali. */
export function useInView<T extends HTMLElement>(threshold = 0.3, once = true) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once]);
  return [ref, inView] as const;
}

/** Diagram sudut pandang memberi/menerima. Animasi murni CSS, berulang sendiri. */
export function GiveReceiveDiagram({
  left = "先生",
  right = "私",
  top = "くださいます · sisi guru",
  bottom = "いただきます · sisi saya",
  ariaLabel = "Guru memberikan buku kepada saya. Dari sisi pemberi dipakai くださいます, dari sisi penerima いただきます.",
  caption,
}: {
  left?: string;
  right?: string;
  top?: string;
  bottom?: string;
  ariaLabel?: string;
  caption?: ReactNode;
} = {}) {
  return (
    <div>
      <svg className="lv2-dg" viewBox="0 0 320 170" role="img" aria-label={ariaLabel}>
        <circle cx="48" cy="80" r="34" />
        <circle cx="272" cy="80" r="34" />
        <text x="48" y="87" textAnchor="middle" fontSize="20">{left}</text>
        <text x="272" y="87" textAnchor="middle" fontSize="20">{right}</text>
        <line className="lv2-fl" x1="90" y1="80" x2="230" y2="80" />
        <rect className="lv2-bk" x="92" y="72" width="16" height="16" rx="2" />
        <text className="lv2-la" x="160" y="50" textAnchor="middle">{top}</text>
        <text className="lv2-lb" x="160" y="122" textAnchor="middle">{bottom}</text>
      </svg>
      <p className="lv2-cap">
        {caption ?? (
          <>
            Barang yang sama, dua sudut pandang. Guru jadi pusat cerita: <span className="jp">先生が くださいます</span>.
            Saya jadi pusat cerita: <span className="jp">私は いただきます</span>.
          </>
        )}
      </p>
    </div>
  );
}

/** Arah へ 行きます / 来ます / 帰ります (bab 5). */
export function DirectionDiagram() {
  return (
    <div>
      <svg
        className="lv2-dg"
        viewBox="0 0 320 124"
        role="img"
        aria-label="Orang berjalan dari rumah ke sekolah dengan 行きます, lalu kembali dengan 帰ります."
      >
        <circle cx="46" cy="60" r="22" />
        <circle cx="274" cy="60" r="22" />
        <text x="46" y="66" textAnchor="middle" fontSize="16">家</text>
        <text x="274" y="66" textAnchor="middle" fontSize="16">学校</text>
        <line x1="72" y1="60" x2="248" y2="60" stroke="var(--gold)" strokeWidth="1.2" strokeDasharray="4 6" />
        <circle className="lv2-dot go" cx="46" cy="60" r="6" />
        <circle className="lv2-dot back" cx="274" cy="60" r="6" />
        <text className="lv2-la" x="160" y="36" textAnchor="middle">行きます →</text>
        <text className="lv2-lb" x="160" y="104" textAnchor="middle">← 帰ります</text>
      </svg>
      <p className="lv2-cap">
        <span className="jp">へ</span> menunjukkan arah. <span className="jp">行きます</span> menjauh dari pembicara,{" "}
        <span className="jp">来ます</span> mendekat, dan <span className="jp">帰ります</span> kembali ke tempat asal.
      </p>
    </div>
  );
}

/** Perbandingan より / のほうが (bab 12). */
export function CompareBars() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className={`lv2-cmp${inView ? " in" : ""}`}>
      <div className="lv2-cmp-row">
        <span className="lv2-cmp-name jp">寿司</span>
        <span className="lv2-cmp-track"><span className="lv2-cmp-fill a" /></span>
        <span className="lv2-cmp-val jp">のほうが 好き</span>
      </div>
      <div className="lv2-cmp-row">
        <span className="lv2-cmp-name jp">ラーメン</span>
        <span className="lv2-cmp-track"><span className="lv2-cmp-fill b" /></span>
        <span className="lv2-cmp-val jp">より …</span>
      </div>
      <p className="lv2-cap">
        <span className="jp">KB1 は KB2 より KS です</span>: KB1 lebih KS daripada KB2.{" "}
        <span className="jp">KB1 のほうが KS です</span> menegaskan yang lebih dipilih.
      </p>
    </div>
  );
}

/** Kondisi → hasil dengan と / たら (bab 23, 25). */
export function ConditionFlow({
  keyword = "と",
  cause = "春に なる",
  effect = "桜が 咲きます",
}: {
  keyword?: string;
  cause?: string;
  effect?: string;
}) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className={`lv2-cflow${inView ? " in" : ""}`} role="img" aria-label={`${cause} ${keyword}, ${effect}`}>
      <div className="lv2-cf-node a"><small>kondisi</small><span className="jp">{cause}</span></div>
      <div className="lv2-cf-arrow" aria-hidden>
        <span className="lv2-cf-key jp">{keyword}</span>
        <span className="lv2-cf-line" />
      </div>
      <div className="lv2-cf-node b"><small>hasil</small><span className="jp">{effect}</span></div>
    </div>
  );
}

/** Izin dan larangan てもいいです / てはいけません (bab 15). */
export function PermissionCards() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className={`lv2-perm${inView ? " in" : ""}`}>
      <div className="lv2-perm-card ok">
        <span className="lv2-perm-mark" aria-hidden>✓</span>
        <div>
          <span className="jp">お酒を 飲んでも いいですか。</span>
          <small>Boleh minum alkohol? → いいです (diizinkan)</small>
        </div>
      </div>
      <div className="lv2-perm-card no">
        <span className="lv2-perm-mark" aria-hidden>✗</span>
        <div>
          <span className="jp">ここで 写真を 撮っては いけません。</span>
          <small>Di sini tidak boleh memotret.</small>
        </div>
      </div>
    </div>
  );
}

/** Bahasa hormat (sonkeigo) dan rendah hati (kenjougo) (bab 49, 50). */
export function PolitenessLadder({ mode }: { mode: "sonkeigo" | "kenjougo" }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const up = mode === "sonkeigo";
  return (
    <div ref={ref} className={`lv2-pol${inView ? " in" : ""} ${up ? "up" : "down"}`}>
      <div className="lv2-pol-word">
        <span className="jp">食べる</span>
        <small>bentuk dasar</small>
      </div>
      <div className="lv2-pol-arrow" aria-hidden>
        <span>{up ? "↑" : "↓"}</span>
        <small>{up ? "menghormati lawan bicara" : "merendahkan diri sendiri"}</small>
      </div>
      <div className="lv2-pol-word target">
        <span className="jp">{up ? "召し上がる" : "いただく"}</span>
        <small>{up ? "sonkeigo: perbuatan orang yang dihormati" : "kenjougo: perbuatan diri sendiri"}</small>
      </div>
    </div>
  );
}

/* ---------- konjugasi: data kata, aturan per kelompok, widget ---------- */
export type ConjStage = { text: string; note: string };
export type ConjWord = { id: string; word: string; meaning: string; stages: ConjStage[] };
export type ConjGroup = { label: string; hint: string; words: ConjWord[] };
export type ConjSet = { formLabel: string; formHint: string; groups: ConjGroup[] };
export type ConjFormId = "dict" | "masu" | "te" | "te-iru" | "nai" | "ta" | "potential" | "volitional" | "conditional" | "imperative" | "prohibitive" | "passive" | "causative" | "causative-passive";
type TargetForm = Exclude<ConjFormId, "dict" | "masu" | "te-iru" | "prohibitive">;

type Verb = { masu: string; dict: string; meaning: string; group: 1 | 2 | 3 };

const VERBS: Verb[] = [
  // Kelompok 1: pangkal bentuk ます berakhiran き・ぎ・し・ち・に・び・み・り・い
  { masu: "書きます", dict: "書く", meaning: "menulis", group: 1 },
  { masu: "行きます", dict: "行く", meaning: "pergi", group: 1 },
  { masu: "飲みます", dict: "飲む", meaning: "minum", group: 1 },
  { masu: "買います", dict: "買う", meaning: "membeli", group: 1 },
  { masu: "待ちます", dict: "待つ", meaning: "menunggu", group: 1 },
  { masu: "話します", dict: "話す", meaning: "berbicara", group: 1 },
  { masu: "帰ります", dict: "帰る", meaning: "pulang", group: 1 },
  { masu: "遊びます", dict: "遊ぶ", meaning: "bermain", group: 1 },
  { masu: "泳ぎます", dict: "泳ぐ", meaning: "berenang", group: 1 },
  { masu: "死にます", dict: "死ぬ", meaning: "meninggal", group: 1 },
  // Kelompok 2: pangkal bentuk ます langsung dipakai (食べ, 見, 教え, 起き)
  { masu: "食べます", dict: "食べる", meaning: "makan", group: 2 },
  { masu: "見ます", dict: "見る", meaning: "melihat", group: 2 },
  { masu: "教えます", dict: "教える", meaning: "mengajar", group: 2 },
  { masu: "起きます", dict: "起きる", meaning: "bangun", group: 2 },
  // Kelompok 3: します dan 来ます
  { masu: "します", dict: "する", meaning: "melakukan", group: 3 },
  { masu: "勉強します", dict: "勉強する", meaning: "belajar", group: 3 },
  { masu: "来ます", dict: "来る", meaning: "datang", group: 3 },
];

const GROUP_META: Record<1 | 2 | 3, { label: string; hint: string }> = {
  1: { label: "Kelompok 1", hint: "Pangkal ます berakhiran き・ぎ・し・ち・に・び・み・り・い" },
  2: { label: "Kelompok 2", hint: "Pangkal ます langsung dipakai untuk membentuk kata (食べ, 見, 教え, 起き)" },
  3: { label: "Kelompok 3", hint: "します dan 来ます memakai aturan khusus" },
};

type Group1Pattern = {
  label: string;
  hint: string;
  endings?: string[];
  masu?: string[];
  excludeMasu?: string[];
};

const KELOMPOK1_PATTERNS: Record<ConjFormId, Group1Pattern[]> = {
  dict: [{ label: "Kelompok 1", hint: "Akhiran pangkal baris い → baris う (き → く, い → う)" }],
  masu: [{ label: "Kelompok 1", hint: "Akhiran kamus う・く・ぐ・す・つ・ぬ・ぶ・む・る" }],
  te: [
    { label: "Kelompok 1 · い・ち・り", hint: "Akhiran pangkal い・ち・り → って", endings: ["い", "ち", "り"] },
    { label: "Kelompok 1 · み・び・に", hint: "Akhiran pangkal み・び・に → んで", endings: ["み", "び", "に"] },
    { label: "Kelompok 1 · き", hint: "Akhiran pangkal き → いて", endings: ["き"], excludeMasu: ["行きます"] },
    { label: "Kelompok 1 · ぎ", hint: "Akhiran pangkal ぎ → いで", endings: ["ぎ"] },
    { label: "Kelompok 1 · し", hint: "Akhiran pangkal し → して", endings: ["し"] },
    { label: "Kelompok 1 · 行きます", hint: "Pengecualian: 行き → 行って", masu: ["行きます"] },
  ],
  "te-iru": [
    { label: "Kelompok 1 · い・ち・り", hint: "Akhiran pangkal い・ち・り → って, lalu tambahkan いる", endings: ["い", "ち", "り"] },
    { label: "Kelompok 1 · み・び・に", hint: "Akhiran pangkal み・び・に → んで, lalu tambahkan いる", endings: ["み", "び", "に"] },
    { label: "Kelompok 1 · き", hint: "Akhiran pangkal き → いて, lalu tambahkan いる", endings: ["き"], excludeMasu: ["行きます"] },
    { label: "Kelompok 1 · ぎ", hint: "Akhiran pangkal ぎ → いで, lalu tambahkan いる", endings: ["ぎ"] },
    { label: "Kelompok 1 · し", hint: "Akhiran pangkal し → して, lalu tambahkan いる", endings: ["し"] },
    { label: "Kelompok 1 · 行きます", hint: "Pengecualian: 行き → 行って, lalu tambahkan いる", masu: ["行きます"] },
  ],
  nai: [
    { label: "Kelompok 1 · き・ぎ・し・ち・に・び・み・り", hint: "Akhiran pangkal baris い → baris あ, lalu tambahkan ない", endings: ["き", "ぎ", "し", "ち", "に", "び", "み", "り"] },
    { label: "Kelompok 1 · い", hint: "Pangkal い → わ, lalu tambahkan ない", endings: ["い"] },
  ],
  ta: [
    { label: "Kelompok 1 · い・ち・り", hint: "Akhiran pangkal い・ち・り → った", endings: ["い", "ち", "り"] },
    { label: "Kelompok 1 · み・び・に", hint: "Akhiran pangkal み・び・に → んだ", endings: ["み", "び", "に"] },
    { label: "Kelompok 1 · き", hint: "Akhiran pangkal き → いた", endings: ["き"], excludeMasu: ["行きます"] },
    { label: "Kelompok 1 · ぎ", hint: "Akhiran pangkal ぎ → いだ", endings: ["ぎ"] },
    { label: "Kelompok 1 · し", hint: "Akhiran pangkal し → した", endings: ["し"] },
    { label: "Kelompok 1 · 行きます", hint: "Pengecualian: 行き → 行った", masu: ["行きます"] },
  ],
  potential: [{ label: "Kelompok 1", hint: "Akhiran pangkal baris い → baris え, lalu tambahkan る" }],
  volitional: [{ label: "Kelompok 1", hint: "Akhiran pangkal baris い → baris お, lalu tambahkan う" }],
  conditional: [{ label: "Kelompok 1", hint: "Akhiran pangkal baris い → baris え, lalu tambahkan ば" }],
  imperative: [{ label: "Kelompok 1", hint: "Akhiran pangkal baris い → baris え" }],
  prohibitive: [{ label: "Kelompok 1", hint: "Ubah pangkal ke bentuk kamus, lalu tambahkan な" }],
  passive: [{ label: "Kelompok 1", hint: "Akhiran pangkal baris い → baris あ, lalu tambahkan れる (い → わ + れる)" }],
  causative: [{ label: "Kelompok 1", hint: "Akhiran pangkal baris い → baris あ, lalu tambahkan せる (い → わ + せる)" }],
  "causative-passive": [{ label: "Kelompok 1", hint: "Akhiran pangkal baris い → baris あ, lalu tambahkan される (し → させられる, い → わ + される)" }],
};

export const CONJ_FORMS: Record<ConjFormId, { label: string; tab: string; hint: string }> = {
  dict: { label: "Bentuk kamus", tab: "Kamus", hint: "Bentuk dasar kata kerja. Dipakai sebelum こと, と, 前に, dan sebagainya." },
  masu: { label: "Bentuk ます", tab: "ます", hint: "Bentuk sopan yang dipakai dalam percakapan sehari-hari dan menjadi dasar perubahan bentuk." },
  te: { label: "Bentuk て", tab: "て", hint: "Untuk meminta, menyambung kegiatan, dan menyatakan keadaan yang sedang berlangsung." },
  "te-iru": { label: "Bentuk ている", tab: "ている", hint: "Menyatakan kegiatan yang sedang berlangsung atau keadaan yang masih berlanjut." },
  nai: { label: "Bentuk ない", tab: "ない", hint: "Bentuk negatif biasa untuk larangan, kewajiban, dan 'tanpa melakukan'." },
  ta: { label: "Bentuk た", tab: "た", hint: "Bentuk lampau, dasar pengalaman, dan rangkaian kegiatan." },
  potential: { label: "Bentuk potensial", tab: "Potensial", hint: "Menyatakan kemampuan atau kemungkinan: 'bisa melakukan'." },
  volitional: { label: "Bentuk volisional", tab: "Volisional", hint: "Bentuk ajakan dan niat: 'ayo' atau 'mari'." },
  conditional: { label: "Bentuk ば", tab: "ば", hint: "Menyatakan syarat: 'jika melakukan', 'kalau terjadi'." },
  imperative: { label: "Bentuk perintah", tab: "Perintah", hint: "Perintah langsung yang tegas: 'lakukan'." },
  prohibitive: { label: "Bentuk larangan", tab: "Larangan", hint: "Larangan tegas dengan menambahkan な pada bentuk kamus: 'jangan melakukan'." },
  passive: { label: "Bentuk pasif", tab: "Pasif", hint: "Subjek menerima tindakan atau terdampak oleh tindakan itu." },
  causative: { label: "Bentuk kausatif", tab: "Kausatif", hint: "Menyuruh atau mengizinkan orang lain melakukan sesuatu." },
  "causative-passive": { label: "Bentuk kausatif-pasif", tab: "Kausatif-pasif", hint: "Menyatakan terpaksa melakukan sesuatu karena disuruh atau dipaksa orang lain." },
};

const CONJ_FORM_ORDER: ConjFormId[] = ["dict", "masu", "te", "te-iru", "nai", "ta", "potential", "volitional", "conditional", "imperative", "prohibitive", "passive", "causative", "causative-passive"];

type GodanStemRule = {
  dict: string;
  te: string;
  ta: string;
  nai: string;
  potential: string;
  volitional: string;
  passive: string;
  causative: string;
  aRow: string;
  eRow: string;
  oRow: string;
};

// Aturan dari batang bentuk ます (書き, 飲み, 買い, ...).
const GODAN_STEM_RULES: Record<string, GodanStemRule> = {
  き: { dict: "く", te: "いて", ta: "いた", nai: "かない", potential: "ける", volitional: "こう", passive: "かれる", causative: "かせる", aRow: "か", eRow: "け", oRow: "こ" },
  ぎ: { dict: "ぐ", te: "いで", ta: "いだ", nai: "がない", potential: "げる", volitional: "ごう", passive: "がれる", causative: "がせる", aRow: "が", eRow: "げ", oRow: "ご" },
  し: { dict: "す", te: "して", ta: "した", nai: "さない", potential: "せる", volitional: "そう", passive: "される", causative: "させる", aRow: "さ", eRow: "せ", oRow: "そ" },
  ち: { dict: "つ", te: "って", ta: "った", nai: "たない", potential: "てる", volitional: "とう", passive: "たれる", causative: "たせる", aRow: "た", eRow: "て", oRow: "と" },
  に: { dict: "ぬ", te: "んで", ta: "んだ", nai: "なない", potential: "ねる", volitional: "のう", passive: "なれる", causative: "なせる", aRow: "な", eRow: "ね", oRow: "の" },
  び: { dict: "ぶ", te: "んで", ta: "んだ", nai: "ばない", potential: "べる", volitional: "ぼう", passive: "ばれる", causative: "ばせる", aRow: "ば", eRow: "べ", oRow: "ぼ" },
  み: { dict: "む", te: "んで", ta: "んだ", nai: "まない", potential: "める", volitional: "もう", passive: "まれる", causative: "ませる", aRow: "ま", eRow: "め", oRow: "も" },
  り: { dict: "る", te: "って", ta: "った", nai: "らない", potential: "れる", volitional: "ろう", passive: "られる", causative: "らせる", aRow: "ら", eRow: "れ", oRow: "ろ" },
  い: { dict: "う", te: "って", ta: "った", nai: "わない", potential: "える", volitional: "おう", passive: "われる", causative: "わせる", aRow: "わ", eRow: "え", oRow: "お" },
};

const masuStem = (v: Verb) => v.masu.slice(0, -2);

const masuNote = (v: Verb) =>
  v.dict === "来る" ? "Bentuk 来ます (dibaca きます)." : `Bentuk ${v.masu}.`;

const stemNote = (v: Verb) => {
  const stem = masuStem(v);
  if (v.dict === "来る") return "Buang ます → 来 (dibaca き).";
  return `Buang ます → ${stem} (batang bentuk ます).`;
};

function dictStage(v: Verb): ConjStage {
  const stem = masuStem(v);
  if (v.group === 1) {
    const ending = stem.slice(-1);
    const rule = GODAN_STEM_RULES[ending];
    if (!rule) return { text: v.dict, note: `Bentuk kamus ${v.dict}.` };
    const text = stem.slice(0, -1) + rule.dict;
    return { text, note: `Bentuk kamus ${text} (akhiran ${ending} berubah menjadi ${rule.dict}).` };
  }
  if (v.group === 2) {
    const text = stem + "る";
    return { text, note: `Bentuk kamus ${text} (tambahkan る).` };
  }
  if (v.dict === "来る") return { text: "来る", note: "Bentuk kamus 来る (dibaca くる; 来 き berubah menjadi くる)." };
  const text = stem.slice(0, -1) + "する";
  return { text, note: `Bentuk kamus ${text} (ubah し menjadi する).` };
}

function conjugate(v: Verb, form: TargetForm): ConjStage {
  const stem = masuStem(v);

  if (v.group === 1) {
    const ending = stem.slice(-1);
    const base = stem.slice(0, -1);
    const rule = GODAN_STEM_RULES[ending];
    if (!rule) return { text: v.dict, note: "Akhiran belum dikenali." };
    if (form === "te") {
      if (v.dict === "行く") return { text: "行って", note: "Pengecualian: 行き berubah menjadi 行って." };
      return { text: base + rule.te, note: `Akhiran ${ending} berubah menjadi ${rule.te}.` };
    }
    if (form === "ta") {
      if (v.dict === "行く") return { text: "行った", note: "Pengecualian: 行き berubah menjadi 行った." };
      return { text: base + rule.ta, note: `Akhiran ${ending} berubah menjadi ${rule.ta}.` };
    }
    if (form === "nai") return { text: base + rule.nai, note: `Akhiran ${ending} pindah ke ${rule.aRow}, lalu tambahkan ない.` };
    if (form === "potential") return { text: base + rule.potential, note: `Akhiran ${ending} pindah ke ${rule.eRow}, lalu tambahkan る.` };
    if (form === "volitional") return { text: base + rule.volitional, note: `Akhiran ${ending} pindah ke ${rule.oRow}, lalu tambahkan う.` };
    if (form === "conditional") return { text: base + rule.eRow + "ば", note: `Akhiran ${ending} pindah ke ${rule.eRow}, lalu tambahkan ば.` };
    if (form === "imperative") return { text: base + rule.eRow, note: `Akhiran ${ending} pindah ke ${rule.eRow} → ${base + rule.eRow}.` };
    if (form === "passive") return { text: base + rule.passive, note: `Akhiran ${ending} pindah ke ${rule.aRow}, lalu tambahkan れる.` };
    if (form === "causative-passive") {
      if (ending === "し") return { text: base + "させられる", note: "Akhiran し pada kelompok I: ubah menjadi させられる." };
      return { text: base + rule.aRow + "される", note: `Akhiran ${ending} pindah ke ${rule.aRow}, lalu tambahkan される.` };
    }
    return { text: base + rule.causative, note: `Akhiran ${ending} pindah ke ${rule.aRow}, lalu tambahkan せる.` };
  }

  if (v.group === 2) {
    if (form === "te") return { text: stem + "て", note: "Tambahkan て." };
    if (form === "ta") return { text: stem + "た", note: "Tambahkan た." };
    if (form === "nai") return { text: stem + "ない", note: "Tambahkan ない." };
    if (form === "potential") return { text: stem + "られる", note: "Tambahkan られる." };
    if (form === "volitional") return { text: stem + "よう", note: "Tambahkan よう." };
    if (form === "conditional") return { text: stem + "れば", note: "Tambahkan れば." };
    if (form === "imperative") return { text: stem + "ろ", note: "Tambahkan ろ." };
    if (form === "passive") return { text: stem + "られる", note: "Tambahkan られる." };
    if (form === "causative-passive") return { text: stem + "させられる", note: "Tambahkan させられる." };
    return { text: stem + "させる", note: "Tambahkan させる." };
  }

  if (v.dict === "来る") {
    if (form === "te") return { text: "来て", note: "Tambahkan て → 来て (dibaca きて)." };
    if (form === "ta") return { text: "来た", note: "Tambahkan た → 来た (dibaca きた)." };
    if (form === "nai") return { text: "来ない", note: "来 (き) berubah menjadi こ, lalu tambahkan ない → 来ない (こない)." };
    if (form === "potential") return { text: "来られる", note: "来 (き) berubah menjadi こ, lalu tambahkan られる → 来られる (こられる)." };
    if (form === "volitional") return { text: "来よう", note: "来 (き) berubah menjadi こ, lalu tambahkan よう → 来よう (こよう)." };
    if (form === "conditional") return { text: "来れば", note: "来 (き) berubah menjadi く, lalu tambahkan れば → 来れば (くれば)." };
    if (form === "imperative") return { text: "来い", note: "来 (き) berubah menjadi こ, lalu tambahkan い → 来い (こい)." };
    if (form === "passive") return { text: "来られる", note: "来 (き) berubah menjadi こ, lalu tambahkan られる → 来られる (こられる)." };
    if (form === "causative-passive") return { text: "来させられる", note: "来 (き) berubah menjadi こ, lalu tambahkan させられる → 来させられる (こさせられる)." };
    return { text: "来させる", note: "来 (き) berubah menjadi こ, lalu tambahkan させる → 来させる (こさせる)." };
  }

  // Kelompok 3 dengan する: batang し atau 勉強し.
  if (form === "te") return { text: stem + "て", note: "Tambahkan て." };
  if (form === "ta") return { text: stem + "た", note: "Tambahkan た." };
  if (form === "nai") return { text: stem + "ない", note: "Tambahkan ない." };
  if (form === "potential") return { text: stem.slice(0, -1) + "できる", note: "Ubah し menjadi できる." };
  if (form === "volitional") return { text: stem + "よう", note: "Tambahkan よう." };
  if (form === "conditional") return { text: stem.slice(0, -1) + "すれば", note: "Ubah し menjadi すれば." };
  if (form === "imperative") return { text: stem.slice(0, -1) + "しろ", note: "Ubah し menjadi しろ." };
  if (form === "passive") return { text: stem.slice(0, -1) + "される", note: "Ubah し menjadi される." };
  if (form === "causative-passive") return { text: stem.slice(0, -1) + "させられる", note: "Ubah し menjadi させられる." };
  return { text: stem.slice(0, -1) + "させる", note: "Ubah し menjadi させる." };
}

function buildStages(v: Verb, form: ConjFormId): ConjStage[] {
  const stem = masuStem(v);

  if (form === "masu") {
    const dict = dictStage(v);
    return [
      dict,
      { text: stem, note: `Bentuk batang ます: ${stem}.` },
      { text: v.masu, note: `Tambahkan ます pada ${stem} → ${v.masu}.` },
    ];
  }

  if (form === "te-iru") {
    const te = conjugate(v, "te");
    return [
      { text: v.masu, note: masuNote(v) },
      { text: te.text, note: te.note },
      { text: te.text + "いる", note: `Tambahkan いる pada ${te.text} → ${te.text}いる.` },
    ];
  }

  if (form === "prohibitive") {
    const dict = dictStage(v);
    return [
      { text: v.masu, note: masuNote(v) },
      { text: dict.text, note: dict.note },
      { text: dict.text + "な", note: `Bentuk kamus ${dict.text} + な → ${dict.text}な.` },
    ];
  }

  return [
    { text: v.masu, note: masuNote(v) },
    { text: stem, note: stemNote(v) },
    form === "dict" ? dictStage(v) : conjugate(v, form),
  ];
}

function buildSet(form: ConjFormId): ConjSet {
  const meta = CONJ_FORMS[form];
  const toWord = (v: Verb): ConjWord => ({
    id: `${v.masu}-${v.meaning}`,
    word: v.masu,
    meaning: v.meaning,
    stages: buildStages(v, form),
  });
  const group1: ConjGroup[] = KELOMPOK1_PATTERNS[form].map((pattern) => ({
    label: pattern.label,
    hint: pattern.hint,
    words: VERBS.filter((v) => {
      if (v.group !== 1) return false;
      if (pattern.masu) return pattern.masu.includes(v.masu);
      if (pattern.excludeMasu?.includes(v.masu)) return false;
      if (!pattern.endings) return true;
      return pattern.endings.includes(masuStem(v).slice(-1));
    }).map(toWord),
  })).filter((group) => group.words.length > 0);
  const rest: ConjGroup[] = ([2, 3] as const).map((group) => ({
    ...GROUP_META[group],
    words: VERBS.filter((v) => v.group === group).map(toWord),
  }));
  return { formLabel: meta.label, formHint: meta.hint, groups: [...group1, ...rest] };
}

export const CONJ_SETS: Record<ConjFormId, ConjSet> = {
  dict: buildSet("dict"),
  masu: buildSet("masu"),
  te: buildSet("te"),
  "te-iru": buildSet("te-iru"),
  nai: buildSet("nai"),
  ta: buildSet("ta"),
  potential: buildSet("potential"),
  volitional: buildSet("volitional"),
  conditional: buildSet("conditional"),
  imperative: buildSet("imperative"),
  prohibitive: buildSet("prohibitive"),
  passive: buildSet("passive"),
  causative: buildSet("causative"),
  "causative-passive": buildSet("causative-passive"),
};

export type ConjLesson = { forms: ConjFormId[]; label: string; hint: string };

/* Bab dan pola yang materi pertamanya membahas pembentukan satu bentuk kata kerja. */
const CONJ_BAB_FORMS: Record<string, { forms: ConjFormId[]; label?: string; hint?: string }> = {
  "14:0": { forms: ["te"] },
  "14:3": { forms: ["te-iru"] },
  "17:0": { forms: ["nai"] },
  "18:0": { forms: ["dict"] },
  "19:0": { forms: ["ta"] },
  "20:0": {
    forms: ["dict", "nai", "ta"],
    label: "Bentuk biasa",
    hint: "Bentuk biasa kata kerja dipakai dalam percakapan akrab: bentuk kamus untuk nonlampau positif, ない untuk nonlampau negatif, dan た untuk lampau positif.",
  },
  "27:0": { forms: ["potential"] },
  "31:0": { forms: ["volitional"] },
  "33:0": { forms: ["imperative"] },
  "33:1": { forms: ["prohibitive"] },
  "35:0": { forms: ["conditional"] },
  "37:0": { forms: ["passive"] },
  "48:0": { forms: ["causative"] },
  "48:2": { forms: ["causative-passive"] },
};

/** Bentuk konjugasi yang perlu dipelajari lebih dulu untuk pola ini, bila ada. */
export function getConjugationLesson(bab: number, patternIndex: number): ConjLesson | null {
  const entry = CONJ_BAB_FORMS[`${bab}:${patternIndex}`];
  if (!entry) return null;
  const primary = CONJ_FORMS[entry.forms[0]];
  return {
    forms: entry.forms,
    label: entry.label ?? primary.label,
    hint: entry.hint ?? primary.hint,
  };
}

export function getConjugationForm(bab: number, patternIndex: number): ConjFormId | null {
  return getConjugationLesson(bab, patternIndex)?.forms[0] ?? null;
}

/* ---------- animasi perubahan kalimat (beberapa kata berubah bersamaan) ---------- */

type ChangeToken =
  | { text: string }
  | { old: string; next: string; note: string };

type SentenceChange = {
  afterLabel: string;
  meaning: string;
  tokens: ChangeToken[];
};

const SENTENCE_CHANGES: Record<ConjFormId, SentenceChange> = {
  te: {
    afterLabel: "Bentuk て · kalimat tersambung",
    meaning: "Makan sarapan, pergi ke sekolah, belajar bahasa Jepang, lalu pulang ke rumah.",
    tokens: [
      { text: "朝ごはんを " },
      { old: "食べます。", next: "食べて、", note: "Kelompok II: buang ます, tambah て." },
      { text: "学校へ " },
      { old: "行きます。", next: "行って、", note: "Pengecualian 行く: 行きます → 行って." },
      { text: "日本語を " },
      { old: "勉強します。", next: "勉強して、", note: "Kelompok III (する): します → して." },
      { text: "家へ 帰ります。" },
    ],
  },
  masu: {
    afterLabel: "Bentuk ます · sopan",
    meaning: "Setiap hari belajar bahasa Jepang, bangun pagi, lalu minum air.",
    tokens: [
      { text: "毎日 日本語を " },
      { old: "勉強する。", next: "勉強します。", note: "Kelompok III (する): 勉強する → 勉強します." },
      { text: " 朝は 早く " },
      { old: "起きる。", next: "起きます。", note: "Kelompok II: 起きる → 起きます." },
      { text: " そして 水を " },
      { old: "飲む。", next: "飲みます。", note: "Kelompok I (-む): 飲む → 飲みます." },
    ],
  },
  "te-iru": {
    afterLabel: "Bentuk ている · sedang/keadaan",
    meaning: "Sekarang sedang makan nasi, sedang membaca buku, dan sedang menunggu teman.",
    tokens: [
      { text: "今 " },
      { old: "ご飯を 食べます。", next: "ご飯を 食べています。", note: "Kelompok II: 食べます → 食べて + います." },
      { text: " 本を " },
      { old: "読みます。", next: "読んでいます。", note: "Kelompok I (-む): 読みます → 読んで + います." },
      { text: " 友だちを " },
      { old: "待ちます。", next: "待っています。", note: "Kelompok I (-つ): 待ちます → 待って + います." },
    ],
  },
  nai: {
    afterLabel: "Bentuk ない · larangan",
    meaning: "Di sini jangan memotret, jangan merokok, dan jangan membawa masuk makanan.",
    tokens: [
      { text: "ここでは 写真を " },
      { old: "撮ります。", next: "撮らないで、", note: "Kelompok I (-る): 撮ります → 撮らない." },
      { text: "たばこも " },
      { old: "吸います。", next: "吸わないで、", note: "Kelompok I (-う): 吸います → 吸わない." },
      { text: "食べ物も " },
      { old: "持ち込みます。", next: "持ち込まないで ください。", note: "Kelompok I (-む): 持ち込みます → 持ち込まない." },
    ],
  },
  dict: {
    afterLabel: "Bentuk kamus · bentuk dasar",
    meaning: "Di hari libur: menonton film, memotret, makan makanan enak.",
    tokens: [
      { text: "休みの 日は 映画を " },
      { old: "見ます。", next: "見る、", note: "Kelompok II: buang ます, tambah る." },
      { text: "写真も " },
      { old: "撮ります。", next: "撮る、", note: "Kelompok I (-る): 撮ります → 撮る." },
      { text: "おいしい ものを " },
      { old: "食べます。", next: "食べる。", note: "Kelompok II: buang ます, tambah る." },
    ],
  },
  ta: {
    afterLabel: "Bentuk た · pengalaman",
    meaning: "Saya pernah melihat sakura di Jepang, pernah pergi ke Kyoto, dan pernah masuk onsen.",
    tokens: [
      { text: "私は 日本で 桜を " },
      { old: "見ました。", next: "見た ことが あります。", note: "Kelompok II: 見ます → 見た." },
      { text: "京都へ " },
      { old: "行きました。", next: "行った ことも あります。", note: "Kelompok I (pengecualian 行く): 行きました → 行った." },
      { text: "温泉にも " },
      { old: "入りました。", next: "入った ことも あります。", note: "Kelompok I (-る): 入ります → 入った." },
    ],
  },
  potential: {
    afterLabel: "Bentuk potensial · bisa",
    meaning: "Saya bisa membaca kanji, bisa berbicara bahasa Jepang, dan bisa makan sushi.",
    tokens: [
      { text: "私は " },
      { old: "漢字を 読みます。", next: "漢字が 読めます。", note: "Kelompok I (-む): 読みます → 読めます." },
      { old: "日本語を 話します。", next: "日本語が 話せます。", note: "Kelompok I (-す): 話します → 話せます." },
      { old: "寿司を 食べます。", next: "寿司が 食べられます。", note: "Kelompok II: 食べます → 食べられます." },
    ],
  },
  volitional: {
    afterLabel: "Bentuk volisional · ajakan",
    meaning: "Besok ayo bangun pagi, berolahraga, dan belajar bahasa Jepang.",
    tokens: [
      { text: "明日は 早く " },
      { old: "起きます。", next: "起きよう、", note: "Kelompok II: buang ます, tambah よう." },
      { old: "運動します。", next: "運動しよう、", note: "Kelompok III (する): します → しよう." },
      { text: "日本語も " },
      { old: "勉強します。", next: "勉強しよう。", note: "Kelompok III (する): します → しよう." },
    ],
  },
  conditional: {
    afterLabel: "Bentuk ば · syarat",
    meaning: "Kalau musim semi tiba, sakura mekar. Kalau ada waktu, saya menonton film. Kalau belajar setiap hari, bahasa Jepang jadi mahir.",
    tokens: [
      { text: "春に " },
      { old: "なります。", next: "なれば、", note: "Kelompok I (-る): なります → なれば." },
      { text: "桜が 咲きます。 時間が " },
      { old: "あります。", next: "あれば、", note: "Kelompok I (-る): あります → あれば." },
      { text: "映画を 見ます。 毎日 " },
      { old: "勉強します。", next: "勉強すれば、", note: "Kelompok III (する): 勉強します → 勉強すれば." },
      { text: "日本語が 上手に なります。" },
    ],
  },
  imperative: {
    afterLabel: "Bentuk perintah · tegas",
    meaning: "Lari! Baca buku! Belajar!",
    tokens: [
      { old: "走ります。", next: "走れ！", note: "Kelompok I (-る): 走ります → 走れ." },
      { text: " " },
      { old: "本を 読みます。", next: "本を 読め！", note: "Kelompok I (-む): 読みます → 読め." },
      { text: " " },
      { old: "勉強します。", next: "勉強しろ！", note: "Kelompok III (する): 勉強します → 勉強しろ." },
    ],
  },
  prohibitive: {
    afterLabel: "Bentuk larangan · tegas",
    meaning: "Jangan lari! Jangan buka pintu! Jangan bicara!",
    tokens: [
      { old: "走ります。", next: "走るな！", note: "Kelompok I (-る): 走ります → 走る + な." },
      { text: " " },
      { old: "ドアを 開けます。", next: "ドアを 開けるな！", note: "Kelompok II: 開けます → 開ける + な." },
      { text: " " },
      { old: "話します。", next: "話すな！", note: "Kelompok I (-す): 話します → 話す + な." },
    ],
  },
  passive: {
    afterLabel: "Bentuk pasif · dikenai tindakan",
    meaning: "Saya dipanggil guru, ditanya di depan teman-teman, dan difoto.",
    tokens: [
      { text: "私は 先生に " },
      { old: "呼びます。", next: "呼ばれて、", note: "Kelompok I (-ぶ): 呼びます → 呼ばれて." },
      { text: "みんなの 前で " },
      { old: "質問します。", next: "質問されて、", note: "Kelompok III (する): します → されて." },
      { text: "写真も " },
      { old: "撮ります。", next: "撮られました。", note: "Kelompok I (-る): 撮ります → 撮られました." },
    ],
  },
  causative: {
    afterLabel: "Bentuk kausatif · menyuruh",
    meaning: "Ibu menyuruh anak makan sayur, mengerjakan PR, lalu tidur cepat.",
    tokens: [
      { text: "お母さんは 子どもに 野菜を " },
      { old: "食べます。", next: "食べさせて、", note: "Kelompok II: 食べます → 食べさせて." },
      { text: "宿題を " },
      { old: "します。", next: "させて、", note: "Kelompok III (する): します → させて." },
      { text: "早く " },
      { old: "寝ます。", next: "寝させます。", note: "Kelompok II: 寝ます → 寝させます." },
    ],
  },
  "causative-passive": {
    afterLabel: "Bentuk kausatif-pasif · terpaksa",
    meaning: "Saya disuruh menunggu lama oleh manajer toko, adik disuruh makan sayur oleh ibu, dan setiap hari dipaksa belajar.",
    tokens: [
      { text: "私は 店長に 長い 時間 " },
      { old: "待ちます。", next: "待たされました。", note: "Kelompok I (-つ): 待ちます → 待たされます." },
      { text: " 弟は 母に 野菜を " },
      { old: "食べます。", next: "食べさせられました。", note: "Kelompok II: 食べます → 食べさせられます." },
      { text: " 毎日 " },
      { old: "勉強します。", next: "勉強させられました。", note: "Kelompok III (する): 勉強します → 勉強させられます." },
    ],
  },
};

/** Animasi kalimat: semua kata yang berubah (bentuk ます → bentuk target) berganti bersamaan. */
export function SentenceChangeDemo({ form }: { form: ConjFormId }) {
  const demo = SENTENCE_CHANGES[form];
  const beforeText = demo.tokens.map((token) => ("old" in token ? token.old : token.text)).join("");
  const afterText = demo.tokens.map((token) => ("old" in token ? token.next : token.text)).join("");
  const rules = demo.tokens.filter((token): token is Extract<ChangeToken, { old: string }> => "old" in token);
  let changeNo = 0;
  return (
    <div
      className="ls-sent"
      role="img"
      aria-label={`Dari ${beforeText} menjadi ${afterText}. ${demo.meaning}`}
    >
      <div className="ls-sent__head">
        <span className="ls-sent__form">{CONJ_FORMS[form].label}</span>
        <span className="ls-sent__sub">Semua kata yang berubah diganti bersamaan</span>
      </div>
      <p className="ls-sent__caption" aria-hidden="true">
        <span className="ls-sent__cap1">1 · {form === "masu" ? "Bentuk kamus" : "Bentuk ます"}</span>
        <span className="ls-sent__cap2">2 · Ubah akhirannya</span>
        <span className="ls-sent__cap3">3 · {demo.afterLabel}</span>
      </p>
      <p className="ls-sent__line jp" aria-hidden="true">
        {demo.tokens.map((token, i) => {
          if (!("old" in token)) {
            return (
              <span key={i} className="ls-sent__plain">
                {token.text}
              </span>
            );
          }
          const idx = changeNo++;
          return (
            <span key={i} className="ls-sent__swap" style={{ "--i": idx } as CSSProperties}>
              <span className="ls-sent__old">{token.old}</span>
              <span className="ls-sent__new">{token.next}</span>
            </span>
          );
        })}
      </p>
      <ul className="ls-sent__rules">
        {rules.map((rule, i) => (
          <li key={i} style={{ "--i": i } as CSSProperties}>
            <b className="jp">
              {rule.old.replace(/。$/u, "")} →{" "}
              {rule.next
                .replace(/[、。]$/u, "")
                .replace(/ (ことも|ことが) あります$/u, "")
                .replace(/ ください$/u, "")}
            </b>
            <small>{rule.note}</small>
          </li>
        ))}
      </ul>
      <p className="ls-sent__meaning">{demo.meaning}</p>
    </div>
  );
}

const STAGE_MS = 1800;

function usePageVisible() {
  return useSyncExternalStore(
    (onChange) => {
      document.addEventListener("visibilitychange", onChange);
      return () => document.removeEventListener("visibilitychange", onChange);
    },
    () => !document.hidden,
    () => true,
  );
}

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** Konjugasi: pilih bentuk → kelompok → kata → tahap perubahan naik satu per satu, berulang saat terlihat. */
export function ConjugationLab({
  initialForm = "te",
  forms,
  onFormChange,
}: {
  initialForm?: ConjFormId;
  forms?: readonly ConjFormId[];
  onFormChange?: (id: ConjFormId) => void;
}) {
  const allowed: readonly ConjFormId[] = forms && forms.length > 0 ? forms : CONJ_FORM_ORDER;
  const [ref, inView] = useInView<HTMLDivElement>(0.3, false);
  const pageVisible = usePageVisible();
  const reducedMotion = useReducedMotion();
  const [formId, setFormId] = useState<ConjFormId>(() =>
    allowed.includes(initialForm) ? initialForm : allowed[0],
  );
  const [prevInitial, setPrevInitial] = useState(initialForm);
  if (prevInitial !== initialForm) {
    setPrevInitial(initialForm);
    if (allowed.includes(initialForm)) setFormId(initialForm);
  }
  const [groupIdx, setGroupIdx] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  const [replay, setReplay] = useState(0);
  const [anim, setAnim] = useState<{
    key: string;
    stage: number;
    ghost: { key: number; text: string } | null;
  }>({ key: "", stage: 0, ghost: null });
  const ghostKey = useRef(0);

  const set = CONJ_SETS[formId];
  const group = set.groups[Math.min(groupIdx, set.groups.length - 1)];
  const word = group.words[Math.min(wordIdx, group.words.length - 1)];
  const lastStage = word.stages.length - 1;
  const active = inView && pageVisible;
  const animKey = `${formId}-${group.label}-${word.id}-${replay}-${active ? "v" : "h"}`;
  const sameAnim = anim.key === animKey;
  const shownStage = sameAnim ? Math.min(anim.stage, lastStage) : reducedMotion ? lastStage : 0;
  const ghost = sameAnim ? anim.ghost : null;

  useEffect(() => {
    if (!active || reducedMotion) return;
    let step = 0;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        const prev = word.stages[step];
        step = (step + 1) % word.stages.length;
        setAnim({ key: animKey, stage: step, ghost: { key: ++ghostKey.current, text: prev.text } });
        schedule();
      }, STAGE_MS);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [animKey, active, reducedMotion, word]);

  const restart = () => {
    setReplay((r) => r + 1);
  };
  const pickForm = (id: ConjFormId) => {
    if (id === formId) {
      restart();
      return;
    }
    setFormId(id);
    onFormChange?.(id);
  };
  const pickGroup = (i: number) => {
    setGroupIdx(i);
    setWordIdx(0);
    setReplay((r) => r + 1);
  };
  const pickWord = (i: number) => {
    if (i === wordIdx) restart();
    else setWordIdx(i);
  };
  const current = word.stages[shownStage];

  return (
    <div ref={ref} className="lv2-lab">
      <div className="lv2-lab-top">
        <div className="lv2-lab-head">
          <span className="lv2-lab-form">{set.formLabel}</span>
          <span className="lv2-lab-hint">{set.formHint}</span>
        </div>
        {allowed.length > 1 && (
          <div className="lv2-lab-forms" role="group" aria-label="Bentuk konjugasi">
            {allowed.map((id) => (
              <button key={id} type="button" aria-pressed={id === formId} onClick={() => pickForm(id)}>
                {CONJ_FORMS[id].tab}
              </button>
            ))}
          </div>
        )}
        <div className="lv2-lab-groups" role="group" aria-label="Kelompok kata kerja">
          {set.groups.map((g, i) => (
            <button key={g.label} type="button" aria-pressed={i === groupIdx} onClick={() => pickGroup(i)}>
              {g.label}
            </button>
          ))}
        </div>
        <div className="lv2-lab-words" role="group" aria-label={`Daftar kata ${group.label}`}>
          {group.words.map((w, i) => (
            <button key={w.id} type="button" aria-pressed={i === wordIdx} onClick={() => pickWord(i)} title={w.meaning}>
              {w.word}
              <small>{w.meaning}</small>
            </button>
          ))}
        </div>
        <p className="lv2-lab-ghint">{group.label} · {group.hint}</p>
      </div>
      <div className="lv2-lab-stage">
        <p className="lv2-lab-cap">Tahap {shownStage + 1} dari {word.stages.length} · {word.meaning}</p>
        <div className="lv2-lab-view">
          {ghost && (
            <span
              key={ghost.key}
              className="lv2-lab-word ghost jp"
              aria-hidden="true"
              onAnimationEnd={() =>
                setAnim((current) => (current.key === animKey ? { ...current, ghost: null } : current))
              }
            >
              {ghost.text}
            </span>
          )}
          <span key={`${formId}-${word.id}-${shownStage}-${replay}-${inView ? "v" : "h"}`} className="lv2-lab-word in jp">
            {current.text}
          </span>
        </div>
        <p className="lv2-lab-rule">{current.note}</p>
      </div>
    </div>
  );
}


export function MoDemo() {
  const cap = (x: number, kelas: string) => (
    <g className={`mo-cap ${kelas}`}>
      <g transform={`rotate(-8 ${x} 92)`}>
        <rect x={x - 22} y="80" width="44" height="24" rx="3"
          style={{ fill: "rgb(var(--fp-accent, 176 58 46))" }} />
        <text x={x} y="97" textAnchor="middle" fontSize="14" style={{ fill: "#f6e7c1" }}>学生</text>
      </g>
    </g>
  );

  return (
    <div>
      <svg className="lv2-dg" viewBox="0 0 320 160" role="img"
        aria-label="Saya pelajar. Miller juga pelajar, jadi memakai partikel も.">
        <circle cx="70" cy="60" r="36" />
        <circle cx="250" cy="60" r="36" />
        <text x="70" y="67" textAnchor="middle" fontSize="20">私</text>
        <text x="250" y="65" textAnchor="middle" fontSize="15">ミラー</text>
        <line className="lv2-fl" x1="114" y1="60" x2="206" y2="60" />
        {cap(96, "mo-a")}
        {cap(276, "mo-b")}
        <text className="mo-a2" x="70" y="140" textAnchor="middle" fontSize="15">私は 学生です</text>
        <text className="mo-b2" x="250" y="140" textAnchor="middle" fontSize="15">
          ミラーさん<tspan style={{ fill: "var(--gold)", fontWeight: 700 }}>も</tspan>
        </text>
      </svg>
      <p className="lv2-cap">Capnya sama (学生), jadi orang kedua pakai も.</p>
      <style>{`
        .mo-cap{transform-box:fill-box;transform-origin:center}
        .mo-a,.mo-a2{animation:mo-a 5s ease-out infinite}
        .mo-b,.mo-b2{animation:mo-b 5s ease-out infinite}
        @keyframes mo-a{0%,8%{opacity:0;transform:scale(1.8)}18%,92%{opacity:1;transform:scale(1)}100%{opacity:0}}
        @keyframes mo-b{0%,45%{opacity:0;transform:scale(1.8)}55%,92%{opacity:1;transform:scale(1)}100%{opacity:0}}
        @media (prefers-reduced-motion:reduce){.mo-a,.mo-a2,.mo-b,.mo-b2{animation:none}}
      `}</style>
    </div>
  );
}