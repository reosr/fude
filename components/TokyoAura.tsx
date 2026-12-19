"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

/**
 * Aura "Tokyo malam" untuk sisi CYBER.
 *
 * Semua digambar di satu shader (satu konteks WebGL2 bersama + bloom neon):
 *  - gerbang torii neon di belakang avatar (outline tabung neon yang berkedip) + matahari terbit bergaris (hinomaru synthwave)
 *  - skyline kota malam: siluet gedung, jendela menyala, papan vertikal, lampu antena berkedip
 *  - hujan miring neon, hujan huruf bergaya kanji/kana, kelopak sakura neon yang tertiup angin
 *  - cincin HUD bersegmen, gerigi, pola gelombang seigaiha yang mengalir, sapuan scan, glitch RGB
 * Makin tinggi grade (rank), makin banyak lapisan yang menyala.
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
  /** Dock kecil: lapisan berat (huruf, seigaiha) dimatikan. */
  compact?: boolean;
};

const SPAN = AURA_SPAN;
const LIFT = AURA_LIFT;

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
uniform float t, power, grade, lite;

const float PI = 3.14159265;
const float TAU = 6.2831853;

float hash(vec2 p){ return fract(sin(dot(mod(p, 97.0), vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float seg(vec2 p, vec2 a, vec2 b, float w){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return smoothstep(w, w * 0.45, length(pa - ba * h));
}
// Tabung neon: inti tajam + pendar lembut.
float tube(float d, float w){ return exp(-d * d / (w * w)) + 0.2 * exp(-abs(d) / (w * 7.0)); }
float wrapA(float x){ return mod(x + PI, TAU) - PI; }

// ---------- Torii neon ----------
vec3 torii(vec2 q, float g, inout float dk){
  float on = smoothstep(0.1, 0.2, g);
  if (on < 0.001) return vec3(0.0);
  vec2 p = q;
  float ax = abs(p.x);
  float slant = (1.5 - p.y) * 0.012;
  float dP = sdBox(vec2(ax - 1.22 - slant, p.y - 0.02), vec2(0.07, 1.5));
  float dK = sdBox(vec2(p.x, p.y - 1.62 - 0.15 * pow(min(ax / 1.9, 1.0), 3.0)), vec2(1.9, 0.075));
  float dS = sdBox(vec2(p.x, p.y - 1.47), vec2(1.55, 0.035));
  float dN = sdBox(vec2(p.x, p.y - 1.12), vec2(1.34, 0.05));
  float dG = sdBox(vec2(p.x, p.y - 1.3), vec2(0.045, 0.1));
  float d = min(min(dP, dK), min(dS, min(dN, dG)));
  // tabung rusak: sebentar-sebentar satu sisi mati
  float gt = floor(t * 9.0);
  float drop = step(0.92, hash(vec2(gt, 3.7)));
  float side = step(0.0, p.x) * 2.0 - 1.0;
  float dim = 1.0 - drop * 0.85 * step(0.0, side * (hash(vec2(gt, 1.1)) - 0.5));
  float fl = (0.9 + 0.1 * sin(t * 31.0)) * dim;
  vec3 col = mix(vec3(1.0, 0.16, 0.3), c2, 0.35);
  float fadeY = smoothstep(-1.65, -0.95, p.y);
  float line = tube(d, 0.014) * 1.15 + tube(d, 0.005) * 0.6;
  vec3 L = (col * line + vec3(1.0) * tube(d, 0.004) * 0.35) * fl * fadeY;
  L += col * (1.0 - smoothstep(-0.07, 0.0, d)) * 0.05;
  dk = max(dk, (1.0 - smoothstep(-0.03, -0.008, d)) * 0.6 * on * fadeY);
  return L * on;
}

// ---------- Matahari terbit bergaris (hinomaru synthwave) ----------
vec3 sunDisc(vec2 q, float g){
  float on = smoothstep(0.1, 0.28, g);
  if (on < 0.001) return vec3(0.0);
  vec2 c = vec2(0.0, 0.5);
  float R = 1.25;
  vec2 d = q - c;
  float rr = length(d);
  float ly = d.y / R;
  float body = 1.0 - smoothstep(R - 0.012, R + 0.012, rr);
  float band = fract(-ly * 6.5 + t * 0.05);
  float cut = clamp((0.12 - ly) * 0.75, 0.0, 0.7);
  float vis = ly > 0.12 ? 1.0 : smoothstep(cut - 0.02, cut + 0.02, band);
  vec3 col = mix(c2, mix(c3, vec3(1.0), 0.4), smoothstep(-0.7, 0.9, ly));
  float glow = exp(-max(rr - R, 0.0) * 3.2) * 0.35;
  float edge = exp(-pow((rr - R) / 0.012, 2.0)) * 0.9;
  float scan = 0.9 + 0.1 * sin(q.y * 90.0 - t * 6.0);
  return col * (body * vis * 0.5 * scan + glow * 0.5 + edge * vis * 0.5) * on;
}

// ---------- Skyline kota malam ----------
vec3 skyline(vec2 q, float g, out float dk){
  dk = 0.0;
  vec3 L = vec3(0.0);
  if (q.y > -0.55 || g < 0.02) return L;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float W = 0.2 - 0.05 * fi;
    float x = (q.x + 2.9 + fi * 0.31) / W;
    float id = floor(x);
    float fx = fract(x);
    float h1 = hash(vec2(id, 5.0 + fi * 7.0));
    float h2 = hash(vec2(id + 2.0, 9.0 + fi * 3.0));
    float top = -1.8 + (0.3 + 0.65 * h1 + 0.35 * step(0.84, h2)) * (1.0 - 0.15 * fi) + 0.17 * fi;
    float inside = step(q.y, top) * step(-2.0, q.y);
    float wd = 1.0 - fi * 0.45;
    dk = max(dk, inside * (0.96 - 0.3 * fi));
    vec3 tc = mix(c1, c2, step(0.5, h2));
    float edgeX = exp(-pow(min(fx, 1.0 - fx) * W / 0.006, 2.0)) * inside;
    float edgeT = exp(-pow((q.y - top) / 0.008, 2.0));
    L += tc * (edgeX * 0.3 + edgeT) * wd;
    // jendela
    float wy = (top - q.y) / 0.075;
    vec2 cell = vec2(floor(fx * 4.0), floor(wy));
    vec2 cf = vec2(fract(fx * 4.0), fract(wy));
    float hw = hash(cell + vec2(id * 1.7, fi * 5.0));
    float lit = step(0.58, hw) * (0.65 + 0.35 * sin(t * (0.6 + hw * 2.0) + hw * 30.0));
    float box = step(0.22, cf.x) * step(cf.x, 0.78) * step(0.3, cf.y) * step(cf.y, 0.7);
    vec3 wc = mix(vec3(1.0, 0.72, 0.32), tc, step(0.6, hash(cell + 9.3 + id)));
    L += wc * lit * box * inside * step(0.5, wy) * 0.55 * wd;
    // papan neon vertikal
    float sg = step(0.86, h1);
    float sx = step(0.36, fx) * step(fx, 0.64);
    float sy = step(top - 0.34, q.y) * step(q.y, top - 0.04);
    float blocks = step(0.3, fract((top - q.y) * 14.0));
    float flick = 0.75 + 0.25 * sin(t * 3.0 + id) * step(0.35, hash(vec2(floor(t * 4.0), id)));
    L += mix(c2, c1, step(0.5, h2)) * sg * sx * sy * blocks * 1.1 * flick;
    // lampu antena merah
    float blink = step(0.5, fract(t * 0.7 + h1 * 5.0));
    vec2 ap = vec2((id + 0.5) * W - 2.9 - fi * 0.31, top + 0.06);
    vec2 da = q - ap;
    L += vec3(1.0, 0.2, 0.25) * step(0.84, h2) * blink * exp(-dot(da, da) / 0.0009) * 1.4;
  }
  return L;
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
    float on = step(0.5 - 0.15 * g, hash(vec2(id, floor(y))));
    float inten = (1.0 - smoothstep(0.0, len, fy)) * smoothstep(0.0, 0.015, fy);
    float wdt = 1.0 - smoothstep(0.0, 0.09, abs(fx));
    vec3 cc = mix(mix(c1, c2, step(0.7, h)), vec3(1.0), 0.25);
    acc += cc * inten * wdt * on * (0.55 - 0.2 * fi);
  }
  return acc * zone * 0.85;
}

// ---------- Hujan huruf (bergaya kanji/kana) ----------
float glyph(vec2 p, float h1, float h2, float h3){
  float w = 0.17, d = 0.0;
  d += seg(p, vec2(-0.62, 0.55), vec2(0.62, 0.55), w) * step(0.25, h1);
  d += seg(p, vec2(0.0, 0.95), vec2(0.0, -0.9), w) * step(0.35, h2);
  d += seg(p, vec2(-0.55, -0.08), vec2(0.55, -0.08), w) * step(0.4, h3);
  d += seg(p, vec2(-0.6, -0.85), vec2(-0.05, -0.05), w) * step(0.5, h1 * 0.5 + h2 * 0.5);
  d += seg(p, vec2(0.05, -0.05), vec2(0.6, -0.85), w) * step(0.5, h2 * 0.5 + h3 * 0.5);
  d += seg(p, vec2(-0.55, 0.55), vec2(-0.55, -0.6), w) * step(0.62, h3);
  d += seg(p, vec2(0.55, 0.55), vec2(0.55, -0.6), w) * step(0.66, h1);
  return clamp(d, 0.0, 1.0);
}
vec3 glyphRain(vec2 q, float g){
  float r = length(q);
  float zone = smoothstep(0.45, 1.15, abs(q.x)) * smoothstep(1.08, 1.3, r) * (1.0 - smoothstep(2.0, 2.4, r));
  if (zone < 0.002) return vec3(0.0);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float W = 0.17 + 0.05 * fi;
    float H = W * 1.25;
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
    float h1 = hash(vec2(id * 1.3 + fi, ci));
    float h2 = hash(vec2(id + 3.7, ci * 1.7));
    float h3 = hash(vec2(ci * 2.3, id + 9.1));
    vec2 gp = vec2((fx - 0.5) * 2.3, (fy - 0.5) * 2.3);
    float gl = glyph(gp, h1, h2, h3);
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
  float on0 = smoothstep(0.1, 0.3, g);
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
    float sq = 0.55 + 0.45 * cos(t * 2.0 + h * 9.0);
    float e = length(vec2(rd.x / 0.16, rd.y / (0.075 * sq + 0.02)));
    float m = (1.0 - smoothstep(0.7, 1.0, e)) * step(0.72 - 0.16 * g, h);
    s += m * (0.6 + 0.4 * sin(t * 3.0 + h * 20.0));
  }
  return mix(c2, vec3(1.0), 0.4) * s * zone * 0.9 * on0;
}

// ---------- Seigaiha: pola gelombang Jepang ----------
float seigaiha(vec2 p){
  float best = 1.0e4;
  float lines = 0.0;
  float rowBase = floor(p.y * 2.0);
  for (int i = -2; i <= 2; i++) {
    float j = rowBase + float(i);
    float odd = mod(j, 2.0);
    float n = floor(p.x - 0.5 * odd + 0.5);
    vec2 c = vec2(n + 0.5 * odd, j * 0.5);
    float d = length(p - c);
    if (d < 1.0 && j < best) {
      best = j;
      lines = 0.0;
      for (int k = 0; k < 4; k++) {
        float ring = 0.28 + 0.235 * float(k);
        lines = max(lines, exp(-pow((d - ring) / 0.035, 2.0)));
      }
    }
  }
  return lines;
}

// Cincin HUD: segmen berputar, gerigi, dan cincin putus-putus luar.
vec3 hud(float r, float ang, float g){
  vec3 col = vec3(0.0);
  float segA = pow(0.5 + 0.5 * cos(ang * 12.0 - t * 0.95), 9.0);
  float ringA = exp(-pow((r - 1.12 - 0.006 * sin(ang * 5.0 - t * 1.4)) / 0.012, 2.0));
  col += mix(c1, vec3(1.0), 0.3) * ringA * (0.2 + 0.9 * segA);
  float tk = pow(0.5 + 0.5 * cos(ang * 80.0 + t * 0.3), 6.0);
  col += mix(c1, vec3(1.0), 0.4) * exp(-pow((r - 1.065) / 0.016, 2.0)) * tk * 0.55;
  float segB = pow(0.5 + 0.5 * cos(ang * 18.0 + t * 0.7), 10.0);
  float ringB = exp(-pow((r - 1.34) / 0.011, 2.0));
  col += mix(c2, vec3(1.0), 0.25) * ringB * (0.12 + 0.95 * segB) * smoothstep(0.25, 0.45, g);
  return col;
}

void main(){
  vec2 q = v * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(q);
  float ang = atan(q.y, q.x);
  float g = grade;
  float mq = length(vec2(q.x * 0.95, q.y * (q.y > 0.0 ? 0.9 : 1.05)));
  float mask = (1.0 - smoothstep(2.35, 2.9, mq)) * (1.0 - smoothstep(0.86, 1.0, max(abs(v.x), abs(v.y))));
  float breath = 0.94 + 0.06 * sin(t * 2.1) + 0.03 * sin(t * 5.3 + 1.7);

  vec3 h = vec3(0.0);
  float dk = 0.0;

  // Rim neon dengan pemisahan RGB saat glitch
  float gt = floor(t * 7.0);
  float burst = step(0.62, hash(vec2(gt, 9.1)));
  float gs = (hash(vec2(gt, 7.3)) - 0.5) * 0.12 * burst;
  float d0 = max(r - 0.97, 0.0);
  float dR = max(length(q + vec2(gs, 0.0)) - 0.97, 0.0);
  float dB = max(length(q - vec2(gs, 0.0)) - 0.97, 0.0);
  float flickR = 0.93 + 0.07 * sin(t * 23.0) * sin(t * 5.3 + 1.0);
  h += mix(c1, c2, 0.25) * vec3(exp(-dR * 18.0), exp(-d0 * 18.0), exp(-dB * 18.0)) * 0.95 * flickR;
  h += c1 * exp(-d0 * 5.0) * 0.28;

  h += sunDisc(q, g);
  h += torii(q, g, dk);
  h += hud(r, ang, g);

  // Sapuan scan horizontal
  float sy = mix(-2.0, 2.4, fract(t * 0.12));
  h += mix(c1, c2, 0.4) * exp(-pow((q.y - sy) / 0.045, 2.0)) * smoothstep(1.02, 1.1, r) * (1.0 - smoothstep(1.7, 2.2, r)) * 0.4;

  // Seigaiha: cincin pola gelombang di sekeliling avatar
  if (lite < 0.5) {
    float sz = smoothstep(1.03, 1.1, r) * (1.0 - smoothstep(1.3, 1.62, r)) * smoothstep(0.25, 0.42, g);
    if (sz > 0.002) {
      float sw = seigaiha(q * 5.0 + vec2(t * 0.25, 0.0));
      h += mix(c1, vec3(1.0), 0.2) * sw * sz * 0.65;
    }
    h += glyphRain(q, g) * 0.9;
  }
  h += rain(q, g);
  h += petals(q, g);

  // Glitch: garis horizontal terang sesaat
  float gy = mix(-1.15, 1.15, hash(vec2(gt, 3.7)));
  float gw = 0.03 + 0.07 * hash(vec2(gt, 6.3));
  float gx = mix(-0.9, 0.9, hash(vec2(gt, 1.9)));
  float bar = (1.0 - smoothstep(0.0, gw, abs(q.y - gy))) * (1.0 - smoothstep(0.03, 0.18, abs(q.x - gx)));
  h += mix(c1, c2, step(0.5, hash(vec2(gt, 5.5)))) * bar * burst * 0.55;

  float skd;
  vec3 skL = skyline(q, g, skd);
  dk = max(dk, skd);
  dk *= mask * min(1.0, power);

  h *= mask * power * breath;
  vec3 tm = 1.0 - exp(-h * 1.15);
  float a = max(tm.r, max(tm.g, tm.b));
  float od = dk * 0.93;
  vec3 rgb = tm * (1.0 - od) + vec3(0.010, 0.014, 0.040) * od;
  float alpha = a * (1.0 - od) + od;
  vec3 tl = 1.0 - exp(-skL * mask * power * 1.2);
  rgb += tl;
  alpha = clamp(max(alpha, max(tl.r, max(tl.g, tl.b))), 0.0, 1.0);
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

function init() {
  if (gl || failed) return gl;
  const ctx = document.createElement("canvas").getContext("webgl2", { alpha: true, premultipliedAlpha: true, depth: false, stencil: false, antialias: false });
  if (!ctx) { failed = true; return null; }
  const scene = makeProg(ctx, VS, FS, ["c1", "c2", "c3", "t", "power", "grade", "lite"]);
  const bright = makeProg(ctx, VS, BRIGHT_FS, ["tex", "px", "thr", "knee"]);
  const blur = makeProg(ctx, VS, BLUR_FS, ["tex", "dir"]);
  const comp = makeProg(ctx, VS, COMP_FS, ["scene", "b1", "b2", "k1", "k2", "ca"]);
  if (!scene || !bright || !blur || !comp) { failed = true; return null; }
  progs = { scene, bright, blur, comp };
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

type Frame = { rgb: number[][]; t: number; power: number; grade: number; lite: boolean };

function renderGL(size: number, f: Frame): HTMLCanvasElement | null {
  const g = init();
  if (!g || g.isContextLost() || !progs) return null;
  const out = g.canvas as HTMLCanvasElement;
  if (out.width < size || out.height < size) out.width = out.height = Math.max(out.width, out.height, size);
  const rig = getRig(g, size);
  if (!rig) return null;
  const { scene, bright, blur, comp } = progs;
  const { A, B, C, D, E } = rig;

  pass(g, scene, A, [0, 0, size, size], [], (u) => {
    (["c1", "c2", "c3"] as const).forEach((n, i) => g.uniform3f(u[n], f.rgb[i][0], f.rgb[i][1], f.rgb[i][2]));
    g.uniform1f(u.t, f.t % 640);
    g.uniform1f(u.power, f.power);
    g.uniform1f(u.grade, f.grade);
    g.uniform1f(u.lite, f.lite ? 1 : 0);
  });
  pass(g, bright, B, [0, 0, B.w, B.h], [A.tex], (u) => {
    g.uniform1i(u.tex, 0);
    g.uniform2f(u.px, 1 / size, 1 / size);
    g.uniform1f(u.thr, 0.42);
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
    g.uniform1f(u.k1, 0.8);
    g.uniform1f(u.k2, 0.95);
    g.uniform1f(u.ca, 0.005);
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
    let clock = 0;
    let prev: number | null = null;
    let visible = true;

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

      const size = Math.max(1, Math.round(canvas.clientWidth * getRenderScale()));
      if (canvas.width !== size) canvas.width = canvas.height = size;
      ctx.clearRect(0, 0, size, size);
      const shift = g0.prism ? (clock * 40) % 360 : 0;
      const rgb = g0.prism ? cur.rgb.map((c) => hueShift(c, shift)) : cur.rgb;
      const out = renderGL(size, { rgb, t: clock, power: cur.power, grade: cur.grade, lite: g0.compact });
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
    };
  }, []);

  const offset = `${-(SPAN - 1) * 50}%`;
  const box = { position: "absolute", left: offset, top: `${-(SPAN - 1) * 50 - LIFT * 100}%`, width: `${SPAN * 100}%`, height: `${SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" } as const;
  return <canvas ref={ref} aria-hidden style={box} />;
}
