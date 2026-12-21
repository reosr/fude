"use client";

import { useEffect, useRef } from "react";
import { mountAura } from "@/components/tokyo-engine";

/** API lama (level, rgb, still), sekarang digambar oleh mesin NEO-TOKYO dalam satu kanvas di atas avatar. */

const SPAN = 2.3;
/** level 1..6 (common..legendary) -> tier mesin. */
const LEVEL_TIER = [1, 1, 2, 4, 6, 9, 12];

export default function CyberGL({ level, rgb, still }: { level: number; rgb: string; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const main = rgb.split(",").map((n) => Number(n) / 255);
    const colors = [main, [main[2], main[0], main[1]], main.map((n) => n * 0.3 + 0.7)];
    return mountAura(cv, "back", () => ({
      tier: LEVEL_TIER[Math.min(6, Math.max(1, Math.round(level)))],
      colors,
      power: 1,
      compact: false,
      speed: 1,
      thickness: 0,
      span: SPAN,
      lift: 0,
      hollow: true,
      still,
      scale: Math.min(2, window.devicePixelRatio || 1),
    }));
  }, [level, rgb, still]);

  const off = `${-(SPAN - 1) * 50}%`;
  return <canvas ref={ref} aria-hidden style={{ position: "absolute", left: off, top: off, width: `${SPAN * 100}%`, height: `${SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" }} />;
}