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

/** Diagram sudut pandang memberi/menerima (bab 41). Animasi murni CSS, berulang sendiri. */
export function GiveReceiveDiagram() {
  return (
    <div>
      <svg
        className="lv2-dg"
        viewBox="0 0 320 170"
        role="img"
        aria-label="Guru memberikan buku kepada saya. Dari sisi pemberi dipakai くださいます, dari sisi penerima いただきます."
      >
        <circle cx="48" cy="80" r="34" />
        <circle cx="272" cy="80" r="34" />
        <text x="48" y="87" textAnchor="middle" fontSize="20">先生</text>
        <text x="272" y="87" textAnchor="middle" fontSize="20">私</text>
        <line className="lv2-fl" x1="90" y1="80" x2="230" y2="80" />
        <rect className="lv2-bk" x="92" y="72" width="16" height="16" rx="2" />
        <text className="lv2-la" x="160" y="50" textAnchor="middle">くださいます · sisi guru</text>
        <text className="lv2-lb" x="160" y="122" textAnchor="middle">いただきます · sisi saya</text>
      </svg>
      <p className="lv2-cap">
        Barang yang sama, dua sudut pandang. Guru jadi pusat cerita: <span className="jp">先生が くださいます</span>.
        Saya jadi pusat cerita: <span className="jp">私は いただきます</span>.
      </p>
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

export const CAUSATIVE_ROWS: ConjugationRow[] = [
  { group: "Kelompok 1", stem: "飲", from: "む", to: "ませる", rule: <>Akhiran <b>む</b> jadi baris あ (<b>ま</b>), lalu tambahkan <b>せる</b>.</>, meaning: "飲ませる: menyuruh / mengizinkan minum" },
  { group: "Kelompok 2", stem: "食べ", from: "る", to: "させる", rule: <>Buang <b>る</b>, lalu tambahkan <b>させる</b>.</>, meaning: "食べさせる: menyuruh / mengizinkan makan" },
  { group: "Kelompok 3", stem: "勉強", from: "する", to: "させる", rule: <><b>する</b> berubah menjadi <b>させる</b>.</>, meaning: "勉強させる: menyuruh / mengizinkan belajar" },
];
