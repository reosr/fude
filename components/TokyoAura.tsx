"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

/**
 * Aura "Tokyo malam" untuk sisi CYBER, versi SHIBUYA OVERDRIVE.
 *
 * Semua digambar di satu shader (satu konteks WebGL2 bersama + bloom neon + aberasi kromatik):
 *
 *  Lapisan dasar (selalu hidup, makin kaya seiring grade):
 *   - terowongan torii: empat gerbang neon holografik terus melaju dari belakang avatar (warp),
 *     bergaris scan, sesekali "robek" horizontal seperti sinyal rusak
 *   - skyline tiga lapis paralaks, jendela menyala, papan kanban vertikal berisi kanji ASLI
 *     (dari atlas glyph), antena merah berkedip, mobil terbang berekor lampu
 *   - hujan miring neon, hujan katakana ASLI bergaya Matrix, kabut uap kota, kelopak sakura neon
 *   - cincin teks katakana/kanji yang berputar di antara dua cincin HUD bersegmen
 *   - jejak lampu ala Akira yang mengorbit di tiga lintasan miring
 *
 *  RARITY (indeks tier 0-13, lihat T_EPIC / T_MYTHIC / T_LEG): tiap rarity membuka lapisan BARU, bukan cuma lebih terang
 *   - rare   (1-4)  : terowongan torii 2 gerbang, skyline, hujan, satu cincin HUD. Tenang.
 *   - epic   (5-7)  : + cincin teks, hujan katakana, 3 jejak lampu, petir, garis fokus manga, torii 3 gerbang
 *   - mythic (8-10) : + matahari bergaris, pilar cahaya, pusaran (swirl), cincin kanji kedua, cincin HUD ketiga,
 *                     3 shockwave, streak anamorfik, torii 4 gerbang, hujan katakana 3 lajur
 *   - legend (11-13): + NAGA neon melilit (tier 13: dua naga), sinar matahari terbit, aurora, lambang kanji raksasa,
 *                     badai sakura, MEGA BOOM tiap siklus genap (5 shockwave, flash putih, napas api naga)
 *
 *  OVERDRIVE (siklus 6,4 detik, SURGE_P): charge -> BOOM
 *   - shockwave RGB-split + lensa yang membengkokkan semua lapisan
 *   - garis fokus manga (shuuchuusen) 12-14 fps ala cel + pola halftone
 *   - kanji raksasa menghantam di belakang avatar, petir menjalar dari bingkai
 *   - gerbang torii "menendang" maju, data-mosh merobek skyline, bloom + aberasi meledak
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
  /** Dock kecil: lapisan berat (huruf, katakana, halftone) dimatikan. */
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

/** 46 katakana + 18 kanji = 64 sel (8x8). Indeks 0-45 katakana, 46-63 kanji. */
const GLYPHS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン電脳夜街光魂鬼狐龍刃零神影闇雷武力新";
const CELL = 96;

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

// Glyph asli dari atlas 8x8. lp = koordinat lokal 0..1 (y ke atas), W = lebar glyph (satuan q) untuk memilih mip.
float glyphAt(float idx, vec2 lp, float W){
  if (lp.x < 0.0 || lp.x > 1.0 || lp.y < 0.0 || lp.y > 1.0) return 0.0;
  float lod = clamp(log2(${CELL.toFixed(1)} / max(W * pxq, 1.0)), 0.0, 5.0);
  vec2 cell = vec2(mod(idx, 8.0), floor(idx / 8.0));
  return textureLod(atlas, (cell + vec2(lp.x, 1.0 - lp.y)) / 8.0, lod).a;
}

// ---------- Torii: SDF satu gerbang (ruang gerbang) ----------
float toriiD(vec2 p){
  float ax = abs(p.x);
  float slant = (1.5 - p.y) * 0.012;
  float dP = sdBox(vec2(ax - 1.22 - slant, p.y - 0.02), vec2(0.07, 1.5));
  float dK = sdBox(vec2(p.x, p.y - 1.62 - 0.15 * pow(min(ax / 1.9, 1.0), 3.0)), vec2(1.9, 0.075));
  float dS = sdBox(vec2(p.x, p.y - 1.47), vec2(1.55, 0.035));
  float dN = sdBox(vec2(p.x, p.y - 1.12), vec2(1.34, 0.05));
  float dG = sdBox(vec2(p.x, p.y - 1.3), vec2(0.045, 0.1));
  return min(min(dP, dK), min(dS, min(dN, dG)));
}

// ---------- Terowongan torii: gerbang holografik melaju keluar dari belakang avatar ----------
vec3 toriiTunnel(vec2 q, float g, float flow, float N, float B){
  float on = smoothstep(0.3, 1.0, g * TMAX);
  if (on < 0.001) return vec3(0.0);
  vec3 L = vec3(0.0);
  float gtk = floor(t * 9.0);
  float ft = floor(t * 12.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    if (fi >= N) break;
    float z = fract(flow + fi / N);
    float s = 0.5 * pow(4.0, z);
    float fade = smoothstep(0.0, 0.12, z) * (1.0 - smoothstep(0.6, 1.0, z));
    vec2 p = q / s;
    // sinyal robek: pita horizontal bergeser sesaat
    float band = floor(p.y * 9.0 + fi * 3.0);
    float tear = step(0.95 - 0.3 * B, hash(vec2(band + fi * 13.0, ft)));
    p.x += tear * (hash(vec2(band, ft + 7.7 + fi)) - 0.5) * 0.6;
    float d = toriiD(p);
    // tabung rusak: sebelah sisi mati sebentar-sebentar
    float side = step(0.0, p.x) * 2.0 - 1.0;
    float drop = step(0.9, hash(vec2(gtk + fi * 5.0, 3.7)));
    float dim = 1.0 - drop * 0.85 * step(0.0, side * (hash(vec2(gtk + fi, 1.1)) - 0.5));
    float fl = (0.9 + 0.1 * sin(t * 31.0 + fi * 2.0)) * dim;
    vec3 col = mix(vec3(1.0, 0.16, 0.3), c2, 0.35);
    col = mix(col, c1, 0.5 * mod(fi, 2.0));
    float fadeY = smoothstep(-1.65, -0.95, p.y);
    float holo = 0.8 + 0.2 * sin(p.y * 38.0 - t * 7.0 + fi);
    float line = tube(d, 0.016) * 1.1 + tube(d, 0.005) * 0.6;
    vec3 gate = (col * line + vec3(tube(d, 0.004) * 0.35)) * fl * fadeY * holo;
    gate += col * (1.0 - smoothstep(-0.07, 0.0, d)) * 0.06 * fadeY;
    L += gate * fade * (1.0 + 0.9 * B);
  }
  return L * on;
}

// ---------- Skyline tiga lapis paralaks + kanban kanji + mobil terbang ----------
vec3 skyline(vec2 q, float g, out float dk){
  dk = 0.0;
  vec3 L = vec3(0.0);
  float on = smoothstep(0.3, 1.0, g * TMAX);
  if (q.y > -0.4 || on < 0.001) return L;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);                    // 0 jauh, 1 tengah, 2 dekat
    float W = 0.15 + 0.06 * fi;
    float hs = 0.62 + 0.28 * fi;
    float sp = 0.012 + 0.012 * fi;
    float off = 3.1 + fi * 0.37 + t * sp;
    float x = (q.x + off) / W;
    float id = floor(x);
    float fx = fract(x);
    float h1 = hash(vec2(id, 5.0 + fi * 7.0));
    float h2 = hash(vec2(id + 2.0, 9.0 + fi * 3.0));
    float top = -2.05 + hs * (0.3 + 0.62 * h1 + 0.4 * step(0.82, h2));
    float inside = step(q.y, top) * step(-2.3, q.y);
    float wd = 0.45 + 0.275 * fi;
    // bangunan yang lebih dekat menutupi cahaya lapisan di belakangnya
    L *= 1.0 - inside * 0.97;
    dk = max(dk, inside * (0.7 + 0.13 * fi));
    vec3 tc = mix(c1, c2, step(0.5, h2));
    float edgeX = exp(-sq(min(fx, 1.0 - fx) * W / 0.006)) * inside;
    float edgeT = exp(-sq((q.y - top) / 0.008));
    L += tc * (edgeX * 0.3 + edgeT) * wd;
    // jendela
    float wy = (top - q.y) / 0.075;
    vec2 cell = vec2(floor(fx * 4.0), floor(wy));
    vec2 cf = vec2(fract(fx * 4.0), fract(wy));
    float hw = hash(cell + vec2(id * 1.7, fi * 5.0));
    float lit = step(0.66 - 0.35 * g, hw) * (0.65 + 0.35 * sin(t * (0.6 + hw * 2.0) + hw * 30.0));
    float box = step(0.22, cf.x) * step(cf.x, 0.78) * step(0.3, cf.y) * step(cf.y, 0.7);
    vec3 wc = mix(vec3(1.0, 0.72, 0.32), tc, step(0.6, hash(cell + 9.3 + id)));
    L += wc * lit * box * inside * step(0.5, wy) * 0.5 * wd;
    // kanban vertikal berisi kanji asli (lapisan tengah dan dekat)
    if (fi > 0.5 && h1 > 0.8 - 0.1 * ramp(T_MYTHIC) && g * TMAX > T_EPIC - 0.5) {
      float sx0 = 0.28, sx1 = 0.72;
      float sw = (sx1 - sx0) * W;
      float cellH = sw * 1.05;
      float yy = (top - 0.05 - q.y) / cellH;
      float rows = 4.0;
      if (fx > sx0 && fx < sx1 && yy > 0.0 && yy < rows) {
        float row = floor(yy);
        vec2 lp = vec2((fx - sx0) / (sx1 - sx0), 1.0 - fract(yy));
        float gi = 46.0 + floor(hash(vec2(id, row + 3.0 + fi * 5.0)) * 18.0);
        float gl = glyphAt(gi, lp, sw);
        float boot = step(0.18, fract(t * 0.35 + hash(vec2(id, row)) * 3.0));
        float fl = 0.7 + 0.3 * sin(t * 6.0 + id * 2.0 + row);
        vec3 sc = mix(c2, c1, step(0.5, h2));
        float bx = min(fx - sx0, sx1 - fx) * W;
        float by = min(yy, rows - yy) * cellH;
        float frame = exp(-sq(min(bx, by) / 0.005));
        L += sc * (gl * boot * fl * 1.6 + frame * 0.8 + 0.1) * wd * 0.9;
      }
    }
    // lampu antena merah
    float blink = step(0.5, fract(t * 0.7 + h1 * 5.0));
    vec2 ap = vec2((id + 0.5) * W - off, top + 0.06);
    vec2 da = q - ap;
    L += vec3(1.0, 0.2, 0.25) * step(0.82, h2) * blink * exp(-dot(da, da) / 0.0009) * 1.4;
  }
  // mobil terbang: kepala menyala + ekor lampu panjang
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    float dir = fk < 0.5 ? 1.0 : -1.0;
    float spd = 0.45 + 0.2 * fk;
    float px = mod(t * spd * dir + fk * 2.7, 6.4) - 3.2;
    float py = -0.78 - 0.32 * fk + 0.03 * sin(t * 2.0 + fk);
    vec2 dd = q - vec2(px, py);
    float along = dd.x * dir;
    vec3 dc = fk < 0.5 ? vec3(1.0, 0.18, 0.25) : c1;
    float body = exp(-dot(dd, dd) / 0.0006);
    float tail = step(along, 0.0) * exp(along * 5.0) * exp(-sq(dd.y / 0.007));
    L += (dc * tail * 0.9 + mix(dc, vec3(1.0), 0.7) * body * 1.5) * on;
  }
  return L * on;
}

// ---------- Hujan miring ----------
vec3 rain(vec2 q, float g){
  float r = length(q);
  float zone = smoothstep(1.0, 1.2, r) * (1.0 - smoothstep(2.0, 2.45, r));
  if (zone < 0.002) return vec3(0.0);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float cols = 16.0 + fi * 12.0;
    float x = (q.x + q.y * 0.2) * cols + fi * 5.1;
    float id = floor(x);
    float fx = fract(x) - 0.5;
    float h = hash(vec2(id, 1.7 + fi * 9.0));
    float spd = 2.2 + 2.6 * h + fi * 1.2;
    float y = (q.y * 0.9 + t * spd + h * 20.0) * 0.7;
    float len = 0.35 + 0.25 * h;
    float fy = fract(y);
    float on = step(0.5 - 0.15 * g - 0.12 * ramp(T_LEG), hash(vec2(id, floor(y))));
    float inten = (1.0 - smoothstep(0.0, len, fy)) * smoothstep(0.0, 0.015, fy);
    float wdt = 1.0 - smoothstep(0.0, 0.09, abs(fx));
    vec3 cc = mix(mix(c1, c2, step(0.7, h)), vec3(1.0), 0.25);
    acc += cc * inten * wdt * on * (0.55 - 0.2 * fi);
  }
  return acc * zone * 0.85;
}

// ---------- Hujan katakana asli (gaya Matrix) ----------
vec3 glyphRain(vec2 q, float g){
  float r = length(q);
  float on0 = ramp(T_EPIC);
  float zone = smoothstep(0.45, 1.15, abs(q.x)) * smoothstep(1.08, 1.3, r) * (1.0 - smoothstep(2.0, 2.4, r)) * on0;
  if (zone < 0.002) return vec3(0.0);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    if (fi > 1.5 && g * TMAX < T_MYTHIC - 0.5) break;
    float W = 0.16 + 0.06 * fi;
    float H = W * 1.15;
    float x = q.x / W + fi * 3.3;
    float id = floor(x);
    float fx = fract(x);
    float hc = hash(vec2(id, 7.0 + fi * 11.0));
    float colOn = step(0.45 - 0.12 * g, hc);
    float spd = 0.8 + 1.6 * hash(vec2(id, 2.0 + fi));
    float s = q.y / H + t * spd;
    float ci = floor(s);
    float fy = fract(s);
    float u = fract(s * 0.065 + hc * 7.0);
    float b = pow(1.0 - u, 3.0);
    float headW = step(u, 0.07);
    float mut = floor(t * (1.0 + 2.0 * hc));
    float gi = floor(hash(vec2(id * 1.3 + fi, ci + mut * 0.37)) * 46.0);
    float gl = glyphAt(gi, vec2(fx, fy), W);
    float sel = hash(vec2(id, 4.4 + fi));
    vec3 cc = mix(c1, c2, step(0.6, sel));
    cc = mix(cc, c3, step(0.9, sel));
    acc += mix(cc, vec3(1.0), headW) * gl * colOn * (0.18 + b * 1.3 + headW * 0.8) * (1.0 - 0.35 * fi);
  }
  return acc * zone * 0.9;
}

// ---------- Kelopak sakura neon ----------
vec3 petals(vec2 q, float g){
  float r = length(q);
  float zone = smoothstep(1.0, 1.15, r) * (1.0 - smoothstep(1.9, 2.4, r));
  float on0 = smoothstep(0.3, 1.2, g * TMAX);
  if (zone * on0 < 0.002) return vec3(0.0);
  float s = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float sc = 3.6 + fi * 2.2;
    vec2 gp = vec2(q.x * sc + t * (0.35 + 0.2 * fi) + fi * 4.0, q.y * sc + t * (0.55 + 0.25 * fi));
    vec2 id = floor(gp), f = fract(gp) - 0.5;
    float h = hash(id + fi * 13.0), h2 = hash(id + 4.1 + fi * 3.0), h3 = hash(id + 8.7);
    vec2 pos = (vec2(h2, h3) - 0.5) * 0.4 + vec2(sin(t * 1.3 + h * 6.28) * 0.1, cos(t * 1.1 + h2 * 6.28) * 0.06);
    vec2 d = f - pos;
    float a = t * (0.8 + h) + h3 * 6.28;
    vec2 rd = vec2(cos(a) * d.x + sin(a) * d.y, -sin(a) * d.x + cos(a) * d.y);
    float sqz = 0.55 + 0.45 * cos(t * 2.0 + h * 9.0);
    float e = length(vec2(rd.x / 0.16, rd.y / (0.075 * sqz + 0.02)));
    float m = (1.0 - smoothstep(0.7, 1.0, e)) * step(0.74 - 0.16 * g - 0.12 * ramp(T_LEG), h);
    s += m * (0.6 + 0.4 * sin(t * 3.0 + h * 20.0));
  }
  return mix(c2, vec3(1.0), 0.4) * s * zone * 0.9 * on0;
}

// ---------- Cincin HUD bersegmen (kurung dalam dan luar untuk cincin teks) ----------
vec3 hud(float r, float ang, float g){
  vec3 col = vec3(0.0);
  float segA = pow(0.5 + 0.5 * cos(ang * 12.0 - t * 0.95), 9.0);
  float ringA = exp(-sq((r - 1.12 - 0.006 * sin(ang * 5.0 - t * 1.4)) / 0.012));
  col += mix(c1, vec3(1.0), 0.3) * ringA * (0.2 + 0.9 * segA);
  float segB = pow(0.5 + 0.5 * cos(ang * 18.0 + t * 0.7), 10.0);
  float ringB = exp(-sq((r - 1.34) / 0.011));
  col += mix(c2, vec3(1.0), 0.25) * ringB * (0.12 + 0.95 * segB) * ramp(T_EPIC);
  // cincin ketiga (mythic+): gerigi 24 segmen, berdenyut
  float ringC = exp(-sq((r - 1.47 - 0.01 * sin(ang * 7.0 + t * 1.8)) / 0.010));
  float segC = pow(0.5 + 0.5 * cos(ang * 24.0 - t * 1.3), 12.0);
  col += mix(c3, vec3(1.0), 0.35) * ringC * (0.1 + 1.0 * segC) * ramp(T_MYTHIC);
  return col;
}

// ---------- Cincin teks: katakana/kanji asli berputar mengelilingi bingkai ----------
vec3 textRing(float r, float ang, float g, float B){
  float on = smoothstep(2.5, 3.5, g * TMAX) * (0.55 + 0.45 * ramp(T_EPIC));
  float R0 = 1.23, Hh = 0.13;
  float rr = (r - R0) / Hh + 0.5;
  if (on < 0.001 || rr < -0.2 || rr > 1.2) return vec3(0.0);
  float N = 56.0;
  float x = -ang / TAU * N + t * 1.6;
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

// ---------- Jejak lampu ala Akira: tiga lintasan miring ----------
vec3 trails(vec2 q, float g, float B){
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float need = fi < 0.5 ? 2.0 : (fi < 1.5 ? T_EPIC - 1.0 : T_MYTHIC - 1.0);
    float on = smoothstep(need, need + 1.0, g * TMAX);
    if (on < 0.001) continue;
    vec2 e = vec2(q.x, q.y / 0.7);
    float re = length(e);
    float R = 1.7 + 0.22 * fi;
    float dr = re - R;
    if (abs(dr) > 0.12) continue;
    float ae = atan(e.y, e.x) / TAU;
    float dirS = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    float nC = 2.0 + fi;
    float sp = fi < 0.5 ? 0.125 : (fi < 1.5 ? 0.1875 : 0.09375);
    float ph = fract(ae * nC - dirS * sp * t);
    float td = dirS > 0.0 ? 1.0 - ph : ph;
    float tail = exp(-td * (5.5 + fi));
    float head = exp(-td * 46.0);
    vec3 col = fi < 0.5 ? vec3(1.0, 0.12, 0.2) : (fi < 1.5 ? c1 : c2);
    float line = exp(-sq(dr / (0.010 + 0.004 * fi)));
    float shim = 0.85 + 0.15 * sin(t * 40.0 + ae * 90.0);
    acc += (col * tail + mix(col, vec3(1.0), 0.7) * head * 1.8) * line * on * shim * (1.0 + 1.2 * B);
  }
  return acc;
}

// ---------- Garis fokus manga (shuuchuusen), jitter ala cel ----------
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

// ---------- Halftone (screentone manga) ----------
vec3 halftone(vec2 q, float r, float g, float B){
  float zone = smoothstep(1.05, 1.25, r) * (1.0 - smoothstep(1.6, 2.3, r));
  float k = 0.05 * smoothstep(0.45, 0.8, g) + 0.7 * B * smoothstep(T_EPIC - 1.0, T_EPIC, g * TMAX);
  if (zone * k < 0.002) return vec3(0.0);
  vec2 rq = vec2(q.x + q.y, q.y - q.x) * 0.7071 * 15.0;
  vec2 f = fract(rq) - 0.5;
  float rad = mix(0.48, 0.05, smoothstep(1.05, 2.1, r)) * (0.8 + 0.2 * sin(t * 3.0));
  float dots = 1.0 - smoothstep(rad - 0.07, rad, length(f));
  return mix(c1, c2, 0.5) * dots * zone * k;
}

// ---------- Kanji raksasa menghantam saat BOOM ----------
vec3 stamp(vec2 q, float su, float B, float g){
  if (g * TMAX < T_EPIC + 1.5 || B < 0.03) return vec3(0.0);
  float cyc = floor(t / SURGE_P);
  float gi = 46.0 + floor(hash(vec2(cyc, 2.2)) * 18.0);
  float sc = 2.5 * (1.0 + 0.12 * exp(-max(su, 0.0) * 8.0));
  float a = glyphAt(gi, q / sc + 0.5, sc);
  return mix(c3, vec3(1.0), 0.4) * a * min(B, 1.6) * 0.26;
}

// ---------- Petir dari bingkai ----------
vec3 bolts(float r, float ang, float B, float g){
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

// ---------- Cincin kanji kedua (mythic+): lebih besar, berputar berlawanan ----------
vec3 textRing2(float r, float ang, float B){
  float R0 = 1.64, Hh = 0.17;
  float rr = (r - R0) / Hh + 0.5;
  if (rr < -0.2 || rr > 1.2) return vec3(0.0);
  float N = 40.0;
  float x = -ang / TAU * N - t * 1.15;
  float id = floor(x);
  float idw = mod(id, N);
  float mut = floor(t * 0.3 + hash(vec2(idw, 5.0)) * 6.0);
  float gi = 46.0 + floor(hash(vec2(idw, 8.0 + mut)) * 18.0);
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

// ---------- Matahari terbit bergaris (mythic+): cakram synthwave di belakang avatar ----------
vec3 sunDisc(vec2 q, float B, float k){
  vec2 c = q - vec2(0.0, -0.1);
  float rs = length(c);
  float R = 1.5 + 0.06 * B;
  float disc = 1.0 - smoothstep(R - 0.015, R, rs);
  float y = clamp((c.y + R) / (2.0 * R), 0.0, 1.0);
  float gapFrac = mix(0.55, 0.0, smoothstep(0.0, 0.62, y));
  float dark = step(fract(y * 16.0 - t * 0.35), gapFrac) * step(y, 0.62);
  vec3 sc = mix(vec3(1.0, 0.2, 0.35), mix(c3, vec3(1.0), 0.3), y);
  vec3 L = sc * disc * (1.0 - dark) * (0.16 + 0.35 * B);
  L += mix(c2, c3, 0.5) * exp(-sq((rs - R) / 0.03)) * 0.5;
  return L * k;
}

// ---------- Sinar matahari terbit (legendary): 16 baji berputar pelan, menyambar saat BOOM ----------
vec3 sunRays(float r, float ang, float B, float mega, float k){
  float zone = smoothstep(1.0, 1.25, r) * (1.0 - smoothstep(1.7, 2.45, r));
  if (zone < 0.002) return vec3(0.0);
  float a = ang / TAU * 16.0 + t * 0.03;
  float f = abs(fract(a) - 0.5) * 2.0;
  float wedge = 1.0 - smoothstep(0.30, 0.52, f);
  float pulse = 0.65 + 0.35 * sin(t * 1.7 + ang * 3.0);
  return mix(c3, vec3(1.0), 0.25) * wedge * zone * k * (0.08 * pulse + 0.20 * B + 0.12 * mega * B);
}

// ---------- Pilar cahaya (mythic+): lima berkas naik dari skyline ----------
vec3 pillars(vec2 q, float B, float k){
  float zone = smoothstep(0.95, 1.2, length(q));
  if (zone < 0.002) return vec3(0.0);
  vec3 L = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float x0 = (fi - 2.0) * 0.62 + 0.18 * sin(t * 0.4 + fi * 2.0);
    float w = 0.035 + 0.02 * sin(t * 1.3 + fi);
    float d = abs(q.x - x0);
    float beam = exp(-sq(d / w)) + 0.25 * exp(-d / (w * 6.0));
    float h = smoothstep(-1.5, 0.0, q.y) * (1.0 - smoothstep(0.6, 2.1, q.y));
    float flick = 0.7 + 0.3 * sin(t * (3.0 + fi) + fi * 5.0);
    L += mix(c1, c2, mod(fi, 2.0)) * beam * h * flick * (0.22 + 0.6 * B);
  }
  return L * zone * k;
}

// ---------- Aurora (legendary): tirai cahaya bergelombang di langit atas ----------
vec3 aurora(vec2 q, float r, float B, float k){
  float up = smoothstep(0.3, 1.0, q.y) * smoothstep(1.0, 1.3, r) * (1.0 - smoothstep(1.6, 2.3, r));
  if (up < 0.002) return vec3(0.0);
  float w = sin(q.x * 3.1 + t * 0.7) * 0.25 + sin(q.x * 6.3 - t * 1.1) * 0.1;
  float y = q.y - 1.3 - w;
  float band = exp(-sq(y / 0.22));
  float streak = 0.5 + 0.5 * sin(q.x * 40.0 + fbm(vec2(q.x * 3.0, t * 0.2)) * 6.0);
  vec3 col = mix(c1, c3, smoothstep(-0.3, 0.3, y));
  col = mix(col, c2, 0.5 + 0.5 * sin(q.x * 2.0 + t * 0.5));
  return col * band * (0.35 + 0.65 * streak) * up * k * (0.35 + 0.6 * B);
}

// ---------- Lambang kanji raksasa permanen (legendary): 雷 / 龍 / 神 ----------
vec3 emblem(vec2 q, float k){
  float T = tierT();
  float gi = T < T_LEG + 0.5 ? 60.0 : (T < T_LEG + 1.5 ? 54.0 : 57.0);
  float sc = 2.7;
  float a = glyphAt(gi, q / sc + 0.5, sc);
  float pulse = 0.5 + 0.5 * sin(t * 1.3);
  return mix(c3, vec3(1.0), 0.35) * a * (0.06 + 0.07 * pulse) * k;
}

// ---------- NAGA neon (legendary): pita bersisik melilit bingkai, bernapas api saat MEGA BOOM ----------
vec3 dragon(float r, float ang, float B, float mega, float su, float dirS, float seed, float R0, vec3 ca, vec3 cb){
  float LB = 2.7;
  float head = dirS * t * 0.42 + seed;
  float da = wrapA(head - ang) * dirS;
  vec3 L = vec3(0.0);
  // napas api: kerucut turbulen di depan moncong
  if (mega > 0.5 && su > 0.0 && su < 1.5 && da < -0.1 && da > -1.1) {
    float f = -da - 0.1;
    float spread = 0.02 + 0.16 * f;
    float n = fbm(vec2(f * 9.0 - t * 16.0, r * 9.0));
    float cone = exp(-sq((r - R0) / spread)) * (1.0 - smoothstep(0.0, 1.0, f)) * (0.5 + n);
    vec3 fc = mix(vec3(1.0, 0.25, 0.1), mix(ca, vec3(1.0), 0.5), smoothstep(0.0, 0.5, f));
    L += fc * cone * exp(-su * 2.2) * 1.3;
  }
  float u = da / LB;
  if (da < -0.16 || u > 1.0) return L;
  float uu = clamp(u, 0.0, 1.0);
  float amp = 0.14 * (0.35 + 0.65 * uu);
  float wph = uu * 14.0 - t * 3.0;
  float R = R0 + amp * sin(wph);
  float slope = amp * cos(wph) * 14.0 / LB / max(r, 0.5);
  float w = mix(0.060, 0.006, pow(uu, 0.7)) * (1.0 + 0.4 * B) * smoothstep(-0.16, 0.03, da);
  float ly = r - R;
  float d = abs(ly) / sqrt(1.0 + slope * slope);
  float body = 1.0 - smoothstep(w * 0.55, w, d);
  float core = exp(-sq(d / (w * 0.4 + 0.001)));
  float rim = exp(-sq((d - w) / (w * 0.3 + 0.002)));
  float scales = 0.55 + 0.45 * sin(da * 85.0 + sin(wph) * 2.0);
  vec3 col = mix(ca, cb, smoothstep(0.0, 0.85, uu));
  float fade = 1.0 - 0.75 * uu;
  L += (col * (body * (0.25 + 0.4 * scales) + rim * 0.9) + mix(col, vec3(1.0), 0.8) * core * 0.9) * fade * (1.0 + 0.5 * B);
  L += col * exp(-sq(d / (w * 3.5 + 0.01))) * 0.22 * fade;
  // duri punggung di sisi luar
  float tri = 1.0 - abs(fract(da * 20.0) - 0.5) * 2.0;
  float spikeH = 0.055 * (1.0 - uu) * tri;
  float outer = ly - w * 0.6;
  float spike = step(0.0, outer) * (1.0 - smoothstep(spikeH - 0.006, spikeH, outer)) * step(0.01, spikeH) * smoothstep(0.05, 0.15, da);
  L += cb * spike * 0.8 * fade;
  // kepala: tanduk, kumis, mata
  float s = max(da, 0.0) * r;
  float hornC = 0.05 + 0.45 * s;
  float hornM = smoothstep(0.02, 0.05, da) * (1.0 - smoothstep(0.17, 0.2, da));
  float horn = (exp(-sq((ly - hornC) / 0.007)) + exp(-sq((ly + hornC) / 0.007))) * hornM;
  float wc = 0.03 + 0.3 * s + 0.025 * sin(s * 28.0 - t * 9.0);
  float whisk = exp(-sq((abs(ly) - wc) / 0.004)) * smoothstep(0.0, 0.03, da) * (1.0 - smoothstep(0.25, 0.35, da));
  L += (mix(cb, vec3(1.0), 0.6) * horn + mix(ca, vec3(1.0), 0.4) * whisk * 0.8) * (1.0 + 0.6 * B);
  vec2 ed = vec2((da - 0.04) * r, ly - 0.012);
  float eye = exp(-dot(ed, ed) / 0.00012);
  L += (vec3(1.0, 0.2, 0.25) * 1.5 + vec3(1.0) * 0.6) * eye * (1.0 + 1.2 * B);
  return L;
}

// ===== LEGENDARY v2 =====
// Cincin kanji holografik pada bidang miring (3D): separuh bawah lewat di depan foto.
vec3 orbitText(vec2 q, float r0, float roll, float k, float R, float H, float spd, vec3 col){
  vec2 p = rot(roll) * q; vec2 e = vec2(p.x, p.y / k);
  float re = length(e), th = atan(e.y, e.x), front = -sin(th);
  if (abs(re - R) > H * 1.4 || (front < 0.0 && r0 < 1.0)) return vec3(0.0);
  float x = th / TAU * 44.0 + t * spd;
  float idw = mod(floor(x), 44.0);
  float gl = glyphAt(46.0 + floor(hash(vec2(idw, floor(t * 1.5 + idw * 0.37))) * 18.0), vec2(fract(x), (re - R) / H + 0.5), H);
  float sweep = pow(0.5 + 0.5 * cos(th * 2.0 - t * 3.0), 6.0);
  float rails = tube(abs(re - R) - H * 0.68, 0.006);
  return (mix(col, vec3(1.0), sweep * 0.7) * gl * (0.6 + 1.6 * sweep) + col * rails * 0.6) * (0.65 + 0.35 * front);
}

// Kipas sembilan bilah cahaya: menarik diri saat charge, menghunus saat BOOM.
vec3 bladeFan(float r, float ang, float su){
  float open = su < 0.0 ? 0.0 : 1.0 - exp(-su * 9.0) * cos(su * 16.0);
  float step_ = 0.34;
  float i = floor((ang - PI * 0.5) / step_ + 0.5);
  if (abs(i) > 4.0) return vec3(0.0);
  float d = (ang - PI * 0.5 - i * step_) * r;
  float tip = 1.7 + 0.55 * open - abs(i) * 0.05;
  float u = (r - 1.18) / (tip - 1.18);
  if (u < 0.0 || u > 1.0) return vec3(0.0);
  float w = 0.075 * (1.0 - pow(u, 4.0));
  float e = abs(d - 0.07 * u * u * sign(i)) - w;
  float fill = 1.0 - smoothstep(-0.01, 0.0, e);
  float flow = pow(fract(u - t * 1.2 - i * 0.11), 8.0);
  vec3 col = mix(c1, c2, mod(abs(i), 2.0));
  return col * (tube(e, 0.008) + fill * (0.12 + 0.9 * flow)) + vec3(1.0) * fill * tube(d + w * 0.55, 0.006) * 0.8;
}

// Naga mecha bervolume: pelat bersegmen, sambungan neon, sirip, kepala bertanduk.
vec4 wyrm(vec2 q, float r0, float ph, float dirS, float k, float R, vec3 ca, vec3 cb, float B){
  vec2 e = vec2(q.x, q.y / k);
  float re = length(e), th = atan(e.y, e.x);
  float head = dirS * t * 0.9 + ph;
  float u = mod((head - th) * dirS, TAU) / 4.6;
  vec3 col = vec3(0.0); float cov = 0.0;
  float front = -sin(th);
  if (u < 1.0 && (front > 0.0 || r0 > 1.0)) {
    float w = mix(0.2, 0.018, pow(u, 0.8)) * (1.0 + 0.2 * front);
    float dr = (re - R - 0.09 * sin(u * 17.0 - t * 5.0) * u) * mix(1.0, k, abs(sin(th)));
    float n = dr / w;
    if (abs(n) < 1.0) {
      float nz = sqrt(1.0 - n * n);
      float seg = fract(u * 26.0 - abs(n) * 0.45);
      float seam = tube(seg - 0.5, 0.07);
      float pulse = pow(fract(u * 2.5 - t * 1.4), 6.0);
      col = vec3(0.012, 0.016, 0.045) + ca * pow(1.0 - nz, 1.5) * 1.6 + mix(ca, cb, u) * seam * (0.35 + 2.2 * pulse)
          + vec3(1.0) * pow(max(nz * 0.8 + n * 0.55, 0.0), 14.0) * 0.55 * (0.5 + seg);
      col += cb * tube(n + 0.45, 0.09) * step(0.4, fract(u * 60.0 - t * 4.0));
      cov = 1.0 - smoothstep(0.9, 1.0, abs(n));
    }
    float spike = 0.09 * (1.0 - u) * (1.0 - abs(fract(u * 22.0) - 0.5) * 2.0);
    float o1 = dr - w * 0.85;
    if (o1 > 0.0 && o1 < spike) col += cb * 1.3;
    col += ca * exp(-max(abs(dr) - w, 0.0) * 18.0) * 0.18 * (1.0 - u);
  }
  // kepala
  vec2 hp = vec2(cos(head), sin(head) * k) * R;
  float hf_ = -sin(head);
  if (hf_ > 0.0 || r0 > 1.0) {
    vec2 f = normalize(vec2(-sin(head), cos(head) * k)) * dirS;
    vec2 d = q - hp;
    float x = dot(d, f), y = dot(d, vec2(-f.y, f.x)), ay = abs(y);
    float gape = 0.18 + 0.12 * sin(t * 6.0) + 0.4 * min(B, 1.0);
    float skull = max(max(-x - 0.16, x - 0.46), max(ay - (0.24 - max(x, 0.0) * 0.36), (x - 0.1) * gape - ay));
    if (skull < 0.0) {
      col = vec3(0.015, 0.02, 0.06) + ca * tube(skull, 0.018) * 1.6 + cb * tube(ay - 0.11 + x * 0.15, 0.008) * step(x, 0.3)
          + vec3(1.0) * step(0.55, fract(x * 14.0)) * tube(ay - (x - 0.1) * gape - 0.018, 0.012) * step(0.14, x);
      cov = 1.0;
    }
    float back = -x;
    if (back > 0.0 && back < 0.6) {
      col += mix(c3, vec3(1.0), 0.45) * tube(ay - 0.12 - back * back * 0.8, 0.022 * (1.0 - back * 1.5)) * 0.9;
      col += cb * tube(fract(ay * 13.0 - back * 5.0 + t * 4.0) - 0.5, 0.14) * step(0.13, ay) * step(ay, 0.3 - back * 0.3) * 0.9;
    }
    if (x > -0.6 && x < 0.34) col += ca * tube(ay - 0.17 - (0.34 - x) * 0.2 - 0.07 * sin(x * 13.0 + t * 9.0), 0.007);
    vec2 ee = vec2((x - 0.1) * 0.6, ay - 0.1);
    col += vec3(1.0, 0.2, 0.3) * exp(-dot(ee, ee) * 1600.0) * 3.0 + vec3(1.0) * exp(-dot(ee, ee) * 9000.0) * 2.0;
    if (x > 0.44) col += mix(cb, vec3(1.0), 0.4) * exp(-y * y / (0.002 + (x - 0.44) * 0.04)) * fbm(vec2(x * 9.0 - t * 16.0, y * 14.0)) * exp(-(x - 0.44) * 3.0) * (0.4 + 2.5 * B);
  }
  return vec4(col, cov);
}

void main(){
  vec2 q0 = v * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r0 = length(q0);
  float mq = length(vec2(q0.x * 0.95, q0.y * (q0.y > 0.0 ? 0.9 : 1.05)));
  float mask = (1.0 - smoothstep(2.35, 2.9, mq)) * (1.0 - smoothstep(0.86, 1.0, max(abs(v.x), abs(v.y))));
  if ((r0 < 0.8 && grade * TMAX < T_LEG - 0.5) || mask < 0.002) { fragColor = vec4(0.0); return; }
  float ang0 = atan(q0.y, q0.x);
  float g = grade;
  float breath = 0.94 + 0.06 * sin(t * 2.1) + 0.03 * sin(t * 5.3 + 1.7);

  // ---- jam overdrive: charge (0 .. SURGE_AT) lalu BOOM yang meluruh ----
  float ph = mod(t, SURGE_P);
  float su = ph - SURGE_AT;
  float boom = su > 0.0 ? exp(-su * 3.2) : 0.0;
  float charge = ph < SURGE_AT ? ph / SURGE_AT : 0.0;
  // ---- rarity: T = indeks tier kontinu; sg = kekuatan BOOM naik LINEAR dari rare sampai legendary ----
  float T = g * TMAX;
  float kM = ramp(T_MYTHIC);
  float kL = ramp(T_LEG);
  float cyc = floor(t / SURGE_P);
  float mega = kL * step(0.5, mod(cyc, 2.0));      // legendary: tiap siklus genap = MEGA BOOM
  float sg = 0.22 + 0.085 * T;
  float B = min(boom * sg * (1.0 + (0.6 - 0.15 * kL) * mega), 1.7 - 0.5 * kL);

  // ---- distorsi: lensa shockwave + data-mosh pita horizontal ----
  vec2 q = q0 * (1.0 + 0.16 * kL * charge * charge);
  if (su > 0.0 && su < 1.4) {
    float rw = 1.0 + su * 3.2;
    float lens = exp(-sq((r0 - rw) / 0.2));
    q -= q0 / max(r0, 0.001) * lens * 0.10 * B;
  }
  float gt = floor(t * 7.0);
  float burst = step(0.82 - 0.017 * T, hash(vec2(gt, 9.1)));
  float gsev = max(burst * (0.25 + 0.03 * T), B);
  float band = floor(q0.y * 11.0);
  float ft = floor(t * 20.0);
  float tear = step(1.0 - 0.2 * gsev, hash(vec2(band, ft)));
  q.x += tear * (hash(vec2(band, ft + 4.4)) - 0.5) * 0.4;
  float r = length(q);
  float ang = atan(q.y, q.x);

  // pusaran (mythic+): lapisan berputar sedikit, menghentak saat BOOM
  vec2 qs = q;
  if (kM > 0.003 && lite < 0.5) {
    float sw = kM * (0.16 * sin(t * 0.7) + 0.55 * B) * exp(-sq((r0 - 1.6) / 0.7));
    qs = rot(sw) * q;
  }

  vec3 hb = vec3(0.0);   // latar: bisa tertutup gedung
  vec3 hf = vec3(0.0);   // depan: HUD, petir, jejak lampu

  // kabut uap kota
  float ringZone = smoothstep(0.95, 1.25, r) * (1.0 - smoothstep(1.9, 2.4, r));
  float fogn = fbm(qs * 1.25 + vec2(t * 0.07, -t * 0.32));
  hb += mix(c2, c1, smoothstep(-1.4, 1.4, q.y)) * fogn * fogn * ringZone * (0.16 + 0.5 * B + 0.12 * charge);

  // terowongan torii: tendangan maju dua gerbang tepat saat BOOM
  float N = lite > 0.5 ? 3.0 : (T < T_EPIC - 0.5 ? 2.0 : (T < T_MYTHIC - 0.5 ? 3.0 : 4.0));
  float flow = t * 0.3125 + smoothstep(0.0, 0.7, su) * (2.0 + 2.0 * mega) / N;
  if (kM > 0.003) hb += sunDisc(q0, B, kM);
  if (kL > 0.003) hb += (sunRays(r0, ang0, B, mega, kL) + bladeFan(length(q), atan(q.y, q.x), su) * 0.9) * kL;
  hb += toriiTunnel(q, g, flow, N, B);
  hb += rain(q, g);
  if (lite < 0.5) {
    hb += glyphRain(qs, g) * 0.9;
    hb += halftone(q0, r0, g, B);
    hb += stamp(q, su, B, g) * (1.0 + 0.5 * mega);
    if (kM > 0.003) hb += pillars(q0, B, kM);
    if (kL > 0.003) {
      hb += aurora(q0, r0, B, kL);
    }
  }

  // rim neon dengan pemisahan RGB
  float gs = (hash(vec2(gt, 7.3)) - 0.5) * (0.12 * burst + 0.2 * B);
  float d0 = max(r0 - 0.97, 0.0);
  float dR = max(length(q0 + vec2(gs, 0.0)) - 0.97, 0.0);
  float dB = max(length(q0 - vec2(gs, 0.0)) - 0.97, 0.0);
  float flickR = 0.93 + 0.07 * sin(t * 23.0) * sin(t * 5.3 + 1.0);
  float rimK = 1.0 + 0.9 * charge * charge + (1.3 - 0.5 * kL) * B;
  hf += mix(c1, c2, 0.25) * vec3(exp(-dR * 18.0), exp(-d0 * 18.0), exp(-dB * 18.0)) * 0.95 * (0.75 + 0.045 * T) * flickR * rimK;
  hf += c1 * exp(-d0 * 5.0) * 0.28 * rimK;
  // dua komet mengorbit di rim
  float tubeR = exp(-sq((r0 - 1.0) / 0.018));
  float ca1 = pow(0.5 + 0.5 * cos(ang0 - t * 1.6), 28.0);
  float ca2 = pow(0.5 + 0.5 * cos(ang0 + t * 1.05 + 2.0), 40.0);
  float ca3 = pow(0.5 + 0.5 * cos(ang0 - t * 2.3 + 4.0), 60.0);
  float ca4 = pow(0.5 + 0.5 * cos(ang0 + t * 2.9 + 1.0), 80.0);
  hf += (mix(c1, vec3(1.0), 0.6) * ca1 + mix(c2, vec3(1.0), 0.6) * ca2 + mix(c3, vec3(1.0), 0.6) * ca3 * kM + mix(c3, vec3(1.0), 0.85) * ca4 * kL) * tubeR * 1.6 * smoothstep(0.3, 1.0, T);

  hf += hud(r0, ang0, g);
  if (lite < 0.5) {
    hf += textRing(r, ang, g, B);
    if (kM > 0.003) hf += textRing2(r, ang, B) * kM;
  }
  hf += trails(qs, g, B);
  hf += petals(qs, g);

  // naga neon (legendary): tier 13 membawa dua naga yang berlawanan arah
  if (lite < 0.5 && kL > 0.003) {
  }

  // BOOM: shockwave RGB-split, kilatan, garis fokus, petir
  if (su > 0.0) {
    float rw = 1.0 + su * 3.2;
    float wdt = 0.03 + 0.06 * su;
    float e = exp(-su * 1.7) * sg;
    vec3 ringC = vec3(exp(-sq((r0 - rw - 0.03) / wdt)), exp(-sq((r0 - rw) / wdt)), exp(-sq((r0 - rw + 0.03) / wdt)));
    hf += mix(c1, vec3(1.0), 0.5) * ringC * e * (1.5 - 0.4 * kL);
    float rw2 = 1.0 + max(su - 0.16, 0.0) * 2.6;
    hf += c2 * exp(-sq((r0 - rw2) / (wdt * 1.6))) * e * 0.6 * step(0.16, su);
    hf += mix(c1, vec3(1.0), 0.7) * exp(-max(r0 - 0.97, 0.0) * 3.0) * exp(-su * 7.0) * (0.55 - 0.2 * kL) * sg;
    // shockwave tambahan: 1 di mythic, +2 saat MEGA
    float extra = floor(kM + 0.5) + 2.0 * mega;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float lag = 0.3 + 0.13 * fi;
      if (fi < extra && su > lag) {
        float rwi = 1.0 + (su - lag) * (3.0 - 0.3 * fi);
        hf += mix(mix(c1, c2, mod(fi, 2.0)), vec3(1.0), 0.45) * exp(-sq((r0 - rwi) / (wdt * 1.2))) * exp(-(su - lag) * 1.9) * sg * 0.9;
      }
    }
    // streak anamorfik horizontal (+ vertikal saat MEGA) dan flash putih MEGA
    float stw = 0.010 + 0.03 * su;
    hf += mix(c1, vec3(1.0), 0.6) * (exp(-sq(q0.y / stw)) * exp(-abs(q0.x) * 0.8) + mega * exp(-sq(q0.x / stw)) * exp(-abs(q0.y) * 0.8)) * exp(-su * 4.5) * kM * sg * 1.2 * smoothstep(0.95, 1.1, r0);
    hf += mix(c3, vec3(1.0), 0.6) * exp(-su * 9.0) * mega * 0.18 * smoothstep(0.95, 1.15, r0) * (1.0 - smoothstep(1.7, 2.4, r0));
    if (lite < 0.5) {
      hf += focusLines(r0, ang0, su, sg * ramp(T_EPIC));
      hf += bolts(r0, ang0, B, g);
    }
  } else if (lite < 0.5) {
    hf += bolts(r0, ang0, 0.0, g);
  }

  // glitch: garis horizontal terang sesaat
  float gy = mix(-1.15, 1.15, hash(vec2(gt, 3.7)));
  float gw = 0.03 + 0.07 * hash(vec2(gt, 6.3));
  float gx = mix(-0.9, 0.9, hash(vec2(gt, 1.9)));
  float bar = (1.0 - smoothstep(0.0, gw, abs(q0.y - gy))) * (1.0 - smoothstep(0.03, 0.18, abs(q0.x - gx)));
  hf += mix(c1, c2, step(0.5, hash(vec2(gt, 5.5)))) * bar * burst * 0.55;

  float dk;
  vec3 skL = skyline(q, g, dk);
  dk *= mask * min(1.0, power);

  float faceK = mix(1.0, smoothstep(0.96, 1.0, r0), step(0.001, kL));
  float pm = mask * power * breath * faceK * (1.0 - 0.5 * kL * charge);
  dk *= faceK;
  skL *= faceK;
  hb *= pm;
  hf *= pm;
  vec3 tb = 1.0 - exp(-hb * 1.15);
  float od = dk * 0.93;
  vec3 rgb = tb * (1.0 - od) + vec3(0.010, 0.014, 0.040) * od;
  float alpha = max3(tb) * (1.0 - od) + od;
  vec3 tl = 1.0 - exp(-skL * mask * power * 1.2);
  rgb += tl;
  alpha = max(alpha, max3(tl));
  vec3 tf = 1.0 - exp(-hf * 1.15);
  rgb += tf;
  float af = max3(tf);
  alpha = alpha + af - alpha * af;
  alpha = clamp(alpha, 0.0, 1.0);
  if (kL > 0.003) {
    // lapisan depan 3D: dua cincin kanji bersilang lalu naga (kembar di tier 13)
    vec3 ot = orbitText(q0, r0, 0.42, 0.34, 1.72, 0.17, 2.0, c1) + orbitText(q0, r0, -0.5, 0.27, 1.9, 0.13, -2.6, c2);
    vec3 glowF = 1.0 - exp(-ot * 1.2 * kL * mask);
    rgb = rgb + glowF * (1.0 - rgb);
    alpha = max(alpha, max3(glowF));
    for (int i = 0; i < 2; i++) {
      if (i == 1 && g * TMAX < 12.5) break;
      vec4 w = i == 0 ? wyrm(q, r0, 0.0, 1.0, 0.62, 1.46, c1, c2, B) : wyrm(q, r0, 3.14, 1.0, 0.8, 1.55, c2, c3, B);
      vec3 wc = 1.0 - exp(-w.rgb * 1.3);
      float cv = w.a * mask * kL;
      rgb = mix(rgb, wc, cv) + wc * (1.0 - cv) * mask * kL;
      alpha = max(alpha, max(cv, max3(wc) * mask * kL));
    }
  }
  rgb = min(rgb, vec3(alpha));
  float dn = (hash(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.004, alpha);
  alpha = clamp(alpha + dn, 0.0, 1.0);
  rgb = clamp(rgb + dn, 0.0, alpha);
  fragColor = vec4(rgb, alpha);
}`;

const BRIGHT_FS = `#version 300 es
precision mediump float;
in vec2 v; out vec4 fragColor;
uniform sampler2D tex; uniform vec2 px; uniform float thr, knee;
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
in vec2 v; out vec4 fragColor;
uniform sampler2D tex; uniform vec2 dir;
void main(){
  vec2 uv = v * 0.5 + 0.5;
  vec4 s = texture(tex, uv) * 0.2270270270;
  s += (texture(tex, uv + dir * 1.3846153846) + texture(tex, uv - dir * 1.3846153846)) * 0.3162162162;
  s += (texture(tex, uv + dir * 3.2307692308) + texture(tex, uv - dir * 3.2307692308)) * 0.0702702703;
  fragColor = s;
}`;

const COMP_FS = `#version 300 es
precision mediump float;
in vec2 v; out vec4 fragColor;
uniform sampler2D scene, b1, b2; uniform float k1, k2, ca;
void main(){
  vec2 uv = v * 0.5 + 0.5;
  vec2 d = (uv - 0.5) * ca;
  vec4 sr = texture(scene, uv - d), sg = texture(scene, uv), sb = texture(scene, uv + d);
  vec3 s = vec3(sr.r, sg.g, sb.b);
  float a = max(sg.a, max(sr.a, sb.a));
  vec3 b = texture(b1, uv).rgb * k1 + texture(b2, uv).rgb * k2;
  float bl = max(b.r, max(b.g, b.b));
  b = mix(b, vec3(bl), 0.2);
  vec3 rgb = s + b;
  float alpha = clamp(a + bl * 0.9, 0.0, 1.0);
  rgb = min(rgb, vec3(alpha));
  float edgeFade = 1.0 - smoothstep(0.72, 0.96, max(abs(v.x), abs(v.y)));
  fragColor = vec4(rgb * edgeFade, alpha * edgeFade);
}`;

type Tgt = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type Rig = { A: Tgt; B: Tgt; C: Tgt; D: Tgt; E: Tgt };
type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };

let gl: WebGL2RenderingContext | null = null;
let failed = false;
let progs: { scene: Prog; bright: Prog; blur: Prog; comp: Prog } | null = null;
let atlasTex: WebGLTexture | null = null;
const rigs = new Map<number, Rig>();

function makeProg(ctx: WebGL2RenderingContext, vs: string, fs: string, names: string[]): Prog | null {
  const p = ctx.createProgram();
  if (!p) return null;
  for (const [type, src] of [[ctx.VERTEX_SHADER, vs], [ctx.FRAGMENT_SHADER, fs]] as const) {
    const sh = ctx.createShader(type)!;
    ctx.shaderSource(sh, src);
    ctx.compileShader(sh);
    if (!ctx.getShaderParameter(sh, ctx.COMPILE_STATUS)) {
      console.warn("[TokyoAura] shader gagal:", ctx.getShaderInfoLog(sh));
      return null;
    }
    ctx.attachShader(p, sh);
  }
  ctx.bindAttribLocation(p, 0, "p");
  ctx.linkProgram(p);
  if (!ctx.getProgramParameter(p, ctx.LINK_STATUS)) return null;
  return { p, u: Object.fromEntries(names.map((n) => [n, ctx.getUniformLocation(p, n)])) };
}

/** Atlas 8x8 glyph katakana + kanji, digambar sekali lewat canvas 2D memakai font Jepang sistem. */
function makeAtlas(ctx: WebGL2RenderingContext): WebGLTexture | null {
  const tex = ctx.createTexture();
  if (!tex) return null;
  const cv = document.createElement("canvas");
  cv.width = cv.height = CELL * 8;
  const c2d = cv.getContext("2d");
  if (c2d) {
    c2d.clearRect(0, 0, cv.width, cv.height);
    c2d.fillStyle = "#fff";
    c2d.textAlign = "center";
    c2d.textBaseline = "middle";
    c2d.font = `700 ${Math.round(CELL * 0.7)}px "Noto Sans JP","Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic","Meiryo","MS Gothic","Noto Sans CJK JP",sans-serif`;
    Array.from(GLYPHS).forEach((ch, i) => {
      c2d.fillText(ch, ((i % 8) + 0.5) * CELL, (Math.floor(i / 8) + 0.5) * CELL + CELL * 0.03);
    });
  }
  ctx.bindTexture(ctx.TEXTURE_2D, tex);
  ctx.pixelStorei(ctx.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
  ctx.pixelStorei(ctx.UNPACK_FLIP_Y_WEBGL, 0);
  if (c2d) ctx.texImage2D(ctx.TEXTURE_2D, 0, ctx.RGBA, ctx.RGBA, ctx.UNSIGNED_BYTE, cv);
  else ctx.texImage2D(ctx.TEXTURE_2D, 0, ctx.RGBA, 1, 1, 0, ctx.RGBA, ctx.UNSIGNED_BYTE, new Uint8Array(4));
  ctx.generateMipmap(ctx.TEXTURE_2D);
  ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.LINEAR_MIPMAP_LINEAR);
  ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.LINEAR);
  ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
  ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
  ctx.bindTexture(ctx.TEXTURE_2D, null);
  return tex;
}

function init() {
  if (gl || failed) return gl;
  const ctx = document.createElement("canvas").getContext("webgl2", { alpha: true, premultipliedAlpha: true, depth: false, stencil: false, antialias: false });
  if (!ctx) { failed = true; return null; }
  const scene = makeProg(ctx, VS, FS, ["c1", "c2", "c3", "t", "power", "grade", "lite", "pxq", "atlas"]);
  const bright = makeProg(ctx, VS, BRIGHT_FS, ["tex", "px", "thr", "knee"]);
  const blur = makeProg(ctx, VS, BLUR_FS, ["tex", "dir"]);
  const comp = makeProg(ctx, VS, COMP_FS, ["scene", "b1", "b2", "k1", "k2", "ca"]);
  if (!scene || !bright || !blur || !comp) { failed = true; return null; }
  progs = { scene, bright, blur, comp };
  atlasTex = makeAtlas(ctx);
  if (!atlasTex) { failed = true; return null; }
  ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer());
  ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
  ctx.enableVertexAttribArray(0);
  ctx.vertexAttribPointer(0, 2, ctx.FLOAT, false, 0, 0);
  ctx.disable(ctx.BLEND);
  ctx.canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    gl = null;
    progs = null;
    atlasTex = null;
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

function getRig(ctx: WebGL2RenderingContext, size: number): Rig | null {
  const known = rigs.get(size);
  if (known) return known;
  if (rigs.size >= 6) {
    const oldest = rigs.keys().next().value as number;
    const o = rigs.get(oldest)!;
    for (const tg of [o.A, o.B, o.C, o.D, o.E]) {
      ctx.deleteTexture(tg.tex);
      ctx.deleteFramebuffer(tg.fbo);
    }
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

/** Kekuatan BOOM 0..1 pada waktu t: sama persis dengan rumus di shader, dipakai untuk bloom, aberasi, dan variabel CSS. */
export function cyberSurge(t: number, tier = TMAX): number {
  const su = (t % SURGE_P) - SURGE_AT;
  if (su <= 0) return 0;
  const sm = (a: number, b: number, x: number) => {
    const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  const kL = sm(T_LEG - 1, T_LEG, tier);
  const mega = kL * (Math.floor(t / SURGE_P) % 2);
  const sg = 0.22 + 0.085 * tier;
  return Math.min(1.7 - 0.5 * kL, Math.exp(-su * 3.2) * sg * (1 + (0.6 - 0.15 * kL) * mega));
}

type Frame = { rgb: number[][]; t: number; power: number; grade: number; lite: boolean; surge: number };

function renderGL(size: number, f: Frame): HTMLCanvasElement | null {
  const g = init();
  if (!g || g.isContextLost() || !progs || !atlasTex) return null;
  const out = g.canvas as HTMLCanvasElement;
  if (out.width < size || out.height < size) out.width = out.height = Math.max(out.width, out.height, size);
  const rig = getRig(g, size);
  if (!rig) return null;
  const { scene, bright, blur, comp } = progs;
  const { A, B, C, D, E } = rig;
  // 0 di bawah mythic, naik ke 1 tepat di tier legendary pertama: bloom legendary dibuat lebih tenang agar detailnya terbaca.
  const lg = Math.min(1, Math.max(0, f.grade * TMAX - (T_LEG - 1)));

  pass(g, scene, A, [0, 0, size, size], [atlasTex], (u) => {
    (["c1", "c2", "c3"] as const).forEach((n, i) => g.uniform3f(u[n], f.rgb[i][0], f.rgb[i][1], f.rgb[i][2]));
    g.uniform1f(u.t, f.t % 640);
    g.uniform1f(u.power, f.power);
    g.uniform1f(u.grade, f.grade);
    g.uniform1f(u.lite, f.lite ? 1 : 0);
    g.uniform1f(u.pxq, size / (2 * SPAN));
    g.uniform1i(u.atlas, 0);
  });
  pass(g, bright, B, [0, 0, B.w, B.h], [A.tex], (u) => {
    g.uniform1i(u.tex, 0);
    g.uniform2f(u.px, 1 / size, 1 / size);
    g.uniform1f(u.thr, 0.42 + 0.14 * lg);
    g.uniform1f(u.knee, 0.18);
  });
  const blurPass = (from: Tgt, to: Tgt, dx: number, dy: number) =>
    pass(g, blur, to, [0, 0, to.w, to.h], [from.tex], (u) => {
      g.uniform1i(u.tex, 0);
      g.uniform2f(u.dir, dx / from.w, dy / from.h);
    });
  blurPass(B, C, 1, 0);
  blurPass(C, B, 0, 1);
  blurPass(B, D, 1.5, 0);
  blurPass(D, E, 0, 1.5);
  blurPass(E, D, 1.5, 0);
  blurPass(D, E, 0, 1.5);
  pass(g, comp, null, [0, out.height - size, size, size], [A.tex, B.tex, E.tex], (u) => {
    g.uniform1i(u.scene, 0);
    g.uniform1i(u.b1, 1);
    g.uniform1i(u.b2, 2);
    // BOOM: bloom menggembung dan RGB terpisah lebar
    // bloom dan aberasi dasar ikut naik bersama rank, jadi legendary selalu lebih "berpendar" dari rare
    g.uniform1f(u.k1, (0.7 + 0.25 * f.grade + 0.3 * f.surge) * (1 - 0.34 * lg));
    g.uniform1f(u.k2, (0.85 + 0.35 * f.grade + 0.5 * f.surge) * (1 - 0.34 * lg));
    g.uniform1f(u.ca, (0.004 + 0.006 * f.grade + 0.02 * f.surge) * (1 - 0.4 * lg));
  });
  return out;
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

function hueShift([r, g, b]: number[], deg: number): number[] {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2, dl = mx - mn;
  let h = 0, s = 0;
  if (dl > 0) {
    s = l > 0.5 ? dl / (2 - mx - mn) : dl / (mx + mn);
    if (mx === r) h = (g - b) / dl + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / dl + 2;
    else h = (r - g) / dl + 4;
    h *= 60;
  }
  h = (((h + deg) % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rr = 0, gg = 0, bb = 0;
  if (h < 60) [rr, gg] = [c, x];
  else if (h < 120) [rr, gg] = [x, c];
  else if (h < 180) [gg, bb] = [c, x];
  else if (h < 240) [gg, bb] = [x, c];
  else if (h < 300) [rr, bb] = [x, c];
  else [rr, bb] = [c, x];
  return [rr + m, gg + m, bb + m];
}

export default function TokyoAura({ colors, strength, grade, speed = 1, prism = false, compact = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const goal = useRef({ colors, strength, grade, speed, prism, compact });
  goal.current = { colors, strength, grade, speed, prism, compact };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = { rgb: goal.current.colors.map(parse), power: 0, grade: goal.current.grade };
    // Root frame menerima --cp-surge supaya cincin, papan kanji, dan hanko di DOM ikut menyala saat BOOM.
    const root = canvas.closest<HTMLElement>("[data-rank-side]");
    let clock = 0;
    let prev: number | null = null;
    let visible = true;
    let lastSurge = 0;

    const draw = (seconds: number) => {
      const g0 = goal.current;
      const dt = prev === null ? 0 : Math.min(0.1, Math.max(0, seconds - prev));
      prev = seconds;
      const snap = reduced || !!canvas.closest(".rf-still");
      const k = snap ? 1 : 1 - Math.exp(-dt * 3);
      clock += dt * g0.speed * 0.75;
      if (snap) clock = 3.7;
      g0.colors.forEach((s, i) => {
        const to = parse(s);
        for (let j = 0; j < 3; j++) cur.rgb[i][j] += (to[j] - cur.rgb[i][j]) * k;
      });
      cur.power += (g0.strength - cur.power) * k;
      cur.grade += (g0.grade - cur.grade) * k;

      const surge = snap ? 0 : cyberSurge(clock % 640, cur.grade * TMAX);
      // CSS dibatasi 1.3 supaya DOM tidak gosong; legendary MEGA tetap terasa paling kuat
      const legend = Math.min(1, Math.max(0, cur.grade * TMAX - (T_LEG - 1)));
      if (root && (surge > 0.004 || lastSurge > 0.004)) root.style.setProperty("--cp-surge", (Math.min(1.3, surge) * (1 - 0.4 * legend)).toFixed(3));
      lastSurge = surge;

      const size = Math.max(1, Math.round(canvas.clientWidth * getRenderScale()));
      if (canvas.width !== size) canvas.width = canvas.height = size;
      ctx.clearRect(0, 0, size, size);
      const shift = g0.prism ? (clock * 40) % 360 : 0;
      const rgb = g0.prism ? cur.rgb.map((c) => hueShift(c, shift)) : cur.rgb;
      const out = renderGL(size, { rgb, t: clock, power: cur.power, grade: cur.grade, lite: g0.compact, surge });
      if (!out) {
        const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        glow.addColorStop(0.2, `rgba(${g0.colors[0]},${Math.min(1, cur.power * 0.5)})`);
        glow.addColorStop(0.6, `rgba(${g0.colors[0]},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);
        return;
      }
      ctx.drawImage(out, 0, 0, size, size, 0, 0, size, size);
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
      root?.style.removeProperty("--cp-surge");
    };
  }, []);

  const offset = `${-(SPAN - 1) * 50}%`;
  const box = { position: "absolute", left: offset, top: `${-(SPAN - 1) * 50 - LIFT * 100}%`, width: `${SPAN * 100}%`, height: `${SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" } as const;
  return <canvas ref={ref} aria-hidden style={box} />;
}