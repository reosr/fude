"use client";

import { useEffect, useRef } from "react";
import { getAuraFrameInterval, getAuraRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";
import { renderCyberAuraGL } from "./cyber-aura-gl";

type Props = {
  /** Tiga warna neon "r,g,b": utama, aksen, panas/highlight. */
  colors: [string, string, string];
  /** Kekuatan aura (0..2). */
  strength: number;
  /** Kecepatan animasi (1 = normal). */
  speed?: number;
  /** 0..1: variasi halus di dalam tingkat rarity yang sama. */
  grade?: number;
  /** 0..5 = common, uncommon, rare, epic, mythic, legendary. Makin tinggi makin megah. */
  rarity?: number;
  /** Palet berputar warna (rank prismatik). */
  prism?: boolean;
  /** Versi ringkas untuk dock / pratinjau kecil. */
  compact?: boolean;
};

const SPAN = AURA_SPAN;
const LIFT = AURA_LIFT;
const parse = (s: string) => s.split(",").map((n) => Number(n) / 255);

/** Cadangan tanpa WebGL2: pendar neon statis di kanvas 2D, bertambah megah sesuai rarity. */
function paintFallback(ctx: CanvasRenderingContext2D, size: number, rgb: number[][], power: number, rarity = 0) {
  ctx.clearRect(0, 0, size, size);
  const cx = size * 0.5;
  const cy = size * (0.5 + LIFT / SPAN);
  const ringR = size / (SPAN * 2);
  const css = (c: number[], a: number) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a.toFixed(3)})`;
  const p1 = rgb[0], p2 = rgb[1], p3 = rgb[2];
  const glow = ctx.createRadialGradient(cx, cy, ringR * 0.8, cx, cy, ringR * 2.45);
  glow.addColorStop(0, `rgba(5,8,28,${Math.min(0.92, 0.7 + power * 0.1).toFixed(2)})`);
  glow.addColorStop(0.5, `rgba(8,10,38,${Math.min(0.8, 0.42 + power * 0.12).toFixed(2)})`);
  glow.addColorStop(1, "rgba(8,10,38,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, ringR * 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.shadowColor = css(p1, 0.95);
  ctx.shadowBlur = size * 0.08;
  ctx.strokeStyle = css(p1, 0.95);
  ctx.lineWidth = Math.max(1, size * 0.011);
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.shadowColor = css(p2, 0.8);
  ctx.strokeStyle = css(p2, 0.72);
  ctx.lineWidth = Math.max(1, size * 0.006);
  ctx.setLineDash([size * 0.045, size * 0.03]);
  ctx.beginPath();
  ctx.arc(cx, cy, ringR * 1.3, -0.6, Math.PI * 1.25);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, ringR * 1.56, 0.4, Math.PI * 1.55);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.shadowColor = css(p3, 0.9);
  ctx.strokeStyle = css(p3, 0.85);
  ctx.lineWidth = Math.max(1, size * 0.004);
  ctx.beginPath();
  ctx.arc(cx, cy, ringR * 1.12, 0, Math.PI * 2);
  ctx.stroke();

  const r = Math.max(0, Math.min(5, rarity));
  if (r >= 1) {
    ctx.shadowColor = css(p2, 0.85);
    ctx.strokeStyle = css(p2, 0.62);
    ctx.lineWidth = Math.max(1, size * 0.005);
    ctx.setLineDash([size * 0.012, size * 0.02]);
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 1.58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (r >= 2) {
    ctx.shadowColor = css(p1, 0.9);
    ctx.strokeStyle = css(p1, 0.7);
    ctx.lineWidth = Math.max(1, size * 0.004);
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 1.86, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 1.86, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  if (r >= 3) {
    ctx.strokeStyle = css(p3, 0.5);
    ctx.lineWidth = Math.max(1, size * 0.003);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR * 1.42, a - 0.22, a + 0.22);
      ctx.stroke();
    }
  }
  if (r >= 4) {
    ctx.shadowColor = css(p2, 0.9);
    ctx.strokeStyle = css(p2, 0.55);
    ctx.lineWidth = Math.max(1, size * 0.004);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = -0.15 - i * 0.28;
        ctx.beginPath();
        ctx.moveTo(cx + side * ringR * 0.95, cy + ringR * 0.12);
        ctx.lineTo(cx + side * ringR * (1.7 + i * 0.08), cy + Math.sin(a) * ringR * 1.5 - ringR * 0.35 * i);
        ctx.stroke();
      }
    }
  }
  if (r >= 5) {
    ctx.shadowColor = css(p3, 0.95);
    ctx.strokeStyle = css(p3, 0.8);
    ctx.lineWidth = Math.max(1, size * 0.0035);
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 2.05, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// Satu loop bersama; FPS mengikuti anggaran perangkat, resolusi tetap tinggi.
const runners = new Set<(seconds: number) => void>();
let raf = 0;
let last = 0;
function loop(now: number) {
  if (now - last >= getAuraFrameInterval()) {
    last = now;
    runners.forEach((run) => run(now / 1000));
  }
  raf = runners.size ? requestAnimationFrame(loop) : 0;
}

export default function CyberAura({ colors, strength, speed = 1, grade = 0.5, rarity = 2, prism = false, compact = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  // Nilai tujuan; loop menggeser nilai tampil pelan-pelan supaya ganti rank tidak "klik".
  const goal = useRef({ colors, strength, speed, grade, rarity, prism, compact });
  const redraw = useRef<(() => void) | null>(null);
  useEffect(() => {
    goal.current = { colors, strength, speed, grade, rarity, prism, compact };
    // Pratinjau diam / gerak dikurangi tidak punya loop: segarkan sekali saat prop berubah.
    redraw.current?.();
  }, [colors, strength, speed, grade, rarity, prism, compact]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = {
      rgb: goal.current.colors.map(parse),
      power: 0,
      grade: goal.current.grade,
      rarity: goal.current.rarity,
    };
    let clock = 0;
    let prev: number | null = null;
    let visible = true;

    const draw = (seconds: number) => {
      const g0 = goal.current;
      const dt = prev === null ? 0 : Math.min(0.1, Math.max(0, seconds - prev));
      prev = seconds;
      clock = (clock + dt * g0.speed * 0.6) % 3600;

      // Bingkai diam atau gerak dikurangi: langsung ke nilai akhir tanpa animasi nyala.
      const snap = reduced || !!canvas.closest(".rf-still");
      const k = snap ? 1 : 1 - Math.exp(-dt * 3);
      g0.colors.forEach((s, i) => {
        const to = parse(s);
        for (let j = 0; j < 3; j++) cur.rgb[i][j] += (to[j] - cur.rgb[i][j]) * k;
      });
      cur.power += (g0.strength - cur.power) * k;
      cur.grade += (g0.grade - cur.grade) * k;
      cur.rarity += (g0.rarity - cur.rarity) * k;

      const size = Math.max(1, Math.round(canvas.clientWidth * getAuraRenderScale()));
      if (canvas.width !== size) canvas.width = canvas.height = size;
      ctx.clearRect(0, 0, size, size);

      // Jumlah partikel naik per tingkat rarity: common 10 ... legendary 76.
      const rarityStep = Math.max(0, Math.min(5, Math.round(cur.rarity)));
      const baseCount = [10, 18, 28, 40, 56, 76][rarityStep];
      const count = Math.max(6, Math.round(baseCount * (g0.compact ? 0.45 : 1)));
      const cap = size < 110 ? 12 + rarityStep * 5 : 400;
      const particles = Math.max(4, Math.min(count, cap));
      const out = renderCyberAuraGL(size, {
        rgb: cur.rgb,
        t: clock,
        power: cur.power * (g0.compact ? 0.92 : 1),
        grade: cur.grade,
        rarity: cur.rarity,
        prism: g0.prism,
        particles,
      });
      if (!out) {
        paintFallback(ctx, size, cur.rgb, cur.power, cur.rarity);
        return;
      }
      ctx.drawImage(out, 0, 0, size, size, 0, 0, size, size);
    };

    const run = (seconds: number) => {
      if (visible && !canvas.closest(".rf-still")) draw(seconds);
    };
    const io = new IntersectionObserver((e) => {
      visible = e[e.length - 1].isIntersecting;
      if (visible && reduced) draw(performance.now() / 1000);
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => draw(performance.now() / 1000));
    ro.observe(canvas);

    redraw.current = () => draw(performance.now() / 1000);
    // Gambar awal (juga memastikan pratinjau diam / reduced-motion punya isi).
    draw(performance.now() / 1000);

    if (!reduced) {
      runners.add(run);
      if (!raf) raf = requestAnimationFrame(loop);
    }
    return () => {
      redraw.current = null;
      runners.delete(run);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const offset = `${-(SPAN - 1) * 50}%`;
  const box = {
    position: "absolute",
    left: offset,
    top: `${-(SPAN - 1) * 50 - LIFT * 100}%`,
    width: `${SPAN * 100}%`,
    height: `${SPAN * 100}%`,
    maxWidth: "none",
    pointerEvents: "none",
  } as const;
  return <canvas ref={ref} aria-hidden style={box} />;
}
