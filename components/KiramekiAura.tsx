"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

/**
 * Aura "KIRAMEKI" (煌) untuk sisi CYBER — cyberpunk Jepang modern yang megah & mewah.
 *
 * Satu pipeline WebGL2 multi-pass HDR:
 *   scene (HDR) -> partikel instanced aditif -> bright-pass -> bloom 2 tingkat
 *   -> streak anamorfik -> composite (lensa holo, refraksi shockwave, glitch slice,
 *      aberasi kromatik radial, zoom-blur saat BOOM, kilau emas, scanline, film grain,
 *      vignette, tone map).
 *
 * Lapisan scene (makin kaya seiring grade):
 *   - langit malam kota: kabut neon fbm, bokeh lampu kota, bintang redup
 *   - skyline Tokyo futuristik dua paralaks: menara berjendela menyala, trim neon,
 *     antena berkedip, menara lattice (kiri & kanan) dengan lampu puncak
 *   - jalur cahaya shinkansen/expressway melesat horizontal di sisi luar
 *   - panggung spotlight: berkas volumetrik emas & neon yang bergoyang megah
 *   - hujan glyph katakana/kanji vertikal di kolom luar (signage holo)
 *   - cincin kanji holo berputar (12 glyph, + 16 glyph emas di mythic+)
 *   - watermark kanji holografik raksasa sesuai tier (epic+)
 *   - cincin iris/aperture 18 bilah + cincin berputar + HUD tick & busur
 *   - kintsugi ring emas retak bercahaya + pulsa data (mythic+)
 *   - lembaran emas (kinpaku) & debu emas berkilau di zona luar
 *   - petir plasma, garis fokus, shockwave emas-neon saat BOOM
 *   - partikel: debu emas, hujan neon, laju cahaya, percikan ledakan
 *   - MEGA BOOM legendary tiap siklus genap: 5 shockwave, kilau kanji, zoom ekstrem
 *
 * OVERDRIVE (siklus 8 detik, SURGE_P): charge -> BOOM; mengirim --cp-surge (0..1)
 * ke root frame supaya ornamen DOM (.ki-react) ikut menyala.
 */

type Props = {
  /** Tiga warna "r,g,b": utama, aksen, panas. */
  colors: [string, string, string];
  strength: number;
  /** 0..1, naik bersama rank: lapisan baru menyala bertahap. */
  grade: number;
  speed?: number;
  /** Warna berganti pelan (pelangi). */
  prism?: boolean;
  /** Dock kecil: lapisan berat (glyph, zoom-blur) dimatikan. */
  compact?: boolean;
};

const SPAN = AURA_SPAN;
const LIFT = AURA_LIFT;

/** Periode siklus overdrive (detik). 600 habis dibagi 8 supaya mulus saat jam di-wrap. */
const SURGE_P = 8.0;
const SURGE_AT = 0.8;

/** Indeks tier tertinggi (CYBER_LOOKS.length - 1) dan tier pertama tiap rarity. Harus sama dengan CyberFrame. */
const TMAX = 13;
const T_EPIC = 5;
const T_MYTHIC = 8;
const T_LEG = 11;

/** Atlas 8x8: 40 kanji + 23 katakana + 1 simbol = 64 sel. */
const GLYPHS =
  "電脳都市東京未来光夢輝龍神夜無限金銀紅蒼月花風雷水火天翔絆魂零一二三四五六七八九十アカサタナハマヤラワキシチニヒミリギジヂビピ∞";
const CELL = 96;

const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;

const FS_HEAD = `#version 300 es
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
in vec2 v;
out vec4 fragColor;
uniform vec3 c1, c2, c3;
uniform float t, power, grade, lite, pxq;
uniform sampler2D atlas;

const float PI = 3.14159265;
const float TAU = 6.2831853;
const float SURGE_P = ${SURGE_P.toFixed(1)};
const float SURGE_AT = ${SURGE_AT.toFixed(2)};
const float TMAX = ${TMAX.toFixed(1)};
const float T_EPIC = ${T_EPIC.toFixed(1)};
const float T_MYTHIC = ${T_MYTHIC.toFixed(1)};
const float T_LEG = ${T_LEG.toFixed(1)};

float hash(vec2 p){ return fract(sin(dot(mod(p, 97.0), vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 3; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}
float sq(float x){ return x * x; }
float tube(float d, float w){ return exp(-d * d / (w * w)) + 0.2 * exp(-abs(d) / (w * 7.0)); }
float wrapA(float x){ return mod(x + PI, TAU) - PI; }
float max3(vec3 c){ return max(c.r, max(c.g, c.b)); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float tierT(){ return grade * TMAX; }
float ramp(float s){ return smoothstep(s - 1.0, s, grade * TMAX); }
float sdSeg(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// Glyph dari atlas 8x8 (kanji/katakana). lp = lokal 0..1 (y ke atas), W = lebar glyph (satuan q) untuk mip.
float glyphAt(float idx, vec2 lp, float W){
  if (lp.x < 0.0 || lp.x > 1.0 || lp.y < 0.0 || lp.y > 1.0) return 0.0;
  float lod = clamp(log2(${CELL.toFixed(1)} / max(W * pxq, 1.0)), 0.0, 5.0);
  vec2 cell = vec2(mod(idx, 8.0), floor(idx / 8.0));
  return textureLod(atlas, (cell + vec2(lp.x, 1.0 - lp.y)) / 8.0, lod).a;
}
`;

const FS_FUNCS_A = `
// ---------- Langit malam + kabut neon + bokeh lampu kota ----------
vec3 sky(vec2 q, float T, float B){
  vec3 col = mix(c2, c1, 0.35) * 0.025;
  col += mix(c2, c3, 0.3) * exp(-sq((q.y + 0.95) / 0.95)) * 0.1;
  float n1 = fbm(vec2(q.x * 0.65 + t * 0.03, q.y * 1.0 - t * 0.018));
  float n2 = fbm(vec2(q.x * 1.35 - t * 0.045 + 7.0, q.y * 1.5 + t * 0.026));
  float band = smoothstep(0.4, 0.78, n1) * smoothstep(0.28, 0.8, n2);
  col += mix(c1, c2, n2) * band * (0.15 + 0.12 * B) * smoothstep(0.2, 0.9, T);
  // bokeh lampu kota jauh
  vec2 gp = q * 3.2 + vec2(0.0, t * 0.025);
  vec2 id = floor(gp);
  vec2 f = fract(gp) - 0.5;
  float h = hash(id);
  vec2 off = (vec2(hash(id + 3.1), hash(id + 5.7)) - 0.5) * 0.5;
  float d = length(f - off);
  float bokeh = (1.0 - smoothstep(0.05, 0.2, d)) * step(0.84, h);
  vec3 bc = mix(c1, mix(c2, c3, hash(id + 9.0)), step(0.5, hash(id + 2.0)));
  col += bc * bokeh * (0.16 + 0.1 * B) * smoothstep(0.3, 1.0, T) * (0.65 + 0.35 * sin(t * 1.2 + h * 30.0));
  return col;
}

// ---------- Bintang redup (langit kota) ----------
vec3 stars(vec2 q, float T){
  vec3 L = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    vec2 p = q * (2.4 + fi * 2.1) + vec2(t * (0.01 + 0.008 * fi), -t * 0.005);
    vec2 id = floor(p);
    vec2 f = fract(p) - 0.5;
    float h = hash(id + fi * 7.1);
    vec2 off = (vec2(hash(id + 1.7), hash(id + 3.3)) - 0.5) * 0.62;
    vec2 d = f - off;
    float tw = 0.5 + 0.5 * sin(t * (1.1 + 2.8 * h) + h * 40.0);
    float core = exp(-dot(d, d) * (760.0 + 600.0 * h));
    float glint = (exp(-abs(d.x) * 120.0 - d.y * d.y * 5600.0) + exp(-abs(d.y) * 120.0 - d.x * d.x * 5600.0)) * 0.35;
    float pick = step(0.76, h);
    vec3 col = mix(c1, vec3(1.0), 0.5 + 0.35 * h);
    L += col * (core + glint) * pick * tw * (0.6 + 0.35 * fi);
  }
  return L * smoothstep(0.25, 0.9, T);
}

// ---------- Skyline Tokyo futuristik: 2 lapis gedung + jendela menyala + neon trim ----------
vec3 cityLayer(vec2 q, float L, float T, float B, float kM){
  float s = 1.9 + L * 0.62;
  float ox = L * 17.3;
  float u = (q.x + 2.75) * s + ox;
  float id = floor(u);
  float fx = fract(u);
  float h = 0.34 + 0.62 * hash(vec2(id, L * 5.3 + 1.0));
  float baseY = -1.55 + L * 0.07;
  float top = baseY + h + L * 0.16;
  float inX = smoothstep(0.0, 0.05, fx) * (1.0 - smoothstep(0.95, 1.0, fx));
  float inY = smoothstep(baseY - 0.05, baseY + 0.04, q.y) * (1.0 - smoothstep(top - 0.025, top, q.y));
  float sil = inX * inY;
  // jendela
  vec2 wf = vec2(fx, (q.y - baseY) / max(top - baseY, 0.001));
  vec2 cellW = vec2(6.0, 10.0);
  vec2 wf2 = wf * cellW;
  vec2 wc = floor(wf2);
  vec2 wfr = fract(wf2);
  float winMask = smoothstep(0.16, 0.24, wfr.x) * (1.0 - smoothstep(0.76, 0.84, wfr.x))
                * smoothstep(0.2, 0.28, wfr.y) * (1.0 - smoothstep(0.72, 0.8, wfr.y));
  float wh = hash(vec2(id * 13.1 + wc.x * 3.7, wc.y * 7.3 + L * 2.0));
  float lit = step(0.56 - 0.009 * T, wh) * winMask;
  float fl = 0.72 + 0.28 * sin(t * (0.9 + wh * 2.2) + wh * 40.0 + id);
  vec3 wcol = mix(c1, mix(c3, vec3(1.0, 0.82, 0.5), 0.55), step(0.7, wh));
  wcol = mix(wcol, c2, step(0.9, wh));
  vec3 col = vec3(0.022, 0.028, 0.06) * sil;
  col += wcol * lit * fl * (0.4 + 0.38 * B + 0.12 * L) * sil;
  // trim neon tepi gedung
  float edge = exp(-fx * 55.0) + exp(-(1.0 - fx) * 55.0);
  float rimTop = exp(-abs(q.y - top) * 130.0) * inX;
  col += mix(c2, c1, L) * (edge * 0.32 + rimTop * 0.3) * step(baseY, q.y) * (1.0 - smoothstep(top, top + 0.02, q.y)) * (0.5 + 0.5 * kM);
  // antena + lampu kedip
  float xc = ((id + 0.5 - ox) / s) - 2.75;
  float ax = abs(q.x - xc);
  float tall = step(0.74, hash(vec2(id, 9.1 + L)));
  float ah = top + 0.24 + 0.12 * L;
  float ant = exp(-sq(ax / 0.011)) * step(top, q.y) * (1.0 - smoothstep(ah - 0.04, ah, q.y));
  col += mix(c3, vec3(1.0), 0.4) * ant * tall * 0.45;
  float bc = exp(-sq((q.y - ah) / 0.03)) * exp(-sq(ax / 0.035)) * step(0.5, fract(t * 0.42 + id * 0.37));
  col += vec3(1.0, 0.24, 0.18) * bc * tall * 0.9;
  return col;
}

// ---------- Menara lattice (ikon kota) dengan lampu puncak ----------
vec3 latticeTower(vec2 q, float x0, float hMax, float w0, float T, float B, float kL){
  vec2 p = q - vec2(x0, -1.55);
  if (p.y < 0.0 || p.y > hMax + 0.1) return vec3(0.0);
  float k = clamp(p.y / hMax, 0.0, 1.0);
  float w = mix(w0, 0.025, pow(k, 0.72));
  float dx = abs(p.x);
  float sil = 1.0 - smoothstep(w, w + 0.012, dx);
  float diag = abs(fract(p.x * 7.0 + p.y * 5.5) - 0.5) + abs(fract(p.x * 7.0 - p.y * 5.5) - 0.5);
  float grid = 1.0 - smoothstep(0.22, 0.4, diag);
  float decks = 1.0 - smoothstep(0.1, 0.42, abs(fract(p.y * 9.0) - 0.5));
  vec3 base = mix(vec3(1.0, 0.32, 0.18), mix(c3, vec3(1.0, 0.85, 0.55), 0.5), 0.45);
  float glow = (grid * 0.52 + decks * 0.38) * sil;
  vec3 col = base * glow * (0.85 + 0.5 * B + 0.3 * kL) * (0.7 + 0.3 * sin(p.y * 4.0 - t * 1.1));
  float topL = exp(-sq(p.y - (hMax + 0.03)) * 900.0) * exp(-sq(p.x) * 2000.0);
  col += vec3(1.0, 0.36, 0.24) * topL * (0.65 + 0.35 * sin(t * 2.6)) * 2.2;
  float mask = smoothstep(1.04, 1.32, length(q));
  return col * mask * smoothstep(0.8, 2.1, T);
}

vec3 skyline(vec2 q, float T, float B, float kM, float kL){
  float on = smoothstep(0.85, 2.2, T);
  if (on < 0.002) return vec3(0.0);
  vec3 col = cityLayer(q, 0.0, T, B, kM) * 0.72 + cityLayer(q, 1.0, T, B, kM);
  col += latticeTower(q, -1.72, 1.62, 0.3, T, B, kL);
  col += latticeTower(q * vec2(-1.0, 1.0), 1.9, 1.12, 0.22, T, B, kL) * 0.75;
  return col * on;
}

// ---------- Jalur cahaya shinkansen / expressway melesat horizontal ----------
vec3 lightTrails(vec2 q, float T, float B, float kL){
  vec3 L = vec3(0.0);
  float r = length(q);
  float zone = smoothstep(1.02, 1.28, r);
  if (zone < 0.002) return L;
  float on = smoothstep(0.9, 2.3, T);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    float speed = 0.2 + 0.15 * hash(vec2(fi, 4.0));
    float lane = -1.18 + fi * 0.44 + 0.08 * sin(fi * 3.3);
    float yy = q.y - (lane + 0.05 * q.x * q.x * sign(q.x + 0.001));
    float w = 0.011 + 0.006 * hash(vec2(fi, 8.0));
    float line = exp(-sq(yy / w)) * 0.55 + exp(-sq(yy / (w * 3.2))) * 0.1;
    float u = fract((q.x * 0.3 + t * speed * dir + fi * 0.37) * 1.5);
    float head = smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.06, 0.34, u));
    float head2 = exp(-sq((u - 0.075) / 0.016));
    vec3 col = mix(c1, mix(c2, c3, 0.45), fract(fi * 0.37));
    col = mix(col, vec3(1.0, 0.86, 0.55), step(0.62, hash(vec2(fi, 11.0))) * 0.75);
    L += col * line * (head * 1.05 + head2 * 1.7) * zone * (0.58 + 0.38 * B) * on;
  }
  return L;
}

// ---------- Kinpaku: lembaran emas berkilau yang melayang ----------
vec3 goldLeaf(vec2 q, float T, float B, float kM, float kL){
  float amt = smoothstep(3.0, 7.0, T) * 0.55 + smoothstep(6.0, 11.0, T) * 0.45 * (0.65 + 0.35 * kL);
  if (amt < 0.002) return vec3(0.0);
  float scale = 5.4;
  vec2 p = rot(t * 0.035) * q * scale;
  vec2 id = floor(p);
  vec2 f = fract(p) - 0.5;
  float h = hash(id + 3.7);
  float h2 = hash(id + 8.1);
  float h3 = hash(id + 1.3);
  vec2 c = (vec2(h2, h3) - 0.5) * 0.85;
  float ang = t * (0.35 + h * 0.7) + h * TAU;
  vec2 d = rot(ang) * (f - c);
  float flake = (1.0 - smoothstep(0.07, 0.115, abs(d.x))) * (1.0 - smoothstep(0.035, 0.06, abs(d.y)));
  float glint = pow(max(sin(ang * 1.7 + h * 9.0), 0.0), 12.0);
  vec3 gold = mix(vec3(1.0, 0.78, 0.35), c3, 0.35);
  vec3 L = gold * flake * step(0.63, h) * (0.4 + glint * 1.9) * (0.55 + 0.45 * sin(t * 1.3 + h * 20.0));
  float mask = smoothstep(1.02, 1.3, length(q));
  return L * amt * mask * (0.7 + 0.5 * B);
}
`;

const FS_FUNCS_B = `
// ---------- Hujan glyph vertikal (signage holo katakana/kanji) ----------
vec3 glyphRain(vec2 q, float T, float lite){
  if (lite > 0.5) return vec3(0.0);
  float on = smoothstep(T_EPIC - 1.0, T_EPIC + 1.0, T);
  if (on < 0.001) return vec3(0.0);
  float r = length(q);
  float zone = smoothstep(1.16, 1.4, r) * (1.0 - smoothstep(2.1, 2.6, r)) * smoothstep(0.7, 1.1, abs(q.x));
  if (zone < 0.002) return vec3(0.0);
  float colW = 0.3;
  float cx = (q.x + 2.75) / colW;
  float cid = floor(cx);
  float fx = fract(cx);
  if (fx < 0.2 || fx > 0.8) return vec3(0.0);
  float spd = 1.2 + 2.0 * hash(vec2(cid, 2.0));
  float yy = (q.y + 3.0) / 0.32 + t * spd;
  float row = floor(yy);
  float fy = fract(yy);
  float colOn = step(0.45, hash(vec2(cid, 9.0)));
  float gi = floor(hash(vec2(cid, row)) * 63.0);
  float gl = glyphAt(gi, vec2((fx - 0.2) / 0.6, fy), colW * 0.6);
  float amp = smoothstep(0.0, 0.18, fy) * (1.0 - smoothstep(0.82, 1.0, fy));
  float lit = 0.35 + 0.65 * hash(vec2(cid, row + 7.0));
  vec3 col = mix(c1, c2, step(0.5, hash(vec2(cid, 4.0))));
  col = mix(col, mix(c3, vec3(1.0), 0.4), step(0.7, hash(vec2(cid, 6.0))) * 0.75);
  return col * gl * amp * lit * colOn * zone * on * 0.58;
}

// ---------- Cincin kanji holo berputar ----------
float glyphRingCol(float r, float ang, float R, float n, float rotSpeed, float S, float seed){
  float u = wrapA(ang - rotSpeed * t);
  float sec = TAU / n;
  float ci = floor((u + PI) / sec);
  float aC = -PI + (ci + 0.5) * sec;
  float lx = (u - aC) * R;
  float ly = r - R;
  float idx = floor(hash(vec2(mod(ci, n) + seed, 7.0)) * 41.0);
  vec2 lp = vec2(lx / S + 0.5, ly / S + 0.5);
  return glyphAt(idx, lp, S);
}

vec3 holoKanji(float r, float ang, float kE, float kM, float B){
  vec3 L = vec3(0.0);
  float R1 = 1.155 + 0.008 * sin(t * 0.8);
  float g1 = glyphRingCol(r, ang, R1, 12.0, 0.1, 0.125, 0.0);
  vec3 col1 = mix(c1, c3, 0.35);
  L += col1 * g1 * kE * (0.85 + 0.45 * B) * (0.72 + 0.28 * sin(ang * 6.0 - t * 2.0));
  L += col1 * exp(-sq((r - R1) / 0.085)) * 0.045 * kE;
  if (kM > 0.003) {
    float R2 = 1.285 + 0.006 * sin(t * 0.6 + 1.0);
    float g2 = glyphRingCol(r, ang, R2, 16.0, -0.075, 0.085, 13.0);
    vec3 col2 = mix(c2, c3, 0.5);
    L += col2 * g2 * kM * (0.72 + 0.42 * B) * (0.68 + 0.32 * sin(ang * 8.0 + t * 1.6));
  }
  return L;
}

// ---------- Watermark kanji holografik raksasa sesuai tier (epic+) ----------
vec3 tierCrest(vec2 q, float T, float kE, float kM, float kL, float B, float mega){
  float on = kE * 0.6 + kM * 0.4;
  if (on < 0.005) return vec3(0.0);
  vec2 p = rot(-0.1 + 0.045 * sin(t * 0.35)) * q;
  float idx = floor(hash(vec2(T, 4.2)) * 14.0);
  float S = 2.05;
  vec2 lp = vec2(p.x / S + 0.5, 0.5 - p.y / S);
  float g = glyphAt(idx, lp, S);
  float r = length(q);
  // hanya tampak di luar avatar; makin megah saat BOOM
  float zone = smoothstep(0.98, 1.22, r);
  vec3 col = mix(c3, vec3(1.0, 0.88, 0.6), 0.35);
  float pulse = 0.75 + 0.25 * sin(t * 0.7);
  return col * g * zone * on * (0.16 + 0.14 * kM + 0.12 * kL) * pulse * (0.8 + 0.7 * B + 0.5 * mega);
}

// ---------- Cincin utama: rim, iris aperture 18 bilah, HUD arcs, ticks ----------
float arcMask(float a, float n, float off, float duty){
  float f = fract(a / TAU * n + off);
  return smoothstep(0.0, 0.07, f) * (1.0 - smoothstep(duty - 0.07, duty, f));
}

vec3 holoRings(float r, float ang, float T, float B, float kM, float kL, float charge, float mega){
  vec3 L = vec3(0.0);
  // rim horizon peristiwa
  float rim = exp(-sq((r - 1.0) / 0.018));
  L += mix(c1, vec3(1.0), 0.45) * rim * (0.72 + 0.65 * B + 0.3 * kL);
  // halo lembut
  L += mix(c2, c3, 0.42) * exp(-sq((r - 1.015) / 0.06)) * 0.16 * (0.7 + 0.55 * B);
  // cincin dalam tipis di tepi avatar
  float inner = exp(-sq((r - 0.955) / 0.007));
  L += mix(c2, vec3(1.0), 0.3) * inner * (0.24 + 0.24 * B);
  // iris aperture 18 bilah: terbuka saat charge/BOOM
  float open = 0.028 + 0.05 * B + 0.03 * charge * charge + 0.025 * mega;
  float aI = ang + t * 0.14 + mega * 0.3;
  float nB = 18.0;
  float seg = TAU / nB;
  float bin = floor((aI + PI) / seg);
  float bf = fract((aI + PI) / seg);
  float rI = 1.088 + open + 0.01 * sin(bin * 2.7);
  float rIn = 1.03;
  float band = smoothstep(rIn, rIn + 0.012, r) * (1.0 - smoothstep(rI, rI + 0.012, r));
  float bladeGap = 1.0 - smoothstep(0.03, 0.09, min(bf, 1.0 - bf));
  float sheen = 0.2 + 0.55 * pow(0.5 + 0.5 * sin(bf * 3.1416), 2.0) * (0.6 + 0.4 * sin(t * 0.9 + bin * 0.6));
  vec3 irisCol = mix(c1, c2, 0.42);
  L += irisCol * band * (1.0 - bladeGap * 0.75) * sheen * (0.75 + 0.35 * B);
  // tepi aperture (emas di mythic+)
  float edge = exp(-sq((r - rI) / 0.0065));
  L += mix(c2, mix(c3, vec3(1.0, 0.86, 0.55), 0.55), kM) * edge * (0.42 + 0.65 * kM + 0.35 * kL) * (0.8 + 0.25 * B);
  // HUD arcs berputar
  float a1 = arcMask(ang + t * 0.06, 6.0, 0.1, 0.38);
  L += c2 * exp(-sq((r - 1.37) / 0.012)) * a1 * (0.45 + 0.3 * B);
  float a2 = arcMask(ang - t * 0.04, 9.0, 0.4, 0.22);
  L += c1 * exp(-sq((r - 1.43) / 0.008)) * a2 * (0.4 + 0.3 * B) * kM;
  // ticks telemetri 64
  float tickA = (ang + PI) / TAU * 64.0 + t * 0.02;
  float tid = floor(tickA);
  float tf = fract(tickA) - 0.5;
  float major = step(mod(tid, 8.0), 0.5);
  float tickR = mix(1.48, 1.56, major);
  float tick = (1.0 - smoothstep(0.0, 0.16, abs(tf))) * smoothstep(1.44, 1.46, r) * (1.0 - smoothstep(tickR, tickR + 0.008, r));
  L += mix(c1, c3, major * 0.6) * tick * (0.38 + 0.3 * major) * (0.7 + 0.35 * kM);
  return L;
}

// ---------- Kintsugi ring: retakan emas bercahaya + pulsa data ----------
vec3 kintsugi(float r, float ang, float kM, float kL, float B){
  if (kM < 0.003) return vec3(0.0);
  float Rj = 1.64 + 0.045 * noise(vec2(ang * 4.0, 3.0)) + 0.022 * sin(ang * 19.0 + 2.0);
  float maskA = arcMask(ang + t * 0.025, 12.0, 0.05, 0.62);
  float crack = exp(-sq((r - Rj) / 0.009)) * maskA;
  // pulsa data berjalan
  float pulse = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(ang * 6.0 - t * 2.2), 4.0);
  vec3 gold = mix(c3, vec3(1.0, 0.82, 0.45), 0.55);
  vec3 L = gold * crack * pulse * (0.7 + 0.4 * B) * kM;
  // cincin tipis putus-putus di luar
  float R2 = 1.78 + 0.01 * sin(ang * 23.0 - t * 0.6);
  float dash = step(0.25, fract(ang / TAU * 48.0 + t * 0.08));
  L += mix(c2, c3, 0.5) * exp(-sq((r - R2) / 0.007)) * dash * 0.5 * (0.6 + 0.4 * kL) * (0.7 + 0.3 * B);
  // simpul emas
  float nodes = pow(max(0.0, cos(ang * 12.0)), 40.0) * exp(-sq((r - Rj) / 0.05));
  L += mix(c3, vec3(1.0), 0.6) * nodes * 0.9 * (0.7 + 0.5 * B);
  return L;
}

// ---------- Panggung spotlight megah: berkas volumetrik emas & neon ----------
vec3 stageBeams(vec2 q, float T, float kM, float kL, float B, float mega){
  float on = smoothstep(1.8, 4.2, T);
  if (on < 0.002) return vec3(0.0);
  vec3 L = vec3(0.0);
  float cnt = 2.0 + 2.0 * kM + 2.0 * kL;
  vec2 o = vec2(0.0, 1.2);
  vec2 d = q - o;
  float len = length(d);
  float a = atan(d.x, d.y);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    if (fi >= cnt) break;
    float spread = mix(-0.98, 0.98, fi / max(cnt - 1.0, 1.0));
    float base = spread + sin(t * 0.3 + fi * 1.9) * 0.19 + sin(t * 0.13 + fi) * 0.06;
    float width = 0.02 + 0.035 * len;
    float beam = exp(-sq(wrapA(a - base) / width));
    float grad = exp(-len * 0.5) * smoothstep(0.06, 0.42, len);
    float dust = 0.68 + 0.32 * noise(vec2(a * 12.0 + fi * 3.0, len * 4.0 - t * 0.55));
    vec3 col = mix(mix(c1, c2, fract(fi * 0.41)), vec3(1.0, 0.84, 0.5), 0.22 + 0.35 * kL);
    L += col * beam * grad * dust * (0.26 + 0.2 * B + 0.16 * mega);
  }
  // gerbang cahaya vertikal di puncak
  float gate = exp(-sq(q.x / 0.045)) * smoothstep(1.02, 1.12, q.y) * (1.0 - smoothstep(2.3, 2.6, q.y)) * 0.32;
  L += mix(c3, vec3(1.0), 0.5) * gate * (0.5 + 0.4 * B + 0.3 * mega);
  // sapuan lampu samping
  float sideY = 0.22 * sin(t * 0.35);
  float sw = exp(-sq(wrapA(a - 1.25) / 0.05)) + exp(-sq(wrapA(a + 1.25) / 0.05));
  L += mix(c2, c3, 0.4) * sw * exp(-len * 0.42) * smoothstep(0.3, 0.8, len) * 0.1 * (1.0 + 0.5 * B);
  return L * on * smoothstep(1.02, 1.26, length(q)) * (0.85 + 0.25 * kM);
}

// ---------- Petir plasma dari bingkai ----------
vec3 neonArcs(float r, float ang, float B, float T){
  float on0 = smoothstep(T_EPIC - 1.0, T_EPIC + 0.6, T);
  if (on0 < 0.001 || r < 1.0) return vec3(0.0);
  vec3 acc = vec3(0.0);
  float fr = floor(t * 14.0);
  float nb = 2.0 + 2.0 * ramp(T_MYTHIC) + 2.0 * ramp(T_LEG);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    if (fi >= nb) break;
    float seed = hash(vec2(fr, fi * 7.0 + 1.0));
    float on = step(0.62 - 0.04 * nb, hash(vec2(fr, fi + 20.0))) * (0.14 + min(B, 1.4));
    float a0 = seed * TAU - PI;
    float jit = (noise(vec2(r * 7.0 + fi * 3.0, fr * 0.5)) - 0.5) * 0.9 * (r - 0.98);
    float d = abs(wrapA(ang - a0 + jit)) * r;
    float vis = smoothstep(1.0, 1.05, r) * (1.0 - smoothstep(1.4 + 0.8 * seed, 2.0 + 0.7 * seed, r));
    vec3 col = mix(mix(c1, c3, 0.35), vec3(1.0), 0.55);
    acc += col * tube(d, 0.006) * vis * on;
  }
  return acc * on0 * 1.35;
}

// ---------- Shockwave emas-neon saat BOOM ----------
vec3 shockwaves(float r, float ang, float bt, float kM, float kL, float mega){
  if (bt < 0.0 || bt > 2.6) return vec3(0.0);
  vec3 L = vec3(0.0);
  float N = 2.0 + kM + kL + mega * 2.0;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    if (fi >= N) break;
    float R = 1.02 + (0.72 + 0.42 * fi + 0.45 * mega) * (1.0 - exp(-bt * (2.0 - 0.22 * fi)));
    float w = 0.016 + 0.05 * bt + 0.01 * fi;
    float ring = exp(-sq((r - R) / w));
    float jag = 0.72 + 0.28 * noise(vec2(ang * 7.0 + fi * 2.0, r * 3.0 - bt * 2.0));
    float fade = exp(-bt * (2.4 - 0.3 * fi));
    vec3 col = mix(mix(c1, c2, mod(fi, 2.0)), mix(c3, vec3(1.0, 0.85, 0.5), 0.4), 0.3 + 0.25 * fi / max(N, 1.0));
    L += col * ring * jag * fade * (1.05 + 0.5 * mega);
  }
  return L * smoothstep(0.92, 1.0, r);
}

// ---------- Garis fokus sinematik saat charge/BOOM ----------
vec3 focusLines(float r, float ang, float bt, float sgv){
  if (bt < -1.0 || bt > 1.0 || r < 1.04) return vec3(0.0);
  float su = bt < 0.0 ? 1.0 + bt : 1.0 - bt;
  if (su < 0.0 || su > 0.95) return vec3(0.0);
  float N = 88.0;
  float fr = floor(su * 14.0);
  float a = (ang + PI) / TAU * N;
  float id = floor(a);
  float fx = fract(a) - 0.5;
  float h = hash(vec2(id, fr * 1.7 + 3.0));
  float h2 = hash(vec2(id + 11.0, fr + 5.0));
  float len = 0.3 + 1.25 * h * h;
  float r0 = 1.05 + 0.3 * h2;
  float al = (r - r0) / len;
  if (al < 0.0 || al > 1.0) return vec3(0.0);
  float w = 0.5 * (1.0 - al) * (0.35 + 0.65 * h2);
  float m = 1.0 - smoothstep(w * 0.55, w, abs(fx));
  float fade = 1.0 - smoothstep(0.3, 0.95, su);
  vec3 col = mix(mix(c1, c3, 0.4), vec3(1.0), 0.7);
  return col * m * step(0.3, h) * fade * (1.0 - al * 0.5) * sgv * 1.05;
}
`;

const FS_MAIN = `
void main(){
  vec2 q = v * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(q);
  float ang = atan(q.y, q.x);
  float T = grade * TMAX;
  float kE = ramp(T_EPIC);
  float kM = ramp(T_MYTHIC);
  float kL = ramp(T_LEG);
  float liteF = lite;
  float ph = mod(t, SURGE_P);
  float bt = ph - SURGE_AT;
  float surgeOn = smoothstep(2.5, 5.0, T);
  float charge = bt < 0.0 ? clamp(1.0 + bt / SURGE_AT, 0.0, 1.0) : 0.0;
  float boom = (bt >= 0.0 ? exp(-bt * 4.2) : 0.0) * surgeOn;
  float flash = (bt >= 0.0 ? exp(-bt * 13.0) : 0.0) * surgeOn;
  float cyc = floor(t / SURGE_P);
  float mega = kL * step(0.5, mod(cyc, 2.0)) * surgeOn * (bt >= 0.0 ? exp(-bt * 1.9) : charge * charge * 0.55);
  // B ditekan supaya BOOM meledak warna-warni, bukan putih total.
  float B = min(boom + charge * charge * 0.26 * surgeOn + mega * 0.5, 0.46);
  float kick = (bt >= 0.0 ? exp(-bt * 2.2) : 0.0) * surgeOn;
  float sgv = boom + flash * 0.7;

  vec3 col = vec3(0.0);
  col += sky(q, T, B);
  col += stars(q, T) * (0.85 + 0.35 * boom) * smoothstep(1.0, 1.3, length(q));
  col += skyline(q, T, B, kM, kL);
  col += lightTrails(q, T, B, kL);
  col += stageBeams(q, T, kM, kL, B, mega);
  col += glyphRain(q, T, liteF);
  col += holoKanji(r, ang, kE, kM, B);
  col += tierCrest(q, T, kE, kM, kL, B, mega);
  col += holoRings(r, ang, T, B, kM, kL, charge, mega);
  col += kintsugi(r, ang, kM, kL, B);
  col += goldLeaf(q, T, B, kM, kL);
  col += neonArcs(r, ang, B, T);
  col += focusLines(r, ang, bt, sgv) * surgeOn;
  col += shockwaves(r, ang, bt, kM, kL, mega) * surgeOn;

  // kilau korona saat MEGA BOOM
  col += mix(c3, vec3(1.0, 0.9, 0.65), 0.55) * exp(-sq((r - 1.0) / 0.4)) * flash * (0.35 + 0.55 * mega);
  // cincin charge yang mengecil sebelum BOOM
  col += mix(c2, c3, 0.5) * exp(-sq((r - (1.38 - 0.34 * charge)) / 0.03)) * charge * charge * 0.55 * surgeOn * kE;

  float cube = 1.0 - smoothstep(0.86, 1.0, max(abs(v.x), abs(v.y)));
  float inner = smoothstep(0.56, 0.92, r);
  col *= cube * mix(0.48, 1.0, inner) * power * (1.0 + 0.2 * liteF);
  fragColor = vec4(max(col, 0.0), 1.0);
}
`;
const FS_SCENE = FS_HEAD + FS_FUNCS_A + FS_FUNCS_B + FS_MAIN;

const PART_VS = `#version 300 es
precision highp float;
in vec4 sd;
in vec2 cn;
uniform float t, uPower, uGrade, uBoom, uMega, uCharge, uLite, uSurge;
uniform vec3 c1, c2, c3;
out vec2 vUv;
out vec2 vQ;
out vec4 vCol;
out float vKind;
out float vType;

const float TAU = 6.2831853;
const float SPAN = ${SPAN.toFixed(2)};
const float LIFT2 = ${(LIFT * 2).toFixed(2)};
const float SURGE_P = ${SURGE_P.toFixed(1)};
const float SURGE_AT = ${SURGE_AT.toFixed(2)};

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main(){
  float g = clamp(uGrade, 0.0, 1.0);
  float kind = sd.x;
  vec2 pos = vec2(0.0);
  vec2 size = vec2(0.02);
  vec3 col = mix(c1, c2, sd.y);
  float alpha = 0.0;
  float glint = 0.0;
  float typ = 0.0;

  if (kind < 0.40) {
    // debu emas / kinpaku melayang di zona luar
    float dir = mod(sd.y, 2.0) < 1.0 ? 1.0 : -1.0;
    float a = sd.z * TAU + t * (0.05 + 0.1 * sd.y) * dir;
    float R = 1.06 + 1.95 * pow(sd.w, 0.7);
    pos = rot(sd.y * 1.1) * vec2(cos(a) * R, sin(a) * R * 0.84);
    pos.y += sin(t * 0.55 + sd.z * 20.0) * 0.06;
    float sz = 0.011 + 0.026 * sd.w;
    size = vec2(sz * 1.5, sz);
    typ = 0.0;
    col = mix(vec3(1.0, 0.8, 0.4), c3, 0.35);
    float tw = 0.5 + 0.5 * sin(t * (2.0 + 4.0 * sd.w) + sd.z * 50.0);
    alpha = tw * (0.45 + 0.4 * g) * (1.0 + 0.5 * uBoom);
    glint = 0.8;
  } else if (kind < 0.68) {
    // hujan neon vertikal
    float sp = 1.5 + 2.4 * sd.w;
    float y = 2.7 - mod(t * sp + sd.y * 5.4, 5.4);
    float x = (sd.z - 0.5) * 5.2;
    pos = vec2(x + 0.12 * sin(t * 0.6 + sd.y * 7.0), y);
    size = vec2(0.006 + 0.005 * sd.y, 0.05 + 0.075 * sd.w);
    typ = 1.0;
    col = mix(c1, c3, 0.35);
    alpha = 0.36 * (0.6 + 0.4 * g);
    glint = 0.0;
  } else if (kind < 0.88) {
    // laju cahaya shinkansen horizontal
    float sp = 1.3 + 1.9 * sd.w;
    float dir = mod(sd.y, 2.0) < 1.0 ? 1.0 : -1.0;
    float x = dir * (mod(t * sp + sd.z * 6.4, 6.4) - 3.2);
    float y = -1.3 + sd.w * 2.6 + 0.05 * sin(t * 0.4 + sd.z * 9.0);
    pos = vec2(x, y);
    size = vec2(0.11 + 0.22 * sd.y, 0.0045 + 0.0035 * sd.z);
    typ = 2.0;
    col = mix(c2, mix(c3, vec3(1.0, 0.86, 0.55), 0.45), sd.y);
    alpha = 0.5 * (0.55 + 0.45 * g);
    glint = 0.15;
  } else {
    // percikan emas-neon saat BOOM
    float bu = (mod(t, SURGE_P) - SURGE_AT) / (1.5 + 1.0 * sd.w);
    float alive = step(0.0, bu) * (1.0 - step(1.0, bu)) * uSurge;
    float a = sd.y * TAU;
    float R = 1.0 + (0.45 + 2.0 * sd.z) * (1.0 - exp(-max(bu, 0.0) * 3.0)) * (1.0 + 0.5 * uMega);
    pos = vec2(cos(a), sin(a) * 0.92) * R;
    float sz = (0.014 + 0.026 * sd.w) * (1.25 - 0.5 * clamp(bu, 0.0, 1.0)) * (0.85 + 0.4 * uMega);
    size = vec2(sz);
    typ = 3.0;
    col = mix(c3, vec3(1.0, 0.86, 0.5), step(0.5, sd.z));
    float fade = pow(max(1.0 - clamp(bu, 0.0, 1.0), 0.0), 1.3) * alive;
    alpha = fade * (0.9 + 0.65 * uMega);
    glint = 1.0;
  }

  // charge: partikel tertarik masuk sedikit
  pos *= 1.0 - 0.04 * uCharge * uCharge;
  alpha *= (1.0 + 0.5 * uBoom);
  vec2 off = cn * 2.0 - 1.0;
  vec2 qq = pos + off * size;
  gl_Position = vec4(qq.x / SPAN, (qq.y - LIFT2) / SPAN, 0.0, 1.0);
  vUv = off;
  vQ = pos;
  vKind = glint;
  vType = typ;
  vCol = vec4(col, alpha * (0.75 + 0.35 * uPower) * (1.0 - 0.35 * uLite));
}`;

const PART_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vQ;
in vec4 vCol;
in float vKind;
in float vType;
out vec4 fragColor;
void main(){
  vec2 p = vUv;
  float m;
  if (vType > 0.5 && vType < 1.5) {
    m = exp(-p.x * p.x * 4.5) * exp(-p.y * p.y * 1.4);
  } else if (vType > 1.5 && vType < 2.5) {
    m = exp(-p.x * p.x * 1.5) * exp(-p.y * p.y * 4.5);
  } else {
    float d = dot(p, p);
    float core = exp(-d * 11.0);
    float halo = exp(-d * 2.4) * 0.32;
    float ax = abs(p.x), ay = abs(p.y);
    float cross = exp(-ax * 14.0 - ay * ay * 140.0) + exp(-ay * 14.0 - ax * ax * 140.0);
    m = core + halo + cross * vKind * 0.85;
  }
  m *= 1.0 - smoothstep(0.72, 1.0, length(p));
  // jaga avatar tetap bersih: partikel hanya di luar lingkaran frame
  m *= smoothstep(0.96, 1.12, length(vQ));
  vec3 col = mix(vCol.rgb, vec3(1.0), m * 0.35);
  float al = clamp(m, 0.0, 1.5) * vCol.a;
  fragColor = vec4(col * al, al);
}`;

const BRIGHT_FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 fragColor;
uniform sampler2D tex;
uniform vec2 uTexel;
uniform float uThr, uKnee;
void main(){
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec3 c = texture(tex, uv).rgb;
  float lum = max(c.r, max(c.g, c.b));
  float w = smoothstep(uThr, uThr + uKnee, lum);
  fragColor = vec4(c * w, 1.0);
}`;

const BLUR_FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 fragColor;
uniform sampler2D tex;
uniform vec2 uUv;
uniform vec2 uOff;
void main(){
  vec2 uv = gl_FragCoord.xy * uUv;
  vec3 s = texture(tex, uv).rgb * 0.227027;
  s += (texture(tex, uv + uOff * 1.3846).rgb + texture(tex, uv - uOff * 1.3846).rgb) * 0.316216;
  s += (texture(tex, uv + uOff * 3.2308).rgb + texture(tex, uv - uOff * 3.2308).rgb) * 0.070270;
  fragColor = vec4(s, 1.0);
}`;

const COMP_FS = `#version 300 es
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
in vec2 v; out vec4 fragColor;
uniform sampler2D scene, bloomA, bloomC, streak;
uniform float t, size, power, boom, flash, mega, charge, lite, surgeOn;
uniform vec3 c1, c2, c3;

float hash(vec2 p){ return fract(sin(dot(mod(p, 61.0), vec2(12.9898, 78.233))) * 43758.5453); }
float sq(float x){ return x * x; }
float max3(vec3 c){ return max(c.r, max(c.g, c.b)); }
float wrapA(float x){ return mod(x + 3.14159265, 6.2831853) - 3.14159265; }

void main(){
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = uv * 2.0 - 1.0;
  vec2 q = p * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(q);
  vec2 dir = q / max(r, 0.001);

  // --- Lensa holo: ruang membengkok di sekitar rim neon ---
  float lens = exp(-sq((r - 1.14) / 0.28));
  vec2 bq = q - dir * lens * (0.038 + 0.028 * boom + 0.02 * charge * charge * surgeOn);
  // --- Refraksi shockwave: cincin memuai membelokkan citra ---
  float bt = mod(t, ${SURGE_P.toFixed(1)}) - ${SURGE_AT.toFixed(2)};
  float waveR = 1.02 + 1.25 * (1.0 - exp(-max(bt, 0.0) * 2.4));
  float wave = (bt >= 0.0 ? exp(-sq((r - waveR) / 0.12)) * exp(-bt * 2.0) : 0.0) * surgeOn;
  bq -= dir * wave * 0.07 * sin(r * 68.0 - bt * 21.0);
  vec2 guv = ((bq - vec2(0.0, ${(LIFT * 2).toFixed(2)})) / ${SPAN.toFixed(2)}) * 0.5 + 0.5;

  // --- Glitch slice horizontal saat BOOM ---
  float glAmt = clamp(boom * 0.75 + flash, 0.0, 1.3) * (1.0 - lite * 0.65);
  if (glAmt > 0.01) {
    float row = floor(guv.y * 28.0);
    float tick = floor(t * 22.0);
    float on = step(0.72, hash(vec2(row, tick)));
    guv.x += (hash(vec2(row, tick + 7.0)) - 0.5) * 0.08 * on * glAmt;
    float row2 = floor(guv.y * 7.0);
    guv.x += (hash(vec2(row2, tick * 0.37 + 2.0)) - 0.5) * 0.028 * glAmt;
  }

  // --- Aberasi kromatik radial ---
  vec2 cc = guv - 0.5;
  vec2 caOff = normalize(cc + 1e-5) * (0.0022 + 0.013 * flash + 0.005 * boom + 0.0035 * charge * charge * surgeOn) * (0.45 + length(cc) * 1.7);

  // --- Zoom blur radial saat BOOM / charge (lite: dimatikan) ---
  float zoom = (flash * 0.055 + boom * 0.02 + charge * charge * 0.011 * surgeOn) * (1.0 - lite) * (1.0 + 0.7 * mega);
  vec3 s;
  if (zoom > 0.0008 && lite < 0.5) {
    s = vec3(0.0);
    for (int i = 0; i < 7; i++) {
      float k = float(i) / 6.0;
      vec2 f = 0.5 + (guv - 0.5) * (1.0 - zoom * k);
      s += vec3(texture(scene, f + caOff).r, texture(scene, f).g, texture(scene, f - caOff).b);
    }
    s /= 7.0;
  } else {
    s = vec3(texture(scene, guv + caOff).r, texture(scene, guv).g, texture(scene, guv - caOff).b);
  }

  // --- Bloom 2 tingkat + streak anamorfik ---
  vec3 b1 = texture(bloomA, guv).rgb;
  vec3 b2 = texture(bloomC, guv).rgb;
  vec3 st = texture(streak, guv).rgb;
  vec3 col = s;
  col += b1 * (0.46 + 0.2 * boom + 0.16 * charge * charge * surgeOn);
  col += b2 * (0.68 + 0.3 * boom + 0.28 * mega);
  vec3 streakTint = mix(vec3(0.74, 0.92, 1.2), vec3(1.2, 0.98, 0.72), 0.35 + 0.2 * surgeOn);
  col += st * streakTint * (0.34 + 0.4 * boom + 0.3 * surgeOn);

  // --- Grid data & scanline halus ---
  vec2 gp = q * vec2(7.0, 7.0);
  vec2 gf = abs(fract(gp) - 0.5);
  float gridL = (1.0 - smoothstep(0.0, 0.035, gf.x)) + (1.0 - smoothstep(0.0, 0.035, gf.y));
  float gridMask = smoothstep(1.06, 1.4, r) * (1.0 - smoothstep(2.1, 2.6, r));
  col += mix(c1, c2, 0.4) * gridL * gridMask * (0.035 + 0.04 * boom + 0.03 * surgeOn) * (1.0 - lite * 0.5);
  col *= 1.0 - 0.045 * (1.0 - lite * 0.5) * (0.5 + 0.5 * sin(gl_FragCoord.y * 1.55));

  // --- Kilau mewah: sapuan cahaya diagonal + kilau emas ---
  float diag = wrapA((p.x + p.y) * 0.7 - t * 0.22 + 0.5);
  float sweep = exp(-sq(diag / 0.09)) * smoothstep(0.9, 1.25, r) * 0.1;
  col += mix(c3, vec3(1.0, 0.9, 0.68), 0.55) * sweep * (0.7 + 0.5 * surgeOn + 0.6 * boom);

  // --- Flash nova & korona saat MEGA BOOM ---
  col += mix(c3, vec3(1.0), 0.55) * flash * (0.2 + 0.35 * mega) * smoothstep(0.6, 1.0, r);
  col += mix(c2, vec3(1.0), 0.35) * wave * 0.32;
  // film grain sangat halus
  col += (hash(gl_FragCoord.xy + fract(t) * 91.0) - 0.5) * 0.016 * (1.0 - lite * 0.5);

  // --- Vignette persegi + tone map ---
  float edge = 1.0 - smoothstep(0.74, 0.99, max(abs(p.x), abs(p.y)));
  col *= edge;
  col = 1.0 - exp(-max(col, 0.0) * (1.0 + 0.12 * power));
  col = pow(max(col, 0.0), vec3(0.95));
  float lum = max3(col);
  float veil = smoothstep(0.98, 1.04, r) * (1.0 - smoothstep(1.42, 1.9, r)) * 0.03 * edge;
  float a = clamp(max(lum * 1.06, veil) * (1.0 + 0.25 * power), 0.0, 1.0);
  fragColor = vec4(col, a);
}`;

// ---------------------------------------------------------------------------
// Mesin WebGL2
// ---------------------------------------------------------------------------
type Prog = { p: WebGLProgram; loc: Map<string, WebGLUniformLocation | null> };
type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type TSet = { scene: Target; hA: Target; hB: Target; wA: Target; wB: Target; sA: Target; sB: Target };
type Engine = {
  gl: WebGL2RenderingContext;
  quadVAO: WebGLVertexArrayObject;
  partVAO: WebGLVertexArrayObject;
  scene: Prog;
  part: Prog;
  bright: Prog;
  blur: Prog;
  comp: Prog;
  atlas: WebGLTexture;
  hdr: boolean;
  sets: Map<string, TSet>;
};

const MAXP = 176;
let engine: Engine | null = null;
let failed = false;

function U(gl: WebGL2RenderingContext, p: Prog, n: string) {
  let l = p.loc.get(n);
  if (l === undefined) {
    l = gl.getUniformLocation(p.p, n);
    p.loc.set(n, l);
  }
  return l;
}

function buildProgram(gl: WebGL2RenderingContext, vsSrc: string, fs: string, attribs: [string, number][]): Prog | null {
  const mk = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("[KiramekiAura] shader gagal:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const vs = mk(gl.VERTEX_SHADER, vsSrc);
  const fsh = mk(gl.FRAGMENT_SHADER, fs);
  if (!vs || !fsh) return null;
  const p = gl.createProgram()!;
  gl.attachShader(p, vs);
  gl.attachShader(p, fsh);
  for (const [name, loc] of attribs) gl.bindAttribLocation(p, loc, name);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.warn("[KiramekiAura] link gagal:", gl.getProgramInfoLog(p));
    return null;
  }
  return { p, loc: new Map() };
}

function makeTarget(gl: WebGL2RenderingContext, w: number, h: number, hdr: boolean): Target | null {
  const tex = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!tex || !fbo) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  if (hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    return null;
  }
  return { tex, fbo, w, h };
}

function buildAtlas(gl: WebGL2RenderingContext): WebGLTexture {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 8 * CELL;
  const c = cv.getContext("2d")!;
  c.clearRect(0, 0, cv.width, cv.height);
  c.font = '700 58px "Yu Gothic UI","Yu Gothic","Meiryo","Noto Sans JP","MS Gothic",sans-serif';
  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.textBaseline = "middle";
  Array.from(GLYPHS).forEach((ch, i) => {
    const x = (i % 8) * CELL + CELL / 2;
    const y = Math.floor(i / 8) * CELL + CELL / 2 + 3;
    c.fillText(ch, x, y);
  });
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function init(): Engine | null {
  if (engine || failed) return engine;
  const gl = document.createElement("canvas").getContext("webgl2", {
    antialias: false,
    depth: false,
    alpha: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) {
    failed = true;
    return null;
  }
  const scene = buildProgram(gl, VS, FS_SCENE, [["p", 0]]);
  const part = buildProgram(gl, PART_VS, PART_FS, [["sd", 1], ["cn", 2]]);
  const bright = buildProgram(gl, VS, BRIGHT_FS, [["p", 0]]);
  const blur = buildProgram(gl, VS, BLUR_FS, [["p", 0]]);
  const comp = buildProgram(gl, VS, COMP_FS, [["p", 0]]);
  if (!scene || !part || !bright || !blur || !comp) {
    failed = true;
    return null;
  }
  // HDR (RGBA16F) kalau GPU mendukung render target half-float; kalau tidak pakai RGBA8.
  let hdr = false;
  if (gl.getExtension("EXT_color_buffer_float")) {
    const test = makeTarget(gl, 4, 4, true);
    if (test) {
      hdr = true;
      gl.deleteFramebuffer(test.fbo);
      gl.deleteTexture(test.tex);
    }
  }
  // Quad layar penuh (atribut 0 = p)
  const quadVAO = gl.createVertexArray()!;
  gl.bindVertexArray(quadVAO);
  const qb = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // Partikel (atribut 1 = seed, atribut 2 = corner)
  const partVAO = gl.createVertexArray()!;
  gl.bindVertexArray(partVAO);
  const pb = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, pb);
  const corners: [number, number][] = [[0, -1], [1, -1], [0, 1], [0, 1], [1, -1], [1, 1]];
  const data = new Float32Array(MAXP * 6 * 6);
  const rand = rng(0x6b697261);
  let o = 0;
  for (let i = 0; i < MAXP; i++) {
    const s = [rand(), rand(), rand(), rand()];
    for (const [cx, cy] of corners) {
      data[o++] = s[0];
      data[o++] = s[1];
      data[o++] = s[2];
      data[o++] = s[3];
      data[o++] = cx;
      data[o++] = cy;
    }
  }
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 24, 16);
  gl.bindVertexArray(null);

  const atlas = buildAtlas(gl);

  const cv = gl.canvas;
  cv.addEventListener("webglcontextlost", (ev) => {
    ev.preventDefault();
    engine = null;
  });

  engine = { gl, quadVAO, partVAO, scene, part, bright, blur, comp, atlas, hdr, sets: new Map() };
  return engine;
}

function killSet(gl: WebGL2RenderingContext, s: TSet) {
  for (const t of [s.scene, s.hA, s.hB, s.wA, s.wB, s.sA, s.sB]) {
    gl.deleteTexture(t.tex);
    gl.deleteFramebuffer(t.fbo);
  }
}

function getSet(gl: WebGL2RenderingContext, e: Engine, size: number): TSet | null {
  const key = String(size);
  const hit = e.sets.get(key);
  if (hit) return hit;
  if (e.sets.size >= 2) {
    const oldest = e.sets.keys().next().value as string | undefined;
    if (oldest !== undefined) {
      const s = e.sets.get(oldest);
      if (s) killSet(gl, s);
      e.sets.delete(oldest);
    }
  }
  const half = Math.max(2, Math.floor(size / 2));
  const qtr = Math.max(2, Math.floor(size / 4));
  const mk = (w: number, h: number) => makeTarget(gl, w, h, e.hdr);
  const scene = mk(size, size);
  const hA = mk(half, half);
  const hB = mk(half, half);
  const wA = mk(qtr, qtr);
  const wB = mk(qtr, qtr);
  const sA = mk(half, half);
  const sB = mk(half, half);
  const list = [scene, hA, hB, wA, wB, sA, sB];
  if (list.some((x) => !x)) {
    for (const t of list) {
      if (t) {
        gl.deleteTexture(t.tex);
        gl.deleteFramebuffer(t.fbo);
      }
    }
    return null;
  }
  const set: TSet = { scene: scene!, hA: hA!, hB: hB!, wA: wA!, wB: wB!, sA: sA!, sB: sB! };
  e.sets.set(key, set);
  return set;
}

function bindTex(gl: WebGL2RenderingContext, unit: number, tex: WebGLTexture) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
}

export function cyberSurge(t: number): number {
  const ph = ((t % SURGE_P) + SURGE_P) % SURGE_P;
  const bt = ph - SURGE_AT;
  return bt >= 0 ? Math.exp(-bt * 4.2) : 0;
}

function renderGL(size: number, rgb: number[][], t: number, power: number, grade: number, lite: boolean): HTMLCanvasElement | null {
  const e = init();
  if (!e) return null;
  const gl = e.gl;
  if (gl.isContextLost()) return null;
  const out = gl.canvas as HTMLCanvasElement;
  if (out.width !== size || out.height !== size) {
    out.width = size;
    out.height = size;
  }
  const ts = getSet(gl, e, size);
  if (!ts) return null;

  const [c1, c2, c3] = rgb;
  const tier = grade * TMAX;
  const ss = (a: number, b: number, x: number) => {
    const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  const surgeOn = ss(2.5, 5.0, tier);
  const ph = ((t % SURGE_P) + SURGE_P) % SURGE_P;
  const bt = ph - SURGE_AT;
  const charge = bt < 0 ? Math.min(1, Math.max(0, 1 + bt / SURGE_AT)) : 0;
  const boom = (bt >= 0 ? Math.exp(-bt * 4.2) : 0) * surgeOn;
  const flash = (bt >= 0 ? Math.exp(-bt * 13) : 0) * surgeOn;
  const kL = ss(T_LEG - 1, T_LEG, tier);
  const cyc = Math.floor(t / SURGE_P);
  const mega = kL * (cyc % 2 === 1 ? 1 : 0) * surgeOn * (bt >= 0 ? Math.exp(-bt * 1.9) : charge * charge * 0.55);

  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);

  // 1. Scene HDR
  gl.bindFramebuffer(gl.FRAMEBUFFER, ts.scene.fbo);
  gl.viewport(0, 0, size, size);
  gl.useProgram(e.scene.p);
  bindTex(gl, 0, e.atlas);
  gl.uniform1i(U(gl, e.scene, "atlas"), 0);
  gl.uniform3f(U(gl, e.scene, "c1"), c1[0], c1[1], c1[2]);
  gl.uniform3f(U(gl, e.scene, "c2"), c2[0], c2[1], c2[2]);
  gl.uniform3f(U(gl, e.scene, "c3"), c3[0], c3[1], c3[2]);
  gl.uniform1f(U(gl, e.scene, "t"), t);
  gl.uniform1f(U(gl, e.scene, "power"), power);
  gl.uniform1f(U(gl, e.scene, "grade"), grade);
  gl.uniform1f(U(gl, e.scene, "lite"), lite ? 1 : 0);
  gl.uniform1f(U(gl, e.scene, "pxq"), size / SPAN);
  gl.bindVertexArray(e.quadVAO);
  gl.drawArrays(gl.TRIANGLES, 0, 6);

  // 2. Partikel instanced (aditif ke scene)
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.useProgram(e.part.p);
  gl.uniform1f(U(gl, e.part, "t"), t);
  gl.uniform1f(U(gl, e.part, "uPower"), power);
  gl.uniform1f(U(gl, e.part, "uGrade"), grade);
  gl.uniform1f(U(gl, e.part, "uBoom"), boom);
  gl.uniform1f(U(gl, e.part, "uMega"), mega);
  gl.uniform1f(U(gl, e.part, "uCharge"), charge);
  gl.uniform1f(U(gl, e.part, "uLite"), lite ? 1 : 0);
  gl.uniform1f(U(gl, e.part, "uSurge"), surgeOn);
  gl.uniform3f(U(gl, e.part, "c1"), c1[0], c1[1], c1[2]);
  gl.uniform3f(U(gl, e.part, "c2"), c2[0], c2[1], c2[2]);
  gl.uniform3f(U(gl, e.part, "c3"), c3[0], c3[1], c3[2]);
  const count = Math.max(12, Math.min(MAXP, Math.round((lite ? 0.4 : 1) * (30 + 128 * Math.min(1, Math.max(0, grade))))));
  gl.bindVertexArray(e.partVAO);
  gl.drawArrays(gl.TRIANGLES, 0, count * 6);
  gl.disable(gl.BLEND);

  // 3. Bright-pass -> bloom setengah resolusi
  gl.bindFramebuffer(gl.FRAMEBUFFER, ts.hA.fbo);
  gl.viewport(0, 0, ts.hA.w, ts.hA.h);
  gl.useProgram(e.bright.p);
  bindTex(gl, 0, ts.scene.tex);
  gl.uniform1i(U(gl, e.bright, "tex"), 0);
  gl.uniform2f(U(gl, e.bright, "uTexel"), 1 / ts.hA.w, 1 / ts.hA.h);
  gl.uniform1f(U(gl, e.bright, "uThr"), 0.58);
  gl.uniform1f(U(gl, e.bright, "uKnee"), 0.85);
  gl.bindVertexArray(e.quadVAO);
  gl.drawArrays(gl.TRIANGLES, 0, 6);

  const blurPass = (src: Target, dst: Target, dxSrc: number, dySrc: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
    gl.viewport(0, 0, dst.w, dst.h);
    gl.useProgram(e.blur.p);
    bindTex(gl, 0, src.tex);
    gl.uniform1i(U(gl, e.blur, "tex"), 0);
    gl.uniform2f(U(gl, e.blur, "uUv"), 1 / dst.w, 1 / dst.h);
    gl.uniform2f(U(gl, e.blur, "uOff"), dxSrc / src.w, dySrc / src.h);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  // 4. Bloom dekat (half): H lalu V
  blurPass(ts.hA, ts.hB, 1, 0);
  blurPass(ts.hB, ts.hA, 0, 1);
  // 5. Bloom jauh (quarter): H, V, H ekstra
  blurPass(ts.hA, ts.wA, 2.2, 0);
  blurPass(ts.wA, ts.wB, 0, 1.5);
  blurPass(ts.wB, ts.wA, 1.8, 0);
  // 6. Streak anamorfik horizontal
  blurPass(ts.hA, ts.sA, 2.4, 0);
  blurPass(ts.sA, ts.sB, 5.5, 0);

  // 7. Composite ke layar
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, size, size);
  gl.useProgram(e.comp.p);
  bindTex(gl, 0, ts.scene.tex);
  bindTex(gl, 1, ts.hA.tex);
  bindTex(gl, 2, ts.wA.tex);
  bindTex(gl, 3, ts.sB.tex);
  gl.uniform1i(U(gl, e.comp, "scene"), 0);
  gl.uniform1i(U(gl, e.comp, "bloomA"), 1);
  gl.uniform1i(U(gl, e.comp, "bloomC"), 2);
  gl.uniform1i(U(gl, e.comp, "streak"), 3);
  gl.uniform1f(U(gl, e.comp, "t"), t);
  gl.uniform1f(U(gl, e.comp, "size"), size);
  gl.uniform1f(U(gl, e.comp, "power"), power);
  gl.uniform1f(U(gl, e.comp, "boom"), boom);
  gl.uniform1f(U(gl, e.comp, "flash"), flash);
  gl.uniform1f(U(gl, e.comp, "mega"), mega);
  gl.uniform1f(U(gl, e.comp, "charge"), charge);
  gl.uniform1f(U(gl, e.comp, "lite"), lite ? 1 : 0);
  gl.uniform1f(U(gl, e.comp, "surgeOn"), surgeOn);
  gl.uniform3f(U(gl, e.comp, "c1"), c1[0], c1[1], c1[2]);
  gl.uniform3f(U(gl, e.comp, "c2"), c2[0], c2[1], c2[2]);
  gl.uniform3f(U(gl, e.comp, "c3"), c3[0], c3[1], c3[2]);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  gl.bindVertexArray(null);
  return out;
}

// ---------------------------------------------------------------------------
// Komponen React
// ---------------------------------------------------------------------------
const runners = new Set<(s: number) => void>();
let raf = 0;
function loop(now: number) {
  runners.forEach((run) => run(now / 1000));
  raf = runners.size ? requestAnimationFrame(loop) : 0;
}

function paintFallback(ctx: CanvasRenderingContext2D, size: number, g: Props, clock: number) {
  const [a, b, c] = g.colors;
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2;
  ctx.clearRect(0, 0, size, size);
  const gr = ctx.createRadialGradient(cx, cy, R * 0.34, cx, cy, R * 0.98);
  gr.addColorStop(0, `rgba(${a},0)`);
  gr.addColorStop(0.5, `rgba(${a},${(0.08 + Math.min(0.24, g.strength * 0.12)).toFixed(3)})`);
  gr.addColorStop(0.72, `rgba(${b},0.2)`);
  gr.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, size, size);
  // siluet skyline neon sederhana
  ctx.fillStyle = "rgba(4,7,15,0.85)";
  for (let i = 0; i < 9; i++) {
    const w = size * 0.06;
    const h = R * (0.16 + ((i * 37) % 11) * 0.022);
    const x = i * w * 1.15 - R * 0.05;
    const y = size - h;
    if (x > cx - R * 0.42 && x < cx + R * 0.42) continue;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = `rgba(${i % 2 ? b : a},0.5)`;
    ctx.fillRect(x, y, w, Math.max(1, size * 0.004));
    ctx.fillStyle = "rgba(4,7,15,0.85)";
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, R * (0.5 + i * 0.035), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${i % 2 ? c : b},${0.45 - i * 0.1})`;
    ctx.lineWidth = Math.max(1, R * 0.007);
    ctx.setLineDash([R * 0.12, R * 0.06]);
    ctx.lineDashOffset = clock * R * 0.02 * (i % 2 ? -1 : 1);
    ctx.stroke();
  }
  ctx.restore();
}

export default function KiramekiAura(props: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const goal = useRef(props);
  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    goal.current = props;
    redraw.current();
  });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = canvas.closest<HTMLElement>("[data-rank-side]");
    let clock = 0;
    let prev = 0;
    let visible = true;

    const draw = (s: number) => {
      const g = goal.current;
      const still = reduced || !!canvas.closest(".rf-still");
      if (still) {
        clock = 3.7;
        prev = 0;
      } else {
        clock = (clock + Math.min(0.1, prev ? s - prev : 0) * (g.speed ?? 1) * 0.78) % 600;
        prev = s;
      }
      const size = Math.min(1024, Math.max(16, Math.round(canvas.clientWidth * (getRenderScale() || 1))));
      if (canvas.width !== size) {
        canvas.width = size;
        canvas.height = size;
      }
      let rgb = g.colors.map((c) => c.split(",").map((n) => Number(n) / 255));
      // prisma: rotasi kanal halus antar warna
      if (g.prism) {
        const m = 0.5 - 0.5 * Math.cos(clock * 0.5);
        rgb = rgb.map((c) => c.map((x, i) => x + (c[(i + 1) % 3] - x) * m));
      }
      const tier = Math.round(g.grade * 13);
      const surge = still || tier < 5 ? 0 : Math.min(1.3, cyberSurge(clock)) * (tier >= 11 ? 0.78 : 1);
      root?.style.setProperty("--cp-surge", surge.toFixed(3));
      const img = renderGL(size, rgb, clock, g.strength, g.grade, !!g.compact);
      ctx.clearRect(0, 0, size, size);
      if (img) ctx.drawImage(img, 0, 0, size, size);
      else paintFallback(ctx, size, g, clock);
    };

    redraw.current = () => draw(performance.now() / 1000);
    const run = (s: number) => {
      if (visible && !canvas.closest(".rf-still") && !reduced) draw(s);
    };
    const io = new IntersectionObserver((es) => {
      visible = es[es.length - 1].isIntersecting;
    });
    const ro = new ResizeObserver(() => redraw.current());
    io.observe(canvas);
    ro.observe(canvas);
    if (!reduced) {
      runners.add(run);
      if (!raf) raf = requestAnimationFrame(loop);
    }
    return () => {
      runners.delete(run);
      io.disconnect();
      ro.disconnect();
      redraw.current = () => {};
      root?.style.removeProperty("--cp-surge");
    };
  }, []);

  const off = -(SPAN - 1) * 50;
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{
        position: "absolute",
        left: `${off}%`,
        top: `${off - LIFT * 100}%`,
        width: `${SPAN * 100}%`,
        height: `${SPAN * 100}%`,
        maxWidth: "none",
        pointerEvents: "none",
      }}
    />
  );
}

