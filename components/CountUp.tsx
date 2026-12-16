"use client";

import { useEffect, useRef, useState } from "react";

const DURATION_MS = 900;

/**
 * Angka yang naik/turun halus menuju target.
 * - `enabled` false = tahan di 0 (data belum siap).
 * - Saat target lebih kecil dari nilai sekarang (misal reset setelah naik level), hitungan mulai dari 0.
 * - Hormati prefers-reduced-motion: langsung pasang nilai target.
 */
export function useCountUp(target: number, enabled = true, duration = DURATION_MS) {
  const [display, setDisplay] = useState(0);
  const currentRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || currentRef.current === target) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    const from = target < currentRef.current ? 0 : currentRef.current;
    let frame = 0;
    let startedAt: number | null = null;

    const tick = (now: number) => {
      if (startedAt === null) startedAt = now;
      const t = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (target - from) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, enabled, duration]);

  return enabled ? display : 0;
}

/** Versi komponen: tampilkan angka bulat yang naik menuju `value`. */
export function CountUp({
  value,
  enabled = true,
  duration = DURATION_MS,
}: {
  value: number;
  enabled?: boolean;
  duration?: number;
}) {
  const display = useCountUp(value, enabled, duration);
  return <>{Math.round(display)}</>;
}
