"use client";

import { useEffect, useRef } from "react";
import { getAuraFrameInterval, getAuraRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

/**
 * Aura "KIRAMEKI" (煌) untuk sisi CYBER — cyberpunk Jepang modern yang megah & mewah.
 * Tanpa kota: panggungnya adalah mandala krisan emas (kiku) dan naga holo (Ryujin)
 * yang melingkari avatar, seperti upacara digital di kuil masa depan.
 *
 * Satu pipeline WebGL2 multi-pass HDR:
 *   scene (HDR) -> partikel instanced aditif -> bright-pass -> bloom 2 tingkat
 *   -> streak anamorfik -> composite (lensa holo, refraksi shockwave, glitch slice,
 *      aberasi kromatik radial, zoom-blur saat BOOM, star flare, kilau emas, scanline,
 *      film grain, vignette, tone map).
 *
 * Lapisan scene (makin kaya seiring grade):
 *   - latar pernis malam: kabut neon + pola asanoha heksagonal bercahaya, tanpa kota
 *   - sinar surgawi (halo) berputar yang memanjang saat charge/BOOM
 *   - kiku mandala: 16 kelopak emas + 12 neon + 8 emas dalam, mekar & berputar
 *   - Ryujin: naga holo sirkuit melingkar dengan sisik, sirip dorsal, tanduk, kumis,
 *     mata menyala, rahang menganga, dan semburan napas saat BOOM (dua naga di legendary)
 *   - kelopak sakura holo berputar + kinpaku (lembaran emas) berkilau
 *   - cincin kanji holo 2 lapis + watermark kanji raksasa per tier
 *   - cincin iris aperture 18 bilah, HUD arcs, ticks, kintsugi emas
 *   - partikel: bara emas, kelopak sakura, kilau energi mengorbit, percikan & kelopak BOOM
 *   - ledakan kanji (5-7 glyph terbang) + star flare + shockwave + garis fokus saat BOOM
 *   - MEGA BOOM legendary tiap siklus genap: dua naga, kanji ganda, zoom ekstrem
 *
 * OVERDRIVE (siklus 8 detik, SURGE_P): charge -> BOOM; mengirim --cp-surge (0..1)
 * ke root frame supaya ornamen DOM (.ki-react, .ki-zoom) ikut menyala & membesar.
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
// ---------- Latar: pernis malam + kabut neon + asanoha (pola heksagonal Jepang) ----------
vec3 backdrop(vec2 q, float T, float B){
  float r = length(q);
  vec3 col = mix(c2, c1, 0.3) * 0.035;
  col += mix(c1, c2, 0.4) * exp(-sq((r - 1.15) / 1.1)) * 0.055;
  // kabut neon bergelombang pelan
  float n1 = fbm(q * 0.7 + vec2(t * 0.04, -t * 0.03));
  float n2 = fbm(q * 1.4 + vec2(-t * 0.05 + 7.0, t * 0.035));
  float band = smoothstep(0.42, 0.8, n1) * smoothstep(0.3, 0.82, n2);
  col += mix(c1, c2, n2) * band * (0.1 + 0.1 * B) * smoothstep(0.2, 0.9, T);
  // asanoha: tiga set garis 0/60/120 derajat + simpul bintang
  vec2 ap = rot(t * 0.025) * q * 5.0;
  float l0 = abs(fract(ap.x + ap.y * 0.577) - 0.5);
  float l1 = abs(fract(ap.x - ap.y * 0.577) - 0.5);
  float l2 = abs(fract(ap.y * 1.155) - 0.5);
  float lines = (1.0 - smoothstep(0.0, 0.04, l0)) + (1.0 - smoothstep(0.0, 0.04, l1)) + (1.0 - smoothstep(0.0, 0.04, l2));
  vec2 hp = vec2(ap.x * 0.5, ap.y * 0.577);
  vec2 hc = vec2(fract(hp.x) - 0.5, fract(hp.y) - 0.5);
  float node = exp(-dot(hc, hc) * 120.0);
  vec3 gridCol = mix(c1, c3, 0.35);
  col += gridCol * (lines * 0.03 + node * 0.15) * smoothstep(1.03, 1.28, r) * (0.55 + 0.35 * B + 0.3 * smoothstep(0.3, 1.0, T));
  return col;
}

// ---------- Kinpaku: lembaran emas berkilau yang melayang ----------
vec3 goldLeaf(vec2 q, float T, float B, float kM, float kL){
  float amt = smoothstep(2.0, 6.0, T) * 0.55 + smoothstep(5.0, 11.0, T) * 0.45 * (0.65 + 0.35 * kL);
  if (amt < 0.002) return vec3(0.0);
  float scale = 5.4;
  vec2 p = rot(t * 0.05) * q * scale;
  vec2 id = floor(p);
  vec2 f = fract(p) - 0.5;
  float h = hash(id + 3.7);
  float h2 = hash(id + 8.1);
  float h3 = hash(id + 1.3);
  vec2 c = (vec2(h2, h3) - 0.5) * 0.85;
  float ang = t * (0.45 + h * 0.85) + h * TAU;
  vec2 d = rot(ang) * (f - c);
  float flake = (1.0 - smoothstep(0.07, 0.115, abs(d.x))) * (1.0 - smoothstep(0.035, 0.06, abs(d.y)));
  float glint = pow(max(sin(ang * 1.7 + h * 9.0), 0.0), 10.0);
  vec3 gold = mix(vec3(1.0, 0.78, 0.35), c3, 0.35);
  vec3 L = gold * flake * step(0.6, h) * (0.45 + glint * 2.2) * (0.55 + 0.45 * sin(t * 1.4 + h * 20.0));
  float mask = smoothstep(1.02, 1.3, length(q));
  return L * amt * mask * (0.7 + 0.5 * B);
}

// ---------- Kiku mandala: kelopak krisan emas berlapis yang mekar & berputar ----------
vec3 kikuRing(float r, float ang, float n, float rotA, float r0, float r1, float wid, vec3 colA, vec3 colB, float bright, float spin){
  float sec = TAU / n;
  float a = wrapA(ang - rotA);
  float ci = floor((a + PI) / sec);
  float ac = -PI + (ci + 0.5) * sec;
  float la = a - ac;
  float v = (r - r0) / max(r1 - r0, 0.001);
  if (v < 0.0 || v > 1.0) return vec3(0.0);
  float w = pow(sin(v * PI), 0.7) * (0.62 + 0.38 * (1.0 - v));
  float halfW = (sec * 0.5) * wid * w;
  if (halfW < 0.0008) return vec3(0.0);
  float twist = 0.16 * (v - 0.5) * spin * sin(t * 0.7 + ci * 1.7);
  float lx = (la - twist) / halfW;
  if (abs(lx) > 1.2) return vec3(0.0);
  float inside = 1.0 - smoothstep(0.86, 1.0, abs(lx));
  // garis tepi kelopak yang tajam (bukan isian putih tebal)
  float edge = exp(-sq((abs(lx) - 0.9) / 0.075));
  float rimTip = exp(-sq((v - 0.965) / 0.035)) * (1.0 - smoothstep(0.4, 0.95, abs(lx)));
  float baseGlow = exp(-sq(v / 0.14)) * inside;
  // urat sirkuit: garis tengah + cabang
  float vein = exp(-sq(lx / 0.06));
  float branch = exp(-sq((v - (0.36 + 0.24 * abs(lx))) / 0.032)) * step(0.1, abs(lx));
  float circuit = (vein * 0.65 + branch * 0.5) * inside;
  float pulse = 0.62 + 0.38 * sin(v * 7.5 - t * 3.6 + ci * 0.9);
  float flow = pow(max(0.0, sin(v * 9.0 - t * 4.4 + ci * 1.3)), 6.0) * inside;
  vec3 col = mix(colA, colB, smoothstep(0.2, 0.95, v));
  // isi tembus pandang gelap (pernis) + outline emas/neon; minim putih agar warna tetap kaya
  vec3 L = col * inside * (0.1 + 0.14 * v) * pulse;
  L += mix(colB, vec3(1.0, 0.94, 0.76), 0.25) * edge * (0.95 + 0.25 * pulse);
  L += mix(colB, vec3(1.0, 0.96, 0.82), 0.4) * rimTip;
  L += mix(col, vec3(1.0, 0.92, 0.7), 0.22) * circuit * 0.42;
  L += colA * baseGlow * 0.3;
  L += mix(colB, vec3(1.0, 0.95, 0.78), 0.3) * flow * 0.28;
  return L * bright;
}

vec3 kikuMandala(vec2 q, float T, float B, float kE, float kM, float kL, float charge, float mega){
  float on = smoothstep(0.6, 2.4, T);
  if (on < 0.002) return vec3(0.0);
  float r = length(q);
  if (r < 1.02) return vec3(0.0);
  float ang = atan(q.y, q.x);
  vec3 gold = mix(c3, vec3(1.0, 0.78, 0.36), 0.35);
  vec3 neon = mix(c1, c2, 0.45);
  float breath = 0.055 * sin(t * 1.25);
  float open = 1.0 + breath + 0.12 * B + 0.07 * mega - 0.06 * charge * charge;
  vec3 L = vec3(0.0);
  // lapis luar: 16 kelopak emas bergaris tegas
  L += kikuRing(r, ang, 16.0, t * 0.22, 1.48, (1.94 + 0.12 * mega) * open, 0.72, gold, mix(gold, neon, 0.16 + 0.16 * kM), on * (0.76 + 0.25 * kM + 0.2 * kL + 0.4 * B), 1.0);
  // lapis tengah: 12 kelopak neon, putar balik (epic+)
  L += kikuRing(r, ang, 12.0, -t * 0.32 + 0.26, 1.24, 1.68 * open, 0.68, neon, mix(gold, neon, 0.35), kE * (0.62 + 0.25 * kM + 0.25 * B), -1.0);
  // lapis dalam: 8 kelopak emas kecil (mythic+), menguncup saat charge
  L += kikuRing(r, ang, 8.0, t * 0.46 + 0.4, 1.08, (1.44 - 0.06 * charge * charge + 0.05 * mega) * open, 0.76, mix(gold, neon, 0.12), gold, kM * (0.78 + 0.3 * kL + 0.35 * B), 1.0);
  // lingkaran pangkal kelopak
  L += gold * exp(-sq((r - 1.05) / 0.008)) * 0.55 * on * (0.6 + 0.4 * B + 0.4 * kM);
  return L;
}

// ---------- Ryujin: naga holo sirkuit melingkar & berputar mengelilingi avatar ----------
vec3 dragon(vec2 q, float T, float kE, float kM, float kL, float B, float charge, float mega, float dir, float headA, float rBase, float thick, float len, float bright){
  if (bright < 0.003) return vec3(0.0);
  float r = length(q);
  if (r < 1.03) return vec3(0.0);
  float ang = atan(q.y, q.x);
  float s = mod(dir * (headA - ang), TAU);
  if (s > len + 0.1) return vec3(0.0);
  float ss = clamp(s, 0.0, len);
  float wav = sin(ss * 2.2 - t * 1.9 * dir);
  float dWav = 2.2 * cos(ss * 2.2 - t * 1.9 * dir);
  float wake = smoothstep(0.0, 0.7, ss);
  float rp = rBase + 0.17 * wav * wake + 0.17 * exp(-ss * 1.6);
  float drp = 0.17 * dWav * wake - 0.272 * exp(-ss * 1.6);
  float slope = drp / max(rp, 0.6);
  float dist = abs(r - rp) / sqrt(1.0 + slope * slope);
  float taper = pow(max(1.0 - ss / len, 0.0), 0.72);
  float th = thick * (0.26 + 0.74 * taper) * (1.0 + 0.55 * exp(-ss * 4.5));
  th *= 1.0 + 0.1 * B + 0.08 * mega;
  // badan: tepi neon + sisik sirkuit + tulang belakang emas
  float body = exp(-sq(dist / th));
  float edge = exp(-sq((dist - th * 0.86) / max(th * 0.17, 0.004)));
  float sc = 0.5 + 0.5 * sin(ss * 34.0 + (r - rp) / max(th, 0.01) * 4.0 - t * 5.0 * dir);
  float scales = pow(sc, 5.0) * body;
  float pulse = pow(0.5 + 0.5 * sin(ss * 4.6 - t * 5.5 * dir), 5.0);
  float spine = exp(-sq((r - rp + th * 0.15) / max(th * 0.18, 0.004))) * smoothstep(len * 0.62, 0.0, ss);
  vec3 cNeon = mix(c1, c2, 0.35);
  vec3 cGold = mix(c3, vec3(1.0, 0.84, 0.46), 0.5);
  vec3 col = cNeon * body * (0.16 + 0.22 * scales) * (0.7 + 0.5 * B);
  col += mix(cNeon, vec3(1.0), 0.45) * edge * (0.85 + 0.5 * B + 0.4 * pulse);
  col += cGold * spine * (0.55 + 0.7 * pulse);
  col += cGold * body * scales * 0.35 * smoothstep(0.1, 0.5, sin(ss * 17.0 + 0.6));
  // sirip dorsal: gerigi segitiga di sisi luar
  float fs = fract(ss * 26.0 / max(len, 1.0) * 1.6);
  float finLen = th * (1.15 + 0.7 * kM + 0.3 * kL);
  float finSide = r - rp - th * 0.72;
  float finH = finLen * (1.0 - abs(fs - 0.32) * 1.9);
  float finShape = step(0.0, finSide) * (1.0 - smoothstep(0.0, 1.0, finSide / max(finH, 0.002))) * step(0.02, finH);
  col += cGold * finShape * 0.55 * (0.7 + 0.5 * pulse);
  // kepala di ujung s=0
  vec2 ph = vec2(cos(headA), sin(headA)) * rp;
  vec2 tang = dir * vec2(-sin(headA), cos(headA));
  vec2 nrm = vec2(cos(headA), sin(headA));
  vec2 hp = q - ph;
  float sx = 0.30 * thick + 0.085;
  float sy = 0.24 * thick + 0.075;
  float hx = dot(hp, tang) / sx;
  float hy = dot(hp, nrm) / sy;
  float hd = sqrt(sq((hx - 0.15) * 0.82) + sq(hy * 1.12));
  float headFill = 1.0 - smoothstep(0.70, 1.02, hd);
  float headEdge = exp(-sq((hd - 0.88) / 0.1));
  col += cNeon * headFill * 0.16 + mix(cNeon, vec3(1.0), 0.5) * headEdge * (0.95 + 0.4 * B);
  // tanduk bercabang
  for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? 1.0 : -1.0;
    float hd1 = min(sdSeg(vec2(hx, hy), vec2(-0.15, sg * 0.55), vec2(-0.85, sg * 1.25)),
                    sdSeg(vec2(hx, hy), vec2(-0.85, sg * 1.25), vec2(-1.55, sg * 1.55)));
    col += cGold * tube(hd1, 0.09 + 0.02 * kM) * (0.9 + 0.3 * B);
  }
  // kumis panjang melengkung
  for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? 1.0 : -1.0;
    float wd = min(sdSeg(vec2(hx, hy), vec2(0.78, sg * 0.28), vec2(1.65, sg * 0.95)),
                   sdSeg(vec2(hx, hy), vec2(1.65, sg * 0.95), vec2(2.55, sg * 0.7)));
    col += mix(cGold, vec3(1.0), 0.3) * tube(wd, 0.055) * (0.8 + 0.5 * pulse);
  }
  // mata menyala + rahang (menyala saat charge/BOOM)
  vec2 ed = vec2(hx - 0.34, abs(hy) - 0.38);
  float eye = exp(-dot(ed, ed) * 26.0);
  col += mix(vec3(1.0, 0.92, 0.7), cGold, 0.3) * eye * (3.1 + 1.8 * B + 1.8 * charge + 2.4 * mega);
  vec2 md = vec2(hx - 0.86, hy);
  float mouth = exp(-dot(md, md) * 20.0);
  col += mix(c3, vec3(1.0), 0.45) * mouth * (1.0 + 3.0 * charge * charge + 4.2 * charge + 3.0 * mega);
  // semburan napas saat BOOM
  if (B > 0.08) {
    float bx = hx - 0.86;
    float beam = step(0.0, bx) * exp(-sq(hy / (0.16 + 0.1 * bx))) * exp(-bx * 0.55) * smoothstep(0.0, 0.1, bx);
    col += mix(cNeon, vec3(1.0), 0.55) * beam * (B * 1.6 + mega * 2.2);
  }
  return col * bright * smoothstep(1.03, 1.12, r);
}
`;

const FS_FUNCS_B = `
// ---------- Hujan glyph vertikal (talisman holo) ----------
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
  float g1 = glyphRingCol(r, ang, R1, 12.0, 0.24, 0.125, 0.0);
  vec3 col1 = mix(c1, c3, 0.35);
  L += col1 * g1 * kE * (0.85 + 0.45 * B) * (0.72 + 0.28 * sin(ang * 6.0 - t * 2.0));
  L += col1 * exp(-sq((r - R1) / 0.085)) * 0.045 * kE;
  if (kM > 0.003) {
    float R2 = 1.285 + 0.006 * sin(t * 0.6 + 1.0);
    float g2 = glyphRingCol(r, ang, R2, 16.0, -0.22, 0.085, 13.0);
    vec3 col2 = mix(c2, c3, 0.5);
    L += col2 * g2 * kM * (0.72 + 0.42 * B) * (0.68 + 0.32 * sin(ang * 8.0 + t * 1.6));
  }
  return L;
}

// ---------- Watermark kanji holografik raksasa sesuai tier ----------
vec3 tierCrest(vec2 q, float T, float kE, float kM, float kL, float B, float mega){
  float on = kE * 0.6 + kM * 0.4;
  if (on < 0.005) return vec3(0.0);
  float S = 2.0 + 0.2 * mega + 0.12 * B;
  vec2 p = rot(-0.08 + 0.06 * sin(t * 0.4)) * q;
  p += vec2(sin(t * 33.0), cos(t * 29.0)) * 0.025 * B;
  float idx = floor(hash(vec2(T, 4.2)) * 14.0);
  vec2 lp = vec2(p.x / S + 0.5, 0.5 - p.y / S);
  float g = glyphAt(idx, lp, S);
  float r = length(q);
  float zone = smoothstep(0.98, 1.22, r);
  vec3 col = mix(c3, vec3(1.0, 0.88, 0.6), 0.35);
  float pulse = 0.75 + 0.25 * sin(t * 0.7);
  return col * g * zone * on * (0.2 + 0.15 * kM + 0.15 * kL) * pulse * (0.9 + 0.9 * B + 0.9 * mega);
}

// ---------- Cincin utama: rim, iris aperture 18 bilah, HUD arcs, ticks ----------
float arcMask(float a, float n, float off, float duty){
  float f = fract(a / TAU * n + off);
  return smoothstep(0.0, 0.07, f) * (1.0 - smoothstep(duty - 0.07, duty, f));
}

vec3 holoRings(float r, float ang, float T, float B, float kM, float kL, float charge, float mega){
  vec3 L = vec3(0.0);
  float rim = exp(-sq((r - 1.0) / 0.018));
  L += mix(c1, vec3(1.0), 0.45) * rim * (0.78 + 0.7 * B + 0.35 * kL);
  L += mix(c2, c3, 0.42) * exp(-sq((r - 1.015) / 0.06)) * 0.18 * (0.7 + 0.55 * B);
  float inner = exp(-sq((r - 0.955) / 0.007));
  L += mix(c2, vec3(1.0), 0.3) * inner * (0.24 + 0.24 * B);
  // iris aperture 18 bilah: terbuka saat charge/BOOM
  float open = 0.028 + 0.055 * B + 0.03 * charge * charge + 0.025 * mega;
  float aI = ang + t * 0.3 + mega * 0.45;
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
  L += irisCol * band * (1.0 - bladeGap * 0.75) * sheen * (0.78 + 0.35 * B);
  float edge = exp(-sq((r - rI) / 0.0065));
  L += mix(c2, mix(c3, vec3(1.0, 0.86, 0.55), 0.55), kM) * edge * (0.42 + 0.65 * kM + 0.35 * kL) * (0.8 + 0.25 * B);
  // HUD arcs berputar
  float a1 = arcMask(ang + t * 0.15, 6.0, 0.1, 0.38);
  L += c2 * exp(-sq((r - 1.37) / 0.012)) * a1 * (0.45 + 0.3 * B);
  float a2 = arcMask(ang - t * 0.1, 9.0, 0.4, 0.22);
  L += c1 * exp(-sq((r - 1.43) / 0.008)) * a2 * (0.4 + 0.3 * B) * kM;
  // ticks telemetri 64
  float tickA = (ang + PI) / TAU * 64.0 + t * 0.05;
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
  float maskA = arcMask(ang + t * 0.06, 12.0, 0.05, 0.62);
  float crack = exp(-sq((r - Rj) / 0.009)) * maskA;
  float pulse = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(ang * 6.0 - t * 2.2), 4.0);
  vec3 gold = mix(c3, vec3(1.0, 0.82, 0.45), 0.55);
  vec3 L = gold * crack * pulse * (0.7 + 0.4 * B) * kM;
  float R2 = 1.78 + 0.01 * sin(ang * 23.0 - t * 0.6);
  float dash = step(0.25, fract(ang / TAU * 48.0 + t * 0.08));
  L += mix(c2, c3, 0.5) * exp(-sq((r - R2) / 0.007)) * dash * 0.5 * (0.6 + 0.4 * kL) * (0.7 + 0.3 * B);
  float nodes = pow(max(0.0, cos(ang * 12.0)), 40.0) * exp(-sq((r - Rj) / 0.05));
  L += mix(c3, vec3(1.0), 0.6) * nodes * 0.9 * (0.7 + 0.5 * B);
  return L;
}

// ---------- Sinar surgawi: halo matahari terbit yang berputar & memanjang saat BOOM ----------
vec3 divineRays(vec2 q, float T, float B, float kE, float kM, float kL, float charge, float mega){
  float on = smoothstep(0.5, 2.2, T);
  if (on < 0.002) return vec3(0.0);
  float r = length(q);
  if (r < 1.01) return vec3(0.0);
  float ang = atan(q.y, q.x);
  float a1 = ang + t * 0.17;
  float fan1 = pow(max(0.5 + 0.5 * sin(a1 * 12.0), 0.0), 8.0);
  float fan2 = pow(max(0.5 + 0.5 * sin(a1 * 24.0 + 1.3), 0.0), 14.0);
  float reach = 1.0 + 0.62 * B + 0.6 * charge * charge + 0.55 * mega + 0.08 * sin(t * 1.1);
  float rays = (fan1 + fan2 * 0.6) * smoothstep(0.15, 0.85, exp(-(r - 1.02) * 1.1 / reach));
  vec3 col = mix(c1, c2, 0.35);
  col = mix(col, mix(c3, vec3(1.0, 0.88, 0.55), 0.38), 0.35 + 0.3 * kL + 0.25 * B);
  float pulses = 0.74 + 0.26 * sin(ang * 5.0 - t * 1.8);
  return col * rays * pulses * on * (0.4 + 0.22 * kM + 0.16 * kL + 0.5 * B + 0.36 * mega) * (0.85 + 0.7 * kE);
}

// ---------- Kelopak sakura holo yang berputar mengelilingi bingkai ----------
vec3 petals(vec2 q, float T, float B, float kM, float kL, float mega){
  float on = smoothstep(2.0, 6.0, T);
  if (on < 0.002) return vec3(0.0);
  float r = length(q);
  if (r < 1.03) return vec3(0.0);
  float ang = atan(q.y, q.x);
  vec3 L = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float N = 8.0 + fi * 4.0;
    float spd = (i == 0 ? 0.3 : -0.2) + 0.08 * B;
    float ca = ang / TAU * N + t * spd + fi * 0.41;
    float cid = floor(ca);
    float fa = fract(ca) - 0.5;
    float h = hash(vec2(cid, fi * 7.0 + 2.0));
    float rr = r * (1.15 + fi * 0.45) - t * (0.14 + 0.2 * h) + h * 5.0;
    float row = floor(rr);
    float fr = fract(rr) - 0.5;
    float pick = step(0.46, hash(vec2(cid + 3.0, row * 3.1 + fi)));
    float px = fa / 0.17;
    float py = fr / 0.2;
    float spin = t * (0.5 + 0.9 * h) + h * TAU;
    vec2 d = rot(spin) * vec2(px, py);
    float dd = length(d * vec2(1.0, 1.22));
    float notch = smoothstep(0.0, 0.22, abs(d.x) * 0.9 + d.y * 0.9 + 0.15);
    float petal = (1.0 - smoothstep(0.42, 0.86, dd)) * notch;
    petal = max(petal, exp(-dot(d, d) * 5.0) * 0.22);
    vec3 col = mix(mix(c1, vec3(1.0, 0.75, 0.85), 0.35), mix(c3, vec3(1.0, 0.88, 0.55), 0.5), step(0.55, h));
    float tw = 0.65 + 0.35 * sin(t * 2.4 + h * 30.0 + row);
    L += col * petal * pick * tw * (0.5 + 0.3 * B + 0.35 * mega) * on;
  }
  return L * (1.0 + 0.25 * kM + 0.2 * kL);
}

// ---------- Ledakan kanji saat BOOM ----------
vec3 kanjiBurst(vec2 q, float T, float bt, float cyc, float kE, float kM, float kL, float mega){
  if (bt < 0.0 || bt > 1.7 || kE < 0.003) return vec3(0.0);
  float fade = exp(-bt * 1.9);
  vec3 L = vec3(0.0);
  float twin = step(0.5, mega);
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    bool outer = fi > 4.5;
    if (outer && twin < 0.5) break;
    float idxin = outer ? fi - 5.0 : fi;
    float seed = hash(vec2(cyc * 3.7 + idxin, fi * 2.1 + 1.0));
    float a = outer ? (idxin * PI + cyc * 1.1 + 0.4) : (idxin / 5.0 * TAU + cyc * 0.7 + seed * 0.5);
    float Ri = 1.16 + (outer ? 1.3 : (0.72 + 0.14 * idxin)) * (1.0 - exp(-bt * 2.6)) * (1.0 + 0.22 * mega);
    float S = (outer ? 0.34 : 0.44 - 0.03 * idxin) * (1.0 + 0.15 * mega);
    vec2 cp = vec2(cos(a), sin(a)) * Ri;
    vec2 gp = q - cp;
    float dirn = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    gp = rot(a * 0.4 + bt * 0.7 * dirn) * gp;
    vec2 lp = vec2(gp.x / S + 0.5, 0.5 - gp.y / S);
    float gl = glyphAt(floor(hash(vec2(cyc + idxin, fi * 3.3)) * 41.0), lp, S);
    float halo = exp(-dot(gp, gp) / max(S * S * 0.5, 0.01)) * 0.22;
    vec3 col = mix(c3, vec3(1.0, 0.9, 0.6), step(0.5, seed));
    col = mix(col, c1, 0.25);
    L += col * (gl + halo * gl) * fade * (1.0 + 0.6 * mega);
  }
  return L * kE * 1.25;
}

// ---------- Star flare raksasa saat BOOM ----------
vec3 starFlare(vec2 q, float bt, float flash, float mega){
  if (bt < 0.0 || bt > 2.4) return vec3(0.0);
  float r = length(q);
  if (r < 1.0) return vec3(0.0);
  float ang = atan(q.y, q.x);
  float fade = exp(-bt * 3.0);
  float a = ang - t * 0.4;
  float s1 = pow(max(0.0, cos(a * 3.0 + 0.4)), 160.0);
  float s2 = pow(max(0.0, cos(a * 3.0 + 0.4 + 1.5708)), 140.0);
  float s3 = pow(max(0.0, cos(a * 6.0 + 1.1)), 90.0) * 0.5;
  float len = exp(-max(r - 1.0, 0.0) * 1.0) * smoothstep(0.98, 1.05, r);
  vec3 col = mix(c3, vec3(1.0, 0.95, 0.8), 0.6);
  return col * (s1 + s2 * 0.7 + s3) * len * fade * (0.55 + 0.7 * flash + 0.9 * mega);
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
  return acc * on0 * 1.4;
}

// ---------- Shockwave emas-neon saat BOOM ----------
vec3 shockwaves(float r, float ang, float bt, float kM, float kL, float mega){
  if (bt < 0.0 || bt > 2.8) return vec3(0.0);
  vec3 L = vec3(0.0);
  float N = 3.0 + kM + kL + mega * 2.0;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    if (fi >= N) break;
    float R = 1.02 + (0.72 + 0.42 * fi + 0.62 * mega) * (1.0 - exp(-bt * (2.4 - 0.2 * fi)));
    float w = 0.018 + 0.058 * bt + 0.011 * fi;
    float ring = exp(-sq((r - R) / w));
    float jag = 0.68 + 0.32 * noise(vec2(ang * 7.0 + fi * 2.0, r * 3.0 - bt * 2.0));
    float fade = exp(-bt * (2.3 - 0.25 * fi));
    vec3 col = mix(mix(c1, c2, mod(fi, 2.0)), mix(c3, vec3(1.0, 0.85, 0.5), 0.32), 0.28 + 0.25 * fi / max(N, 1.0));
    L += col * ring * jag * fade * (1.35 + 0.7 * mega);
  }
  // inti gelombang kedua yang lebih tipis dan cepat
  float Rc = 1.01 + (1.9 + 0.8 * mega) * (1.0 - exp(-bt * 3.4));
  L += mix(c3, vec3(1.0, 0.92, 0.7), 0.4) * exp(-sq((r - Rc) / (0.012 + 0.02 * bt))) * exp(-bt * 4.2) * (0.8 + 0.6 * mega);
  return L * smoothstep(0.92, 1.0, r);
}

// ---------- Garis fokus sinematik saat charge/BOOM ----------
vec3 focusLines(float r, float ang, float bt, float sgv){
  if (bt < -1.0 || bt > 1.0 || r < 1.04) return vec3(0.0);
  float su = bt < 0.0 ? 1.0 + bt : 1.0 - bt;
  if (su < 0.0 || su > 0.95) return vec3(0.0);
  float N = 140.0;
  float fr = floor(su * 14.0);
  float a = (ang + PI) / TAU * N;
  float id = floor(a);
  float fx = fract(a) - 0.5;
  float h = hash(vec2(id, fr * 1.7 + 3.0));
  float h2 = hash(vec2(id + 11.0, fr + 5.0));
  float len = 0.35 + 1.5 * h * h;
  float r0 = 1.05 + 0.25 * h2;
  float al = (r - r0) / len;
  if (al < 0.0 || al > 1.0) return vec3(0.0);
  float w = 0.5 * (1.0 - al) * (0.35 + 0.65 * h2);
  float m = 1.0 - smoothstep(w * 0.55, w, abs(fx));
  float fade = 1.0 - smoothstep(0.3, 0.95, su);
  vec3 col = mix(mix(c1, c3, 0.4), vec3(1.0), 0.7);
  return col * m * step(0.24, h) * fade * (1.0 - al * 0.5) * sgv * 1.45;
}
`;

const FS_MAIN = `
void main(){
  vec2 q = v * 2.60 + vec2(0.0, 0.40);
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
  float mega = kL * surgeOn * (bt >= 0.0 ? exp(-bt * 1.9) : charge * charge * 0.55);
  // B dibatasi supaya BOOM mewah berwarna, bukan putih total.
  float B = min(boom + charge * charge * 0.28 * surgeOn + mega * 0.5, 0.46);
  float sgv = boom + flash * 0.8 + charge * charge * 0.85 * surgeOn;

  vec3 col = vec3(0.0);
  col += backdrop(q, T, B);
  col += goldLeaf(q, T, B, kM, kL);
  col += divineRays(q, T, B, kE, kM, kL, charge, mega);
  col += kikuMandala(q, T, B, kE, kM, kL, charge, mega);
  // Ryujin: satu naga (epic+), sepasang naga (legendary)
  col += dragon(q, T, kE, kM, kL, B, charge, mega, 1.0, t * (0.64 + 0.18 * kL) + 0.6, 1.64 + 0.05 * kL, 0.105 + 0.02 * kM, 4.5, kE * (0.88 + 0.35 * kM));
  col += dragon(q, T, kE, kM, kL, B, charge, mega, -1.0, -t * 0.7 + 2.5, 1.52, 0.085, 4.0, kL * (0.68 + 0.25 * surgeOn));
  col += petals(q, T, B, kM, kL, mega);
  col += glyphRain(q, T, liteF);
  col += holoKanji(r, ang, kE, kM, B);
  col += tierCrest(q, T, kE, kM, kL, B, mega);
  col += holoRings(r, ang, T, B, kM, kL, charge, mega);
  col += kintsugi(r, ang, kM, kL, B);
  col += neonArcs(r, ang, B, T);
  col += focusLines(r, ang, bt, sgv) * surgeOn;
  col += shockwaves(r, ang, bt, kM, kL, mega) * surgeOn;
  col += kanjiBurst(q, T, bt, cyc, kE, kM, kL, mega) * surgeOn;
  col += starFlare(q, bt, flash, mega) * surgeOn;

  // kilau korona saat MEGA BOOM (hanya di luar rim agar siluet avatar tetap bersih)
  col += mix(c3, vec3(1.0, 0.9, 0.65), 0.4) * exp(-sq((r - 1.05) / 0.3)) * smoothstep(0.94, 1.08, r) * flash * (0.45 + 0.75 * mega);
  // cincin charge yang mengecil sebelum BOOM
  col += mix(c2, c3, 0.5) * exp(-sq((r - (1.4 - 0.34 * charge)) / 0.03)) * charge * charge * 0.75 * surgeOn * kE;
  // percikan radial di tepi dalam BOOM
  col += mix(c3, vec3(1.0, 0.92, 0.7), 0.3) * pow(max(0.0, sin(ang * 18.0 + t * 2.0)), 12.0) * exp(-sq((r - 1.2) / 0.22)) * smoothstep(0.95, 1.05, r) * B * 0.6;

  float cube = 1.0 - smoothstep(0.86, 1.0, max(abs(v.x), abs(v.y)));
  float inner = smoothstep(0.56, 0.92, r);
  col *= cube * mix(0.42, 1.0, inner) * power * (1.0 + 0.2 * liteF);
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
const float SPAN = 2.60;
const float LIFT2 = 0.40;
const float SURGE_P = 8.0;
const float SURGE_AT = 0.80;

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
  vec2 off = cn * 2.0 - 1.0;

  if (kind < 0.34) {
    // bara emas melayang berputar
    float dir = mod(sd.y, 2.0) < 1.0 ? 1.0 : -1.0;
    float a = sd.z * TAU + t * (0.12 + 0.22 * sd.y) * dir;
    float R = 1.07 + 1.85 * pow(sd.w, 0.7) + 0.05 * sin(t * 0.6 + sd.z * 20.0);
    pos = vec2(cos(a) * R, sin(a) * R * 0.9);
    pos.y += sin(t * 0.8 + sd.z * 24.0) * 0.1;
    float sz = 0.011 + 0.028 * sd.w;
    size = vec2(sz);
    typ = 0.0;
    col = mix(vec3(1.0, 0.8, 0.4), c3, 0.4);
    float tw = 0.5 + 0.5 * sin(t * (2.2 + 4.5 * sd.w) + sd.z * 50.0);
    alpha = tw * (0.45 + 0.45 * g) * (1.0 + 0.55 * uBoom);
    glint = 0.85;
  } else if (kind < 0.62) {
    // kelopak sakura holo berputar
    float dir = mod(sd.y, 2.0) < 1.0 ? 1.0 : -1.0;
    float a = sd.z * TAU + t * (0.16 + 0.2 * sd.y) * dir;
    float R = 1.1 + 1.7 * pow(sd.w, 0.75);
    R += 0.12 * sin(t * 0.7 + sd.y * 12.0);
    pos = vec2(cos(a) * R, sin(a) * R * 0.92) + vec2(0.0, sin(t * 0.9 + sd.z * 30.0) * 0.08);
    float sz = 0.03 + 0.034 * sd.w;
    size = vec2(sz * 0.85, sz * 1.15);
    float ra = t * (0.6 + 0.9 * sd.y) * dir + sd.z * TAU;
    off = rot(ra) * off;
    typ = 4.0;
    col = mix(mix(c1, vec3(1.0, 0.78, 0.86), 0.35), mix(c3, vec3(1.0, 0.9, 0.6), 0.5), step(0.55, sd.w));
    alpha = (0.42 + 0.34 * g) * (0.7 + 0.3 * sin(t * 2.0 + sd.z * 40.0)) * (1.0 + 0.5 * uBoom);
    glint = 0.0;
  } else if (kind < 0.82) {
    // kilau energi mengorbit cepat sepanjang cincin
    float dir = mod(sd.y, 2.0) < 1.0 ? 1.0 : -1.0;
    float a = sd.z * TAU + t * (0.55 + 0.75 * sd.y) * dir;
    float R = 1.16 + 1.1 * sd.w;
    vec2 radial = vec2(cos(a), sin(a) * 0.94);
    vec2 tangent = vec2(-sin(a), cos(a) * 0.94) * dir;
    pos = radial * R;
    float len = 0.12 + 0.24 * sd.y * (1.0 + 0.6 * uBoom);
    float wid = 0.008 + 0.006 * sd.w;
    off = tangent * off.x * len + radial * off.y * wid;
    size = vec2(1.0);
    typ = 2.0;
    col = mix(c2, mix(c3, vec3(1.0, 0.88, 0.55), 0.5), sd.w);
    alpha = 0.42 * (0.55 + 0.45 * g) * (1.0 + 0.7 * uBoom + 0.5 * uCharge * uCharge);
    glint = 0.2;
  } else if (kind < 0.93) {
    // percikan emas-neon saat BOOM (berputar keluar)
    float bu = (mod(t, SURGE_P) - SURGE_AT) / (1.6 + 1.0 * sd.w);
    float alive = step(0.0, bu) * (1.0 - step(1.0, bu)) * uSurge;
    float sw = mod(sd.z, 2.0) < 1.0 ? 1.0 : -1.0;
    float a = sd.y * TAU + 0.7 * max(bu, 0.0) * sw;
    float R = 1.02 + (0.5 + 2.2 * sd.z) * (1.0 - exp(-max(bu, 0.0) * 3.2)) * (1.0 + 0.55 * uMega);
    pos = vec2(cos(a), sin(a) * 0.94) * R;
    float sz = (0.016 + 0.03 * sd.w) * (1.3 - 0.5 * clamp(bu, 0.0, 1.0)) * (0.9 + 0.5 * uMega);
    size = vec2(sz);
    typ = 3.0;
    col = mix(c3, vec3(1.0, 0.86, 0.5), step(0.5, sd.z));
    float fade = pow(max(1.0 - clamp(bu, 0.0, 1.0), 0.0), 1.2) * alive;
    alpha = fade * (1.0 + 0.75 * uMega);
    glint = 1.0;
  } else {
    // kelopak besar ikut meledak berputar
    float bu = (mod(t, SURGE_P) - SURGE_AT) / (1.8 + 0.9 * sd.w);
    float alive = step(0.0, bu) * (1.0 - step(1.0, bu)) * uSurge * step(0.3, uGrade);
    float sw = mod(sd.z, 2.0) < 1.0 ? 1.0 : -1.0;
    float a = sd.y * TAU + 1.2 * max(bu, 0.0) * sw;
    float R = 1.05 + (0.75 + 1.9 * sd.z) * (1.0 - exp(-max(bu, 0.0) * 2.6)) * (1.0 + 0.5 * uMega);
    pos = vec2(cos(a), sin(a) * 0.94) * R;
    float sz = (0.045 + 0.055 * sd.w) * (1.2 - 0.35 * clamp(bu, 0.0, 1.0)) * (0.9 + 0.5 * uMega);
    size = vec2(sz * 0.8, sz * 1.15);
    float ra = bu * (2.4 + 3.0 * sd.y) * sw + sd.z * TAU;
    off = rot(ra) * off;
    typ = 4.0;
    col = mix(mix(c1, vec3(1.0, 0.8, 0.86), 0.4), mix(c3, vec3(1.0, 0.9, 0.55), 0.5), step(0.5, sd.w));
    float fade = pow(max(1.0 - clamp(bu, 0.0, 1.0), 0.0), 1.0) * alive;
    alpha = fade * (0.95 + 0.7 * uMega);
    glint = 0.0;
  }

  // charge: partikel tertarik masuk
  pos *= 1.0 - (0.03 + 0.03 * uCharge) * uCharge;
  alpha *= (1.0 + 0.5 * uBoom);
  vec2 qq = pos + off * size;
  gl_Position = vec4(qq.x / SPAN, (qq.y - LIFT2) / SPAN, 0.0, 1.0);
  vUv = cn * 2.0 - 1.0;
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
  } else if (vType > 3.5) {
    // kelopak sakura: tetesan dengan lekuk di ujung
    vec2 d = p;
    float dd = length(d * vec2(1.0, 1.22));
    float notch = smoothstep(0.0, 0.22, abs(d.x) * 0.95 + d.y * 0.95 + 0.05);
    m = (1.0 - smoothstep(0.38, 0.86, dd)) * notch;
    m = max(m, exp(-dot(d, d) * 5.0) * 0.25);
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
  vec2 q = p * 2.60 + vec2(0.0, 0.40);
  float r = length(q);
  float ang = atan(q.y, q.x);
  vec2 dir = q / max(r, 0.001);

  // --- Lensa holo: ruang membengkok di sekitar rim neon ---
  float lens = exp(-sq((r - 1.14) / 0.28));
  vec2 bq = q - dir * lens * (0.042 + 0.034 * boom + 0.026 * charge * charge * surgeOn);
  // --- Refraksi shockwave: cincin memuai membelokkan citra ---
  float bt = mod(t, 8.0) - 0.80;
  float waveR = 1.02 + 1.3 * (1.0 - exp(-max(bt, 0.0) * 2.4));
  float wave = (bt >= 0.0 ? exp(-sq((r - waveR) / 0.12)) * exp(-bt * 2.0) : 0.0) * surgeOn;
  bq -= dir * wave * 0.085 * sin(r * 68.0 - bt * 21.0);
  vec2 guv = ((bq - vec2(0.0, 0.40)) / 2.60) * 0.5 + 0.5;

  // --- Glitch slice horizontal saat BOOM ---
  float glAmt = clamp(boom * 0.85 + flash, 0.0, 1.4) * (1.0 - lite * 0.65);
  if (glAmt > 0.01) {
    float row = floor(guv.y * 30.0);
    float tick = floor(t * 24.0);
    float on = step(0.7, hash(vec2(row, tick)));
    guv.x += (hash(vec2(row, tick + 7.0)) - 0.5) * 0.11 * on * glAmt;
    float row2 = floor(guv.y * 7.0);
    guv.x += (hash(vec2(row2, tick * 0.37 + 2.0)) - 0.5) * 0.035 * glAmt;
  }

  // --- Aberasi kromatik radial ---
  vec2 cc = guv - 0.5;
  vec2 caOff = normalize(cc + 1e-5) * (0.0024 + 0.016 * flash + 0.007 * boom + 0.005 * charge * charge * surgeOn) * (0.45 + length(cc) * 1.7);

  // --- Zoom blur radial saat BOOM / charge (lite: dimatikan) ---
  float zoom = (flash * 0.07 + boom * 0.026 + charge * charge * 0.014 * surgeOn) * (1.0 - lite) * (1.0 + 0.8 * mega);
  vec3 s;
  if (zoom > 0.0008 && lite < 0.5) {
    s = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float k = float(i) / 7.0;
      vec2 f = 0.5 + (guv - 0.5) * (1.0 - zoom * k);
      s += vec3(texture(scene, f + caOff).r, texture(scene, f).g, texture(scene, f - caOff).b);
    }
    s /= 8.0;
  } else {
    s = vec3(texture(scene, guv + caOff).r, texture(scene, guv).g, texture(scene, guv - caOff).b);
  }

  // --- Bloom 2 tingkat + streak anamorfik ---
  vec3 b1 = texture(bloomA, guv).rgb;
  vec3 b2 = texture(bloomC, guv).rgb;
  vec3 st = texture(streak, guv).rgb;
  vec3 col = s;
  col += b1 * (0.38 + 0.22 * boom + 0.16 * charge * charge * surgeOn);
  col += b2 * (0.56 + 0.34 * boom + 0.34 * mega);
  vec3 streakTint = mix(vec3(0.74, 0.92, 1.2), vec3(1.2, 0.98, 0.72), 0.35 + 0.2 * surgeOn);
  col += st * streakTint * (0.32 + 0.5 * boom + 0.28 * surgeOn);

  // --- Dot matrix data & scanline halus ---
  vec2 gp = q * 6.5;
  vec2 gf = abs(fract(gp) - 0.5);
  float dots = 1.0 - smoothstep(0.05, 0.17, length(gf));
  float gridMask = smoothstep(1.06, 1.4, r) * (1.0 - smoothstep(2.1, 2.6, r));
  col += mix(c1, c2, 0.4) * dots * gridMask * (0.09 + 0.06 * boom + 0.03 * surgeOn) * (1.0 - lite * 0.5);
  col *= 1.0 - 0.045 * (1.0 - lite * 0.5) * (0.5 + 0.5 * sin(gl_FragCoord.y * 1.55));

  // --- Star flare sinar-x saat BOOM (tajam di composite) ---
  float sp1 = pow(max(0.0, cos((ang - t * 0.4) * 3.0 + 0.4)), 220.0);
  float sp2 = pow(max(0.0, cos((ang - t * 0.4) * 3.0 + 0.4 + 1.5708)), 190.0) * 0.7;
  float sp3 = pow(max(0.0, cos((ang - t * 0.4) * 6.0 + 1.1)), 130.0) * 0.45;
  float flareG = (bt >= 0.0 ? exp(-bt * 2.4) : 0.0) * surgeOn * smoothstep(0.98, 1.04, r) * smoothstep(2.7, 1.2, r);
  col += mix(c3, vec3(1.0), 0.6) * (sp1 + sp2 + sp3) * flareG * (0.7 + 0.5 * flash + 0.7 * mega) * (1.0 - lite * 0.5);

  // --- Kilau mewah: sapuan cahaya diagonal + kilau emas ---
  float diag = wrapA((p.x + p.y) * 0.7 - t * 0.28 + 0.5);
  float sweep = exp(-sq(diag / 0.085)) * smoothstep(0.9, 1.25, r) * 0.12;
  col += mix(c3, vec3(1.0, 0.9, 0.68), 0.55) * sweep * (0.75 + 0.55 * surgeOn + 0.7 * boom);

  // --- Flash nova & korona saat MEGA BOOM (di luar rim supaya avatar tetap terbaca) ---
  col += mix(c3, vec3(1.0), 0.4) * exp(-sq((r - 1.08) / 0.16)) * smoothstep(0.95, 1.07, r) * flash * (0.2 + 0.45 * mega);
  col += mix(c3, vec3(1.0), 0.55) * flash * (0.14 + 0.3 * mega) * smoothstep(0.95, 1.08, r);
  col += mix(c2, vec3(1.0), 0.3) * wave * 0.5;
  // kilau lensa berputar lembut di luar bingkai (terus bergerak)
  col += mix(c3, vec3(1.0, 0.94, 0.75), 0.5) * pow(max(0.0, cos((ang + t * 0.5) * 2.0)), 28.0) * exp(-sq((r - 1.45) / 0.5)) * (0.16 + 0.1 * surgeOn) * (1.0 - lite * 0.5);
  // film grain sangat halus
  col += (hash(gl_FragCoord.xy + fract(t) * 91.0) - 0.5) * 0.016 * (1.0 - lite * 0.5);

  // --- Vignette persegi + tone map ---
  float edge = 1.0 - smoothstep(0.74, 0.99, max(abs(p.x), abs(p.y)));
  col *= edge;
  col = 1.0 - exp(-max(col, 0.0) * (1.0 + 0.12 * power));
  col = pow(max(col, 0.0), vec3(0.95));
  float lum = max3(col);
  float veil = smoothstep(0.98, 1.04, r) * (1.0 - smoothstep(1.42, 1.9, r)) * 0.035 * edge;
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
  const mega = kL * surgeOn * (bt >= 0 ? Math.exp(-bt * 1.9) : charge * charge * 0.55);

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
  gl.uniform1f(U(gl, e.bright, "uThr"), 0.7);
  gl.uniform1f(U(gl, e.bright, "uKnee"), 0.95);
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
// Satu loop bersama; FPS mengikuti anggaran perangkat, resolusi tetap tinggi.
const runners = new Set<(s: number) => void>();
let raf = 0;
let last = 0;
function loop(now: number) {
  if (now - last >= getAuraFrameInterval()) {
    last = now;
    runners.forEach((run) => run(now / 1000));
  }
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
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = "lighter";
  // kelopak krisan emas berputar
  for (let ring = 0; ring < 2; ring++) {
    const n = ring === 0 ? 16 : 12;
    const r0 = R * (ring === 0 ? 0.62 : 0.55);
    const r1 = R * (ring === 0 ? 0.88 : 0.78);
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + clock * (ring === 0 ? 0.08 : -0.12);
      ctx.save();
      ctx.rotate(ang + Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, -(r0 + r1) / 2, R * 0.075, (r1 - r0) / 2, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${ring === 0 ? c : a},${ring === 0 ? 0.5 : 0.42})`;
      ctx.lineWidth = Math.max(1, R * 0.01);
      ctx.stroke();
      ctx.restore();
    }
  }
  // lengkung naga holo
  ctx.beginPath();
  for (let i = 0; i <= 30; i++) {
    const u = i / 30;
    const ang = -0.6 + u * 4.3 + clock * 0.15;
    const rr = R * (0.7 + 0.07 * Math.sin(u * 7 + clock * 0.9));
    const x = Math.cos(ang) * rr;
    const y = Math.sin(ang) * rr * 0.92;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = `rgba(${c},0.72)`;
  ctx.lineWidth = Math.max(1.5, R * 0.018);
  ctx.setLineDash([R * 0.05, R * 0.025]);
  ctx.lineDashOffset = clock * R * 0.03;
  ctx.stroke();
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
        clock = (clock + Math.min(0.1, prev ? s - prev : 0) * (g.speed ?? 1) * 0.95) % 600;
        prev = s;
      }
      const size = Math.min(1024, Math.max(16, Math.round(canvas.clientWidth * getAuraRenderScale())));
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

