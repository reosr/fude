"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

// Batas terkecil sebelum isi dibolehkan turun baris lagi.
const DEFAULT_MIN_SCALE = 0.55;

// Lebar teks sebenarnya (gabungan semua node teks). Elemen blok selalu selebar kontainer,
// jadi lebar teks diukur langsung dari node teksnya.
function measureTextWidth(root: HTMLElement): number {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let left = Infinity;
  let right = -Infinity;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue;
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    if (!rect.width) continue;
    left = Math.min(left, rect.left);
    right = Math.max(right, rect.right);
  }
  return right > left ? right - left : 0;
}

/**
 * Pembungkus: isi (mis. <JapaneseReading />) dipaksa satu baris dan otomatis diperkecil
 * supaya muat di lebar kontainer. Kalau butuh lebih kecil dari `minScale`, ukuran berhenti
 * di batas itu dan isi boleh turun baris lagi.
 *
 * `watch` = nilai yang berubah saat isinya berganti (mis. teks kalimat), untuk mengukur ulang.
 * `lineSelector` = bila isi punya beberapa baris (mis. JapaneseReading: kalimat, kana, romaji),
 * hanya elemen ini yang dipaksa satu baris dan diukur. Skala tetap dipakai untuk seluruh isi,
 * dan baris lain (romaji panjang, terjemahan) turun baris seperti biasa.
 */
export default function FitLine({
  children,
  watch,
  lineSelector,
  minScale = DEFAULT_MIN_SCALE,
  className = "",
}: {
  children: ReactNode;
  watch?: string;
  lineSelector?: string;
  minScale?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    let lastWidth = -1;

    const fit = () => {
      const line = (lineSelector ? el.querySelector<HTMLElement>(lineSelector) : el) ?? el;
      el.style.zoom = "1";
      line.style.whiteSpace = "nowrap";

      const available = el.clientWidth;
      const natural = measureTextWidth(line);
      if (!available || !natural) {
        // Tersembunyi atau kosong: ukur lagi saat sudah tampil.
        el.style.zoom = "";
        line.style.whiteSpace = "";
        return;
      }

      const scale = Math.min(1, available / natural);
      if (scale >= minScale) {
        el.style.zoom = scale < 1 ? String(Math.floor(scale * 1000) / 1000) : "";
      } else {
        el.style.zoom = String(minScale);
        line.style.whiteSpace = "";
      }
    };

    fit();
    const observer = new ResizeObserver(() => {
      if (host.clientWidth === lastWidth) return;
      lastWidth = host.clientWidth;
      fit();
    });
    observer.observe(host);
    let cancelled = false;
    void document.fonts?.ready.then(() => {
      if (!cancelled) fit();
    });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [watch, lineSelector, minScale]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
