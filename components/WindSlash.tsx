"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";

/**
 * Siklon angin untuk sisi Angin (legendary): beberapa cincin udara bercahaya mengorbit avatar
 * seperti giroskop badai, lengkap dengan kedalaman 3D. Bagian belakang cincin lewat di balik
 * foto (disembunyikan di dalam lingkaran avatar), bagian depannya melintas di depan foto.
 *
 * Kanvas ini lapisan di atas kotak avatar (zIndex 6), tanpa pembungkus yang membuat stacking
 * context. Semua dihitung per piksel di shader WebGL2:
 * - cincin: tiap cincin adalah elips miring (proyeksi lingkaran 3D) yang presesi pelan.
 *   Berupa tiga untai udara yang dianyam, dengan kepala komet putih panas dan ekor panjang
 *   yang memudar sampai berbaur dengan cincin dasar. Sisi depan lebih tebal dan terang;
 * - pecahan angin: bilah-bilah kecil runcing yang mengikuti di belakang kepala tiap cincin,
 *   melayang naik turun, dengan ekor pendek;
 * - hembusan (gust) tiap beberapa detik: semua cincin berputar kencang dan menyala, dua
 *   gelombang kejut mengembang keluar dari tepi avatar, dan garis angin spiral menyembur
 *   keluar dari avatar;
 * - aura: pendar tepi avatar yang mengalir mengitari lingkaran.
 * UPGRADE v2 (siklus hembusan jadi satu koreografi utuh):
 *   1) CHARGE  : sebelum hembusan, cincin menarik napas (mengecil + meredup) dan garis angin
 *                tersedot ke dalam menuju tepi avatar.
 *   2) SLASH   : saat dilepas, bilah angin melengkung menyapu foto (tier 13: dua sabetan
 *                bersilang), lengkap dengan kilatan ujung, kabut sisi belakang, dan garis angin sejajar.
 *   3) IMPACT  : tepi avatar berkilat, cincin mengembang melampaui ukuran normal, lalu gelombang kejut.
 *   Tambahan: percikan debu es terlepas dari ekor cincin; ekor cincin bergeser ke warna aksen.
 * UPGRADE v3: sabetan, charge, dan benturan dipertahankan; sisanya diganti:
 *   - Cincin giroskop -> pita angin yang memuntir 3D (lebar berubah, tepi terang, isi berserat mengalir).
 *   - Garis spiral -> dua lapis (cepat/tipis dan lambat/redup) dengan ujung terang, ekor memanjang saat hembusan.
 *   - Gelombang kejut -> muka gelombang pecah jadi busur udara + garis kecepatan radial ke dalam.
 *   - Pecahan belah ketupat -> bulan sabit mini (selaras dengan bentuk sabetan).
 *   - Pendar tepi -> tiga sorot angin berputar (tanpa sambungan di sudut +-pi).
 * UPGRADE v4 (lapisan baru di atas koreografi v3, semua tetap satu shader WebGL2):
 *   - BADAI: lengan angin volumetrik (fbm periodik + domain warp) berputar spiral mengelilingi avatar,
 *     menguat saat hembusan dan menyempit saat charge.
 *   - DEBU ANGIN: dua lapis partikel berkilau yang hanyut mengikuti pusaran.
 *   - SABETAN: tepi prisma (aberasi warna), bayangan susulan (afterimage), dan percikan api angin
 *     yang terlepas tepat saat ujung bilah melewati titiknya.
 *   - BENTURAN: mahkota sinar radial dari tepi avatar + gelombang kejut berpinggiran prisma.
 *   - Tone-map: inti yang sangat panas digeser ke putih murni supaya terasa menyala.
 * Cahaya dijumlahkan lalu di-tone-map (1 - exp) supaya inti panas memutih mulus.
 *
 * Kanvas menutupi 260% bingkai supaya lintasan tidak terpotong. Mati untuk pengguna
 * "kurangi gerakan" dan saat elemen induk berkelas "rf-still" (kartu statis).
 * Props sama persis dengan WindSlash dan WindGale, jadi cukup ganti import-nya.
 */

/**
 * Tombol tuning tanpa menyentuh shader:
 * [exposure (terang keseluruhan), gain cincin, gain aura + gelombang + garis spiral, gain pecahan]
 */
const TUNE: [number, number, number, number] = [1.6, 1.0, 1.0, 1.0];

/** Tuning lapisan v4: [gain badai, gain debu angin, gain mahkota benturan, gain percikan sabetan]. */
const TUNE2: [number, number, number, number] = [1.0, 1.0, 1.0, 1.0];

const SPAN = 2.6;
const NR = 4; // cincin
const PER_RING = 5; // pecahan angin per cincin
const NSH = NR * PER_RING;
const GUST_CYCLE = 4.2;

const VS = `#version 300 es
precision highp float;
out vec2 v;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  v = p * 2.0 - 1.0;
  gl_Position = vec4(v, 0.0, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
in vec2 v;
out vec4 fragColor;

uniform vec3 uC1, uC2, uC3;
uniform float uTime, uPx;
// (waktu aliran, kekuatan gust 0..1, charge 0..1, kilat benturan 0..1)
uniform vec4 uMisc;
// Sabetan: (progres 0..1 atau -1 bila mati, sudut, lengkung, intensitas)
uniform vec4 uSlash[2];
// (exposure, gain cincin, gain aura/gelombang/garis, gain pecahan)
uniform vec4 uTune;
// (gain badai, gain debu angin, gain mahkota benturan, gain percikan)
uniform vec4 uTune2;
// 1 untuk tier padat (13), 0 untuk lainnya
uniform float uDense;
// Cincin: Rg0 = (jari-jari, skala sumbu pendek, sudut sumbu panjang, sudut kepala)
//         Rg1 = (arah putar +-1, lebar, kecerahan, benih)
//         Rg2 = (tanda sisi depan, panjang ekor, rona, cadangan)
uniform vec4 uRg0[${NR}];
uniform vec4 uRg1[${NR}];
uniform vec4 uRg2[${NR}];
// Pecahan: Sh0 = (x, y, sudut gerak, ukuran), Sh1 = (alpha, rona, cadangan, cadangan)
uniform vec4 uSh0[${NSH}];
uniform vec4 uSh1[${NSH}];
// Gelombang kejut: (radius, alpha, tebal, cadangan)
uniform vec4 uPulse[2];

float g2(float x) { return exp(-x * x); }

float h21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vn(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = h21(i);
  float b = h21(i + vec2(1.0, 0.0));
  float c = h21(i + vec2(0.0, 1.0));
  float d = h21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Noise yang periodik di sumbu x (periode bulat), supaya tidak ada sambungan di sudut +-pi.
float vnp(vec2 p, float per) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, per);
  float x1 = mod(i.x + 1.0, per);
  float a = h21(vec2(x0, i.y));
  float b = h21(vec2(x1, i.y));
  float c = h21(vec2(x0, i.y + 1.0));
  float d = h21(vec2(x1, i.y + 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// fbm 3 oktaf yang periodik di sumbu x (periode awal per, digandakan tiap oktaf).
float fbmp(vec2 p, float per) {
  float s = 0.0;
  float a = 0.55;
  for (int i = 0; i < 3; i++) {
    s += a * vnp(p, per);
    p = vec2(p.x * 2.0 + 1.7, p.y * 2.05 + 9.2);
    per *= 2.0;
    a *= 0.5;
  }
  return s;
}

/**
 * Badai: lengan angin berbentuk spiral logaritmik, dipelintir domain warp.
 * Memanjang searah putaran (frekuensi sudut rendah, radial tinggi). Hasil: (badan lembut, tepi/serat terang).
 */
vec2 vortex(float r, float ang, float flow, float charge) {
  float lr = log(max(r, 0.3));
  float a = ang + 0.9 * lr - flow * 0.42;
  float x = a / 6.2831853 * 7.0;
  float y = r * 2.6 - flow * 0.55;
  float w1 = vnp(vec2(x * 2.0 + 3.1, y * 1.3 + 7.7), 14.0);
  float w2 = vnp(vec2(x * 2.0 + 11.4, y * 1.1 + 2.3), 14.0);
  vec2 q = vec2(x + (w1 - 0.5) * 0.9, y + (w2 - 0.5) * 1.1);
  float n = fbmp(q, 7.0);
  float arms = smoothstep(0.40, 0.80, n);
  float rim = 4.0 * arms * (1.0 - arms);
  float zone = smoothstep(1.10, 1.34, r) * (1.0 - smoothstep(1.85 - 0.45 * charge, 2.55, r));
  return vec2(arms, rim * 0.8 + smoothstep(0.62, 0.92, n) * 0.5) * zone;
}

/** Debu angin berkilau: dua lapis sel polar yang hanyut mengikuti pusaran (satu titik per sel). */
float motes(float r, float ang, float flow, float gust) {
  float acc = 0.0;
  for (int L = 0; L < 2; L++) {
    float fL = float(L);
    float N = L == 0 ? 56.0 : 32.0;
    float M = L == 0 ? 8.0 : 5.0;
    float sgn = L == 0 ? 1.0 : -1.0;
    float a2 = ang - sgn * 0.6 * log(max(r, 0.3)) - sgn * flow * (0.22 + 0.12 * fL);
    float cx = a2 / 6.2831853 * N;
    float cy = r * M - flow * (0.45 + 0.25 * fL);
    vec2 cell = vec2(mod(floor(cx), N), floor(cy) + fL * 53.0);
    float h1 = h21(cell + vec2(1.3, 4.1));
    float h2 = h21(cell + vec2(7.7, 2.9));
    float h3 = h21(cell + vec2(3.3, 9.1));
    float h4 = h21(cell + vec2(5.9, 6.3));
    float dx = (fract(cx) - (0.35 + 0.30 * h1)) * (6.2831853 * r / N);
    float dy = (fract(cy) - (0.35 + 0.30 * h2)) / M;
    float sx = max(0.011 * (1.0 + 0.9 * gust) * (0.8 + 0.5 * h3), uPx * 1.1);
    float sy = max(0.010 + 0.005 * h3, uPx * 1.1);
    float tw = 0.5 + 0.5 * sin(uTime * (1.5 + 3.0 * h1) + h2 * 6.2831853);
    float vis = step(0.42, h4);
    float mask = smoothstep(1.10, 1.30, r) * (1.0 - smoothstep(2.0, 2.5, r));
    acc += g2(dx / sx) * g2(dy / sy) * (0.35 + 0.65 * tw * tw) * vis * mask;
  }
  return acc;
}

/** Satu pita udara: elips miring yang memuntir 3D, tepi terang, isi berserat, kepala komet, percikan. */
void ring(vec2 p, float r, vec4 A, vec4 B, vec4 C, inout vec3 col) {
  float br = B.z;
  if (br <= 0.001) return;
  float R = A.x, c = A.y, al = A.z, thH = A.w;
  float sg = B.x, w0 = B.y, seed = B.w;
  float fs = C.x, Lt = C.y, hue = C.z;

  vec2 u = vec2(cos(al), sin(al));
  vec2 wv = vec2(-u.y, u.x);
  float X = dot(p, u) / R;
  float Y = dot(p, wv) / (R * c);
  float rho = max(sqrt(X * X + Y * Y), 1e-3);
  float ct = X / rho, st = Y / rho;
  float gm = sqrt(ct * ct + (st * st) / (c * c)) / R;
  float d = (rho - 1.0) / gm;
  if (abs(d) > 0.5) return;

  float th = atan(Y, X);
  float fr = clamp(st * fs, -1.0, 1.0);
  float dep = 1.0 + 0.30 * fr;

  float dth = sg * (th - thH);
  dth = mod(dth + 3.14159265, 6.2831853) - 3.14159265;
  float bh = min(dth, 0.0);
  float ah = max(dth, 0.0);
  float trail = exp(bh / Lt) * exp(-ah / 0.07);

  // Puntiran pita: gelombang lebar merambat sepanjang cincin (tipis saat menyamping, lebar saat menghadap).
  float tw = 0.5 + 0.5 * cos(th * 2.0 - sg * uTime * 1.3 + seed * 5.0);
  float wr = w0 * dep * (1.1 + 3.0 * tw) * (0.30 + 0.70 * sqrt(trail)) * (1.0 + g2(dth / 0.2));
  wr = max(wr, 0.012);
  float ad = abs(d);

  // Isi pita: serat udara yang mengalir memanjang.
  float f1 = vnp(vec2(th * 11.45916 - sg * uTime * 3.4 + seed * 7.0, d / wr * 2.2 + seed), 72.0);
  float f2 = vnp(vec2(th * 19.09859 - sg * uTime * 5.2 + seed * 3.0, d / wr * 4.5 + 5.0 + seed), 120.0);
  float fiber = 0.25 + 0.95 * (0.6 * f1 + 0.4 * f2);
  float fill = (1.0 - smoothstep(wr * 0.55, wr, ad)) * fiber;
  float esig = max(w0 * 0.45, uPx * 1.1);
  float edge = g2((ad - wr * 0.92) / esig) * (0.55 + 0.45 * tw);
  float core = g2(d / max(w0 * 0.55, uPx * 1.1)) * 0.6;
  float halo = g2(d / (wr * 2.5 + 0.02));
  float prof = fill * 0.55 + edge + core * 0.5 + 0.22 * halo;
  float I = prof * (0.16 + trail);

  // Kepala komet.
  float head = g2(dth * R * 0.8 / 0.11) * g2(d / (wr * 1.8)) * 2.2
             + g2(dth * R / 0.4) * g2(d / (wr * 5.0)) * 0.5;

  // Percikan debu es yang terlepas dari ekor.
  float tc = th / 6.2831853 * 72.0;
  float ci = floor(tc);
  float sk1 = h21(vec2(ci, seed + 2.0));
  float sk2 = h21(vec2(ci, seed + 9.0));
  float sk3 = h21(vec2(ci, seed + 5.0));
  float lt = fract(uTime * (0.45 + 0.7 * sk1) + sk2 * 7.0);
  float sxw = (fract(tc) - 0.5) * (6.2831853 * R / 72.0);
  float dpos = (sk1 - 0.5) * w0 * 8.0 + lt * (sk2 > 0.5 ? 1.0 : -1.0) * w0 * 5.0;
  float spw = max(uPx * 1.2, 0.010);
  float sp = g2(sxw / spw) * g2((d - dpos) / spw) * step(0.55, sk3);
  float spLife = sin(lt * 3.14159265);
  sp *= spLife * spLife * exp(bh / (Lt * 0.6));

  float vis = mix(0.5 * smoothstep(0.98, 1.05, r), 1.0, smoothstep(-0.2, 0.2, fr));
  float tailK = 1.0 - exp(bh / (Lt * 0.8));
  vec3 tint = mix(mix(uC1, uC3, hue), uC2, 0.15 + 0.55 * tailK);
  col += (mix(tint, vec3(1.0), 0.5) * I + vec3(1.0) * head * 0.9 + tint * head * 0.6 + mix(uC2, vec3(1.0), 0.6) * sp * 2.2) * vis * br * uTune.y;
}

/**
 * Sabetan angin: bilah melengkung menyapu foto, tepi prisma, kilatan ujung, garis angin sejajar,
 * dan percikan yang terlepas saat ujung bilah lewat. amp = kekuatan, full = false untuk bayangan susulan.
 */
void slashFx(vec2 p, vec4 S, float amp, bool full, inout vec3 col) {
  float pr = S.x;
  if (pr < 0.0 || pr > 1.0) return;
  float ca = cos(S.y), sa = sin(S.y);
  vec2 q = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y);
  const float L = 1.75;
  float s = q.x / L;
  float as = abs(s);
  if (as > 1.05) return;
  float body = max(1.0 - s * s, 0.0);
  float yc = S.z * 0.42 * body;
  float d = q.y - yc;
  float u = s * 0.5 + 0.5;
  float head = 1.25 * (1.0 - pow(1.0 - clamp(pr / 0.32, 0.0, 1.0), 3.0));
  float reveal = 1.0 - smoothstep(head - 0.18, head, u);
  float life = pow(1.0 - smoothstep(0.30, 1.0, pr), 1.4);
  float taper = 1.0 - smoothstep(0.82, 1.0, as);
  float sig = max(0.010 + 0.018 * pow(body, 0.8), uPx * 1.1);
  float core = g2(d / sig) * pow(body, 0.35);
  float wake = step(d, 0.0) * exp(d / (0.10 + 0.12 * body)) * 0.5;
  float lit = (core * 1.7 + wake + g2(d / (sig * 5.0)) * 0.35) * reveal * taper * life;
  float hg = g2((u - head) / 0.035) * g2(d / (sig * 3.0)) * 1.8 * (1.0 - smoothstep(0.30, 0.50, pr)) * taper;

  // Tepi prisma: dua pinggiran warna di kiri-kanan inti putih.
  float ab = sig * 1.7;
  vec3 fringe = (uC3 * g2((d - ab) / sig) + uC2 * g2((d + ab) / sig)) * pow(body, 0.35) * reveal * taper * life;

  float lines = 0.0;
  if (full) {
    float head2 = head + pr * 0.6;
    for (int k = 0; k < 5; k++) {
      float fk = float(k);
      float hk = h21(vec2(fk, S.y * 7.0 + 3.0));
      float yk = (hk - 0.5) * 1.1 + yc * 0.6;
      float lag = 0.05 + 0.10 * hk;
      float behind = head2 - u - lag;
      float along = exp(-max(behind, 0.0) / (0.10 + 0.18 * hk)) * step(0.0, behind);
      lines += g2((q.y - yk) / max(0.006 + 0.006 * hk, uPx)) * along * (0.4 + 0.6 * hk);
    }
    lines *= (1.0 - smoothstep(0.85, 1.05, as)) * life * (1.0 - smoothstep(1.35, 1.80, length(p)));
  }

  // Percikan: tiap percikan lahir di titik bilah saat ujung bilah melewatinya, lalu melesat menjauh.
  float sparks = 0.0;
  if (full && abs(d) < 1.1) {
    for (int k = 0; k < 10; k++) {
      float fk = float(k);
      float h0 = h21(vec2(fk, S.y * 5.0 + 1.0));
      float h1 = h21(vec2(fk, S.y * 5.0 + 8.0));
      float h2 = h21(vec2(fk, S.y * 5.0 + 14.0));
      float u0 = 0.12 + 0.80 * h0;
      float t0 = clamp(u0 / 1.25, 0.0, 1.0);
      float pe = 0.32 * (1.0 - pow(max(1.0 - t0, 0.0), 0.3333333));
      float age = pr - pe;
      if (age <= 0.0 || age > 0.5) continue;
      float xs = (u0 * 2.0 - 1.0) * L;
      float bs = xs / L;
      vec2 sp0 = vec2(xs, S.z * 0.42 * max(1.0 - bs * bs, 0.0));
      vec2 vel = vec2((h1 - 0.5) * 0.9, (h2 > 0.5 ? 1.0 : -1.0) * (0.5 + 0.9 * h1));
      vec2 dd = q - (sp0 + vel * age * 1.6);
      if (dot(dd, dd) > 0.09) continue;
      float spd = length(vel);
      vec2 vd = vel / spd;
      float al = dot(dd, vd);
      float pe2 = dd.x * vd.y - dd.y * vd.x;
      float len = 0.025 + 0.06 * spd;
      float wsp = max(0.007, uPx * 1.2);
      float lf = exp(-age * 7.0) * smoothstep(0.0, 0.02, age);
      sparks += g2(pe2 / wsp) * g2((al + len * 0.5) / (len * 0.5)) * lf;
    }
  }

  float edgeMix = smoothstep(0.0, 0.5, abs(d) / (sig * 6.0));
  vec3 hotc = mix(mix(uC2, vec3(1.0), 0.6), uC1, edgeMix);
  col += (hotc * lit * 1.5 + vec3(1.0) * hg + mix(uC1, vec3(1.0), 0.5) * lines * 0.8 + fringe * 0.6) * S.w * uTune.z * amp;
  col += mix(uC2, vec3(1.0), 0.7) * sparks * 1.5 * S.w * uTune2.w;
}

void main() {
  vec2 p = v * ${SPAN.toFixed(1)};
  float r = length(p);
  float ang = atan(p.y, p.x);
  float flow = uMisc.x;
  float gust = uMisc.y;
  vec3 col = vec3(0.0);

  // --- Garis angin yang menyembur keluar: dua lapis, ujung terang, ekor memanjang saat hembusan ---
  for (int L = 0; L < 2; L++) {
    float fL = float(L);
    float NB = L == 0 ? 56.0 : 34.0;
    float twL = L == 0 ? 0.55 : -0.40;
    float a2 = ang - twL * log(max(r, 0.3));
    float af = a2 / 6.2831853 * NB;
    float bid = floor(af) + fL * 31.0;
    float lf = fract(af) - 0.5;
    float hA = h21(vec2(bid, 1.7));
    float hB = h21(vec2(bid, 4.3));
    float hC = h21(vec2(bid, 8.1));
    float spd = L == 0 ? 0.8 + 1.4 * hA : 0.45 + 0.8 * hA;
    float rh = 1.15 + mod(flow * spd + hC * 3.0, 2.2 + 0.6 * fL);
    float Ls = (0.25 + 0.55 * hB) * (1.0 + 1.2 * gust) * (1.0 + 0.4 * fL);
    float lw = max((0.010 + 0.012 * hA) * (1.0 - 0.3 * fL), uPx * 1.2);
    float perpD = (lf - (hB - 0.5) * 0.5) * (6.2831853 / NB) * r;
    float zone = smoothstep(1.08, 1.25, r) * (1.0 - smoothstep(2.0, 2.6, r));
    float seg = exp(-max(rh - r, 0.0) / Ls) * (1.0 - smoothstep(rh - 0.04, rh, r)) * zone;
    float tipG = g2((r - rh + 0.02) / 0.035) * g2(perpD / (lw * 1.8)) * 1.2 * zone;
    float lineI = (g2(perpD / lw) * seg + tipG) * step(0.3, hC);
    col += mix(uC1, vec3(1.0), 0.55 + 0.2 * fL) * lineI * (0.15 + 0.85 * gust) * 0.9 * (L == 0 ? 1.0 : 0.6) * uTune.z;
  }

  // --- Badai: lengan angin volumetrik + debu angin yang hanyut mengikuti pusaran ---
  if (r > 1.06 && r < 2.6) {
    vec2 vt = vortex(r, ang, flow, uMisc.z);
    vec3 vcol = mix(uC1, uC3, 0.5 + 0.5 * sin(ang * 2.0 + flow * 0.3));
    float vgain = (0.30 + 0.85 * gust + 0.35 * uMisc.z + 0.6 * uMisc.w) * (0.85 + 0.3 * uDense) * uTune2.x;
    col += (vcol * vt.x * 0.32 + mix(uC2, vec3(1.0), 0.45) * vt.y * 0.5) * vgain;
    col += mix(uC2, vec3(1.0), 0.6) * motes(r, ang, flow, gust) * (0.7 + 0.9 * gust) * 1.5 * uTune2.y;
  }

  // --- CHARGE: garis angin tersedot ke tepi avatar sebelum hembusan ---
  float charge = uMisc.z;
  if (charge > 0.003) {
    const float NC = 44.0;
    float a3 = ang + 0.65 * log(max(r, 0.3));
    float cf = a3 / 6.2831853 * NC;
    float cid = floor(cf);
    float cl = fract(cf) - 0.5;
    float cA = h21(vec2(cid, 2.9));
    float cB = h21(vec2(cid, 6.1));
    float cC = h21(vec2(cid, 9.7));
    float crh = 1.10 + (1.0 - charge) * (0.9 + 0.7 * cA);
    float cLs = 0.20 + 0.45 * cB;
    float cw = max(0.009 + 0.010 * cA, uPx * 1.2);
    float cperp = (cl - (cB - 0.5) * 0.5) * (6.2831853 / NC) * r;
    float cseg = exp(-max(r - crh, 0.0) / cLs) * smoothstep(crh - 0.02, crh + 0.02, r)
               * smoothstep(1.06, 1.16, r) * (1.0 - smoothstep(2.1, 2.6, r));
    float cI = g2(cperp / cw) * cseg * step(0.25, cC);
    col += mix(uC2, vec3(1.0), 0.5) * cI * (0.3 + 0.9 * charge) * 1.1 * uTune.z;
    col += mix(uC1, vec3(1.0), 0.3) * g2((r - 1.07) / 0.03) * charge * charge * 0.7 * uTune.z;
  }

  // --- Aura tepi avatar: pendar + tiga sorot angin berputar ---
  {
    float rimN = 0.6 + 0.8 * vnp(vec2(ang / 6.2831853 * 24.0 - uTime * 0.5, r * 3.0), 24.0);
    float act = 0.22 + 0.6 * gust + 2.0 * uMisc.w;
    col += mix(uC1, vec3(1.0), 0.4) * g2((r - 1.07) / 0.035) * act * rimN * uTune.z;
    col += uC1 * g2((r - 1.07) / 0.16) * (0.10 + 0.30 * gust) * uTune.z;
    // Mahkota sinar radial saat benturan.
    float rayN = vnp(vec2(ang / 6.2831853 * 30.0 - flow * 0.15, 0.5), 30.0)
               * vnp(vec2(ang / 6.2831853 * 47.0 + 5.0, 1.5), 47.0);
    float rays = smoothstep(0.18, 0.50, rayN);
    col += mix(uC2, vec3(1.0), 0.6) * rays * exp(-max(r - 1.05, 0.0) * 2.8) * smoothstep(1.03, 1.09, r)
         * (uMisc.w + 0.12 * gust) * 1.6 * uTune2.z;
    for (int k = 0; k < 3; k++) {
      float fk = float(k);
      float sgn = k == 1 ? -1.0 : 1.0;
      float a0 = flow * (0.9 + 0.35 * fk) * sgn * 0.8 + fk * 2.094;
      float behind = mod((a0 - ang) * sgn, 6.2831853);
      float tailR = exp(-behind * 2.6) + exp(-behind * behind * 700.0) * 1.6;
      float band = g2((r - 1.07 - 0.012 * fk) / (0.030 + 0.010 * fk));
      col += mix(mix(uC2, vec3(1.0), 0.5), uC1, fk * 0.25) * tailR * band * (0.35 + 0.6 * gust + 0.6 * uMisc.z) * uTune.z;
    }
  }

  // --- Cincin orbit ---
  for (int i = 0; i < ${NR}; i++) {
    ring(p, r, uRg0[i], uRg1[i], uRg2[i], col);
  }

  // --- Pecahan angin yang membuntuti kepala cincin ---
  for (int i = 0; i < ${NSH}; i++) {
    vec4 a = uSh0[i];
    vec4 b = uSh1[i];
    if (b.x <= 0.001) continue;
    vec2 dd = p - a.xy;
    if (dot(dd, dd) > 0.25) continue;
    float cs = cos(a.z), sn = sin(a.z);
    vec2 q = vec2(cs * dd.x + sn * dd.y, -sn * dd.x + cs * dd.y);
    float L = a.w * 1.15;
    float sd = max(length(q) - L, -(length(q + vec2(L * 0.42, 0.0)) - L * 0.90));
    float body = 1.0 - smoothstep(-uPx, uPx * 1.5, sd);
    float glow = exp(-max(sd, 0.0) / (L * 0.55)) * 0.45;
    float tr = exp(-max(-q.x, 0.0) / (L * 2.6)) * g2(q.y / (L * 0.16)) * step(0.0, -q.x) * 0.6;
    vec3 sc = mix(uC1, uC3, b.y);
    col += (mix(sc, vec3(1.0), 0.75) * body * 1.4 + sc * (glow + tr)) * b.x * uTune.w;
  }

  // --- SLASH: bilah angin menyapu foto ---
  for (int k = 0; k < 2; k++) {
    vec4 S = uSlash[k];
    slashFx(p, S, 1.0, true, col);
    // Bayangan susulan: salinan redup yang tertinggal sedikit dan agak berputar.
    vec4 E = vec4(S.x - 0.07, S.y + 0.05, S.z * 0.9, S.w);
    slashFx(p, E, 0.35, false, col);
  }

  // --- Gelombang kejut: muka gelombang pecah jadi busur udara + garis kecepatan ke dalam ---
  for (int k = 0; k < 2; k++) {
    vec4 pz = uPulse[k];
    if (pz.y <= 0.002) continue;
    float fk = float(k);
    float wob = r + 0.015 * sin(ang * 5.0 + uTime * 3.0 + fk * 2.0);
    float fragN = vnp(vec2(ang / 6.2831853 * 40.0 + fk * 3.0 - uTime * 0.6, pz.x * 6.0), 40.0);
    float arcs = 0.35 + 0.95 * smoothstep(0.30, 0.62, fragN);
    float front = g2((wob - pz.x) / pz.z) * arcs;
    float outer = g2((wob - pz.x - pz.z * 2.2) / (pz.z * 1.6)) * 0.25;
    float spokeN = vnp(vec2(ang / 6.2831853 * 90.0 + fk * 7.0, r * 2.0), 90.0);
    float spokes = smoothstep(0.62, 0.90, spokeN) * exp(-max(pz.x - r, 0.0) / 0.28) * step(r, pz.x) * smoothstep(1.0, 1.2, r);
    float tailP = exp(-max(pz.x - r, 0.0) / 0.35) * step(r, pz.x) * smoothstep(1.0, 1.2, r);
    col += mix(uC1, vec3(1.0), 0.55) * (front * 1.3 + outer + tailP * 0.28) * pz.y * uTune.z;
    float frA = g2((wob - pz.x + 0.022) / pz.z) * arcs;
    float frB = g2((wob - pz.x - 0.022) / pz.z) * arcs;
    col += (uC3 * frA + uC2 * frB) * 0.55 * pz.y * uTune.z;
    col += mix(uC2, vec3(1.0), 0.35) * spokes * 0.8 * pz.y * uTune.z;
  }

  float edgeFade = 1.0 - smoothstep(2.30, 2.58, max(abs(p.x), abs(p.y)));
  col *= edgeFade;

  // Tone mapping lembut + dither tipis supaya glow tidak berpita.
  col = 1.0 - exp(-col * uTune.x);
  // Inti yang sangat panas digeser ke putih murni.
  float hot = max(col.r, max(col.g, col.b));
  col = mix(col, vec3(hot), smoothstep(0.6, 1.0, hot) * 0.4);
  float mx0 = max(col.r, max(col.g, col.b));
  col += (h21(gl_FragCoord.xy + uTime * 37.0) - 0.5) * 0.012 * smoothstep(0.0, 0.03, mx0);
  col = max(col, 0.0);

  float aOut = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  fragColor = vec4(min(col, vec3(aOut)), aOut);
}`;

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

type RingSpec = {
  R: number;
  /** Skala sumbu pendek elips (cos kemiringan). */
  c0: number;
  /** Sudut sumbu panjang dan laju presesinya. */
  a0: number;
  wa: number;
  th0: number;
  /** Laju putar kepala (rad per detik waktu aliran). */
  spin: number;
  sg: number;
  fs: number;
  w: number;
  bright: number;
  Lt: number;
  hue: number;
  seed: number;
};

const RINGS: RingSpec[] = [
  { R: 1.38, c0: 0.34, a0: 0.25, wa: 0.22, th0: 0.4, spin: 1.1, sg: 1, fs: 1, w: 0.034, bright: 1.0, Lt: 1.6, hue: 0.1, seed: 1.3 },
  { R: 1.72, c0: 0.46, a0: -0.9, wa: -0.17, th0: 2.6, spin: 0.85, sg: -1, fs: -1, w: 0.032, bright: 0.9, Lt: 1.9, hue: 0.45, seed: 4.7 },
  { R: 2.02, c0: 0.28, a0: 1.5, wa: 0.14, th0: 4.4, spin: 1.4, sg: 1, fs: 1, w: 0.036, bright: 0.8, Lt: 2.1, hue: 0.8, seed: 8.2 },
  { R: 1.55, c0: 0.62, a0: 2.4, wa: -0.26, th0: 5.5, spin: 0.7, sg: -1, fs: 1, w: 0.03, bright: 0.75, Lt: 1.4, hue: 0.3, seed: 11.9 },
];

/** Kekuatan hembusan 0..1, berulang tiap GUST_CYCLE detik. */
const gustAt = (tt: number) => {
  const g = tt % GUST_CYCLE;
  return smooth(0.2, 0.7, g) * (1 - smooth(1.4, 2.4, g));
};

type GlState = {
  gl: WebGL2RenderingContext;
  prog: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null>;
  vao: WebGLVertexArrayObject | null;
};

function createGL(canvas: HTMLCanvasElement): GlState | null {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const mk = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("[WindCyclone] shader gagal:", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = mk(gl.VERTEX_SHADER, VS);
  const fs = mk(gl.FRAGMENT_SHADER, FS);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("[WindCyclone] link gagal:", gl.getProgramInfoLog(prog));
    return null;
  }
  const loc = (name: string) => gl.getUniformLocation(prog, name);
  const u: Record<string, WebGLUniformLocation | null> = {
    uC1: loc("uC1"),
    uC2: loc("uC2"),
    uC3: loc("uC3"),
    uTime: loc("uTime"),
    uPx: loc("uPx"),
    uMisc: loc("uMisc"),
    uSlash: loc("uSlash[0]"),
    uTune: loc("uTune"),
    uTune2: loc("uTune2"),
    uDense: loc("uDense"),
    uRg0: loc("uRg0[0]"),
    uRg1: loc("uRg1[0]"),
    uRg2: loc("uRg2[0]"),
    uSh0: loc("uSh0[0]"),
    uSh1: loc("uSh1[0]"),
    uPulse: loc("uPulse[0]"),
  };
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  return { gl, prog, u, vao };
}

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

  useEffect(() => {
    if (compact) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wrap = wrapRef.current;
    const canvas = cvRef.current;
    if (!wrap || !canvas) return;
    const state = createGL(canvas);
    if (!state) return;
    const { gl, prog, u } = state;

    const rgb = colors.map(parseRgb);
    const dense = tierIndex >= 13;
    const nRings = dense ? 4 : 3;
    const RG0 = new Float32Array(NR * 4);
    const RG1 = new Float32Array(NR * 4);
    const RG2 = new Float32Array(NR * 4);
    const SH0 = new Float32Array(NSH * 4);
    const SH1 = new Float32Array(NSH * 4);
    const PZ = new Float32Array(8);
    const SL = new Float32Array(8);
    let size = 0;
    let dpr = 1;
    let visible = true;
    let t = 0;
    // Waktu aliran diintegralkan (bukan t * kecepatan) supaya gust tidak membuat gerakan melompat.
    let flow = 0;
    let last = performance.now();
    let raf = 0;
    let cleared = false;

    const resize = () => {
      const box = Math.max(1, wrap.clientWidth || 1);
      dpr = Math.min(2, window.devicePixelRatio || 1) * getRenderScale();
      const px = Math.max(1, Math.round(box * SPAN * dpr));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = canvas.height = px;
      }
      size = px;
    };

    const draw = () => {
      if (!size) return;
      const gust = gustAt(t);
      const g = t % GUST_CYCLE;
      const cyc = Math.floor(t / GUST_CYCLE);

      // CHARGE: menarik napas sebelum hembusan, lepas cepat tepat setelah siklus berganti.
      const charge = Math.max(smooth(3.35, 4.18, g), 1 - smooth(0, 0.12, g));

      // SLASH: tier 13 = dua sabetan bersilang, tier lain satu.
      const defs = dense ? [0.14, 0.36] : [0.14];
      let flash = 0;
      for (let k = 0; k < 2; k++) {
        const o = k * 4;
        const pr = k < defs.length ? (g - defs[k]) / 0.66 : -1;
        if (pr < 0 || pr > 1) {
          SL[o] = -1;
          SL[o + 1] = 0;
          SL[o + 2] = 0;
          SL[o + 3] = 0;
          continue;
        }
        const base = -0.75 + 1.5 * hash1(cyc + 0.5);
        const bendMag = 0.7 + 0.5 * hash1(cyc + 3.3);
        const flip = cyc % 2 ? Math.PI : 0;
        SL[o] = pr;
        SL[o + 1] = (k === 0 ? base : -base + 0.25) + flip;
        SL[o + 2] = k === 0 ? bendMag : -bendMag;
        SL[o + 3] = dense ? 1 : 0.85;
        flash = Math.max(flash, Math.exp(-(((pr - 0.22) / 0.16) ** 2)));
      }

      for (let i = 0; i < NR; i++) {
        const rg = RINGS[i];
        const on = i < nRings;
        const k = i * 4;
        const al = rg.a0 + rg.wa * t;
        const c = rg.c0 + 0.07 * Math.sin(t * 0.6 + i * 1.7);
        const thH = rg.th0 + rg.sg * rg.spin * flow;
        const Rr = rg.R * (1 - 0.055 * charge + 0.035 * gust);
        RG0[k] = Rr;
        RG0[k + 1] = c;
        RG0[k + 2] = al;
        RG0[k + 3] = thH;
        RG1[k] = rg.sg;
        RG1[k + 1] = rg.w;
        RG1[k + 2] = on ? rg.bright * (1 + 0.6 * gust + 0.5 * flash - 0.3 * charge) : 0;
        RG1[k + 3] = rg.seed;
        RG2[k] = rg.fs;
        RG2[k + 1] = rg.Lt;
        RG2[k + 2] = rg.hue;
        RG2[k + 3] = 0;

        // Pecahan angin: membuntuti kepala cincin, melayang sedikit naik turun.
        const ca = Math.cos(al);
        const sa = Math.sin(al);
        for (let s = 0; s < PER_RING; s++) {
          const idx = (i * PER_RING + s) * 4;
          if (!on || (!dense && s >= 3)) {
            SH1[idx] = 0;
            continue;
          }
          const th = thH - rg.sg * (0.32 + 0.44 * s + 0.06 * Math.sin(t * 2 + s * 2 + i));
          const ro = 1 + 0.05 * Math.sin(t * 2.3 + s * 2.1 + i * 1.3);
          const sx = Rr * ro * Math.cos(th);
          const sy = Rr * ro * Math.sin(th) * c;
          const x = sx * ca - sy * sa;
          const y = sx * sa + sy * ca;
          const dsx = -Rr * Math.sin(th) * rg.sg;
          const dsy = Rr * c * Math.cos(th) * rg.sg;
          const tx = dsx * ca - dsy * sa;
          const ty = dsx * sa + dsy * ca;
          const fr = Math.sin(th) * rg.fs;
          const vis = smooth(-0.2, 0.2, fr);
          const backA = 0.5 * smooth(0.98, 1.05, Math.hypot(x, y));
          const alpha = (backA + (1 - backA) * vis) * (1 - s * 0.14) * (1 + 0.6 * gust);
          SH0[idx] = x;
          SH0[idx + 1] = y;
          SH0[idx + 2] = Math.atan2(ty, tx);
          SH0[idx + 3] = (0.12 + 0.03 * (s % 2)) * (0.85 + 0.3 * Math.max(0, fr));
          SH1[idx] = alpha;
          SH1[idx + 1] = (rg.hue + s * 0.13) % 1;
          SH1[idx + 2] = 0;
          SH1[idx + 3] = 0;
        }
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

      gl.viewport(0, 0, size, size);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindVertexArray(state.vao);
      gl.uniform3f(u.uC1, rgb[0][0], rgb[0][1], rgb[0][2]);
      gl.uniform3f(u.uC2, rgb[1][0], rgb[1][1], rgb[1][2]);
      gl.uniform3f(u.uC3, rgb[2][0], rgb[2][1], rgb[2][2]);
      gl.uniform1f(u.uTime, t);
      gl.uniform1f(u.uPx, (2 * SPAN) / size);
      gl.uniform4f(u.uMisc, flow, gust, charge, flash);
      gl.uniform4fv(u.uSlash, SL);
      gl.uniform4f(u.uTune, TUNE[0], TUNE[1], TUNE[2], TUNE[3]);
      gl.uniform4f(u.uTune2, TUNE2[0], TUNE2[1], TUNE2[2], TUNE2[3]);
      gl.uniform1f(u.uDense, dense ? 1 : 0);
      gl.uniform4fv(u.uRg0, RG0);
      gl.uniform4fv(u.uRg1, RG1);
      gl.uniform4fv(u.uRg2, RG2);
      gl.uniform4fv(u.uSh0, SH0);
      gl.uniform4fv(u.uSh1, SH1);
      gl.uniform4fv(u.uPulse, PZ);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const still = !!wrap.closest(".rf-still");
      if (still || !visible) {
        if (!cleared) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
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
    });
    io.observe(wrap);
    resize();
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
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