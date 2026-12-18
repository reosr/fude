"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";

type Theme = "dark" | "light" | "cute" | "circle";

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
   * Bawaan: dark kalau smoke > 0, selain itu light.
   */
  theme?: Theme;
  /** 0..1, hanya tema light: makin tinggi makin banyak bentuk (kabut -> selendang -> teratai -> lingkar suci). */
  grade?: number;
  /** Aura menjulang lebih tinggi ke atas (dipakai bingkai level tertinggi). */
  tall?: boolean;
  /** Kekuatan bloom (0 = mati). Bawaan: dark 0.5, light 0.2, cute 0. */
  bloom?: number;
};

// Kanvas 260% bingkai, digeser sedikit ke atas. Cukup lebar supaya sayap dan sinar
// panjang (light) sudah pudar sebelum mencapai tepi kanvas, jadi tidak terpotong kotak.
const SPAN = 2.6;
const LIFT = 0.2;
/** WebGL sekarang dipakai, jadi kanvas boleh penuh supaya garis tipis tetap tajam. */
const RES = 1;
const THEME_ID: Record<Theme, number> = { dark: 0, light: 1, cute: 2, circle: 3 };

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform vec3 c1, c2, c3;
uniform float t, power, smoke, embers, theme, grade, tall;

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

// Aksesori melayang per tema. x = terang, y = seberapa putih.
vec2 motes(vec2 q){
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

void main(){
  // Satuan: 1.0 = jari-jari bingkai, pusat di tengah foto, y ke atas.
  vec2 q = v * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(vec2(q.x, q.y * (q.y > 0.0 ? pick(0.66, 0.72, 0.85) : 1.1)));

  // Pudar melingkar, nol sebelum tepi kanvas: tidak ada garis kotak.
  float mq = length(vec2(q.x, q.y * (q.y > 0.0 ? mix(0.64, 0.58, tall) : 1.2)));
  // Light punya sayap dan sinar panjang: masknya lebih lebar supaya tidak terpotong.
  float mqMask = pick(smoothstep(1.2, 1.85, mq), smoothstep(1.55, 2.25, mq), theme > 2.5 ? smoothstep(1.4, 2.1, mq) : smoothstep(1.6, 2.2, mq));
  float mask = (1.0 - mqMask) * (1.0 - smoothstep(0.88, 1.0, max(abs(v.x), abs(v.y))));
  float breath = 0.92 + 0.08 * sin(t * 2.3) + 0.04 * sin(t * 5.1 + 1.7);

  vec3 col;
  float a;

  if (theme > 2.5) {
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

  // Aksesori melayang: muncul dan hilang halus mengikuti tinggi dan jarak dari cincin
  vec3 em = vec3(0.0);
  float ea = 0.0;
  if (embers > 0.0 && theme < 2.5) {
    float s = max(r - 1.0, 0.0) * 0.9;
    float emTop = mix(2.75, 2.9, tall);
    float pm = exp(-s * s) * smoothstep(-0.4, 0.5, q.y) * (1.0 - smoothstep(emTop - 0.7, emTop, q.y)) * mask;
    vec2 mt = motes(q);
    ea = clamp(mt.x * pm * embers, 0.0, 1.0);
    vec3 base = theme < 0.5 ? mix(c3, vec3(1.0), 0.4) : (theme < 1.5 ? mix(c3, vec3(1.0), 0.5) : mix(c3, c2, 0.5));
    em = mix(base, vec3(1.0), clamp(mt.y, 0.0, 1.0)) * ea;
  }

  float alpha = clamp(a + ea, 0.0, 1.0);
  vec3 rgb = min(min(col * 1.25, vec3(1.0)) * a + em, vec3(alpha));
  // Dither tipis supaya gradasi tidak berpita
  float dn = (hash(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.004, alpha);
  alpha = clamp(alpha + dn, 0.0, 1.0);
  rgb = clamp(rgb + dn, 0.0, alpha);
  gl_FragColor = vec4(rgb, alpha);
}`;

// Satu konteks WebGL untuk semua aura.
let gl: WebGLRenderingContext | null = null;
let failed = false;
let loc: Record<string, WebGLUniformLocation | null> = {};

function init() {
  if (gl || failed) return gl;
  const ctx = document.createElement("canvas").getContext("webgl");
  if (!ctx) { failed = true; return null; }
  const program = ctx.createProgram()!;
  for (const [type, src] of [[ctx.VERTEX_SHADER, VS], [ctx.FRAGMENT_SHADER, FS]] as const) {
    const sh = ctx.createShader(type)!;
    ctx.shaderSource(sh, src);
    ctx.compileShader(sh);
    ctx.attachShader(program, sh);
  }
  ctx.linkProgram(program);
  if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) { failed = true; return null; }
  ctx.useProgram(program);
  ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer());
  ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
  ctx.enableVertexAttribArray(0);
  ctx.vertexAttribPointer(0, 2, ctx.FLOAT, false, 0, 0);
  loc = Object.fromEntries(["c1", "c2", "c3", "t", "power", "smoke", "embers", "theme", "grade", "tall"].map((n) => [n, ctx.getUniformLocation(program, n)]));
  ctx.canvas.addEventListener("webglcontextlost", () => { gl = null; });
  gl = ctx;
  return gl;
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

const parse = (s: string) => s.split(",").map((n) => Number(n) / 255);

/** Bloom murah: gambar aura diperkecil lalu diperbesar oleh browser, hasilnya blur yang menyala. */
const BLOOM_DIV = 7;
/** Bloom bawaan per tema. Cute dan light sudah terang/pastel, jadi bloom membuat warnanya pucat. */
const DEFAULT_BLOOM: Record<Theme, number> = { dark: 0.5, light: 0.2, cute: 0, circle: 0 };

export default function AuraCanvas({ colors, strength, speed = 1, smoke = 0, embers = 1, theme, grade = 0.5, tall = false, bloom }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const bloomRef = useRef<HTMLCanvasElement>(null);
  const bloomAmt = bloom ?? DEFAULT_BLOOM[theme ?? (smoke > 0 ? "dark" : "light")];
  const bloomLevel = useRef(bloomAmt);
  bloomLevel.current = bloomAmt;
  // Nilai tujuan. Loop menggeser nilai yang tampil pelan-pelan ke sini,
  // jadi aura menyala bertahap dan ganti rank tidak "klik" mendadak.
  const goal = useRef({ colors, strength, speed, smoke, embers, grade, tall, kind: theme ?? (smoke > 0 ? "dark" : "light") });
  goal.current = { colors, strength, speed, smoke, embers, grade, tall, kind: theme ?? (smoke > 0 ? "dark" : "light") };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = { rgb: goal.current.colors.map(parse), power: 0, smoke: 0, embers: 0, grade: goal.current.grade };
    let clock = 0;
    let prev: number | null = null;
    let visible = true;

    const draw = (seconds: number) => {
      const g0 = goal.current;
      const dt = prev === null ? 0 : Math.min(0.1, Math.max(0, seconds - prev));
      prev = seconds;
      clock += dt * g0.speed * 0.6;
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

      const size = Math.max(1, Math.round(canvas.clientWidth * RES * getRenderScale()));
      if (canvas.width !== size) canvas.width = canvas.height = size;
      ctx.clearRect(0, 0, size, size);
      const g = init();
      if (!g || g.isContextLost()) {
        // Cadangan tanpa WebGL: pendar diam.
        const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        glow.addColorStop(0.2, `rgba(${g0.colors[0]},${Math.min(1, cur.power * 0.6)})`);
        glow.addColorStop(0.6, `rgba(${g0.colors[0]},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);
        if (bloomRef.current) bloomRef.current.style.opacity = "0";
        return;
      }
      const out = g.canvas as HTMLCanvasElement;
      if (out.width < size || out.height < size) {
        out.width = out.height = Math.max(out.width, out.height, size);
      }
      g.viewport(0, out.height - size, size, size);
      (["c1", "c2", "c3"] as const).forEach((n, i) => g.uniform3f(loc[n], cur.rgb[i][0], cur.rgb[i][1], cur.rgb[i][2]));
      g.uniform1f(loc.t, clock % 640);
      g.uniform1f(loc.power, cur.power);
      g.uniform1f(loc.smoke, cur.smoke);
      g.uniform1f(loc.embers, cur.embers);
      g.uniform1f(loc.grade, cur.grade);
      g.uniform1f(loc.tall, g0.tall ? 1 : 0);
      g.uniform1f(loc.theme, THEME_ID[g0.kind as Theme]);
      g.drawArrays(g.TRIANGLES, 0, 3);
      ctx.drawImage(out, 0, 0, size, size, 0, 0, size, size);

      // Bloom: salinan kecil dari aura; CSS memperbesarnya jadi halo lembut.
      const bc = bloomRef.current;
      const bctx = bc?.getContext("2d");
      if (bc && bctx) {
        const bs = Math.max(8, Math.round(size / BLOOM_DIV));
        if (bc.width !== bs) bc.width = bc.height = bs;
        bctx.clearRect(0, 0, bs, bs);
        bctx.imageSmoothingQuality = "high";
        bctx.drawImage(canvas, 0, 0, size, size, 0, 0, bs, bs);
        bc.style.opacity = String(Math.min(1, bloomLevel.current * Math.min(1, cur.power)));
      }
    };

    const run = (seconds: number) => {
      if (visible && !canvas.closest(".rf-still")) draw(seconds);
    };
    const io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; });
    io.observe(canvas);
    const ro = new ResizeObserver(() => draw(performance.now() / 1000));
    ro.observe(canvas);
    if (!reduced) {
      runners.add(run);
      if (!raf) raf = requestAnimationFrame(loop);
    }
    return () => {
      runners.delete(run);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const offset = `${-(SPAN - 1) * 50}%`;
  const box = { position: "absolute", left: offset, top: `${-(SPAN - 1) * 50 - LIFT * 100}%`, width: `${SPAN * 100}%`, height: `${SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" } as const;
  return (
    <>
      <canvas ref={ref} aria-hidden style={box} />
      {bloomAmt > 0 && (
        <canvas
          ref={bloomRef}
          aria-hidden
          style={{ ...box, opacity: 0, mixBlendMode: "screen", filter: "brightness(1.5) contrast(1.3) saturate(1.2)" }}
        />
      )}
    </>
  );
}