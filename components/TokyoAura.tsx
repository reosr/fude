"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

/**
 * Aura "SINGULARITY" untuk sisi CYBER (tema kosmik / horizon peristiwa kuantum).
 * Nama file & nama export dipertahankan supaya RankFrame/CyberFrame tidak perlu diubah kontraknya.
 *
 * Semua digambar dalam satu pipeline WebGL2 multi-pass:
 *   scene (HDR) -> partikel instanced -> bright-pass -> bloom 2 tingkat
 *   -> streak anamorfik horizontal -> composite (lensa gravitasi, zoom-blur saat BOOM,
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
 *   - mythic (8-10) : + jet pulsar vertikal, mercusuar cahaya berputar, busur foton ter-lensa,
 *                     grid pusaran ruang-waktu, cincin rune kedua, 3 shockwave, streak anamorfik
 *   - legend (11-13): + sigil heksagram raksasa, kristal shard mengorbit, heliks kuantum, korona kuasar,
 *                     MEGA BOOM tiap siklus genap (5 shockwave, nova shell, flash putih, zoom-blur ekstrem)
 *
 * OVERDRIVE (siklus 6,4 detik, SURGE_P): charge -> BOOM
 *   - shockwave RGB-split + lensa yang membengkokkan semua lapisan
 *   - garis fokus sinematik + ledakan partikel instanced
 *   - gerbang heksagon "menendang" maju, sigil & cakram akresi menyala, petir plasma menjalar
 *   - variabel CSS --sg-surge (0..1) dikirim ke root frame supaya DOM ikut menyala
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
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
// Tabung neon: inti tajam + pendar lembut.
float tube(float d, float w){ return exp(-d * d / (w * w)) + 0.2 * exp(-abs(d) / (w * 7.0)); }
float wrapA(float x){ return mod(x + PI, TAU) - PI; }
float max3(vec3 c){ return max(c.r, max(c.g, c.b)); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
// indeks tier kontinu (naik mulus saat rank berganti) dan tanjakan 0..1 tepat sebelum tier s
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

const FS_FUNCS = `@@FS_FUNCS@@`;
const FS_MAIN = `@@FS_MAIN@@`;
const FS = FS_HEAD + FS_FUNCS + FS_MAIN;
