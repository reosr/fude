"use client";

import { useEffect, useRef, type RefObject } from "react";
import { getRenderScale, isLowEndDevice } from "@/lib/device-tier";
<<<<<<< HEAD
import { startChargeSfx, playBurstSfx } from "@/lib/gacha-sfx";

/**
 * GachaFxCanvas v3 "Kintsugi": renderer WebGL2 multi-pass untuk gacha (satu kanvas, satu garis waktu).
 *
 * TEMA: lak hitam yang retak. Retakan voronoi menjalar dari pusat dan terisi emas yang berdenyut,
 * enso (lingkaran kuas satu goresan) digambar mengikuti progres charge, lalu layar "pecah":
 * gelombang melintas, retakan melebar dan menyala, sel berkilat, serpihan kinpaku berjatuhan.
 *
 * PIPELINE (per frame)
 *   1. SCENE      shader prosedural HDR (retakan, enso, kinpaku, bulan, gunung tinta, torii, orbital,
 *                 katana, pelangi legendary; semua bergantung rarity)
 *   2. PARTIKEL   ~4000 partikel instanced (motes tersedot, percikan, bara, sakura, kilau)
 *   3. BLOOM      bright-pass + dual-filter down/up 5 level
 *   4. STREAK     flare anamorphic horizontal
 *   5. COMPOSITE  god rays, lens ghost, chromatic aberration, zoom punch, ACES, vinyet, grain
 *
 * TIMELINE
 *   0 .. chargeSeconds : CHARGE  (retakan menjalar, enso tergambar, orb menyusut)
 *   hit-stop 80 ms     : frame dibekukan di puncak
 *   sesudahnya         : BURST  (layar pecah, flash, shockwave) lalu ambient per rarity
=======
import { startChargeSfx, playBurstSfx, chargeBeatTimes } from "@/lib/gacha-sfx";

/**
 * GachaFxCanvas v5 "Hōjin" (方陣, lingkaran pemanggilan): renderer WebGL2 multi-pass, satu kanvas, satu garis waktu.
 *
 * TEMA: langit malam pekat. CHARGE (v6): pita energi tebal berputar makin cepat ke pusat, lingkaran pemanggilan
 * menggambar dirinya, tiap ketukan taiko memancarkan gelombang dari orb plasma, warna bergeser dari biru dingin ke
 * warna rarity di tengah charge (kilatan "tell"), retakan kaca menjalar dari pusat ke seluruh layar, kamera
 * menarik masuk, lalu overload sunburst putih sebelum meledak.
 * Saat burst: kilat, pilar cahaya naik, lingkaran meledak keluar, cincin kejut, bintang berdesir,
 * lalu ambient per rarity (sinar, tirai aurora, sunburst legendary).
 *
 * ESKALASI RARITY (index 0..5): energi ledakan, tinggi pilar, jumlah cincin kejut (2..7) dan jumlah percikan naik bertahap.
 *   1+  cincin kejut, percikan
 *   2+  sinar berputar, kilau lensa horizontal, komet, bokeh, cahaya berkumpul saat charge, refraksi gelombang kejut
 *   3+  tirai aurora, cincin prisma pelangi, kelopak
 *   4+  petir (juga saat charge), korona bergerigi
 *   5   matahari penuh, mandala cahaya, serangan kedua pada +0,9 s
 * v8: TEROWONGAN TORII 3D (raymarching SDF, bukan relik bola): terowongan gerbang torii di atas air dengan pantulan.
 *   Gerbang = 1 (common) .. 6 (legendary), tumbuh dari air terjauh dulu, cahaya berlari menyusuri terowongan,
 *   lentera kertas di rare+, kilat beruntun saat burst sambil kamera menerobos gerbang. Legendary: matahari terbit di ujung.
 * v7 (tambahan): riak lantai (semua rarity, 1..4 gelombang), serpihan orbit elips (rare+), lingkaran lantai
 *   berperspektif saat charge dan burst (epic+), garis kecepatan manga (epic+), pita heliks melilit pilar (mythic+),
 *   matahari terbit di akhir charge dan hujan aksara emas saat burst (legendary).
 * POST memakai tonemap yang menjaga warna rarity (hanya inti yang memutih) plus titik hitam dan kurva kontras.
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
 *
 * PIPELINE: SCENE (HDR prosedural) -> PARTIKEL (~3000, dihitung di GPU) -> BLOOM 5 level -> COMPOSITE
 * (god rays, chromatic aberration, zoom punch, ACES, vinyet, grain).
 *
 * TIMELINE: 0..chargeSeconds charge, hit-stop 80 ms, lalu burst + ambient.
 * Tanpa WebGL2 / shader gagal / reduced-motion: tetap memanggil onBurst tepat waktu.
 */

const HDR_FALLBACK_STORE = 0.25;

const FULL_VS = `#version 300 es
void main(){
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/* ============================== SCENE ============================== */
const SCENE_FS = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec2 uC;
uniform float uEr;
uniform float t;
uniform float uTc;
uniform float uR;
uniform float uPulse;
uniform float uBA;
uniform float uBB;
uniform vec3 uA;
uniform vec3 uB;
uniform float uStore;
uniform vec2 uMouse;
uniform float uPulse;
uniform vec2 uPulsePos;
out vec4 o;

<<<<<<< HEAD
float hash(vec2 p){ return fract(sin(dot(mod(p, 64.0), vec2(12.9898, 78.233))) * 43758.5453); }
float hash1(float x){ return fract(sin(x * 127.1 + 311.7) * 43758.5453); }
vec2 hash2(vec2 p){
  p = vec2(dot(mod(p, 64.0), vec2(127.1, 311.7)), dot(mod(p, 64.0), vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}
vec3 hue(float h){ return 0.5 + 0.5 * cos(6.28318 * (h + vec3(0.0, 0.33, 0.67))); }
float g1(float x, float w){ float u = x / w; return exp(-u * u); }

=======
const float TAU = 6.28318530718;
const float PI = 3.14159265359;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash1(float x){ return fract(sin(x * 127.1 + 311.7) * 43758.5453); }
float g1(float x, float w){ float u = x / w; return exp(-u * u); }
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}
<<<<<<< HEAD

// Voronoi dengan jarak ke tepi sel. x = jarak tepi, y/z = hash sel, w = jarak ke titik sel.
vec4 vor(vec2 x){
  vec2 n = floor(x);
  vec2 f = fract(x);
  vec2 mg = vec2(0.0);
  vec2 mr = vec2(0.0);
  float md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 pt = hash2(n + g) * 0.9 + 0.05;
      vec2 rv = g + pt - f;
      float d = dot(rv, rv);
      if (d < md) { md = d; mr = rv; mg = g; }
    }
  }
  float ed = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 pt = hash2(n + g) * 0.9 + 0.05;
      vec2 rv = g + pt - f;
      vec2 dl = rv - mr;
      if (dot(dl, dl) > 1e-5) ed = min(ed, dot(0.5 * (mr + rv), normalize(dl)));
    }
  }
  vec2 id = n + mg;
  return vec4(ed, hash(id + 3.3), hash(id + 17.7), sqrt(md));
}

// Garis retakan berisi emas: ketebalan tidak rata seperti kintsugi asli.
float crackLine(float e, float wscale, float wn){
  float w = (0.035 + 0.06 * wn) * wscale;
  return smoothstep(w, w * 0.3, e) + exp(-e * e / (w * w * 9.0)) * 0.35;
}

// Enso: lingkaran kuas satu goresan. Tebal di awal, menipis dan kering di ujung.
float enso(vec2 q, float prog, float R, float seed, float tm){
  float r = length(q);
  float s = fract(atan(q.x, q.y) / 6.28318);
  float rr = r - R - (vnoise(vec2(s * 9.0, seed)) - 0.5) * 0.035;
  float w = mix(0.06, 0.009, s) * (0.8 + 0.4 * vnoise(vec2(s * 5.0 + seed, 1.0)));
  float body = smoothstep(w, w * 0.25, abs(rr));
  float bristle = 0.5 + 0.5 * vnoise(vec2(s * 150.0, rr * 70.0 + seed));
  body *= mix(1.0, bristle, smoothstep(0.25, 1.0, s));
  float gap = step(s, 0.94);
  float shown = smoothstep(prog, prog - 0.03, s);
  float sweep = 0.65 + 0.35 * cos((s - tm * 0.12) * 6.28318);
  return body * gap * shown * sweep;
}

float rbox(vec2 p, vec2 c, vec2 hs){
  vec2 d = abs(p - c) - hs;
  return smoothstep(0.004, -0.004, max(d.x, d.y));
=======
float seg(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
}
// Sisi poligon beraturan (n sisi, jari-jari R, putaran rot), berpendar tipis.
float polyEdge(vec2 q, float n, float R, float rot, float w){
  float ang = atan(q.y, q.x) - rot;
  float sector = TAU / n;
  float a = mod(ang, sector) - 0.5 * sector;
  float r = length(q);
  float d = abs(r * cos(a) - R * cos(PI / n));
  float along = abs(r * sin(a));
  float lim = R * sin(PI / n);
  return g1(d, w) * (1.0 - smoothstep(lim - w, lim + w, along));
}
// Cincin rune: tiap sel berisi goresan acak mirip aksara.
float runes(vec2 q, float R, float H, float n, float rot, float w){
  float r = length(q);
  float ang = atan(q.y, q.x) - rot;
  float cell = ang / TAU * n;
  float id = floor(cell);
  vec2 p = vec2((fract(cell) - 0.5) * (TAU * R / n) / H, (r - R) / H);
  if (abs(p.y) > 0.62 || abs(p.x) > 0.62) return 0.0;
  float h1 = hash1(id);
  float h2 = hash1(id + 13.0);
  float h3 = hash1(id + 29.0);
  float h4 = hash1(id + 47.0);
  float d = 9.0;
  d = min(d, seg(p, vec2(-0.34, (h1 - 0.5) * 0.5), vec2(0.34, (h1 - 0.5) * 0.5 + (h2 - 0.5) * 0.2)));
  d = min(d, seg(p, vec2((h2 - 0.5) * 0.5, -0.4), vec2((h2 - 0.5) * 0.5 + (h3 - 0.5) * 0.2, 0.4)));
  if (h3 > 0.35) d = min(d, seg(p, vec2(-0.3, (h4 - 0.5) * 0.6), vec2(0.3, -0.35)));
  if (h4 > 0.5) d = min(d, seg(p, vec2(0.25, 0.35), vec2(0.36, 0.1)));
  if (h1 > 0.6) d = min(d, abs(length(p - vec2((h3 - 0.5) * 0.6, 0.3)) - 0.07));
  return g1(d, w / H);
}
// Menggambar searah jarum jam: 0 = belum, >=1.03 = penuh.
float sweep(float ang, float p, float off){
  float s = fract(ang / TAU + off);
  return 1.0 - smoothstep(p - 0.03, p, s);
}
<<<<<<< HEAD
float gateMask(vec2 q, float lv, float sT){
  float ng = step(0.55, lv) + step(0.75, lv) + step(0.99, lv);
  float gates = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    if (fi >= ng) break;
    float s = sT * (1.0 - 0.27 * fi);
    gates = max(gates, torii(q / s + vec2(0.0, 0.05)));
  }
  return gates * smoothstep(-1.15, -0.25, q.y);
}

// Siluet gunung tinta dua lapis (epic ke atas). rim = tepi cahaya bulan.
float mtn(vec2 q, float er, out float rim){
  float s = 0.0;
  rim = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float y = -(er * 1.2 + 0.3) - 0.3 * fi + 0.34 * (fbm(vec2(q.x * (1.1 + 0.5 * fi) + fi * 7.3, fi * 3.1)) - 0.35);
    s = max(s, smoothstep(0.012, -0.012, q.y - y));
    rim += exp(-pow((q.y - y) / 0.012, 2.0)) * (1.0 - 0.45 * fi);
  }
  return s;
}

vec3 moonFx(vec2 q, float er, float t, float lv, float prog, float rise){
  vec3 A = uA;
  vec3 B = uB;
  vec3 white = vec3(1.0);
  vec3 bg = vec3(0.0);
  if (lv > 0.35) {
    vec2 mp = q - vec2(0.0, er * 0.75 + 0.06 - rise);
    float md = length(mp);
    float mR = clamp(er + 0.1, 0.42, 0.8) * (0.85 + 0.25 * lv);
    vec3 mcol = mix(A, white, 0.55 - 0.4 * step(0.75, lv));
    float disc = smoothstep(mR, mR - 0.01, md);
    float crat = 0.78 + 0.22 * vnoise(mp * 5.0 + 3.0) + 0.1 * vnoise(mp * 13.0);
    float shade = 0.7 + 0.3 * smoothstep(-mR, mR, mp.x + mp.y);
    bg += mcol * disc * crat * shade * (0.3 + 0.22 * lv);
    bg += mix(A, B, 0.4) * exp(-max(md - mR, 0.0) * 3.2) * (1.0 - disc) * (0.25 + 0.2 * lv);
    if (lv > 0.99) {
      float ra = atan(mp.y, mp.x);
      bg += mix(A, white, 0.4) * pow(0.5 + 0.5 * cos(ra * 20.0 - t * 0.15), 10.0)
          * exp(-md * 0.9) * smoothstep(mR, mR + 0.1, md) * 0.5;
      bg += hue(md * 1.5 - t * 0.05) * g1(md - mR * 1.18, 0.012) * 0.5;
    }
  }
  return bg * prog;
=======

vec3 spec(float h){ return 0.5 + 0.5 * cos(TAU * (h + vec3(0.0, 0.33, 0.67))); }
// Petir yang menyambar keluar dari pusat. tb = waktu sejak mulai, n = jumlah cabang.
float bolts(vec2 q, float tb, float seed, float n){
  float r = length(q);
  float a = atan(q.y, q.x);
  float acc = 0.0;
  for (int i = 0; i < 9; i++) {
    if (float(i) >= n) break;
    float fi = float(i);
    float a0 = hash1(fi * 5.1 + seed) * TAU;
    float st = hash1(fi * 9.7 + seed) * 0.55;
    float life = 0.28 + 0.3 * hash1(fi * 3.3 + seed);
    float lt = tb - st;
    if (lt < 0.0 || lt > life) continue;
    float fr = floor(lt * 28.0);
    float jit = (fbm(vec2(r * 4.0 + fi * 7.0, fr * 1.7 + seed)) - 0.5) * (0.5 + 0.7 * r) * 0.9;
    float da = atan(sin(a - a0), cos(a - a0)) - jit;
    float d = abs(da) * max(r, 0.05);
    float reach = 0.4 + lt * 9.0;
    float core = g1(d, 0.004 + 0.003 * r) + 0.35 * g1(d, 0.03 + 0.02 * r);
    acc += core * (1.0 - smoothstep(reach - 0.5, reach, r)) * step(0.15, r) * (1.0 - lt / life);
  }
  return acc;
}
// Cincin bergerigi seperti korona matahari.
float corona(float r, float ang, float R, float n, float rot, float amp, float w){
  float teeth = pow(0.5 + 0.5 * cos(ang * n + rot), 6.0);
  float edge = R + amp * teeth;
  float line = g1(r - edge, w);
  float fill = teeth * smoothstep(R - 0.02, R, r) * (1.0 - smoothstep(edge, edge + 0.02, r)) * 0.55;
  return line + fill;
}

// ===== TORII 3D (raymarching SDF): terowongan gerbang torii di atas air =====
// Jumlah gerbang = 1 (common) .. 6 (legendary). Rare+ menggantung lentera kertas di tiap gerbang.
// Gerbang tumbuh dari permukaan air (terjauh dulu), cahaya berlari menyusuri terowongan, pantulan di air.
float sdBox(vec3 p, vec3 b){ vec3 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0); }
float sdCapY(vec3 p, float h, float r){ p.y -= clamp(p.y, -h, h); return length(p) - r; }
float sdEllip(vec3 p, vec3 r){ float k0 = length(p / r); float k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / max(k1, 0.0001); }
const float GSP = 2.6;
const float WATER_Y = -1.3;
// x = jarak, y = bahan (0 tiang, 1 kasagi/shimaki, 2 nuki, 3 lentera)
vec2 gateSd(vec3 p, float lan){
  float dP = sdCapY(vec3(abs(p.x) - 1.55 + p.y * 0.04, p.y + 0.175, p.z), 1.025, 0.1);
  float dKs = sdBox(vec3(p.x, p.y - 1.1 - 0.16 * pow(abs(p.x) / 2.4, 2.0), p.z), vec3(2.4, 0.1, 0.16));
  float dSh = sdBox(vec3(p.x, p.y - 0.93, p.z), vec3(2.05, 0.07, 0.13));
  float dN = sdBox(vec3(p.x, p.y - 0.62, p.z), vec3(1.7, 0.07, 0.07));
  float dG = sdBox(vec3(p.x, p.y - 0.78, p.z), vec3(0.1, 0.1, 0.06));
  vec2 res = vec2(dP, 0.0);
  float dK = min(dKs, dSh);
  if (dK < res.x) res = vec2(dK, 1.0);
  float dNn = min(dN, dG);
  if (dNn < res.x) res = vec2(dNn, 2.0);
  if (lan > 0.5) {
    float dL = sdEllip(p - vec3(0.0, 0.2, 0.0), vec3(0.2, 0.32, 0.2));
    if (dL < res.x) res = vec2(dL, 3.0);
  }
  return res;
}
vec2 gatesMap(vec3 p, float n, float kk, float lan){
  float id = clamp(floor(-p.z / GSP + 0.5), 0.0, n - 1.0);
  float st = (n - 1.0 - id) / n * 0.55;
  float s = max(smoothstep(st, st + 0.25, kk), 0.02);
  vec3 lp = vec3(p.x / s, (p.y - WATER_Y) / s + WATER_Y, (p.z + id * GSP) / s);
  vec2 d = gateSd(lp, lan);
  return vec2(d.x * s, d.y);
}
vec2 traceG(vec3 ro, vec3 rd, float tmax, float n, float kk, float lan, int steps){
  float tt = 0.0;
  for (int i = 0; i < 48; i++) {
    if (i >= steps) break;
    vec2 h = gatesMap(ro + rd * tt, n, kk, lan);
    if (h.x < 0.0025 * (1.0 + tt * 0.15)) return vec2(tt, h.y);
    tt += h.x * 0.8;
    if (tt > tmax) break;
  }
  return vec2(-1.0, 0.0);
}
// bt < 0 saat charge. e = energi charge (0..1), pls = denyut taiko.
vec3 shadeG(vec3 p, vec3 rd, float mat, float n, float kk, float lan, vec3 A, float e, float pls, float bt){
  vec3 W = vec3(1.0, 0.96, 0.9);
  vec2 ee = vec2(1.0, -1.0) * 0.004;
  vec3 nrm = normalize(ee.xyy * gatesMap(p + ee.xyy, n, kk, lan).x + ee.yyx * gatesMap(p + ee.yyx, n, kk, lan).x +
                       ee.yxy * gatesMap(p + ee.yxy, n, kk, lan).x + ee.xxx * gatesMap(p + ee.xxx, n, kk, lan).x);
  float id = clamp(floor(-p.z / GSP + 0.5), 0.0, n - 1.0);
  float nv = max(dot(nrm, -rd), 0.0);
  float rim = pow(1.0 - nv, 2.5);
  float dif = max(dot(nrm, normalize(vec3(-0.4, 0.7, 0.5))), 0.0);
  vec3 lacquer = mix(vec3(0.5, 0.03, 0.03), A * 0.5, 0.45);
  vec3 base = mat < 0.5 ? lacquer : (mat < 1.5 ? vec3(0.03, 0.03, 0.04) : lacquer * 0.8);
  vec3 col = base * (0.05 + 0.7 * dif);
  float run = bt < 0.0 ? 0.9 * exp(-pow(id - (1.0 - fract(t * (0.5 + e))) * n, 2.0)) : 0.0;
  float flash = bt >= 0.0 ? 3.0 * exp(-pow((bt - (n - 1.0 - id) * 0.06) * 7.0, 2.0)) : 0.0;
  float heat = 0.22 + 1.4 * e + pls * 0.6 + run + flash + (bt >= 0.0 ? 0.35 : 0.0);
  vec3 em = mix(A, W, 0.35);
  float below = smoothstep(0.5, -1.3, p.y) * 0.5;
  col += em * (rim * 1.3 + below) * heat * (mat > 0.5 && mat < 1.5 ? 0.8 : 1.0);
  if (mat > 2.5) {
    float band = 0.75 + 0.25 * sin(p.y * 38.0);
    col = mix(A, W, 0.3 + 0.3 * e) * band * (1.1 + 1.4 * e + pls + flash) * (0.7 + 0.3 * nv);
  }
  return col;
}
vec4 toriiScene(vec2 lp, float n, float kk, float lan, vec3 A, float e, float pls, float bt, float dolly){
  vec3 ro = vec3(sin(t * 0.3) * 0.05, 0.25, 3.4 - dolly);
  vec3 rd = normalize(vec3(lp, -3.6));
  float tw = rd.y < -0.0005 ? (WATER_Y - ro.y) / rd.y : 100000.0;
  vec2 hg = traceG(ro, rd, min(tw, 40.0), n, kk, lan, 44);
  if (hg.x > 0.0) return vec4(shadeG(ro + rd * hg.x, rd, hg.y, n, kk, lan, A, e, pls, bt), 1.0);
  if (tw < 60.0) {
    vec3 pw = ro + rd * tw;
    vec2 wp = pw.xz * 1.6 + vec2(t * 0.15, 0.0);
    float r0 = fbm(wp);
    vec3 wn = normalize(vec3((fbm(wp + vec2(0.5, 0.0)) - r0) * 0.9, 1.0, (fbm(wp + vec2(0.0, 0.5)) - r0) * 0.9));
    vec3 rr = reflect(rd, wn);
    float fr = 0.25 + 0.75 * pow(1.0 - max(dot(-rd, wn), 0.0), 3.0);
    vec3 refl = vec3(0.0);
    vec3 ro2 = pw + wn * 0.02;
    vec2 hr = traceG(ro2, rr, 30.0, n, kk, lan, 32);
    if (hr.x > 0.0) refl = shadeG(ro2 + rr * hr.x, rr, hr.y, n, kk, lan, A, e, pls, bt);
    vec3 wcol = mix(vec3(0.004, 0.008, 0.02), A * 0.04, 0.5) + refl * fr * 0.75;
    return vec4(wcol, (1.0 - smoothstep(10.0, 40.0, tw)) * 0.85);
  }
  return vec4(0.0);
}

// Proyeksi lantai: bidang datar miring di bawah item (perspektif), dipakai lingkaran lantai dan riak.
vec2 floorP(vec2 q, float er){ return vec2(q.x, (q.y + er * 1.35) * 3.2); }
// Lingkaran sihir di lantai (elips): pentagram ganda, cincin rune, cincin putus-putus. sc = skala radius.
float floorCircle(vec2 q, float er, float sc, float tt, float prog){
  vec2 fq = floorP(q, er);
  float fr = length(fq);
  float fa = atan(fq.y, fq.x);
  float R = er * 1.9 * sc;
  float w = 0.0055 + 0.004 * er;
  float g = g1(fr - R, w * 1.6) + 0.6 * g1(fr - R * 0.72, w) + 0.45 * g1(fr - R * 1.12, w) * step(0.5, fract(fa / TAU * 40.0 + tt * 0.05));
  g += 0.9 * (polyEdge(fq, 5.0, R * 0.72, tt * 0.2, w) + polyEdge(fq, 5.0, R * 0.72, tt * 0.2 + PI / 5.0, w));
  g += 0.9 * runes(fq, R * 0.93, R * 0.09, 30.0, -tt * 0.1, w);
  return g * sweep(fa, prog, 0.0) * (1.0 - smoothstep(R * 1.25, R * 1.5, fr));
}
// Riak air di lantai: elips konsentris yang melebar bergelombang. n = jumlah riak (1..4).
float ripples(vec2 q, float er, float bt, float n){
  vec2 fq = floorP(q, er);
  float fr = length(fq);
  float fa = atan(fq.y, fq.x);
  float acc = 0.0;
  for (int i = 0; i < 4; i++) {
    if (float(i) >= n) break;
    float lb = bt - float(i) * 0.22;
    if (lb < 0.0) continue;
    float rad = er * 0.6 + lb * 1.6;
    float wob = (fbm(vec2(fa * 2.0 + float(i) * 3.0, lb * 2.0)) - 0.5) * 0.08;
    acc += g1(fr - rad + wob, 0.012 + 0.02 * lb) * exp(-lb * 1.4);
  }
  return acc;
}
// Tiga pita energi yang melilit pilar cahaya (heliks), bagian depan lebih terang dan tebal.
float helix(vec2 q, float t, float er){
  float acc = 0.0;
  for (int i = 0; i < 3; i++) {
    float arg = q.y * 4.6 - t * 2.6 + float(i) * 2.0944;
    float amp = er * (0.5 + 0.12 * sin(q.y * 2.0 + t));
    float dep = 0.5 + 0.5 * cos(arg);
    acc += g1(abs(q.x - amp * sin(arg)), 0.008 + 0.014 * dep) * (0.3 + 0.7 * dep);
  }
  return acc * exp(-abs(q.y) * 0.5);
}
// Hujan aksara emas: kolom goresan mirip huruf yang jatuh pada kecepatan berbeda.
float glyphRain(vec2 q, float t){
  vec2 gp = vec2(q.x * 12.0, q.y * 6.0);
  float id = floor(gp.x);
  float yy = gp.y + t * (0.5 + 1.1 * hash1(id * 1.7)) * 3.0 + hash1(id * 3.1) * 20.0;
  float cy = floor(yy);
  vec2 p = vec2(fract(gp.x) - 0.5, fract(yy) - 0.5);
  float h1 = hash(vec2(id, cy));
  float h2 = hash(vec2(cy + 5.0, id));
  float d = min(seg(p, vec2(-0.22, (h1 - 0.5) * 0.6), vec2(0.22, (h2 - 0.5) * 0.6)),
                seg(p, vec2((h2 - 0.5) * 0.5, -0.32), vec2((h1 - 0.5) * 0.5, 0.32)));
  return g1(d, 0.05) * step(0.45, hash(vec2(id + 11.0, cy))) * (0.4 + 0.6 * hash1(id * 9.3));
}

// Retakan kaca: voronoi di ruang log-polar, jadi retakan menjalar radial seperti jaring laba-laba.
// x = garis retak (0..1), y = id acak sel terdekat.
vec2 crackField(vec2 q){
  float r = length(q);
  float ang = atan(q.y, q.x);
  vec2 pv = vec2(log(r + 0.03) * 2.4, ang / TAU * 9.0);
  vec2 ip = floor(pv);
  vec2 fp = fract(pv);
  float md = 8.0;
  vec2 mr = vec2(0.0);
  vec2 mg = vec2(0.0);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 cid = ip + g;
      cid.y = mod(cid.y, 9.0);
      vec2 rv = g + vec2(hash(cid + 1.3), hash(cid + 7.1)) - fp;
      float d = dot(rv, rv);
      if (d < md) { md = d; mr = rv; mg = g; }
    }
  }
  float md2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 cid = ip + g;
      cid.y = mod(cid.y, 9.0);
      vec2 rv = g + vec2(hash(cid + 1.3), hash(cid + 7.1)) - fp;
      vec2 df = rv - mr;
      if (dot(df, df) > 0.00001) md2 = min(md2, dot(0.5 * (mr + rv), normalize(df)));
    }
  }
  vec2 cn = ip + mg;
  cn.y = mod(cn.y, 9.0);
  return vec2(smoothstep(0.06, 0.0, md2), hash(cn + 3.3));
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
}

void main(){
  float unit = 0.5 * min(uRes.x, uRes.y);
  vec2 q = (gl_FragCoord.xy - uC) / unit;
  float r = length(q);
  float ang = atan(q.y, q.x);
  float lv = uR / 5.0;
<<<<<<< HEAD
  float lgd = step(0.99, lv);
  float er = uEr;
  float topQ = (uRes.y - uC.y) / unit;
  float sT = min(1.15, topQ * 1.15);
  vec3 white = vec3(1.0);
  vec3 col = vec3(0.0);
  vec2 qm = q - uMouse * 0.05;
  float ensoR = er * 1.35 + 0.12;
  float mtnAmt = 0.0;

  // ---- Lak hitam: kabut tinta yang bergerak pelan ----
  {
    float f1 = fbm(qm * 1.2 + vec2(t * 0.03, -t * 0.02));
    float f2 = fbm(qm * 2.4 - vec2(t * 0.04, t * 0.02) + f1 * 1.5);
    vec3 inkc = mix(vec3(0.10, 0.12, 0.30), uB, 0.35);
    col += inkc * f2 * f1 * (0.22 + 0.2 * lv);
    col += mix(uA, uB, 0.5) * smoothstep(2.2, 0.0, r) * 0.03;
    // kilap lak mengikuti pointer
    col += mix(uA, white, 0.3) * smoothstep(1.4, 0.0, length(q - uMouse * 0.8 - vec2(0.0, 0.2))) * 0.025;
  }

  // ---- Retakan (jaring voronoi) ----
  float scl = 2.2 + 1.4 * lv;
  vec2 wq = qm * scl;
  wq += (vec2(fbm(wq * 0.8 + 3.1), fbm(wq * 0.8 + 9.7)) - 0.5) * 0.6;
  vec4 V = vor(wq);
  float rn = r + (fbm(q * 2.0 + 5.0) - 0.5) * 0.45 + (V.y - 0.5) * 0.35;
  float wnoise = vnoise(wq * 3.0);
=======
  // Energi ledakan: common tenang, legendary penuh.
  float en = mix(0.42, 1.0, pow(lv, 0.8));
  float er = uEr;
  bool charging = t < uTc;
  float k = clamp(t / uTc, 0.0, 1.0);
  float e = k * k;
  // Charge dimulai emas hangat; di sekitar 55% warna bergeser ke warna rarity ("tell").
  float tintK = smoothstep(0.34, 0.72, k);
  vec3 A = charging ? mix(vec3(1.0, 0.8, 0.42), uA, tintK) : uA;
  vec3 B = charging ? mix(vec3(0.95, 0.42, 0.5), uB, tintK) : uB;
  vec3 white = vec3(1.0, 0.96, 0.9);
  vec3 gold = mix(A, white, 0.35);
  float pre = smoothstep(0.82, 0.97, k);
  float bt = max(t - uTc, 0.0);
  float burst = charging ? 0.0 : 1.0;
  float wave = g1(r - bt * 5.5, 0.5) * burst;
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad

  // Langit malam + kabut berwarna
  vec3 col = vec3(0.006, 0.007, 0.022);
  vec2 nw = vec2(fbm(q * 1.1 + vec2(t * 0.05, 0.0)), fbm(q * 1.1 + vec2(7.3, -t * 0.04)));
  float neb = fbm(q * 0.9 + 2.2 * nw + vec2(t * 0.02, 0.0));
  col += mix(B, A, nw.x) * neb * neb * (0.07 + 0.08 * lv) * 2.2 * (1.0 + 2.0 * e * (1.0 - burst) + 0.6 * burst) * (1.0 - smoothstep(0.0, 3.5, r));
  for (int L = 0; L < 2; L++) {
    float fl = float(L);
    vec2 gp = q * (9.0 + 9.0 * fl) * (1.0 + 1.2 * (charging ? e : 1.0)) + vec2(0.0, t * 0.04 * (fl + 1.0));
    vec2 cid = floor(gp);
    float h = hash(cid + fl * 7.0);
    vec2 f = fract(gp) - 0.5 - (vec2(hash(cid + 1.7), hash(cid + 8.3)) - 0.5) * 0.6;
    float st = step(0.9, h) * exp(-dot(f, f) * (200.0 + 120.0 * fl)) * (0.5 + 0.5 * sin(t * (1.0 + h * 3.0) + h * 40.0));
    col += mix(vec3(0.7, 0.8, 1.0), gold, h) * st * (0.7 + 4.0 * wave) * (0.6 - 0.2 * fl);
  }

<<<<<<< HEAD
    // retakan menjalar dari pusat, denyut cahaya merambat di dalamnya
    float reach = 0.15 + k * 3.0;
    float cracked = 1.0 - smoothstep(reach - 0.3, reach, rn);
    float edgeFront = exp(-pow((rn - reach + 0.12) / 0.1, 2.0)) * step(k, 0.97);
    float pls = pow(0.5 + 0.5 * sin(rn * 7.0 - t * (3.0 + 9.0 * k) + V.z * 5.0), 4.0);
    float line = crackLine(V.x, 1.0 + 0.6 * e, wnoise);
    float bright = (0.3 + 1.7 * e) * (0.55 + 0.9 * pls);
    col += mix(c1, white, 0.25 * e + 0.5 * edgeFront) * line * cracked * bright;
    col += c1 * line * edgeFront * 1.5;

    // pecahan sel yang menangkap cahaya sesaat
    float fl = step(0.95 - 0.12 * lv, hash(vec2(V.y * 53.0, floor(t * 9.0)))) * cracked;
    col += mix(c2, white, 0.3) * fl * 0.16 * (0.3 + e);

    // jaring retakan halus (epic+)
    if (lv > 0.55) {
      vec4 V2 = vor(wq * 2.3 + 11.0);
      float l2 = crackLine(V2.x, 0.7, vnoise(wq * 6.0)) * (1.0 - smoothstep(reach - 0.6, reach - 0.3, rn));
      col += c2 * l2 * (0.2 + 0.8 * e) * 0.5;
    }

    // enso digambar satu goresan mengikuti progres charge
    float ep = smoothstep(0.1, 0.95, k) * 1.06;
    col += mix(c1, white, 0.2) * enso(q, ep, ensoR, 1.0, t) * (0.5 + 1.2 * e) * 1.3;
    if (lv > 0.55) {
      col += c2 * enso(vec2(-q.x, q.y), ep, ensoR * 1.28, 4.0, -t) * (0.4 + 0.9 * e) * 0.8;
    }

    // moon + gerbang muncul menjelang akhir
    col += moonFx(q, er, t, lv, smoothstep(0.25, 1.0, k) * 0.55, 0.45 * (1.0 - smoothstep(0.3, 1.0, k)));
    col *= 1.0 - gateMask(q, lv, sT) * 0.85 * smoothstep(0.55, 1.0, k);
    mtnAmt = smoothstep(0.5, 1.0, k) * 0.8 * step(0.55, lv);

    // pilar cahaya yang menanjak
    if (lv > 0.15) {
      float px = q.x * q.x;
      float nz = vnoise(vec2(q.x * 24.0, q.y * 6.0 - t * 5.0));
      float beam = exp(-px / (0.004 + 0.006 * lv)) * (0.35 + 0.65 * k) * (0.75 + 0.5 * nz);
      col += mix(c1, white, 0.55) * beam * e * (0.35 + 0.7 * lv) * (0.8 + 0.25 * sin(t * 21.0));
    }

    // cincin menyempit
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float ph = fract(t * (0.5 + 0.9 * k) + fi / 3.0);
      float rr = 1.6 * (1.0 - ph);
      col += c2 * exp(-pow((r - rr) / 0.014, 2.0)) * ph * (0.3 + 0.8 * k);
    }

    // orb inti
    float pre = smoothstep(0.82, 0.97, k);
    float orbR = (0.05 + 0.12 * e + 0.012 * sin(t * (14.0 + 26.0 * k))) * (1.0 - 0.55 * pre);
    col += c1 * exp(-(r * r) / (orbR * orbR * 2.0)) * (0.7 + 1.8 * e) * (1.0 + 1.6 * pre);
    col += c1 * exp(-r * 2.0) * (0.1 + 0.6 * e);
    col += white * smoothstep(0.88, 1.0, k) * exp(-r * 2.4) * 3.0;
  } else {
    // ======================== BURST + AMBIENT ========================
    float tb = t - uTc;
    float fade = smoothstep(0.0, 0.35, tb);
    vec3 mid = mix(uA, uB, 0.5);

    col += white * exp(-tb * (6.0 - 2.5 * lv)) * (0.4 + 0.9 * lv);
    col += mix(uA, white, 0.55) * exp(-r * r / (0.02 + 0.3 * tb)) * exp(-tb * 2.0) * 2.2;
    col += mid * smoothstep(2.6, 0.0, r) * 0.05 * fade * (0.6 + lv);

    // layar "pecah": gelombang melintas, retakan melebar lalu menyala, sel berkilat
    float rad = tb * 2.7;
    float front = exp(-pow((rn - rad) / 0.14, 2.0)) * exp(-tb * 0.9);
    float passed = 1.0 - smoothstep(rad - 0.35, rad, rn);
    float since = max(tb - rn / 2.7, 0.0) * step(rn, rad);
    float lineW = 1.0 + 1.8 * exp(-tb * 3.5);
    float line = crackLine(V.x, lineW, wnoise);
    float flow = pow(0.5 + 0.5 * sin(rn * 3.0 - tb * 1.3 + V.z * 6.0), 3.0);
    vec3 crackCol = mix(uA, hue(V.y * 0.6 + rn * 0.15 + tb * 0.05), lgd * 0.75);
    float amb = (0.38 + 0.25 * lv) * (0.6 + 0.7 * flow);
    col += mix(crackCol, white, 0.35 * exp(-since * 3.0)) * line * passed * (amb + 1.8 * exp(-since * 2.4));
    col += mix(crackCol, white, 0.7) * line * front * 3.0;
    float shardF = exp(-since * 3.2) * passed * (0.25 + 0.55 * V.z);
    col += mix(crackCol, white, 0.4) * shardF * (0.10 + 0.10 * lv) * step(0.35, V.y);
    if (lv > 0.55) {
      vec4 V2 = vor(wq * 2.3 + 11.0);
      float l2 = crackLine(V2.x, 0.7, vnoise(wq * 6.0)) * passed;
      col += crackCol * l2 * (0.16 + 0.12 * flow) * fade;
    }

    // enso penuh, berkilau berputar
    float ePulse = 0.9 + 0.2 * sin(tb * 2.4);
    col += mix(uA, white, 0.3 + 0.4 * lgd) * enso(q, 1.1, ensoR, 1.0, t) * ePulse * fade * (1.0 + 1.4 * exp(-tb * 2.0)) * 1.2;
    if (lv > 0.55) {
      col += mix(uB, hue(tb * 0.1), lgd * 0.7) * enso(vec2(-q.x, q.y), 1.1, ensoR * 1.28, 4.0, -t) * fade * 0.8;
    }

    // kinpaku: serpihan daun emas berputar jatuh (uncommon+)
    if (lv > 0.15) {
      vec2 fp = qm * 5.0 + vec2(0.0, tb * 0.25);
      vec2 fid = floor(fp);
      vec2 ff = fract(fp) - 0.5 - (hash2(fid + 5.0) - 0.5) * 0.3;
      float fh = hash(fid + 41.0);
      float ca = fh * 6.28318 + t * (0.4 + fh);
      vec2 rp = vec2(cos(ca) * ff.x + sin(ca) * ff.y, -sin(ca) * ff.x + cos(ca) * ff.y);
      vec2 hs = vec2(0.03 + 0.09 * fh, 0.03);
      float m = smoothstep(hs.x, hs.x * 0.7, abs(rp.x)) * smoothstep(hs.y, hs.y * 0.7, abs(rp.y));
      float tw = pow(0.5 + 0.5 * sin(t * (2.0 + 4.0 * fh) + fh * 40.0), 3.0);
      col += mix(uA, white, 0.3) * m * step(0.75, fh) * (0.25 + 1.6 * tw) * fade * (0.4 + 0.6 * lv);
    }

    // bulan (rare+), gerbang torii, gunung (epic+)
    col += moonFx(q, er, t, lv, fade * (0.9 + 0.8 * exp(-tb * 1.5)), 0.0);
    col *= 1.0 - gateMask(q, lv, sT) * 0.9 * fade;
    mtnAmt = fade * 0.9 * step(0.55, lv);

    // garis kecepatan warp
    {
      float sa = ang / 6.28318 * 90.0;
      float cid = floor(sa);
      float h = hash1(cid * 1.31);
      float lane = fract(sa) - 0.5;
      float sp = 5.0 + 9.0 * hash1(cid + 7.0);
      float dash = pow(fract(r * (1.1 + 0.8 * h) - tb * sp * 0.35 + h * 5.0), 5.0);
      col += mix(uA, white, 0.5) * step(0.55, h) * exp(-lane * lane * 60.0) * dash
           * smoothstep(0.15, 0.5, r) * exp(-tb * 2.2) * (0.4 + 0.9 * lv);
    }

    // kilau lensa horizontal
    {
      float sk = exp(-q.y * q.y / (0.0005 + 0.0006 * lv)) * exp(-abs(q.x) * (1.4 - 0.6 * lv));
      col += mix(uA, white, 0.6) * sk * exp(-tb * 1.8) * smoothstep(0.0, 0.04, tb) * (0.5 + 1.4 * lv);
    }

    // gelombang kejut berlapis dengan fringe warna
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      if (fi > lv * 3.0 + 0.01) break;
      float d = tb - fi * 0.17;
      if (d < 0.0) continue;
      float rd = 0.1 + d * (1.9 + 0.2 * lv);
      float w = 0.03 + 0.02 * d;
      vec3 ca = vec3(g1(r - rd - w * 0.35, w), g1(r - rd, w), g1(r - rd + w * 0.35, w));
      col += mix(uA, white, 0.4) * ca * exp(-d * 1.5) * (1.0 - 0.12 * fi) * 1.1;
    }

    // sinar angular (legendary: pelangi)
    if (lv > 0.15) {
      float gr = pow(0.5 + 0.5 * cos(ang * 5.0 - tb * 0.4), 3.0) * 0.6
               + pow(0.5 + 0.5 * cos(ang * 11.0 + tb * 0.3 + 1.0), 6.0) * 0.4;
      vec3 rc = mix(mix(uA, uB, 0.5 + 0.5 * sin(ang * 2.0 + tb * 0.3)),
                    hue(ang / 6.28318 * 2.0 + tb * 0.1), lgd * 0.55);
      col += rc * gr * smoothstep(0.1, 0.5, r) * (1.0 - smoothstep(1.0, 2.8, r)) * fade * (0.1 + 0.34 * lv);
    }

    // pilar volumetrik + kilau tanah (rare+)
    if (lv > 0.35) {
      float px = q.x * q.x;
      float nz = fbm(vec2(q.x * 6.0, q.y * 1.2 - tb * (1.2 + lv)));
      float core = exp(-px / (0.0035 + 0.004 * lv)) * (0.75 + 0.5 * nz);
      float halo = exp(-px / (0.05 + 0.06 * lv)) * (0.8 + 0.4 * nz);
      float flick = 0.86 + 0.14 * sin(tb * 17.0 + q.y * 6.0);
      float grow = smoothstep(0.0, 0.25, tb);
      col += mix(uA, white, 0.65) * (core * 0.9 + halo * 0.3) * flick * grow
           * (0.22 + 0.4 * lv) * (0.5 + 0.5 * exp(-tb * 0.7))
           * (1.0 - smoothstep(1.6, 3.0, abs(q.y)));
    }

    // orbital: cincin miring berputar dengan komet (rare+)
    if (lv > 0.35) {
      float nr = lv > 0.75 ? 3.0 : (lv > 0.55 ? 2.0 : 1.0);
      for (int i = 0; i < 3; i++) {
        float fi = float(i);
        if (fi >= nr) break;
        float dirS = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
        float ra = 0.9 * fi + tb * (0.18 + 0.07 * fi) * dirS + 0.6;
        float cs = cos(ra);
        float sn = sin(ra);
        vec2 p = mat2(cs, -sn, sn, cs) * q;
        float sq = 0.22 + 0.1 * fi;
        float R = er * (1.5 + 0.16 * fi) + 0.1;
        float ee = length(vec2(p.x, p.y / sq));
        vec3 oc = mix(uA, hue(ang / 6.28318 + tb * 0.1 + fi * 0.3), lgd * 0.7);
        float lineO = exp(-pow((ee - R) / 0.009, 2.0)) * 0.55;
        float nodes = 0.0;
        float u0 = tb * (1.3 + 0.5 * fi) * dirS + fi * 2.0;
        for (int j = 0; j < 6; j++) {
          float fj = float(j);
          float uj = u0 - fj * 0.09 * dirS;
          vec2 lp = vec2(cos(uj) * R, sin(uj) * R * sq);
          vec2 wp = mat2(cs, sn, -sn, cs) * lp;
          vec2 dq = q - wp;
          float wgt = (1.0 - fj / 6.0);
          nodes += exp(-dot(dq, dq) * (1800.0 + 900.0 * fj)) * wgt * wgt;
        }
        col += (oc * lineO + mix(oc, white, 0.6) * nodes * 2.2) * fade * smoothstep(0.3, 0.8, tb);
      }
    }

    // tebasan katana (mythic+)
    if (lv > 0.75) {
      for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float s = tb - 0.04 - fi * 0.12;
        if (s < 0.0) continue;
        float a2 = 0.62 + fi * 1.12 + 0.3 * hash1(fi);
        vec2 d2 = vec2(cos(a2), sin(a2));
        float dist = abs(dot(q, vec2(-d2.y, d2.x)));
        float al = dot(q, d2);
        float prog = clamp(s / 0.1, 0.0, 1.0);
        float reach = -3.0 + 6.0 * prog;
        float body = smoothstep(reach - 3.2, reach, al) * step(al, reach);
        float width = 0.0009 + 0.01 * (1.0 - prog);
        col += mix(uA, white, 0.75) * exp(-dist * dist / width) * body * exp(-s * 4.5) * 2.2;
        col += uA * exp(-dist * dist / (width * 7.0)) * body * exp(-s * 3.0) * 0.5;
        col += mix(uA, white, 0.5) * exp(-dist * dist / 0.00004) * step(al, reach) * exp(-s * 1.2) * 0.12 * smoothstep(0.1, 0.3, s);
      }
    }

    // legendary: nebula, gelombang prisma
    if (lv > 0.99) {
      float nb = fbm(q * 1.3 + vec2(tb * 0.04, 0.0));
      col += hue(nb * 1.6 + tb * 0.03) * fbm(q * 2.2 - tb * 0.05) * 0.16 * fade * smoothstep(2.4, 0.3, r);
      col += hue(ang / 6.28318 * 3.0 + tb * 0.2) * pow(0.5 + 0.5 * cos(ang * 24.0 + tb * 0.5), 24.0)
           * exp(-r * 1.5) * 0.5 * fade;
      for (int i = 0; i < 2; i++) {
        float fi = float(i);
        float d = tb - fi * 0.35;
        if (d > 0.0) {
          float rd = 0.35 + d * 1.15;
          float ringw = 0.035 + 0.02 * d;
          vec3 pc = hue(ang / 6.28318 * 2.0 + tb * 0.25 + fi * 0.3);
          col += pc * exp(-pow((r - rd) / ringw, 2.0)) * exp(-d * 1.1) * 1.4;
        }
      }
    }
  }

  // gunung tinta: menggelapkan bawah layar (juga membantu keterbacaan teks), tepi disinari bulan
  if (mtnAmt > 0.0) {
    float rim;
    float sil = mtn(q, er, rim);
    col *= 1.0 - sil * 0.92 * mtnAmt;
    col += mix(uA, white, 0.5) * rim * 0.3 * mtnAmt;
  }

  // riak interaktif dari klik/ketuk
  if (uPulse < 1.2) {
    vec2 pq = q - uPulsePos;
    float pr = length(pq);
    float rd = uPulse * 2.4;
    float ring = exp(-pow((pr - rd) / (0.06 + 0.1 * uPulse), 2.0)) * exp(-uPulse * 1.8);
    float angP = atan(pq.y, pq.x);
    float sparks = pow(0.5 + 0.5 * cos(angP * 12.0 + uPulse * 3.0), 8.0) * exp(-pr * 2.2) * exp(-uPulse * 3.0);
    col += mix(uA, vec3(1.0), 0.5) * (ring * 1.4 + sparks * 1.3) * (0.4 + 0.12 * uR);
  }

  col *= smoothstep(0.0, 0.2, t);
=======
  // Pusaran spiral
  float lg = log(max(r, 0.03));
  if (charging) {
    // Kipas lipat emas raksasa yang membuka di belakang item, dengan rusuk dan rim berkilau
    float fOpen = smoothstep(0.0, 0.84, k);
    float fSpan = mix(0.04, 1.28, fOpen);
    vec2 fPivot = vec2(0.0, -1.12 * er);
    vec2 fD = q - fPivot;
    float fR = length(fD);
    float fA = atan(fD.x, fD.y);
    float fRIn = er * 0.4;
    float fROut = er * (2.35 + 0.35 * e) * (0.9 + 0.1 * fOpen);
    float fIn = 1.0 - smoothstep(fSpan * 0.985, fSpan, abs(fA));
    float fPos = (fA / fSpan) * 0.5 + 0.5;
    float fN = 12.0;
    float fCell = fPos * fN;
    float fId = floor(fCell);
    float fFr = fract(fCell);
    float fMask = smoothstep(fRIn, fRIn + 0.05 * er, fR) * (1.0 - smoothstep(fROut - 0.03 * er, fROut + 0.07 * er, fR));
    float fRib = 1.0 - smoothstep(0.0, 0.075, min(fFr, 1.0 - fFr));
    float fPanel = mix(0.5, 1.0, mod(fId, 2.0));
    float fGrad = smoothstep(fRIn, fROut, fR);
    float fPat = fbm(vec2(fA * 4.5 + t * 0.12, fR * 3.0 - t * 0.35));
    float fFill = fMask * fIn * fPanel * (0.18 + 0.5 * fGrad + 0.22 * fPat);
    float fRibs = fMask * fIn * fRib * (0.55 + 0.7 * fOpen) * (0.6 + 0.6 * fGrad);
    float fRim = fIn * g1(fR - fROut, 0.009 + 0.006 * e) * (0.5 + 0.7 * fOpen);
    float fRim2 = fIn * g1(fR - fROut * 0.88, 0.006) * 0.55;
    vec3 fGold = mix(gold, A, 0.4);
    vec3 fAcc = mix(fGold, B, 0.3 + 0.35 * mod(fId, 2.0));
    col += fAcc * fFill * (0.3 + 1.3 * e) * (0.85 + 0.6 * lv) * (0.85 + uPulse * 0.45);
    col += mix(fGold, white, 0.45) * (fRibs + fRim * 1.35 + fRim2) * (0.4 + 1.25 * e) * (0.8 + 0.5 * lv) * (0.9 + uPulse * 0.35);
  } else {
    // Sinar ledakan radial: berkas lurus yang memancar dari pusat lalu meredup (tanpa pusaran angin).
    float rayI = pow(0.5 + 0.5 * cos(ang * 12.0 + 0.6), 18.0) + 0.55 * pow(0.5 + 0.5 * cos(ang * 20.0 - 1.3), 24.0);
    float reach = smoothstep(er * 0.6, er * 1.5, r) * (1.0 - smoothstep(er * 2.2, er * 4.6, r));
    col += mix(A, white, 0.55) * rayI * reach * exp(-bt * 1.9) * (1.0 + 0.8 * lv) * 1.2 * en;
  }

  // Lingkaran pemanggilan: menggambar dirinya saat charge, meledak keluar saat burst
  float Rm = er * 1.15;
  float nl = 2.0 + floor(uR * 0.6);
  float tt = t * (1.0 + 1.5 * (charging ? e : 1.0));
  float expand = 1.0 + 0.18 * (1.0 - exp(-bt * 2.5));
  vec2 qc = q / expand;
  float cr = length(qc);
  float ca = atan(qc.y, qc.x);
  float w = 0.0045 + 0.004 * er;
  float glow = 0.0;
  float runeG = 0.0;

  float p0 = charging ? smoothstep(0.0, 0.45, k) : 1.03;
  float p1 = charging ? smoothstep(0.15, 0.62, k) : 1.03;
  float p2 = charging ? smoothstep(0.3, 0.78, k) : 1.03;
  float p3 = charging ? smoothstep(0.45, 0.9, k) : 1.03;
  float p4 = charging ? smoothstep(0.6, 0.97, k) : 1.03;

  // lapis 0: cincin inti, cincin putus-putus, tanda ukur
  float l0 = g1(cr - Rm, w * 1.6) + 0.6 * g1(cr - Rm * 0.5, w);
  l0 += 0.5 * g1(cr - Rm * 1.07, w) * step(0.5, fract(ca / TAU * 48.0 + tt * 0.05));
  float tk = exp(-pow((fract(ca / TAU * 72.0 + 0.5) - 0.5) / 0.06, 2.0));
  l0 += tk * smoothstep(Rm * 1.10, Rm * 1.12, cr) * (1.0 - smoothstep(Rm * 1.17, Rm * 1.19, cr)) * 0.8;
  glow += l0 * sweep(ca, p0, 0.0);

  if (nl > 1.5) {
    // lapis 1: heksagram
    float l1 = polyEdge(qc, 3.0, Rm * 0.98, tt * 0.15, w) + polyEdge(qc, 3.0, Rm * 0.98, tt * 0.15 + PI / 3.0, w);
    l1 += polyEdge(qc, 6.0, Rm * 0.5, -tt * 0.2, w) * 0.8 + g1(cr - Rm * 0.98, w) * 0.7;
    glow += l1 * sweep(ca, p1, 0.25);
  }
  if (nl > 2.5) {
    // lapis 2: cincin rune
    float H2 = Rm * 0.16;
    float l2 = runes(qc, Rm * 1.3, H2, 28.0, tt * 0.08, w);
    float rings2 = g1(cr - Rm * 1.3 - H2 * 0.7, w) + g1(cr - Rm * 1.3 + H2 * 0.7, w);
    runeG += l2 * sweep(ca, p2, 0.5);
    glow += rings2 * sweep(ca, p2, 0.5);
  }
  if (nl > 3.5) {
    // lapis 3: oktagon + cincin putus-putus
    float l3 = polyEdge(qc, 8.0, Rm * 1.62, -tt * 0.1, w * 1.2) + g1(cr - Rm * 1.62, w) * 0.7;
    l3 += g1(cr - Rm * 1.7, w) * step(0.5, fract(ca / TAU * 64.0 - tt * 0.06)) * 0.6;
    glow += l3 * sweep(ca, p3, 0.75);
  }
  if (nl > 4.5) {
    // lapis 4: rune luar + jari-jari
    float H4 = Rm * 0.2;
    float l4 = runes(qc, Rm * 1.95, H4, 40.0, -tt * 0.06, w);
    float spokes = exp(-pow((fract(ca / TAU * 12.0 + 0.5) - 0.5) / 0.012, 2.0)) * step(Rm, cr) * step(cr, Rm * 1.95) * 0.4;
    runeG += l4 * sweep(ca, p4, 0.1);
    glow += (g1(cr - Rm * 1.95 - H4 * 0.7, w) + g1(cr - Rm * 1.95 + H4 * 0.7, w) + spokes) * sweep(ca, p4, 0.1);
  }
  float ampC = charging ? (0.5 + 1.6 * e + uPulse * 0.6) : (0.3 + 3.5 * en * exp(-bt * 2.5) + 0.25 * lv * (0.5 + 0.5 * sin(t * 1.4)));
  // Lingkaran pemanggilan hanya tampil saat burst; fase charge memakai kipas lipat emas.
  if (!charging) col += (gold * glow + mix(B, white, 0.3) * runeG) * ampC;

  if (charging) {
    // Inti cahaya keemasan di balik item
    float orbR = (er * (0.13 + 0.22 * e) + uPulse * er * 0.05) * (1.0 - 0.4 * pre);
    col += white * exp(-r * r / (orbR * orbR * 0.8)) * (1.0 + 2.2 * e) * (1.0 + 1.5 * pre);
    col += mix(A, B, 0.35) * exp(-r * r / (orbR * orbR * 3.4)) * (0.5 + 1.2 * e) * (0.75 + uPulse * 0.6);
    col += A * exp(-r * r / (orbR * orbR * 14.0)) * (0.35 + 0.85 * e);

    // Kilau sinar bintang dari balik item
    float starC = pow(0.5 + 0.5 * cos(ang * 4.0 - t * 0.45), 20.0) * exp(-r / (er * (0.5 + 0.55 * e)));
    col += mix(A, white, 0.6) * starC * (0.25 + 0.95 * e) * (0.8 + 0.5 * lv);

    // Deretan pilar cahaya tinggi seperti tiang istana di kiri dan kanan item
    float grow = smoothstep(0.02, 0.8, k);
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float sgn = mod(fi, 2.0) < 0.5 ? -1.0 : 1.0;
      float px = sgn * er * (1.0 + 0.58 * floor(fi * 0.5));
      float pwid = er * (0.04 + 0.035 * e);
      float pstr = 0.55 + 0.45 * fbm(vec2(q.x * 24.0 + fi * 7.0, q.y * 1.4 - t * 2.2));
      float pil = g1(q.x - px, pwid) * pstr * exp(-abs(q.y) * 0.5) * grow;
      col += mix(gold, A, 0.35) * pil * (0.35 + 0.95 * e) * (0.75 + 0.5 * lv) * (0.85 + uPulse * 0.3);
      // kilau kapital pilar
      col += white * g1(q.x - px, pwid * 0.5) * g1(q.y - er * 0.95, er * 0.07) * grow * (0.25 + 0.65 * e);
    }

    // Garis gelombang horizontal dari ketukan taiko
    for (int i = 0; i < 2; i++) {
      float ba = i == 0 ? uBA : uBB;
      col += mix(white, A, 0.35) * g1(q.y, 0.01 + 0.05 * ba) * exp(-abs(q.x) / (er * (1.2 + k))) * exp(-ba * 3.0) * (0.5 + 1.4 * k);
    }

    // Mythic+: kilat tipis menyambar dari inti menjelang puncak
    if (uR > 3.5) {
      float cb = bolts(q, fract(t * 1.2) * 0.5, floor(t * 1.2) * 1.37, 2.0 + uR);
      col += mix(B, white, 0.6) * cb * smoothstep(0.55, 0.95, k) * e * (0.5 + 0.6 * lv);
    }

    // "Tell" rarity: kilau warna rarity menyapu layar saat warna bergeser
    float tf = t - uTc * 0.52;
    if (tf > 0.0 && tf < 1.4) {
      col += mix(A, white, 0.3) * exp(-pow((r - tf * 3.0) / 0.9, 2.0)) * exp(-tf * 3.2) * (0.7 + 1.2 * lv);
      col += A * exp(-r * 2.0) * exp(-tf * 9.0) * (0.5 + 1.2 * lv);
    }

    // Overload: sunburst putih panas sebelum meledak
    float sb = pow(0.5 + 0.5 * cos(ang * 20.0 + t * 3.0), 24.0) * exp(-r * 0.9) * smoothstep(0.78, 1.0, k);
    col += mix(A, white, 0.7) * sb * 1.5;

    // Epic+: lingkaran lantai berperspektif menggambar dirinya dan berputar makin cepat
    if (uR > 2.5) {
      float fc = floorCircle(q, er, 1.0, t * (1.0 + 1.5 * e), smoothstep(0.08, 0.82, k) * 1.03);
      col += mix(gold, white, 0.25) * fc * (0.25 + 1.1 * e + uPulse * 0.4) * (0.7 + 0.5 * lv);
    }
    // Mythic+: pita heliks melilit pilar energi menjelang puncak
    if (uR > 3.5) {
      col += mix(A, B, 0.4) * helix(q, t, er) * smoothstep(0.35, 0.9, k) * (0.3 + 0.9 * e) * (0.7 + 0.5 * lv);
    }
    // Legendary: matahari terbit (kyokujitsu) di ujung terowongan, membesar dengan sinar bergantian menjelang meledak
    if (uR > 4.5) {
      float sk = smoothstep(0.45, 0.95, k);
      float sr = er * (0.25 + 0.75 * sk);
      float sd = 1.0 - smoothstep(sr * 0.97, sr, r);
      float wedge = step(0.5, fract(ang / TAU * 8.0 + t * 0.03));
      col += mix(A, white, 0.5) * (sd * (1.2 + 2.0 * sk) + wedge * smoothstep(sr, sr * 1.2, r) * exp(-r * 0.9) * 0.5 * sk) * (0.85 + uPulse * 0.4);
      col += A * exp(-max(r - sr, 0.0) / (sr * 0.6)) * 0.35 * sk;
    }
  } else {
    float fl = exp(-bt * 6.5);
    vec3 tint = mix(A, white, 0.5);
    col += tint * fl * (0.5 + 1.2 * lv) * exp(-r * 1.4) * 1.3 + A * fl * (0.35 + 0.3 * lv) * exp(-r * 0.7);

    // Pilar cahaya: makin tinggi dan lebar di rarity tinggi
    float ph = er * 0.32 * (1.0 + 0.5 * exp(-bt * 2.0)) * (0.7 + 0.6 * lv);
    float pil = g1(q.x, ph) * (0.8 + 0.4 * fbm(vec2(q.x * 8.0, q.y * 0.5 - t * 3.0)));
    pil *= exp(-abs(q.y) * mix(0.8, 0.26, lv));
    float pilI = (exp(-bt * 1.3) * 1.6 + (0.1 + 0.3 * lv) * smoothstep(0.0, 0.8, bt)) * en;
    col += mix(A, white, 0.3) * pil * pilI + white * g1(q.x, er * 0.05) * exp(-abs(q.y) * mix(0.9, 0.4, lv)) * exp(-bt * 1.1) * 2.5 * en;

    // Cincin kejut: 2 (common) sampai 7 (legendary)
    float nr = 2.0 + uR;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      if (fi >= nr) break;
      float lb = bt - fi * 0.09;
      if (lb < 0.0) continue;
      float rad = er + lb * (2.4 + 0.9 * fi);
      col += mix(white, A, 0.4 + 0.08 * fi) * g1(r - rad, 0.02 + 0.05 * lb) * exp(-lb * (1.6 + 0.4 * fi)) * (1.4 - 0.12 * fi) * (0.6 + 0.4 * lv);
    }

    // Halo di belakang item
    col += mix(A, B, 0.3) * exp(-pow(r / (er * 1.1), 2.0)) * (0.1 + 0.3 * lv) * smoothstep(0.0, 0.5, bt) * (0.9 + 0.1 * sin(t * 2.0));

    // Riak lantai: semua rarity, makin banyak gelombang di rarity tinggi
    col += mix(A, white, 0.35) * ripples(q, er, bt, 1.0 + floor(uR * 0.6)) * (0.35 + 0.8 * lv) * en;
    // Epic+: lingkaran lantai penuh yang melebar dan terus berputar
    if (uR > 2.5) {
      float fcB = floorCircle(q, er, 1.0 + 0.25 * (1.0 - exp(-bt * 2.5)), t * 1.6, 1.03);
      col += mix(gold, white, 0.3) * fcB * (0.5 + 2.2 * exp(-bt * 1.8) + 0.35 * lv) * smoothstep(0.0, 0.25, bt);
    }
    // Mythic+: pita heliks naik di sekitar pilar
    if (uR > 3.5) {
      col += mix(A, B, 0.35) * helix(q, t, er * (1.0 + 0.4 * (1.0 - exp(-bt * 2.0)))) * smoothstep(0.0, 0.4, bt) * exp(-bt * 0.35) * 1.3;
    }
    // Legendary: hujan aksara emas di latar
    if (uR > 4.5) {
      col += mix(gold, white, 0.4) * glyphRain(q, t) * smoothstep(0.7, 1.8, bt) * smoothstep(er * 1.3, er * 2.4, r) * 0.45;
    }

    // Rare+: sinar berputar (dua kipas berlawanan arah di epic+)
    float rays = pow(0.5 + 0.5 * cos(ang * 10.0 + t * 0.25), 8.0) * exp(-r * 0.9) * smoothstep(er, er * 1.8, r);
    float rays2 = pow(0.5 + 0.5 * cos(ang * 7.0 - t * 0.35), 10.0) * exp(-r * 0.7) * smoothstep(er, er * 1.8, r);
    col += mix(A, white, 0.3) * (rays + rays2 * step(2.5, uR)) * (0.14 + 0.4 * lv) * smoothstep(0.2, 1.2, bt) * step(1.5, uR);

    // Rare+: kilau lensa horizontal
    float hz = g1(q.y, 0.005 + 0.014 * exp(-bt * 2.5)) * exp(-abs(q.x) * 0.45) * exp(-bt * 1.2);
    col += mix(A, white, 0.55) * hz * (0.5 + 1.4 * lv) * step(1.5, uR);

    // Epic+: tirai aurora
    float cur = fbm(vec2(q.x * 1.6 + t * 0.07, q.y * 0.4 - t * 0.12));
    float band = smoothstep(0.5, 0.85, cur) * smoothstep(-0.9, 0.5, q.y) * (1.0 - smoothstep(0.9, 2.0, q.y));
    col += mix(A, B, clamp(q.x * 0.35 + 0.5, 0.0, 1.0)) * band * 0.2 * smoothstep(0.8, 2.0, bt) * step(2.5, uR);

    // Epic+: cincin prisma pelangi
    float pr = g1(r - er * (1.5 + 0.03 * sin(t * 1.3)), 0.012) * (0.55 + 0.45 * sin(ang * 6.0 + t * 1.5));
    col += spec(ang / TAU + t * 0.1) * pr * 1.2 * smoothstep(0.1, 0.7, bt) * step(2.5, uR);

    // Mythic+: petir dan korona
    if (uR > 3.5) {
      col += mix(B, white, 0.55) * bolts(q, bt, 3.0, uR > 4.5 ? 8.0 : 5.0) * (uR > 4.5 ? 2.2 : 1.7);
      float cr1 = corona(r, ang, er * 1.85, 18.0, t * 0.25, er * 0.22, 0.012);
      col += mix(B, white, 0.35) * cr1 * smoothstep(0.1, 0.8, bt) * (1.1 + 0.2 * sin(t * 2.0));
    }

    // Legendary: matahari penuh, mandala cahaya, dan serangan kedua
    if (uR > 4.5) {
      float cr2 = corona(r, ang, er * 2.35, 36.0, -t * 0.18, er * 0.42, 0.01);
      col += mix(A, white, 0.55) * cr2 * smoothstep(0.3, 1.0, bt) * 1.4;
      float lobe = pow(0.5 + 0.5 * cos(ang * 12.0 - t * 0.3 + 3.0 * sin(r * 4.0 - t * 0.7)), 3.0);
      float mband = smoothstep(er * 1.2, er * 1.9, r) * (1.0 - smoothstep(er * 3.6, er * 5.2, r));
      col += mix(A, B, 0.4) * lobe * mband * 0.12 * smoothstep(0.5, 1.4, bt);
      float sun = pow(0.5 + 0.5 * cos(ang * 36.0 + t * 0.2), 14.0) * exp(-r * 0.5) * 0.3;
      col += white * (g1(r - er * 2.3, 0.008) * 0.9 + sun) * smoothstep(0.4, 1.0, bt);
      float b2 = bt - 0.9;
      if (b2 > 0.0) {
        col += tint * exp(-b2 * 9.0) * exp(-r * 1.1) * 1.8;
        for (int i = 0; i < 3; i++) {
          float lb = b2 - float(i) * 0.1;
          if (lb < 0.0) continue;
          col += mix(white, A, 0.35) * g1(r - (er + lb * (3.2 + float(i))), 0.03 + 0.06 * lb) * exp(-lb * 1.5) * 1.5;
        }
        col += mix(A, white, 0.4) * g1(q.x, er * 0.2) * exp(-abs(q.y) * 0.4) * exp(-b2 * 3.0) * 1.8;
      }
    }
  }

  // Terowongan torii 3D: gerbang tumbuh dari air saat charge, kamera menerobos gerbang saat burst lalu mereda jadi latar
  {
    float tn = 1.0 + floor(uR + 0.5);
    float lan = uR > 1.5 ? 1.0 : 0.0;
    float rA = 1.0;
    float dolly = e;
    float kk = k;
    if (!charging) {
      kk = 1.0;
      dolly = 1.0 + min(6.0, GSP * tn * 0.8) * (1.0 - exp(-bt * 3.0));
      rA = mix(1.0, 0.3 + 0.2 * lv, smoothstep(0.4, 1.4, bt));
    }
    vec2 lpT = q / (er * 1.15);
    float fadeR = 1.0 - smoothstep(2.0, 2.9, length(lpT));
    if (fadeR > 0.01) {
      vec4 tg = toriiScene(lpT, tn, kk, lan, A, charging ? e : 1.0, charging ? uPulse : 0.0, charging ? -1.0 : bt, dolly);
      col = mix(col, tg.rgb * (charging ? 1.0 + 1.2 * pre : 1.0), tg.w * fadeR * rA);
    }
  }

>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
  o = vec4(col * uStore, 1.0);
}`;

/* ============================== PARTIKEL ============================== */
const PART_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aR;
layout(location = 1) in vec4 aK;
uniform vec2 uRes;
uniform vec2 uC;
uniform float uEr;
uniform float t;
uniform float uTc;
uniform float uR;
uniform float uQ;
uniform vec3 uA;
uniform vec3 uB;
out vec3 vCol;
out vec2 vUv;
out float vKind;

const float TAU = 6.28318530718;

void main(){
  int vid = gl_VertexID;
  vec2 cn = vec2(float(vid & 1), float(vid >> 1)) * 2.0 - 1.0;
  float kind = aK.x;
  float unit = 0.5 * min(uRes.x, uRes.y);
  float er = uEr;
  float lv = uR / 5.0;
  float bt = t - uTc;
  vec3 gold = mix(uA, vec3(1.0, 0.95, 0.82), 0.4);

  vec2 p = vec2(0.0);
  float sizePx = 0.0;
  float alpha = 0.0;
  vec3 col = gold;
  float rot = 0.0;
  vec2 stretch = vec2(1.0);
  float vis = step(aR.w, uQ);
  // Percikan dan serpihan menipis di rarity rendah, melimpah di rarity tinggi.
  float gr = fract(aR.x * 17.31 + aR.y * 43.7 + aK.w * 7.1);
  if (kind > 0.5 && kind < 2.5) vis *= step(gr, 0.22 + 0.78 * lv);

  if (kind < 0.5) {
    // garis cahaya tersedot saat charge
    if (bt < 0.0) {
      float k = clamp(t / uTc, 0.0, 1.0);
      float e = k * k;
      float L = 0.7 + aR.x * 1.1;
      float ph = fract(t / L + aR.y);
      float gate = step(aK.y, 0.12 + 0.88 * e);
      float a0 = aR.z * TAU + (1.0 - ph) * (aK.z - 0.5) * 5.0;
      float rad = mix(er * (2.2 + aR.x * 4.5), er * 0.12, pow(ph, 1.5));
      p = vec2(cos(a0), sin(a0)) * rad;
      rot = a0;
      stretch = vec2(14.0 + 46.0 * e, 1.0);
      sizePx = 1.8 + 1.6 * aK.w;
      alpha = sin(ph * 3.14159) * gate * (0.35 + 0.65 * e) * 1.2;
      float tk = smoothstep(0.34, 0.72, k);
      vec3 gc = mix(vec3(1.0, 0.86, 0.52), gold, tk);
      vec3 bc = mix(vec3(1.0, 0.55, 0.45), uB, tk);
      col = mix(gc, bc, aK.w * 0.6);
    }
  } else if (kind < 1.5) {
    // percikan saat burst
    if (bt >= 0.0) {
      float age = bt - aR.x * 0.04;
      float life = 1.1 + aR.y * 1.9;
      if (age >= 0.0 && age < life) {
        float a0 = aR.z * TAU;
        float sp = (1.0 + aK.y * 4.6) * (0.65 + 0.5 * lv);
        float kd = 2.2;
        float dis = (1.0 - exp(-kd * age)) / kd;
        vec2 v = vec2(cos(a0), sin(a0)) * sp;
        p = v * dis;
        p.y -= 0.45 * age * age;
        vec2 vel = v * exp(-kd * age) + vec2(0.0, -0.9 * age);
        rot = atan(vel.y, vel.x);
        stretch = vec2(1.0 + length(vel) * 3.0, 1.0);
        sizePx = 1.8 + 2.4 * aK.z;
        float f = age / life;
        alpha = (1.0 - f) * (1.0 - f) * 1.4;
        col = mix(gold, vec3(1.0, 0.97, 0.85), aK.w);
      }
    }
  } else if (kind < 2.5) {
    // tetesan cahaya cair: bulat lembut, sedikit memanjang searah gerak (bukan serpihan kertas)
    if (bt >= 0.0) {
      float age = bt - aR.x * 0.05;
      float life = 1.4 + aR.y * 2.0;
      if (age >= 0.0 && age < life) {
        float a0 = aR.z * TAU;
        float sp = (0.8 + aK.y * 3.4) * (0.6 + 0.5 * lv);
        float kd = 2.0;
        float dis = (1.0 - exp(-kd * age)) / kd;
        vec2 v = vec2(cos(a0), sin(a0)) * sp;
        p = v * dis;
        p.y -= 0.22 * age * age;
        p.x += sin(age * 2.4 + aR.w * 6.0) * 0.08 * min(age, 1.5);
        p.y += cos(age * 2.0 + aR.z * 5.0) * 0.05 * min(age, 1.5);
        vec2 vel = v * exp(-kd * age) + vec2(0.0, -0.44 * age);
        rot = atan(vel.y, vel.x);
        stretch = vec2(1.0 + 2.2 * exp(-age * 1.2), 1.0);
        sizePx = 3.2 + 3.6 * aK.w;
        float f = age / life;
        alpha = (1.0 - f) * (1.0 - f) * min(1.0, age * 10.0);
        col = mix(gold, vec3(1.0, 0.96, 0.86), 0.35 + 0.45 * aK.w);
      }
    }
  } else if (kind < 3.5) {
    // kelopak sakura (epic+)
    if (bt >= 0.0 && uR > 2.5) {
      float age = bt - aR.x * 0.15;
      float life = 3.0 + aR.y * 2.0;
      if (age >= 0.0 && age < life) {
        float a0 = aR.z * TAU;
        float sp = 0.5 + aK.y * 1.8;
        float kd = 1.3;
        float dis = (1.0 - exp(-kd * age)) / kd;
        p = vec2(cos(a0), sin(a0)) * sp * dis;
        p.y -= 0.09 * age * age;
        p.x += sin(age * 2.2 + aR.w * TAU) * 0.12 * min(age, 2.0);
        rot = age * (1.0 + aK.z * 2.0) + aR.w * TAU;
        sizePx = 7.0 + 5.0 * aK.w;
        stretch = vec2(1.0, 0.45 + 0.55 * abs(sin(age * 3.0 + aR.w * 9.0)));
        float f = age / life;
        alpha = (1.0 - f) * min(1.0, age * 5.0) * 0.9;
        col = mix(uB, vec3(1.0, 0.72, 0.82), 0.6) * 0.9;
      }
    }
  } else if (kind < 4.5) {
    // kilau bintang di sekitar lingkaran (rare+)
    if (bt >= 0.0 && uR > 1.5) {
      float L = 0.7 + aR.x * 0.7;
      float cyc = bt / L + aR.y;
      float ph = fract(cyc);
      float id = floor(cyc);
      float rr = er * (1.0 + fract(aR.z * 7.0 + id * 0.37) * 0.9);
      float aa = fract(aR.z + id * 0.618) * TAU;
      p = vec2(cos(aa), sin(aa)) * rr;
      sizePx = 10.0 + 14.0 * aK.z;
      alpha = sin(ph * 3.14159) * smoothstep(0.1, 0.5, bt) * (0.4 + 0.6 * lv) * step(aK.y, 0.35 + 0.65 * lv) * 1.4;
      col = vec3(1.0, 0.96, 0.85);
    }
  } else if (kind < 5.5) {
    // kunang-kunang cahaya naik pelan (ambient)
    if (bt >= 0.0) {
      float L = 6.0 + aR.x * 5.0;
      float ph = fract(bt / L + aR.y);
      vec2 sp = vec2(aR.z, ph) * uRes;
      p = (sp - uC) / unit;
      p.x += sin(ph * 12.0 + aR.w * 6.0) * 0.03;
      sizePx = 1.5 + 2.0 * aK.w;
      alpha = smoothstep(0.0, 0.1, ph) * (1.0 - smoothstep(0.9, 1.0, ph)) * (0.3 + 0.7 * aK.y) * step(aK.z, 0.3 + 0.7 * lv) * smoothstep(0.3, 1.0, bt) * 0.8;
      col = mix(gold, vec3(1.0, 0.96, 0.85), aK.w);
    }
  } else if (kind < 6.5) {
    // komet: garis cahaya panjang yang melesat keluar (rare+)
    if (bt >= 0.0 && uR > 1.5) {
      float age = bt - aR.x * 0.12;
      float life = 0.8 + aR.y * 1.1;
      if (age >= 0.0 && age < life) {
        float a0 = aR.z * TAU + (aR.w - 0.5) * 0.5;
        float sp = 2.5 + aK.y * 5.0 * (0.5 + 0.7 * lv);
        float dis = sp * (1.0 - exp(-2.6 * age)) / 2.6;
        vec2 dv = vec2(cos(a0), sin(a0));
        p = dv * (er * 0.6 + dis);
        p.y -= 0.12 * age * age;
        rot = a0;
        stretch = vec2(18.0 + 40.0 * exp(-2.6 * age), 1.0);
        sizePx = 1.4 + 1.6 * aK.z;
        float f = age / life;
        alpha = pow(1.0 - f, 1.5) * step(aK.w, 0.15 + 0.85 * lv) * 1.5;
        col = mix(gold, vec3(1.0, 0.97, 0.88), 0.5 * aK.w + 0.25);
      }
    }
  } else if (kind < 7.5) {
    // bokeh: bola cahaya besar yang melayang naik (rare+)
    if (bt >= 0.0 && uR > 1.5) {
      float L = 5.0 + aR.x * 5.0;
      float ph = fract(bt / L + aR.y);
      vec2 sp = vec2(aR.z, ph) * uRes;
      p = (sp - uC) / unit;
      p.x += sin(ph * 7.0 + aR.w * 6.0) * 0.05;
      sizePx = (14.0 + 26.0 * aK.w) * (0.6 + 0.4 * lv);
      alpha = smoothstep(0.0, 0.15, ph) * (1.0 - smoothstep(0.8, 1.0, ph)) * 0.14 * step(aK.z, 0.2 + 0.8 * lv) * smoothstep(0.4, 1.2, bt);
      col = mix(gold, uB, aK.y);
    }
  } else if (kind < 8.5) {
    // tetesan cahaya emas yang melayang naik saat charge, lalu ikut terangkat saat burst
    float kk = clamp(t / uTc, 0.0, 1.0);
    float ee = kk * kk;
    float life = 1.8 + aR.x * 1.8;
    float cyc = t / life + aR.y;
    float ph = fract(cyc);
    float tk = smoothstep(0.34, 0.72, kk);
    col = mix(mix(vec3(1.0, 0.84, 0.48), gold, tk), uB, aK.w * 0.3);
    float px = (aR.z * 2.0 - 1.0) * 1.15;
    float py = mix(-1.0, 0.95, ph);
    if (bt >= 0.0) py += bt * 0.55;
    p = vec2(px + sin(ph * 6.28318 + aR.w * 6.0) * 0.07, py);
    rot = sin(ph * 6.28318 + aR.w * 4.0) * 0.35;
    stretch = vec2(0.9, 1.35);
    sizePx = 3.5 + 4.0 * aK.y;
    alpha = sin(ph * 3.14159) * step(aK.z, 0.35 + 0.65 * lv) * (0.45 + 0.65 * ee) * 1.25;
    if (bt >= 0.0) alpha *= exp(-bt * 4.0) * 1.5;
  } else {
    // serpihan orbit (rare+): elips miring yang merapat dan berputar makin cepat saat charge, menyembur keluar saat burst
    float kk = clamp(t / uTc, 0.0, 1.0);
    vis *= step(gr, clamp(lv * 1.25 - 0.1, 0.0, 1.0));
    float base = mix(er * (1.7 + aR.x * 2.3), er * (0.5 + aR.x * 0.4), pow(kk, 1.3));
    float dir = aK.z > 0.5 ? 1.0 : -1.0;
    float a0 = aR.z * TAU + t * (0.7 + aR.y * 1.3) * (1.0 + 3.2 * kk * kk) * dir;
    float tilt = (aK.y - 0.5) * 2.4;
    float rad = base;
    float fade = smoothstep(0.0, 0.15, kk);
    if (bt >= 0.0) { rad += bt * (1.2 + 1.8 * aR.y); fade *= exp(-bt * 1.3); }
    vec2 ev = vec2(cos(a0) * rad, sin(a0) * rad * 0.4);
    p = vec2(ev.x * cos(tilt) - ev.y * sin(tilt), ev.x * sin(tilt) + ev.y * cos(tilt));
    float dep = 0.5 + 0.5 * sin(a0);
    sizePx = (2.4 + 3.0 * aK.w) * (0.7 + 0.6 * dep);
    alpha = fade * (0.35 + 0.65 * dep) * (0.4 + 0.8 * kk) * 1.2;
    col = mix(gold, uB, aK.w * 0.5);
  }

  vec2 axis = vec2(cos(rot), sin(rot));
  vec2 perp = vec2(-axis.y, axis.x);
  vec2 offPx = (axis * cn.x * stretch.x + perp * cn.y * stretch.y) * sizePx;
  vec2 posPx = uC + p * unit + offPx;
  gl_Position = vec4(posPx / uRes * 2.0 - 1.0, 0.0, 1.0);
  if (alpha <= 0.001 || vis < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vUv = cn;
  vKind = kind;
  vCol = col * alpha;
}`;

const PART_FS = `#version 300 es
precision highp float;
uniform float uStore;
in vec3 vCol;
in vec2 vUv;
in float vKind;
out vec4 o;
void main(){
  vec2 u = vUv;
  float d = dot(u, u);
  float s;
  if (vKind < 0.5) s = exp(-d * 3.5);
  else if (vKind < 1.5) s = exp(-d * 4.0);
  else if (vKind < 2.5) {
    // tetesan cahaya cair: inti lembut + halo tipis, tanpa sudut
    s = exp(-d * 3.6) * 0.85 + 0.28 * exp(-d * 1.3);
  }
  else if (vKind < 3.5) s = 1.0 - smoothstep(0.7, 1.0, d);
  else if (vKind < 4.5) {
    s = exp(-abs(u.x) * 16.0) * exp(-abs(u.y) * 2.8) + exp(-abs(u.y) * 16.0) * exp(-abs(u.x) * 2.8) + exp(-d * 14.0);
    s *= 1.0 - smoothstep(0.6, 1.0, max(abs(u.x), abs(u.y)));
  } else if (vKind < 5.5) s = exp(-d * 5.0);
  else if (vKind < 6.5) {
    float tl = (u.x + 1.0) * 0.5;
    s = pow(tl, 2.5) * exp(-u.y * u.y * 24.0);
  } else if (vKind < 7.5) s = exp(-d * 2.5) * 0.6 + exp(-pow((sqrt(d) - 0.8) / 0.12, 2.0)) * 0.6;
  else if (vKind < 8.5) {
    // tetesan cahaya emas: bulat lembut dengan pendar
    s = exp(-d * 3.4) * 0.85 + 0.25 * exp(-d * 1.2);
  } else {
    // serpihan orbit: inti tajam dengan kilau silang tipis
    s = exp(-d * 5.0) + 0.4 * exp(-abs(u.x) * 14.0) * exp(-abs(u.y) * 2.0);
  }
  o = vec4(vCol * s * uStore, 1.0);
}`;

/* ============================== BLOOM ============================== */
const DOWN_FS = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uInvDst;
uniform float uInv;
uniform float uStore;
out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy * uInvDst;
  vec2 h = 0.5 * uInvDst;
  vec3 s = texture(uTex, uv).rgb * 4.0;
  s += texture(uTex, uv + vec2(-h.x, -h.y)).rgb;
  s += texture(uTex, uv + vec2( h.x,  h.y)).rgb;
  s += texture(uTex, uv + vec2( h.x, -h.y)).rgb;
  s += texture(uTex, uv + vec2(-h.x,  h.y)).rgb;
  vec3 c = s / 8.0;
#ifdef PRE
  c *= uInv;
  float br = max(c.r, max(c.g, c.b));
  c *= max(br - 0.85, 0.0) / max(br, 0.0001);
  c *= uStore;
#endif
  o = vec4(c, 1.0);
}`;

const UP_FS = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uInvDst;
uniform float uW;
out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy * uInvDst;
  vec2 h = 0.5 * uInvDst;
  vec3 s = texture(uTex, uv + vec2(-2.0 * h.x, 0.0)).rgb;
  s += texture(uTex, uv + vec2(-h.x,  h.y)).rgb * 2.0;
  s += texture(uTex, uv + vec2(0.0,  2.0 * h.y)).rgb;
  s += texture(uTex, uv + vec2( h.x,  h.y)).rgb * 2.0;
  s += texture(uTex, uv + vec2( 2.0 * h.x, 0.0)).rgb;
  s += texture(uTex, uv + vec2( h.x, -h.y)).rgb * 2.0;
  s += texture(uTex, uv + vec2(0.0, -2.0 * h.y)).rgb;
  s += texture(uTex, uv + vec2(-h.x, -h.y)).rgb * 2.0;
  o = vec4(s / 12.0 * uW, 1.0);
}`;

/* ============================== COMPOSITE ============================== */
const POST_FS = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform vec2 uRes;
uniform vec2 uC;
uniform float t;
uniform float uTc;
uniform float uR;
uniform float uInv;
uniform int uRayN;
uniform float uPulse;
uniform vec3 uA;
out vec4 o;

vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 cuv = uC / uRes;
  vec2 asp = vec2(uRes.x / uRes.y, 1.0);
  float bt = t - uTc;
  float lv = uR / 5.0;
  float k = clamp(t / uTc, 0.0, 1.0);
  float punch = bt >= 0.0 ? exp(-bt * 9.0) : 0.0;
  float b2 = bt - 0.9;
  float punch2 = (uR > 4.5 && b2 >= 0.0) ? exp(-b2 * 10.0) : 0.0;
  float pk = punch * (0.6 + lv) + punch2 * 1.1;

  uv = cuv + (uv - cuv) * (1.0 - 0.06 * pk - (bt < 0.0 ? 0.075 * k * k * k + 0.012 * uPulse : 0.0));

<<<<<<< HEAD
  // Lensa beriak saat gelombang kejut melintas
  if (burst) {
    float unit = 0.5 * min(uRes.x, uRes.y);
    vec2 qq = (gl_FragCoord.xy - uC) / unit;
    float rq = length(qq);
    float rad = 0.1 + tb * 1.9;
    float rip = exp(-pow((rq - rad) / (0.16 + 0.08 * tb), 2.0)) * exp(-tb * 1.4) * (0.6 + 0.5 * lv);
    suv -= normalize(d + vec2(1e-6)) * rip * 0.02;
  }

  // Chromatic aberration radial
  float caAmt = 0.0035 + 0.016 * imp * (0.4 + lv) + 0.006 * pre;
  vec2 off = d * caAmt * (0.4 + rr * 1.6);
  vec3 s;
  s.r = texture(uScene, suv + off).r;
  s.g = texture(uScene, suv).g;
  s.b = texture(uScene, suv - off).b;
  s *= uInv;
=======
  // Gelombang kejut yang membelokkan gambar (refraksi)
  vec2 dir0 = uv - cuv;
  float rl0 = length(dir0 * asp);
  float sw = 0.0;
  if (bt >= 0.0 && uR > 0.5) {
    sw += exp(-pow((rl0 - bt * 1.5) / 0.07, 2.0)) * exp(-bt * 1.6);
    if (uR > 4.5 && b2 >= 0.0) sw += exp(-pow((rl0 - b2 * 1.7) / 0.08, 2.0)) * exp(-b2 * 1.5) * 1.2;
  }
  uv += normalize(dir0 + 1e-5) * sw * 0.028 * (0.3 + lv);
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad


  vec2 dir = uv - cuv;
  float rl = length(dir * asp);
  float ca = (0.0008 + 0.007 * pk + 0.0035 * k * k + 0.0018 * uPulse + 0.004 * sw * lv) * (0.4 + rl * 2.0);

  // Zoom blur saat menghantam (rarity tinggi lebih kuat)
  float zb = pk + (bt < 0.0 ? 0.35 * smoothstep(0.7, 1.0, k) * (0.5 + 0.5 * lv) : 0.0);
  int taps = zb > 0.06 ? 5 : 1;
  vec3 sc = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    if (i >= taps) break;
    float f = float(i) / float(max(taps - 1, 1));
    vec2 uu = uv - dir * f * 0.05 * zb;
    sc.r += texture(uScene, uu + dir * ca).r;
    sc.g += texture(uScene, uu).g;
    sc.b += texture(uScene, uu - dir * ca).b;
  }
  sc = sc / float(taps) * uInv;
  vec3 bl = texture(uBloom, uv).rgb * uInv;

  float str = (bt < 0.0 ? 0.025 + 0.1 * k * k + 0.025 * uPulse : 0.06 + 0.8 * exp(-bt * 2.4)) * (0.4 + 0.7 * lv);
  vec2 stp = (cuv - uv) / float(uRayN) * 0.9;
  vec2 suv = uv;
  float wgt = 1.0;
  vec3 gr = vec3(0.0);
  for (int i = 0; i < 24; i++) {
    if (i >= uRayN) break;
    suv += stp;
    gr += texture(uBloom, suv).rgb * wgt;
    wgt *= 0.93;
  }
  gr *= uInv / float(uRayN) * str * 1.6 * (bt < 0.0 ? 1.0 - 0.85 * smoothstep(0.5, 0.92, k) : 1.0);

  float lateCut = bt < 0.0 ? 1.0 - 0.85 * smoothstep(0.5, 0.92, k) : 1.0;
  float blw = bt < 0.0 ? (0.07 + 0.1 * lv + 0.06 * uPulse) * lateCut : 0.3 + 0.36 * lv;
  vec3 col = sc + bl * blw + gr;


  // Kilatan sesaat berwarna rarity (bukan putih polos)
  vec3 tint = mix(uA, vec3(1.0), 0.45);
  float flash = (bt >= 0.0 ? exp(-bt * 14.0) * (0.2 + 0.6 * lv) : 0.0) + punch2 * 0.9;
  col += tint * flash * (1.0 - smoothstep(0.3, 1.2, rl));
  float tfp = t - uTc * 0.52;
  col += tint * (bt < 0.0 ? exp(-pow(tfp / 0.06, 2.0)) * (0.25 + 0.4 * lv) : 0.0) * (1.0 - smoothstep(0.3, 1.2, rl));

  // Garis kecepatan ala manga saat menghantam (epic+); legendary mengulang di serangan kedua
  if (bt >= 0.0 && uR > 2.5) {
    vec2 sv = (uv - cuv) * asp;
    float sa = atan(sv.y, sv.x) / 6.28318 * (70.0 + 30.0 * uR);
    float sid = floor(sa);
    float sh = hash(vec2(sid, 3.7));
    float sl = (1.0 - smoothstep(0.0, 0.1 + 0.3 * hash(vec2(sid, 9.1)), abs(fract(sa) - 0.5))) * step(0.62, sh);
    float sm = smoothstep(0.18 + 0.3 * sh, 0.85, length(sv)) * (exp(-bt * 6.0) + ((uR > 4.5 && b2 >= 0.0) ? exp(-b2 * 6.0) : 0.0));
    col += tint * sl * sm * (0.35 + 0.9 * lv);
  }

  // Kilau lensa anamorfik horizontal: garis cahaya tipis yang membentang dari pusat saat burst
  {
    float fls = (bt >= 0.0 ? exp(-bt * 3.4) * 0.75 : 0.0) + ((uR > 4.5 && b2 >= 0.0) ? exp(-b2 * 3.8) * 1.0 : 0.0);
    if (fls > 0.01) {
      vec3 st = vec3(0.0);
      float ws = 0.0;
      for (int i = 1; i <= 10; i++) {
        float fi = float(i);
        float off = fi * 0.014 * (0.6 + 0.8 * lv);
        float iw = exp(-fi * 0.3);
        st += (texture(uBloom, uv + vec2(off, 0.0)).rgb + texture(uBloom, uv - vec2(off, 0.0)).rgb) * iw;
        ws += 2.0 * iw;
      }
      st *= uInv / ws;
      float linem = exp(-abs(gl_FragCoord.y - uC.y) / (9.0 + 16.0 * lv));
      col += st * linem * fls * (1.1 + 1.8 * lv) * mix(uA, vec3(1.0, 0.95, 0.88), 0.55);
    }
  }

  col *= 1.0 - (bt < 0.0 ? 0.6 * k * k : 0.0) * smoothstep(0.25, 1.3, rl);
  col *= 1.0 - (0.5 + 0.22 * lv) * smoothstep(0.5, 1.3, rl);
  col *= mix(1.0, 0.72, lv * step(0.0, bt));

<<<<<<< HEAD
  // Semburan cahaya vertikal saat burst
  if (burst) {
    float vf = exp(-(d.x * asp) * (d.x * asp) / 0.0006) * exp(-abs(d.y) * 4.5) * exp(-tb * 2.2);
    col += mix(uA, vec3(1.0), 0.6) * vf * 0.8 * (0.4 + 0.8 * lv);
  }

  vec3 tone = aces(col * 0.95);
  float lum = dot(tone, vec3(0.299, 0.587, 0.114));
  tone = mix(vec3(lum), tone, 1.12);

  // Layar menggelap saat charge, vinyet, grain + dither (premultiplied alpha)
  float dim = burst ? 0.06 * (1.0 - imp) : 0.42 * smoothstep(0.0, 0.45, k);
  float vig = 0.34 * smoothstep(0.6, 1.7, rr);
  float dark = 1.0 - (1.0 - dim) * (1.0 - vig);
  float mx = max(tone.r, max(tone.g, tone.b));
  float n = hash(gl_FragCoord.xy + fract(t) * 61.0) - 0.5;
  tone += n * (1.6 / 255.0) * step(0.003, mx);
  tone = clamp(tone, 0.0, 1.0);
  mx = max(tone.r, max(tone.g, tone.b));
  float a = 1.0 - (1.0 - mx) * (1.0 - dark);
  a = clamp(a + n * (1.0 / 255.0) * step(0.003, a), 0.0, 1.0);
  tone = min(tone, vec3(a));
  o = vec4(tone, a);
=======
  // Akhir charge: turunkan eksposur global supaya latar tetap gelap dan struktur lingkaran terbaca; inti tetap panas.
  col *= bt < 0.0 ? mix(1.0, 0.5, smoothstep(0.5, 0.92, k)) : 1.0;
  // Tonemap yang menjaga warna: hanya inti yang sangat terang yang memutih.
  col *= 1.05;
  float l = max(col.r, max(col.g, col.b));
  float tl = clamp((l * (2.51 * l + 0.03)) / (l * (2.43 * l + 0.59) + 0.14), 0.0, 1.0);
  vec3 keep = col / max(l, 0.0001) * tl;
  col = mix(keep, aces(col), 0.1 + 0.9 * smoothstep(4.0, 26.0, l));
  // Saturasi: warna rarity makin pekat di rarity tinggi.
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = max(mix(vec3(lum), col, 1.0 + 0.45 * lv * step(0.0, bt)), 0.0);
  col = pow(col, vec3(1.0 / 2.2));
  // Titik hitam dan kurva kontras: ledakan tetap berwarna dan berlatar gelap, bukan berkabut.
  float cg = step(0.0, bt) * (0.35 + 0.65 * lv);
  col = max(col - 0.05 * cg, 0.0) / (1.0 - 0.05 * cg);
  col = mix(col, col * col * (3.0 - 2.0 * col), 0.55 * cg);
  col += (hash(gl_FragCoord.xy + fract(t) * 100.0) - 0.5) * 0.025;
  o = vec4(col, 1.0);
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
}`;

/* ============================== JS ============================== */
interface Target {
  fb: WebGLFramebuffer;
  tex: WebGLTexture;
  w: number;
  h: number;
}

<<<<<<< HEAD
// Jumlah instance per jenis: motes, sparks, embers, petals, glints.
// Perangkat bertenaga dapat lebih banyak partikel; perangkat lemah dikurangi.
const BASE_PARTICLE_COUNTS = [900, 2400, 520, 150, 64];
function particleCounts(): number[] {
  const k = isLowEndDevice() ? 0.55 : 1.35;
=======
// Jumlah instance per jenis: garis tersedot, percikan, serpihan, kelopak, kilau, kunang-kunang, komet, bokeh, debu orbit, serpihan orbit elips.
const BASE_PARTICLE_COUNTS = [1100, 1600, 500, 160, 160, 300, 260, 70, 240, 220];
function particleCounts(): number[] {
  const k = isLowEndDevice() ? 0.55 : 1.2;
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
  return BASE_PARTICLE_COUNTS.map((n) => Math.max(8, Math.round(n * k)));
}

function compile(gl: WebGL2RenderingContext, type: number, src: string, label: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.error(`GachaFxCanvas shader [${label}]:`, gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function makeProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string, label: string): WebGLProgram | null {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSrc, label + ":vs");
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc, label + ":fs");
  if (!vs || !fs) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error(`GachaFxCanvas link [${label}]:`, gl.getProgramInfoLog(p));
    gl.deleteProgram(p);
    return null;
  }
  return p;
}

function makeTarget(gl: WebGL2RenderingContext, w: number, h: number, hdr: boolean): Target | null {
  const tex = gl.createTexture();
  const fb = gl.createFramebuffer();
  if (!tex || !fb) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (!ok) {
    gl.deleteTexture(tex);
    gl.deleteFramebuffer(fb);
    return null;
  }
  return { fb, tex, w, h };
}

function freeTarget(gl: WebGL2RenderingContext, t: Target | null) {
  if (!t) return;
  gl.deleteTexture(t.tex);
  gl.deleteFramebuffer(t.fb);
}

/** Warna dari props bisa 0..1 atau 0..255; shader memakai 0..1. */
function toUnit(c: [number, number, number]): [number, number, number] {
  const m = Math.max(c[0], c[1], c[2]);
  const k = m > 2 ? 1 / 255 : 1;
  return [c[0] * k, c[1] * k, c[2] * k];
}

interface Props {
  /** Elemen yang menjadi pusat efek (stage item). */
  anchorRef: RefObject<HTMLElement | null>;
  /** 0..5 (common..legendary). */
  rarityIndex: number;
  gold: [number, number, number];
  lav: [number, number, number];
  chargeSeconds: number;
  /** Dipanggil sekali tepat saat fase charge selesai dan burst dimulai. */
  onBurst?: () => void;
  /** true saat parent sudah pindah ke reveal (mis. pemain mengetuk layar): kanvas langsung lompat ke burst. */
  revealNow?: boolean;
  /** Getaran perangkat (Android) selama charge dan saat burst. Default: nyala. */
  haptics?: boolean;
  /** Suara prosedural (taiko, koto, rin). Default: mati. */
  sfx?: boolean;
  className?: string;
}

export default function GachaFxCanvas({
  anchorRef,
  rarityIndex,
  gold,
  lav,
  chargeSeconds,
  onBurst,
  revealNow = false,
  haptics = true,
  sfx = false,
  className = "",
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef(onBurst);
  const revealRef = useRef(revealNow);
  useEffect(() => {
    burstRef.current = onBurst;
    revealRef.current = revealNow;
  });
  const key = [rarityIndex, chargeSeconds, haptics, sfx, ...gold, ...lav].join(",");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vibrate = (p: number | number[]) => {
      if (!haptics || reduced) return;
      try {
        navigator.vibrate?.(p);
      } catch {
        /* abaikan */
      }
    };
    let stopCharge: (() => void) | undefined;
    let hitTimer: number | undefined;

    let fired = false;
    const fire = () => {
      if (fired) return;
      fired = true;
      stopCharge?.();
      stopCharge = undefined;
      vibrate(0);
      vibrate(rarityIndex >= 4 ? [160, 40, 90, 40, 60] : rarityIndex >= 2 ? [110, 40, 50] : [50]);
      if (sfx && !reduced) playBurstSfx(rarityIndex);
      // Legendary: serangan kedua pada 0,9 detik (selaras dengan kilatan kedua di shader).
      if (rarityIndex >= 5) hitTimer = window.setTimeout(() => vibrate([120, 30, 90, 30, 60]), 900);
      burstRef.current?.();
    };
    const fallback = (ms: number) => {
      const id = window.setTimeout(fire, ms);
      return () => window.clearTimeout(id);
    };

    if (reduced) return fallback(350);

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) return fallback(chargeSeconds * 1000);

    // HDR: half-float kalau bisa, kalau tidak RGBA8 dengan skala 0.25 (rentang 0..4).
    let hdr = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
    if (hdr) {
      const probe = makeTarget(gl, 4, 4, true);
      if (probe) freeTarget(gl, probe);
      else hdr = false;
    }
    const store = hdr ? 1 : HDR_FALLBACK_STORE;

    const preFS = DOWN_FS.replace("#version 300 es", "#version 300 es\n#define PRE 1");
    const progScene = makeProgram(gl, FULL_VS, SCENE_FS, "scene");
    const progPart = makeProgram(gl, PART_VS, PART_FS, "particles");
    const progPre = makeProgram(gl, FULL_VS, preFS, "prefilter");
    const progDown = makeProgram(gl, FULL_VS, DOWN_FS, "down");
    const progUp = makeProgram(gl, FULL_VS, UP_FS, "up");
    const progPost = makeProgram(gl, FULL_VS, POST_FS, "post");
    const programs = [progScene, progPart, progPre, progDown, progUp, progPost];
    if (programs.some((p) => !p)) {
      programs.forEach((p) => p && gl.deleteProgram(p));
      return fallback(chargeSeconds * 1000);
    }
    const sceneP = progScene!;
    const partP = progPart!;
    const preP = progPre!;
    const downP = progDown!;
    const upP = progUp!;
    const postP = progPost!;

    const ucache = new Map<WebGLProgram, Record<string, WebGLUniformLocation | null>>();
    const U = (p: WebGLProgram, name: string) => {
      let m = ucache.get(p);
      if (!m) {
        m = {};
        ucache.set(p, m);
      }
      if (!(name in m)) m[name] = gl.getUniformLocation(p, name);
      return m[name];
    };

    const tc = Math.max(0.3, chargeSeconds);
    const cA = toUnit(gold);
    const cB = toUnit(lav);
    [sceneP, partP, postP].forEach((p) => {
      gl.useProgram(p);
      gl.uniform1f(U(p, "uTc"), tc);
      gl.uniform1f(U(p, "uR"), rarityIndex);
    });
    [sceneP, partP, postP].forEach((p) => {
      gl.useProgram(p);
      gl.uniform3f(U(p, "uA"), cA[0], cA[1], cA[2]);
      gl.uniform3f(U(p, "uB"), cB[0], cB[1], cB[2]);
    });
    [sceneP, partP, preP, downP].forEach((p) => {
      gl.useProgram(p);
      gl.uniform1f(U(p, "uStore"), store);
    });
    [preP, downP, postP].forEach((p) => {
      gl.useProgram(p);
      gl.uniform1f(U(p, "uInv"), 1 / store);
    });
    [preP, downP, upP].forEach((p) => {
      gl.useProgram(p);
      gl.uniform1i(U(p, "uTex"), 0);
    });
    gl.useProgram(postP);
    gl.uniform1i(U(postP, "uScene"), 0);
    gl.uniform1i(U(postP, "uBloom"), 1);

<<<<<<< HEAD
    // Partikel instanced
=======
    // Partikel instanced: 8 float per instance (4 acak, jenis + 3 acak)
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
    const counts = particleCounts();
    const total = counts.reduce((a, b) => a + b, 0);
    const pdata = new Float32Array(total * 8);
    {
      let o = 0;
      counts.forEach((n, kind) => {
        for (let i = 0; i < n; i++) {
          pdata[o++] = Math.random();
          pdata[o++] = Math.random();
          pdata[o++] = Math.random();
          pdata[o++] = Math.random();
          pdata[o++] = kind;
          pdata[o++] = Math.random();
          pdata[o++] = Math.random();
          pdata[o++] = Math.random();
        }
      });
    }
    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, pdata, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
    gl.vertexAttribDivisor(0, 1);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.vertexAttribDivisor(1, 1);
    gl.bindVertexArray(null);

    const LEVELS = 5;
    let scene: Target | null = null;
    let mips: (Target | null)[] = [];
    const freeAll = () => {
      freeTarget(gl, scene);
      mips.forEach((m) => freeTarget(gl, m));
      scene = null;
      mips = [];
    };
    const buildTargets = (w: number, h: number): boolean => {
      freeAll();
      scene = makeTarget(gl, w, h, hdr);
      for (let i = 0; i < LEVELS; i++) mips.push(makeTarget(gl, Math.max(1, w >> (i + 1)), Math.max(1, h >> (i + 1)), hdr));
      return !!scene && mips.every(Boolean);
    };

    let lost = false;
    let failed = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };
    canvas.addEventListener("webglcontextlost", onLost);

    // Pointer interaktif: parallax + riak energi saat klik/ketuk.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, age: 99, pulseStart: -99, px: 0, py: 0, hasPos: false };
    let curT = 0;
    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointer.ty = -((e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2);
    };
    const onDown = (e: PointerEvent) => {
      pointer.pulseStart = curT;
      pointer.age = 0;
      pointer.px = e.clientX;
      pointer.py = e.clientY;
      pointer.hasPos = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    let quality = 1;
    const target = (tg: Target | null) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, tg ? tg.fb : null);
      if (tg) gl.viewport(0, 0, tg.w, tg.h);
      else gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const bindTex = (unit: number, tex: WebGLTexture) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    };
    const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
    const beats = chargeBeatTimes(tc);

    const draw = (seconds: number) => {
      if (lost || failed) return;
<<<<<<< HEAD
      curT = seconds;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      const pulseAge = pointer.hasPos ? Math.max(0, curT - pointer.pulseStart) : 99;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25) * getRenderScale() * quality;
=======
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * getRenderScale() * quality;
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
      const w = Math.max(8, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(8, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h || !scene) {
        canvas.width = w;
        canvas.height = h;
        if (!buildTargets(w, h)) {
          failed = true;
          return;
        }
      }
      const sc = scene as Target;
      const mp = mips as Target[];

      // Pusat & radius efek mengikuti elemen stage (selisih terhadap kanvas, kebal getaran).
      const unit = 0.5 * Math.min(w, h);
      let cx = w * 0.5;
      let cy = h * 0.59;
      let er = 0.35;
      const anchor = anchorRef.current;
      if (anchor) {
        const cr = canvas.getBoundingClientRect();
        const ar = anchor.getBoundingClientRect();
        const s = w / Math.max(1, cr.width);
        cx = (ar.left + ar.width / 2 - cr.left) * s;
        cy = h - (ar.top + ar.height / 2 - cr.top) * s;
        er = ((ar.width / 2) * s) / unit;
      }

<<<<<<< HEAD
      // Posisi klik dalam koordinat scene (satuan unit) untuk riak energi
      let pqx = 0;
      let pqy = 0;
      if (pointer.hasPos) {
        const cr2 = canvas.getBoundingClientRect();
        const sx2 = w / Math.max(1, cr2.width);
        const sy2 = h / Math.max(1, cr2.height);
        const gx = (pointer.px - cr2.left) * sx2;
        const gy = h - (pointer.py - cr2.top) * sy2;
        pqx = (gx - cx) / unit;
        pqy = (gy - cy) / unit;
=======
      let pulse = 0;
      for (let i = 0; i < beats.length; i++) {
        const d = seconds - beats[i];
        if (d >= 0 && d < 0.4) pulse += Math.exp(-d / 0.11);
      }
      pulse = Math.min(1.4, pulse);
      // Umur dua ketukan taiko terakhir (untuk gelombang yang dipancarkan orb)
      let beatA = 99;
      let beatB = 99;
      for (let i = 0; i < beats.length; i++) {
        const d = seconds - beats[i];
        if (d >= 0) {
          beatB = beatA;
          beatA = d;
        }
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
      }

      gl.disable(gl.BLEND);

      // 1) SCENE
      target(sc);
      gl.useProgram(sceneP);
      gl.uniform2f(U(sceneP, "uRes"), w, h);
      gl.uniform2f(U(sceneP, "uC"), cx, cy);
      gl.uniform1f(U(sceneP, "uEr"), er);
      gl.uniform1f(U(sceneP, "t"), seconds);
<<<<<<< HEAD
      gl.uniform2f(U(sceneP, "uMouse"), pointer.x, pointer.y);
      gl.uniform1f(U(sceneP, "uPulse"), pulseAge);
      gl.uniform2f(U(sceneP, "uPulsePos"), pqx, pqy);
=======
      gl.uniform1f(U(sceneP, "uPulse"), pulse);
      gl.uniform1f(U(sceneP, "uBA"), Math.min(beatA, 99));
      gl.uniform1f(U(sceneP, "uBB"), Math.min(beatB, 99));
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
      tri();

      // 2) PARTIKEL (aditif)
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(partP);
      gl.uniform2f(U(partP, "uRes"), w, h);
      gl.uniform2f(U(partP, "uC"), cx, cy);
      gl.uniform1f(U(partP, "uEr"), er);
      gl.uniform1f(U(partP, "t"), seconds);
      gl.uniform1f(U(partP, "uQ"), 0.4 + 0.6 * quality);
      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, total);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);

      // 3) BLOOM
      target(mp[0]);
      gl.useProgram(preP);
      gl.uniform2f(U(preP, "uInvDst"), 1 / mp[0].w, 1 / mp[0].h);
      bindTex(0, sc.tex);
      tri();
      gl.useProgram(downP);
      for (let i = 1; i < LEVELS; i++) {
        target(mp[i]);
        gl.uniform2f(U(downP, "uInvDst"), 1 / mp[i].w, 1 / mp[i].h);
        bindTex(0, mp[i - 1].tex);
        tri();
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(upP);
      for (let i = LEVELS - 2; i >= 0; i--) {
        target(mp[i]);
        gl.uniform2f(U(upP, "uInvDst"), 1 / mp[i].w, 1 / mp[i].h);
        gl.uniform1f(U(upP, "uW"), 1.0 + 0.12 * (LEVELS - 2 - i));
        bindTex(0, mp[i + 1].tex);
        tri();
      }
      gl.disable(gl.BLEND);

      // 4) COMPOSITE
      target(null);
      gl.useProgram(postP);
      gl.uniform2f(U(postP, "uRes"), w, h);
      gl.uniform2f(U(postP, "uC"), cx, cy);
      gl.uniform1f(U(postP, "t"), seconds);
      gl.uniform1i(U(postP, "uRayN"), quality > 0.8 ? 24 : 14);
      gl.uniform1f(U(postP, "uPulse"), pulse);
      bindTex(0, sc.tex);
      bindTex(1, mp[0].tex);
      tri();
    };

    if (haptics) {
      const pat: number[] = [];
      let acc = 0;
      const totalMs = chargeSeconds * 1000 - 160;
      while (acc < totalMs) {
        const kk = acc / Math.max(1, totalMs);
        const on = Math.round(10 + 40 * kk * (0.6 + 0.4 * (rarityIndex / 5)));
        const off = Math.round(150 - 115 * kk);
        pat.push(on, off);
        acc += on + off;
      }
      vibrate(pat);
    }
    if (sfx) stopCharge = startChargeSfx(rarityIndex, chargeSeconds);

    let raf = 0;
    const start = performance.now();
    const hold = 0.08;
    let skip = 0;
    let last = start;
    let slow = 0;
    let frames = 0;
    const loop = (now: number) => {
      let raw = (now - start) / 1000 + skip;
      if (revealRef.current && raw < tc) {
        skip += tc - raw;
        raw = tc;
      }
      // Hit-stop: layar "membeku" sesaat di puncak charge supaya ledakannya terasa menghantam.
      const seconds = raw < tc ? raw : raw < tc + hold ? tc - 0.001 : raw - hold;
      draw(seconds);
      if (failed || lost) {
        fire();
        return;
      }
      if (raw >= tc + hold) fire();

      const dt = now - last;
      last = now;
      frames++;
      if (frames > 20) {
        if (dt > 30) slow++;
        else slow = Math.max(0, slow - 1);
        if (slow > 18 && quality > 0.5) {
          quality *= 0.8;
          slow = 0;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const stopFallback = fallback((chargeSeconds + 1.5) * 1000);

    return () => {
      cancelAnimationFrame(raf);
      stopFallback();
      stopCharge?.();
      if (hitTimer) window.clearTimeout(hitTimer);
      vibrate(0);
      canvas.removeEventListener("webglcontextlost", onLost);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      freeAll();
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(vbo);
      programs.forEach((p) => p && gl.deleteProgram(p));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, anchorRef]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={"pointer-events-none absolute inset-0 h-full w-full " + className}
    />
  );
}