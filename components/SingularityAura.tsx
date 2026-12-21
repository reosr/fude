"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

/**
 * Aura "SINGULARITY" untuk sisi CYBER (tema kosmik / horizon peristiwa kuantum).
 *
 * Semua digambar dalam satu pipeline WebGL2 multi-pass:
 *   scene (HDR) -> partikel instanced aditif -> bright-pass -> bloom 2 tingkat
 *   -> streak anamorfik -> composite (lensa gravitasi, zoom-blur saat BOOM,
 *      refraksi shockwave, glitch slice, aberasi kromatik radial, scanline, grid data, vignette).
 *
 * Lapisan scene (makin kaya seiring grade):
 *   - nebula kosmik fbm + bintang berkelip dua lapis paralaks
 *   - cakram akresi miring yang berputar diferensial dengan efek Doppler
 *   - cincin foton RGB-split + komet plasma yang mengorbit rim
 *   - gerbang heksagon (stargate) yang meluncur keluar dari pusat seperti terowongan warp
 *   - cincin rune (alfabet Yunani/matematika dari atlas glyph) yang berputar dua arah
 *   - busur HUD bersegmen + busur luar
 *
 * RARITY (indeks tier 0-13, lihat T_EPIC / T_MYTHIC / T_LEG): tiap rarity membuka lapisan BARU.
 *   - rare   (1-4)  : cakram akresi, bintang, gerbang heksagon 2 lapis, cincin HUD. Tenang.
 *   - epic   (5-7)  : + cincin rune, hujan glyph, busur plasma, garis fokus, gerbang 3 lapis
 *   - mythic (8-10) : + jet pulsar vertikal, mercusuar cahaya, busur foton ter-lensa,
 *                     grid pusaran ruang-waktu, cincin rune kedua, 3 shockwave, streak anamorfik
 *   - legend (11-13): + sigil heksagram raksasa, kristal shard mengorbit, heliks kuantum, korona kuasar,
 *                     MEGA BOOM tiap siklus genap (5 shockwave, nova shell, flash putih, zoom-blur ekstrem)
 *
 * OVERDRIVE (siklus 6,4 detik, SURGE_P): charge -> BOOM
 *   - shockwave RGB-split + lensa yang membengkokkan semua lapisan
 *   - garis fokus sinematik + ledakan partikel instanced
 *   - gerbang heksagon "menendang" maju, sigil & cakram akresi menyala, petir plasma menjalar
 *   - variabel CSS --cp-surge (0..1) dikirim ke root frame supaya DOM ikut menyala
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
  /** Dock kecil: lapisan berat (glyph, shard, zoom-blur) dimatikan. */
  compact?: boolean;
};

const SPAN = AURA_SPAN;
const LIFT = AURA_LIFT;

/** Periode siklus overdrive (detik). Harus pembagi 640 supaya mulus saat jam di-wrap. */
const SURGE_P = 6.4;
const SURGE_AT = 0.5;

/** Indeks tier tertinggi (CYBER_LOOKS.length - 1) dan tier pertama tiap rarity. Harus sama dengan CyberFrame. */
const TMAX = 13;
const T_EPIC = 5;
const T_MYTHIC = 8;
const T_LEG = 11;

/** 24 huruf Yunani besar + 24 kecil + 10 angka + 6 simbol matematika = 64 sel (8x8). */
const GLYPHS = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρστυφχψω0123456789+−×∞≡∑";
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
const float SURGE_AT = ${SURGE_AT.toFixed(1)};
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

// Glyph asli dari atlas 8x8 (Yunani/matematika). lp = koordinat lokal 0..1 (y ke atas), W = lebar glyph (satuan q) untuk memilih mip.
float glyphAt(float idx, vec2 lp, float W){
  if (lp.x < 0.0 || lp.x > 1.0 || lp.y < 0.0 || lp.y > 1.0) return 0.0;
  float lod = clamp(log2(${CELL.toFixed(1)} / max(W * pxq, 1.0)), 0.0, 5.0);
  vec2 cell = vec2(mod(idx, 8.0), floor(idx / 8.0));
  return textureLod(atlas, (cell + vec2(lp.x, 1.0 - lp.y)) / 8.0, lod).a;
}
`;

const FS_FUNCS_A = `
// ---------- Bintang berkelip dua lapis paralaks ----------
vec3 stars(vec2 q, float T){
  vec3 L = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    vec2 p = q * (2.6 + fi * 2.2) + vec2(t * (0.012 + 0.01 * fi), -t * 0.007);
    vec2 id = floor(p);
    vec2 f = fract(p) - 0.5;
    float h = hash(id + fi * 7.1);
    vec2 off = (vec2(hash(id + 1.7), hash(id + 3.3)) - 0.5) * 0.62;
    vec2 d = f - off;
    float tw = 0.55 + 0.45 * sin(t * (1.2 + 3.2 * h) + h * 40.0);
    float core = exp(-dot(d, d) * (700.0 + 600.0 * h));
    float glint = (exp(-abs(d.x) * 110.0 - d.y * d.y * 5200.0) + exp(-abs(d.y) * 110.0 - d.x * d.x * 5200.0)) * 0.35;
    float pick = step(0.74, h);
    vec3 col = mix(c1, vec3(1.0), 0.55 + 0.3 * h);
    L += col * (core + glint) * pick * tw * (0.75 + 0.35 * fi);
  }
  return L * smoothstep(0.2, 0.9, T);
}

// ---------- Nebula kosmik lembut ----------
vec3 nebula(vec2 q, float T, float B){
  float r = length(q);
  float zone = smoothstep(0.95, 1.4, r) * (1.0 - smoothstep(2.05, 2.85, r));
  if (zone < 0.002) return vec3(0.0);
  vec2 w = q * 0.85 + vec2(t * 0.025, -t * 0.04);
  float n1 = fbm(w + fbm(w * 1.7 + t * 0.03) * 0.8);
  float n2 = fbm(w * 1.6 - vec2(t * 0.03, t * 0.015));
  vec3 col = mix(c2, c1, smoothstep(0.3, 0.75, n1));
  col = mix(col, c3, smoothstep(0.55, 0.9, n2) * 0.35);
  return col * pow(clamp(n1 * 0.95, 0.0, 1.0), 2.4) * zone * (0.34 + 0.3 * B) * smoothstep(0.25, 1.0, T);
}

// ---------- Cakram akresi miring: pusaran diferensial + Doppler ----------
vec3 accretion(vec2 q, float T, float B){
  float on = smoothstep(0.3, 1.0, T);
  if (on < 0.001) return vec3(0.0);
  vec2 p = rot(-0.30) * q;
  p.y *= 2.15;
  float rr = length(p);
  float zone = smoothstep(0.99, 1.10, rr) * (1.0 - smoothstep(1.95, 2.62, rr));
  if (zone < 0.002) return vec3(0.0);
  float ang = atan(p.y, p.x);
  float spin = t * 0.85;
  float tw = 1.45 / (rr + 0.22);
  float n = fbm(vec2(ang * 2.6 + tw * 2.4 - spin * 0.9, rr * 6.5 - t * 0.35 + sin(ang * 3.0) * 0.3));
  float n2 = fbm(vec2(ang * 7.5 - spin * 0.6 + rr * 3.0, rr * 14.0 + t * 0.2));
  float streak = pow(clamp(n * 1.7 - 0.15, 0.0, 1.0), 1.35) * (0.55 + 0.45 * n2);
  float threads = pow(0.5 + 0.5 * sin(rr * 26.0 + sin(ang * 4.0 + spin) * 1.6), 8.0);
  float dopp = 0.5 + 0.95 * smoothstep(-0.6, 1.0, cos(ang + 0.5));
  vec3 col = mix(c2, c1, 0.5 + 0.5 * sin(ang * 2.0 + 0.9));
  col = mix(col, c3, smoothstep(1.25, 2.15, rr) * 0.55);
  vec3 L = col * zone * streak * dopp * (1.05 + 0.75 * B);
  L += mix(col, vec3(1.0), 0.55) * zone * threads * dopp * 0.5 * (0.85 + 0.5 * B);
  L += mix(c1, vec3(1.0), 0.6) * exp(-sq((rr - 1.04) / 0.045)) * (0.85 + 1.3 * B) * (0.75 + 0.25 * sin(ang * 3.0 - spin * 2.0));
  return L * on;
}

// ---------- Gerbang heksagon (stargate) yang meluncur keluar dari pusat ----------
float sdHex(vec2 p, float r){ p = abs(p); return max(dot(p, vec2(0.8660254, 0.5)), p.y) - r; }
vec3 warpGates(vec2 q, float g, float flow, float N, float B){
  float on = smoothstep(0.25, 0.95, g * TMAX);
  if (on < 0.001) return vec3(0.0);
  vec3 L = vec3(0.0);
  float ft = floor(t * 12.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    if (fi >= N) break;
    float z = fract(flow + fi / N);
    float s = 0.46 * pow(4.0, z);
    float fade = smoothstep(0.0, 0.12, z) * (1.0 - smoothstep(0.62, 1.0, z));
    vec2 p = rot(z * 1.6 + fi * 0.8 + t * 0.12) * (q / s);
    float band = floor(p.y * 7.0 + fi * 3.0);
    float tear = step(0.94 - 0.25 * B, hash(vec2(band + fi * 11.0, ft)));
    p.x += tear * (hash(vec2(band, ft + 5.3 + fi)) - 0.5) * 0.5;
    float d1 = sdHex(p, 1.52);
    vec2 pr = rot(0.52) * p;
    float d2 = sdHex(pr, 0.86);
    float d3 = abs(length(p) - 1.76);
    float line = tube(d1, 0.022) * 1.25 + tube(d1, 0.006) * 0.55 + tube(d2, 0.012) * 0.55 + tube(d3, 0.007) * 0.45;
    float pa = atan(p.y, p.x);
    float node = pow(max(0.0, cos(pa * 6.0)), 40.0) * exp(-sq((length(p) - 1.78) / 0.055));
    line += node * 1.25;
    vec3 col = mix(c1, c2, 0.5 * mod(fi, 2.0));
    float fl = 0.88 + 0.12 * sin(t * 27.0 + fi * 2.1);
    vec3 gate = (col * line + mix(col, vec3(1.0), 0.45) * tube(d1, 0.004) * 0.4) * fl * fade;
    gate += col * (1.0 - smoothstep(0.0, 0.03, d1)) * (0.035 + 0.03 * sin(p.y * 20.0 - t * 6.0)) * fade;
    L += gate * (1.0 + 0.9 * B);
  }
  return L * on;
}

// ---------- Grid pusaran ruang-waktu (mythic+) ----------
vec3 vortexGrid(vec2 q, float k, float B){
  if (k < 0.003) return vec3(0.0);
  float r = length(q), ang = atan(q.y, q.x);
  float zone = smoothstep(1.05, 1.35, r) * (1.0 - smoothstep(2.1, 2.7, r));
  if (zone < 0.002) return vec3(0.0);
  float warp = ang + 0.55 * exp(-(r - 1.0) * 0.85) + 0.12 * sin(log(r) * 2.2 - t * 0.5);
  float spokes = 1.0 - smoothstep(0.0, 0.045, abs(fract(warp / TAU * 28.0 + 0.5) - 0.5));
  float lg = log(r) * 3.4 - t * 0.18;
  float rings = 1.0 - smoothstep(0.0, 0.075, abs(fract(lg + 0.5) - 0.5));
  float pulse = 0.65 + 0.35 * sin(lg * 6.3 + t * 1.4);
  vec3 col = mix(c1, c2, smoothstep(1.2, 2.2, r));
  return col * (spokes * 0.22 + rings * 0.30 * pulse) * zone * k * (0.65 + 0.8 * B);
}

// ---------- Cincin foton + komet plasma yang mengorbit rim ----------
vec3 photonRim(vec2 q0, float r0, float ang0, float g, float B, float kM, float kL){
  float T = tierT();
  float gt = floor(t * 7.0);
  float burst = step(0.82 - 0.017 * T, hash(vec2(gt, 9.1)));
  float gs = (hash(vec2(gt, 7.3)) - 0.5) * (0.12 * burst + 0.22 * B);
  float ph = mod(t, SURGE_P);
  float charge = ph < SURGE_AT ? ph / SURGE_AT : 0.0;
  float d0 = max(r0 - 0.97, 0.0);
  float dR = max(length(q0 + vec2(gs, 0.0)) - 0.97, 0.0);
  float dB = max(length(q0 - vec2(gs, 0.0)) - 0.97, 0.0);
  float flickR = 0.93 + 0.07 * sin(t * 23.0) * sin(t * 5.3 + 1.0);
  float rimK = 1.0 + 0.85 * charge * charge + (1.0 - 0.4 * kL) * B;
  vec3 col = mix(c1, c2, 0.25);
  vec3 L = col * vec3(exp(-dR * 18.0), exp(-d0 * 18.0), exp(-dB * 18.0)) * 0.9 * (0.72 + 0.04 * T) * flickR * rimK;
  L += c1 * exp(-d0 * 5.0) * 0.25 * rimK;
  float tubeR = exp(-sq((r0 - 1.0) / 0.018));
  float ca1 = pow(0.5 + 0.5 * cos(ang0 - t * 1.7), 28.0);
  float ca2 = pow(0.5 + 0.5 * cos(ang0 + t * 1.15 + 2.0), 40.0);
  float ca3 = pow(0.5 + 0.5 * cos(ang0 - t * 2.5 + 4.0), 60.0);
  float ca4 = pow(0.5 + 0.5 * cos(ang0 + t * 3.1 + 1.0), 80.0);
  L += (mix(c1, vec3(1.0), 0.6) * ca1 + mix(c2, vec3(1.0), 0.6) * ca2 + mix(c3, vec3(1.0), 0.6) * ca3 * kM + mix(c3, vec3(1.0), 0.85) * ca4 * kL) * tubeR * 1.7 * smoothstep(0.3, 1.0, T);
  if (kM > 0.003) {
    float arcR = 1.26 + 0.04 * cos(ang0 * 4.0 + t * 0.8);
    float arcMask = pow(abs(sin(ang0)), 6.0);
    L += mix(c2, vec3(1.0), 0.45) * exp(-sq((r0 - arcR) / 0.018)) * arcMask * 0.75 * kM * (0.8 + 0.6 * B);
  }
  return L;
}

// ---------- Pulsar: jet vertikal + mercusuar cahaya berputar (mythic+) ----------
vec3 pulsar(vec2 q, float T, float B, float k){
  if (k < 0.003) return vec3(0.0);
  float r = length(q);
  float ay = abs(q.y);
  float w = 0.018 + 0.075 * smoothstep(1.0, 2.6, ay);
  float jet = exp(-sq(q.x / w)) * smoothstep(0.95, 1.12, ay) * (1.0 - smoothstep(2.1, 2.85, ay));
  float knots = 0.55 + 0.45 * sin(ay * 24.0 - t * 7.0) * sin(ay * 11.0 + t * 3.5);
  vec3 jc = mix(c1, vec3(1.0), 0.5);
  vec3 L = jc * (jet * knots * 0.8 + exp(-sq(q.x / 0.014)) * exp(-ay * 1.1) * 0.55) * (0.85 + 1.1 * B);
  float th = t * 0.7;
  float d1 = abs(wrapA(atan(q.y, q.x) - th));
  float d2 = abs(wrapA(atan(q.y, q.x) - th - PI));
  float beam = exp(-sq(d1 / 0.10)) + exp(-sq(d2 / 0.10));
  float zone = smoothstep(0.98, 1.12, r) * (1.0 - smoothstep(1.9, 2.75, r));
  L += mix(c2, vec3(1.0), 0.35) * beam * zone * (0.35 + 0.95 * B) * (0.75 + 0.25 * sin(t * 5.0));
  return L * k;
}
`;
const FS_FUNCS_B = `
// ---------- Cincin HUD bersegmen ----------
vec3 hud(float r, float ang, float g){
  vec3 col = vec3(0.0);
  float segA = pow(0.5 + 0.5 * cos(ang * 12.0 - t * 0.95), 9.0);
  float ringA = exp(-sq((r - 1.12 - 0.006 * sin(ang * 5.0 - t * 1.4)) / 0.012));
  col += mix(c1, vec3(1.0), 0.3) * ringA * (0.2 + 0.9 * segA);
  float segB = pow(0.5 + 0.5 * cos(ang * 18.0 + t * 0.7), 10.0);
  float ringB = exp(-sq((r - 1.34) / 0.011));
  col += mix(c2, vec3(1.0), 0.25) * ringB * (0.12 + 0.95 * segB) * ramp(T_EPIC);
  float ringC = exp(-sq((r - 1.48 - 0.01 * sin(ang * 7.0 + t * 1.8)) / 0.010));
  float segC = pow(0.5 + 0.5 * cos(ang * 24.0 - t * 1.3), 12.0);
  col += mix(c3, vec3(1.0), 0.35) * ringC * (0.1 + 1.0 * segC) * ramp(T_MYTHIC);
  return col;
}

// ---------- Cincin rune: simbol Yunani/matematika asli berputar mengelilingi bingkai ----------
vec3 runeRing(float r, float ang, float g, float B){
  float on = smoothstep(2.5, 3.5, g * TMAX) * (0.55 + 0.45 * ramp(T_EPIC));
  if (on < 0.001) return vec3(0.0);
  float R0 = 1.24, Hh = 0.135;
  float rr = (r - R0) / Hh + 0.5;
  if (rr < -0.2 || rr > 1.2) return vec3(0.0);
  float N = 52.0;
  float x = -ang / TAU * N + t * 1.35;
  float id = floor(x);
  float idw = mod(id, N);
  float mut = floor(t * 0.4 + hash(vec2(idw, 1.0)) * 6.0);
  float gi = floor(hash(vec2(idw, 3.0 + mut)) * 64.0);
  float gl = glyphAt(gi, vec2(fract(x), rr), Hh);
  float pulse = 0.55 + 0.45 * sin(t * 2.7 + idw * 1.9);
  float sweep = pow(0.5 + 0.5 * cos(ang - t * 1.1), 5.0);
  vec3 col = mix(c1, c2, step(0.5, hash(vec2(idw, 9.0))));
  vec3 L = mix(col, vec3(1.0), 0.35 + 0.4 * sweep + 0.5 * B) * gl * (0.35 + 0.5 * pulse + 1.2 * sweep) * (1.0 + 1.5 * B);
  float e1 = exp(-sq((r - (R0 - Hh * 0.62)) / 0.0045));
  float e2 = exp(-sq((r - (R0 + Hh * 0.62)) / 0.0045));
  float dash = step(0.35, fract(-ang / TAU * 112.0 + t * 3.2));
  L += mix(c1, vec3(1.0), 0.3) * (e1 * 0.5 + e2 * 0.5 * dash);
  return L * on;
}

// ---------- Cincin rune kedua (mythic+): lebih besar, berputar berlawanan ----------
vec3 runeRing2(float r, float ang, float B){
  float R0 = 1.66, Hh = 0.18;
  float rr = (r - R0) / Hh + 0.5;
  if (rr < -0.2 || rr > 1.2) return vec3(0.0);
  float N = 38.0;
  float x = -ang / TAU * N - t * 1.05;
  float id = floor(x);
  float idw = mod(id, N);
  float mut = floor(t * 0.3 + hash(vec2(idw, 5.0)) * 6.0);
  float gi = floor(hash(vec2(idw, 8.0 + mut)) * 64.0);
  float gl = glyphAt(gi, vec2(fract(x), rr), Hh);
  float pulse = 0.5 + 0.5 * sin(t * 2.1 + idw * 2.3);
  float sweep = pow(0.5 + 0.5 * cos(ang + t * 0.9), 5.0);
  vec3 col = mix(c2, c3, step(0.5, hash(vec2(idw, 11.0))));
  vec3 L = mix(col, vec3(1.0), 0.3 + 0.4 * sweep + 0.5 * B) * gl * (0.3 + 0.5 * pulse + 1.2 * sweep) * (1.0 + 1.5 * B);
  float e1 = exp(-sq((r - (R0 - Hh * 0.62)) / 0.004));
  float e2 = exp(-sq((r - (R0 + Hh * 0.62)) / 0.004));
  L += mix(c2, vec3(1.0), 0.3) * (e1 + e2) * 0.4;
  return L;
}

// ---------- Busur HUD holografik di luar cincin rune (mythic+) ----------
vec3 holoArcs(float r, float ang, float g, float B){
  float kM = ramp(T_MYTHIC);
  if (kM < 0.003) return vec3(0.0);
  vec3 L = vec3(0.0);
  float a01 = ang / TAU + 0.5;
  float R1 = 1.95 + 0.012 * sin(t * 0.7);
  float lay1 = exp(-sq((r - R1) / 0.007));
  float seg1 = smoothstep(0.08, 0.12, abs(fract(a01 * 3.0 + t * 0.045) - 0.5));
  float sweep = 0.45 + 0.55 * pow(0.5 + 0.5 * cos(ang - t * 0.8), 3.0);
  L += mix(c1, c2, 0.4) * lay1 * seg1 * sweep * (0.6 + 0.7 * B);
  float tick = exp(-sq((r - (R1 + 0.045)) / 0.005)) * step(0.80, fract(a01 * 90.0 - t * 0.9));
  L += mix(c3, c1, 0.5) * tick * 0.6 * seg1;
  float kL = ramp(T_LEG);
  if (kL > 0.003) {
    float R2 = 2.12 + 0.015 * sin(t * 0.5 + 1.3);
    float lay2 = exp(-sq((r - R2) / 0.006));
    float seg2 = smoothstep(0.45, 0.50, abs(fract(a01 * 4.0 - t * 0.03) - 0.5));
    float node = pow(0.5 + 0.5 * cos(ang * 8.0 + t * 0.4), 24.0);
    L += c3 * (lay2 * seg2 * 0.55 + exp(-sq((r - R2) / 0.022)) * node * 0.45) * kL * (0.7 + 0.8 * B);
  }
  return L * kM;
}

// ---------- Hujan glyph: kolom simbol jatuh di zona luar (epic+) ----------
vec3 glyphRain(vec2 q, float T, float lite){
  if (lite > 0.5) return vec3(0.0);
  float on = smoothstep(T_EPIC - 1.0, T_EPIC + 1.0, T);
  if (on < 0.001) return vec3(0.0);
  float r = length(q);
  float zone = smoothstep(1.18, 1.45, r) * (1.0 - smoothstep(2.05, 2.6, r));
  if (zone < 0.002) return vec3(0.0);
  float colW = 0.30;
  float cx = (q.x + 2.75) / colW;
  float cid = floor(cx);
  float fx = fract(cx);
  if (fx < 0.2 || fx > 0.8) return vec3(0.0);
  float spd = 1.4 + 2.2 * hash(vec2(cid, 2.0));
  float yy = (q.y + 3.0) / 0.34 + t * spd;
  float row = floor(yy);
  float fy = fract(yy);
  float colOn = step(0.42, hash(vec2(cid, 9.0)));
  float gi = floor(hash(vec2(cid, row)) * 64.0);
  float gl = glyphAt(gi, vec2((fx - 0.2) / 0.6, fy), colW * 0.6);
  float amp = smoothstep(0.0, 0.18, fy) * (1.0 - smoothstep(0.82, 1.0, fy));
  float lit = 0.35 + 0.65 * hash(vec2(cid, row + 7.0));
  vec3 col = mix(c1, c2, step(0.5, hash(vec2(cid, 4.0))));
  return col * gl * amp * lit * colOn * zone * on * 0.62;
}

// ---------- Garis fokus sinematik ----------
vec3 focusLines(float r, float ang, float su, float sgv){
  if (su < 0.0 || su > 0.9 || r < 1.04) return vec3(0.0);
  float N = 84.0;
  float fr = floor(su * 14.0);
  float a = (ang + PI) / TAU * N;
  float id = floor(a);
  float fx = fract(a) - 0.5;
  float h = hash(vec2(id, fr * 1.7 + 3.0));
  float h2 = hash(vec2(id + 11.0, fr + 5.0));
  float len = 0.3 + 1.2 * h * h;
  float r0 = 1.05 + 0.3 * h2;
  float al = (r - r0) / len;
  if (al < 0.0 || al > 1.0) return vec3(0.0);
  float w = 0.5 * (1.0 - al) * (0.35 + 0.65 * h2);
  float m = 1.0 - smoothstep(w * 0.55, w, abs(fx));
  float fade = 1.0 - smoothstep(0.3, 0.9, su);
  return mix(c1, vec3(1.0), 0.7) * m * step(0.3, h) * fade * (1.0 - al * 0.5) * sgv * 1.05;
}

// ---------- Petir plasma dari bingkai ----------
vec3 arcs(float r, float ang, float B, float g){
  float on0 = ramp(T_EPIC);
  if (on0 < 0.001 || r < 1.0) return vec3(0.0);
  vec3 acc = vec3(0.0);
  float fr = floor(t * 16.0);
  float nb = 2.0 + 2.0 * ramp(T_MYTHIC) + 2.0 * ramp(T_LEG);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    if (fi >= nb) break;
    float seed = hash(vec2(fr, fi * 7.0 + 1.0));
    float on = step(0.62 - 0.04 * nb, hash(vec2(fr, fi + 20.0))) * (0.12 + min(B, 1.4));
    float a0 = seed * TAU - PI;
    float jit = (noise(vec2(r * 7.0 + fi * 3.0, fr * 0.5)) - 0.5) * 0.9 * (r - 0.98);
    float d = abs(wrapA(ang - a0 + jit)) * r;
    float vis = smoothstep(1.0, 1.05, r) * (1.0 - smoothstep(1.35 + 0.8 * seed, 1.9 + 0.7 * seed, r));
    acc += mix(c1, vec3(1.0), 0.6) * tube(d, 0.006) * vis * on;
  }
  return acc * on0 * 1.4;
}

// ---------- Sigil heksagram raksasa (legendary) ----------
float sdSeg(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
vec3 sigil(vec2 q, float k, float B, float mega){
  if (k < 0.003) return vec3(0.0);
  vec2 p = rot(t * 0.09) * q;
  float d = 1e9;
  for (int i = 0; i < 3; i++) {
    float a1 = 1.5708 + float(i) * 2.0944;
    float a2 = a1 + 2.0944;
    d = min(d, sdSeg(p, vec2(cos(a1), sin(a1)) * 1.72, vec2(cos(a2), sin(a2)) * 1.72));
  }
  vec2 p2 = rot(1.0472) * p;
  for (int i = 0; i < 3; i++) {
    float a1 = 1.5708 + float(i) * 2.0944;
    float a2 = a1 + 2.0944;
    d = min(d, sdSeg(p2, vec2(cos(a1), sin(a1)) * 1.72, vec2(cos(a2), sin(a2)) * 1.72));
  }
  float r = length(q);
  float ang = atan(q.y, q.x);
  float ring1 = exp(-sq((r - 1.86) / 0.012));
  float ring2 = exp(-sq((r - 2.02) / 0.008)) * step(0.35, fract(ang / TAU * 60.0 + t * 0.55));
  float pulse = 0.65 + 0.35 * sin(t * 1.25);
  vec3 col = mix(c3, vec3(1.0), 0.35);
  vec3 L = col * (tube(d, 0.012) * 1.25 + tube(d, 0.004) * 0.45) * pulse;
  L += mix(c2, vec3(1.0), 0.4) * (ring1 * 0.5 + ring2 * 0.45) * pulse;
  float pa = atan(p.y, p.x);
  float nodes = pow(max(0.0, cos(pa * 6.0 + 0.5236)), 36.0) * exp(-sq((r - 1.72) / 0.06));
  L += mix(c3, vec3(1.0), 0.55) * nodes * (0.7 + 0.6 * B);
  return L * k * (0.62 + 0.7 * B + 0.35 * mega);
}

// ---------- Heliks kuantum: dua untaian cahaya melingkar di sekitar cincin (legendary) ----------
vec3 quantumHelix(vec2 q, float k, float B){
  if (k < 0.003) return vec3(0.0);
  float r = length(q), ang = atan(q.y, q.x);
  float zone = smoothstep(1.1, 1.35, r) * (1.0 - smoothstep(1.9, 2.3, r));
  if (zone < 0.002) return vec3(0.0);
  float wave = sin(ang * 5.0 + t * 1.8);
  float R1 = 1.70 + 0.11 * wave;
  float R2 = 1.70 - 0.11 * wave;
  float l1 = exp(-sq((r - R1) / 0.018));
  float l2 = exp(-sq((r - R2) / 0.018));
  float bead = pow(0.5 + 0.5 * sin(ang * 40.0 - t * 6.0), 6.0);
  float bead2 = pow(0.5 + 0.5 * sin(ang * 40.0 - t * 6.0 + PI * 0.5), 6.0);
  vec3 col1 = mix(c1, vec3(1.0), 0.45), col2 = mix(c2, vec3(1.0), 0.45);
  vec3 L = col1 * l1 * (0.35 + 0.8 * bead) + col2 * l2 * (0.35 + 0.8 * bead2);
  float links = pow(0.5 + 0.5 * cos(ang * 10.0 + t * 2.0), 30.0);
  L += mix(c3, vec3(1.0), 0.5) * exp(-sq((r - R1) / 0.03)) * links * 0.55;
  return L * zone * k * (0.75 + 0.8 * B);
}

// ---------- Kristal shard yang mengorbit (legendary) ----------
float sdDiamond(vec2 p, vec2 b){ p = abs(p); return (p.x / b.x + p.y / b.y - 1.0) * min(b.x, b.y) * 0.7071; }
vec3 crystalShards(vec2 q, float k, float B){
  if (k < 0.003) return vec3(0.0);
  vec3 L = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    float a = fi * 1.07 + dir * t * (0.16 + 0.02 * fi);
    float R = 1.98 + 0.13 * sin(fi * 1.9);
    vec2 c = vec2(cos(a) * R, sin(a) * R * 0.93);
    vec2 p = q - c;
    if (dot(p, p) > 0.28) continue;
    p = rot(a * 1.5 + t * 0.35 * dir + fi) * p;
    p.x *= 0.8 + 0.3 * sin(fi * 2.3);
    float d = sdDiamond(p, vec2(0.085 + 0.025 * sin(fi * 1.3), 0.24 + 0.05 * cos(fi * 2.0)));
    float inside = 1.0 - smoothstep(-0.012, 0.0, d);
    float rim = exp(-sq(d / 0.012));
    float facet = exp(-sq(p.y / 0.008)) * inside;
    vec3 col = mix(mix(c1, c2, mod(fi, 2.0)), c3, 0.35);
    L += col * (inside * 0.14 + rim * 1.1 + facet * 0.5) * (0.8 + 0.7 * B) * (0.75 + 0.25 * sin(t * 1.3 + fi * 2.0));
  }
  return L * k;
}

// ---------- Shockwave / nova shell saat BOOM ----------
vec3 shockwaves(float r, float ang, float bt, float kM, float kL, float mega){
  if (bt < 0.0 || bt > 2.2) return vec3(0.0);
  vec3 L = vec3(0.0);
  float N = 2.0 + kM + kL + mega * 2.0;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    if (fi >= N) break;
    float R = 1.02 + (0.55 + 0.38 * fi + 0.5 * mega) * (1.0 - exp(-bt * (2.2 - 0.25 * fi)));
    float w = 0.018 + 0.05 * bt + 0.012 * fi;
    float ring = exp(-sq((r - R) / w));
    float jag = 0.7 + 0.3 * noise(vec2(ang * 6.0 + fi * 3.0, r * 3.0 - bt * 2.0));
    float fade = exp(-bt * (2.5 - 0.35 * fi));
    vec3 col = mix(mix(c1, c2, mod(fi, 2.0)), c3, 0.35 + 0.25 * fi / max(N, 1.0));
    L += col * ring * jag * fade * (1.2 + 0.6 * mega);
  }
  return L * smoothstep(0.85, 1.0, r);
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
  float B = boom + charge * charge * 0.28 * surgeOn + mega * 0.55;
  float kick = (bt >= 0.0 ? exp(-bt * 2.2) : 0.0) * surgeOn;
  float flow = t * 0.28 + kick * 0.32;
  float sgv = boom + flash * 0.7;

  vec3 col = vec3(0.0);
  col += nebula(q, T, B) * 0.9;
  col += stars(q, T) * (0.9 + 0.4 * boom);
  col += vortexGrid(q, kM, B);
  if (kL > 0.003) {
    col += quantumHelix(q, kL, B);
    col += sigil(q, kL, B, mega);
  }
  col += accretion(q, T, B);
  float gateN = liteF > 0.5 ? 2.0 : (2.0 + kE + kM);
  col += warpGates(q, grade, flow, gateN, B) * (liteF > 0.5 ? 0.75 : 1.0);
  col += hud(r, ang, grade);
  col += runeRing(r, ang, grade, B);
  if (kM > 0.003) col += runeRing2(r, ang, B) * kM;
  col += holoArcs(r, ang, grade, B);
  col += photonRim(q, r, ang, grade, B, kM, kL);
  col += pulsar(q, T, B, kM);
  col += arcs(r, ang, B, grade);
  if (liteF < 0.5) col += glyphRain(q, T, liteF);
  if (liteF < 0.5 && kL > 0.003) col += crystalShards(q, kL, B);
  col += focusLines(r, ang, bt, sgv) * surgeOn;
  col += shockwaves(r, ang, bt, kM, kL, mega) * surgeOn;

  // Cincin horizon peristiwa + korona
  float rim = exp(-sq((r - 1.0) / 0.022));
  col += mix(c1, vec3(1.0), 0.45) * rim * (0.65 + 0.8 * B + 0.4 * kL);
  col += mix(c3, vec3(1.0), 0.5) * exp(-sq((r - 1.0) / 0.45)) * flash * (0.85 + 0.8 * mega);
  col += mix(c2, c3, 0.5) * exp(-sq((r - (1.35 - 0.3 * charge)) / 0.03)) * charge * charge * 0.5 * surgeOn;

  float cube = 1.0 - smoothstep(0.86, 1.0, max(abs(v.x), abs(v.y)));
  float inner = smoothstep(0.55, 0.9, r);
  col *= cube * mix(0.55, 1.0, inner) * power * (1.0 + 0.25 * liteF);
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
out vec4 vCol;
out float vKind;

const float TAU = 6.2831853;
const float SPAN = ${SPAN.toFixed(2)};
const float LIFT2 = ${(LIFT * 2).toFixed(2)};
const float SURGE_P = ${SURGE_P.toFixed(1)};
const float SURGE_AT = ${SURGE_AT.toFixed(1)};

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main(){
  float g = clamp(uGrade, 0.0, 1.0);
  float kind = sd.x;
  vec2 pos = vec2(0.0);
  float size = 0.02;
  vec3 col = mix(c1, c2, sd.y);
  float alpha = 0.0;
  float glint = 0.0;

  if (kind < 0.48) {
    // bintang mengorbit cakram akresi: elips miring dengan kecepatan sudut berbeda
    float dir = sd.y < 0.5 ? 1.0 : -1.0;
    float a0 = sd.z * TAU;
    float R = 1.10 + 0.62 * sd.w + 0.04 * sin(t * 0.8 + a0 * 3.0);
    float omega = dir * (0.55 + 0.75 * (0.6 - abs(sd.w - 0.35)));
    float a = a0 + t * omega;
    float tilt = (sd.y - 0.25) * 1.15 + 0.45;
    pos = rot(tilt) * vec2(cos(a) * R, sin(a) * R * (0.34 + 0.30 * sd.x));
    size = (0.016 + 0.028 * sd.z) * (0.75 + 0.5 * g);
    col = mix(c1, mix(c2, c3, 0.4), sd.w);
    float tw = 0.65 + 0.35 * sin(t * (2.0 + 5.0 * sd.w) + a0 * 9.0);
    alpha = tw * (0.55 + 0.6 * g + 0.7 * uBoom);
    glint = 0.55 + 0.45 * step(0.6, sd.w);
  } else if (kind < 0.80) {
    // debu bintang melayang di medan luar
    float life = 2.8 + 3.2 * sd.w;
    float u = fract(t / life + sd.y * 4.0);
    float a = sd.z * TAU + u * (0.6 + 0.5 * sd.x);
    float R = 1.04 + (0.35 + 1.55 * sd.w) * (0.25 + 0.75 * u);
    pos = rot(sd.x * 2.0) * vec2(cos(a) * R, sin(a) * R * 0.86);
    size = (0.010 + 0.014 * sd.z) * (0.8 + 0.4 * g) * (1.0 - 0.4 * u);
    col = mix(c1, vec3(1.0), 0.35 + 0.35 * sd.w);
    float fade = smoothstep(0.0, 0.12, u) * (1.0 - smoothstep(0.65, 1.0, u));
    float tw = 0.55 + 0.45 * sin(t * (3.0 + 4.0 * sd.y) + a * 5.0);
    alpha = fade * tw * (0.5 + 0.45 * g) * (0.8 + 0.5 * uBoom);
    glint = 0.25 * step(0.78, sd.w);
  } else {
    // puing nova: melesat radial saat BOOM, hanya hidup di jendela boom
    float bu = (mod(t, SURGE_P) - SURGE_AT) / (1.3 + 0.9 * sd.w);
    float alive = step(0.0, bu) * (1.0 - step(1.0, bu)) * uSurge;
    float a = sd.y * TAU;
    float R = 1.0 + (0.35 + 1.45 * sd.z) * (1.0 - exp(-max(bu, 0.0) * 3.6)) * (1.0 + 0.6 * uMega);
    pos = vec2(cos(a), sin(a) * 0.9) * R;
    size = (0.014 + 0.022 * sd.w) * (1.25 - 0.5 * clamp(bu, 0.0, 1.0)) * (0.8 + 0.5 * uMega);
    col = mix(c3, vec3(1.0), 0.45);
    float fade = pow(max(1.0 - clamp(bu, 0.0, 1.0), 0.0), 1.4) * alive;
    alpha = fade * (0.9 + 0.8 * uMega);
    glint = 0.9;
  }

  // charge: partikel tertarik masuk sedikit
  pos *= 1.0 - 0.05 * uCharge * uCharge;
  // kilat BOOM global
  alpha *= (1.0 + 0.6 * uBoom);
  vec2 qq = pos + cn * size * 2.6;
  gl_Position = vec4(qq.x / SPAN, (qq.y - LIFT2) / SPAN, 0.0, 1.0);
  vUv = cn * 2.0 - 1.0;
  vKind = glint;
  vCol = vec4(col, alpha * (0.75 + 0.35 * uPower) * (1.0 - 0.35 * uLite));
}`;

const PART_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in vec4 vCol;
in float vKind;
out vec4 fragColor;
void main(){
  vec2 p = vUv;
  float d = dot(p, p);
  float core = exp(-d * 11.0);
  float halo = exp(-d * 2.4) * 0.35;
  float ax = abs(p.x), ay = abs(p.y);
  float cross = exp(-ax * 14.0 - ay * ay * 140.0) + exp(-ay * 14.0 - ax * ax * 140.0);
  float m = core + halo + cross * vKind * 0.8;
  m *= 1.0 - smoothstep(0.78, 1.0, length(p));
  vec3 col = mix(vCol.rgb, vec3(1.0), core * 0.75);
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

void main(){
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = uv * 2.0 - 1.0;
  vec2 q = p * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(q);
  vec2 dir = q / max(r, 0.001);
  float cx = length(uv - 0.5);

  // --- Lensa gravitasi: ruang membengkok di sekitar cincin foton ---
  float lens = exp(-sq((r - 1.16) / 0.30));
  vec2 bq = q - dir * lens * (0.045 + 0.03 * boom + 0.02 * charge * charge * surgeOn);
  // --- Refraksi shockwave: cincin yang memuai membelokkan citra ---
  float bt = mod(t, ${SURGE_P.toFixed(1)}) - ${SURGE_AT.toFixed(1)};
  float waveR = 1.02 + 1.25 * (1.0 - exp(-max(bt, 0.0) * 2.4));
  float wave = (bt >= 0.0 ? exp(-sq((r - waveR) / 0.12)) * exp(-bt * 2.0) : 0.0) * surgeOn;
  bq -= dir * wave * 0.075 * sin(r * 68.0 - bt * 21.0);
  vec2 guv = ((bq - vec2(0.0, ${(LIFT * 2).toFixed(2)})) / ${SPAN.toFixed(2)}) * 0.5 + 0.5;

  // --- Glitch slice horizontal saat BOOM ---
  float glAmt = clamp(boom * 0.8 + flash, 0.0, 1.4) * (1.0 - lite * 0.6);
  if (glAmt > 0.01) {
    float row = floor(guv.y * 26.0);
    float tick = floor(t * 22.0);
    float on = step(0.70, hash(vec2(row, tick)));
    guv.x += (hash(vec2(row, tick + 7.0)) - 0.5) * 0.085 * on * glAmt;
    float row2 = floor(guv.y * 7.0);
    guv.x += (hash(vec2(row2, tick * 0.37 + 2.0)) - 0.5) * 0.03 * glAmt;
  }

  // --- Aberasi kromatik radial ---
  vec2 cc = guv - 0.5;
  vec2 caOff = normalize(cc + 1e-5) * (0.0022 + 0.014 * flash + 0.005 * boom + 0.0035 * charge * charge * surgeOn) * (0.45 + length(cc) * 1.7);

  // --- Zoom blur radial saat BOOM / charge (lite: dimatikan) ---
  float zoom = (flash * 0.06 + boom * 0.022 + charge * charge * 0.012 * surgeOn) * (1.0 - lite) * (1.0 + 0.7 * mega);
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
  col += b1 * (0.52 + 0.45 * boom + 0.25 * charge * charge * surgeOn);
  col += b2 * (0.78 + 0.65 * boom + 0.45 * mega);
  col += st * vec3(0.72, 0.9, 1.18) * (0.42 + 0.85 * boom + 0.7 * surgeOn);

  // --- Grid data & scanline halus ---
  vec2 gp = q * vec2(7.0, 7.0);
  vec2 gf = abs(fract(gp) - 0.5);
  float gridL = (1.0 - smoothstep(0.0, 0.035, gf.x)) + (1.0 - smoothstep(0.0, 0.035, gf.y));
  float gridMask = smoothstep(1.06, 1.4, r) * (1.0 - smoothstep(2.0, 2.6, r));
  col += mix(c1, c2, 0.4) * gridL * gridMask * (0.045 + 0.05 * boom + 0.04 * surgeOn) * (1.0 - lite * 0.5);
  col *= 1.0 - 0.05 * (1.0 - lite * 0.5) * (0.5 + 0.5 * sin(gl_FragCoord.y * 1.55));

  // --- Flash nova & korona saat MEGA BOOM ---
  col += mix(c3, vec3(1.0), 0.55) * flash * (0.35 + 0.45 * mega) * smoothstep(0.6, 1.0, r);
  col += mix(c2, vec3(1.0), 0.35) * wave * 0.45;

  // --- Vignette persegi + tone map ---
  float edge = 1.0 - smoothstep(0.74, 0.99, max(abs(p.x), abs(p.y)));
  col *= edge;
  col = 1.0 - exp(-max(col, 0.0) * (1.02 + 0.12 * power));
  col = pow(max(col, 0.0), vec3(0.94));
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

const MAXP = 144;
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

function buildProgram(gl: WebGL2RenderingContext, fs: string, attribs: [string, number][]): Prog | null {
  const mk = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("[SingularityAura] shader gagal:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const vs = mk(gl.VERTEX_SHADER, VS);
  const fsh = mk(gl.FRAGMENT_SHADER, fs);
  if (!vs || !fsh) return null;
  const p = gl.createProgram()!;
  gl.attachShader(p, vs);
  gl.attachShader(p, fsh);
  for (const [name, loc] of attribs) gl.bindAttribLocation(p, loc, name);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.warn("[SingularityAura] link gagal:", gl.getProgramInfoLog(p));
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
  c.font = '700 62px "Segoe UI","Segoe UI Symbol","Noto Sans","DejaVu Sans",sans-serif';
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
  const scene = buildProgram(gl, FS_SCENE, [["p", 0]]);
  const part = buildProgram(gl, PART_VS, [["p", 0], ["sd", 1], ["cn", 2]]);
```
Hold on: PART_VS doesn't declare `in vec2 p`; only `sd` and `cn`. I passed `["p", 0]`; binding nonexistent attribute names is harmless? bindAttribLocation with name not active is ignored. But I didn't declare a VS for particles separate from fullscreen VS. PART_VS is its own vertex shader (declares sd, cn). Good. However my `buildProgram` uses VS constant for both vs and fs! Need parameter for vs source. Fix signature `buildProgram(gl, vsSrc, fsSrc, attribs)`. Let me write properly in engine. Continue writing:

```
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
  const rand = rng(0x51f15e);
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
  const count = Math.max(12, Math.min(MAXP, Math.round((lite ? 0.42 : 1) * (26 + 112 * Math.min(1, Math.max(0, grade))))));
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
  gl.uniform1f(U(gl, e.bright, "uThr"), 0.52);
  gl.uniform1f(U(gl, e.bright, "uKnee"), 0.72);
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
  gr.addColorStop(0.5, `rgba(${a},${(0.1 + g.aura0()).toFixed(3)})`);
  gr.addColorStop(0.72, `rgba(${b},0.2)`);
  gr.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, size, size);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, R * (0.58 + i * 0.09), R * (0.17 + i * 0.035), -0.32 + i * 0.52 + clock * 0.03, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${i % 2 ? c : b},0.42)`;
    ctx.lineWidth = Math.max(1, R * 0.007);
    ctx.stroke();
  }
  ctx.restore();
}

export default function SingularityAura(props: Props) {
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
