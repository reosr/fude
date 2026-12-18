"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { readPointer } from "@/lib/pointer-field";
import { ORB_SPAN, renderOrbsGL } from "./spirit-orbs-gl";

/**
 * Orb roh / cahaya yang bergerak dinamis di sekeliling avatar.
 *
 * Versi kanvas: posisi orb dihitung dari rumus (bukan tumpukan animasi CSS), sehingga
 * - lintasan elips / angka delapan benar-benar mulus dan punya perspektif (orb membesar saat
 *   di depan foto, mengecil saat di belakang);
 * - jejak komet berupa pita yang menyatu dan memudar, bukan titik-titik terputus;
 * - ada percikan bara, debu yang tersedot ke orb hampa, dan denyut gelombang.
 *
 * kind "dark"  : campuran api roh (hitodama) yang berasap gelap dan orb kecil bercahaya
 *                (inti terang, halo lembut) yang meninggalkan ekor tipis.
 * kind "light" : mutiara dan bintang cahaya putih-emas dengan kilau.
 * kind "cute"  : hati pastel, bintang imut, dan gelembung yang melintasi foto.
 *
 * Taruh komponen ini DI ANTARA lapisan cincin dan kotak avatar (sebelum <div> avatar), seperti
 * versi lama. Orb di sisi belakang digambar di kanvas yang tertutup foto, orb di sisi depan
 * digambar di kanvas yang melintas di atas foto. Props tidak berubah.
 *
 * Mati otomatis untuk pengguna "kurangi gerakan"; berhenti saat tidak terlihat; membeku bila
 * ada elemen induk berkelas "rf-still".
 */

/**
 * true  = sebagian orb melintas di depan/belakang foto (efek 3D, lebih keren).
 * false = semua orb tetap di luar foto (foto tidak pernah tertutup).
 */
const ORBS_CROSS_PHOTO = true;

/** Aura gelap tipis berdenyut di belakang avatar (hanya kind "dark"). */
const DARK_AURA = true;

/** Ukuran kanvas relatif bingkai (lihat ORB_SPAN) supaya orbit yang keluar dari tepi foto tidak terpotong. */
const SPAN = ORB_SPAN;

const TAU = Math.PI * 2;
const TRAIL_STEP = 0.034;

type RGB = [number, number, number];
type Pt = { x: number; y: number; d: number };
type Ctx = CanvasRenderingContext2D;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mixRgb = (a: RGB, b: RGB, k: number): RGB => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const rgba = (c: RGB, a: number) =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${Math.max(0, Math.min(1, a)).toFixed(3)})`;

function parseRgb(value: string): RGB {
  const p = value.split(",").map((v) => Math.max(0, Math.min(255, parseFloat(v) || 0)));
  return [p[0] ?? 255, p[1] ?? 255, p[2] ?? 255];
}

function hueShift([r, g, b]: RGB, deg: number): RGB {
  const R = r / 255;
  const G = g / 255;
  const B = b / 255;
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const dl = max - min;
  let h = 0;
  let s = 0;
  if (dl > 0) {
    s = l > 0.5 ? dl / (2 - max - min) : dl / (max + min);
    if (max === R) h = (G - B) / dl + (G < B ? 6 : 0);
    else if (max === G) h = (B - R) / dl + 2;
    else h = (R - G) / dl + 4;
    h *= 60;
  }
  h = (((h + deg) % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rr = 0;
  let gg = 0;
  let bb = 0;
  if (h < 60) [rr, gg] = [c, x];
  else if (h < 120) [rr, gg] = [x, c];
  else if (h < 180) [gg, bb] = [c, x];
  else if (h < 240) [gg, bb] = [x, c];
  else if (h < 300) [rr, bb] = [x, c];
  else [rr, bb] = [c, x];
  return [(rr + m) * 255, (gg + m) * 255, (bb + m) * 255];
}

// Pengacak berbenih: hasil sama di server dan klien (tanpa hydration mismatch).
function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Hash bilangan bulat -> [0,1), dipakai untuk percikan tanpa menyimpan state.
function hash01(a: number, b = 0, c = 0) {
  let n = Math.imul(a | 0, 0x45d9f3b) ^ Math.imul((b | 0) + 0x9e3779b9, 0x2c1b3c6d) ^ Math.imul((c | 0) + 0x7f4a7c15, 0x297a2d39);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

type OrbSpec = {
  /** Pusat lintasan digeser ke samping (% lebar bingkai). */
  cx: number;
  /** Jari-jari lintasan mendatar dan tegak (% bingkai). */
  rx: number;
  ry: number;
  /** Setengah periode tiap sumbu (detik). Angka delapan: dy = dx / 2. */
  dx: number;
  dy: number;
  reverse: boolean;
  phase: number;
  radialSeconds: number;
  radialPhase: number;
  /** true = api roh / bintang cahaya, false = orb hampa / mutiara. */
  flame: boolean;
  /** Pakai warna aksen, bukan warna utama. */
  accent: boolean;
  /** Kemiringan bidang lintasan (radian). */
  tilt: number;
  pulseEvery: number;
  pulsePhase: number;
  seed: number;
};

// Napas lintasan: jari-jari menguncup dan melebar, sesekali menukik ke dalam.
const RADIAL_KEYS: [number, number][] = [
  [0, 1],
  [0.22, 1.12],
  [0.46, 0.97],
  [0.66, 1.06],
  [0.78, 0.8],
  [0.87, 1.14],
  [1, 1],
];

function radialScale(o: OrbSpec, t: number) {
  let u = ((t + o.radialPhase) / o.radialSeconds) % 1;
  if (u < 0) u += 1;
  for (let i = 0; i < RADIAL_KEYS.length - 1; i++) {
    const [u0, v0] = RADIAL_KEYS[i];
    const [u1, v1] = RADIAL_KEYS[i + 1];
    if (u <= u1) {
      const k = (u - u0) / (u1 - u0);
      return lerp(v0, v1, k * k * (3 - 2 * k));
    }
  }
  return 1;
}

/** Posisi orb (px, titik pusat bingkai = 0,0) dan kedalaman d: -1 (belakang) .. 1 (depan). */
function orbState(o: OrbSpec, t: number, w: number, h: number): Pt {
  const sgn = o.reverse ? -1 : 1;
  const lx = ((-sgn * o.rx * Math.cos((Math.PI / o.dx) * (t + o.phase))) / 100) * w;
  const lyPct = -o.ry * Math.cos((Math.PI / o.dy) * (t + o.phase + o.dy / 2));
  const ly = (lyPct / 100) * h;
  const a = o.tilt + 0.1 * Math.sin(t * 0.17 + o.phase);
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const rotX = lx * ca - ly * sa;
  const rotY = lx * sa + ly * ca;
  const d = Math.max(-1, Math.min(1, lyPct / o.ry));
  const s = radialScale(o, t);
  const persp = 1 + 0.12 * d;
  return { x: ((o.cx / 100) * w + s * rotX) * persp, y: s * rotY * persp, d };
}

export type OrbFrameParams = {
  kind: "dark" | "light" | "cute";
  orbs: OrbSpec[];
  /** Ukuran bingkai avatar (px). */
  w: number;
  h: number;
  color: RGB;
  accent: RGB;
  hot: RGB;
  compact: boolean;
  /** Jumlah pita energi yang melilit avatar (0 = tanpa). */
  ribbons: number;
};

function disc(c: Ctx, x: number, y: number, r: number, fill: string | CanvasGradient) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}

/**
 * Jejak komet: satu pita meruncing (bukan segmen bertumpuk) supaya tidak menumpuk cahaya jadi putih
 * dan tidak terlihat seperti manik-manik. Pita dipotong per lapisan (belakang/depan foto).
 */
function drawTrail(
  layerOf: (d: number) => Ctx,
  pts: Pt[],
  r: number,
  from: RGB,
  to: RGB,
  strength: number,
  widthMul: number,
  coreColor?: RGB,
) {
  const n = pts.length - 1;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let k = 0; k <= n; k++) {
    const a = pts[Math.max(0, k - 1)];
    const b = pts[Math.min(n, k + 1)];
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const len = Math.hypot(dx, dy) || 1;
    const u = k / n;
    const hw = Math.max(0.15, 0.5 * r * widthMul * Math.pow(1 - u, 0.9) * (1 + 0.35 * pts[k].d));
    left.push([pts[k].x - (dy / len) * hw, pts[k].y + (dx / len) * hw]);
    right.push([pts[k].x + (dy / len) * hw, pts[k].y - (dx / len) * hw]);
  }

  const head = pts[0];
  const tail = pts[n];
  let i = 0;
  while (i < n) {
    const c = layerOf((pts[i].d + pts[i + 1].d) / 2);
    let j = i + 1;
    while (j < n && layerOf((pts[j].d + pts[j + 1].d) / 2) === c) j++;

    c.globalCompositeOperation = "lighter";
    const g = c.createLinearGradient(head.x, head.y, tail.x, tail.y);
    g.addColorStop(0, rgba(from, strength));
    g.addColorStop(0.22, rgba(mixRgb(from, to, 0.75), strength * 0.8));
    g.addColorStop(0.55, rgba(to, strength * 0.4));
    g.addColorStop(1, rgba(to, 0));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(left[i][0], left[i][1]);
    for (let k = i + 1; k <= j; k++) c.lineTo(left[k][0], left[k][1]);
    for (let k = j; k >= i; k--) c.lineTo(right[k][0], right[k][1]);
    c.closePath();
    c.fill();

    if (coreColor) {
      // Inti jejak yang lebih panas dan lebih tipis.
      const g2 = c.createLinearGradient(head.x, head.y, tail.x, tail.y);
      g2.addColorStop(0, rgba(coreColor, strength * 0.7));
      g2.addColorStop(0.4, rgba(coreColor, strength * 0.12));
      g2.addColorStop(1, rgba(coreColor, 0));
      c.fillStyle = g2;
      c.beginPath();
      const mid = (a: [number, number], b: [number, number], k: number): [number, number] => [
        lerp(a[0], b[0], 0.5 - k * 0.5),
        lerp(a[1], b[1], 0.5 - k * 0.5),
      ];
      const shrink = 0.45;
      const lm = (k: number) => mid(left[k], right[k], 1 - shrink);
      const rm = (k: number) => mid(right[k], left[k], 1 - shrink);
      c.moveTo(lm(i)[0], lm(i)[1]);
      for (let k = i + 1; k <= j; k++) c.lineTo(lm(k)[0], lm(k)[1]);
      for (let k = j; k >= i; k--) c.lineTo(rm(k)[0], rm(k)[1]);
      c.closePath();
      c.fill();
    }
    i = j;
  }
}

function drawSmoke(layerOf: (d: number) => Ctx, pts: Pt[], r: number, strength: number) {
  const n = pts.length - 1;
  for (let k = 2; k <= n; k += 3) {
    const u = k / n;
    const p = pts[k];
    const c = layerOf(p.d);
    const rad = r * (1.8 + u * 2.6);
    const a = strength * (1 - u) * (1 - Math.max(0, p.d) * 0.85);
    const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
    g.addColorStop(0, `rgba(10,2,18,${a.toFixed(3)})`);
    g.addColorStop(1, "rgba(10,2,18,0)");
    c.globalCompositeOperation = "source-over";
    disc(c, p.x, p.y, rad, g);
  }
}

function drawSparks(
  layerOf: (d: number) => Ctx,
  o: OrbSpec,
  t: number,
  w: number,
  h: number,
  count: number,
  col: RGB,
  hot: RGB,
  rise: number,
  scale: number,
) {
  for (let j = 0; j < count; j++) {
    const period = 1.1 + hash01(o.seed, j, 1) * 1.4;
    const ph = hash01(o.seed, j, 2) * period;
    const cyc = Math.floor((t + ph) / period);
    const age = t + ph - cyc * period;
    const u = age / period;
    const s0 = orbState(o, t - age, w, h);
    const hs = hash01(o.seed, j, cyc + 7);
    const ang = hs * TAU;
    const sp = (6 + hash01(o.seed, j, cyc + 99) * 20) * scale;
    const x = s0.x + Math.cos(ang) * sp * age;
    const y = s0.y + Math.sin(ang) * sp * age - rise * scale * age * age;
    const c = layerOf(s0.d);
    c.globalCompositeOperation = "lighter";
    const alpha = Math.pow(1 - u, 1.6);
    const size = (1.1 + hs * 1.3) * scale * (1 - 0.6 * u) * (1 + 0.3 * s0.d);
    disc(c, x, y, size * 2.6, rgba(col, alpha * 0.2));
    disc(c, x, y, size, rgba(mixRgb(hot, col, u), alpha * 0.95));
  }
}

function drawFlameHead(c: Ctx, x: number, y: number, r: number, hot: RGB, col: RGB) {
  c.globalCompositeOperation = "lighter";
  let g = c.createRadialGradient(x, y, 0, x, y, r * 3.6);
  g.addColorStop(0, rgba(col, 0.55));
  g.addColorStop(0.35, rgba(col, 0.2));
  g.addColorStop(1, rgba(col, 0));
  disc(c, x, y, r * 3.6, g);
  g = c.createRadialGradient(x, y, 0, x, y, r * 1.2);
  g.addColorStop(0, rgba(hot, 1));
  g.addColorStop(0.45, rgba(hot, 0.95));
  g.addColorStop(0.78, rgba(col, 0.85));
  g.addColorStop(1, rgba(col, 0));
  disc(c, x, y, r * 1.2, g);
}

/**
 * Orb kecil: inti putih-panas, halo lembut sewarna aura, tanpa bola hitam atau cincin.
 * Gradasinya sama dengan orb kecil di versi CSS lama (inti terang, warna di tengah, memudar ke tepi).
 */
function drawSmallOrb(c: Ctx, x: number, y: number, r: number, hot: RGB, col: RGB) {
  c.globalCompositeOperation = "lighter";
  let g = c.createRadialGradient(x, y, 0, x, y, r * 2.6);
  g.addColorStop(0, rgba(col, 0.45));
  g.addColorStop(0.4, rgba(col, 0.14));
  g.addColorStop(1, rgba(col, 0));
  disc(c, x, y, r * 2.6, g);
  g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(hot, 1));
  g.addColorStop(0.3, rgba(hot, 0.95));
  g.addColorStop(0.72, rgba(col, 0.9));
  g.addColorStop(1, rgba(col, 0));
  disc(c, x, y, r, g);
}

function drawStarHead(c: Ctx, x: number, y: number, r: number, hot: RGB, col: RGB, t: number, phase: number) {
  drawFlameHead(c, x, y, r, hot, col);
  const len = r * (2.6 + 0.9 * Math.sin(t * 5 + phase));
  const a = t * 0.8 + phase;
  c.lineCap = "round";
  c.lineWidth = Math.max(0.6, r * 0.11);
  c.strokeStyle = rgba(hot, 0.75);
  for (let i = 0; i < 2; i++) {
    const ang = a + (i * Math.PI) / 2;
    c.beginPath();
    c.moveTo(x - Math.cos(ang) * len, y - Math.sin(ang) * len);
    c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    c.stroke();
  }
}

function drawCuteHeart(c: Ctx, x: number, y: number, r: number, hot: RGB, col: RGB, rot: number) {
  c.globalCompositeOperation = "lighter";
  const halo = c.createRadialGradient(x, y, 0, x, y, r * 3.2);
  halo.addColorStop(0, rgba(col, 0.42));
  halo.addColorStop(0.5, rgba(col, 0.14));
  halo.addColorStop(1, rgba(col, 0));
  disc(c, x, y, r * 3.2, halo);

  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  c.moveTo(0, r * 0.95);
  c.bezierCurveTo(-r * 1.35, r * 0.15, -r * 1.05, -r * 0.95, -r * 0.5, -r * 0.95);
  c.bezierCurveTo(-r * 0.18, -r * 0.95, 0, -r * 0.62, 0, -r * 0.42);
  c.bezierCurveTo(0, -r * 0.62, r * 0.18, -r * 0.95, r * 0.5, -r * 0.95);
  c.bezierCurveTo(r * 1.05, -r * 0.95, r * 1.35, r * 0.15, 0, r * 0.95);
  c.closePath();
  c.globalCompositeOperation = "source-over";
  const body = c.createLinearGradient(-r, -r, r, r);
  body.addColorStop(0, rgba(hot, 1));
  body.addColorStop(0.55, rgba(col, 1));
  body.addColorStop(1, rgba(col, 0.9));
  c.fillStyle = body;
  c.fill();
  c.lineWidth = Math.max(0.8, r * 0.16);
  c.strokeStyle = "rgba(255,255,255,0.92)";
  c.stroke();
  c.beginPath();
  c.ellipse(-r * 0.45, -r * 0.4, r * 0.26, r * 0.15, -0.6, 0, TAU);
  c.fillStyle = "rgba(255,255,255,0.8)";
  c.fill();
  c.restore();
}

function drawCuteStar(c: Ctx, x: number, y: number, r: number, hot: RGB, col: RGB, t: number, phase: number) {
  c.globalCompositeOperation = "lighter";
  const halo = c.createRadialGradient(x, y, 0, x, y, r * 3);
  halo.addColorStop(0, rgba(col, 0.42));
  halo.addColorStop(1, rgba(col, 0));
  disc(c, x, y, r * 3, halo);

  c.save();
  c.translate(x, y);
  c.rotate(t * 0.7 + phase);
  const len = r * (1.7 + 0.25 * Math.sin(t * 4 + phase));
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? len : len * 0.38;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  c.globalCompositeOperation = "source-over";
  c.fillStyle = rgba(mixRgb(hot, col, 0.35), 0.95);
  c.fill();
  c.lineWidth = Math.max(0.6, r * 0.14);
  c.strokeStyle = "rgba(255,255,255,0.9)";
  c.stroke();
  c.restore();
}

function drawCuteBubble(c: Ctx, x: number, y: number, r: number, hot: RGB, col: RGB) {
  c.globalCompositeOperation = "lighter";
  const glow = c.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6);
  glow.addColorStop(0, rgba(col, 0.3));
  glow.addColorStop(1, rgba(col, 0));
  disc(c, x, y, r * 2.6, glow);
  c.globalCompositeOperation = "source-over";
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.55, rgba(mixRgb(hot, col, 0.5), 0.75));
  g.addColorStop(1, rgba(col, 0.35));
  disc(c, x, y, r, g);
  c.lineWidth = Math.max(0.6, r * 0.14);
  c.strokeStyle = "rgba(255,255,255,0.85)";
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
  disc(c, x - r * 0.32, y - r * 0.36, Math.max(0.5, r * 0.2), "rgba(255,255,255,0.9)");
}

function drawPearl(c: Ctx, x: number, y: number, r: number, hot: RGB, col: RGB) {
  c.globalCompositeOperation = "lighter";
  const glow = c.createRadialGradient(x, y, r * 0.6, x, y, r * 2.8);
  glow.addColorStop(0, rgba(col, 0.38));
  glow.addColorStop(1, rgba(col, 0));
  disc(c, x, y, r * 2.8, glow);
  c.globalCompositeOperation = "source-over";
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
  g.addColorStop(0, rgba(hot, 1));
  g.addColorStop(0.6, rgba(col, 0.95));
  g.addColorStop(1, rgba(col, 0.4));
  disc(c, x, y, r, g);
  disc(c, x - r * 0.32, y - r * 0.36, Math.max(0.5, r * 0.2), "rgba(255,255,255,0.9)");
}

/**
 * Pita energi: ribbon cahaya panjang yang melilit avatar di bidang miring, lewat belakang lalu depan foto.
 * Lebar pita berputar (efek terpelintir), ekornya meruncing dan memudar, kepalanya berpendar.
 */
function drawRibbons(back: Ctx, front: Ctx, p: OrbFrameParams, t: number) {
  const { w, kind, ribbons } = p;
  const layerOf = (d: number): Ctx => (d <= 0 ? back : front);
  const scale = Math.max(0.3, Math.min(1.3, w / 164));
  const N = 70;
  const TILTS = [-0.38, 0.52, -0.95];

  for (let i = 0; i < ribbons; i++) {
    const dir = i % 2 ? -1 : 1;
    const Rx = w * (0.66 + 0.06 * i);
    const Ry = Rx * (0.2 + 0.08 * i);
    const tilt = TILTS[i % TILTS.length] + 0.12 * Math.sin(t * 0.35 + i * 2);
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    const speed = (0.8 + 0.2 * i) * dir;
    const span = 3.3 + 0.4 * i;
    const col = i % 2 ? p.accent : p.color;
    const hot = p.hot;
    const base = (kind === "cute" ? 8 : 10) * scale * (1 - 0.1 * i);

    const pts: Pt[] = [];
    const widths: number[] = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N;
      const th = t * speed + i * 2.1 - dir * u * span;
      const breathe = 1 + 0.06 * Math.sin(3 * th + t * 1.3 + i);
      const lx = Math.cos(th) * Rx * breathe;
      const ly = Math.sin(th) * Ry * breathe;
      const d = Math.sin(th);
      const persp = 1 + 0.14 * d;
      pts.push({ x: (lx * ca - ly * sa) * persp, y: (lx * sa + ly * ca) * persp, d });
      const twist = 0.3 + 0.7 * Math.abs(Math.cos(th * 2.2 + t * 1.7));
      widths.push(Math.max(0.2, base * Math.pow(1 - u, 0.75) * twist * (1 + 0.3 * d)));
    }

    const left: [number, number][] = [];
    const right: [number, number][] = [];
    for (let k = 0; k <= N; k++) {
      const a = pts[Math.max(0, k - 1)];
      const b = pts[Math.min(N, k + 1)];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const len = Math.hypot(dx, dy) || 1;
      left.push([pts[k].x - (dy / len) * widths[k], pts[k].y + (dx / len) * widths[k]]);
      right.push([pts[k].x + (dy / len) * widths[k], pts[k].y - (dx / len) * widths[k]]);
    }

    const head = pts[0];
    const tail = pts[N];
    const strength = 0.5 + 0.06 * i;
    let a = 0;
    while (a < N) {
      const c = layerOf((pts[a].d + pts[a + 1].d) / 2);
      let b = a + 1;
      while (b < N && layerOf((pts[b].d + pts[b + 1].d) / 2) === c) b++;
      const dim = c === back ? 0.8 : 0.55;
      c.globalCompositeOperation = "lighter";
      const g = c.createLinearGradient(head.x, head.y, tail.x, tail.y);
      g.addColorStop(0, rgba(hot, strength * dim));
      g.addColorStop(0.2, rgba(mixRgb(hot, col, 0.6), strength * 0.85 * dim));
      g.addColorStop(0.6, rgba(col, strength * 0.38 * dim));
      g.addColorStop(1, rgba(col, 0));
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(left[a][0], left[a][1]);
      for (let k = a + 1; k <= b; k++) c.lineTo(left[k][0], left[k][1]);
      for (let k = b; k >= a; k--) c.lineTo(right[k][0], right[k][1]);
      c.closePath();
      c.fill();

      // Garis inti tipis yang lebih terang.
      c.lineCap = "round";
      c.lineJoin = "round";
      c.lineWidth = Math.max(0.6, base * 0.2);
      const g2 = c.createLinearGradient(head.x, head.y, tail.x, tail.y);
      g2.addColorStop(0, rgba(hot, 0.9 * dim));
      g2.addColorStop(0.5, rgba(hot, 0.18 * dim));
      g2.addColorStop(1, rgba(hot, 0));
      c.strokeStyle = g2;
      c.beginPath();
      c.moveTo(pts[a].x, pts[a].y);
      for (let k = a + 1; k <= b; k++) c.lineTo(pts[k].x, pts[k].y);
      c.stroke();
      a = b;
    }

    // Kepala berpendar.
    const hc = layerOf(head.d);
    hc.globalCompositeOperation = "lighter";
    const hr = base * (1.5 + 0.4 * head.d);
    const g = hc.createRadialGradient(head.x, head.y, 0, head.x, head.y, hr * 3);
    g.addColorStop(0, rgba(hot, 0.85));
    g.addColorStop(0.3, rgba(col, 0.35));
    g.addColorStop(1, rgba(col, 0));
    disc(hc, head.x, head.y, hr * 3, g);
  }
}

/**
 * Menggambar satu frame ke dua kanvas (belakang dan depan foto). Titik (0,0) harus berada di
 * tengah bingkai avatar. Fungsi murni: bisa dipakai untuk pratinjau statis juga.
 */
export function renderSpiritOrbsFrame(back: Ctx, front: Ctx, p: OrbFrameParams, t: number) {
  const { kind, orbs, w, h, compact } = p;
  const layerOf = (d: number): Ctx => (ORBS_CROSS_PHOTO && d <= 0 ? back : front);

  if (kind === "dark" && DARK_AURA) {
    const beat = 0.8 + 0.2 * Math.sin(t * 1.3);
    const g = back.createRadialGradient(0, 0, w * 0.44, 0, 0, w * 0.95);
    g.addColorStop(0, "rgba(12,2,22,0)");
    g.addColorStop(0.3, `rgba(12,2,22,${(0.34 * beat).toFixed(3)})`);
    g.addColorStop(1, "rgba(12,2,22,0)");
    back.globalCompositeOperation = "source-over";
    disc(back, 0, 0, w * 0.95, g);
  }

  const N = compact ? 14 : 26;
  // Semua ukuran mengikuti lebar bingkai, jadi dock dan profil terlihat sama (hanya beda skala).
  const scale = Math.max(0.3, Math.min(1.3, w / 164));
  const headSize = (kind === "cute" ? 20 : 15) * scale;
  const sparkScale = scale * (kind === "cute" ? 1.25 : 1);

  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    const col = o.accent ? p.accent : p.color;
    const hot = p.hot;

    const pts: Pt[] = [];
    for (let k = 0; k <= N; k++) pts.push(orbState(o, t - k * TRAIL_STEP, w, h));

    const head = pts[0];
    const r = (headSize / 2) * (o.flame ? 1 : 1.15) * (1 + 0.38 * head.d);
    const flick = 1 + 0.12 * Math.sin(t * 17 + o.phase * 3) + 0.08 * Math.sin(t * 29 + o.phase);

    // Jejak bergoyang halus seperti asap / api.
    for (let k = 1; k <= N; k++) {
      const prev = pts[k - 1];
      const next = pts[Math.min(k + 1, N)];
      const dx = prev.x - next.x;
      const dy = prev.y - next.y;
      const len = Math.hypot(dx, dy) || 1;
      const wob = Math.sin(k * 0.55 + t * 8 + o.phase) * (k / N) * r * (o.flame ? 1.1 : 0.5);
      pts[k] = { x: pts[k].x - (dy / len) * wob, y: pts[k].y + (dx / len) * wob, d: pts[k].d };
    }

    const hc = layerOf(head.d);

    if (kind === "dark") {
      if (o.flame) {
        drawSmoke(layerOf, pts, r, 0.16);
        drawTrail(layerOf, pts, r, hot, col, 0.7, 1.5, hot);
        if (!compact) drawSparks(layerOf, o, t, w, h, 7, col, hot, 16, sparkScale);
        drawFlameHead(hc, head.x, head.y, r * flick, hot, col);
      } else {
        // Orb kecil bercahaya (dulunya bola hampa hitam bercincin).
        const small = Math.max(headSize * 0.16, headSize * 0.25 * (1 + 0.38 * head.d)) * flick;
        drawTrail(layerOf, pts, small, hot, col, 0.5, 1.1);
        if (!compact) drawSparks(layerOf, o, t, w, h, 2, col, hot, 6, sparkScale);
        drawSmallOrb(hc, head.x, head.y, small, hot, col);
      }
    } else if (kind === "cute") {
      const sway = Math.sin(t * 1.6 + o.phase) * 0.35;
      if (o.accent) {
        drawTrail(layerOf, pts, r * 0.7, hot, col, 0.35, 0.9);
        if (!compact) drawSparks(layerOf, o, t, w, h, 6, col, hot, -4, sparkScale);
        drawCuteBubble(hc, head.x, head.y, r * 0.66, hot, col);
      } else if (o.flame) {
        drawTrail(layerOf, pts, r * 0.9, col, col, 0.3, 1.0);
        if (!compact) drawSparks(layerOf, o, t, w, h, 8, col, hot, -5, sparkScale);
        drawCuteHeart(hc, head.x, head.y, r * 0.95, hot, col, sway);
      } else {
        drawTrail(layerOf, pts, r * 0.8, hot, col, 0.32, 0.95);
        if (!compact) drawSparks(layerOf, o, t, w, h, 7, col, hot, -4, sparkScale);
        drawCuteStar(hc, head.x, head.y, r * 0.9 * flick, hot, col, t, o.phase);
      }
      // Debu kilau kecil yang berkelip di sepanjang lintasan.
      if (!compact) {
        for (let k = 2; k < pts.length; k += 4) {
          const p = pts[k];
          const tw = 0.5 + 0.5 * Math.sin(t * 7 + o.phase * 2 + k * 1.4);
          if (tw < 0.22) continue;
          const dc = layerOf(p.d);
          const ox = Math.sin(k * 2.1 + o.phase) * 7 * scale;
          const oy = Math.cos(k * 1.7 + o.phase) * 7 * scale;
          const ds = (1.5 + (k % 3) * 0.75) * sparkScale * (0.7 + 0.45 * p.d) * tw;
          dc.globalCompositeOperation = "lighter";
          disc(dc, p.x + ox, p.y + oy, ds * 2.6, rgba(col, 0.26 * tw));
          disc(dc, p.x + ox, p.y + oy, ds, rgba(mixRgb(hot, col, 0.3), 0.95 * tw));
        }
      }
    } else if (o.flame) {
      drawTrail(layerOf, pts, r, hot, col, 0.6, 1.3, hot);
      if (!compact) drawSparks(layerOf, o, t, w, h, 4, col, hot, -4, sparkScale);
      drawStarHead(hc, head.x, head.y, r * flick, hot, col, t, o.phase);
    } else {
      drawTrail(layerOf, pts, r, col, col, 0.3, 1.0);
      if (!compact) drawSparks(layerOf, o, t, w, h, 3, col, hot, -3, sparkScale);
      drawPearl(hc, head.x, head.y, r, hot, col);
    }
  }
}

/** Membangun spesifikasi lintasan semua orb (deterministik: sama di server dan klien). */
export function buildOrbs(kind: "dark" | "light" | "cute", tierIndex: number, count: number): OrbSpec[] {
  const rand = seeded(tierIndex * 733 + (kind === "dark" ? 11 : kind === "cute" ? 47 : 29));
  // Rank makin tinggi, gerakan makin cepat.
  const speed = Math.max(0.55, 1 - tierIndex * 0.035);
  // Bila tidak boleh melintas di foto, semua lintasan dibuat melebihi tepi foto.
  const outside = (value: number) => (ORBS_CROSS_PHOTO ? value : Math.max(value, 54));

  return Array.from({ length: count }, (_, i) => {
    const shape = i % 4;
    const half = (2.2 + rand() * 2.2) * speed;
    const side = rand() > 0.5 ? 1 : -1;
    const base = [
      { cx: 0, rx: 60, ry: outside(22) }, // elips mendatar: melintas depan dan belakang foto
      { cx: 58 * side, rx: 16, ry: 52 }, // lingkar tegak yang menempel di sisi foto
      { cx: 0, rx: 58, ry: outside(24) }, // angka delapan
      { cx: 0, rx: 74, ry: outside(32) }, // elips lebar
    ][shape];
    const tilt = (rand() - 0.5) * 0.7 * (shape === 1 ? 0.4 : 1);

    return {
      ...base,
      rx: base.rx + rand() * 5,
      dx: half,
      dy: shape === 2 ? half / 2 : half,
      reverse: rand() > 0.5,
      phase: rand() * half * 2,
      radialSeconds: 7 + rand() * 6,
      radialPhase: rand() * 10,
      flame: i % 2 === 0,
      accent: i % 3 === 1,
      tilt,
      pulseEvery: 6 + rand() * 5,
      pulsePhase: rand() * 10,
      seed: 1 + Math.floor(rand() * 9000),
    };
  });
}

// ---- penjadwal bersama: satu requestAnimationFrame untuk semua orb di halaman ----
type Runner = { step: (dt: number) => void };
const runners = new Set<Runner>();
let rafId = 0;
let lastTs = 0;

function loop(now: number) {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;
  runners.forEach((r) => r.step(dt));
  rafId = runners.size ? requestAnimationFrame(loop) : 0;
}

function register(r: Runner) {
  runners.add(r);
  if (!rafId) {
    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }
  return () => {
    runners.delete(r);
  };
}

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedServer = () => false;

type SpiritOrbsProps = {
  kind: "dark" | "light" | "cute";
  /** Indeks tingkat rank; menentukan kecepatan dan benih acak. */
  tierIndex: number;
  /** Jumlah orb. */
  count: number;
  /** Warna "r,g,b". */
  color: string;
  accent: string;
  hot: string;
  compact: boolean;
  /** Warna berganti pelan (pelangi). */
  prism?: boolean;
  /** Jumlah pita energi yang melilit avatar (0 = tanpa). */
  ribbons?: number;
};

export default function SpiritOrbs({ kind, tierIndex, count, color, accent, hot, compact, prism = false, ribbons = 0 }: SpiritOrbsProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getReducedServer);

  const orbs = useMemo<OrbSpec[]>(() => buildOrbs(kind, tierIndex, count), [count, tierIndex, kind]);

  useEffect(() => {
    if (reduced) return;
    const wrap = wrapRef.current;
    const back = backRef.current;
    const front = frontRef.current;
    if (!wrap || !back || !front) return;
    const cb = back.getContext("2d");
    const cf = front.getContext("2d");
    if (!cb || !cf) return;

    const baseColor = parseRgb(color);
    const baseAccent = parseRgb(accent);
    const baseHot = parseRgb(hot);

    let w = 0;
    let h = 0;
    let dpr = 1;
    let visible = true;
    let t = 0;
    // Kursor (hanya perangkat dengan mouse): orb sedikit tertarik ke arahnya.
    const pt = { x: 0, y: 0 };
    let mx = 0;
    let my = 0;
    let mk = 0;

    const params = (): OrbFrameParams => {
      const shift = prism ? (t * 50) % 360 : 0;
      return {
        kind,
        orbs,
        w,
        h,
        compact,
        ribbons,
        color: prism ? hueShift(baseColor, shift) : baseColor,
        accent: prism ? hueShift(baseAccent, shift) : baseAccent,
        hot: prism ? hueShift(baseHot, shift) : baseHot,
      };
    };

    const draw = () => {
      if (!w || !h) return;
      for (const [cv, cx] of [
        [back, cb],
        [front, cf],
      ] as const) {
        cx.setTransform(1, 0, 0, 1, 0, 0);
        cx.clearRect(0, 0, cv.width, cv.height);
        cx.setTransform(dpr, 0, 0, dpr, cv.width / 2, cv.height / 2);
      }
      const frame = params();
      // WebGL dulu; canvas 2D hanya cadangan.
      const state =
        mk > 0.01
          ? (o: OrbSpec, tt: number, ww: number, hh: number): Pt => {
              const s0 = orbState(o, tt, ww, hh);
              const dx = mx - s0.x;
              const dy = my - s0.y;
              const pull = mk * 0.2 * Math.exp(-Math.pow(Math.hypot(dx, dy) / (ww * 1.3), 2));
              return { x: s0.x + dx * pull, y: s0.y + dy * pull, d: s0.d };
            }
          : orbState;
      if (!renderOrbsGL(cb, cf, frame, t, state)) renderSpiritOrbsFrame(cb, cf, frame, t);
      if (frame.ribbons > 0) drawRibbons(cb, cf, frame, t);
    };

    const resize = () => {
      w = wrap.clientWidth;
      h = wrap.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1) * getRenderScale();
      const pw = Math.max(1, Math.round(w * SPAN * dpr));
      const ph = Math.max(1, Math.round(h * SPAN * dpr));
      if (back.width !== pw || back.height !== ph) {
        back.width = pw;
        back.height = ph;
        front.width = pw;
        front.height = ph;
      }
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? true;
    });
    io.observe(wrap);
    resize();

    const unregister = register({
      step: (dt) => {
        if (!visible || !w) return;
        if (wrap.closest(".rf-still")) return;
        t += dt;
        const has = readPointer(wrap, pt);
        if (has) {
          const km = 1 - Math.exp(-dt * 5);
          mx += (pt.x - mx) * km;
          my += (pt.y - my) * km;
        }
        mk += ((has ? 1 : 0) - mk) * (1 - Math.exp(-dt * 2.5));
        draw();
      },
    });

    return () => {
      unregister();
      ro.disconnect();
      io.disconnect();
    };
  }, [reduced, kind, orbs, color, accent, hot, compact, prism, ribbons]);

  if (reduced) return null;

  const offset = `${(-(SPAN - 1) / 2) * 100}%`;
  const canvasStyle = (z: number) =>
    ({
      position: "absolute",
      left: offset,
      top: offset,
      width: `${SPAN * 100}%`,
      height: `${SPAN * 100}%`,
      zIndex: z,
      pointerEvents: "none",
    }) as const;

  // Pembungkus TIDAK boleh membuat stacking context, supaya kanvas belakang (z 0) dan depan (z 6)
  // tetap berada di dua sisi kotak avatar.
  return (
    <span ref={wrapRef} aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <canvas ref={backRef} style={canvasStyle(0)} />
      <canvas ref={frontRef} style={canvasStyle(6)} />
    </span>
  );
}