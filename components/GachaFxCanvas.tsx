"use client";

import { useEffect, useRef, type RefObject } from "react";
import { getRenderScale, isLowEndDevice } from "@/lib/device-tier";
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
 *
 * API props lama tetap sama. Tambahan opsional: revealNow, haptics, sfx.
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
uniform vec3 uA;
uniform vec3 uB;
uniform float uStore;
uniform vec2 uMouse;
uniform float uPulse;
uniform vec2 uPulsePos;
out vec4 o;

float hash(vec2 p){ return fract(sin(dot(mod(p, 64.0), vec2(12.9898, 78.233))) * 43758.5453); }
float hash1(float x){ return fract(sin(x * 127.1 + 311.7) * 43758.5453); }
vec2 hash2(vec2 p){
  p = vec2(dot(mod(p, 64.0), vec2(127.1, 311.7)), dot(mod(p, 64.0), vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}
vec3 hue(float h){ return 0.5 + 0.5 * cos(6.28318 * (h + vec3(0.0, 0.33, 0.67))); }
float g1(float x, float w){ float u = x / w; return exp(-u * u); }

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
  for (int i = 0; i < 3; i++) { v += a * vnoise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}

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
}
float torii(vec2 p){
  float ax = abs(p.x);
  float m = rbox(vec2(ax, p.y), vec2(0.78, -0.35), vec2(0.045, 1.05));
  m = max(m, rbox(p, vec2(0.0, 0.36), vec2(0.80, 0.028)));
  m = max(m, rbox(p, vec2(0.0, 0.5), vec2(0.03, 0.14)));
  m = max(m, rbox(p, vec2(0.0, 0.61), vec2(0.88, 0.035)));
  float lift = 0.07 * smoothstep(0.8, 1.1, ax);
  m = max(m, rbox(vec2(p.x, p.y - lift), vec2(0.0, 0.70), vec2(1.03, 0.05)));
  return m;
}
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

// ---------- Lingkaran sihir (hōjin) ----------
float segDist(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// Busur cincin yang digambar searah jarum jam sesuai progres (0..1).
float arcRing(float r, float a01, float R, float w, float prog){
  float shown = smoothstep(prog, prog - 0.02, a01);
  return exp(-pow((r - R) / w, 2.0)) * shown * step(0.0001, prog);
}

// Bintang {n/skip}: sisi-sisinya digambar berurutan sesuai progres.
float starPoly(vec2 p, float R, float n, float skip, float w, float prog, float rot){
  float m = 0.0;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    if (fi >= n) break;
    float f = clamp(prog * n - fi, 0.0, 1.0);
    if (f <= 0.0) continue;
    float a0 = rot + fi / n * 6.28318;
    float a1 = rot + mod(fi + skip, n) / n * 6.28318;
    vec2 pa = vec2(sin(a0), cos(a0)) * R;
    vec2 pb = vec2(sin(a1), cos(a1)) * R;
    float d = segDist(p, pa, mix(pa, pb, f));
    m = max(m, exp(-d * d / (w * w)));
  }
  return m;
}

// Cincin rune: deretan glyph acak (batang + palang) yang muncul bergantian.
float runeRing(vec2 p, float R, float N, float h, float seed, float prog, float rot){
  float r = length(p);
  float a01 = fract((atan(p.x, p.y) - rot) / 6.28318);
  float cell = floor(a01 * N);
  float cf = fract(a01 * N) - 0.5;
  float hh = hash(vec2(cell, seed));
  float wd = 0.14 + 0.2 * hh;
  float rr = (r - R) / h;
  float inBand = step(abs(rr), 1.0);
  float stems = smoothstep(0.07, 0.02, abs(abs(cf) - wd)) * inBand;
  float cross = smoothstep(0.07, 0.02, abs(rr - (hash(vec2(cell, seed + 3.0)) * 2.0 - 1.0) * 0.6))
              * smoothstep(wd + 0.03, wd, abs(cf));
  float on = step(0.18, hash(vec2(cell, seed + 7.0)));
  float shown = smoothstep(prog, prog - 0.03, a01);
  return max(stems, cross * inBand) * on * shown;
}

// Mawar kelopak: dipakai untuk mekar teratai saat ledakan.
float lotus(vec2 q, float Rb, float n, float w, float rot){
  float a = atan(q.x, q.y) + rot;
  float r = length(q);
  float rp = Rb * (0.35 + 0.65 * abs(cos(a * n * 0.5)));
  return exp(-pow((r - rp) / w, 2.0));
}

// Susunan lingkaran sihir. R1 = cincin utama di sekeliling item; lv = rarity 0..1.
vec3 mandala(vec2 q, float R1, float prog, float tm, float lv, vec3 cA, vec3 cB){
  float r = length(q);
  float a01 = fract(atan(q.x, q.y) / 6.28318);
  vec3 col = vec3(0.0);
  float p1 = smoothstep(0.0, 0.5, prog);
  float p2 = smoothstep(0.2, 0.8, prog);
  float p3 = smoothstep(0.4, 1.0, prog);

  col += cA * (arcRing(r, a01, R1, 0.006, p1) * 1.3 + arcRing(r, a01, R1 * 1.05, 0.003, p1) * 0.8);
  float tk = pow(abs(cos(a01 * 6.28318 * 18.0)), 40.0);
  col += cB * tk * exp(-pow((r - R1 * 0.96) / 0.014, 2.0)) * 0.7 * p1;

  col += mix(cA, vec3(1.0), 0.25) * starPoly(q, R1 * 0.95, 5.0, 2.0, 0.005, p2, tm * 0.25) * 1.5;
  col += cB * arcRing(r, a01, R1 * 0.4, 0.005, p2) * 0.9;

  if (lv > 0.15) {
    float R2 = R1 * 1.2;
    col += cA * (arcRing(r, a01, R2 * 0.94, 0.004, p3) + arcRing(r, a01, R2 * 1.06, 0.004, p3)) * 0.7;
    col += mix(cB, vec3(1.0), 0.2) * runeRing(q, R2, 28.0, R2 * 0.05, 3.0, p3, -tm * 0.12) * 1.3;
  }
  if (lv > 0.35) {
    col += cB * starPoly(q, R1 * 0.64, 6.0, 2.0, 0.004, p3, -tm * 0.35) * 1.2;
  }
  if (lv > 0.55) {
    float R3 = R1 * 1.38;
    float pet = abs(cos((atan(q.x, q.y) - tm * 0.08) * 6.0));
    float rp = R3 * (0.93 + 0.07 * pet);
    col += cA * exp(-pow((r - rp) / 0.006, 2.0)) * p3 * 0.9;
    col += cB * runeRing(q, R3 * 1.06, 40.0, R3 * 0.035, 9.0, p3, tm * 0.09) * 0.9;
  }
  return col;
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
}

void main(){
  float unit = 0.5 * min(uRes.x, uRes.y);
  vec2 q = (gl_FragCoord.xy - uC) / unit;
  float r = length(q);
  float ang = atan(q.y, q.x);
  float lv = uR / 5.0;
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

  if (t < uTc) {
    // ============================ CHARGE ============================
    float k = clamp(t / uTc, 0.0, 1.0);
    float e = k * k;
    float tint = smoothstep(0.1, 0.78, k);
    vec3 c1 = mix(vec3(0.62, 0.66, 0.78), uA, tint);
    vec3 c2 = mix(vec3(0.45, 0.48, 0.62), uB, tint);

    // lingkaran sihir tergambar mengikuti progres charge, berputar makin cepat
    float mp = smoothstep(0.04, 0.92, k);
    float mR1 = er * 1.08 + 0.05;
    col += mandala(q, mR1, mp, t * (1.0 + 2.0 * k), lv, mix(c1, white, 0.15), c2) * (0.55 + 1.3 * e);

    // pusaran cahaya yang tersedot ke pusat
    float swirl = pow(0.5 + 0.5 * sin(ang * 3.0 + log(r + 0.03) * 5.0 + t * (1.5 + 7.0 * k)), 6.0);
    col += mix(c2, white, 0.2) * swirl * smoothstep(0.08, 0.4, r) * smoothstep(1.9, 0.3, r) * (0.1 + 0.6 * e);

    // moon + gerbang muncul menjelang akhir
    col += moonFx(q, er, t, lv, smoothstep(0.25, 1.0, k) * 0.55, 0.45 * (1.0 - smoothstep(0.3, 1.0, k)));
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
    float line = crackLine(V.x, lineW, wnoise) * 0.5;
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

    // lingkaran sihir mengembang dan memudar pelan, lalu teratai mekar dari pusat
    float mScale = 1.0 + tb * 0.3;
    col += mandala(q / mScale, er * 1.08 + 0.05, 1.0, t, lv, mix(uA, white, 0.3 + 0.4 * lgd), mix(uB, hue(tb * 0.1), lgd * 0.7))
         * fade * (0.45 + 1.8 * exp(-tb * 2.2));
    float bl = 1.0 - smoothstep(0.0, 1.5, tb);
    float Rb = 0.12 + tb * 1.3;
    float lt = lotus(q, Rb, 8.0, 0.012 + 0.01 * tb, tb * 0.2) + 0.7 * lotus(q, Rb * 0.72, 8.0, 0.01, 0.39 - tb * 0.3);
    col += mix(uA, white, 0.5) * lt * bl * 1.7 * (0.6 + 0.4 * lv);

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
  o = vec4(col * uStore, 1.0);
}`;

/* ============================== PARTIKEL ============================== */
const PART_VS = `#version 300 es
precision highp float;
in vec4 aS;
in vec4 aK;
uniform vec2 uRes;
uniform vec2 uC;
uniform float uEr;
uniform float t;
uniform float uTc;
uniform float uR;
uniform float uQ;
uniform vec3 uA;
uniform vec3 uB;
out vec2 vUV;
out vec3 vCol;
out float vKind;
out vec4 vA;
out vec2 vR;

vec3 hue(float h){ return 0.5 + 0.5 * cos(6.28318 * (h + vec3(0.0, 0.33, 0.67))); }

vec2 moteAt(float ph, vec4 s){
  float f = pow(1.0 - ph, 1.7);
  float rad = 0.04 + (1.5 + 0.6 * s.w) * f;
  float turn = s.w < 0.5 ? -1.0 : 1.0;
  float a = s.y * 6.28318 + s.x * 20.0 + ph * (2.2 + 2.8 * s.z) * turn;
  return vec2(cos(a), sin(a)) * rad;
}

void main(){
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  float kind = aK.x;
  float lv = uR / 5.0;
  float lgd = step(0.99, lv);
  float unit = 0.5 * min(uRes.x, uRes.y);
  float k = clamp(t / uTc, 0.0, 1.0);
  float tb = t - uTc;
  float xl = -uC.x / unit;
  float xr = (uRes.x - uC.x) / unit;
  float yb = -uC.y / unit;
  float yt = (uRes.y - uC.y) / unit;

  vec2 pos = vec2(0.0);
  vec2 dir = vec2(0.0, 1.0);
  float len = 0.0;
  float wid = 0.01;
  float hl = 0.02;
  float hw = 0.02;
  float rot = 0.0;
  float flip = 1.0;
  vec3 col = vec3(0.0);
  float alive = 0.0;

  if (kind < 0.5) {
    // ---- motes: partikel energi tersedot ke pusat (charge) ----
    if (t < uTc) {
      float gate = step(aS.z, 0.12 + 0.88 * k);
      float P = 0.9 + 1.5 * aS.x;
      float ph = fract(t / P + aS.y);
      float ph2 = min(ph + 0.012, 1.0);
      vec2 p1 = moteAt(ph, aS);
      vec2 p2 = moteAt(ph2, aS);
      pos = p1;
      vec2 dv = p2 - p1;
      float sp = length(dv) / 0.012;
      dir = dv / max(length(dv), 1e-5);
      len = clamp(sp * 0.045, 0.0, 0.3) * (0.3 + 0.7 * k);
      wid = (0.005 + 0.007 * aS.x) * (0.7 + 0.6 * (1.0 - ph));
      float life = smoothstep(0.0, 0.12, ph) * (1.0 - smoothstep(0.82, 1.0, ph));
      float tint = smoothstep(0.1, 0.78, k);
      vec3 c1 = mix(vec3(0.62, 0.66, 0.78), uA, tint);
      vec3 c2 = mix(vec3(0.45, 0.48, 0.62), uB, tint);
      col = mix(c1, c2, aS.w) * mix(1.0, 3.0, 1.0 - ph) * life;
      col = mix(col, vec3(1.0), 0.4 * (1.0 - ph) * life);
      alive = gate * step(0.002, life);
      hl = len * 0.5 + wid * 1.6;
      hw = wid * 2.2;
    }
  } else if (kind < 1.5) {
    // ---- sparks: percikan burst dengan drag + gravitasi ----
    if (t >= uTc) {
      float gate = step(aS.z, 0.22 + 0.78 * lv);
      float age = tb - aK.z * 0.06;
      float v0 = (0.7 + 2.4 * pow(aS.y, 1.6)) * (0.8 + 0.5 * lv);
      float kd = 1.6 + 2.2 * aS.w;
      float L = (0.7 + 1.6 * aS.w) * (0.7 + 0.6 * lv);
      if (age > 0.0 && age < L) {
        float a = aS.x * 6.28318;
        vec2 d0 = vec2(cos(a), sin(a));
        float s = (1.0 - exp(-age * kd)) / kd;
        float gr = 0.4 + aS.w;
        pos = d0 * v0 * s + vec2(0.0, -0.28 * age * age * gr);
        vec2 vel = d0 * v0 * exp(-age * kd) + vec2(0.0, -0.56 * age * gr);
        float sp = length(vel);
        dir = vel / max(sp, 1e-4);
        len = min(sp * 0.05, 0.35);
        float ln = age / L;
        wid = (0.0045 + 0.006 * aS.w) * (1.0 - 0.6 * ln);
        float flick = 0.7 + 0.3 * sin(age * 40.0 + aS.x * 50.0);
        vec3 hot = mix(vec3(1.0), uA, smoothstep(0.0, 0.35, ln));
        vec3 cold = mix(uA, uB, 0.5 + 0.5 * sin(aS.x * 12.0));
        col = mix(hot, cold, smoothstep(0.35, 1.0, ln));
        col = mix(col, hue(aS.x * 3.0 + age * 0.5), lgd * 0.7);
        col *= (1.0 - ln) * (1.0 - ln) * flick * (2.2 + 1.8 * lv);
        alive = gate;
        hl = len * 0.5 + wid * 1.6;
        hw = wid * 2.2;
      }
    }
  } else if (kind < 2.5) {
    // ---- embers: bara naik (uncommon+) ----
    if (t >= uTc && lv > 0.12) {
      float gate = step(aS.z, (lv - 0.1) * 1.1);
      float sp = 0.07 + 0.14 * aS.w;
      float ph = fract(aS.y + tb * sp);
      float x = mix(xl, xr, aS.x) + 0.07 * sin(tb * 1.3 + aS.w * 20.0) + ph * 0.1;
      pos = vec2(x, mix(yb - 0.1, yt + 0.1, ph));
      wid = 0.004 + 0.006 * aS.w;
      float tw = 0.5 + 0.5 * sin(tb * 5.0 + aS.x * 60.0);
      float f = smoothstep(0.0, 0.1, ph) * (1.0 - smoothstep(0.7, 1.0, ph)) * smoothstep(0.0, 0.6, tb);
      vec3 ec = mix(uA, vec3(1.0, 0.55, 0.2), 0.45);
      ec = mix(ec, hue(aS.x * 2.0 + tb * 0.1), lgd * 0.6);
      col = ec * (0.8 + 2.0 * tw) * f;
      alive = gate;
      hl = wid * 3.0;
      hw = wid * 3.0;
    }
  } else if (kind < 3.5) {
    // ---- petals: kelopak sakura jatuh, berputar 3D (epic+) ----
    if (t >= uTc && lv > 0.5) {
      float gate = step(aS.z, (lv - 0.45) * 1.7);
      float sp = 0.05 + 0.07 * aS.w;
      float ph = fract(aS.y + tb * sp);
      float x = mix(xl, xr, aS.x) + 0.18 * sin(tb * 0.9 + aS.w * 20.0 + ph * 8.0);
      pos = vec2(x, mix(yt + 0.1, yb - 0.1, ph));
      float size = 0.018 + 0.02 * aS.w;
      rot = tb * (1.0 + 2.0 * aS.x) + aS.y * 6.28318;
      flip = cos(tb * (1.5 + 2.0 * aS.w) + aS.x * 9.0);
      float f = smoothstep(0.0, 0.08, ph) * (1.0 - smoothstep(0.85, 1.0, ph)) * smoothstep(0.1, 0.8, tb);
      vec3 pc = mix(uA, vec3(1.0, 0.72, 0.84), 0.6);
      pc = mix(pc, hue(aS.x * 2.0 + tb * 0.15), lgd * 0.7);
      col = pc * 0.95 * f;
      alive = gate;
      hl = size;
      hw = size;
    }
  } else {
    // ---- glints: kilau bintang 4 sudut (rare+) ----
    if (t >= uTc && lv > 0.35) {
      float gate = step(aS.z, (lv - 0.3) * 1.4);
      float a = aS.x * 6.28318;
      float rad = uEr * 1.1 + aS.y * 1.3;
      pos = vec2(cos(a), sin(a)) * rad * vec2(1.0, 0.85);
      float P = 1.2 + 2.0 * aS.w;
      float ph = fract(tb / P + aK.z);
      float tw = sin(3.14159 * ph);
      tw = tw * tw * tw;
      float size = (0.04 + 0.08 * aS.w) * tw;
      col = mix(uA, vec3(1.0), 0.7) * tw * 1.6 * smoothstep(0.2, 0.7, tb);
      alive = gate * step(0.002, size);
      hl = size;
      hw = size;
    }
  }

  if (alive < 0.5 || aK.y > uQ) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vUV = vec2(0.0);
    vCol = vec3(0.0);
    vKind = kind;
    vA = vec4(1.0);
    vR = vec2(0.0);
    return;
  }

  vec2 nrm = vec2(-dir.y, dir.x);
  vec2 cc = pos - dir * len * 0.5;
  vec2 qp = cc + dir * corner.x * hl + nrm * corner.y * hw;
  vec2 px = uC + qp * unit;
  gl_Position = vec4(px / uRes * 2.0 - 1.0, 0.0, 1.0);
  vUV = corner;
  vCol = col;
  vKind = kind;
  vA = vec4(hl, hw, (len * 0.5) / hl, wid);
  vR = (kind > 2.5 && kind < 3.5) ? vec2(rot, flip) : vec2(len, 0.0);
}`;

const PART_FS = `#version 300 es
precision highp float;
in vec2 vUV;
in vec3 vCol;
in float vKind;
in vec4 vA;
in vec2 vR;
uniform float uStore;
out vec4 o;

void main(){
  float I = 0.0;
  if (vKind < 1.5) {
    float a = (vUV.x - vA.z) * vA.x;
    float c = vUV.y * vA.y;
    float wid = vA.w;
    float len = vR.x;
    float head = exp(-(a * a + c * c) / (wid * wid * 0.9));
    float trail = smoothstep(-len, 0.0, a) * (1.0 - smoothstep(0.0, wid * 0.8, a));
    trail = trail * trail * exp(-c * c / (wid * wid * 0.35));
    float halo = exp(-(a * a + c * c) / (wid * wid * 9.0)) * 0.25;
    I = head * 1.4 + trail * 0.9 + halo;
  } else if (vKind < 2.5) {
    float d2 = dot(vUV, vUV);
    I = exp(-d2 * 5.0) * 0.9 + exp(-d2 * 40.0) * 0.8;
  } else if (vKind < 3.5) {
    float cs = cos(vR.x);
    float sn = sin(vR.x);
    vec2 p = vec2(cs * vUV.x + sn * vUV.y, -sn * vUV.x + cs * vUV.y);
    p.x /= max(0.15, abs(vR.y));
    float d = length(vec2(p.x, p.y * 0.6));
    float m = smoothstep(1.0, 0.75, d);
    m *= 1.0 - 0.5 * smoothstep(0.25, 0.0, abs(p.x)) * smoothstep(0.6, 1.0, p.y);
    I = m * (0.45 + 0.55 * abs(vR.y));
  } else {
    vec2 a = abs(vUV);
    float d2 = dot(vUV, vUV);
    float core = exp(-d2 * 30.0);
    float arms = exp(-a.x * 60.0) * exp(-a.y * 3.0) + exp(-a.y * 60.0) * exp(-a.x * 3.0);
    I = core + arms * 0.8;
  }
  float edge = smoothstep(1.0, 0.85, max(abs(vUV.x), abs(vUV.y)));
  o = vec4(vCol * I * edge * uStore, 1.0);
}`;

/* ============================== BLOOM ============================== */
// Prefilter (bright pass, soft knee) dan downsample dual-filter 5 tap.
const DOWN_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uTex;
uniform vec2 uInvDst;
uniform vec2 uOff;
uniform float uInv;
uniform float uStore;
out vec4 o;
vec3 tap(vec2 uv){
  vec3 c = texture(uTex, uv).rgb * uInv;
#ifdef PRE
  float br = max(c.r, max(c.g, c.b));
  float knee = 0.6;
  float soft = clamp(br - 0.9 + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 1e-4);
  c *= max(soft, br - 0.9) / max(br, 1e-4);
#endif
  return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy * uInvDst;
  vec3 s = tap(uv) * 4.0;
  s += tap(uv + vec2(-uOff.x, -uOff.y));
  s += tap(uv + vec2( uOff.x, -uOff.y));
  s += tap(uv + vec2(-uOff.x,  uOff.y));
  s += tap(uv + vec2( uOff.x,  uOff.y));
  o = vec4(s * 0.125 * uStore, 1.0);
}`;

// Upsample tent 8 tap, ditambahkan (aditif) ke level di atasnya.
const UP_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uTex;
uniform vec2 uInvDst;
uniform vec2 uHalf;
uniform float uW;
out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy * uInvDst;
  vec3 s = texture(uTex, uv + vec2(-uHalf.x * 2.0, 0.0)).rgb;
  s += texture(uTex, uv + vec2(-uHalf.x,  uHalf.y)).rgb * 2.0;
  s += texture(uTex, uv + vec2(0.0,  uHalf.y * 2.0)).rgb;
  s += texture(uTex, uv + vec2( uHalf.x,  uHalf.y)).rgb * 2.0;
  s += texture(uTex, uv + vec2( uHalf.x * 2.0, 0.0)).rgb;
  s += texture(uTex, uv + vec2( uHalf.x, -uHalf.y)).rgb * 2.0;
  s += texture(uTex, uv + vec2(0.0, -uHalf.y * 2.0)).rgb;
  s += texture(uTex, uv + vec2(-uHalf.x, -uHalf.y)).rgb * 2.0;
  o = vec4(s * (1.0 / 12.0) * uW, 1.0);
}`;

// Blur horizontal lebar untuk flare anamorphic.
const STREAK_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uTex;
uniform vec2 uInvDst;
out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy * uInvDst;
  vec3 acc = vec3(0.0);
  float ws = 0.0;
  for (int i = -14; i <= 14; i++) {
    float fi = float(i);
    float w = exp(-fi * fi / 72.0);
    acc += texture(uTex, uv + vec2(fi * 0.022, 0.0)).rgb * w;
    ws += w;
  }
  o = vec4(acc / ws, 1.0);
}`;

/* ============================== COMPOSITE ============================== */
const POST_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform sampler2D uStreak;
uniform vec2 uRes;
uniform vec2 uC;
uniform float t;
uniform float uTc;
uniform float uR;
uniform vec3 uA;
uniform vec3 uB;
uniform float uInv;
uniform int uRayN;
out vec4 o;

float hash(vec2 p){ return fract(sin(dot(mod(p, 64.0), vec2(12.9898, 78.233))) * 43758.5453); }
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 c = uC / uRes;
  float asp = uRes.x / uRes.y;
  float lv = uR / 5.0;
  float k = clamp(t / uTc, 0.0, 1.0);
  bool burst = t >= uTc;
  float tb = max(t - uTc, 0.0);
  float imp = burst ? exp(-tb * 5.0) : 0.0;
  float pre = burst ? 0.0 : smoothstep(0.78, 1.0, k);
  vec2 d = uv - c;
  float rr = length(vec2(d.x * asp, d.y));

  // Zoom punch: menarik napas sebelum burst, menghantam saat burst
  float zoom = -0.03 * pre * pre + 0.065 * imp * (0.5 + lv);
  vec2 suv = c + d * (1.0 - zoom);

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

  vec3 bl = texture(uBloom, suv).rgb * uInv;
  vec3 st = texture(uStreak, suv).rgb * uInv;

  // God rays: radial blur dari bloom menuju pusat efek
  float rayAmt = burst ? (0.55 + 0.4 * lv) * (0.35 + 0.65 * exp(-tb * 0.9)) : 0.25 * k * k + 0.5 * pre;
  vec3 rays = vec3(0.0);
  vec2 stp = (c - suv) * (0.85 / float(max(uRayN, 1)));
  vec2 pp = suv;
  float w = 1.0;
  for (int i = 0; i < 32; i++) {
    if (i >= uRayN) break;
    pp += stp;
    rays += texture(uBloom, pp).rgb * w;
    w *= 0.93;
  }
  rays *= uInv * (1.6 / float(max(uRayN, 1))) * rayAmt;

  // Lens ghost
  float ghAmt = burst ? exp(-tb * 1.2) * (0.3 + 0.7 * lv) : 0.0;
  vec3 gh = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float sc = 0.4 + 0.35 * float(i);
    vec2 gu = c - (suv - c) * sc;
    gh += texture(uBloom, gu).rgb * (0.35 / (1.0 + float(i)));
  }
  gh *= uInv * ghAmt;

  float stAmt = burst ? (0.5 + 0.9 * lv) * exp(-tb * 0.8) + 0.1 * lv : 0.4 * pre;
  vec3 stCol = mix(uA, vec3(0.6, 0.8, 1.0), 0.5);

  vec3 col = s
           + bl * (0.8 + 0.6 * imp + 0.4 * lv)
           + st * stCol * 2.0 * stAmt
           + rays
           + gh;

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
}`;

/* ============================== JS ============================== */

interface Target {
  fb: WebGLFramebuffer;
  tex: WebGLTexture;
  w: number;
  h: number;
}

// Jumlah instance per jenis: motes, sparks, embers, petals, glints.
// Perangkat bertenaga dapat lebih banyak partikel; perangkat lemah dikurangi.
const BASE_PARTICLE_COUNTS = [900, 2400, 520, 150, 64];
function particleCounts(): number[] {
  const k = isLowEndDevice() ? 0.55 : 1.35;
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

function makeProgram(
  gl: WebGL2RenderingContext,
  vsSrc: string,
  fsSrc: string,
  label: string,
  attribs?: string[]
): WebGLProgram | null {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSrc, label + ":vs");
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc, label + ":fs");
  if (!vs || !fs) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  attribs?.forEach((name, i) => gl.bindAttribLocation(p, i, name));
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
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    hdr ? gl.RGBA16F : gl.RGBA8,
    w,
    h,
    0,
    gl.RGBA,
    hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
    null
  );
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
  /** Suara prosedural (riser, dentuman, lonceng). Default: mati. */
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

    let fired = false;
    const fire = () => {
      if (fired) return;
      fired = true;
      stopCharge?.();
      stopCharge = undefined;
      vibrate(0);
      vibrate(rarityIndex >= 4 ? [160, 40, 90, 40, 60] : rarityIndex >= 2 ? [110, 40, 50] : [50]);
      if (sfx && !reduced) playBurstSfx(rarityIndex);
      burstRef.current?.();
    };
    const fallback = (ms: number) => {
      const id = window.setTimeout(fire, ms);
      return () => window.clearTimeout(id);
    };

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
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
    const progPart = makeProgram(gl, PART_VS, PART_FS, "particles", ["aS", "aK"]);
    const progPre = makeProgram(gl, FULL_VS, preFS, "prefilter");
    const progDown = makeProgram(gl, FULL_VS, DOWN_FS, "down");
    const progUp = makeProgram(gl, FULL_VS, UP_FS, "up");
    const progStreak = makeProgram(gl, FULL_VS, STREAK_FS, "streak");
    const progPost = makeProgram(gl, FULL_VS, POST_FS, "post");
    const programs = [progScene, progPart, progPre, progDown, progUp, progStreak, progPost];
    if (programs.some((p) => !p)) {
      programs.forEach((p) => p && gl.deleteProgram(p));
      return fallback(chargeSeconds * 1000);
    }
    const sceneP = progScene!;
    const partP = progPart!;
    const preP = progPre!;
    const downP = progDown!;
    const upP = progUp!;
    const streakP = progStreak!;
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

    // Uniform statis
    const tc = Math.max(0.1, chargeSeconds);
    [sceneP, partP, postP].forEach((p) => {
      gl.useProgram(p);
      gl.uniform1f(U(p, "uTc"), tc);
      gl.uniform1f(U(p, "uR"), rarityIndex);
      gl.uniform3f(U(p, "uA"), gold[0], gold[1], gold[2]);
      gl.uniform3f(U(p, "uB"), lav[0], lav[1], lav[2]);
    });
    [sceneP, partP, preP, downP].forEach((p) => {
      gl.useProgram(p);
      gl.uniform1f(U(p, "uStore"), store);
    });
    [preP, downP, postP].forEach((p) => {
      gl.useProgram(p);
      gl.uniform1f(U(p, "uInv"), 1 / store);
    });
    [preP, downP, upP, streakP].forEach((p) => {
      gl.useProgram(p);
      gl.uniform1i(U(p, "uTex"), 0);
    });
    gl.useProgram(postP);
    gl.uniform1i(U(postP, "uScene"), 0);
    gl.uniform1i(U(postP, "uBloom"), 1);
    gl.uniform1i(U(postP, "uStreak"), 2);

    // Partikel instanced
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

    // Render target (dibangun ulang saat ukuran berubah)
    const LEVELS = 5;
    let scene: Target | null = null;
    let mips: (Target | null)[] = [];
    let streak: Target | null = null;
    const freeAll = () => {
      freeTarget(gl, scene);
      mips.forEach((m) => freeTarget(gl, m));
      freeTarget(gl, streak);
      scene = null;
      mips = [];
      streak = null;
    };
    const buildTargets = (w: number, h: number): boolean => {
      freeAll();
      scene = makeTarget(gl, w, h, hdr);
      for (let i = 0; i < LEVELS; i++) {
        mips.push(makeTarget(gl, Math.max(1, w >> (i + 1)), Math.max(1, h >> (i + 1)), hdr));
      }
      const m2 = mips[2];
      streak = m2 ? makeTarget(gl, m2.w, m2.h, hdr) : null;
      return !!scene && mips.every(Boolean) && !!streak;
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

    const draw = (seconds: number) => {
      if (lost || failed) return;
      curT = seconds;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      const pulseAge = pointer.hasPos ? Math.max(0, curT - pointer.pulseStart) : 99;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25) * getRenderScale() * quality;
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
      const st = streak as Target;

      // Pusat & radius efek mengikuti elemen stage (selisih terhadap kanvas, kebal getaran/scale).
      const unit = 0.5 * Math.min(w, h);
      let cx = w * 0.5;
      let cy = h * 0.58;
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
      }

      gl.disable(gl.BLEND);

      // 1) SCENE
      target(sc);
      gl.useProgram(sceneP);
      gl.uniform2f(U(sceneP, "uRes"), w, h);
      gl.uniform2f(U(sceneP, "uC"), cx, cy);
      gl.uniform1f(U(sceneP, "uEr"), er);
      gl.uniform1f(U(sceneP, "t"), seconds);
      gl.uniform2f(U(sceneP, "uMouse"), pointer.x, pointer.y);
      gl.uniform1f(U(sceneP, "uPulse"), pulseAge);
      gl.uniform2f(U(sceneP, "uPulsePos"), pqx, pqy);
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

      // 3) BLOOM: prefilter + downsample
      target(mp[0]);
      gl.useProgram(preP);
      gl.uniform2f(U(preP, "uInvDst"), 1 / mp[0].w, 1 / mp[0].h);
      gl.uniform2f(U(preP, "uOff"), 1 / sc.w, 1 / sc.h);
      bindTex(0, sc.tex);
      tri();
      gl.useProgram(downP);
      for (let i = 1; i < LEVELS; i++) {
        target(mp[i]);
        gl.uniform2f(U(downP, "uInvDst"), 1 / mp[i].w, 1 / mp[i].h);
        gl.uniform2f(U(downP, "uOff"), 1 / mp[i - 1].w, 1 / mp[i - 1].h);
        bindTex(0, mp[i - 1].tex);
        tri();
      }
      // upsample aditif
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(upP);
      for (let i = LEVELS - 2; i >= 0; i--) {
        target(mp[i]);
        gl.uniform2f(U(upP, "uInvDst"), 1 / mp[i].w, 1 / mp[i].h);
        gl.uniform2f(U(upP, "uHalf"), 0.5 / mp[i + 1].w, 0.5 / mp[i + 1].h);
        gl.uniform1f(U(upP, "uW"), 1.0 + 0.12 * (LEVELS - 2 - i));
        bindTex(0, mp[i + 1].tex);
        tri();
      }
      gl.disable(gl.BLEND);

      // 4) STREAK anamorphic
      target(st);
      gl.useProgram(streakP);
      gl.uniform2f(U(streakP, "uInvDst"), 1 / st.w, 1 / st.h);
      bindTex(0, mp[2].tex);
      tri();

      // 5) COMPOSITE ke kanvas
      target(null);
      gl.useProgram(postP);
      gl.uniform2f(U(postP, "uRes"), w, h);
      gl.uniform2f(U(postP, "uC"), cx, cy);
      gl.uniform1f(U(postP, "t"), seconds);
      gl.uniform1i(U(postP, "uRayN"), quality > 0.8 ? 24 : 14);
      bindTex(0, sc.tex);
      bindTex(1, mp[0].tex);
      bindTex(2, st.tex);
      tri();
    };

    let raf = 0;
    let stopFallback: (() => void) | undefined;

    if (reduced) {
      // Satu frame diam (sesudah burst) dan lompat cepat ke reveal.
      draw(chargeSeconds + 1.2);
      stopFallback = fallback(350);
      if (failed) stopFallback = fallback(chargeSeconds * 1000);
    } else {
      // Getaran escalating selama charge + suara riser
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

      const start = performance.now();
      const hold = 0.08;
      let skip = 0;
      let last = start;
      let slow = 0;
      let frames = 0;
      const loop = (now: number) => {
        let raw = (now - start) / 1000 + skip;
        // Parent sudah pindah ke reveal (ketuk layar): lompat ke puncak charge.
        if (revealRef.current && raw < chargeSeconds) {
          skip += chargeSeconds - raw;
          raw = chargeSeconds;
        }
        // Hit-stop: layar "membeku" sesaat di puncak charge supaya ledakannya terasa menghantam.
        const seconds =
          raw < chargeSeconds ? raw : raw < chargeSeconds + hold ? chargeSeconds - 0.001 : raw - hold;
        draw(seconds);
        if (failed) {
          fire();
          return;
        }
        if (raw >= chargeSeconds + hold) fire();

        // Resolusi adaptif: kalau frame lambat terus-menerus, turunkan kualitas.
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
    }

    return () => {
      cancelAnimationFrame(raf);
      stopFallback?.();
      stopCharge?.();
      vibrate(0);
      canvas.removeEventListener("webglcontextlost", onLost);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      freeAll();
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(vbo);
      programs.forEach((p) => p && gl.deleteProgram(p));
      // Jangan panggil loseContext(): di dev (React StrictMode) efek dijalankan dua kali pada
      // kanvas yang sama, dan konteks yang sudah "hilang" tidak bisa dipakai lagi.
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