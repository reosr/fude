"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";

/**
 * TENPUU 天風 (v4, konsep baru). Bukan lagi cincin noise layar penuh: sekarang geometri 3D sungguhan
 * (instanced, tanpa buffer atribut) yang digambar dengan perspektif kamera miring.
 *
 *  1) BILAH ANGIN  : pita udara berujung runcing yang mengorbit avatar di tiga bidang miring (seperti
 *                    giroskop), ekornya melambai, sisi tajamnya berkilau. Bagian belakang disembunyikan
 *                    di dalam lingkaran foto, bagian depan melintas di depan foto.
 *  2) ANGIN NAIK   : ratusan serpihan bulan sabit mini + kilau yang tumbuh dari pinggir avatar dan
 *                    berputar naik melebar seperti corong, berguling 3D, lalu hilang di atas ("angin ke langit").
 *  3) AKSARA       : kanji 風 嵐 疾 天 颯 翔 空 刃 mengorbit sebagai papan 3D yang selalu menghadap kamera,
 *                    bersinar halus, berkilat saat benturan.
 *  4) SABETAN      : bulan sabit angin menyapu foto dengan tepi prisma (3 warna bergeser), ujung berkilat,
 *                    dan garis angin sejajar.
 *  5) TEPI + KEJUT : pendar tepi avatar, tiga sorot berputar, dua gelombang kejut bergaris putus
 *                    berpinggiran prisma, dan mahkota sinar saat benturan.
 *
 * Koreografi per siklus (GUST_CYCLE detik): CHARGE (semua menarik napas, mengecil) -> SLASH (tier 13: dua
 * sabetan) -> IMPACT (mengembang, kilat, gelombang kejut) -> hembusan (semua berputar kencang).
 *
 * Tiap lapisan digambar terpisah dengan blending premultiplied, cahaya dikompres lembut (1 - exp) per
 * fragmen, jadi tidak menumpuk jadi putih polos. Bagian bawah kanvas diredupkan supaya teks di bawah
 * avatar tetap terbaca.
 *
 * Kanvas menutupi 260% bingkai. Mati untuk pengguna "kurangi gerakan" dan saat induk berkelas "rf-still".
 * Props sama persis dengan versi sebelumnya, jadi cukup timpa file ini.
 */

/** Tombol tuning tanpa menyentuh shader (1 = bawaan). */
const TUNE = { blade: 1.0, shard: 1.0, glyph: 1.0, slash: 1.0, rim: 1.0 };

const SPAN = 2.6;
const GUST_CYCLE = 4.2;
const BLADE_SEG = 40;
const SLASH_SEG = 56;
const SLASH_INST = 8; // 3 sabit prisma + 5 garis angin
const GLYPHS = ["風", "嵐", "疾", "天", "颯", "翔", "空", "刃"];

const HEAD = "#version 300 es\nprecision highp float;\n";

const COMMON = `
uniform vec3 uC1, uC2, uC3;
uniform float uTime, uFlow, uPx, uGain;
// (hembusan 0..1, charge 0..1, kilat benturan 0..1, tier padat 0/1)
uniform vec4 uMisc;
// Sabetan: (progres 0..1 atau -1 bila mati, sudut, lengkung, intensitas)
uniform vec4 uSlash;
// Gelombang kejut: (radius, alpha, tebal, cadangan)
uniform vec4 uPulse[2];

const float SPAN = ${SPAN.toFixed(1)};
const float FOC = 7.0;
const float CP = 0.9553;
const float SPT = 0.2955;
const float TAU = 6.2831853;

float h11(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
vec3 h13(float n) { return vec3(h11(n), h11(n + 17.31), h11(n + 41.77)); }
float g2(float x) { return exp(-x * x); }

vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c); }
vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
vec3 rotZ(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z); }

// Kamera miring sedikit ke bawah + perspektif. Keluaran: (x, y, kedalaman z, skala perspektif).
vec4 camProj(vec3 q) {
  float y = q.y * CP - q.z * SPT;
  float z = q.y * SPT + q.z * CP;
  float s = FOC / (FOC - z);
  return vec4(q.x * s, y * s, z, s);
}

// Bagian yang ada di belakang avatar disembunyikan di dalam lingkaran foto.
float occl(vec3 vp) {
  float rs = length(vp.xy);
  return 1.0 - step(vp.z, 0.0) * (1.0 - smoothstep(0.97, 1.05, rs));
}

// Bagian bawah kanvas diredupkan supaya teks di bawah avatar tetap terbaca.
float lowFade(float y) { return mix(0.16, 1.0, smoothstep(-1.9, -1.0, y)); }

// Memudar menjelang tepi kanvas supaya tidak ada potongan keras.
float winFade(vec2 p) { return 1.0 - smoothstep(2.05, 2.50, max(abs(p.x), abs(p.y))); }

// Kompres cahaya lembut; alpha = kanal terterang (premultiplied).
vec4 outc(vec3 rgb) {
  rgb = 1.0 - exp(-max(rgb, 0.0));
  return vec4(rgb, max(rgb.r, max(rgb.g, rgb.b)));
}
`;

/* ------------------------------------------------------------------ */
/* 0. Segitiga layar penuh (untuk tepi + gelombang kejut)              */
/* ------------------------------------------------------------------ */
const VS_FULL = `${HEAD}
out vec2 v;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  v = p * 2.0 - 1.0;
  gl_Position = vec4(v, 0.0, 1.0);
}`;

const FS_RIM = `${HEAD}${COMMON}
in vec2 v;
out vec4 fragColor;
void main() {
  vec2 p = v * SPAN;
  float r = length(p);
  float ang = atan(p.y, p.x);
  float gust = uMisc.x;
  float charge = uMisc.y;
  float flash = uMisc.z;
  vec3 col = vec3(0.0);

  // Pendar tepi avatar.
  float act = 0.22 + 0.55 * gust + 1.5 * flash + 0.5 * charge;
  col += mix(uC1, vec3(1.0), 0.35) * g2((r - 1.07) / 0.028) * act;
  col += uC1 * g2((r - 1.07) / 0.15) * (0.10 + 0.22 * gust + 0.30 * flash);

  // Tiga sorot angin berputar di tepi (tanpa sambungan di sudut +-pi).
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float sgn = k == 1 ? -1.0 : 1.0;
    float a0 = uFlow * (0.9 + 0.35 * fk) * sgn * 0.8 + fk * 2.094;
    float behind = mod((a0 - ang) * sgn, TAU);
    float tail = exp(-behind * 2.6) + exp(-behind * behind * 700.0) * 1.6;
    float band = g2((r - 1.07 - 0.012 * fk) / (0.026 + 0.008 * fk));
    col += mix(mix(uC2, vec3(1.0), 0.5), uC1, fk * 0.25) * tail * band * (0.30 + 0.5 * gust + 0.5 * charge);
  }

  // Gelombang kejut bergaris putus dengan pinggiran prisma.
  for (int k = 0; k < 2; k++) {
    vec4 pz = uPulse[k];
    if (pz.y <= 0.002) continue;
    float fk = float(k);
    float dash = 0.45 + 0.55 * smoothstep(-0.2, 0.7, sin(ang * 16.0 + fk * 2.0 - uTime * 1.5));
    float front = g2((r - pz.x) / pz.z) * dash;
    float fa = g2((r - pz.x + 0.022) / pz.z) * dash;
    float fb = g2((r - pz.x - 0.022) / pz.z) * dash;
    float trail = exp(-max(pz.x - r, 0.0) / 0.30) * step(r, pz.x) * smoothstep(1.0, 1.2, r) * 0.18;
    col += (mix(uC1, vec3(1.0), 0.5) * (front * 1.1 + trail) + uC3 * fa * 0.5 + uC2 * fb * 0.5) * pz.y;
  }

  // Mahkota sinar saat benturan.
  float rays = pow(max(sin(ang * 13.0 + 1.0) * sin(ang * 7.0 + 2.0), 0.0), 2.0);
  col += mix(uC2, vec3(1.0), 0.6) * rays * exp(-max(r - 1.05, 0.0) * 3.0) * smoothstep(1.03, 1.09, r) * (flash + 0.08 * gust) * 1.2;

  col *= lowFade(p.y) * (1.0 - smoothstep(2.30, 2.58, max(abs(p.x), abs(p.y))));
  fragColor = outc(col * uGain);
}`;

/* ------------------------------------------------------------------ */
/* 1. Bilah angin: pita 3D berujung runcing, ekor melambai             */
/* ------------------------------------------------------------------ */
const VS_BLADE = `${HEAD}${COMMON}
out vec4 vA;
out vec3 vP;

vec3 bladePos(float phi, float R, float tx, float tz, float yaw, float seed) {
  vec3 o = vec3(R * cos(phi), 0.10 * sin(phi * 2.0 + seed), R * sin(phi));
  o = rotZ(o, tz);
  o = rotX(o, tx);
  return rotY(o, yaw);
}

void main() {
  int seg = gl_VertexID >> 1;
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  float s = float(seg) / float(${BLADE_SEG});
  float fi = float(gl_InstanceID);
  vec3 H = h13(fi * 1.91 + 3.0);
  float gust = uMisc.x;
  float charge = uMisc.y;
  float flash = uMisc.z;

  float layer = mod(fi, 3.0);
  float idx = floor(fi / 3.0);
  float per = 3.0 + uMisc.w;
  float R0 = layer < 0.5 ? 1.32 : (layer < 1.5 ? 1.62 : 1.92);
  float tx = layer < 0.5 ? 0.15 : (layer < 1.5 ? -0.55 : 0.75);
  float tz = (layer < 0.5 ? 0.10 : (layer < 1.5 ? 0.50 : -0.35)) + 0.08 * sin(uTime * 0.5 + layer * 2.0);
  float dir = (layer > 0.5 && layer < 1.5) ? -1.0 : 1.0;
  float yaw = layer * 1.7 + uTime * 0.10 * dir;
  float R = R0 * (1.0 - 0.07 * charge + 0.05 * gust + 0.12 * flash);

  float head = idx / per * TAU + H.x * 0.5 + dir * (0.85 + 0.22 * layer) * uFlow;
  float len = 1.5 + 0.9 * gust + 0.4 * H.y;
  float phi = head - dir * len * s;
  float phiB = phi - dir * 0.03;
  float seed = H.z * 6.0;

  vec4 a = camProj(bladePos(phi, R, tx, tz, yaw, seed));
  vec4 b = camProj(bladePos(phiB, R, tx, tz, yaw, seed));
  vec2 T = a.xy - b.xy;
  T = dot(T, T) > 1e-10 ? normalize(T) : vec2(1.0, 0.0);
  vec2 N = vec2(-T.y, T.x);

  float wmax = 0.115 * (0.8 + 0.4 * H.y) * (1.0 + 0.5 * flash);
  float prof = pow(1.0 - s, 0.75) * smoothstep(0.0, 0.10, s);
  // Ekor melambai seperti selendang tertiup angin.
  float wave = 0.035 * s * sin(s * 14.0 - uTime * 6.0 + fi * 1.7) * (1.0 + gust);
  vec2 pos = a.xy + N * (side * wmax * prof + wave) * a.w;

  vP = vec3(pos, a.z);
  float bright = (0.85 + 0.35 * H.z) * (1.0 + 0.8 * gust + 0.7 * flash - 0.30 * charge);
  vA = vec4(s, side, fract(H.x * 3.0 + layer * 0.33), bright);
  gl_Position = vec4(pos / SPAN, 0.0, 1.0);
}`;

const FS_BLADE = `${HEAD}${COMMON}
in vec4 vA;
in vec3 vP;
out vec4 fragColor;
void main() {
  float s = vA.x;
  float side = vA.y;
  float edgeSoft = 1.0 - smoothstep(0.35, 1.0, abs(side));
  float sharp = pow(clamp(side * 0.5 + 0.5, 0.0, 1.0), 2.2);
  float fade = pow(1.0 - s, 1.4);
  float body = edgeSoft * (0.25 + 0.75 * sharp) * fade;
  float core = (g2((side - 0.75) / 0.22) + g2(s / 0.05) * 1.2) * fade;

  vec3 base = mix(mix(uC1, uC3, vA.z * 0.8), uC2, s * 0.30);
  vec3 hotc = mix(base, vec3(1.0), 0.7);
  float depthCue = 0.55 + 0.45 * smoothstep(-1.4, 1.4, vP.z);
  float w = vA.w * occl(vP) * lowFade(vP.y) * winFade(vP.xy) * depthCue * uGain;
  vec3 rgb = (base * body * 1.35 + hotc * core * 0.95) * w;
  fragColor = outc(rgb);
}`;

/* ------------------------------------------------------------------ */
/* 2. Angin naik: serpihan sabit + kilau, corong yang melebar ke atas   */
/* ------------------------------------------------------------------ */
const VS_SHARD = `${HEAD}${COMMON}
out vec4 vA;
out vec3 vB;
out vec3 vP;

void main() {
  float fi = float(gl_InstanceID);
  vec3 H = h13(fi * 1.37 + 11.0);
  vec2 cn = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  float gust = uMisc.x;
  float charge = uMisc.y;
  float flash = uMisc.z;

  float ph = H.y + uFlow * (0.075 + 0.07 * H.x);
  float u = fract(ph);
  vec3 Hc = h13(fi + floor(ph) * 13.7 + 29.0);
  float sgn = Hc.z > 0.5 ? 1.0 : -1.0;
  float th = Hc.x * TAU + sgn * uFlow * (0.8 + 0.9 * H.z) * 0.6 + u * 3.0;

  float rad = 1.16 + 0.12 * Hc.y + (0.35 + 0.80 * Hc.y) * pow(u, 0.85);
  rad = rad * (1.0 + 0.12 * flash + 0.06 * gust - 0.12 * charge) + 0.04 * sin(uTime * 1.7 + fi);
  float y = -0.35 + 2.7 * u * (0.75 + 0.5 * H.x) + 0.06 * sin(uTime * 2.0 + fi * 1.3);
  vec3 pos3 = vec3(rad * cos(th) + y * 0.12, y, rad * sin(th));
  vec4 c = camProj(pos3);

  float kind = step(0.78, Hc.y);
  float size = (0.050 + 0.045 * Hc.y) * (kind > 0.5 ? 0.7 : 1.0) * c.w;
  // Serpihan memanjang searah aliran angin (garis singgung pusaran), sedikit bergoyang.
  vec4 c2 = camProj(vec3(rad * cos(th + 0.04 * sgn) + y * 0.12, y, rad * sin(th + 0.04 * sgn)));
  vec2 Tn = c2.xy - c.xy;
  float rot = (dot(Tn, Tn) > 1e-12 ? atan(Tn.y, Tn.x) : 0.0) + (Hc.y - 0.5) * 0.8 + 0.35 * sin(uTime * (1.0 + H.x) + fi);
  float flip = cos(uTime * (1.3 + 1.7 * H.y) + H.z * 6.0);
  vec2 uv = cn * 1.4;
  vec2 loc = kind > 0.5 ? uv * 0.9 : vec2(uv.x * 1.7, uv.y * 0.9);
  vec2 rc = vec2(cos(rot) * loc.x - sin(rot) * loc.y, sin(rot) * loc.x + cos(rot) * loc.y);
  vec2 pos = c.xy + rc * size;

  float env = smoothstep(0.0, 0.14, u) * (1.0 - smoothstep(0.62, 1.0, u));
  vP = vec3(pos, c.z);
  vA = vec4(uv, kind, env);
  vB = vec3(fract(H.z * 2.7), flip, fi);
  gl_Position = vec4(pos / SPAN, 0.0, 1.0);
}`;

const FS_SHARD = `${HEAD}${COMMON}
in vec4 vA;
in vec3 vB;
in vec3 vP;
out vec4 fragColor;
void main() {
  vec2 uv = vA.xy;
  float win = 1.0 - smoothstep(1.0, 1.4, max(abs(uv.x), abs(uv.y)));
  vec3 tint = mix(uC1, uC3, vB.x);
  float depthCue = 0.5 + 0.5 * smoothstep(-1.4, 1.4, vP.z);
  float faceDim = mix(0.35, 1.0, smoothstep(0.95, 1.15, length(vP.xy)));
  float w = vA.w * occl(vP) * lowFade(vP.y) * winFade(vP.xy) * depthCue * faceDim * uGain * win * (1.0 + 0.5 * uMisc.x + 0.5 * uMisc.z);
  vec3 rgb;
  if (vA.z > 0.5) {
    // Kilau bulat dengan silang cahaya, berkedip.
    float sd = length(uv);
    float tw = 0.55 + 0.45 * sin(uTime * 6.0 + vB.z * 3.1);
    float sp = g2(sd / 0.20) * 1.4 + (g2(uv.x / 0.9) * g2(uv.y / 0.05) + g2(uv.y / 0.9) * g2(uv.x / 0.05)) * 0.6;
    rgb = mix(tint, vec3(1.0), 0.6) * sp * tw * w;
  } else {
    // Serpihan bilah melengkung (lensa runcing) yang berguling 3D (gepeng saat menyamping).
    float flip = max(abs(vB.y), 0.16);
    vec2 q = vec2(uv.x, uv.y / flip);
    float th = 0.45 * max(1.0 - q.x * q.x, 0.0);
    float d = max(abs(q.y + 0.35 * q.x * q.x - 0.12) - th, abs(q.x) - 1.0);
    float aa = max(fwidth(d), 0.02);
    float body = 1.0 - smoothstep(-aa, aa, d);
    float glow = exp(-max(d, 0.0) * 3.5) * 0.25;
    float edgeLit = 0.65 + 0.35 * smoothstep(-0.2, 0.3, q.y);
    rgb = (mix(tint, vec3(1.0), 0.55) * body * 0.95 * edgeLit + tint * glow) * w;
  }
  fragColor = outc(rgb);
}`;

/* ------------------------------------------------------------------ */
/* 3. Aksara kanji yang mengorbit (papan 3D menghadap kamera)           */
/* ------------------------------------------------------------------ */
const VS_GLYPH = `${HEAD}${COMMON}
out vec4 vA;
out vec3 vP;
void main() {
  float fi = float(gl_InstanceID);
  vec2 cn = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  float per = 6.0 + 2.0 * uMisc.w;
  float phi = fi / per * TAU + uFlow * 0.20;
  float R = 2.02 * (1.0 - 0.05 * uMisc.y + 0.04 * uMisc.z);
  vec3 o = vec3(R * cos(phi), 0.12 * sin(phi * 3.0), R * sin(phi));
  o = rotZ(o, 0.22);
  o = rotX(o, -0.02 + 0.06 * sin(uTime * 0.4));
  o = rotY(o, uTime * 0.05);
  vec4 c = camProj(o);
  float sz = 0.22 * c.w * (1.0 + 0.25 * uMisc.z);
  vec2 pos = c.xy + cn * sz;
  float cell = mod(fi, 8.0);
  float col = mod(cell, 4.0);
  float row = floor(cell / 4.0);
  vec2 uv = vec2((col + cn.x * 0.5 + 0.5) / 4.0, (row + 0.5 - cn.y * 0.5) / 2.0);
  vA = vec4(uv, 0.0, 0.0);
  vP = vec3(pos, c.z);
  gl_Position = vec4(pos / SPAN, 0.0, 1.0);
}`;

const FS_GLYPH = `${HEAD}${COMMON}
uniform sampler2D uTex;
in vec4 vA;
in vec3 vP;
out vec4 fragColor;
void main() {
  float g = texture(uTex, vA.xy).a;
  float halo = textureLod(uTex, vA.xy, 2.2).a;
  float depthCue = 0.35 + 0.65 * smoothstep(-2.2, 2.2, vP.z);
  float w = occl(vP) * lowFade(vP.y) * winFade(vP.xy) * depthCue * (0.50 + 0.5 * uMisc.x + 0.9 * uMisc.z) * uGain;
  vec3 rgb = (mix(uC1, vec3(1.0), 0.65) * g + uC1 * halo * 0.9 + uC3 * halo * 0.3) * w;
  fragColor = outc(rgb);
}`;

/* ------------------------------------------------------------------ */
/* 4. Sabetan bulan sabit: tepi prisma + garis angin sejajar            */
/* ------------------------------------------------------------------ */
const VS_SLASH = `${HEAD}${COMMON}
out vec4 vA;
out vec3 vP;
void main() {
  int seg = gl_VertexID >> 1;
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  float u = float(seg) / float(${SLASH_SEG});
  float inst = float(gl_InstanceID);
  float pr = uSlash.x;
  vA = vec4(u, side, inst, 0.0);
  vP = vec3(0.0, 0.0, 1.0);
  if (pr < 0.0 || pr > 1.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  float sx = u * 2.0 - 1.0;
  float x = sx * 1.85;
  float body = max(1.0 - sx * sx, 0.0);
  float y;
  if (inst < 2.5) {
    // Dua tepi lengkung berbeda -> bulan sabit. Tiga salinan bergeser kecil = aberasi warna.
    float k = side > 0.0 ? 1.0 : 0.70;
    y = uSlash.z * 0.42 * body * k + (inst - 1.0) * 0.030;
  } else {
    float hk = h11(inst * 3.7 + uSlash.y * 7.0);
    vA.w = hk;
    y = (hk - 0.5) * 1.1 + uSlash.z * 0.42 * body * 0.6 + side * max(0.006, uPx * 1.1);
  }
  float ca = cos(uSlash.y);
  float sa = sin(uSlash.y);
  vec2 p = vec2(ca * x - sa * y, sa * x + ca * y);
  vP = vec3(p, 1.0);
  gl_Position = vec4(p / SPAN, 0.0, 1.0);
}`;

const FS_SLASH = `${HEAD}${COMMON}
in vec4 vA;
in vec3 vP;
out vec4 fragColor;
void main() {
  float u = vA.x;
  float side = vA.y;
  float inst = vA.z;
  float pr = uSlash.x;
  float head = 1.25 * (1.0 - pow(1.0 - clamp(pr / 0.32, 0.0, 1.0), 3.0));
  float life = pow(1.0 - smoothstep(0.30, 1.0, pr), 1.4);
  float edgeK = smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.95, 1.0, u));
  vec3 rgb;
  if (inst < 2.5) {
    float reveal = 1.0 - smoothstep(head - 0.18, head, u);
    float sharp = pow(clamp(side * 0.5 + 0.5, 0.0, 1.0), 1.6);
    float I = (0.25 + 0.75 * sharp) * reveal * life * edgeK;
    float hg = g2((u - head) / 0.04) * (1.0 - smoothstep(0.30, 0.50, pr)) * edgeK;
    vec3 tint = inst < 0.5 ? uC3 : (inst > 1.5 ? uC2 : mix(uC1, vec3(1.0), 0.75));
    float k = (inst > 0.5 && inst < 1.5) ? 1.0 : 0.55;
    rgb = tint * (I + hg * 1.2) * k * 1.5;
  } else {
    float hk = vA.w;
    float head2 = head + pr * 0.6;
    float lag = 0.05 + 0.10 * hk;
    float behind = head2 - u - lag;
    float along = exp(-max(behind, 0.0) / (0.10 + 0.18 * hk)) * step(0.0, behind);
    float lw = 1.0 - smoothstep(0.3, 1.0, abs(side));
    float I = along * lw * (0.4 + 0.6 * hk) * life * (1.0 - smoothstep(0.85, 1.0, u)) * step(0.3, hk);
    rgb = mix(uC1, vec3(1.0), 0.55) * I * 0.8;
  }
  fragColor = outc(rgb * uSlash.w * lowFade(vP.y) * winFade(vP.xy) * uGain);
}`;

/* ------------------------------------------------------------------ */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const hash1 = (x: number) => {
  const v = Math.sin(x * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 2);
const parseRgb = (s: string) => s.split(",").map((n) => Math.max(0, Math.min(255, Number(n))) / 255);

/** Kekuatan hembusan 0..1, berulang tiap GUST_CYCLE detik. */
const gustAt = (tt: number) => {
  const g = tt % GUST_CYCLE;
  return smooth(0.2, 0.7, g) * (1 - smooth(1.4, 2.4, g));
};

type Prog = { prog: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };

const UNIFORMS = ["uC1", "uC2", "uC3", "uTime", "uFlow", "uPx", "uGain", "uMisc", "uSlash", "uPulse[0]", "uTex"];

type GlState = {
  gl: WebGL2RenderingContext;
  vao: WebGLVertexArrayObject | null;
  rim: Prog;
  shard: Prog;
  blade: Prog;
  glyph: Prog;
  slash: Prog;
  tex: WebGLTexture | null;
};

function buildProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string, label: string): Prog | null {
  const mk = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn(`[Tenpuu:${label}] shader gagal:`, gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = mk(gl.VERTEX_SHADER, vsSrc);
  const fs = mk(gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn(`[Tenpuu:${label}] link gagal:`, gl.getProgramInfoLog(prog));
    return null;
  }
  const u: Record<string, WebGLUniformLocation | null> = {};
  for (const n of UNIFORMS) u[n] = gl.getUniformLocation(prog, n);
  return { prog, u };
}

/** Atlas aksara 4x2 (tiap sel 128px): putih di atas transparan, dipakai kanal alpha-nya saja. */
function makeGlyphTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  if (!g) return null;
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = "#ffffff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font =
    '700 92px "Noto Serif JP","Hiragino Mincho ProN","Yu Mincho","MS PMincho","Noto Sans CJK JP","Hiragino Sans","Yu Gothic",serif';
  GLYPHS.forEach((ch, i) => g.fillText(ch, (i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 68));
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

// Konteks WebGL2 tunggal yang dibagi semua instance WindSlash (mengurangi jumlah konteks).
let sharedGLState: GlState | null = null;
let sharedGLFailed = false;
let sharedGLCanvas: HTMLCanvasElement | null = null;

function initGL(): GlState | null {
  if (sharedGLState) return sharedGLState;
  if (sharedGLFailed) return null;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) { sharedGLFailed = true; return null; }
  const rim = buildProgram(gl, VS_FULL, FS_RIM, "rim");
  const shard = buildProgram(gl, VS_SHARD, FS_SHARD, "shard");
  const blade = buildProgram(gl, VS_BLADE, FS_BLADE, "blade");
  const glyph = buildProgram(gl, VS_GLYPH, FS_GLYPH, "glyph");
  const slash = buildProgram(gl, VS_SLASH, FS_SLASH, "slash");
  if (!rim || !shard || !blade || !glyph || !slash) { sharedGLFailed = true; return null; }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const tex = makeGlyphTexture(gl);
  gl.canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    sharedGLState = null;
    sharedGLCanvas = null;
    sharedGLFailed = false;
  });
  sharedGLCanvas = canvas;
  sharedGLState = { gl, vao, rim, shard, blade, glyph, slash, tex };
  return sharedGLState;
}

// Satu loop bersama untuk semua instance WindSlash.
const wsRunners = new Set<(seconds: number) => void>();
let wsRaf = 0;
let wsLast = 0;
function wsLoop(now: number) {
  if (now - wsLast >= 16) {
    wsLast = now;
    wsRunners.forEach((run) => run(now / 1000));
  }
  wsRaf = wsRunners.size ? requestAnimationFrame(wsLoop) : 0;
}

console.log("[WindSlash] module loaded");
export default function WindCyclone({
  tierIndex,
  colors,
  compact = false,
}: {
  tierIndex: number;
  colors: [string, string, string];
  compact?: boolean;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  console.log("[WindSlash] render, compact=", compact);

  useEffect(() => {
    console.log("[WindSlash] useEffect entered, compact=", compact);
    if (compact) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wrap = wrapRef.current;
    const canvas = cvRef.current;
    if (!wrap || !canvas) return;
    console.log("[WindSlash] effect start", compact);
    const state = initGL();
    if (!state || !sharedGLCanvas) return;
    const { gl, vao, rim, shard, blade, glyph, slash, tex } = state;
    const sharedCanvas = sharedGLCanvas;
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) return;

    const rgb = colors.map(parseRgb);
    const dense = tierIndex >= 13;
    const nBlades = dense ? 12 : 9;
    const nShards = dense ? 300 : 190;
    const nGlyphs = dense ? 8 : 6;
    const PZ = new Float32Array(8);
    const SL = [new Float32Array(4), new Float32Array(4)];
    let size = 0;
    let dpr = 1;
    let visible = true;
    let t = 0;
    // Waktu aliran diintegralkan (bukan t * kecepatan) supaya hembusan tidak membuat gerakan melompat.
    let flow = 0;
    let lastSec = performance.now() / 1000;
    let cleared = false;

    const resize = () => {
      console.log("[WindSlash] resize", wrap.clientWidth);
      const box = Math.max(1, wrap.clientWidth || 1);
      dpr = Math.min(2, window.devicePixelRatio || 1) * getRenderScale();
      const px = Math.max(1, Math.round(box * SPAN * dpr));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = canvas.height = px;
      }
      size = px;
    };

    const setCommon = (p: Prog, gain: number, gust: number, charge: number, flash: number) => {
      gl.useProgram(p.prog);
      gl.uniform3f(p.u.uC1, rgb[0][0], rgb[0][1], rgb[0][2]);
      gl.uniform3f(p.u.uC2, rgb[1][0], rgb[1][1], rgb[1][2]);
      gl.uniform3f(p.u.uC3, rgb[2][0], rgb[2][1], rgb[2][2]);
      gl.uniform1f(p.u.uTime, t);
      gl.uniform1f(p.u.uFlow, flow);
      gl.uniform1f(p.u.uPx, (2 * SPAN) / size);
      gl.uniform1f(p.u.uGain, gain);
      gl.uniform4f(p.u.uMisc, gust, charge, flash, dense ? 1 : 0);
    };

    const draw = () => {
      if (!size) return;
      console.log("[WindSlash] draw", size, "visible", visible, "still", !!wrap.closest(".rf-still"));
      const gust = gustAt(t);
      const g = t % GUST_CYCLE;
      const cyc = Math.floor(t / GUST_CYCLE);

      // CHARGE: menarik napas sebelum hembusan, lepas cepat tepat setelah siklus berganti.
      const charge = Math.max(smooth(3.35, 4.18, g), 1 - smooth(0, 0.12, g));

      // SLASH: tier 13 = dua sabetan bersilang, tier lain satu.
      const defs = dense ? [0.14, 0.36] : [0.14];
      let flash = 0;
      let nSlash = 0;
      for (let k = 0; k < 2; k++) {
        const S = SL[k];
        const pr = k < defs.length ? (g - defs[k]) / 0.66 : -1;
        if (pr < 0 || pr > 1) {
          S[0] = -1;
          S[1] = 0;
          S[2] = 0;
          S[3] = 0;
          continue;
        }
        const base = -0.75 + 1.5 * hash1(cyc + 0.5);
        const bendMag = 0.7 + 0.5 * hash1(cyc + 3.3);
        const flip = cyc % 2 ? Math.PI : 0;
        S[0] = pr;
        S[1] = (k === 0 ? base : -base + 0.25) + flip;
        S[2] = k === 0 ? bendMag : -bendMag;
        S[3] = dense ? 1 : 0.85;
        nSlash++;
        flash = Math.max(flash, Math.exp(-(((pr - 0.22) / 0.16) ** 2)));
      }

      // Dua gelombang kejut berurutan di tiap hembusan.
      const starts = [0.45, 0.85];
      for (let k = 0; k < 2; k++) {
        const pr = (g - starts[k]) / 1.1;
        const o = k * 4;
        if (pr < 0 || pr > 1) {
          PZ[o] = 0;
          PZ[o + 1] = 0;
          PZ[o + 2] = 0.04;
          PZ[o + 3] = 0;
        } else {
          PZ[o] = 1.1 + 1.45 * easeOut(pr);
          PZ[o + 1] = smooth(0, 0.06, pr) * Math.pow(1 - pr, 1.4);
          PZ[o + 2] = 0.03 + 0.05 * pr;
          PZ[o + 3] = 0;
        }
      }

      if (sharedCanvas.width < size || sharedCanvas.height < size) {
        sharedCanvas.width = Math.max(sharedCanvas.width, size);
        sharedCanvas.height = Math.max(sharedCanvas.height, size);
      }
      gl.viewport(0, 0, size, size);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindVertexArray(vao);

      // 1) tepi + gelombang kejut
      setCommon(rim, TUNE.rim, gust, charge, flash);
      gl.uniform4fv(rim.u["uPulse[0]"], PZ);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 2) angin naik (serpihan + kilau)
      setCommon(shard, TUNE.shard, gust, charge, flash);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nShards);

      // 3) bilah angin
      setCommon(blade, TUNE.blade, gust, charge, flash);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (BLADE_SEG + 1), nBlades);

      // 4) aksara
      if (tex) {
        setCommon(glyph, TUNE.glyph, gust, charge, flash);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(glyph.u.uTex, 0);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nGlyphs);
      }

      // 5) sabetan (di paling atas)
      if (nSlash > 0) {
        setCommon(slash, TUNE.slash, gust, charge, flash);
        for (let k = 0; k < 2; k++) {
          const S = SL[k];
          if (S[0] < 0) continue;
          gl.uniform4f(slash.u.uSlash, S[0], S[1], S[2], S[3]);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (SLASH_SEG + 1), SLASH_INST);
        }
      }
      ctx2d.clearRect(0, 0, size, size);
      ctx2d.drawImage(sharedCanvas, 0, 0, size, size, 0, 0, size, size);
    };

    const run = (seconds: number) => {
      console.log("[WindSlash] run", seconds, "visible", visible, "still", !!wrap.closest(".rf-still"));
      const dt = Math.min(0.05, Math.max(0, seconds - lastSec));
      lastSec = seconds;
      const still = !!wrap.closest(".rf-still");
      if (still || !visible) {
        if (!cleared) {
          ctx2d.clearRect(0, 0, canvas.width, canvas.height);
          cleared = true;
        }
        return;
      }
      cleared = false;
      t += dt;
      flow += dt * (1 + 2.4 * gustAt(t));
      draw();
    };

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? true;
      if (visible) draw();
    });
    io.observe(wrap);
    resize();
    wsRunners.add(run);
    console.log("[WindSlash] register runner, total", wsRunners.size);
    if (!wsRaf) wsRaf = requestAnimationFrame(wsLoop);

    return () => {
      wsRunners.delete(run);
      ro.disconnect();
      io.disconnect();
    };
  }, [tierIndex, colors, compact]);

  if (compact) return null;

  const offset = `${((-(SPAN - 1) / 2) * 100).toFixed(1)}%`;
  return (
    <span ref={wrapRef} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <canvas
        ref={cvRef}
        style={{
          position: "absolute",
          left: offset,
          top: offset,
          width: `${SPAN * 100}%`,
          height: `${SPAN * 100}%`,
          zIndex: 6,
          pointerEvents: "none",
        }}
      />
    </span>
  );
}