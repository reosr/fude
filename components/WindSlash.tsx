"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";

/**
 * Sabetan angin untuk sisi Angin (legendary). Kanvas ini lapisan di atas kotak avatar
 * (zIndex 6), tanpa pembungkus yang membuat stacking context, sehingga semuanya benar-benar
 * melintas di depan foto. Semua dihitung per piksel di shader WebGL2.
 *
 * Desain (sengaja tajam dan tipis, supaya kontras dengan pusaran lembut di belakangnya):
 * - bilah: lembar udara berbentuk sabit panjang yang meruncing sampai setajam silet. Tepi depan
 *   hairline putih panas (fringe kromatik tipis), badan bening bergaris aliran yang makin
 *   terkikis ke belakang, kilau bersilang di dua ujung. Makin cepat bilahnya, makin tebal
 *   badan jejaknya, sedangkan kepalanya tetap tajam;
 * - jejak: serat udara tipis yang meliuk dan menghilang di belakang bilah;
 * - pamungkas: satu sayatan utama panjang sepanjang lintasan bilah + satu sayatan pendek
 *   menyusul, berbentuk lensa dengan tepi sobek bergerigi, celah gelap berpendar, tulang
 *   cahaya yang menjulur melewati ujung, kilat benturan, dua cincin kejut, dan pusaran
 *   spiral angin yang mengembang keluar dari titik potong, ditambah percikan.
 * - semua cahaya dijumlahkan lalu di-tone-map (1 - exp) supaya inti panas memutih mulus.
 *
 * Kanvas menutupi 260% bingkai supaya lintasan tidak terpotong. Mati untuk pengguna
 * "kurangi gerakan" dan saat elemen induk berkelas "rf-still" (kartu statis).
 */

/**
 * Tombol tuning tanpa menyentuh shader:
 * [exposure (terang keseluruhan), gain bilah, gain sayatan, gain pusaran spiral]
 */
const TUNE: [number, number, number, number] = [1.5, 1.0, 1.0, 1.0];

const SPAN = 2.6;
const MAX_BLADES = 6;
const MAX_SPARKS = 26;
const CYCLE = 2.8;
const CUT_DUR = 0.62;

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
// (exposure, gain bilah, gain sayatan, gain pusaran)
uniform vec4 uTune;
// Bilah: A = (posX, posY, putaran, skala), B = (alpha, tone, benih, kecepatan 0..1)
uniform vec4 uBlA[${MAX_BLADES}];
uniform vec4 uBlB[${MAX_BLADES}];
// Percikan: (x, y, radius, alpha)
uniform vec4 uSpk[${MAX_SPARKS}];
// Sayatan: (alpha garis, alpha celah gelap, lebar celah, setengah panjang)
uniform vec4 uCut;
// (alpha bintang, sudut sayatan utama, sudut sayatan kedua, progres sayatan kedua)
uniform vec4 uCut2;
// Cincin kejut: (radius, alpha, tebal, kilat benturan)
uniform vec4 uRing;
// Pusaran spiral: (alpha, radius pita, fase putar, lebar pita)
uniform vec4 uBurst;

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

// Kilau bersilang di ujung bilah.
float flareAt(vec2 d, float fw) {
  float h = exp(-abs(d.y) / fw) * exp(-abs(d.x) / 0.28);
  float vt = exp(-abs(d.x) / fw) * exp(-abs(d.y) / 0.20);
  float core = exp(-dot(d, d) / (fw * fw * 4.0));
  return h * 0.9 + vt * 0.6 + core * 1.4;
}

// Geometri bilah (koordinat lokal, +x = arah terbang): busur lingkaran jari-jari 1.6
// berpusat di (-1.25, 0), ujung-ujungnya di (0, +-1), perut bilah menonjol ke +x.
const vec2 BC = vec2(-1.25, 0.0);
const float BR = 1.6;
const float BPH = 0.675;

void blade(vec2 p, vec4 A, vec4 B, inout vec3 col) {
  float alpha = B.x, tone = B.y, seed = B.z, spd = clamp(B.w, 0.0, 1.0);
  if (alpha <= 0.001) return;
  vec2 rel = p - A.xy;
  float S = max(A.w, 0.05);
  float cs = cos(-A.z), sn = sin(-A.z);
  vec2 q = vec2(cs * rel.x - sn * rel.y, sn * rel.x + cs * rel.y) / S;
  if (dot(q, q) > 24.0) return;

  float wl = uPx / S;
  vec2 pc = q - BC;
  float rr = length(pc);
  float phi = atan(pc.y, pc.x);
  float s = phi / BPH;
  float u = BR - rr;                       // kedalaman dari tepi depan (u > 0 = di dalam bilah)
  float sp = 1.0 - smoothstep(0.80, 1.0, abs(s));
  float prof = pow(max(1.0 - s * s, 0.0), 1.15);
  float th = max(mix(0.10, 0.26, spd) * prof, 0.0005);   // tebal bilah, nol di ujung
  float ell = phi * BR;

  // Garis aliran sejajar busur.
  float n1 = vn(vec2(u * 22.0 + seed * 13.0, ell * 0.9 - uTime * 3.0));
  float n2 = vn(vec2(u * 46.0 + seed * 5.0, ell * 1.7 - uTime * 5.5));
  float streakMod = 0.5 + 0.9 * n1 * (0.55 + 0.45 * n2);

  // Badan bening: terang di tepi depan, terkikis jadi serat tipis ke arah belakang.
  float inside = smoothstep(-wl, wl, u) * (1.0 - smoothstep(th - wl, th + wl, u)) * sp;
  float vv = clamp(u / th, 0.0, 1.0);
  float keep = smoothstep(vv - 0.25, vv + 0.2, n1 + 0.15);
  float body = inside * pow(1.0 - vv, 2.0) * 0.8 * streakMod * keep;

  // Tepi depan hairline putih panas dengan fringe kromatik tipis.
  float rimW = max(0.010, wl * 1.3);
  float ca = rimW * 0.7;
  float u0 = u - 0.003;
  vec3 rim = vec3(g2((u0 + ca) / rimW), g2(u0 / rimW), g2((u0 - ca) / rimW)) * sp * (0.85 + 0.3 * n2);
  // Tepi belakang sangat tipis dan putus-putus.
  float backEdge = g2((u - th) / (rimW * 1.4)) * sp * (0.4 + 0.6 * n1);
  // Pendar di luar tepi depan.
  float glowOut = exp(-max(-u, 0.0) / 0.05) * (1.0 - smoothstep(0.0, 0.02, u)) * sp;

  // Kilau bersilang di dua ujung.
  float fw = max(0.010, wl * 1.2);
  float flare = flareAt(q - vec2(0.0, 1.0), fw) + flareAt(q - vec2(0.0, -1.0), fw);

  // Jejak: serat udara yang meliuk di belakang bilah, menghilang makin jauh.
  float arcX = BC.x + sqrt(max(BR * BR - q.y * q.y, 0.0));
  float wdx = arcX - q.x;
  float warpY = q.y + 0.07 * wdx * sin(wdx * 4.0 - uTime * 10.0 + seed * 2.0);
  float nW = vn(vec2(wdx * 1.1 - uTime * 9.0 + seed * 3.0, warpY * 11.0 + seed * 5.0));
  nW *= 0.6 + 0.4 * vn(vec2(wdx * 3.0 - uTime * 16.0, warpY * 27.0 + seed));
  float wisp = smoothstep(0.50, 0.82, nW);
  float wenv = exp(-max(wdx, 0.0) / (0.55 + 1.5 * spd)) * smoothstep(0.0, 0.05, wdx)
             * pow(max(1.0 - q.y * q.y, 0.0), 0.7);
  float wake = wisp * wenv;

  vec3 tint = mix(mix(uC2, uC3, clamp(tone, 0.0, 1.0)), uC1, 0.35);
  vec3 hot = mix(tint, vec3(1.0), 0.8);
  vec3 add = mix(tint, vec3(1.0), 0.25) * body;
  add += rim * 2.3 * mix(vec3(1.0), hot, 0.25);
  add += tint * backEdge * 0.35;
  add += uC1 * glowOut * 0.55;
  add += hot * flare * 0.8;
  add += mix(tint, vec3(1.0), 0.5) * wake * 0.5;
  col += add * alpha * uTune.y;
}

void main() {
  vec2 p = v * ${SPAN.toFixed(1)};
  vec3 col = vec3(0.0);

  // --- Bilah angin yang terbang ---
  for (int i = 0; i < ${MAX_BLADES}; i++) {
    blade(p, uBlA[i], uBlB[i], col);
  }

  float r = length(p);

  // --- Sayatan pamungkas: sobekan berbentuk lensa dengan tepi bergerigi ---
  float darkA = 0.0;
  if (uCut.x > 0.002 || uCut.y > 0.002) {
    for (int i = 0; i < 2; i++) {
      float a = i == 0 ? uCut2.y : uCut2.z;
      float prog = i == 0 ? 1.0 : uCut2.w;
      if (prog <= 0.01) continue;
      float fi = float(i);
      float L = max(uCut.w * (i == 0 ? 1.0 : 0.6) * prog, 0.05);
      float gfac = i == 0 ? 1.0 : 0.5;
      float ca = cos(a), sa = sin(a);
      vec2 q = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y);
      float t = min(abs(q.x) / L, 1.0);
      float tp = pow(max(1.0 - t * t, 0.0), 0.7);
      float side = q.y >= 0.0 ? 1.0 : -1.0;
      float jag = (vn(vec2(q.x * 10.0 + side * 7.3 + fi * 5.0, 2.0 + side)) - 0.5)
                + 0.5 * (vn(vec2(q.x * 31.0 + side * 3.1, 9.0 + fi)) - 0.5)
                + 0.25 * (vn(vec2(q.x * 83.0 + side, 4.0 + fi)) - 0.5);
      float gw = max(uCut.z * gfac, 0.004) * tp;
      float ad = abs(q.y) + jag * gw * 1.1;
      float slit = (1.0 - smoothstep(gw * 0.75, gw + uPx * 1.5, ad)) * step(0.0005, gw);
      // Tepi sobekan berkedip seperti bara.
      float flick = 0.65 + 0.7 * vn(vec2(q.x * 16.0 - uTime * 30.0, fi * 3.0 + side));
      float rim = g2((ad - gw) / (gw * 0.4 + 0.004)) * sqrt(tp) * flick;
      float halo = g2(max(ad - gw, 0.0) / (0.06 + gw * 1.8)) * tp;
      float voidG = g2(ad / (gw * 0.5 + 0.003)) * tp;
      // Tulang cahaya tipis yang menjulur melewati ujung sayatan.
      float spine = g2(q.y / 0.0045) * exp(-abs(q.x) / (L * 1.5))
                  * (1.0 - smoothstep(L * 0.95, L * 2.0, abs(q.x)));
      // Celah gelap hanya di dalam foto; cahayanya boleh menjulur keluar.
      darkA = max(darkA, slit * uCut.y * (1.0 - smoothstep(0.985, 1.035, r)));
      vec3 edge = mix(uC1, uC3, 0.4);
      col += (vec3(1.0) * (rim * 1.9 + spine * 1.2) + edge * (rim * 0.6 + halo * 0.45 + voidG * 0.5)) * uCut.x * uTune.z;
    }
  }

  // --- Bintang kilau + kilat benturan di titik potong ---
  if (uCut2.x > 0.002) {
    float th = 0.022 + uPx * 1.3;
    float c1 = cos(uCut2.y), s1 = sin(uCut2.y);
    vec2 q1 = vec2(c1 * p.x + s1 * p.y, -s1 * p.x + c1 * p.y);
    float c2 = cos(uCut2.z), s2 = sin(uCut2.z);
    vec2 q2 = vec2(c2 * p.x + s2 * p.y, -s2 * p.x + c2 * p.y);
    float ray1 = exp(-abs(q1.y) / th) * exp(-abs(q1.x) / 1.05);
    float ray2 = exp(-abs(q2.y) / th) * exp(-abs(q2.x) / 1.05);
    float bloomS = exp(-r * r * 26.0) * 0.9;
    float anam = exp(-abs(p.y) / (th * 0.7)) * exp(-abs(p.x) / 1.9);
    col += vec3(1.0) * (ray1 + ray2) * 1.2 * uCut2.x;
    col += mix(uC1, uC3, 0.5) * (ray1 + ray2) * 0.35 * uCut2.x;
    col += mix(uC1, vec3(1.0), 0.6) * bloomS * uCut2.x;
    col += mix(uC1, vec3(1.0), 0.35) * anam * 0.9 * uCut2.x;
  }
  if (uRing.w > 0.002) {
    col += mix(uC1, vec3(1.0), 0.6) * exp(-r * r * 4.0) * uRing.w * 0.45;
  }

  // --- Dua cincin kejut tipis ---
  if (uRing.y > 0.002) {
    float ang0 = atan(p.y, p.x);
    for (int k = 0; k < 2; k++) {
      float rad = uRing.x * (k == 0 ? 1.0 : 0.68);
      float amp = k == 0 ? 1.0 : 0.4;
      float wobR = r + sin(ang0 * 3.0 + uTime * 4.0 + float(k) * 2.0) * 0.012 * rad;
      float ring = g2((wobR - rad) / max(uRing.z * (k == 0 ? 1.0 : 0.6), 0.008));
      float halo = g2((wobR - rad) / max(uRing.z * 4.0, 0.02)) * 0.4;
      col += (vec3(1.0) * ring * 1.1 + mix(uC1, uC3, 0.5) * (ring * 0.5 + halo)) * uRing.y * amp;
    }
  }

  // --- Pusaran spiral angin yang mengembang dari titik potong ---
  if (uBurst.x > 0.002) {
    float thB = atan(p.y, p.x);
    float arms = 5.0;
    float psi = thB * arms / 6.2831853 + log(r + 0.08) * 2.6 - uBurst.z;
    float id = mod(floor(psi), arms);
    float f = fract(psi) - 0.5;
    float aw = 0.05 + 0.04 * h21(vec2(id, 3.1));
    float arm = g2(f / aw);
    float along = 0.35 + 0.65 * vn(vec2(r * 5.0 - uBurst.z * 0.8 + id * 7.0, id * 1.3));
    float env = g2((r - uBurst.y) / uBurst.w) * smoothstep(0.12, 0.45, r);
    col += mix(uC1, vec3(1.0), 0.55) * arm * along * env * uBurst.x * uTune.w;
  }

  // --- Percikan api memanjang ---
  for (int i = 0; i < ${MAX_SPARKS}; i++) {
    vec4 s = uSpk[i];
    if (s.w <= 0.001) continue;
    vec2 dp = p - s.xy;
    vec2 dir = normalize(s.xy + vec2(1e-4, 1e-4));
    float al = dot(dp, dir);
    float pe = dot(dp, vec2(-dir.y, dir.x));
    float rr = max(s.z, 0.001);
    float L2 = rr * (al > 0.0 ? 1.4 : 3.8);
    float sp = exp(-(pe * pe) / (rr * rr) - (al / L2) * (al / L2));
    float coreS = exp(-dot(dp, dp) / (rr * rr * 0.35));
    float h = fract(float(i) * 0.6180339 + 0.17);
    float fl = 0.72 + 0.28 * sin(h * 40.0 + uTime * 55.0);
    vec3 sc = mix(uC1, uC3, h);
    col += (mix(sc, vec3(1.0), 0.75) * coreS * 1.9 + sc * sp * 1.0) * s.w * fl;
  }

  float edgeFade = 1.0 - smoothstep(2.30, 2.58, max(abs(p.x), abs(p.y)));
  col *= edgeFade;

  // Tone mapping lembut: inti panas memutih mulus, tidak terpotong rata.
  col = 1.0 - exp(-col * uTune.x);
  float mx0 = max(col.r, max(col.g, col.b));
  col += (h21(gl_FragCoord.xy + uTime * 37.0) - 0.5) * 0.012 * smoothstep(0.0, 0.03, mx0);
  col = max(col, 0.0);

  // Komposit: celah gelap digambar di atas foto, lalu semua cahaya ditambahkan.
  float aOut = clamp(max(darkA, max(col.r, max(col.g, col.b))), 0.0, 1.0);
  vec3 rgb = clamp(vec3(0.015, 0.03, 0.06) * darkA + col, 0.0, 1.0);
  fragColor = vec4(min(rgb, vec3(aOut)), aOut);
}`;

type Fly = {
  start: number;
  dur: number;
  /** Arah terbang (radian). */
  angle: number;
  /** Geser lintasan ke samping sumbu tengah. */
  offset: number;
  /** Skala bilah (1 = ujung bilah sejauh jari-jari foto). */
  scale: number;
  tone: number;
  seed: number;
  /** Putaran tambahan selama terbang (radian). */
  drift: number;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 2);
const parseRgb = (s: string) => s.split(",").map((n) => Math.max(0, Math.min(255, Number(n))) / 255);

function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bilah yang terbang per siklus. Yang terakhir = tebasan pamungkas. */
function fliesFor(tierIndex: number): Fly[] {
  if (tierIndex < 13) {
    return [
      { start: 0.0, dur: 0.42, angle: -0.62, offset: 0.16, scale: 0.9, tone: 0.15, seed: 1.3, drift: 0.35 },
      { start: 0.17, dur: 0.4, angle: -2.42, offset: -0.12, scale: 0.85, tone: 0.85, seed: 4.7, drift: -0.32 },
      { start: 0.48, dur: 0.52, angle: -2.38, offset: 0.0, scale: 1.35, tone: 0.5, seed: 8.6, drift: 0.18 },
    ];
  }
  return [
    { start: 0.0, dur: 0.4, angle: -0.62, offset: 0.2, scale: 0.92, tone: 0.12, seed: 1.3, drift: 0.35 },
    { start: 0.15, dur: 0.38, angle: -2.42, offset: -0.15, scale: 0.88, tone: 0.88, seed: 4.2, drift: -0.32 },
    { start: 0.36, dur: 0.38, angle: 2.32, offset: 0.2, scale: 0.88, tone: 0.35, seed: 6.4, drift: 0.3 },
    { start: 0.5, dur: 0.36, angle: 0.46, offset: -0.18, scale: 0.85, tone: 0.7, seed: 9.1, drift: -0.28 },
    { start: 0.7, dur: 0.52, angle: -2.38, offset: 0.0, scale: 1.35, tone: 0.5, seed: 12.6, drift: 0.18 },
  ];
}

type SparkSpec = {
  ox: number;
  oy: number;
  dir: number;
  speed: number;
  r0: number;
  life: number;
  a: number;
  swirl: number;
  delay: number;
};

/** Percikan yang menyembur di sepanjang dua garis sayatan. */
function sparksFor(tierIndex: number, ang1: number, ang2: number): SparkSpec[] {
  const rand = seeded(7919 * (tierIndex + 3) + 17);
  const list: SparkSpec[] = [];
  for (let i = 0; i < MAX_SPARKS; i++) {
    // Sayatan utama (indeks genap) mendapat lebih banyak percikan.
    const line = i % 3 === 2 ? ang2 : ang1;
    const side = rand() < 0.5 ? 1 : -1;
    const spread = rand();
    const perp = rand() < 0.3;
    const dir = line + side * (perp ? 1.1 + spread * 0.7 : spread * 0.5);
    const along = (rand() * 2 - 1) * 0.7;
    const jit = (rand() * 2 - 1) * 0.06;
    const lx = Math.cos(line), ly = Math.sin(line);
    list.push({
      ox: lx * along - ly * jit,
      oy: ly * along + lx * jit,
      dir,
      speed: 1.4 + rand() * 3.2,
      r0: 0.014 + rand() * 0.034,
      life: 0.35 + rand() * 0.5,
      a: 0.7 + rand() * 0.4,
      swirl: (rand() * 2 - 1) * 0.5,
      delay: 0.04 + rand() * 0.08,
    });
  }
  return list;
}

type GlState = {
  gl: WebGL2RenderingContext;
  prog: WebGLProgram;
  a: WebGLUniformLocation | null;
  b: WebGLUniformLocation | null;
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
      console.warn("[WindSlash] shader gagal:", gl.getShaderInfoLog(sh));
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
    console.warn("[WindSlash] link gagal:", gl.getProgramInfoLog(prog));
    return null;
  }
  const loc = (name: string) => gl.getUniformLocation(prog, name);
  const u: Record<string, WebGLUniformLocation | null> = {
    uC1: loc("uC1"),
    uC2: loc("uC2"),
    uC3: loc("uC3"),
    uTime: loc("uTime"),
    uPx: loc("uPx"),
    uTune: loc("uTune"),
    uSpk: loc("uSpk[0]"),
    uCut: loc("uCut"),
    uCut2: loc("uCut2"),
    uRing: loc("uRing"),
    uBurst: loc("uBurst"),
  };
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  return { gl, prog, a: loc(`uBlA[0]`), b: loc(`uBlB[0]`), u, vao };
}

export default function WindSlash({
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
    const flies = fliesFor(tierIndex);
    const fin = flies[flies.length - 1];
    const hitAge = fin.start + fin.dur * 0.29;
    // Sayatan utama sepanjang lintasan bilah pamungkas; sayatan kedua searah bentang bilah.
    const aMain = fin.angle;
    const aSub = fin.angle + Math.PI / 2;
    const sparks = sparksFor(tierIndex, aMain, aSub);
    const A = new Float32Array(MAX_BLADES * 4);
    const B = new Float32Array(MAX_BLADES * 4);
    const S = new Float32Array(MAX_SPARKS * 4);
    let size = 0;
    let dpr = 1;
    let visible = true;
    let t = 0;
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
      A.fill(0);
      B.fill(0);
      S.fill(0);
      const phase = t % CYCLE;

      let slot = 0;
      const emit = (
        x: number,
        y: number,
        spin: number,
        scale: number,
        alpha: number,
        tone: number,
        seed: number,
        spd: number,
      ) => {
        if (slot >= MAX_BLADES || alpha <= 0.002) return;
        const i = slot * 4;
        A[i] = x;
        A[i + 1] = y;
        A[i + 2] = spin;
        A[i + 3] = scale;
        B[i] = alpha;
        B[i + 1] = tone;
        B[i + 2] = seed;
        B[i + 3] = spd;
        slot++;
      };

      // Bilah terbang. Kecepatan sesaat (0..1) menebalkan badan jejak di shader,
      // sementara tepi depannya tetap setajam silet.
      for (const f of flies) {
        const age = phase - f.start;
        const total = f.dur * 1.35;
        if (age < 0 || age > total) continue;
        const env = smooth(0, 0.035, age) * (1 - smooth(f.dur * 0.78, total, age));
        if (env <= 0.002) continue;
        const nx = Math.cos(f.angle);
        const ny = Math.sin(f.angle);
        const px0 = -ny;
        const py0 = nx;
        const uu = clamp01(age / f.dur);
        // Melesat cepat lalu melambat di ujung.
        const ease = 1 - Math.pow(1 - uu, 2.05);
        const d = -2.4 + ease * 4.8;
        const speed = (4.8 * 2.05 * Math.pow(1 - uu, 1.05)) / f.dur;
        const spd = clamp01(speed / 22);
        // Sedikit menyala saat melintas tepat di depan foto.
        const pulse = 1 + 0.25 * Math.exp((-d * d) / 0.6);
        const spin = f.angle + f.drift * (uu - 0.5);
        emit(nx * d + px0 * f.offset, ny * d + py0 * f.offset, spin, f.scale, env * pulse, f.tone, f.seed, spd);
      }

      // Sayatan pamungkas + cincin + pusaran spiral + percikan.
      const imp = phase - hitAge;
      let cut = [0, 0, 0, 0];
      let cut2 = [0, aMain, aSub, 0];
      let ring = [0, 0, 0, 0];
      let burst = [0, 0, 0, 0.4];
      if (imp >= 0 && imp <= CUT_DUR) {
        const grow = smooth(0, 0.09, imp);
        const gapW = 0.01 + 0.05 * grow;
        const len = 0.3 + 1.7 * easeOut(imp / 0.07);
        // Sayatan kedua menyusul sesaat setelah yang utama.
        const p2 = easeOut((imp - 0.045) / 0.07);
        const lineA = smooth(0, 0.02, imp) * (1 - smooth(CUT_DUR * 0.45, CUT_DUR, imp)) * 1.15;
        const darkA = smooth(0.015, 0.05, imp) * (1 - smooth(CUT_DUR * 0.55, CUT_DUR * 0.95, imp)) * 0.94;
        const starA = smooth(0, 0.02, imp) * (1 - smooth(0.06, 0.34, imp)) * 1.5;
        const flash = smooth(0, 0.012, imp) * Math.exp(-imp * 16);
        cut = [lineA, darkA, gapW, len];
        cut2 = [starA, aMain, aSub, p2];
        const rk = clamp01(imp / 0.62);
        ring = [
          0.35 + 1.75 * (1 - Math.pow(1 - rk, 2.2)),
          smooth(0, 0.04, imp) * Math.pow(1 - rk, 1.7) * 0.55,
          0.017 + 0.026 * (1 - rk),
          flash,
        ];
        burst = [
          smooth(0, 0.03, imp) * (1 - smooth(0.18, 0.6, imp)) * 0.9,
          0.25 + 1.8 * easeOut(imp / 0.55),
          imp * 7.5,
          0.35 + 0.35 * clamp01(imp / 0.5),
        ];
        for (let i = 0; i < MAX_SPARKS; i++) {
          const sp = sparks[i];
          const age = imp - sp.delay;
          if (age <= 0 || age >= sp.life) continue;
          const uu = age / sp.life;
          const dist = sp.speed * age * (1 - 0.42 * uu);
          const sw = sp.swirl * age * age * 0.9;
          const k4 = i * 4;
          S[k4] = sp.ox + Math.cos(sp.dir) * dist - Math.sin(sp.dir) * sw;
          S[k4 + 1] = sp.oy + Math.sin(sp.dir) * dist + Math.cos(sp.dir) * sw;
          S[k4 + 2] = sp.r0 * (1 - 0.5 * uu);
          S[k4 + 3] = smooth(0, 0.03, age) * Math.pow(1 - uu, 1.8) * sp.a;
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
      gl.uniform4f(u.uTune, TUNE[0], TUNE[1], TUNE[2], TUNE[3]);
      gl.uniform4fv(state.a, A);
      gl.uniform4fv(state.b, B);
      gl.uniform4fv(u.uSpk, S);
      gl.uniform4fv(u.uCut, cut);
      gl.uniform4fv(u.uCut2, cut2);
      gl.uniform4fv(u.uRing, ring);
      gl.uniform4fv(u.uBurst, burst);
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