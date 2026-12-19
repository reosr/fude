"use client";

import { useEffect, useRef, type RefObject } from "react";
import { getRenderScale, isLowEndDevice } from "@/lib/device-tier";
import { startChargeSfx, playBurstSfx } from "@/lib/gacha-sfx";

/**
 * GachaFxCanvas v2: renderer WebGL2 multi-pass untuk gacha (satu kanvas, satu garis waktu).
 *
 * PIPELINE (per frame)
 *   1. SCENE      shader prosedural HDR: lingkaran summon, singularitas + akresi, petir,
 *                 garis kecepatan warp, gelombang kejut, pilar volumetrik, aurora, orbital,
 *                 gerbang torii, bulan, tebasan katana, dst. (semua tergantung rarity)
 *   2. PARTIKEL   ~4000 partikel instanced (motes tersedot, percikan berfisika + drag +
 *                 gravitasi, bara, kelopak sakura 3D, kilau bintang). Aditif ke buffer HDR.
 *   3. BLOOM      bright-pass + dual-filter down/up 5 level (bloom sungguhan).
 *   4. STREAK     flare anamorphic horizontal dari bloom.
 *   5. COMPOSITE  god rays radial, lens ghost, chromatic aberration, zoom punch, ACES tonemap,
 *                 vinyet, dimming layar saat charge, grain + dither.
 *
 * TIMELINE
 *   0 .. chargeSeconds : CHARGE  (layar menggelap, energi tersedot, orb menyusut, petir)
 *   hit-stop 80 ms     : frame dibekukan di puncak
 *   sesudahnya         : BURST   (flash, shockwave, warp, percikan) lalu ambient per rarity
 *     uncommon+ sinar & daun | rare+ pilar, bulan, orbital, kilau | epic+ torii, aurora,
 *     sakura, bara, korona | mythic+ tebasan katana, 3 orbital | legendary pelangi prisma,
 *     3 gerbang, nebula, halo kosmik.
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
vec3 hue(float h){ return 0.5 + 0.5 * cos(6.28318 * (h + vec3(0.0, 0.33, 0.67))); }
float g1(float x, float w){ float u = x / w; return exp(-u * u); }

float circleFx(vec2 q, float er, float t, float prog){
  float R = er * 2.3;
  vec2 p = vec2(q.x, (q.y + er * 0.85) / 0.27) / R;
  float r = length(p);
  float cs = cos(t * 0.3);
  float sn = sin(t * 0.3);
  vec2 pr = vec2(cs * p.x - sn * p.y, sn * p.x + cs * p.y);
  float ang = atan(pr.y, pr.x);
  float TAU = 6.28318;
  float reveal = smoothstep(prog * 1.15 + 0.02, prog * 1.15 - 0.12, r);
  float v = 0.0;
  v += g1(r - 1.0, 0.014);
  v += g1(r - 0.9, 0.01) * step(0.5, fract(ang * 36.0 / TAU));
  v += g1(r - 0.62, 0.012) * 0.9;
  float cells = ang / TAU * 18.0;
  float cid = floor(cells);
  float la = fract(cells) - 0.5;
  float lr = (r - 0.76) / 0.095;
  float h = hash1(cid);
  float stroke = exp(-la * la * 260.0) * step(abs(lr), 0.9) * step(0.35, h);
  stroke += g1(lr - (h - 0.5) * 1.3, 0.105) * step(abs(la), 0.3) * step(h, 0.8);
  v += stroke * step(0.62, r) * step(r, 0.855) * 0.85;
  float tri1 = cos(floor(0.5 + ang / (TAU / 3.0)) * (TAU / 3.0) - ang) * r;
  float a2 = ang + 3.14159;
  float tri2 = cos(floor(0.5 + a2 / (TAU / 3.0)) * (TAU / 3.0) - a2) * r;
  v += (g1(tri1 - 0.29, 0.012) + g1(tri2 - 0.29, 0.012)) * step(r, 0.6) * 0.9;
  v += exp(-r * r * 90.0) * 1.2;
  float glow = exp(-r * r * 2.2) * 0.3;
  return v * reveal + glow * prog;
}
// Pita energi spiral yang mengalir mengelilingi item (jumlah lengan ikut rarity).
float portalFx(vec2 q, float er, float t, float prog, float lv){
  float TAU = 6.28318;
  float r = length(q);
  float ang = atan(q.y, q.x);
  float arms = 2.0 + floor(lv * 2.0);
  float v = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    if (fi >= arms) break;
    float spin = t * (0.55 + 0.12 * fi);
    float ph = ang - spin + log(r + 0.18) * 3.2 + fi * TAU / arms;
    float band = pow(0.5 + 0.5 * cos(ph * 2.0), 5.0);
    float radial = smoothstep(0.32, 0.55, r) * (1.0 - smoothstep(0.85, 1.35, r));
    float dash = 0.6 + 0.4 * sin(r * 34.0 - t * (2.6 + fi));
    v += band * radial * dash;
  }
  v += g1(r - 0.9, 0.005) * 0.35 * (0.6 + 0.4 * sin(ang * 8.0 + t * 1.4));
  return v * smoothstep(0.0, 0.35, prog) * (0.25 + 0.18 * lv);
}

// Cincin rune berputar di luar lingkaran summon (tingkat wah mengikuti rarity).
float runeRing(vec2 q, float t, float lv, float prog){
  float TAU = 6.28318;
  float r = length(q);
  float ang = atan(q.y, q.x);
  float R1 = 1.02 + 0.06 * lv;
  float a1 = ang + t * 0.45;
  float line1 = g1(r - R1, 0.008);
  float teeth = g1(r - (R1 - 0.045), 0.007) * step(0.55, fract(a1 * 48.0 / TAU));
  float cell = floor(a1 * 24.0 / TAU);
  float cl = fract(a1 * 24.0 / TAU) - 0.5;
  float h = hash1(cell * 3.7 + 1.3);
  float glyph = exp(-cl * cl * 220.0) * step(abs(r - (R1 - 0.02)), 0.03) * step(0.4, h);
  float v = line1 + teeth * 0.8 + glyph * 0.9;
  if (lv > 0.55) {
    float R2 = 1.3 + 0.08 * lv;
    float a2 = ang - t * 0.3;
    float cell2 = floor(a2 * 12.0 / TAU);
    float cl2 = fract(a2 * 12.0 / TAU) - 0.5;
    float h2 = hash1(cell2 * 5.1 + 7.7);
    float line2 = g1(r - R2, 0.006) * 0.7;
    float tri = exp(-cl2 * cl2 * 90.0) * step(abs(r - R2), 0.035) * step(0.35, h2);
    v += line2 + tri * 0.8;
  }
  return v * smoothstep(0.0, 0.3, prog) * (0.35 + 0.3 * lv);
}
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
vec3 bgFx(vec2 q, float er, float t, float lv, float prog, float rise){
  vec3 A = uA;
  vec3 B = uB;
  vec3 mid = mix(A, B, 0.5);
  vec3 white = vec3(1.0);
  vec3 bg = vec3(0.0);

  float fog = fbm(q * 1.5 + vec2(t * 0.05, -t * 0.035));
  float low = smoothstep(0.4, -1.1, q.y);
  bg += mid * fog * (0.035 + 0.07 * lv) * (0.5 + 0.9 * low);
  bg += mid * smoothstep(2.4, 0.0, length(q - vec2(0.0, 0.3))) * 0.035;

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

// Goresan kuas ensō: tebal di pangkal, menipis di ujung, kuas kering di kepala goresan.
float ensoFx(vec2 q, float R, float prog, float seed){
  float TAU = 6.28318;
  float pr = clamp(prog, 0.0, 1.0);
  if (pr <= 0.002) return 0.0;
  float r = length(q);
  float a = atan(q.y, q.x);
  float s = fract((1.5708 - a) / TAU + seed);
  float Rw = R + 0.010 * sin(a * 3.0 + seed * 20.0) + 0.006 * sin(a * 7.0 - seed * 9.0);
  float dr = r - Rw;
  float w = 0.006 + 0.028 * pow(1.0 - s, 1.4);
  float inside = step(s, pr);
  float dry = smoothstep(pr - 0.22, pr, s);
  float b1 = vnoise(vec2(dr / w * 5.0 + seed * 10.0, s * 14.0));
  float b2 = vnoise(vec2(dr / w * 11.0, s * 40.0));
  float cover = smoothstep(w, w * 0.4, abs(dr));
  float thr = dry * 0.7 + 0.08;
  float ink = cover * smoothstep(thr, thr + 0.18, b1 * 0.65 + b2 * 0.35);
  float glow = exp(-dr * dr / (w * w * 7.0 + 0.0004)) * 0.3 * (1.0 - dry * 0.7);
  float ha = 1.5708 - (pr - seed) * TAU;
  vec2 dh = q - vec2(cos(ha), sin(ha)) * Rw;
  float spark = exp(-dot(dh, dh) / 0.0018) * step(pr, 0.995);
  return (ink * 1.4 + glow) * inside + spark * 1.1;
}

void main(){
  float unit = 0.5 * min(uRes.x, uRes.y);
  vec2 q = (gl_FragCoord.xy - uC) / unit;
  float r = length(q);
  float ang = atan(q.y, q.x);
  float lv = uR / 5.0;
  float er = uEr;
  float topQ = (uRes.y - uC.y) / unit;
  float sT = min(1.15, topQ * 1.15);
  vec3 white = vec3(1.0);
  vec3 col = vec3(0.0);

  // Latar: ruang gelap bertinta warna rarity. Kecerahan sengaja rendah dan naik pelan seiring
  // rarity, supaya item tetap jadi fokus dan warna rarity tidak luntur jadi putih.
  {
    vec2 qq = q - uMouse * 0.06;
    float lgd0 = step(0.99, lv);
    float rr0 = length(qq);
    float aa0 = atan(qq.y, qq.x);
    float fadeIn = smoothstep(0.0, 0.5, t);

    vec3 cA = mix(vec3(0.5, 0.6, 0.85), uA, 0.8);
    vec3 cB = mix(vec3(0.45, 0.4, 0.75), uB, 0.85);
    vec3 cC = hue(t * 0.02 + 0.35);

    // 1) Nebula mengalir (domain-warped fbm)
    vec2 wq = qq * 1.3 + vec2(t * 0.05, -t * 0.04);
    float w1 = fbm(wq * 0.7 + vec2(t * 0.03, 0.0));
    float w2 = fbm(wq * 1.6 - vec2(t * 0.06, t * 0.02) + w1 * 1.4);
    vec3 pl = mix(mix(cA, cB, w2), cC, 0.04 + 0.2 * lgd0);
    float pband = smoothstep(0.3, 0.75, w1) * smoothstep(0.35, 0.8, w2);
    col += pl * pband * (0.26 + 0.24 * lv) * fadeIn;
    col += mix(cA, cB, w1) * 0.03 * fadeIn;

    // 2) Tirai aurora (uncommon ke atas makin terlihat)
    if (lv > 0.15) {
      for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float xc = 0.7 * sin(qq.y * 1.1 + t * (0.35 + 0.12 * fi) + fi * 1.7) + (fi - 1.5) * 0.85;
        float dx = qq.x - xc;
        float width = 0.22 + 0.08 * fi;
        float curtain = exp(-dx * dx / (width * width));
        float streak = 0.5 + 0.5 * vnoise(vec2(qq.y * (3.5 + fi) + t * 0.4, fi * 7.0 + t * 0.15));
        streak = streak * streak;
        float vertFade = smoothstep(-1.4, -0.4, qq.y) * (1.0 - smoothstep(0.7, 1.5, qq.y));
        vec3 ac = mix((mod(fi, 2.0) < 0.5) ? cA : cB, cC, lgd0 * 0.7);
        col += ac * curtain * streak * vertFade * (0.05 + 0.2 * lv) * fadeIn;
      }
    }

    // 3) Pusaran galaksi tipis di belakang item
    float gsw = 0.5 + 0.5 * sin(aa0 * 2.0 - log(rr0 + 0.1) * 5.0 + t * 0.8);
    float gband = pow(gsw, 2.5) * smoothstep(2.2, 0.15, rr0) * (0.55 + 0.45 * fbm(qq * 2.0 + vec2(t * 0.04, 0.0)));
    col += mix(cA, cB, 0.5 + 0.5 * sin(aa0 + t * 0.2)) * gband * (0.08 + 0.2 * lv) * fadeIn;

    // 4) Sinar cahaya berputar halus
    float ray = pow(0.5 + 0.5 * cos(aa0 * 6.0 + t * 0.45), 6.0);
    col += mix(uA, vec3(1.0), 0.2) * ray * smoothstep(0.15, 0.9, rr0) * (0.03 + 0.1 * lv) * fadeIn;

    // 5) Bintang hanyut: dua lapis paralaks
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float sc = 3.0 + fi * 3.5;
      vec2 sp = (qq + uMouse * 0.03 * (fi + 1.0) + vec2(t * 0.004, t * 0.007 * (fi + 1.0))) * sc;
      vec2 sid = floor(sp);
      vec2 sf = fract(sp) - 0.5;
      float h = hash(sid + fi * 11.3);
      float tw = 0.55 + 0.45 * sin(t * (1.5 + 4.0 * hash(sid + 2.0)) + h * 30.0);
      float star = exp(-dot(sf, sf) * (500.0 + 1600.0 * h)) * step(0.72, h) * tw;
      vec3 scol = mix(vec3(0.85, 0.88, 1.0), cA, 0.3);
      col += scol * star * (0.7 + 0.6 * fi) * (0.55 + 0.3 * lv) * fadeIn;
    }

    // 6) Garis angin cahaya (rare ke atas)
    if (lv > 0.35) {
      vec2 wp = vec2(qq.x * 2.2 - t * 0.9, qq.y * 14.0 + sin(qq.x * 2.0 + t) * 0.6);
      vec2 wid = floor(wp);
      vec2 wf = fract(wp) - 0.5;
      float wh = hash(wid + 31.0);
      float wl = exp(-wf.y * wf.y * 60.0) * smoothstep(0.45, 0.0, abs(wf.x)) * step(0.88, wh);
      col += mix(cA, vec3(1.0), 0.3) * wl * (0.15 + 0.2 * lv) * fadeIn;
    }

    // 7) Debu bercahaya naik pelan
    {
      vec2 dp = qq * 4.0 + vec2(t * 0.07, -t * 0.14);
      vec2 did = floor(dp);
      vec2 df = fract(dp) - 0.5;
      float dh = hash(did + 17.0);
      float fl = 0.5 + 0.5 * sin(t * (1.6 + 3.0 * dh) + dh * 25.0);
      float mote = exp(-dot(df, df) * 300.0) * step(0.55, dh) * fl;
      col += mix(mix(cA, cB, dh), vec3(1.0), 0.3) * mote * (0.55 + 0.45 * lv) * fadeIn;
    }

    // 8) Bintang jatuh sesekali
    {
      float ss = fract(t * 0.11);
      vec2 sd0 = normalize(vec2(0.8, -0.6));
      vec2 shead = vec2(mix(-1.9, 1.5, ss), 1.0 - ss * 1.9);
      vec2 sd = qq - shead;
      float sal = dot(sd, sd0);
      float spp = abs(dot(sd, vec2(-sd0.y, sd0.x)));
      float strail = exp(-spp * spp * 3000.0) * smoothstep(-0.55, 0.0, sal) * step(sal, 0.0) * sin(3.14159 * ss);
      col += mix(vec3(0.8, 0.9, 1.0), uA, 0.4) * strail * 0.9 * fadeIn;
    }

    // Sumur gelap di belakang item: kontras supaya item menonjol
    col *= 0.38 + 0.62 * smoothstep(0.12, 0.95, rr0);
  }

  if (t < uTc) {
    // ============================ CHARGE ============================
    float k = clamp(t / uTc, 0.0, 1.0);
    float e = k * k;
    float tint = smoothstep(0.1, 0.78, k);
    vec3 c1 = mix(vec3(0.62, 0.66, 0.78), uA, tint);
    vec3 c2 = mix(vec3(0.45, 0.48, 0.62), uB, tint);

    col += c2 * smoothstep(2.4, 0.0, r) * 0.1 * e;
    col += mix(c1, white, 0.2) * portalFx(q, er, t, smoothstep(0.0, 0.8, k), lv) * (0.3 + 1.0 * e) * (0.5 + 0.5 * lv);
    col += mix(c2, white, 0.4) * runeRing(q, t, lv, smoothstep(0.15, 0.85, k)) * (0.4 + 0.7 * e) * (0.5 + 0.9 * lv);
    col += bgFx(q, er, t, lv, smoothstep(0.25, 1.0, k) * 0.55, 0.45 * (1.0 - smoothstep(0.3, 1.0, k)));
    col *= 1.0 - gateMask(q, lv, sT) * 0.85 * smoothstep(0.55, 1.0, k);

    float rays = pow(0.5 + 0.5 * cos(ang * 7.0 - t * (0.8 + 3.0 * k)), 5.0);
    col += c2 * rays * smoothstep(0.08, 0.6, r) * (1.0 - smoothstep(0.9, 2.4, r)) * 0.35 * e * (0.5 + lv);

    // Orb inti (menyusut tepat sebelum meledak)
    float pre = smoothstep(0.82, 0.97, k);
    float orbR = (0.05 + 0.12 * e + 0.012 * sin(t * (14.0 + 26.0 * k))) * (1.0 - 0.55 * pre);
    col += c1 * exp(-(r * r) / (orbR * orbR * 2.0)) * (0.7 + 1.8 * e) * (1.0 + 1.6 * pre);
    col += c1 * exp(-r * 2.0) * (0.1 + 0.6 * e);

    // Cakram akresi miring (singularitas)
    {
      float tilt = 0.3;
      vec2 pd = vec2(q.x, q.y / tilt);
      float rd = length(pd);
      float da = atan(pd.y, pd.x);
      float inner = 0.09 + 0.04 * e;
      float band = smoothstep(inner, inner + 0.04, rd) * (1.0 - smoothstep(0.35 + 0.3 * e, 0.75 + 0.5 * e, rd));
      float arms = pow(0.5 + 0.5 * cos(da * 3.0 - t * (3.0 + 9.0 * k) + rd * 14.0), 2.0);
      float dop = 0.55 + 0.45 * cos(da - 0.6);
      col += mix(c1, white, 0.35) * band * arms * dop * (0.2 + 1.3 * e) * smoothstep(0.1, 0.45, k) * (1.0 - smoothstep(0.9, 1.0, k));
    }

    // Pusaran spiral
    float armN = 3.0 + 2.0 * step(0.55, lv);
    float spiral = pow(0.5 + 0.5 * cos(armN * (ang + log(r + 0.06) * 2.6 - t * (1.2 + 3.5 * k))), 7.0);
    col += c1 * spiral * smoothstep(0.04, 0.22, r) * (1.0 - smoothstep(0.7, 1.7, r)) * e * 0.55 * (0.4 + lv);

    // Pilar cahaya vertikal yang menanjak seiring charge
    if (lv > 0.15) {
      float px = q.x * q.x;
      float nz = vnoise(vec2(q.x * 24.0, q.y * 6.0 - t * 5.0));
      float beam = exp(-px / (0.004 + 0.006 * lv)) * (0.35 + 0.65 * k) * (0.75 + 0.5 * nz);
      col += mix(c1, white, 0.55) * beam * e * (0.35 + 0.7 * lv) * (0.8 + 0.25 * sin(t * 21.0));
    }

    // Cincin menyempit
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float ph = fract(t * (0.5 + 0.9 * k) + fi / 3.0);
      float rr = 1.6 * (1.0 - ph);
      col += c2 * exp(-pow((r - rr) / 0.014, 2.0)) * ph * (0.3 + 0.8 * k);
    }

    // Petir (uncommon+)
    if (lv > 0.15) {
      float bolts = 0.0;
      for (int i = 0; i < 6; i++) {
        float fi = float(i);
        float slot = floor(t * 14.0 + fi * 3.7);
        float on = step(0.6 - 0.3 * lv, hash1(slot + fi * 9.1));
        float a0 = hash1(slot * 1.7 + fi * 5.3) * 6.28318;
        vec2 d0 = vec2(cos(a0), sin(a0));
        float al = dot(q, d0);
        float pp = dot(q, vec2(-d0.y, d0.x));
        float jag = (vnoise(vec2(al * 11.0 + slot, fi * 7.0)) - 0.5) * 0.22 * al
                  + (vnoise(vec2(al * 29.0, slot + fi)) - 0.5) * 0.05;
        float bl = 0.35 + 0.8 * hash1(slot + fi * 2.2);
        float body = smoothstep(0.05, 0.12, al) * (1.0 - smoothstep(bl * 0.7, bl, al));
        float dd = pp - jag;
        bolts += (exp(-dd * dd * 9000.0) + 0.25 * exp(-dd * dd * 600.0)) * body * on;
      }
      col += mix(c1, white, 0.6) * bolts * e * (0.4 + 1.6 * lv) * smoothstep(0.25, 0.7, k);
    }

    // Retakan energi (epic+)
    if (lv > 0.55) {
      float crack = pow(max(0.0, cos(ang * 11.0 + sin(r * 9.0 - t * 6.0) * 0.9)), 60.0);
      col += mix(c1, white, 0.5) * crack * smoothstep(0.1, 0.45, r) * (1.0 - smoothstep(0.7, 1.8, r)) * e * lv * 1.5;
    }

    col += white * smoothstep(0.88, 1.0, k) * exp(-r * 2.4) * 3.0;
  } else {
    // ======================== BURST + AMBIENT ========================
    float tb = t - uTc;
    float fade = smoothstep(0.0, 0.35, tb);
    vec3 mid = mix(uA, uB, 0.5);
    float lgd = step(0.99, lv);

    col += mix(uA, white, 0.65) * exp(-tb * (9.0 - 3.0 * lv)) * (0.3 + 0.6 * lv);
    col += mix(uA, white, 0.55) * exp(-r * r / (0.02 + 0.3 * tb)) * exp(-tb * 2.6) * 1.5;
    col += mid * smoothstep(2.6, 0.0, r) * 0.05 * fade * (0.6 + lv);
    col += mix(uA, white, 0.25) * portalFx(q, er, t, 1.0, lv) * (exp(-tb * 1.4) * 1.4 + 0.4 * fade) * (0.5 + 0.5 * lv);
    col += mix(uA, white, 0.45) * runeRing(q, t, lv, 1.0) * fade * (0.55 + 0.5 * lv) * (0.8 + 0.2 * sin(tb * 2.4));

    // Ensō kuas di sekeliling item: identitas "筆" untuk semua rarity (rarity tinggi: dua cincin)
    {
      float ep = smoothstep(0.0, 0.75, tb);
      float es = ensoFx(q, er * 1.06, ep * 0.94, 0.07 + 0.11 * floor(uR));
      col += mix(uA, white, 0.25) * es * (0.6 + 0.1 * lv) * fade;
      if (lv > 0.35) {
        float es2 = ensoFx(q, er * 1.2, smoothstep(0.15, 0.95, tb) * 0.9, 0.55 + 0.07 * floor(uR));
        col += mix(uB, white, 0.15) * es2 * (0.3 + 0.1 * lv) * fade;
      }
    }

    // Bintang latar berkelip (rare+)
    if (lv > 0.35) {
      vec2 sp = q * 2.6 + vec2(0.0, tb * 0.015);
      vec2 sid = floor(sp);
      vec2 sf = fract(sp) - 0.5;
      float sh = hash(sid + 3.1);
      float tw = 0.55 + 0.45 * sin(t * (2.0 + 6.0 * hash(sid + 9.7)) + sh * 40.0);
      float star = exp(-dot(sf, sf) * (900.0 + 3000.0 * sh)) * step(0.72, sh) * tw;
      vec3 sc = mix(vec3(1.0), hue(sh * 4.0 + 0.2), lgd * 0.8);
      col += sc * star * fade * (0.4 + 0.6 * lv);
    }
    col += bgFx(q, er, t, lv, fade * (0.9 + 0.8 * exp(-tb * 1.5)), 0.0);
    col *= 1.0 - gateMask(q, lv, sT) * 0.9 * fade;

    // Garis kecepatan warp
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

    // Kilau lensa horizontal
    {
      float sk = exp(-q.y * q.y / (0.0005 + 0.0006 * lv)) * exp(-abs(q.x) * (1.4 - 0.6 * lv));
      col += mix(uA, white, 0.6) * sk * exp(-tb * 1.8) * smoothstep(0.0, 0.04, tb) * (0.5 + 1.4 * lv);
    }

    // Gelombang kejut (dengan fringe warna) + cincin debu tebal
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      if (fi > lv * 3.0 + 0.01) break;
      float d = tb - fi * 0.17;
      if (d < 0.0) continue;
      float rad = 0.1 + d * (1.9 + 0.2 * lv);
      float w = 0.03 + 0.02 * d;
      vec3 ca = vec3(g1(r - rad - w * 0.35, w), g1(r - rad, w), g1(r - rad + w * 0.35, w));
      col += mix(uA, white, 0.4) * ca * exp(-d * 1.5) * (1.0 - 0.12 * fi) * 1.1;
    }
    col += uA * g1(r - (0.1 + tb * 1.6), 0.18 + 0.1 * tb) * exp(-tb * 2.0) * 0.25;

    // Halo kristal berputar mengelilingi item (rare+, jumlah mengikuti rarity)
    if (lv > 0.35) {
      float nsh = 6.0 + floor(lv * 6.0);
      float Rsh = er * 1.9 + 0.28;
      for (int i = 0; i < 12; i++) {
        float fi = float(i);
        if (fi >= nsh) break;
        float a = t * 0.35 + fi * 6.28318 / nsh;
        vec2 cp = vec2(cos(a), sin(a) * 0.35) * Rsh;
        vec2 d = q - cp;
        float ds = abs(d.x) * 0.45 + abs(d.y) * 1.8;
        float shard = exp(-ds * ds * 900.0);
        vec3 cc2 = mix(uA, hue(fi / nsh + t * 0.05), lgd * 0.7);
        col += cc2 * shard * (0.8 + 0.4 * sin(t * 2.0 + fi)) * fade * smoothstep(0.35, 0.9, tb + 0.2);
      }
    }

    // Sinar silang berputar (mythic+)
    if (lv > 0.75) {
      for (int i = 0; i < 2; i++) {
        float fi = float(i);
        float a = t * 0.25 + fi * 1.5708;
        vec2 d0 = vec2(cos(a), sin(a));
        float al = dot(q, d0);
        float pp = dot(q, vec2(-d0.y, d0.x));
        float beam = exp(-pp * pp / (0.0004 + 0.0012 * tb)) * exp(-abs(al) * 1.6) * exp(-tb * 1.2);
        col += mix(uA, white, 0.5) * beam * 0.7 * fade;
      }
    }

    // Sinar angular (legendary: pelangi)
    if (lv > 0.15) {
      float gr = pow(0.5 + 0.5 * cos(ang * 5.0 - tb * 0.4), 3.0) * 0.6
               + pow(0.5 + 0.5 * cos(ang * 11.0 + tb * 0.3 + 1.0), 6.0) * 0.4;
      vec3 rc = mix(mix(uA, uB, 0.5 + 0.5 * sin(ang * 2.0 + tb * 0.3)),
                    hue(ang / 6.28318 * 2.0 + tb * 0.1), lgd * 0.55);
      col += rc * gr * smoothstep(0.1, 0.5, r) * (1.0 - smoothstep(1.0, 2.8, r)) * fade * (0.06 + 0.24 * lv);
    }

    // Aurora (epic+)
    if (lv > 0.5) {
      vec3 ac = vec3(0.0);
      for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float yc = topQ * 0.6 + 0.16 * fi + 0.14 * sin(q.x * 2.2 + tb * 0.35 + fi * 2.1);
        float dy = q.y - yc;
        float band = exp(-dy * dy / (0.02 + 0.012 * fi));
        float stripe = 0.55 + 0.45 * vnoise(vec2(q.x * 22.0 + fi * 7.0, tb * 0.6));
        float drift = 0.5 + 0.5 * vnoise(vec2(q.x * 1.6 + tb * 0.12 + fi * 3.0, fi));
        vec3 cc = mix(mix(uA, uB, fi * 0.5), hue(q.x * 0.35 + fi * 0.3 + tb * 0.05), lgd * 0.8);
        ac += cc * band * stripe * drift;
      }
      col += ac * fade * 0.32 * (lv - 0.3);
    }

    // Pilar volumetrik + kilau tanah (rare+)
    if (lv > 0.35) {
      float px = q.x * q.x;
      float nz = fbm(vec2(q.x * 6.0, q.y * 1.2 - tb * (1.2 + lv)));
      float core = exp(-px / (0.0035 + 0.004 * lv)) * (0.75 + 0.5 * nz);
      float halo = exp(-px / (0.05 + 0.06 * lv)) * (0.8 + 0.4 * nz);
      float flick = 0.86 + 0.14 * sin(tb * 17.0 + q.y * 6.0);
      float grow = smoothstep(0.0, 0.25, tb);
      col += mix(uA, white, 0.65) * (core * 0.9 + halo * 0.3) * flick * grow
           * (0.12 + 0.24 * lv) * (0.4 + 0.6 * exp(-tb * 0.9))
           * (1.0 - smoothstep(1.6, 3.0, abs(q.y)));
      float yq = (q.y + er * 0.85) * 5.0;
      col += mix(uA, white, 0.4) * exp(-(q.x * q.x * 1.6 + yq * yq)) * fade * (0.3 + 0.6 * lv);
    }

    // Orbital: cincin miring yang berputar dengan komet (rare+)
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
        float R = er * (1.5 + 0.16 * fi);
        float ee = length(vec2(p.x, p.y / sq));
        vec3 oc = mix(uA, hue(ang / 6.28318 + tb * 0.1 + fi * 0.3), lgd * 0.7);
        float line = exp(-pow((ee - R) / 0.009, 2.0)) * 0.55;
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
        col += (oc * line + mix(oc, white, 0.6) * nodes * 2.2) * fade * smoothstep(0.3, 0.8, tb);
      }
    }

    // Cincin di sekeliling item (rare+)
    if (lv > 0.35) {
      float pulse = 0.5 + 0.5 * sin(tb * 2.5);
      float ringA = exp(-pow((r - er * 1.12) / 0.008, 2.0));
      float ringB = exp(-pow((r - er * 1.3) / 0.006, 2.0)) * step(0.5, fract(ang * 20.0 / 6.28318 - tb * 0.25));
      vec3 rc2 = mix(uA, hue(ang / 6.28318 + tb * 0.12), lgd * 0.65);
      col += rc2 * (ringA * (0.7 + 0.4 * pulse) + ringB * 0.8) * fade;
    }

    // Korona berduri (epic+)
    if (lv > 0.55) {
      float sp = pow(0.5 + 0.5 * cos(ang * 18.0 + tb * 0.6), 10.0)
               * exp(-pow((r - er * 1.22) / (0.12 * er + 0.02), 2.0));
      col += mix(uA, white, 0.5) * sp * 0.9 * fade;
    }

    // Tebasan katana (mythic+)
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

    // Cincin pecahan prismatik yang berputar keluar (epic+)
    if (lv > 0.55) {
      float rad = 0.25 + tb * 2.2;
      float angs = ang / 6.28318 * 36.0 + tb * 0.6;
      float cid = floor(angs);
      float hh = hash1(cid * 2.3 + 5.1);
      float cl = fract(angs) - 0.5;
      float shard = exp(-cl * cl * 160.0) * exp(-pow((r - rad * (0.85 + 0.3 * hh)) / (0.05 + 0.04 * tb), 2.0)) * step(0.45, hh);
      vec3 sc2 = mix(uA, hue(cid * 0.13 + tb * 0.1), lgd * 0.8);
      col += sc2 * shard * exp(-tb * 1.6) * 1.6 * fade;
    }

    // Bintang jatuh (rare, epic)
    if (lv > 0.35 && lv < 0.8) {
      vec2 mdir = normalize(vec2(0.55, -0.85));
      for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float cyc = tb * 0.7 + fi * 0.37;
        float cid2 = floor(cyc);
        float ph = fract(cyc);
        float hh = hash1(cid2 * 3.1 + fi * 7.7);
        vec2 head = vec2(-1.5 + hh * 2.6, 1.3 + hash1(cid2 + fi) * 0.5) + mdir * ph * 3.4;
        vec2 dd = q - head;
        float al = dot(dd, mdir);
        float pp = abs(dot(dd, vec2(-mdir.y, mdir.x)));
        float trail = exp(-pp * pp * 9000.0) * smoothstep(-0.9, 0.0, al) * step(al, 0.0);
        float hd2 = exp(-dot(dd, dd) * 3000.0);
        col += mix(uA, white, 0.7) * (trail * 0.7 + hd2 * 1.4) * sin(3.14159 * ph) * fade * smoothstep(0.3, 0.8, tb);
      }
    }

    // Daun tertiup angin (uncommon)
    if (lv > 0.15 && lv <= 0.35) {
      vec2 gd = vec2(q.x * 2.6 + tb * 1.5, q.y * 5.0 + sin(q.x * 3.0 + tb) * 0.4);
      vec2 id = floor(gd);
      vec2 f = fract(gd) - 0.5;
      float h = hash(id + 21.0);
      vec2 dl = f - (vec2(hash(id + 6.0), hash(id + 11.0)) - 0.5) * 0.4;
      col += mix(uA, white, 0.35) * exp(-(dl.x * dl.x * 10.0 + dl.y * dl.y * 320.0)) * step(0.78, h) * fade * 0.9;
    }

    // Legendary: nebula kosmik, bintang prisma, halo raksasa
    if (lv > 0.99) {
      float nb = fbm(q * 1.3 + vec2(tb * 0.04, 0.0));
      col += hue(nb * 1.6 + tb * 0.03) * fbm(q * 2.2 - tb * 0.05) * 0.1 * fade * smoothstep(2.4, 0.3, r);
      col += hue(ang / 6.28318 * 3.0 + tb * 0.2) * pow(0.5 + 0.5 * cos(ang * 24.0 + tb * 0.5), 24.0)
           * exp(-r * 1.5) * 0.3 * fade;
      col += hue(ang / 6.28318 + tb * 0.2) * g1(r - (1.15 + 0.03 * sin(tb * 2.0)), 0.01) * 0.6 * fade;
      // Gelombang prisma melingkar
      for (int i = 0; i < 2; i++) {
        float fi = float(i);
        float d = tb - fi * 0.35;
        if (d > 0.0) {
          float rad = 0.35 + d * 1.15;
          float ringw = 0.035 + 0.02 * d;
          vec3 pc = hue(ang / 6.28318 * 2.0 + tb * 0.25 + fi * 0.3);
          col += pc * exp(-pow((r - rad) / ringw, 2.0)) * exp(-d * 1.1) * 1.4;
        }
      }
    }
  }

  // Riak interaktif dari klik/ketuk pengguna (dan sentuhan pertama sebelum charge selesai)
  if (uPulse < 1.2) {
    vec2 pq = q - uPulsePos;
    float pr = length(pq);
    float rad = uPulse * 2.4;
    float ring = exp(-pow((pr - rad) / (0.06 + 0.1 * uPulse), 2.0)) * exp(-uPulse * 1.8);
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
      float gate = step(aS.z, 0.4 + 0.6 * lv);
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
        col *= (1.0 - ln) * (1.0 - ln) * flick * (1.5 + 1.1 * lv);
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
  float rayAmt = burst ? (0.3 + 0.25 * lv) * (0.25 + 0.75 * exp(-tb * 1.4)) : 0.2 * k * k + 0.3 * pre;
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

  float stAmt = burst ? (0.3 + 0.6 * lv) * exp(-tb * 1.2) + 0.05 * lv : 0.3 * pre;
  vec3 stCol = mix(uA, vec3(0.6, 0.8, 1.0), 0.5);

  vec3 col = s
           + bl * (0.55 + 0.5 * imp + 0.25 * lv)
           + st * stCol * 2.0 * stAmt
           + rays
           + gh;

  // Semburan cahaya vertikal saat burst
  if (burst) {
    float vf = exp(-(d.x * asp) * (d.x * asp) / 0.0006) * exp(-abs(d.y) * 4.5) * exp(-tb * 2.2);
    col += mix(uA, vec3(1.0), 0.6) * vf * 0.5 * (0.4 + 0.8 * lv);
  }

  vec3 tone = aces(col * (0.8 - 0.14 * lv));
  float lum = dot(tone, vec3(0.299, 0.587, 0.114));
  tone = mix(vec3(lum), tone, 1.28);
  tone += uB * 0.014 * (1.0 - lum);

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