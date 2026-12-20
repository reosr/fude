"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";
import { renderIceAuraGL } from "./ice-aura-gl";

type Props = {
  /** Tiga warna es "r,g,b": utama, aksen, panas/highlight. */
  colors: [string, string, string];
  /** Kekuatan aura (0..2). */
  strength: number;
  /** Kecepatan animasi (1 = normal). */
  speed?: number;
  /** 0..1: variasi halus di dalam tingkat rarity yang sama. */
  grade?: number;
  /** 0..4 = polos, rare, epic, mythic, legendary. */
  rarity?: number;
  /** Indeks tier 0..13; memilih variasi bentuk di dalam rarity. */
  variant?: number;
  /** Palet berputar warna (prism aurora). */
  prism?: boolean;
  /** Versi ringkas untuk dock / pratinjau kecil. */
  compact?: boolean;
  /** Jumlah angsa es (0..12). Angsa di belakang foto digambar di sini; yang di depan di layer="front". */
  orbs?: number;
  /** "main" = aura penuh + orb belakang. "front" = kanvas tambahan di ATAS foto, hanya angsa yang sedang di depan. */
  layer?: "main" | "front";
};

const SPAN = AURA_SPAN;
const LIFT = AURA_LIFT;
const parse = (s: string) => s.split(",").map((n) => Number(n) / 255);

/** Cadangan tanpa WebGL2: pendar es statis di kanvas 2D, bertambah megah sesuai rarity. */
function paintFallback(ctx: CanvasRenderingContext2D, size: number, rgb: number[][], power: number, rarity = 0) {
  ctx.clearRect(0, 0, size, size);
  const cx = size * 0.5;
  const cy = size * (0.5 + LIFT / SPAN);
  const ringR = size / (SPAN * 2);
  const css = (c: number[], a: number) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a.toFixed(3)})`;
  const p1 = rgb[0], p2 = rgb[1], p3 = rgb[2];
  const glow = ctx.createRadialGradient(cx, cy, ringR * 0.8, cx, cy, ringR * 2.45);
  glow.addColorStop(0, `rgba(10,26,46,${Math.min(0.92, 0.68 + power * 0.1).toFixed(2)})`);
  glow.addColorStop(0.5, `rgba(8,20,40,${Math.min(0.8, 0.4 + power * 0.12).toFixed(2)})`);
  glow.addColorStop(1, "rgba(8,20,40,0)");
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

  ctx.shadowColor = css(p2, 0.85);
  ctx.strokeStyle = css(p2, 0.75);
  ctx.lineWidth = Math.max(1, size * 0.006);
  const r = Math.max(0, Math.min(4, rarity));
  if (r >= 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 1.28, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (r >= 2) {
    ctx.setLineDash([size * 0.03, size * 0.02]);
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 1.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.shadowColor = css(p3, 0.9);
  ctx.strokeStyle = css(p3, 0.85);
  ctx.lineWidth = Math.max(1, size * 0.004);
  if (r >= 2) {
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 1.85, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (r >= 3) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * ringR * 1.1, cy + Math.sin(a) * ringR * 1.1);
      ctx.lineTo(cx + Math.cos(a) * ringR * 1.9, cy + Math.sin(a) * ringR * 1.9);
      ctx.stroke();
    }
  }
  if (r >= 4) {
    ctx.shadowColor = css(p3, 0.95);
    ctx.strokeStyle = css(p3, 0.8);
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 2.15, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// Satu loop bersama, dibatasi sekitar 60 fps.
const runners = new Set<(seconds: number) => void>();
let raf = 0;
let last = 0;
function loop(now: number) {
  if (now - last >= 16) {
    last = now;
    runners.forEach((run) => run(now / 1000));
  }
  raf = runners.size ? requestAnimationFrame(loop) : 0;
}

export default function IceAura({ colors, strength, speed = 1, grade = 0.5, rarity = 1, variant = 1, prism = false, compact = false, orbs = 0, layer = "main" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const goal = useRef({ colors, strength, speed, grade, rarity, variant, prism, compact, orbs });
  const redraw = useRef<(() => void) | null>(null);
  useEffect(() => {
    goal.current = { colors, strength, speed, grade, rarity, variant, prism, compact, orbs };
    redraw.current?.();
  }, [colors, strength, speed, grade, rarity, variant, prism, compact, orbs]);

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
    // Root frame menerima --ice-surge supaya cincin dan elemen ".ice-react" ikut menyala.
    const isFront = layer === "front";
    const root = isFront ? null : canvas.closest<HTMLElement>("[data-rank-side]");
    let clock = 0;
    let prev: number | null = null;
    let visible = true;
    let lastSurge = 0;

    const draw = (seconds: number) => {
      const g0 = goal.current;
      const dt = prev === null ? 0 : Math.min(0.1, Math.max(0, seconds - prev));
      prev = seconds;
      clock = (clock + dt * g0.speed * 0.72) % 3600;

      const snap = reduced || !!canvas.closest(".rf-still");
      const k = snap ? 1 : 1 - Math.exp(-dt * 3);
      g0.colors.forEach((s, i) => {
        const to = parse(s);
        for (let j = 0; j < 3; j++) cur.rgb[i][j] += (to[j] - cur.rgb[i][j]) * k;
      });
      cur.power += (g0.strength - cur.power) * k;
      cur.grade += (g0.grade - cur.grade) * k;
      cur.rarity += (g0.rarity - cur.rarity) * k;

      // Denyut beku tiap 4,4 detik: dipakai shader (aberasi) dan CSS (--ice-surge).
      // Dihitung dari waktu absolut supaya lapis main dan front selalu berdenyut serempak.
      const ph = snap ? 1 : ((seconds * g0.speed * 0.72) % 4.4) / 4.4;
      const pulse = ph < 1 ? Math.pow(1 - ph, 3) : 0;
      // CSS surge diberi serangan halus supaya cincin tidak menyala mendadak.
      const atk = Math.min(1, ph / 0.12);
      const surge = pulse * atk * atk * (3 - 2 * atk);
      if (root && (surge > 0.004 || lastSurge > 0.004)) root.style.setProperty("--ice-surge", surge.toFixed(3));
      lastSurge = surge;

      const scale = getRenderScale();
      const size = Math.max(1, Math.round(canvas.clientWidth * (scale > 0 ? scale : 0.8)));
      if (canvas.width !== size) canvas.width = canvas.height = size;
      ctx.clearRect(0, 0, size, size);

      // Waktu orb absolut (melingkar tiap 120 dtk) supaya dua lapis kanvas sinkron.
      const orbT = snap ? 17 : seconds % 120;
      const orbCount = Math.max(0, Math.min(12, Math.floor(g0.orbs ?? 0)));
      if (isFront) {
        if (orbCount <= 0) return;
        const outF = renderIceAuraGL(size, {
          rgb: cur.rgb,
          t: clock,
          power: cur.power * (g0.compact ? 0.92 : 1),
          grade: cur.grade,
          rarity: cur.rarity,
          variant: g0.variant,
          prism: g0.prism,
          particles: 0,
          pulse,
          orbs: orbCount,
          orbT,
          phase: ph,
          mode: "front",
          detail: g0.compact ? 0.5 : 1,
        });
        if (outF) ctx.drawImage(outF, 0, 0, size, size, 0, 0, size, size);
        return;
      }

      // Jumlah partikel naik per tingkat rarity: rare 10 ... legendary 52 (bokeh, salju, pecahan es berputar, kilau bintang).
      const rarityStep = Math.max(0, Math.min(4, Math.round(cur.rarity)));
      const baseCount = [0, 10, 18, 30, 52][rarityStep];
      const count = Math.max(3, Math.round(baseCount * (g0.compact ? 0.45 : 1)));
      const cap = size < 110 ? 6 + rarityStep * 4 : 200;
      const particles = rarityStep === 0 ? 0 : Math.max(4, Math.min(count, cap));
      const out = renderIceAuraGL(size, {
        rgb: cur.rgb,
        t: clock,
        power: cur.power * (g0.compact ? 0.92 : 1),
        grade: cur.grade,
        rarity: cur.rarity,
        variant: g0.variant,
        prism: g0.prism,
        particles,
        pulse,
        orbs: orbCount,
        orbT,
        phase: ph,
        mode: "full",
        detail: g0.compact ? 0.5 : 1,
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
      root?.style.removeProperty("--ice-surge");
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