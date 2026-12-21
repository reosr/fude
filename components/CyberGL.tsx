"use client";

import { useEffect, useRef } from "react";
import { createEngine } from "./cyber-engine";

let engine: ReturnType<typeof createEngine> = null;
const parse = (s: string) => s.split(",").map((n) => Number(n) / 255);

export default function CyberGL({ level, c1, c2, still }: { level: number; c1: string; c2: string; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const a = parse(c1), b = parse(c2);
    const frozen = still || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, visible = true, last = 0;
    const draw = (ms: number) => {
      engine ??= createEngine();
      const size = Math.min(480, Math.round(cv.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
      if (!engine || size < 1) return;
      if (cv.width !== size) cv.width = cv.height = size;
      const out = engine(size, (ms / 1000) % 640, level, a, b);
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(out, 0, 0);
    };
    const loop = (ms: number) => {
      if (visible && ms - last > 30) draw((last = ms));
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver((e) => {
      visible = e[e.length - 1].isIntersecting;
      if (visible) draw(performance.now());
    });
    io.observe(cv);
    draw(2300);
    if (!frozen) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [level, c1, c2, still]);

  return <canvas ref={ref} aria-hidden style={{ position: "absolute", left: "-40%", top: "-40%", width: "180%", height: "180%", maxWidth: "none", pointerEvents: "none" }} />;
}