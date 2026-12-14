"use client";

import { useState, useRef, useLayoutEffect } from "react";

// Ukuran terakhir per teks. Kartu yang dirender ulang saat scroll/filter langsung
// memakai ukuran ini (lalu dikoreksi sebelum paint bila lebarnya beda),
// jadi tidak perlu render dua kali.
const fitSizeCache = new Map<string, number>();
const FIT_CACHE_LIMIT = 6000;

// Teks 1 baris yang otomatis mengecil biar muat di lebar kontainernya
export default function FitText({
  children,
  maxSize,
  minSize = 12,
  className = "",
}: {
  children: string;
  maxSize: number;
  minSize?: number;
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const cacheKey = `${maxSize}|${minSize}|${children}`;
  const [size, setSize] = useState(() => fitSizeCache.get(cacheKey) ?? maxSize);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;

    const fit = () => {
      const available = box.clientWidth;
      const currentWidth = text.offsetWidth;
      if (!available || !currentWidth) return;
      // lebar teks per 1px font-size -> hitung ukuran ideal
      const widthPerPx = currentWidth / size;
      const ideal = Math.floor(available / widthPerPx);
      const next = Math.max(minSize, Math.min(maxSize, ideal));
      if (fitSizeCache.size >= FIT_CACHE_LIMIT) fitSizeCache.clear();
      fitSizeCache.set(cacheKey, next);
      if (next !== size) setSize(next);
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    // font mincho bisa telat load -> ukur ulang setelah siap
    if (document.fonts?.ready) document.fonts.ready.then(fit);
    return () => ro.disconnect();
  }, [children, size, maxSize, minSize, cacheKey]);

  return (
    <div ref={boxRef} className="w-full text-center overflow-hidden">
      <span
        ref={textRef}
        className={`inline-block whitespace-nowrap ${className}`}
        style={{ fontSize: size, lineHeight: 1.2 }}
      >
        {children}
      </span>
    </div>
  );
}