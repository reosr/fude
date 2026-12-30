"use client";

import { useEffect, useRef } from "react";
import { getAuraRenderScale } from "@/lib/device-tier";
import { registerAuraRunner } from "@/lib/aura-scheduler";
import { useAuraPreviewScale } from "@/components/aura-preview-scale";
import { AURA_LIFT, AURA_SPAN, drawFx, surgeEnv } from "./aura-fx";

type Theme = "dark" | "light" | "cute" | "circle" | "cyber";

type Props = {
  /** Tiga warna "r,g,b": utama, terang/aksen, panas/aksen. Urutan ikut pemanggil lama. */
  colors: [string, string, string];
  strength: number;
  /** Kecepatan naik (1 = normal). */
  speed?: number;
  /** Kepekatan asap hitam (hanya tema dark). */
  smoke?: number;
  /** Jumlah aksesori melayang (0 = tanpa, 1 = normal). Di dock kecil sebaiknya 0. */
  embers?: number;
  /**
   * dark  = bara + asap gelap + lidah api tajam
   * light = aura suci: sinar dewa, pusaran, cincin rune, gelombang kejut, sayap, komet + partikel (diatur lewat grade)
   * cute  = awan pastel lembut + hati, gelembung, dan bintang kecil
   * circle = lingkaran sihir putih-emas: pita rune, pendar lembut, bintang, komet (dipakai gaya CINCIN)
   * cyber  = aura neon cyberpunk: cincin HUD, segi enam berputar, grid heksagon, hujan data, glitch + partikel
   * Bawaan: dark kalau smoke > 0, selain itu light.
   */
  theme?: Theme;
  /** 0..1, hanya tema light: makin tinggi makin banyak bentuk (kabut -> selendang -> teratai -> lingkar suci). */
  grade?: number;
  /** Aura menjulang lebih tinggi ke atas (dipakai bingkai level tertinggi). */
  tall?: boolean;
  /** Pengali bloom: 1 = bawaan tiap tema, 0 = mati. */
  bloom?: number;
  /**
   * Ciri khas rank atas, hanya tema dark (0 = tanpa):
   * 1 = api pecah jadi serpihan bara berekor (Hao), 2 = petir bercabang (Kensei), 3 = gerhana (Nihonjin).
   * 4 = percikan petir pendek (Hatamoto), 5 = arus melingkar (Daimyo), 6 = tetesan lebur (Shogun), 7 = lengan spiral (Tenkaichi, Mugen).
   */
  signature?: number;
  /**
   * Indeks rank (0..13) untuk lapisan FX bergaya AAA (hanya tema dark): partikel GPU, shockwave surge,
   * dan set-piece unik per rank (lihat aura-fx.ts). 0 = tanpa FX.
   */
  tier?: number;
  /** Kualitas FX 0..1. 1 = penuh, < 0.6 = ringan (tanpa set-piece berat, partikel dipangkas). Pakai ~0.4 untuk dock. */
  fx?: number;
};

// Kanvas 260% bingkai, digeser sedikit ke atas. Cukup lebar supaya sayap dan sinar
// panjang (light) sudah pudar sebelum mencapai tepi kanvas, jadi tidak terpotong kotak.
const SPAN = AURA_SPAN;
const LIFT = AURA_LIFT;
/** WebGL sekarang dipakai, jadi kanvas boleh penuh supaya garis tipis tetap tajam. */
const RES = 1;
const THEME_ID: Record<Theme, number> = { dark: 0, light: 1, cute: 2, circle: 3, cyber: 4 };

const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `#version 300 es
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
in vec2 v;
out vec4 fragColor;
uniform vec3 c1, c2, c3;
uniform float t, power, smoke, embers, theme, grade, tall, sig;

float pick(float d, float l, float c){ return theme < 0.5 ? d : (theme < 1.5 ? l : c); }

float hash(vec2 p){ return fract(sin(dot(mod(p, 64.0), vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ return 0.57 * noise(p) + 0.29 * noise(p * 2.03) + 0.14 * noise(p * 4.01); }
float fbm4(vec2 p){ return 0.5 * noise(p) + 0.27 * noise(p * 2.03 + 3.1) + 0.15 * noise(p * 4.01 + 7.7) + 0.08 * noise(p * 8.05 + 1.3); }

// Bentuk hati (y ke atas). p kira-kira di [-1, 1].
float heart(vec2 p){
  vec2 s = vec2(p.x, p.y + 0.1) * 1.3;
  float b = s.x * s.x + s.y * s.y - 1.0;
  float k = b * b * b - s.x * s.x * s.y * s.y * s.y;
  return 1.0 - smoothstep(-0.05, 0.05, k);
}
// Kilau empat sudut.
float cross4(vec2 d, float tw){
  vec2 a = abs(d);
  float arm = exp(-a.x * a.y * 700.0) * exp(-dot(d, d) * 14.0);
  float core = exp(-dot(d, d) * 900.0);
  return (arm * 0.8 + core) * (0.3 + 0.7 * tw * tw);
}

// Bara (dark): tiap partikel punya siklus hidup sendiri. Lahir dekat cincin putih-panas,
// naik sambil berkelok, mengecil, mendingin ke warna dalam, lalu padam. Mengembalikan (terang, putih-panas).
vec2 emberField(vec2 q){
  float e = 0.0, heat = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float cols = 5.0 + fi * 3.0;
    float id0 = floor(q.x * cols);
    for (int k = 0; k < 2; k++) {
      float fk = float(k);
      float h = hash(vec2(id0 + fi * 13.7, fk * 7.1 + 3.3));
      float h2 = hash(vec2(id0 * 1.7 + 5.1, fk + fi * 9.0));
      float life = 2.4 + 2.4 * h2;
      float cyc = t / life + h;
      float u = fract(cyc);
      float on = step(0.4, hash(vec2(id0 * 3.3 + fi * 5.0, fk * 2.0 + floor(cyc))));
      float yy = 0.3 + u * (2.5 + fi * 0.4);
      float ph = u * 6.0 + h * 6.28;
      float jx = (h2 - 0.5) * 0.45 + sin(ph) * 0.16 * (0.3 + u);
      vec2 pc = vec2((id0 + 0.5 + jx) / cols, yy);
      // Kecepatan bara (per satuan u): dipakai untuk memanjangkan bara jadi garis searah geraknya.
      vec2 vel = vec2((cos(ph) * 0.96 * (0.3 + u) + sin(ph) * 0.16) / cols, 2.5 + fi * 0.4);
      float size = (0.026 + 0.02 * h) * (1.0 - 0.72 * u) * (1.0 - 0.28 * fi);
      vec2 d = q - pc;
      // Bara muda melesat cepat: ekornya panjang dan tipis. Bara tua melambat: kembali bulat.
      vec2 vd = vel / length(vel);
      float along = dot(d, vd);
      float across = dot(d, vec2(-vd.y, vd.x));
      float tailLen = size * (1.0 + 5.5 * (1.0 - u) * (1.0 - 0.25 * fi));
      float ss = along > 0.0 ? along / size : along / tailLen;
      float wd = size * 0.75;
      float fade = smoothstep(0.0, 0.07, u) * pow(1.0 - u, 1.4);
      float flick = 0.7 + 0.3 * sin(t * (8.0 + h * 10.0) + h * 30.0);
      float dd = ss * ss + across * across / (wd * wd);
      float m = (exp(-dd * 1.7) + exp(-dd * 0.12) * 0.22) * fade * flick * on;
      e += m;
      heat += m * (1.0 - u);
    }
  }
  return vec2(e, clamp(heat / (e + 0.001), 0.0, 1.0));
}

// Aksesori melayang per tema. x = terang, y = seberapa putih.
vec2 motes(vec2 q){
  if (theme < 0.5) return emberField(q);
  float e = 0.0, wh = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float sc = pick(6.0 + fi * 5.0, 4.0 + fi * 3.5, 3.0 + fi * 2.6);
    float rise = pick(1.1 + fi * 0.7, 0.28 + fi * 0.18, 0.4 + fi * 0.25);
    vec2 g = vec2(q.x * sc + fi * 3.7, q.y * sc - t * rise);
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float h = hash(id + fi * 19.0), h2 = hash(id + 7.3 + fi * 5.0);
    vec2 pos = (vec2(h, h2) - 0.5) * 0.2 + vec2(sin(t * pick(2.0, 1.0, 1.6) + h * 6.28) * 0.08, 0.0);
    vec2 d = f - pos;
    float on = step(pick(0.7, 0.72, 0.62), h);
    float tw = 0.55 + 0.45 * sin(t * pick(7.0, 3.0, 2.5) + h * 40.0);
    if (theme < 0.5) {
      // dark: bara kecil yang tajam
      float m = 1.0 - smoothstep(0.0, 0.07 + 0.05 * h2, length(d));
      e += m * on * tw; wh += m * on * tw * 0.5;
    } else if (theme < 1.5) {
      // light: kilau bintang yang berkedip pelan
      float m = cross4(d, tw);
      e += m * on; wh += m * on;
    } else if (i == 0) {
      // cute: hati
      float m = heart(d / (0.13 + 0.08 * h2));
      e += m * on * (0.7 + 0.3 * tw); wh += m * on * 0.35;
    } else if (h2 < 0.5) {
      // cute: gelembung
      float u = (length(d) - 0.13) * 28.0;
      vec2 hl = d - vec2(-0.04, 0.05);
      float m = exp(-u * u) * 0.9 + exp(-dot(hl, hl) * 2000.0) * 0.9;
      e += m * on; wh += m * on * 0.8;
    } else {
      // cute: bintang kecil
      float m = cross4(d, tw);
      e += m * on; wh += m * on;
    }
  }
  return vec2(e, wh);
}

// ---------- LIGHT: aura putih, bentuknya bertambah seiring rank ----------
// Satu lapis partikel cahaya lembut yang naik pelan dan berkedip. Mengembalikan kecerahan.
float orbLayer(vec2 q, float sc, float rise, float size, float seed, float dens){
  vec2 g = vec2(q.x * sc + seed * 3.7, q.y * sc - t * rise);
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id + seed * 17.0), h2 = hash(id + 7.3 + seed * 5.0), h3 = hash(id + 3.1 + seed * 11.0);
  float on = step(1.0 - dens, h);
  vec2 pos = (vec2(h2, h3) - 0.5) * 0.5
           + vec2(sin(t * (0.6 + h) + h2 * 6.28) * 0.12, cos(t * (0.5 + h2) + h3 * 6.28) * 0.06);
  vec2 d = f - pos;
  float tw = 0.5 + 0.5 * sin(t * (1.5 + 2.0 * h3) + h * 40.0);
  float sz = size * (0.6 + 0.8 * h2);
  float dd = dot(d, d) / (sz * sz);
  float m = exp(-dd * 6.0) + exp(-dd * 1.2) * 0.25;
  return m * on * (0.35 + 0.65 * tw);
}

// ---------- LIGHT: aura suci "celestial" (gaya ultimate game AAA) ----------
// Berkas sinar dewa: dua lapis sinar tajam yang berputar berlawanan arah.
float godRays(float ang, float r, float g){
  float s = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float dir = fi < 0.5 ? 1.0 : -1.0;
    float k = fi < 0.5 ? 5.0 : 11.0;
    float a = ang * k + t * 0.22 * dir + fi * 1.9;
    float beam = pow(0.5 + 0.5 * cos(a), fi < 0.5 ? 10.0 : 22.0);
    float far = exp(-max(r - 1.0, 0.0) * (1.8 - 0.9 * g));
    s += beam * far * (fi < 0.5 ? 0.85 : 0.55);
  }
  return s;
}

// Pusaran energi: pita cahaya melingkar yang mengalir keluar dari bingkai.
float vortex(float r, float ang, float g){
  float s = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float dir = fi < 0.5 ? 1.0 : -1.0;
    float a = ang * 3.0 * dir + r * 5.0 * dir - t * (0.9 - 0.3 * fi) * dir + fi * 2.6;
    float stream = pow(0.5 + 0.5 * cos(a + 1.5 * sin(a * 1.5 - t * 0.8)), 3.0 + 2.0 * fi);
    float rad = 1.24 + 0.16 * fi + 0.05 * sin(ang * 3.0 - t * 1.3 + fi * 2.0);
    float band = exp(-pow((r - rad) / (0.11 + 0.04 * fi), 2.0));
    s += stream * band * (0.8 - 0.25 * fi);
  }
  return s * (0.45 + 0.55 * g);
}

// Jarak ke ruas garis a-b yang lembut (untuk goresan aksara rune).
float lineSeg(vec2 p, vec2 a, vec2 b, float w){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  float d = length(pa - ba * h);
  return smoothstep(w, w * 0.45, d);
}

// Satu aksara rune prosedural dari beberapa goresan; h1, h2 = variasi per sel.
float runeGlyph(vec2 p, float h1, float h2){
  float w = 0.2;
  float d = 0.0;
  float s = h1 > 0.5 ? 1.0 : -1.0;
  d += lineSeg(p, vec2(-0.3, -0.85), vec2(-0.3, 0.85), w) * step(0.35, h1);
  d += lineSeg(p, vec2(0.3, -0.85), vec2(0.3, 0.85), w) * step(0.4, h2);
  d += lineSeg(p, vec2(-0.3, -0.45 * s), vec2(0.3, 0.45), w) * step(0.45, 1.0 - h1);
  float yy = (h2 - 0.5) * 1.1;
  d += lineSeg(p, vec2(-0.32, yy), vec2(0.32, yy), w) * step(0.4, h1 * 0.5 + h2 * 0.5);
  d += smoothstep(w * 1.2, w * 0.5, abs(length(p - vec2(0.0, (h1 - 0.5) * 1.3)) - 0.3)) * step(0.62, h2);
  return clamp(d, 0.0, 1.0);
}

// Pita aksara rune: deretan rune yang berputar di dalam cincin.
float runeBand(float r, float ang, float radius, float thick, float count, float spin, float seed){
  float y = (r - radius) / thick;
  if (abs(y) > 1.25) return 0.0;
  float asp = (6.28318 * radius / count) / (2.0 * thick);
  float cell = ang * count / 6.28318 + spin + 0.012 * sin(ang * 2.0 - t * 0.6);
  float idx = floor(cell);
  float pxx = (fract(cell) - 0.5) * asp;
  float h1 = hash(vec2(idx + seed, seed * 3.3));
  float h2 = hash(vec2(idx + 4.7 + seed, seed * 1.7));
  float g = runeGlyph(vec2(pxx, y), h1, h2);
  float cellMask = smoothstep(asp * 0.5, asp * 0.5 - 0.22, abs(pxx));
  float bandMask = smoothstep(1.15, 0.82, abs(y));
  return g * cellMask * bandMask;
}

// Gerigi halus: garis-garis pendek melingkar di dalam pita tipis.
float tickRing(float r, float ang, float rad, float thick, float count, float spin){
  float y = (r - rad) / thick;
  float band = 1.0 - smoothstep(0.55, 1.0, abs(y));
  float a = pow(0.5 + 0.5 * cos(ang * count + spin), 5.0);
  return band * a;
}

// Lingkaran sihir: tiga pita konsentris (dalam: garis + gerigi, tengah & luar: pita rune)
// dengan warna putih-emas terang. Makin tinggi rank, makin banyak pita yang menyala.
vec3 magicCircle(float r, float ang, float g){
  vec3 goldW = mix(vec3(1.0, 0.95, 0.82), c3, 0.22);
  vec3 white = vec3(1.0);
  float flow = 0.6 + 0.4 * pow(0.5 + 0.5 * cos(ang - t * 0.6), 2.0);
  float glow = exp(-pow((r - 1.3) / 0.34, 2.0)) * 0.22;
  float sLine = 0.0;
  float sRune = 0.0;

  // Pita dalam: dua garis lembut + gerigi
  float inOn = 0.8 + 0.2 * smoothstep(0.0, 0.3, g);
  sLine += (exp(-pow((r - 1.08) / 0.028, 2.0)) + exp(-pow((r - 1.17) / 0.025, 2.0)) * 0.85) * inOn;
  sRune += tickRing(r, ang, 1.125, 0.035, 48.0, t * 0.15) * 0.75 * inOn;

  // Pita tengah: pita rune berputar pelan (sudah tampil sejak rank rendah)
  float midOn = smoothstep(0.0, 0.09, g);
  sLine += (exp(-pow((r - 1.235) / 0.026, 2.0)) + exp(-pow((r - 1.365) / 0.028, 2.0))) * midOn * 0.9;
  sRune += runeBand(r, ang, 1.3, 0.055, 22.0, -t * 0.09, 5.0) * midOn * 1.05;

  // Pita luar: pita rune lebar + garis tepi ganda
  float outOn = smoothstep(0.12, 0.32, g);
  sLine += (exp(-pow((r - 1.455) / 0.03, 2.0)) + exp(-pow((r - 1.6) / 0.032, 2.0)) * 0.9) * outOn;
  sRune += runeBand(r, ang, 1.53, 0.062, 34.0, t * 0.065, 11.0) * outOn * 1.1;

  // Kilau berjalan di sepanjang cincin
  vec3 col = goldW * sLine * (0.62 + 0.38 * flow)
           + mix(goldW, white, 0.55) * sRune * (0.72 + 0.28 * flow);
  col += goldW * glow * (0.55 + 0.45 * smoothstep(0.0, 0.6, g));
  return col;
}

// Cincin halo (light): garis tipis berputar dengan segmen menyala dan kilau yang berjalan.
float haloRing(float r, float ang, float radius, float width, float segs, float dir){
  float dr = r - radius;
  float core = exp(-dr * dr / (width * width));
  float glow = exp(-dr * dr / (width * width * 40.0)) * 0.22;
  float sweep = 0.35 + 0.65 * pow(0.5 + 0.5 * cos(ang - t * 0.8 * dir), 1.4);
  float seg = 0.5 + 0.5 * cos(ang * segs * dir + t * 0.35 * dir);
  float dash = smoothstep(0.25, 0.55, seg);
  return (core * (0.35 + 0.65 * dash) + glow * (0.3 + 0.7 * dash)) * sweep;
}

// Garis goresan rapat di light (pita rune).
float runeTicks(float r, float ang){
  float dr = r - 1.42;
  float band = 1.0 - smoothstep(0.015, 0.04, abs(dr));
  return band * pow(0.5 + 0.5 * cos(ang * 44.0 - t * 0.6), 12.0) * 1.1;
}

// Gelombang kejut (light): dua cincin cahaya yang memuai keluar bergantian.
float shockwaves(float r, float g){
  float s = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float ph = fract(t * (0.14 + 0.05 * g) + fi * 0.5);
    float rr = 1.03 + ph * 0.92;
    float d = r - rr;
    float front = exp(-d * d * (150.0 - 50.0 * ph));
    float tail = exp(min(d, 0.0) * 6.0) * (1.0 - smoothstep(0.0, 0.004, d)) * 0.3;
    s += (front + tail) * (1.0 - ph) * (1.0 - ph) * smoothstep(0.0, 0.07, ph);
  }
  return s * (0.2 + 0.8 * smoothstep(0.05, 0.5, g));
}

// Satu lapis bulu sayap yang melengkung mengelilingi foto (koordinat polar: r = jari-jari, beta = sudut dari atas).
// Bulu tumbuh dari busur pangkal (r0) lalu melengkung ke arah puncak sebesar sw per satuan jari-jari.
// Tiap bulu bilah berisi: menipis dan runcing ke ujung, tepi menyala, tulang bulu terang, kilau mengalir.
vec3 wingFeathers(float r, float beta, float b0, float b1, float n, float lenTop, float lenLow, float r0, float sw, float w0, float seed, float gain){
  if (r < r0) return vec3(0.0);
  // Kepakan: lengkungan sayap membuka dan menutup pelan, ditambah goyangan halus.
  float beat = 0.8 + 0.2 * sin(t * 1.35 + 0.5 * sin(t * 0.6));
  float sway = 0.04 * sin(t * 1.15 + 1.1);
  float br = beta + sw * beat * (r - r0) + sway;
  float db = (b1 - b0) / n;
  float u = (br - b0) / db;
  if (u < 0.0 || u >= n) return vec3(0.0);
  float idx = floor(u);
  float loc = fract(u) - 0.5;
  float k = (idx + 0.5) / n;            // 0 = dekat puncak, 1 = dekat pangkal bawah
  float hv = hash(vec2(idx + seed, seed * 3.7));
  // Bulu terpanjang di bagian atas-tengah sayap; pendek di pucuk dan dekat pangkal bawah.
  // Panjang tiap bulu ikut bernapas pelan bergantian.
  float breathe = 1.0 + 0.07 * sin(t * 2.1 + idx * 0.9 + seed);
  float L = (lenTop + (lenLow - lenTop) * k) * (0.75 + 0.55 * sin(k * 3.14159)) * (0.88 + 0.24 * hv) * breathe;
  float tp = (r - r0) / max(L, 0.001);
  if (tp > 1.0) return vec3(0.0);
  float inLen = smoothstep(0.0, 0.08, tp) * (1.0 - smoothstep(0.94, 1.0, tp));
  float hw = w0 * (1.0 - tp * 0.92) * (0.45 + 0.55 * smoothstep(0.0, 0.2, tp));
  hw = min(hw, 0.48 * db * r);
  // Ujung bulu bergetar lembut ke kiri-kanan.
  loc += 0.07 * tp * tp * sin(t * 2.6 + idx * 1.4 + seed * 1.7);
  float ad = abs(loc) * db * r;
  float body = 1.0 - smoothstep(hw * 0.5, hw, ad);
  float rim = exp(-pow((ad - hw * 0.9) / (hw * 0.22 + 0.003), 2.0));
  float shaft = exp(-ad * ad * 420.0) * smoothstep(0.04, 0.25, tp);
  float flowS = 0.55 + 0.45 * sin(r * 5.0 - t * 3.0 + idx * 1.9 + seed * 2.0);
  float tipGlow = pow(tp, 2.5) * 0.45;
  // Warna: pangkal keemasan, tengah warna utama, ujung memutih.
  vec3 col = mix(mix(c3, c1, smoothstep(0.0, 0.45, tp)), mix(vec3(1.0), c2, 0.3), smoothstep(0.55, 1.0, tp));
  float I = (body * 0.5 * flowS + rim * 0.85 + shaft * 0.3 + tipGlow) * inLen * gain;
  return col * I;
}

// Sayap malaikat: sepasang sayap yang melengkung memeluk foto, dari samping bawah naik ke puncak.
vec3 wings(vec2 q, float g){
  float gw = smoothstep(0.2, 0.45, g);
  if (gw <= 0.001) return vec3(0.0);
  float r = length(q);
  float beta = atan(abs(q.x), q.y);     // 0 = atas, pi/2 = samping, pi = bawah
  vec3 col = vec3(0.0);
  // Bulu primer panjang: pangkal di samping bawah, melengkung naik dan mekar di sisi atas.
  col += wingFeathers(r, beta, 0.62, 2.35, 11.0, 0.55, 0.85, 1.0, 1.05, 0.05, 1.0, 1.0);
  // Bulu penutup lebih pendek dan rapat di dekat pangkal.
  col += wingFeathers(r, beta, 0.72, 2.3, 9.0, 0.28, 0.5, 1.05, 1.35, 0.065, 7.0, 1.3);
  // Pendar tulang sayap yang lembut di pangkal, dengan aliran cahaya.
  float armR = r - 1.1;
  float arm = (exp(-armR * armR * 170.0) + exp(-armR * armR * 30.0) * 0.3)
            * smoothstep(0.6, 0.95, beta) * (1.0 - smoothstep(2.15, 2.45, beta));
  float armFlow = 0.55 + 0.45 * sin(beta * 5.0 + t * 1.8);
  col += mix(c3, vec3(1.0), 0.5) * arm * armFlow * 0.55;
  // Pendar hangat di pangkal bawah sayap.
  float sh = exp(-pow((beta - 2.3) * 1.6, 2.0) - pow((r - 1.1) * 3.0, 2.0));
  col += mix(c3, c1, 0.4) * sh * 0.3;
  return col * gw;
}

// Komet: orb cahaya yang mengorbit cepat dengan ekor panjang.
float comets(float r, float ang, float g){
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float on = smoothstep(fi * 0.24 - 0.06, fi * 0.24 + 0.06, g);
    float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    float w = (0.9 - 0.15 * fi) * dir;
    float da = mod(ang - t * w - fi * 1.9 + 3.14159, 6.28318) - 3.14159;
    float trail = da < 0.0 ? exp(da * 2.8) : exp(-da * da * 700.0);
    float rad = 1.12 + 0.16 * fi + 0.02 * sin(ang * 3.0 - t * 1.4 + fi);
    float dr = r - rad;
    float core = exp(-dr * dr * 1600.0);
    float halo = exp(-dr * dr * 70.0) * 0.3;
    s += on * (trail * core * 1.6 + halo * exp(da * 5.0) * (da < 0.0 ? 1.0 : exp(-da * da * 700.0)));
  }
  return s;
}

// Bintang berkelip: kilau bintang empat sudut yang naik pelan bersama partikel.
float sparkle(vec2 d, float tw){
  vec2 a = abs(d);
  float core = exp(-dot(d, d) * 120.0);
  float arms = exp(-a.x * a.y * 420.0) * exp(-dot(d, d) * 6.0);
  return (core + arms * 0.9) * (0.35 + 0.65 * tw * tw);
}
float starField(vec2 q, float g){
  float s = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float sc = 4.0 + fi * 3.0;
    vec2 gd = vec2(q.x * sc, q.y * sc - t * (0.32 + 0.18 * fi));
    vec2 id = floor(gd);
    vec2 f = fract(gd) - 0.5;
    float h = hash(id + fi * 17.0), h2 = hash(id + 5.3 + fi * 9.0), h3 = hash(id + 2.1 + fi * 4.0);
    float on = step(0.8 - 0.15 * g, h);
    vec2 p = (vec2(h2, h3) - 0.5) * 0.55;
    p.x += 0.12 * sin(t * (0.8 + 0.5 * h) + h3 * 6.28);
    vec2 d = f - p;
    float tw = 0.5 + 0.5 * sin(t * (2.0 + 3.0 * h3) + h * 40.0);
    s += sparkle(d, tw) * on;
  }
  return s;
}

// Light: aura suci putih-emas. Kabut + korona sebagai dasar; makin tinggi rank makin
// banyak bentuk: sinar dewa, pusaran, cincin rune, gelombang kejut, sayap dan komet.
// Mengembalikan cahaya aditif (belum di-tonemap). Satuan: 1.0 = jari-jari bingkai.
vec3 holy(vec2 q){
  float r = length(q);
  float ang = atan(q.y, q.x);
  float g = grade;
  float d = max(r - 0.96, 0.0);

  vec3 white = mix(vec3(1.0), c2, 0.35);
  vec3 gold = mix(c3, vec3(1.0), 0.22);
  vec3 tint = mix(c1, c2, 0.3 + 0.35 * smoothstep(0.0, 0.9, d));

  // 1. Kabut bercahaya yang mengalir naik (domain warping)
  vec2 p = vec2(q.x * 1.3, q.y * 0.85 - t * 0.3);
  vec2 w = vec2(fbm(p + vec2(0.0, t * 0.2)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.12, 0.0))) - 0.5;
  float body = fbm4(vec2((p.x + w.x * 1.6) * 1.1, (p.y + w.y * 1.6) * 0.9));
  float mist = smoothstep(0.42, 0.84, body) * exp(-d * 3.6) * smoothstep(0.0, 0.12, d + 0.04);
  float wisp = smoothstep(0.55, 0.86, fbm(q * 3.0 + w * 2.0 - vec2(0.0, t * 0.6))) * exp(-d * 4.6);

  // 2. Korona: garis cahaya di tepi foto + pendar lembut
  float rim = exp(-d * 22.0) * 0.95 + exp(-d * 7.0) * 0.28;

  // 3. Sinar dewa, pusaran energi, cincin halo, gelombang kejut
  float rays = godRays(ang, r, g) * smoothstep(0.97, 1.05, r);
  float vor = vortex(r, ang, g);
  float r1 = haloRing(r, ang, 1.1, 0.034, 4.0, 1.0) * 0.9;
  float r2 = haloRing(r, ang, 1.31, 0.03, 7.0, -1.0) * smoothstep(0.15, 0.34, g) * 0.85;
  float r3 = haloRing(r, ang, 1.55, 0.036, 5.0, 1.0) * smoothstep(0.4, 0.6, g) * 0.8;
  float ticks = runeTicks(r, ang) * smoothstep(0.48, 0.68, g);
  float shock = shockwaves(r, g);

  // 4. Sayap cahaya (rank menengah ke atas)
  vec3 wing = wings(q, g);

  // 5. Komet yang mengorbit dengan ekor cahaya
  float comet = comets(r, ang, g);

  // 6. Partikel naik + bintang berkelip
  float s = max(r - 1.0, 0.0) * 0.75;
  float pm = exp(-s * s) * (0.55 + 0.45 * smoothstep(-0.5, 0.6, q.y)) * (1.0 - smoothstep(1.4, 2.0, q.y));
  float dn = 0.6 + 0.8 * g;
  float parts = (orbLayer(q, 9.0, 0.35, 0.13, 1.0, 0.32 * dn) * 0.9
              +  orbLayer(q, 5.0, 0.22, 0.20, 2.0, 0.28 * dn)
              +  orbLayer(q, 2.8, 0.12, 0.32, 3.0, 0.30 * dn) * 0.45) * pm;
  float stars = starField(q, g) * pm;

  return tint * (rim * 0.8 + mist * 0.55 + wisp * 0.35)
       + mix(c2, white, 0.45) * rays * (0.65 + 0.55 * g)
       + mix(c1, c2, 0.4) * vor * 0.9
       + gold * (r1 * 0.95 + r2 * 0.9 + r3 * 0.85 + ticks * 0.7)
       + mix(c2, white, 0.35) * shock * 0.5
       + wing * 1.1
       + mix(white, gold, 0.45) * comet * 1.2
       + mix(c3, white, 0.45) * parts * 0.65
       + white * stars * 1.3;
}

// Circle (gaya CINCIN): lingkaran sihir putih-emas dengan pita rune, kabut tipis,
// bintang berkelip, dan komet. Tanpa sayap dan tanpa sinar tajam.
vec3 haloCircle(vec2 q){
  float r = length(q);
  float ang = atan(q.y, q.x);
  float g = grade;
  float d = max(r - 0.96, 0.0);
  // Kabut lembut di sekitar lingkaran
  vec2 p = vec2(q.x * 1.3, q.y * 0.85 - t * 0.25);
  vec2 w = vec2(fbm(p + vec2(0.0, t * 0.2)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.12, 0.0))) - 0.5;
  float body = fbm4(vec2((p.x + w.x * 1.5) * 1.0, (p.y + w.y * 1.5) * 0.85));
  float mist = smoothstep(0.42, 0.84, body) * exp(-d * 3.0) * smoothstep(0.0, 0.12, d + 0.04);
  vec3 tint = mix(c1, c2, 0.35);
  vec3 col = magicCircle(r, ang, g) * 1.25;
  // Partikel & bintang di sekitar lingkaran
  float s = max(r - 1.0, 0.0) * 0.75;
  float pm = exp(-s * s) * (0.55 + 0.45 * smoothstep(-0.5, 0.6, q.y)) * (1.0 - smoothstep(1.4, 2.0, q.y));
  float stars = starField(q, g) * pm;
  float comet = comets(r, ang, g);
  return tint * mist * 0.5 + col + vec3(1.0) * stars * 1.2 + mix(vec3(1.0), c3, 0.4) * comet * 1.0;
}

// ---------- DARK: ciri khas rank atas ----------
float wrapA(float x){ return mod(x + 3.14159265, 6.2831853) - 3.14159265; }

// ---------- CYBER: aura neon cyberpunk ----------
// Jari-jari sisi segi enam beraturan (sudut pandang polar) dengan rotasi rot.
float hexRad(float ang, float rot, float R){
  float a = mod(ang + rot, 1.04719755) - 0.52359878;
  return R * 0.8660254 / max(cos(a), 0.2);
}
// Garis tepi segi enam: 1 di tepi, memudar halus sejauh thick.
float hexEdge(float r, float ang, float R, float rot, float thick){
  float hr = hexRad(ang, rot, R);
  float x = (r - hr) / thick;
  return exp(-x * x);
}
// Grid sarang lebah tipis di bidang datar.
float hexGridLines(vec2 p){
  vec2 rr = vec2(1.0, 1.7320508);
  vec2 hh = rr * 0.5;
  vec2 a = mod(p, rr) - hh;
  vec2 b = mod(p - hh, rr) - hh;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  gv = abs(gv);
  float d = max(gv.x, gv.x * 0.5 + gv.y * 0.8660254);
  float core = smoothstep(0.452, 0.5, d);
  float halo = smoothstep(0.36, 0.5, d) * 0.18;
  return core + halo;
}

// Hujan data: kolom-kolom garis jatuh di sekitar cincin, berkedip seperti terminal.
vec3 cyberRain(vec2 q, float g){
  float r = length(q);
  float zone = smoothstep(1.02, 1.36, r) * (1.0 - smoothstep(2.05, 2.4, r));
  if (zone <= 0.001) return vec3(0.0);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 2; i++){
    float fi = float(i);
    float cols = 11.0 + fi * 8.0;
    float x = q.x * cols + fi * 3.7;
    float id = floor(x);
    float fx = fract(x) - 0.5;
    float h = hash(vec2(id + fi * 17.0, 4.3 + fi * 2.1));
    float spd = 0.65 + 0.95 * h;
    float y = (q.y + t * spd + h * 13.0) * (2.1 + fi * 0.5);
    float cell = floor(y);
    float fy = fract(y);
    float hc = hash(vec2(id * 1.7 + fi * 5.0, cell));
    float on = step(0.55 - 0.16 * g + fi * 0.06, hc);
    float sel = hash(vec2(id + 3.1, fi + 8.0));
    vec3 cc = mix(c1, c2, step(0.68, sel));
    cc = mix(cc, c3, step(0.9, sel));
    float dash = (1.0 - smoothstep(0.0, 0.42, abs(fx))) * (1.0 - smoothstep(0.1, 0.55, abs(fy - 0.5)));
    float flick = 0.6 + 0.4 * sin(t * (4.0 + 4.0 * h) + h * 40.0);
    acc += cc * dash * on * flick * (1.0 - 0.22 * fi);
  }
  return acc * zone * 0.9;
}

// Piksel-piksel data kecil yang melayang di sekitar aura.
vec3 cyberBits(vec2 q, float g){
  float r = length(q);
  float zone = smoothstep(1.0, 1.2, r) * (1.0 - smoothstep(1.9, 2.3, r));
  if (zone <= 0.001) return vec3(0.0);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 2; i++){
    float fi = float(i);
    float sc = 5.0 + fi * 4.0;
    vec2 p = q * sc + vec2(fi * 4.1, -t * (0.28 + 0.16 * fi));
    vec2 id = floor(p);
    vec2 f = fract(p) - 0.5;
    float h = hash(id + fi * 11.0);
    float on = step(0.88 - 0.1 * g, h);
    float h2 = hash(id + 3.3 + fi * 7.0);
    float h3 = hash(id + 7.1 + fi * 2.0);
    vec2 pos = (vec2(h2, h3) - 0.5) * 0.55;
    vec2 d = abs(f - pos);
    float sq = 1.0 - smoothstep(0.045, 0.085, max(d.x, d.y));
    float tw = 0.5 + 0.5 * sin(t * (2.2 + 4.0 * h3) + h * 30.0);
    vec3 cc = mix(c1, c2, step(0.72, h2));
    acc += cc * sq * on * (0.4 + 0.6 * tw);
  }
  return acc * zone * 1.1;
}

// Cyber: pendar neon di tepi, grid heksagon yang berdenyut, cincin HUD tersegmen,
// segi enam berputar, sapuan radar, gelombang scan, paket data mengorbit, glitch sesaat,
// hujan data, dan piksel melayang. Semua aditif (belum di-tonemap).
vec3 cyberAura(vec2 q){
  float g = grade;
  float r = length(q);
  float ang = atan(q.y, q.x);
  float d = max(r - 0.96, 0.0);
  vec3 col = vec3(0.0);
  vec3 white = vec3(1.0);
  float flick = 0.92 + 0.08 * sin(t * 23.0) * sin(t * 5.3 + 1.0);

  // 1. Rim neon: inti tajam + pendar lebar di tepi foto
  col += mix(c1, c2, 0.22) * exp(-d * 18.0) * 0.9 * flick;
  col += c1 * exp(-d * 5.2) * 0.26;

  // 2. Grid heksagon yang menyapu dan ikut bernapas
  vec2 gp = vec2(q.x * 1.03, q.y * 0.93) * 2.35;
  float grid = hexGridLines(gp);
  float gridFade = smoothstep(0.99, 1.14, r) * exp(-max(r - 1.05, 0.0) * 1.05);
  float gridSweep = 0.55 + 0.45 * sin(t * 1.1 + r * 4.0 - ang * 2.0);
  vec3 gridCol = mix(c1, c2, smoothstep(-1.2, 1.2, q.x) * 0.55 + 0.15 * sin(ang * 3.0 + t * 0.5));
  col += gridCol * grid * gridFade * gridSweep * (0.5 + 0.35 * g);

  // 3. Tiga lapis segi enam berputar (muncul bertahap sesuai grade)
  float hx1 = hexEdge(r, ang, 1.20, t * 0.10, 0.016);
  float hxSeg1 = 0.35 + 0.65 * pow(0.5 + 0.5 * cos(ang * 6.0 - t * 0.7), 2.5);
  col += mix(c2, white, 0.22) * hx1 * hxSeg1 * (0.85 + 0.2 * g);

  float hx2 = hexEdge(r, ang, 1.42 + 0.03 * g, -t * 0.065, 0.014);
  float hxSeg2 = 0.28 + 0.72 * pow(0.5 + 0.5 * cos(ang * 18.0 + t * 0.8), 4.0);
  col += c1 * hx2 * hxSeg2 * smoothstep(0.12, 0.38, g) * 0.85;

  float hx3 = hexEdge(r, ang, 1.66, t * 0.045, 0.012);
  float hxSeg3 = 0.2 + 0.8 * pow(0.5 + 0.5 * cos(ang * 6.0 + t * 0.4), 6.0);
  col += mix(c1, c3, 0.35) * hx3 * hxSeg3 * smoothstep(0.45, 0.7, g) * 0.6;

  // 4. Gerigi HUD tipis di sepanjang cincin
  float ticks = tickRing(r, ang, 1.085, 0.032, 80.0, -t * 0.3);
  col += mix(c1, white, 0.4) * ticks * (0.45 + 0.25 * g);

  // 5. Cincin HUD tersegmen dengan celah yang berputar
  float segA = pow(0.5 + 0.5 * cos(ang * 12.0 - t * 0.95), 9.0);
  float ringA = exp(-pow((r - 1.13 - 0.006 * sin(ang * 5.0 - t * 1.4)) / 0.013, 2.0));
  col += mix(c1, white, 0.3) * ringA * (0.22 + 0.95 * segA);

  float segB = pow(0.5 + 0.5 * cos(ang * 20.0 + t * 0.75), 12.0);
  float ringB = exp(-pow((r - 1.35 - 0.008 * sin(ang * 7.0 + t * 1.1)) / 0.012, 2.0));
  col += mix(c2, white, 0.25) * ringB * (0.14 + 1.0 * segB) * smoothstep(0.15, 0.35, g);

  float segC = pow(0.5 + 0.5 * cos(ang * 8.0 - t * 0.5), 6.0);
  float ringC = exp(-pow((r - 1.6) / 0.012, 2.0));
  col += mix(c1, c3, 0.3) * ringC * (0.12 + 0.9 * segC) * smoothstep(0.5, 0.72, g);

  // 6. Sapuan radar melingkar
  float sweep = pow(max(0.0, cos(ang - t * 0.85)), 16.0);
  float sweepBand = exp(-pow((r - 1.33) / 0.40, 2.0)) * smoothstep(1.0, 1.08, r);
  col += mix(c1, c2, 0.32) * sweep * sweepBand * (0.32 + 0.4 * g);

  // 7. Gelombang scan memuai keluar bergantian
  for (int i = 0; i < 2; i++){
    float fi = float(i);
    float ph = fract(t * (0.21 + 0.03 * g) + fi * 0.5);
    float rr = 1.06 + ph * 0.98;
    float pulse = exp(-pow((r - rr) / 0.024, 2.0));
    col += mix(c1, c2, ph) * pulse * (1.0 - ph) * (1.0 - ph) * (0.4 + 0.55 * g);
  }

  // 8. Paket data mengorbit dengan ekor cahaya
  for (int i = 0; i < 4; i++){
    float fi = float(i);
    float on = smoothstep(fi * 0.22 - 0.05, fi * 0.22 + 0.05, g);
    float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    float w = (0.85 - 0.12 * fi) * dir * (0.85 + 0.45 * g);
    float da = wrapA(ang - t * w - fi * 1.7);
    float trail = da < 0.0 ? exp(da * 3.8) : exp(-da * da * 900.0);
    float rad = 1.16 + 0.13 * fi + 0.018 * sin(ang * 3.0 - t * 1.2 + fi);
    float dr = r - rad;
    float core = exp(-dr * dr * 1700.0);
    float glow = exp(-dr * dr * 90.0) * 0.32;
    vec3 pc = mix(mix(c1, c2, mod(fi, 2.0)), white, 0.35);
    col += pc * on * (trail * core * 1.5 + glow * trail) * 0.85;
  }

  // 9. Glitch sesaat: bayangan rim bergeser + garis horizontal terang
  float gt = floor(t * 7.0);
  float burst = step(0.58, hash(vec2(gt, 9.1)));
  vec2 qg = q + vec2((hash(vec2(gt, 7.3)) - 0.5) * 0.14 * burst, 0.0);
  float rg = length(qg);
  col += mix(c1, c2, step(0.5, hash(vec2(gt, 4.4)))) * exp(-pow((rg - 1.02) / 0.022, 2.0)) * burst * 0.65;

  float gy = mix(-1.15, 1.15, hash(vec2(gt, 3.7)));
  float gw = 0.035 + 0.08 * hash(vec2(gt, 6.3));
  float gx = mix(-0.9, 0.9, hash(vec2(gt, 1.9)));
  float bar = (1.0 - smoothstep(0.0, gw, abs(q.y - gy))) * (1.0 - smoothstep(0.03, 0.16, abs(q.x - gx)));
  col += mix(c1, c2, step(0.5, hash(vec2(gt, 5.5)))) * bar * burst * 0.6;

  // 10. Hujan data & piksel melayang
  col += cyberRain(q, g) * 0.85;
  col += cyberBits(q, g) * 0.9;

  return col;
}

// Hao: api pecah jadi serpihan bara yang melesat keluar, ekornya memanjang searah gerak.
// Mengembalikan (terang, putih-panas).
vec2 shatterField(vec2 q){
  float rt = length(q);
  if (rt < 0.9 || rt > 2.7) return vec2(0.0);
  float ang = atan(q.y, q.x);
  const float N = 18.0;
  float sec = floor((ang + 3.14159265) / 6.2831853 * N);
  float e = 0.0, heat = 0.0;
  for (int k = -1; k <= 1; k++) {
    float id = mod(sec + float(k), N);
    float h = hash(vec2(id, 1.7)), h2 = hash(vec2(id, 5.3)), h3 = hash(vec2(id, 9.1));
    float life = 1.6 + 1.2 * h2;
    float cyc = t / life + h;
    float u = fract(cyc);
    float hh = hash(vec2(id + floor(cyc) * 3.1, 2.2));
    float on = step(0.3, hh);
    float th = (id + 0.15 + 0.7 * hh) / N * 6.2831853 - 3.14159265;
    vec2 dir0 = vec2(cos(th), sin(th));
    float sp = 0.9 + 0.6 * h3;
    float travel = 1.02 + (1.0 - pow(1.0 - u, 2.2)) * sp;           // meluncur cepat lalu melambat
    vec2 pos = dir0 * travel + vec2(0.0, 0.35 * u * u);              // sedikit naik seperti bara
    vec2 vel = dir0 * (2.2 * pow(1.0 - u, 1.2) * sp) + vec2(0.0, 0.7 * u);
    float spd = max(length(vel), 0.001);
    vec2 vd = vel / spd;
    vec2 d = q - pos;
    float along = dot(d, vd);
    float across = dot(d, vec2(-vd.y, vd.x));
    float size = (0.05 + 0.03 * h) * (1.0 - 0.55 * u);
    float tail = size * (2.0 + 7.0 * clamp(spd * 0.5, 0.0, 1.0));
    float ss = along > 0.0 ? along / size : along / tail;
    float dd = ss * ss + across * across / (size * size * 0.8);
    float fade = smoothstep(0.0, 0.05, u) * pow(1.0 - u, 1.3);
    float flick = 0.75 + 0.25 * sin(t * 14.0 + h * 30.0);
    float m = (exp(-dd * 1.8) + exp(-dd * 0.15) * 0.18) * fade * flick * on * 1.6;
    e += m;
    heat += m * (1.0 - u);
  }
  return vec2(e, clamp(heat / (e + 0.001), 0.0, 1.0));
}

// Jalur zigzag petir: simpangan sudut sebagai fungsi jarak dari pusat.
float jag(float x, float seed){
  return (noise(vec2(x * 6.0 + seed, seed * 3.1)) - 0.5) * 0.9 + (noise(vec2(x * 17.0 + seed * 2.0, seed)) - 0.5) * 0.35;
}

// Kensei: tiga petir bercabang bergantian menyambar keluar dari bingkai.
// Mengembalikan (terang petir, kilat global).
vec2 lightning(vec2 q){
  float rt = length(q);
  float ang = atan(q.y, q.x);
  float e = 0.0, flash = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float cyc = t / (2.1 + fi * 0.8) + fi * 0.37;
    float u = fract(cyc);
    float ci = floor(cyc);
    float fl = exp(-u * 8.0) * (0.65 + 0.35 * sin(u * 140.0));     // denyut cepat lalu padam
    flash = max(flash, fl);
    if (fl < 0.03) continue;
    float seed = hash(vec2(ci + fi * 7.0, fi + 1.3)) * 50.0;
    float a0 = hash(vec2(ci * 1.3 + fi, 4.1)) * 6.2831853 - 3.14159265;
    float len = 1.7 + 0.5 * hash(vec2(ci, fi + 9.0));
    float tt = max(rt - 1.0, 0.0);
    float daM = ang - a0 - jag(rt, seed) * tt * 0.7;
    float dM = wrapA(daM) * rt;
    float vr = smoothstep(0.98, 1.06, rt) * (1.0 - smoothstep(len - 0.25, len, rt));
    float bolt = (exp(-dM * dM / 0.0028) + exp(-dM * dM * 14.0) * 0.35) * vr;
    // cabang: lepas dari batang utama di tengah jalan
    float rb0 = 1.35 + 0.15 * hash(vec2(ci + 3.0, fi));
    float dirB = hash(vec2(ci + 5.0, fi + 2.0)) > 0.5 ? 1.0 : -1.0;
    float rr = max(rt - rb0, 0.0);
    float dB = wrapA(daM - dirB * rr * 0.55 - jag(rt, seed + 9.0) * rr * 0.5) * rt;
    float vb = smoothstep(rb0, rb0 + 0.03, rt) * (1.0 - smoothstep(rb0 + 0.3, rb0 + 0.55, rt));
    float branch = (exp(-dB * dB / 0.0016) + exp(-dB * dB * 18.0) * 0.3) * vb * 0.85;
    e += (bolt + branch) * fl * 1.8;
  }
  return vec2(e, flash);
}

// Hatamoto: badai listrik. Listrik statis merayap di sepanjang cincin tanpa henti, dan tiga petir
// bercabang menyambar bergantian sambil menerangi seluruh aura. Mengembalikan (terang, kilat).
vec2 miniArc(vec2 q){
  float rt = length(q);
  if (rt < 0.95 || rt > 2.1) return vec2(0.0);
  float ang = atan(q.y, q.x);
  vec2 dir = vec2(cos(ang), sin(ang));
  float e = 0.0, flash = 0.0;
  float x0 = rt - 1.05;
  float crawl = exp(-x0 * x0 * 500.0) * (0.35 + 0.65 * noise(dir * 7.0 + vec2(t * 4.0, fract(t * 3.0) * 9.0)));
  crawl *= smoothstep(0.4, 0.75, noise(dir * 3.0 + vec2(t * 1.2, 4.0)));
  e += crawl * 1.2;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float cyc = t / (1.5 + fi * 0.7) + fi * 0.37;
    float u = fract(cyc);
    float ci = floor(cyc);
    float fl = exp(-u * 9.0) * (0.7 + 0.3 * sin(u * 120.0));
    flash = max(flash, fl);
    if (fl < 0.03) continue;
    float seed = hash(vec2(ci + fi * 5.0, fi + 2.7)) * 40.0;
    float a0 = hash(vec2(ci * 1.7 + fi, 6.3)) * 6.2831853 - 3.14159265;
    float len = 1.55 + 0.5 * hash(vec2(ci, fi + 4.0));
    float tt = max(rt - 1.0, 0.0);
    float da = ang - a0 - jag(rt, seed) * tt * 0.9;
    float d = wrapA(da) * rt;
    float vr = smoothstep(0.98, 1.04, rt) * (1.0 - smoothstep(len - 0.2, len, rt));
    float bolt = (exp(-d * d / 0.004) + exp(-d * d * 12.0) * 0.4) * vr;
    float rb0 = 1.25 + 0.1 * hash(vec2(ci + 3.0, fi));
    float dirB = hash(vec2(ci + 5.0, fi + 2.0)) > 0.5 ? 1.0 : -1.0;
    float rr = max(rt - rb0, 0.0);
    float dB = wrapA(da - dirB * rr * 0.6 - jag(rt, seed + 9.0) * rr * 0.5) * rt;
    float vb = smoothstep(rb0, rb0 + 0.03, rt) * (1.0 - smoothstep(rb0 + 0.25, rb0 + 0.45, rt));
    float branch = (exp(-dB * dB / 0.003) + exp(-dB * dB * 16.0) * 0.3) * vb * 0.8;
    e += (bolt + branch) * fl * 2.0;
  }
  return vec2(e, flash);
}

// Daimyo: empat jalur arus yang mengalir melingkar dengan arah berbeda, ditambah riak yang melebar
// keluar dari cincin tiap 2,4 detik seperti air dijatuhi tetes.
float currents(vec2 q){
  float rt = length(q);
  if (rt < 1.0 || rt > 2.2) return 0.0;
  float ang = atan(q.y, q.x);
  vec2 dir = vec2(cos(ang), sin(ang));
  float e = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float R = 1.10 + 0.15 * fi + 0.025 * sin(ang * 3.0 + t * 0.8 + fi * 2.0);
    float x = rt - R;
    float band = exp(-x * x * 260.0);
    float sp = mix(0.5, -0.38, mod(fi, 2.0));
    float seg = pow(0.5 + 0.5 * sin(ang * (2.0 + fi) - t * sp * 2.0 + fi * 1.7), 2.5);
    float nz = 0.55 + 0.45 * noise(dir * 1.5 + vec2(fi * 5.0, t * 0.3));
    e += band * seg * nz * (1.0 - 0.15 * fi) * 1.5;
  }
  float cyc = fract(t / 2.4);
  float xr = rt - (1.02 + cyc * 0.95);
  e += exp(-xr * xr * 380.0) * (1.0 - cyc) * (1.0 - cyc) * 1.3 * (0.7 + 0.3 * noise(dir * 3.0 + vec2(t, 2.0)));
  return e;
}

// Shogun: delapan tetes emas lebur besar yang lepas dari bagian bawah cincin dan jatuh makin cepat,
// dengan pendar hangat di sekelilingnya. Mengembalikan (terang, putih-panas).
vec2 lavaDrops(vec2 q){
  if (q.y > -0.4 || q.y < -2.4) return vec2(0.0);
  float e = 0.0, heat = 0.0;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float life = 2.4 + 0.9 * hash(vec2(fi, 3.3));
    float cyc = t / life + hash(vec2(fi, 8.1));
    float u = fract(cyc);
    float ci = floor(cyc);
    float x0 = (hash(vec2(fi * 1.9 + ci * 0.37, 1.1)) - 0.5) * 1.7;
    float y0 = -sqrt(max(1.0 - x0 * x0, 0.0));
    vec2 pos = vec2(x0, y0 - 0.05 - u * u * 1.3);
    vec2 d = q - pos;
    float size = 0.075 * (1.0 - 0.35 * u);
    float tail = size * (1.8 + 6.0 * u);
    float dy = d.y > 0.0 ? d.y / tail : d.y / size;
    float dd = dy * dy + d.x * d.x / (size * size);
    float fade = smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.75, 1.0, u));
    float m = (exp(-dd * 1.4) + exp(-dd * 0.12) * 0.3) * fade;
    e += m;
    heat += m * (1.0 - u);
  }
  return vec2(e, clamp(heat / (e + 0.001), 0.0, 1.0));
}

// Tenkaichi dan Mugen: dua lapis lengan spiral (3 lengan lebar dan 5 lengan tipis berlawanan arah)
// yang melengkung keluar dan berputar pelan.
float spiral(vec2 q){
  float rt = length(q);
  if (rt < 1.02 || rt > 2.4) return 0.0;
  float ang = atan(q.y, q.x);
  float x = rt - 1.0;
  float armA = pow(0.5 + 0.5 * cos(ang * 3.0 - x * 5.0 + t * 0.7), 3.0);
  float armB = pow(0.5 + 0.5 * cos(ang * 5.0 + x * 6.5 - t * 0.5), 5.0) * 0.6;
  float fall = exp(-x * 1.3) * smoothstep(0.0, 0.06, x);
  float n = 0.55 + 0.45 * noise(vec2(cos(ang) * 2.0 + x * 3.0, sin(ang) * 2.0 - t * 0.4));
  return (armA + armB) * fall * n * 1.5;
}

// Nihonjin: gerhana di belakang avatar. Cakram gelap, korona tipis, dan cincin berlian yang berputar pelan.
void eclipse(vec2 q, out float disk, out vec3 light){
  float rt = length(q);
  float ang = atan(q.y, q.x);
  float R = 1.30 + 0.01 * sin(t * 0.8);
  disk = (1.0 - smoothstep(R - 0.02, R + 0.01, rt)) * 0.9;
  float x = rt - R;
  float ring = exp(-x * x * 600.0);
  float glow = exp(-max(x, 0.0) * 4.5) * smoothstep(-0.05, 0.03, x) * 0.5;
  vec2 dir = q / max(rt, 0.001);
  float stream = noise(dir * 2.6 + vec2(t * 0.08, 0.0)) * 0.6 + noise(dir * 6.0 - vec2(t * 0.12, 0.0)) * 0.4;
  float streamers = smoothstep(0.35, 0.85, stream) * exp(-max(x, 0.0) * 2.2) * smoothstep(0.0, 0.04, x);
  float a0 = t * 0.22 + 2.2;
  vec2 dp = q - vec2(cos(a0), sin(a0)) * R;
  float diamond = exp(-dot(dp, dp) * 260.0) * 1.4 + cross4(dp * 1.4, 1.0) * 0.9 + exp(-dot(dp, dp) * 12.0) * 0.25;
  float da = wrapA(ang - a0);
  ring *= 0.55 + 0.9 * exp(-da * da * 2.0);
  vec3 warm = mix(c3, vec3(1.0), 0.7);
  light = warm * (ring * 0.9 + glow * 0.6 + streamers * 0.7 + diamond);
}

void main(){
  // Satuan: 1.0 = jari-jari bingkai, pusat di tengah foto, y ke atas.
  vec2 q = v * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(vec2(q.x, q.y * (q.y > 0.0 ? pick(0.56, 0.72, 0.85) : 1.1)));

  // Pudar melingkar, nol sebelum tepi kanvas: tidak ada garis kotak.
  float mq = length(vec2(q.x, q.y * (q.y > 0.0 ? pick(mix(0.9, 0.8, tall), mix(0.95, 0.85, tall), mix(0.95, 0.85, tall)) : 1.2)));
  // Light punya sayap dan sinar panjang: masknya lebih lebar supaya tidak terpotong.
  float mqMask;
  if (theme > 3.5) mqMask = smoothstep(1.5, 2.25, mq);
  else if (theme > 2.5) mqMask = smoothstep(1.4, 2.1, mq);
  else if (theme < 0.5) mqMask = smoothstep(1.35, 2.15, mq);
  else if (theme < 1.5) mqMask = smoothstep(1.55, 2.25, mq);
  else mqMask = smoothstep(1.6, 2.2, mq);
  float mask = (1.0 - mqMask) * (1.0 - smoothstep(0.88, 1.0, max(abs(v.x), abs(v.y))));
  float breath = 0.92 + 0.08 * sin(t * 2.3) + 0.04 * sin(t * 5.1 + 1.7);

  vec3 col;
  float a;

  if (theme > 3.5) {
    // Cyber: aura neon aditif dengan tone map lembut (sama seperti light/circle).
    vec3 hc = cyberAura(q) * (mask * power * breath);
    vec3 tm = 1.0 - exp(-hc * 1.12);
    a = max(tm.r, max(tm.g, tm.b));
    col = tm / (max(a, 0.001) * 1.25);
  } else if (theme > 2.5) {
    // Circle: lingkaran sihir, di-tonemap lembut seperti light
    vec3 hc = haloCircle(q) * (mask * power * breath);
    vec3 tm = 1.0 - exp(-hc * 1.15);
    a = max(tm.r, max(tm.g, tm.b));
    col = tm / (max(a, 0.001) * 1.25);
  } else if (theme > 0.5 && theme < 1.5) {
    // Light: cahaya aditif, di-tonemap lembut supaya inti memutih tanpa clipping kasar
    vec3 hc = holy(q) * (mask * power * breath);
    vec3 tm = 1.0 - exp(-hc * 1.1);
    a = max(tm.r, max(tm.g, tm.b));
    col = tm / (max(a, 0.001) * 1.25);
  } else if (theme < 0.5) {
    // Dark: api cair yang mengalir naik. Bentuknya goresan/trail lembut dengan ekor panjang
    // (medan aliran dijumlahkan dengan beberapa sampel di belakang searah gerak), bukan bidang bertepi tajam.
    float rad = max(r - 0.85, 0.0);
    float ang = atan(q.y, q.x);
    float lift = smoothstep(-0.3, 1.0, q.y);
    float fl = 0.92 + 0.06 * sin(t * 8.0 + q.x * 3.0) + 0.04 * sin(t * 15.0 + q.y * 5.0) + 0.05 * sin(t * 3.1 + q.x * 1.3);
    float nAcc = 0.0;
    float wSum = 0.0;
    for (int k = 0; k < 3; k++) {
      float fk = float(k);
      float wk = 1.0 - 0.25 * fk;
      // Koordinat aliran bergerak naik. Sampel di posisi lebih tinggi = jejak waktu sebelumnya.
      // embusan angin: api condong ke kiri-kanan makin kuat ke atas, supaya nyalanya meliuk dan tidak tegak kaku
      float gust = sin(t * 0.9 + q.y * 1.4 + fk * 0.6) * 0.08 * lift;
      vec2 fp = vec2((q.x + gust) * 1.25, (q.y + fk * 0.17) * 0.62 - t * 1.9);
      float sx = noise(fp * 1.3 + 3.1) - 0.5;
      float sy = noise(fp * 1.3 - 5.7) - 0.5;
      vec2 wp = vec2(fp.x * 3.4 + sx * (1.4 + 1.4 * lift), fp.y * 0.95 + sy * 0.6);
      nAcc += fbm(wp) * wk;
      wSum += wk;
    }
    float field = nAcc / wSum;
    float det = fbm(vec2(q.x * 5.0, q.y * 1.2 - t * 2.4));
    float riseMask = 0.55 + 0.45 * smoothstep(-0.5, 0.9, q.y);
    float body = smoothstep(0.30, 0.74, field) * exp(-rad * 1.7) * riseMask;
    float core = smoothstep(0.52, 0.86, field) * exp(-rad * 2.4) * riseMask;
    float fil = smoothstep(0.62, 0.92, det) * exp(-rad * 1.4) * riseMask;
    float hotRoot = exp(-rad * 7.5) * (0.55 + 0.45 * field);
    float T = clamp(core * 0.55 + hotRoot * 0.4 + fil * 0.2, 0.0, 1.0);
    float halo = exp(-rad * 3.2);
    float I = (halo * 0.5 + body * 0.85 + core * 0.55 + fil * 0.35) * fl * breath * mask * power;
    col = mix(c1 * 0.55, c1, smoothstep(0.0, 0.3, T));
    col = mix(col, mix(c1, c2, 0.8), smoothstep(0.22, 0.55, T));
    col = mix(col, mix(c3, vec3(1.0), 0.2), smoothstep(0.48, 0.8, T));
    col = mix(col, vec3(1.0), smoothstep(0.86, 1.0, T) * 0.5);
    float sm = smoothstep(0.45, 0.78, fbm(vec2(q.x * 2.4 + 7.0, q.y * 1.1 - t)));
    col *= 1.0 - smoke * sm * smoothstep(0.15, 0.85, rad);
    // Aura lebar di belakang api: pendar berlapis dan kerudung energi yang mengalir pelan.
    float wide = exp(-rad * 1.5) * (0.4 + 0.9 * field);
    float dome = exp(-pow(rad * 2.2, 2.0)) * (0.35 + 0.65 * field);
    float veil = pow(0.5 + 0.5 * sin(ang * 3.0 + rad * 5.0 - t * 0.9 + 2.0 * (field - 0.5)), 2.0) * exp(-rad * 1.3) * smoothstep(0.0, 0.25, rad);
    float IA = (wide * 0.36 + dome * 0.3 + veil * 0.22) * breath * mask * power;
    vec3 cA = mix(c1, c2, smoothstep(0.15, 0.95, field) * 0.8);
    col = (col * I + cA * IA) / max(I + IA, 0.0001);
    a = 1.0 - exp(-(I + IA) * 1.5);
  } else {
    float rad = max(r - 0.85, 0.0);

    // Domain warping: aliran meliuk. Cute pakai frekuensi rendah supaya gumpalannya besar dan lembut.
    vec2 p = vec2(q.x * 1.5, q.y * 0.9 - t * pick(0.9, 0.5, 0.35));
    vec2 w = vec2(fbm(p + vec2(0.0, t * 0.25)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.15, 0.0))) - 0.5;
    float body = fbm4(vec2((p.x + w.x * 1.7) * pick(1.8, 1.4, 0.9), (p.y + w.y * 1.7) * pick(1.1, 0.9, 0.7)));
    float veins = smoothstep(0.38, 0.75, fbm(vec2(q.x * 3.2 + w.x * 2.2, q.y * 1.3 - t * pick(1.5, 0.8, 0.5))));

    float halo = exp(-rad * pick(3.8, 3.2, 2.8));
    float dome = exp(-pow(rad * pick(2.6, 2.3, 2.2), 2.0));
    float bloom = exp(-rad * 1.8);
    float u = max(rad - 0.12, 0.0) * 1.5;
    float tongues = smoothstep(pick(0.45, 0.5, 0.3), pick(0.85, 0.9, 0.9), body) * exp(-u * u) * (0.6 + 0.4 * smoothstep(-0.3, 1.0, q.y));

    float I = halo * 0.75 * breath
            + dome * (0.28 + veins * pick(1.0, 0.7, 0.45))
            + tongues * pick(0.9, 0.5, 0.35)
            + bloom * 0.3 * (0.5 + body);
    I *= mask * power;

    col = mix(c1, c2, smoothstep(0.35, 0.7, noise(vec2(q.x * 1.3, q.y - t))));
    col = mix(col, c3, veins * veins * 0.6 + tongues * 0.35);
    col = mix(c1 * pick(0.7, 0.9, 1.0), col, smoothstep(0.05, 0.5, I));
    float heat = smoothstep(pick(0.7, 0.9, 0.9), pick(2.2, 2.4, 2.4), I);
    col = mix(col, mix(c3, vec3(1.0), 0.65), heat * pick(0.8, 0.5, 0.4));
    // Dark: gradasi panas. Pangkal api (dekat cincin) hampir putih, tengahnya terang, ujungnya gelap pekat.
    if (theme < 0.5) {
      float hotRoot = exp(-rad * 4.5) * (0.55 + 0.45 * body) * (0.6 + 0.4 * smoothstep(-0.2, 0.8, q.y));
      float tip = smoothstep(0.3, 1.0, rad);
      col = mix(col, c1 * 0.85, tip * 0.5);
      col = mix(col, mix(c3, vec3(1.0), 0.75), hotRoot * 0.75);
    }
    // Cute: dipastelkan ke arah putih
    col = mix(col, vec3(1.0), theme > 1.5 ? 0.25 + 0.2 * heat : 0.0);
    // Asap gelap hanya untuk dark
    col *= 1.0 - (theme < 0.5 ? smoke : 0.0) * smoothstep(0.45, 0.75, fbm(vec2(q.x * 2.4 + 7.0, q.y * 1.1 - t)));

    a = (1.0 - exp(-I * pick(1.5, 1.2, 1.1))) * pick(1.0, 1.0, 0.85);
  }

  // Ciri khas (hanya dark): 1 = api pecah, 2 = petir bercabang, 3 = gerhana,
  // 4 = percikan petir pendek, 5 = arus melingkar, 6 = tetesan lebur, 7 = lengan spiral
  float dk = 0.0, xa = 0.0;
  vec3 xr = vec3(0.0);
  if (theme < 0.5 && sig > 0.5) {
    float pw = mask * power;
    if (sig < 1.5) {
      vec2 sh = shatterField(q);
      float sa = clamp(sh.x * pw, 0.0, 1.0);
      xr = mix(mix(c1, c3, 0.6), vec3(1.0), sh.y) * sa;
      xa = sa;
    } else if (sig < 2.5) {
      vec2 lg = lightning(q);
      float la = clamp(lg.x * pw, 0.0, 1.0);
      xr = mix(vec3(0.78, 0.88, 1.0), vec3(1.0), clamp(lg.x, 0.0, 1.0) * 0.6) * la;   // putih kebiruan: kontras dengan api
      xa = la;
      a = clamp(a * (1.0 + 0.3 * lg.y), 0.0, 1.0);
    } else if (sig < 3.5) {
      float dsk;
      vec3 lt;
      eclipse(q, dsk, lt);
      dk = dsk * min(1.0, pw);
      vec3 tm = 1.0 - exp(-lt * pw * 1.2);
      xr = tm;
      xa = max(tm.r, max(tm.g, tm.b));
    } else {
      // Rank menengah: kekuatannya dinaikkan supaya efek bentuk benar-benar terlihat, bukan cuma tipis.
      float pwx = mask * mix(power, 1.0, 0.6);
      if (sig < 4.5) {
        vec2 ma = miniArc(q);
        float la = clamp(ma.x * pwx, 0.0, 1.0);
        xr = mix(c3, vec3(1.0), 0.75) * la;
        xa = la;
        a = clamp(a * (1.0 + 0.45 * ma.y), 0.0, 1.0);
      } else if (sig < 5.5) {
        float ca = clamp(currents(q) * pwx, 0.0, 1.0);
        xr = mix(c2, vec3(1.0), 0.4) * ca;
        xa = ca;
      } else if (sig < 6.5) {
        vec2 ld = lavaDrops(q);
        float la = clamp(ld.x * pwx, 0.0, 1.0);
        xr = mix(mix(c1, c3, 0.5), vec3(1.0), ld.y) * la;
        xa = la;
      } else {
        float sa = clamp(spiral(q) * pwx, 0.0, 1.0);
        xr = mix(c2, vec3(1.0), 0.3) * sa;
        xa = sa;
      }
    }
  }

  // Aksesori melayang: muncul dan hilang halus mengikuti tinggi dan jarak dari cincin
  vec3 em = vec3(0.0);
  float ea = 0.0;
  if (embers > 0.0 && theme < 2.5) {
    float s = max(r - 1.0, 0.0) * 0.9;
    float emTop = mix(2.75, 2.9, tall);
    float pm = exp(-s * s) * smoothstep(-0.4, 0.5, q.y) * (1.0 - smoothstep(emTop - 0.7, emTop, q.y)) * mask;
    vec2 mt = motes(q);
    ea = clamp(mt.x * pm * embers, 0.0, 1.0);
    vec3 base = theme < 0.5 ? mix(c1, c3, 0.6) : (theme < 1.5 ? mix(c3, vec3(1.0), 0.5) : mix(c3, c2, 0.5));
    em = mix(base, vec3(1.0), clamp(mt.y, 0.0, 1.0)) * ea;
  }

  float alpha = clamp(a + dk * (1.0 - a) + ea + xa, 0.0, 1.0);
  vec3 rgb = min(min(col * 1.25, vec3(1.0)) * a + em + xr, vec3(alpha));
  // Dither tipis supaya gradasi tidak berpita
  float dn = (hash(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.004, alpha);
  alpha = clamp(alpha + dn, 0.0, 1.0);
  rgb = clamp(rgb + dn, 0.0, alpha);
  fragColor = vec4(rgb, alpha);
}`;

// ======================================================================
// WebGL bersama + post-processing (bloom sungguhan)
// Urutan: aura digambar ke tekstur A -> bagian terang diambil dan diperkecil (B)
// -> di-blur -> diperkecil lagi dan di-blur lebih lebar (D,E) -> semua ditumpuk
// di layar dengan sedikit pergeseran warna di tepi (chromatic) seperti lensa kamera.
// ======================================================================
const BRIGHT_FS = `#version 300 es
precision mediump float;
in vec2 v;
out vec4 fragColor;
uniform sampler2D tex;
uniform vec2 px;
uniform float thr, knee;
void main(){
  vec2 uv = v * 0.5 + 0.5;
  vec4 c = 0.25 * (texture(tex, uv + px * vec2(-1.0, -1.0)) + texture(tex, uv + px * vec2(1.0, -1.0))
                 + texture(tex, uv + px * vec2(-1.0, 1.0)) + texture(tex, uv + px * vec2(1.0, 1.0)));
  float l = max(c.r, max(c.g, c.b));
  float soft = clamp(l - thr + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 0.0001);
  float k = max(soft, l - thr) / max(l, 0.0001);
  fragColor = c * k;
}`;

const BLUR_FS = `#version 300 es
precision mediump float;
in vec2 v;
out vec4 fragColor;
uniform sampler2D tex;
uniform vec2 dir;
void main(){
  vec2 uv = v * 0.5 + 0.5;
  vec4 s = texture(tex, uv) * 0.2270270270;
  s += (texture(tex, uv + dir * 1.3846153846) + texture(tex, uv - dir * 1.3846153846)) * 0.3162162162;
  s += (texture(tex, uv + dir * 3.2307692308) + texture(tex, uv - dir * 3.2307692308)) * 0.0702702703;
  fragColor = s;
}`;

const COMP_FS = `#version 300 es
precision mediump float;
in vec2 v;
out vec4 fragColor;
uniform sampler2D scene, b1, b2;
uniform float k1, k2, ca;
void main(){
  vec2 uv = v * 0.5 + 0.5;
  vec2 d = (uv - 0.5) * ca;
  vec4 sr = texture(scene, uv - d);
  vec4 sg = texture(scene, uv);
  vec4 sb = texture(scene, uv + d);
  vec3 s = vec3(sr.r, sg.g, sb.b);
  float a = max(sg.a, max(sr.a, sb.a));
  vec3 b = texture(b1, uv).rgb * k1 + texture(b2, uv).rgb * k2;
  // Glow sedikit memutih di pusat supaya terasa panas, bukan sekadar warna yang diperbesar.
  float bl = max(b.r, max(b.g, b.b));
  b = mix(b, vec3(bl), 0.22);
  vec3 rgb = s + b;
  float alpha = clamp(a + bl * 0.9, 0.0, 1.0);
  rgb = min(rgb, vec3(alpha));
  // Bloom ikut dipudarkan sebelum tepi kanvas supaya tidak membentuk garis kotak.
  float edgeFade = 1.0 - smoothstep(0.72, 0.96, max(abs(v.x), abs(v.y)));
  rgb *= edgeFade;
  alpha *= edgeFade;
  fragColor = vec4(rgb, alpha);
}`;

type Tgt = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type Rig = { A: Tgt; B: Tgt; C: Tgt; D: Tgt; E: Tgt };
type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Progs = { scene: Prog; bright: Prog | null; blur: Prog | null; comp: Prog | null };

let gl: WebGL2RenderingContext | null = null;
let failed = false;
let progs: Progs | null = null;
const rigs = new Map<number, Rig>();

function makeProg(ctx: WebGL2RenderingContext, vs: string, fs: string, names: string[]): Prog | null {
  const p = ctx.createProgram();
  if (!p) return null;
  for (const [type, src] of [[ctx.VERTEX_SHADER, vs], [ctx.FRAGMENT_SHADER, fs]] as const) {
    const sh = ctx.createShader(type)!;
    ctx.shaderSource(sh, src);
    ctx.compileShader(sh);
    if (!ctx.getShaderParameter(sh, ctx.COMPILE_STATUS)) {
      console.warn("[AuraCanvas] shader gagal:", ctx.getShaderInfoLog(sh));
      return null;
    }
    ctx.attachShader(p, sh);
  }
  ctx.bindAttribLocation(p, 0, "p");
  ctx.linkProgram(p);
  if (!ctx.getProgramParameter(p, ctx.LINK_STATUS)) return null;
  return { p, u: Object.fromEntries(names.map((n) => [n, ctx.getUniformLocation(p, n)])) };
}

function init() {
  if (gl || failed) return gl;
  const ctx = document.createElement("canvas").getContext("webgl2", { alpha: true, premultipliedAlpha: true, depth: false, stencil: false, antialias: false });
  if (!ctx) { failed = true; return null; }
  const scene = makeProg(ctx, VS, FS, ["c1", "c2", "c3", "t", "power", "smoke", "embers", "theme", "grade", "tall", "sig"]);
  if (!scene) { failed = true; return null; }
  progs = {
    scene,
    bright: makeProg(ctx, VS, BRIGHT_FS, ["tex", "px", "thr", "knee"]),
    blur: makeProg(ctx, VS, BLUR_FS, ["tex", "dir"]),
    comp: makeProg(ctx, VS, COMP_FS, ["scene", "b1", "b2", "k1", "k2", "ca"]),
  };
  ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer());
  ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
  ctx.enableVertexAttribArray(0);
  ctx.vertexAttribPointer(0, 2, ctx.FLOAT, false, 0, 0);
  ctx.disable(ctx.BLEND);
  ctx.canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    gl = null;
    progs = null;
    rigs.clear();
  });
  gl = ctx;
  return gl;
}

function makeTarget(ctx: WebGL2RenderingContext, w: number, h: number): Tgt | null {
  const tex = ctx.createTexture();
  const fbo = ctx.createFramebuffer();
  if (!tex || !fbo) return null;
  ctx.bindTexture(ctx.TEXTURE_2D, tex);
  ctx.texImage2D(ctx.TEXTURE_2D, 0, ctx.RGBA, w, h, 0, ctx.RGBA, ctx.UNSIGNED_BYTE, null);
  ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.LINEAR);
  ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.LINEAR);
  ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
  ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
  ctx.bindFramebuffer(ctx.FRAMEBUFFER, fbo);
  ctx.framebufferTexture2D(ctx.FRAMEBUFFER, ctx.COLOR_ATTACHMENT0, ctx.TEXTURE_2D, tex, 0);
  const ok = ctx.checkFramebufferStatus(ctx.FRAMEBUFFER) === ctx.FRAMEBUFFER_COMPLETE;
  ctx.bindFramebuffer(ctx.FRAMEBUFFER, null);
  ctx.bindTexture(ctx.TEXTURE_2D, null);
  return ok ? { tex, fbo, w, h } : null;
}

function freeRig(ctx: WebGL2RenderingContext, r: Rig) {
  for (const t of [r.A, r.B, r.C, r.D, r.E]) {
    ctx.deleteTexture(t.tex);
    ctx.deleteFramebuffer(t.fbo);
  }
}

function getRig(ctx: WebGL2RenderingContext, size: number): Rig | null {
  const known = rigs.get(size);
  if (known) return known;
  if (rigs.size >= 6) {
    const oldest = rigs.keys().next().value as number;
    freeRig(ctx, rigs.get(oldest)!);
    rigs.delete(oldest);
  }
  const q = Math.max(8, Math.round(size / 4));
  const e = Math.max(4, Math.round(size / 8));
  const A = makeTarget(ctx, size, size);
  const B = makeTarget(ctx, q, q);
  const C = makeTarget(ctx, q, q);
  const D = makeTarget(ctx, e, e);
  const E = makeTarget(ctx, e, e);
  if (!A || !B || !C || !D || !E) return null;
  const rig = { A, B, C, D, E };
  rigs.set(size, rig);
  return rig;
}

function pass(ctx: WebGL2RenderingContext, prog: Prog, to: Tgt | null, vp: [number, number, number, number], inputs: WebGLTexture[], set: (u: Prog["u"]) => void) {
  ctx.bindFramebuffer(ctx.FRAMEBUFFER, to ? to.fbo : null);
  ctx.viewport(vp[0], vp[1], vp[2], vp[3]);
  ctx.useProgram(prog.p);
  inputs.forEach((tx, i) => {
    ctx.activeTexture(ctx.TEXTURE0 + i);
    ctx.bindTexture(ctx.TEXTURE_2D, tx);
  });
  set(prog.u);
  ctx.drawArrays(ctx.TRIANGLES, 0, 3);
}

/** Kekuatan bloom per tema. thr = batas terang yang ikut menyala; k1 = glow rapat; k2 = glow lebar; ca = pergeseran warna di tepi. */
const BLOOM: Record<Theme, { thr: number; k1: number; k2: number; ca: number }> = {
  dark: { thr: 0.46, k1: 0.55, k2: 0.6, ca: 0.004 },
  light: { thr: 0.62, k1: 0.34, k2: 0.5, ca: 0.003 },
  cute: { thr: 0.46, k1: 0.55, k2: 0.7, ca: 0.0015 },
  circle: { thr: 0.42, k1: 0.75, k2: 0.9, ca: 0.003 },
  cyber: { thr: 0.44, k1: 0.85, k2: 1.0, ca: 0.006 },
};

export type AuraFrame = {
  rgb: number[][];
  t: number;
  power: number;
  smoke: number;
  embers: number;
  grade: number;
  tall: boolean;
  /** Ciri khas rank atas (lihat Props.signature). */
  sig: number;
  kind: Theme;
  /** Pengali bloom: 1 = bawaan, 0 = mati. */
  bloom: number;
  /** Waktu nyata (detik) untuk lapisan FX. */
  tf: number;
  /** Rank untuk FX (0 = mati). */
  tier: number;
  /** Kualitas FX 0..1. */
  fx: number;
};

/**
 * Menggambar satu frame aura (dengan bloom) dan mengembalikan kanvas WebGL bersama.
 * Gambarnya ada di pojok kiri-atas berukuran size x size. null = WebGL tidak tersedia.
 */
export function renderAuraGL(size: number, f: AuraFrame): HTMLCanvasElement | null {
  const g = init();
  if (!g || g.isContextLost() || !progs) return null;
  const out = g.canvas as HTMLCanvasElement;
  if (out.width < size || out.height < size) {
    out.width = out.height = Math.max(out.width, out.height, size);
  }
  const { scene, bright, blur, comp } = progs;
  const rig = f.bloom > 0 && bright && blur && comp ? getRig(g, size) : null;

  const setScene = (u: Prog["u"]) => {
    (["c1", "c2", "c3"] as const).forEach((n, i) => g.uniform3f(u[n], f.rgb[i][0], f.rgb[i][1], f.rgb[i][2]));
    g.uniform1f(u.t, f.t % 640);
    g.uniform1f(u.power, f.power);
    g.uniform1f(u.smoke, f.smoke);
    g.uniform1f(u.embers, f.embers);
    g.uniform1f(u.grade, f.grade);
    g.uniform1f(u.tall, f.tall ? 1 : 0);
    g.uniform1f(u.sig, f.sig);
    g.uniform1f(u.theme, THEME_ID[f.kind]);
  };
  const screen: [number, number, number, number] = [0, out.height - size, size, size];

  if (!rig) {
    // Tanpa bloom (atau perangkat tidak mendukung): gambar langsung ke layar.
    pass(g, scene, null, screen, [], setScene);
    if (f.kind === "dark" && f.tier > 0) drawFx(g, null, screen, f);
    return out;
  }

  const bl = BLOOM[f.kind];
  const { A, B, C, D, E } = rig;
  pass(g, scene, A, [0, 0, size, size], [], setScene);
  // Lapisan FX digambar ke tekstur yang sama SEBELUM bloom, jadi partikel dan shockwave ikut menyala.
  if (f.kind === "dark" && f.tier > 0) drawFx(g, A.fbo, [0, 0, size, size], f);
  pass(g, bright!, B, [0, 0, B.w, B.h], [A.tex], (u) => {
    g.uniform1i(u.tex, 0);
    g.uniform2f(u.px, 1 / size, 1 / size);
    g.uniform1f(u.thr, bl.thr);
    g.uniform1f(u.knee, 0.18);
  });
  const blurPass = (from: Tgt, to: Tgt, dx: number, dy: number) =>
    pass(g, blur!, to, [0, 0, to.w, to.h], [from.tex], (u) => {
      g.uniform1i(u.tex, 0);
      g.uniform2f(u.dir, dx / from.w, dy / from.h);
    });
  // Glow rapat (1/4 resolusi)
  blurPass(B, C, 1, 0);
  blurPass(C, B, 0, 1);
  // Glow lebar (1/8 resolusi, dua kali blur supaya sangat halus)
  blurPass(B, D, 1.5, 0);
  blurPass(D, E, 0, 1.5);
  blurPass(E, D, 1.5, 0);
  blurPass(D, E, 0, 1.5);

  pass(g, comp!, null, screen, [A.tex, B.tex, E.tex], (u) => {
    g.uniform1i(u.scene, 0);
    g.uniform1i(u.b1, 1);
    g.uniform1i(u.b2, 2);
    g.uniform1f(u.k1, bl.k1 * f.bloom);
    g.uniform1f(u.k2, bl.k2 * f.bloom);
    g.uniform1f(u.ca, bl.ca);
  });
  return out;
}

const parse = (s: string) => s.split(",").map((n) => Number(n) / 255);

export default function AuraCanvas({ colors, strength, speed = 1, smoke = 0, embers = 1, theme, grade = 0.5, tall = false, bloom = 1, signature = 0, tier = 0, fx = 1 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const previewScale = useAuraPreviewScale();
  const kindNow: Theme = theme ?? (smoke > 0 ? "dark" : "light");
  // Nilai tujuan. Loop menggeser nilai yang tampil pelan-pelan ke sini,
  // jadi aura menyala bertahap dan ganti rank tidak "klik" mendadak.
  const goal = useRef({ colors, strength, speed, smoke, embers, grade, tall, signature, kind: kindNow, bloom, tier, fx });
  const redraw = useRef<(() => void) | null>(null);
  useEffect(() => {
    goal.current = { colors, strength, speed, smoke, embers, grade, tall, signature, kind: kindNow, bloom, tier, fx };
    // Pratinjau diam / gerak dikurangi tidak punya loop: segarkan sekali saat prop berubah.
    redraw.current?.();
  }, [colors, strength, speed, smoke, embers, grade, tall, signature, kindNow, bloom, tier, fx]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = { rgb: goal.current.colors.map(parse), power: 0, smoke: 0, embers: 0, grade: goal.current.grade };
    let clock = 0;
    let fxClock = 0;
    let prev: number | null = null;
    let visible = true;

    const draw = (seconds: number) => {
      const g0 = goal.current;
      const dt = prev === null ? 0 : Math.min(0.1, Math.max(0, seconds - prev));
      prev = seconds;
      clock += dt * g0.speed * 0.6;
      // FX pakai waktu nyata supaya irama surge sama di semua rank, tidak ikut kecepatan api.
      fxClock = (fxClock + dt) % 640;
      // Bingkai diam atau gerak dikurangi: langsung ke nilai akhir, tanpa animasi nyala.
      const snap = reduced || !!canvas.closest(".rf-still");
      const k = snap ? 1 : 1 - Math.exp(-dt * 3);
      g0.colors.forEach((s, i) => {
        const to = parse(s);
        for (let j = 0; j < 3; j++) cur.rgb[i][j] += (to[j] - cur.rgb[i][j]) * k;
      });
      cur.power += (g0.strength - cur.power) * k;
      cur.smoke += (g0.smoke - cur.smoke) * k;
      cur.embers += (g0.embers - cur.embers) * k;
      cur.grade += (g0.grade - cur.grade) * k;

      const size = Math.max(1, Math.round(canvas.clientWidth * RES * getAuraRenderScale() * previewScale));
      if (canvas.width !== size) canvas.width = canvas.height = size;
      ctx.clearRect(0, 0, size, size);
      // Pratinjau diam dimulai setelah ledakan surge awal, supaya detail FX terbaca tenang.
      if (snap) fxClock = 2.2;
      const fxOn = g0.kind === "dark" && g0.tier > 0 && g0.fx > 0;
      // Denyut surge: api dasar dan bloom ikut "memompa" sesaat saat ledakan terjadi.
      const pump = fxOn ? surgeEnv(fxClock, g0.tier) : 0;
      const out = renderAuraGL(size, {
        rgb: cur.rgb,
        t: clock,
        tf: fxClock,
        tier: fxOn ? g0.tier : 0,
        fx: g0.fx,
        power: cur.power * (1 + 0.15 * pump),
        smoke: cur.smoke,
        embers: cur.embers,
        grade: cur.grade,
        tall: g0.tall,
        sig: g0.signature,
        kind: g0.kind as Theme,
        // Bloom ikut menyala bertahap bersama aura, dan dikecilkan di rank tinggi supaya detail tidak hilang jadi putih.
        bloom: ((g0.bloom * Math.min(1, cur.power)) / Math.pow(Math.max(1, cur.power), 0.8)) * (1 + 0.35 * pump),
      });
      if (!out) {
        // Cadangan tanpa WebGL: pendar diam.
        const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        glow.addColorStop(0.2, `rgba(${g0.colors[0]},${Math.min(1, cur.power * 0.6)})`);
        glow.addColorStop(0.6, `rgba(${g0.colors[0]},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);
        return;
      }
      ctx.drawImage(out, 0, 0, size, size, 0, 0, size, size);
    };

    const run = (seconds: number) => {
      if (visible && !canvas.closest(".rf-still, .rf-paused")) draw(seconds);
    };
    // Gambar awal & perubahan ukuran dijadwalkan lewat rAF agar tidak memaksa
    // layout/kompilasi shader secara sinkron saat React baru saja memasang elemen.
    let raf = 0;
    const scheduleDraw = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        draw(performance.now() / 1000);
      });
    };
    const io = new IntersectionObserver((e) => {
      visible = e[e.length - 1].isIntersecting;
      if (visible) scheduleDraw();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(scheduleDraw);
    ro.observe(canvas);
    redraw.current = scheduleDraw;
    let unregister: (() => void) | null = null;
    if (!reduced) unregister = registerAuraRunner(run);
    else scheduleDraw();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      redraw.current = null;
      unregister?.();
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const offset = `${-(SPAN - 1) * 50}%`;
  const box = { position: "absolute", left: offset, top: `${-(SPAN - 1) * 50 - LIFT * 100}%`, width: `${SPAN * 100}%`, height: `${SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" } as const;
  return <canvas ref={ref} aria-hidden style={box} />;
}