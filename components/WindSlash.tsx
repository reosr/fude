"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";

/**
 * Siklon angin untuk sisi Angin (legendary): beberapa cincin udara bercahaya mengorbit avatar
 * seperti giroskop badai, lengkap dengan kedalaman 3D. Bagian belakang cincin lewat di balik
 * foto (disembunyikan di dalam lingkaran avatar), bagian depannya melintas di depan foto.
 *
 * Kanvas ini lapisan di atas kotak avatar (zIndex 6), tanpa pembungkus yang membuat stacking
 * context. Semua dihitung per piksel di shader WebGL2:
 * - cincin: tiap cincin adalah elips miring (proyeksi lingkaran 3D) yang presesi pelan.
 *   Berupa tiga untai udara yang dianyam, dengan kepala komet putih panas dan ekor panjang
 *   yang memudar sampai berbaur dengan cincin dasar. Sisi depan lebih tebal dan terang;
 * - pecahan angin: bilah-bilah kecil runcing yang mengikuti di belakang kepala tiap cincin,
 *   melayang naik turun, dengan ekor pendek;
 * - hembusan (gust) tiap beberapa detik: semua cincin berputar kencang dan menyala, dua
 *   gelombang kejut mengembang keluar dari tepi avatar, dan garis angin spiral menyembur
 *   keluar dari avatar;
 * - aura: pendar tepi avatar yang mengalir mengitari lingkaran.
 * UPGRADE v2 (siklus hembusan jadi satu koreografi utuh):
 *   1) CHARGE  : sebelum hembusan, cincin menarik napas (mengecil + meredup) dan garis angin
 *                tersedot ke dalam menuju tepi avatar.
 *   2) SLASH   : saat dilepas, bilah angin melengkung menyapu foto (tier 13: dua sabetan
 *                bersilang), lengkap dengan kilatan ujung, kabut sisi belakang, dan garis angin sejajar.
 *   3) IMPACT  : tepi avatar berkilat, cincin mengembang melampaui ukuran normal, lalu gelombang kejut.
 *   Tambahan: percikan debu es terlepas dari ekor cincin; ekor cincin bergeser ke warna aksen.
 * Cahaya dijumlahkan lalu di-tone-map (1 - exp) supaya inti panas memutih mulus.
 *
 * Kanvas menutupi 260% bingkai supaya lintasan tidak terpotong. Mati untuk pengguna
 * "kurangi gerakan" dan saat elemen induk berkelas "rf-still" (kartu statis).
 * Props sama persis dengan WindSlash dan WindGale, jadi cukup ganti import-nya.
 */

/**
 * Tombol tuning tanpa menyentuh shader:
 * [exposure (terang keseluruhan), gain cincin, gain aura + gelombang + garis spiral, gain pecahan]
 */
const TUNE: [number, number, number, number] = [1.6, 1.0, 1.0, 1.0];

const SPAN = 2.6;
const NR = 4; // cincin
const PER_RING = 5; // pecahan angin per cincin
const NSH = NR * PER_RING;
const GUST_CYCLE = 4.2;

const VS = `#version 300 es
precision highp float;
out vec2 v;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  v = p * 2.0 - 1.0;
  gl_Position = vec4(v, 0.0, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
in vec2 v;
out vec4 fragColor;

uniform vec3 uC1, uC2, uC3;
uniform float uTime, uPx;
// (waktu aliran, kekuatan gust 0..1, charge 0..1, kilat benturan 0..1)
uniform vec4 uMisc;
// Sabetan: (progres 0..1 atau -1 bila mati, sudut, lengkung, intensitas)
uniform vec4 uSlash[2];
// (exposure, gain cincin, gain aura/gelombang/garis, gain pecahan)
uniform vec4 uTune;
// Cincin: Rg0 = (jari-jari, skala sumbu pendek, sudut sumbu panjang, sudut kepala)
//         Rg1 = (arah putar +-1, lebar, kecerahan, benih)
//         Rg2 = (tanda sisi depan, panjang ekor, rona, cadangan)
uniform vec4 uRg0[${NR}];
uniform vec4 uRg1[${NR}];
uniform vec4 uRg2[${NR}];
// Pecahan: Sh0 = (x, y, sudut gerak, ukuran), Sh1 = (alpha, rona, cadangan, cadangan)
uniform vec4 uSh0[${NSH}];
uniform vec4 uSh1[${NSH}];
// Gelombang kejut: (radius, alpha, tebal, cadangan)
uniform vec4 uPulse[2];

float g2(float x) { return exp(-x * x); }

float h21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vn(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = h21(i);
  float b = h21(i + vec2(1.0, 0.0));
  float c = h21(i + vec2(0.0, 1.0));
  float d = h21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Noise yang periodik di sumbu x (periode bulat), supaya tidak ada sambungan di sudut +-pi.
float vnp(vec2 p, float per) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, per);
  float x1 = mod(i.x + 1.0, per);
  float a = h21(vec2(x0, i.y));
  float b = h21(vec2(x1, i.y));
  float c = h21(vec2(x0, i.y + 1.0));
  float d = h21(vec2(x1, i.y + 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

/** Satu cincin udara: elips miring dengan kepala komet, ekor, dan tiga untai anyaman. */
void ring(vec2 p, float r, vec4 A, vec4 B, vec4 C, inout vec3 col) {
  float br = B.z;
  if (br <= 0.001) return;
  float R = A.x, c = A.y, al = A.z, thH = A.w;
  float sg = B.x, w0 = B.y, seed = B.w;
  float fs = C.x, Lt = C.y, hue = C.z;

  vec2 u = vec2(cos(al), sin(al));
  vec2 wv = vec2(-u.y, u.x);
  float X = dot(p, u) / R;
  float Y = dot(p, wv) / (R * c);
  float rho = max(sqrt(X * X + Y * Y), 1e-3);
  float ct = X / rho, st = Y / rho;
  // Jarak ke elips (pendekatan orde pertama lewat gradien rho).
  float gm = sqrt(ct * ct + (st * st) / (c * c)) / R;
  float d = (rho - 1.0) / gm;
  if (abs(d) > 0.5) return;

  float th = atan(Y, X);
  float fr = clamp(st * fs, -1.0, 1.0);         // > 0 = sisi depan
  float dep = 1.0 + 0.30 * fr;                  // sisi depan lebih tebal

  // Posisi relatif terhadap kepala, searah putaran.
  float dth = sg * (th - thH);
  dth = mod(dth + 3.14159265, 6.2831853) - 3.14159265;
  float bh = min(dth, 0.0);
  float ah = max(dth, 0.0);
  float trail = exp(bh / Lt) * exp(-ah / 0.07);
  float w = w0 * dep * (1.0 + 1.4 * g2(dth / 0.18));

  // Tiga untai udara yang dianyam, mengalir sepanjang cincin.
  float n1 = vnp(vec2(th * 7.639 - sg * uTime * 3.0 + seed * 7.0, 0.7 * d / w0 + seed), 48.0);
  float n2 = vnp(vec2(th * 10.186 - sg * uTime * 4.2 + seed * 3.0, 5.0 + seed), 64.0);
  float n3 = vnp(vec2(th * 12.732 - sg * uTime * 3.6 + seed * 5.0, 9.0 + seed), 80.0);
  float s0 = g2(d / w);
  float s1 = g2((d - 1.5 * w) / (w * 0.8)) * (0.35 + 0.65 * n2);
  float s2 = g2((d + 1.5 * w) / (w * 0.8)) * (0.35 + 0.65 * n3);
  float halo = g2(d / (w * 4.5));
  float prof = s0 * (0.75 + 0.5 * n1) + 0.5 * (s1 + s2) + 0.28 * halo;
  float I = prof * (0.16 + trail);

  // Kepala komet: titik panas + pendar memanjang.
  float head = g2(dth * R * 0.8 / 0.11) * g2(d / (w * 2.4)) * 2.2
             + g2(dth * R / 0.4) * g2(d / (w * 7.0)) * 0.5;

  // Percikan debu es yang terlepas dari ekor cincin.
  float tc = th / 6.2831853 * 72.0;
  float ci = floor(tc);
  float sk1 = h21(vec2(ci, seed + 2.0));
  float sk2 = h21(vec2(ci, seed + 9.0));
  float sk3 = h21(vec2(ci, seed + 5.0));
  float lt = fract(uTime * (0.45 + 0.7 * sk1) + sk2 * 7.0);
  float sxw = (fract(tc) - 0.5) * (6.2831853 * R / 72.0);
  float dpos = (sk1 - 0.5) * w0 * 8.0 + lt * (sk2 > 0.5 ? 1.0 : -1.0) * w0 * 5.0;
  float spw = max(uPx * 1.2, 0.010);
  float sp = g2(sxw / spw) * g2((d - dpos) / spw) * step(0.55, sk3);
  float spLife = sin(lt * 3.14159265);
  sp *= spLife * spLife * exp(bh / (Lt * 0.6));

  // Kedalaman: sisi belakang meredup dan tersembunyi di balik foto.
  float vis = mix(0.5 * smoothstep(0.98, 1.05, r), 1.0, smoothstep(-0.2, 0.2, fr));
  float tailK = 1.0 - exp(bh / (Lt * 0.8));
  vec3 tint = mix(mix(uC1, uC3, hue), uC2, 0.15 + 0.55 * tailK);
  col += (mix(tint, vec3(1.0), 0.5) * I + vec3(1.0) * head * 0.9 + tint * head * 0.6 + mix(uC2, vec3(1.0), 0.6) * sp * 2.2) * vis * br * uTune.y;
}

/** Sabetan angin: bilah melengkung menyapu foto, dengan kilatan ujung dan garis angin sejajar. */
void slashFx(vec2 p, vec4 S, inout vec3 col) {
  float pr = S.x;
  if (pr < 0.0 || pr > 1.0) return;
  float ca = cos(S.y), sa = sin(S.y);
  vec2 q = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y);
  const float L = 1.75;
  float s = q.x / L;
  float as = abs(s);
  if (as > 1.05) return;
  float body = max(1.0 - s * s, 0.0);
  float yc = S.z * 0.42 * body;
  float d = q.y - yc;
  float u = s * 0.5 + 0.5;
  float head = 1.25 * (1.0 - pow(1.0 - clamp(pr / 0.32, 0.0, 1.0), 3.0));
  float reveal = 1.0 - smoothstep(head - 0.18, head, u);
  float life = pow(1.0 - smoothstep(0.30, 1.0, pr), 1.4);
  float taper = 1.0 - smoothstep(0.82, 1.0, as);
  float sig = max(0.010 + 0.018 * pow(body, 0.8), uPx * 1.1);
  float core = g2(d / sig) * pow(body, 0.35);
  float wake = step(d, 0.0) * exp(d / (0.10 + 0.12 * body)) * 0.5;
  float lit = (core * 1.7 + wake + g2(d / (sig * 5.0)) * 0.35) * reveal * taper * life;
  float hg = g2((u - head) / 0.035) * g2(d / (sig * 3.0)) * 1.8 * (1.0 - smoothstep(0.30, 0.50, pr)) * taper;

  float lines = 0.0;
  float head2 = head + pr * 0.6;
  for (int k = 0; k < 5; k++) {
    float fk = float(k);
    float hk = h21(vec2(fk, S.y * 7.0 + 3.0));
    float yk = (hk - 0.5) * 1.1 + yc * 0.6;
    float lag = 0.05 + 0.10 * hk;
    float behind = head2 - u - lag;
    float along = exp(-max(behind, 0.0) / (0.10 + 0.18 * hk)) * step(0.0, behind);
    lines += g2((q.y - yk) / max(0.006 + 0.006 * hk, uPx)) * along * (0.4 + 0.6 * hk);
  }
  lines *= (1.0 - smoothstep(0.85, 1.05, as)) * life * (1.0 - smoothstep(1.35, 1.80, length(p)));

  float edgeMix = smoothstep(0.0, 0.5, abs(d) / (sig * 6.0));
  vec3 hotc = mix(mix(uC2, vec3(1.0), 0.6), uC1, edgeMix);
  col += (hotc * lit * 1.5 + vec3(1.0) * hg + mix(uC1, vec3(1.0), 0.5) * lines * 0.8) * S.w * uTune.z;
}

void main() {
  vec2 p = v * ${SPAN.toFixed(1)};
  float r = length(p);
  float ang = atan(p.y, p.x);
  float flow = uMisc.x;
  float gust = uMisc.y;
  vec3 col = vec3(0.0);

  // --- Garis angin spiral yang menyembur keluar dari avatar ---
  {
    float NB = 56.0;
    float a2 = ang - 0.55 * log(max(r, 0.3));
    float af = a2 / 6.2831853 * NB;
    float bid = floor(af);
    float lf = fract(af) - 0.5;
    float hA = h21(vec2(bid, 1.7));
    float hB = h21(vec2(bid, 4.3));
    float hC = h21(vec2(bid, 8.1));
    float rh = 1.15 + mod(flow * (0.8 + 1.4 * hA) + hC * 3.0, 2.2);
    float Ls = 0.25 + 0.55 * hB;
    float lw = max(0.010 + 0.012 * hA, uPx * 1.2);
    float perpD = (lf - (hB - 0.5) * 0.5) * (6.2831853 / NB) * r;
    float seg = exp(-max(rh - r, 0.0) / Ls) * (1.0 - smoothstep(rh - 0.04, rh, r))
              * smoothstep(1.08, 1.25, r) * (1.0 - smoothstep(2.0, 2.6, r));
    float lineI = g2(perpD / lw) * seg * step(0.3, hC);
    col += mix(uC1, vec3(1.0), 0.55) * lineI * (0.15 + 0.85 * gust) * 0.9 * uTune.z;
  }

  // --- CHARGE: garis angin tersedot ke tepi avatar sebelum hembusan ---
  float charge = uMisc.z;
  if (charge > 0.003) {
    const float NC = 44.0;
    float a3 = ang + 0.65 * log(max(r, 0.3));
    float cf = a3 / 6.2831853 * NC;
    float cid = floor(cf);
    float cl = fract(cf) - 0.5;
    float cA = h21(vec2(cid, 2.9));
    float cB = h21(vec2(cid, 6.1));
    float cC = h21(vec2(cid, 9.7));
    float crh = 1.10 + (1.0 - charge) * (0.9 + 0.7 * cA);
    float cLs = 0.20 + 0.45 * cB;
    float cw = max(0.009 + 0.010 * cA, uPx * 1.2);
    float cperp = (cl - (cB - 0.5) * 0.5) * (6.2831853 / NC) * r;
    float cseg = exp(-max(r - crh, 0.0) / cLs) * smoothstep(crh - 0.02, crh + 0.02, r)
               * smoothstep(1.06, 1.16, r) * (1.0 - smoothstep(2.1, 2.6, r));
    float cI = g2(cperp / cw) * cseg * step(0.25, cC);
    col += mix(uC2, vec3(1.0), 0.5) * cI * (0.3 + 0.9 * charge) * 1.1 * uTune.z;
    col += mix(uC1, vec3(1.0), 0.3) * g2((r - 1.07) / 0.03) * charge * charge * 0.7 * uTune.z;
  }

  // --- Aura tepi avatar: pendar yang mengalir mengitari lingkaran ---
  {
    float rimN = 0.6 + 0.8 * vn(vec2(ang * 9.0 - uTime * 2.0, r * 3.0));
    col += mix(uC1, vec3(1.0), 0.4) * g2((r - 1.07) / 0.035) * (0.22 + 0.6 * gust + 2.0 * uMisc.w) * rimN * uTune.z;
    col += uC1 * g2((r - 1.07) / 0.16) * (0.10 + 0.30 * gust) * uTune.z;
  }

  // --- Cincin orbit ---
  for (int i = 0; i < ${NR}; i++) {
    ring(p, r, uRg0[i], uRg1[i], uRg2[i], col);
  }

  // --- Pecahan angin yang membuntuti kepala cincin ---
  for (int i = 0; i < ${NSH}; i++) {
    vec4 a = uSh0[i];
    vec4 b = uSh1[i];
    if (b.x <= 0.001) continue;
    vec2 dd = p - a.xy;
    if (dot(dd, dd) > 0.25) continue;
    float cs = cos(a.z), sn = sin(a.z);
    vec2 q = vec2(cs * dd.x + sn * dd.y, -sn * dd.x + cs * dd.y);
    float L = a.w;
    float Wd = a.w * 0.28;
    float sh = abs(q.x) / L + abs(q.y) / Wd - 1.0;      // belah ketupat memanjang searah gerak
    float body = 1.0 - smoothstep(-0.05, 0.25, sh);
    float glow = g2(sh / 1.6) * 0.5;
    float tr = exp(-max(-q.x, 0.0) / (L * 2.2)) * g2(q.y / (Wd * 0.7)) * step(0.0, -q.x) * 0.6;
    vec3 sc = mix(uC1, uC3, b.y);
    col += (mix(sc, vec3(1.0), 0.75) * body * 1.4 + sc * (glow + tr)) * b.x * uTune.w;
  }

  // --- SLASH: bilah angin menyapu foto ---
  slashFx(p, uSlash[0], col);
  slashFx(p, uSlash[1], col);

  // --- Gelombang kejut dari tepi avatar ---
  for (int k = 0; k < 2; k++) {
    vec4 pz = uPulse[k];
    if (pz.y <= 0.002) continue;
    float wob = r + 0.015 * sin(ang * 5.0 + uTime * 3.0 + float(k) * 2.0);
    float ringP = g2((wob - pz.x) / pz.z);
    float tailP = exp(-max(pz.x - r, 0.0) / 0.35) * step(r, pz.x) * smoothstep(1.0, 1.2, r);
    col += mix(uC1, vec3(1.0), 0.5) * (ringP * 1.2 + tailP * 0.35) * pz.y * uTune.z;
  }

  float edgeFade = 1.0 - smoothstep(2.30, 2.58, max(abs(p.x), abs(p.y)));
  col *= edgeFade;

  // Tone mapping lembut + dither tipis supaya glow tidak berpita.
  col = 1.0 - exp(-col * uTune.x);
  float mx0 = max(col.r, max(col.g, col.b));
  col += (h21(gl_FragCoord.xy + uTime * 37.0) - 0.5) * 0.012 * smoothstep(0.0, 0.03, mx0);
  col = max(col, 0.0);

  float aOut = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  fragColor = vec4(min(col, vec3(aOut)), aOut);
}`;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const hash1 = (x: number) => {
  const v = Math.sin(x * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 2);
const parseRgb = (s: string) => s.split(",").map((n) => Math.max(0, Math.min(255, Number(n))) / 255);

type RingSpec = {
  R: number;
  /** Skala sumbu pendek elips (cos kemiringan). */
  c0: number;
  /** Sudut sumbu panjang dan laju presesinya. */
  a0: number;
  wa: number;
  th0: number;
  /** Laju putar kepala (rad per detik waktu aliran). */
  spin: number;
  sg: number;
  fs: number;
  w: number;
  bright: number;
  Lt: number;
  hue: number;
  seed: number;
};

const RINGS: RingSpec[] = [
  { R: 1.38, c0: 0.34, a0: 0.25, wa: 0.22, th0: 0.4, spin: 1.1, sg: 1, fs: 1, w: 0.034, bright: 1.0, Lt: 1.6, hue: 0.1, seed: 1.3 },
  { R: 1.72, c0: 0.46, a0: -0.9, wa: -0.17, th0: 2.6, spin: 0.85, sg: -1, fs: -1, w: 0.032, bright: 0.9, Lt: 1.9, hue: 0.45, seed: 4.7 },
  { R: 2.02, c0: 0.28, a0: 1.5, wa: 0.14, th0: 4.4, spin: 1.4, sg: 1, fs: 1, w: 0.036, bright: 0.8, Lt: 2.1, hue: 0.8, seed: 8.2 },
  { R: 1.55, c0: 0.62, a0: 2.4, wa: -0.26, th0: 5.5, spin: 0.7, sg: -1, fs: 1, w: 0.03, bright: 0.75, Lt: 1.4, hue: 0.3, seed: 11.9 },
];

/** Kekuatan hembusan 0..1, berulang tiap GUST_CYCLE detik. */
const gustAt = (tt: number) => {
  const g = tt % GUST_CYCLE;
  return smooth(0.2, 0.7, g) * (1 - smooth(1.4, 2.4, g));
};

type GlState = {
  gl: WebGL2RenderingContext;
  prog: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null>;
  vao: WebGLVertexArrayObject | null;
};

function createGL(canvas: HTMLCanvasElement): GlState | null {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const mk = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("[WindCyclone] shader gagal:", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = mk(gl.VERTEX_SHADER, VS);
  const fs = mk(gl.FRAGMENT_SHADER, FS);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("[WindCyclone] link gagal:", gl.getProgramInfoLog(prog));
    return null;
  }
  const loc = (name: string) => gl.getUniformLocation(prog, name);
  const u: Record<string, WebGLUniformLocation | null> = {
    uC1: loc("uC1"),
    uC2: loc("uC2"),
    uC3: loc("uC3"),
    uTime: loc("uTime"),
    uPx: loc("uPx"),
    uMisc: loc("uMisc"),
    uSlash: loc("uSlash[0]"),
    uTune: loc("uTune"),
    uRg0: loc("uRg0[0]"),
    uRg1: loc("uRg1[0]"),
    uRg2: loc("uRg2[0]"),
    uSh0: loc("uSh0[0]"),
    uSh1: loc("uSh1[0]"),
    uPulse: loc("uPulse[0]"),
  };
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  return { gl, prog, u, vao };
}

export default function WindCyclone({
  tierIndex,
  colors,
  compact = false,
}: {
  tierIndex: number;
  colors: [string, string, string];
  compact?: boolean;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (compact) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wrap = wrapRef.current;
    const canvas = cvRef.current;
    if (!wrap || !canvas) return;
    const state = createGL(canvas);
    if (!state) return;
    const { gl, prog, u } = state;

    const rgb = colors.map(parseRgb);
    const dense = tierIndex >= 13;
    const nRings = dense ? 4 : 3;
    const RG0 = new Float32Array(NR * 4);
    const RG1 = new Float32Array(NR * 4);
    const RG2 = new Float32Array(NR * 4);
    const SH0 = new Float32Array(NSH * 4);
    const SH1 = new Float32Array(NSH * 4);
    const PZ = new Float32Array(8);
    const SL = new Float32Array(8);
    let size = 0;
    let dpr = 1;
    let visible = true;
    let t = 0;
    // Waktu aliran diintegralkan (bukan t * kecepatan) supaya gust tidak membuat gerakan melompat.
    let flow = 0;
    let last = performance.now();
    let raf = 0;
    let cleared = false;

    const resize = () => {
      const box = Math.max(1, wrap.clientWidth || 1);
      dpr = Math.min(2, window.devicePixelRatio || 1) * getRenderScale();
      const px = Math.max(1, Math.round(box * SPAN * dpr));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = canvas.height = px;
      }
      size = px;
    };

    const draw = () => {
      if (!size) return;
      const gust = gustAt(t);
      const g = t % GUST_CYCLE;
      const cyc = Math.floor(t / GUST_CYCLE);

      // CHARGE: menarik napas sebelum hembusan, lepas cepat tepat setelah siklus berganti.
      const charge = Math.max(smooth(3.35, 4.18, g), 1 - smooth(0, 0.12, g));

      // SLASH: tier 13 = dua sabetan bersilang, tier lain satu.
      const defs = dense ? [0.14, 0.36] : [0.14];
      let flash = 0;
      for (let k = 0; k < 2; k++) {
        const o = k * 4;
        const pr = k < defs.length ? (g - defs[k]) / 0.66 : -1;
        if (pr < 0 || pr > 1) {
          SL[o] = -1;
          SL[o + 1] = 0;
          SL[o + 2] = 0;
          SL[o + 3] = 0;
          continue;
        }
        const base = -0.75 + 1.5 * hash1(cyc + 0.5);
        const bendMag = 0.7 + 0.5 * hash1(cyc + 3.3);
        const flip = cyc % 2 ? Math.PI : 0;
        SL[o] = pr;
        SL[o + 1] = (k === 0 ? base : -base + 0.25) + flip;
        SL[o + 2] = k === 0 ? bendMag : -bendMag;
        SL[o + 3] = dense ? 1 : 0.85;
        flash = Math.max(flash, Math.exp(-(((pr - 0.22) / 0.16) ** 2)));
      }

      for (let i = 0; i < NR; i++) {
        const rg = RINGS[i];
        const on = i < nRings;
        const k = i * 4;
        const al = rg.a0 + rg.wa * t;
        const c = rg.c0 + 0.07 * Math.sin(t * 0.6 + i * 1.7);
        const thH = rg.th0 + rg.sg * rg.spin * flow;
        const Rr = rg.R * (1 - 0.055 * charge + 0.035 * gust);
        RG0[k] = Rr;
        RG0[k + 1] = c;
        RG0[k + 2] = al;
        RG0[k + 3] = thH;
        RG1[k] = rg.sg;
        RG1[k + 1] = rg.w;
        RG1[k + 2] = on ? rg.bright * (1 + 0.6 * gust + 0.5 * flash - 0.3 * charge) : 0;
        RG1[k + 3] = rg.seed;
        RG2[k] = rg.fs;
        RG2[k + 1] = rg.Lt;
        RG2[k + 2] = rg.hue;
        RG2[k + 3] = 0;

        // Pecahan angin: membuntuti kepala cincin, melayang sedikit naik turun.
        const ca = Math.cos(al);
        const sa = Math.sin(al);
        for (let s = 0; s < PER_RING; s++) {
          const idx = (i * PER_RING + s) * 4;
          if (!on || (!dense && s >= 3)) {
            SH1[idx] = 0;
            continue;
          }
          const th = thH - rg.sg * (0.32 + 0.44 * s + 0.06 * Math.sin(t * 2 + s * 2 + i));
          const ro = 1 + 0.05 * Math.sin(t * 2.3 + s * 2.1 + i * 1.3);
          const sx = Rr * ro * Math.cos(th);
          const sy = Rr * ro * Math.sin(th) * c;
          const x = sx * ca - sy * sa;
          const y = sx * sa + sy * ca;
          const dsx = -Rr * Math.sin(th) * rg.sg;
          const dsy = Rr * c * Math.cos(th) * rg.sg;
          const tx = dsx * ca - dsy * sa;
          const ty = dsx * sa + dsy * ca;
          const fr = Math.sin(th) * rg.fs;
          const vis = smooth(-0.2, 0.2, fr);
          const backA = 0.5 * smooth(0.98, 1.05, Math.hypot(x, y));
          const alpha = (backA + (1 - backA) * vis) * (1 - s * 0.14) * (1 + 0.6 * gust);
          SH0[idx] = x;
          SH0[idx + 1] = y;
          SH0[idx + 2] = Math.atan2(ty, tx);
          SH0[idx + 3] = (0.1 + 0.025 * (s % 2)) * (0.85 + 0.3 * Math.max(0, fr));
          SH1[idx] = alpha;
          SH1[idx + 1] = (rg.hue + s * 0.13) % 1;
          SH1[idx + 2] = 0;
          SH1[idx + 3] = 0;
        }
      }

      // Dua gelombang kejut berurutan di tiap hembusan.
      const starts = [0.45, 0.85];
      for (let k = 0; k < 2; k++) {
        const pr = (g - starts[k]) / 1.1;
        const o = k * 4;
        if (pr < 0 || pr > 1) {
          PZ[o] = 0;
          PZ[o + 1] = 0;
          PZ[o + 2] = 0.04;
          PZ[o + 3] = 0;
        } else {
          PZ[o] = 1.1 + 1.45 * easeOut(pr);
          PZ[o + 1] = smooth(0, 0.06, pr) * Math.pow(1 - pr, 1.4);
          PZ[o + 2] = 0.03 + 0.05 * pr;
          PZ[o + 3] = 0;
        }
      }

      gl.viewport(0, 0, size, size);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindVertexArray(state.vao);
      gl.uniform3f(u.uC1, rgb[0][0], rgb[0][1], rgb[0][2]);
      gl.uniform3f(u.uC2, rgb[1][0], rgb[1][1], rgb[1][2]);
      gl.uniform3f(u.uC3, rgb[2][0], rgb[2][1], rgb[2][2]);
      gl.uniform1f(u.uTime, t);
      gl.uniform1f(u.uPx, (2 * SPAN) / size);
      gl.uniform4f(u.uMisc, flow, gust, charge, flash);
      gl.uniform4fv(u.uSlash, SL);
      gl.uniform4f(u.uTune, TUNE[0], TUNE[1], TUNE[2], TUNE[3]);
      gl.uniform4fv(u.uRg0, RG0);
      gl.uniform4fv(u.uRg1, RG1);
      gl.uniform4fv(u.uRg2, RG2);
      gl.uniform4fv(u.uSh0, SH0);
      gl.uniform4fv(u.uSh1, SH1);
      gl.uniform4fv(u.uPulse, PZ);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const still = !!wrap.closest(".rf-still");
      if (still || !visible) {
        if (!cleared) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          cleared = true;
        }
        return;
      }
      cleared = false;
      t += dt;
      flow += dt * (1 + 2.4 * gustAt(t));
      draw();
    };

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? true;
    });
    io.observe(wrap);
    resize();
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [tierIndex, colors, compact]);

  if (compact) return null;

  const offset = `${((-(SPAN - 1) / 2) * 100).toFixed(1)}%`;
  return (
    <span ref={wrapRef} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <canvas
        ref={cvRef}
        style={{
          position: "absolute",
          left: offset,
          top: offset,
          width: `${SPAN * 100}%`,
          height: `${SPAN * 100}%`,
          zIndex: 6,
          pointerEvents: "none",
        }}
      />
    </span>
  );
}