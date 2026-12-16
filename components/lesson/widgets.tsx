"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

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

export type ConjugationRow = {
  group: string;
  /** Bagian kata yang tidak berubah. */
  stem: string;
  /** Akhiran sebelum berubah. */
  from: string;
  /** Akhiran sesudah berubah (ditandai merah). */
  to: string;
  rule: ReactNode;
  meaning: string;
};

/** Demo konjugasi: bagian yang berubah berganti otomatis saat terlihat di layar. Ketuk untuk lanjut. */
export function ConjugationDemo({ rows }: { rows: ConjugationRow[] }) {
  const [ref, visible] = useInView<HTMLButtonElement>(0.5, false);
  const [idx, setIdx] = useState(0);
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSwapped(true);
      return;
    }
    setSwapped(false);
    const t1 = setTimeout(() => setSwapped(true), 1400);
    const t2 = setTimeout(() => setIdx((i) => (i + 1) % rows.length), 4600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [visible, idx, rows.length]);

  const row = rows[idx];
  return (
    <button
      type="button"
      ref={ref}
      className={`lv2-cj${swapped ? " sw" : ""}`}
      onClick={() => setIdx((i) => (i + 1) % rows.length)}
      aria-label="Contoh konjugasi, ketuk untuk contoh berikutnya"
    >
      <div className="lv2-cj-g">{row.group}</div>
      <div className="lv2-cj-w jp">
        <span className="a"><span className="st">{row.stem}</span><span>{row.from}</span></span>
        <span className="b"><span className="st">{row.stem}</span><span className="en">{row.to}</span></span>
      </div>
      <p className="lv2-cj-r">{row.rule}</p>
      <small>{row.meaning}</small>
    </button>
  );
}

export const TE_ROWS: ConjugationRow[] = [
  { group: "Kelompok 1", stem: "飲", from: "む", to: "んで", rule: <>Akhiran <b>む</b> berubah jadi <b>んで</b>.</>, meaning: "飲んで: minum (lalu / dan)" },
  { group: "Kelompok 2", stem: "食べ", from: "る", to: "て", rule: <>Buang <b>る</b>, lalu tambahkan <b>て</b>.</>, meaning: "食べて: makan (lalu / dan)" },
  { group: "Kelompok 3", stem: "", from: "する", to: "して", rule: <><b>する</b> berubah menjadi <b>して</b>.</>, meaning: "して: melakukan" },
];

export const NAI_ROWS: ConjugationRow[] = [
  { group: "Kelompok 1", stem: "飲", from: "む", to: "まない", rule: <>Akhiran <b>む</b> pindah ke baris あ (<b>ま</b>), lalu tambahkan <b>ない</b>.</>, meaning: "飲まない: tidak minum" },
  { group: "Kelompok 2", stem: "食べ", from: "る", to: "ない", rule: <>Buang <b>る</b>, lalu tambahkan <b>ない</b>.</>, meaning: "食べない: tidak makan" },
  { group: "Kelompok 3", stem: "", from: "する", to: "しない", rule: <><b>する</b> berubah menjadi <b>しない</b>.</>, meaning: "しない: tidak melakukan" },
];

export const TA_ROWS: ConjugationRow[] = [
  { group: "Kelompok 1", stem: "飲", from: "む", to: "んだ", rule: <>Akhiran <b>む</b> berubah jadi <b>んだ</b>.</>, meaning: "飲んだ: sudah minum" },
  { group: "Kelompok 2", stem: "食べ", from: "る", to: "た", rule: <>Buang <b>る</b>, lalu tambahkan <b>た</b>.</>, meaning: "食べた: sudah makan" },
  { group: "Kelompok 3", stem: "", from: "する", to: "した", rule: <><b>する</b> berubah menjadi <b>した</b>.</>, meaning: "した: sudah melakukan" },
];

export const POTENTIAL_ROWS: ConjugationRow[] = [
  { group: "Kelompok 1", stem: "飲", from: "む", to: "める", rule: <>Akhiran <b>む</b> pindah ke baris え (<b>め</b>), lalu tambahkan <b>る</b>.</>, meaning: "飲める: bisa minum" },
  { group: "Kelompok 2", stem: "食べ", from: "る", to: "られる", rule: <>Buang <b>る</b>, lalu tambahkan <b>られる</b>.</>, meaning: "食べられる: bisa makan" },
  { group: "Kelompok 3", stem: "", from: "する", to: "できる", rule: <><b>する</b> berubah menjadi <b>できる</b>.</>, meaning: "できる: bisa melakukan" },
];

export const VOLITIONAL_ROWS: ConjugationRow[] = [
  { group: "Kelompok 1", stem: "飲", from: "む", to: "もう", rule: <>Akhiran <b>む</b> pindah ke baris お (<b>も</b>), lalu tambahkan <b>う</b>.</>, meaning: "飲もう: ayo minum" },
  { group: "Kelompok 2", stem: "食べ", from: "る", to: "よう", rule: <>Buang <b>る</b>, lalu tambahkan <b>よう</b>.</>, meaning: "食べよう: ayo makan" },
  { group: "Kelompok 3", stem: "", from: "する", to: "しよう", rule: <><b>する</b> berubah menjadi <b>しよう</b>.</>, meaning: "しよう: ayo lakukan" },
];

export const CAUSATIVE_ROWS: ConjugationRow[] = [
  { group: "Kelompok 1", stem: "飲", from: "む", to: "ませる", rule: <>Akhiran <b>む</b> jadi baris あ (<b>ま</b>), lalu tambahkan <b>せる</b>.</>, meaning: "飲ませる: menyuruh / mengizinkan minum" },
  { group: "Kelompok 2", stem: "食べ", from: "る", to: "させる", rule: <>Buang <b>る</b>, lalu tambahkan <b>させる</b>.</>, meaning: "食べさせる: menyuruh / mengizinkan makan" },
  { group: "Kelompok 3", stem: "勉強", from: "する", to: "させる", rule: <><b>する</b> berubah menjadi <b>させる</b>.</>, meaning: "勉強させる: menyuruh / mengizinkan belajar" },
];
