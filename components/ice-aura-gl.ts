/**
 * Aura angin WebGL2 untuk sisi Angin (IceFrame).
 *
 * Konsep: pusaran angin (vortex) yang berputar mengelilingi bingkai avatar.
 *   COMMON     : Lengan spiral 3 arah + komet es pertama.
 *   UNCOMMON   : + lengan spiral balik 5 arah, angin salju, medan kilau bintang.
 *   RARE       : + pita luar 8 arah, konstelasi 4 berlian es mengorbit, komet bertambah.
 *   EPIC       : + aurora es, 6 berlian, komet makin banyak.
 *   MYTHIC     : + 8 berlian, cincin gelombang kejut kedua, pusaran paling rapat.
 *   LEGENDARY  : + cangkang badai luar, tiga petir es, kandang rasi berlian, dua komet raksasa, tiga gelombang kejut.
 *
 * Pipeline:
 *  1. Scene pass  -> MRT: warna (RGBA16F bila didukung) + mask cahaya HDR.
 *  2. Partikel    -> instanced: salju, kilau bintang, pecahan es kecil.
 *  3. Bright pass -> downsample + threshold ke 1/4 resolusi.
 *  4. Bloom       -> blur 1/4 dan 1/8 resolusi.
 *  5. Composite   -> dispersi prisma radial, riak lensa saat denyut, tonemap.
 *
 * UPGRADE v2:
 *  - Lengan spiral di-warp noise (angin bergolak, bukan sinus kaku) + sorot cahaya berputar di lengan.
 *  - Garis angin ala anime: busur tipis meruncing, lajur dalam berputar lebih cepat.
 *  - Tepi cincin kristalin (bergerigi halus), bukan lingkaran mulus.
 *  - Duri embun: retakan beku merekah keluar dari cincin tiap denyut (rare+).
 *  - Legendary: cincin rune es dengan tanda ukur dan sorot cahaya menyapu.
 *
 * Koordinat scene: q = v * 2.6 + (0, 0.4); 1.0 = jari-jari bingkai avatar.
 */

export type IceGLFrame = {
  /** Tiga warna "rgb" 0..1: utama, aksen, panas. */
  rgb: number[][];
  /** Waktu animasi (detik, sudah dikali kecepatan). */
  t: number;
  /** Kekuatan aura (0..2). */
  power: number;
  /** 0..1, variasi halus di dalam rarity yang sama. */
  grade: number;
  /** 0..6 = polos, common, uncommon, rare, epic, mythic, legendary. */
  rarity: number;
  /** Indeks tier 0..13; memilih variasi bentuk di dalam rarity. */
  variant: number;
  /** Palet berputar warna. */
  prism: boolean;
  /** Jumlah partikel instanced. */
  particles: number;
  /** 0..1 denyut beku (lahir = 1, meluruh kubik ke 0). */
  pulse: number;
};

const SPAN = 2.6;

const FULL_VS = `#version 300 es
precision highp float;
out vec2 v;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  v = p * 2.0 - 1.0;
  gl_Position = vec4(v, 0.0, 1.0);
}`;

const SCENE_FS = `#version 300 es
precision highp float;
in vec2 v;
layout(location = 0) out vec4 oCol;
layout(location = 1) out vec4 oBright;

uniform vec3 uC1, uC2, uC3;
uniform float uTime, uPower, uGrade, uPrism, uRarity, uVariant, uPulse, uPx;

#define PI 3.14159265359
#define TAU 6.28318530718
const float SPAN = ${SPAN.toFixed(2)};

float PX;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  return 0.533 * noise(p) + 0.267 * noise(p * 2.03 + 3.1) + 0.133 * noise(p * 4.01 + 7.7) + 0.067 * noise(p * 8.05 + 1.3);
}
// Noise periodik di sumbu x (untuk sudut): tanpa jahitan di +-PI.
float pnoise(vec2 p, float per) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, per), x1 = mod(i.x + 1.0, per);
  float a = hash21(vec2(x0, i.y));
  float b = hash21(vec2(x1, i.y));
  float c = hash21(vec2(x0, i.y + 1.0));
  float d = hash21(vec2(x1, i.y + 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
vec3 hueRot(vec3 c, float a) {
  const vec3 k = vec3(0.57735027);
  float ca = cos(a), sa = sin(a);
  return c * ca + cross(k, c) * sa + k * dot(k, c) * (1.0 - ca);
}
float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
float sdCapsule(vec2 p, vec2 a, vec2 b, float r) {
  return sdSeg(p, a, b) - r;
}
float sdEll(vec2 p, vec2 r) {
  return (length(p / r) - 1.0) * min(r.x, r.y);
}

// Pita lengan spiral (vortex es). N = jumlah lengan, spin = kecepatan putar (rad/detik),
// pitch = kelengkungan spiral, sharp = ketajaman inti pita.
float spiralArm(vec2 q, float N, float spin, float pitch, float sharp, float t, float seed, float warp) {
  float r = length(q);
  float ang = atan(q.y, q.x);
  float ph = ang - spin + log(max(r, 0.25)) * pitch + warp * 2.0 / N;
  float s = 0.5 + 0.5 * sin(ph * N);
  float band = pow(max(s, 0.0), 2.2);
  float core = pow(max(s, 0.0), max(sharp, 1.0));
  float radial = smoothstep(1.00, 1.12, r) * (1.0 - smoothstep(1.95, 2.50, r));
  float flow = 0.65 + 0.35 * sin(log(max(r, 0.25)) * 6.5 - t * 4.5 + seed * 6.283);
  float beam = 0.72 + 0.50 * pow(0.5 + 0.5 * cos(ang - t * 0.8 - seed * 6.283), 3.0);
  return (band * 0.45 + core) * radial * flow * beam;
}

// Komet es: kepala terang dengan ekor memanjang di belakang arah orbit.
// dir = +1 bila sudut kepala bertambah (berputar berlawanan jarum jam layar).
float comet(vec2 q, float headAng, float rr, float tailLen, float dir, float width) {
  float r = length(q);
  float ang = atan(q.y, q.x);
  float behind = mod((headAng - ang) * dir, TAU);
  float radial = exp(-pow((r - rr) / width, 2.0));
  float tail = exp(-behind * tailLen);
  float head = exp(-behind * behind * 1600.0) * 1.6 + exp(-behind * behind * 120.0) * 0.5;
  return radial * max(tail * 0.9 + head, 0.0);
}

float fbm2(vec2 p) {
  return 0.65 * noise(p) + 0.35 * noise(p * 2.07 + 5.2);
}

// Garis angin ala anime: busur tipis meruncing yang melesat mengitari pusaran.
// Lajur dalam berputar lebih cepat (seperti pusaran sungguhan).
float windStreaks(vec2 q, float t, float rar) {
  float r = length(q);
  float ang = atan(q.y, q.x);
  const float LW = 0.10;
  float u = (r - 1.10) / LW;
  if (u < 0.0 || u >= 9.0) return 0.0;
  float lane = floor(u);
  float lc = (fract(u) - 0.5) * LW;
  float h1 = hash11(lane * 1.713 + 3.1);
  float h2 = hash11(lane * 5.311 + 1.3);
  float h3 = hash11(lane * 9.173 + 7.7);
  float on = step(h2, 0.22 + 0.10 * rar);
  float dir = h1 > 0.5 ? 1.0 : -1.0;
  float rr = 1.10 + (lane + 0.5) * LW;
  float head = t * dir * (1.4 + 1.8 * h3) / (0.55 + rr * 0.6) + h1 * TAU;
  float behind = mod((head - ang) * dir, TAU);
  float len = 0.7 + 2.0 * h3;
  float k = clamp(1.0 - behind / len, 0.0, 1.0);
  float taper = pow(k, 1.7);
  float sig = max(0.012 + 0.022 * taper, PX * 0.9);
  float line = exp(-pow(lc / sig, 2.0));
  float tip = exp(-behind * behind * 260.0) * 0.9;
  float fade = smoothstep(1.06, 1.20, r) * (1.0 - smoothstep(1.80, 2.10, r));
  return line * (taper * 0.85 + tip) * on * fade;
}

// Berlian es berfaset untuk konstelasi yang mengorbit.
// p = koordinat lokal (x sepanjang orbit, y radial), w/h = setengah lebar/tebal.
float diamond(vec2 p, float w, float h) {
  vec2 a = abs(p);
  float d = a.x / w + a.y / h;
  float inside = 1.0 - smoothstep(0.82, 1.0, d);
  float rim = exp(-pow((d - 0.92) / 0.10, 2.0));
  float facet = p.y > 0.0 ? 1.0 : 0.55;
  return inside * facet * 0.85 + rim * 0.9;
}

void main() {
  PX = uPx;
  vec2 q = v * SPAN + vec2(0.0, 0.40);
  float t = uTime;
  float r = length(q);
  float ang = atan(q.y, q.x);
  float rar = clamp(uRarity, 0.0, 6.0);
  float tier = clamp(uVariant, 1.0, 13.0);
  float pulse = clamp(uPulse, 0.0, 1.0);
  float shockPh = 1.0 - pow(max(pulse, 0.0001), 0.3333);
  pulse *= smoothstep(0.0, 0.12, shockPh);

  float w1 = smoothstep(0.55, 0.95, rar); // common+
  float w2 = smoothstep(1.55, 1.95, rar); // uncommon+
  float w3 = smoothstep(2.55, 2.95, rar); // rare+
  float w4 = smoothstep(3.55, 3.95, rar); // epic+
  float w5 = smoothstep(4.55, 4.95, rar); // mythic+
  float w6 = smoothstep(5.55, 5.95, rar); // legendary
  float commonAmt = w1 * (1.0 - w2);
  float snowAmt = w2 * (1.0 - w4);
  float rareBoost = w3;
  float epicAmt = w4 * (1.0 - w5);
  float mythAmt = w5 * (1.0 - w6);
  float legAmt = w6;

  vec3 p1 = uC1, p2 = uC2, p3 = uC3;
  if (uPrism > 0.5) {
    float ph = t * 0.12 + r * 0.08 + ang * 0.02;
    p1 = hueRot(uC1, ph);
    p2 = hueRot(uC2, ph + 0.35);
    p3 = mix(uC3, hueRot(uC3, ph + 0.20), 0.35);
  }
  vec3 iceWhite = mix(p3, vec3(1.0), 0.82);
  vec3 iceBlue = mix(p1, p2, 0.55);
  vec3 aur1 = mix(p2, vec3(0.36, 1.0, 0.76), 0.58);
  vec3 aur2 = mix(p1, vec3(0.62, 0.46, 1.0), 0.52);

  // ---------- Latar: kabut es tipis di belakang bingkai ----------
  float veil = smoothstep(0.94, 1.02, r) * (1.0 - smoothstep(1.55, 2.42, r));
  vec2 vq = rot2(0.55 * sin(t * 0.35)) * q;
  float cloud = fbm(rot2(-t * 0.12) * vq * 1.4 + vec2(0.0, t * 0.12));
  vec3 veilCol = vec3(0.006, 0.017, 0.040) + p1 * (0.030 + 0.070 * cloud) + p2 * 0.020;
  float veilA = veil * (0.52 + 0.08 * w2);
  vec3 emit = vec3(0.0);

  // ---------- Cincin dasar (semua rarity) ----------
  float rimX = r - 1.02 + (pnoise(vec2(ang / TAU * 36.0, t * 0.35), 36.0) - 0.5) * 0.010 * (0.4 + 0.6 * w3);
  float rimCore = exp(-rimX * rimX * 900.0);
  float rimGlow = exp(-max(rimX, 0.0) * 4.5) * smoothstep(0.94, 1.02, r);
  float sweep1 = pow(max(0.0, cos(ang - t * 1.15)), 22.0) * exp(-pow((r - 1.02) / 0.028, 2.0));
  float sweep2 = pow(max(0.0, cos(ang + PI * 0.75 - t * 0.72)), 16.0) * exp(-pow((r - 1.02) / 0.036, 2.0)) * 0.65;
  float rays = pow(max(0.0, cos(ang * 12.0 - t * 0.9 + sin(r * 8.0 - t * 2.0) * 0.6)), 6.0)
             * exp(-max(r - 1.02, 0.0) * 1.9) * smoothstep(1.0, 1.06, r) * (1.0 - smoothstep(1.9, 2.3, r));
  vec3 rimCol = mix(p1, p2, 0.45 + 0.35 * sin(ang * 3.0 - t * 1.1));
  emit += rimCol * (rimCore * 0.60 + rimGlow * 0.22 + rays * 0.55 * w4);
  emit += iceWhite * (rimCore * 0.75 + (sweep1 + sweep2) * 1.35);

  // ---------- Aurora tipis untuk epic ke atas ----------
  float curtainAmt = w4 * 0.35 + w5 * 0.35 + w6 * 0.30;
  if (curtainAmt > 0.002) {
    float an = ang / TAU;
    float n1 = pnoise(vec2(an * 7.0 + t * 0.16, r * 0.7 - t * 0.20), 7.0);
    float n2 = pnoise(vec2(an * 15.0 - t * 0.22, r * 1.1 + t * 0.15), 15.0);
    float cur = pow(smoothstep(0.30, 0.84, n1 * 0.65 + n2 * 0.35), 1.6);
    float castMask = exp(-max(r - 1.12, 0.0) * 1.5) * smoothstep(1.03, 1.20, r) * (1.0 - smoothstep(2.05, 2.42, r));
    vec3 ac = mix(aur1, aur2, smoothstep(1.15, 2.35, r));
    emit += ac * cur * castMask * (1.0 + 0.42 * sin(ang * 4.0 + t * 1.6 + r * 5.0 - t * 2.0)) * curtainAmt * 1.45;
  }

  // ================= VORTEX ES: lapisan menurut rarity =================
  float an = ang / TAU;
  float fine = clamp(uGrade, 0.0, 1.0);
  // Medan turbulensi untuk membengkokkan lengan spiral (aliran angin organik).
  float warp = fbm2(rot2(t * 0.10) * q * 1.5 + vec2(t * 0.25, -t * 0.18)) - 0.5;

  // 1) Lengan spiral utama (3 arah, berputar cepat): semua rarity.
  float armA = spiralArm(q, 3.0, t * 1.20, 2.35 + 0.35 * fine, 9.0, t, 0.13, warp);
  float armAg = pow(max(armA, 0.0), 1.6);
  emit += (mix(iceBlue, p2, 0.45) * armA * 0.85 + iceWhite * armAg * 0.75) * w1 * (0.48 + 0.09 * rar);

  // 2) Lengan spiral balik (5 arah): uncommon ke atas.
  float armB = spiralArm(q, 5.0, -t * 0.95, -1.95 - 0.30 * fine, 15.0, t, 0.47, warp * 0.8);
  emit += (mix(p2, iceWhite, 0.35) * armB * 0.72 + p3 * pow(max(armB, 0.0), 2.4) * 0.90) * w2 * (0.34 + 0.08 * rar);

  // 3) Pita luar tipis (8 arah): rare ke atas.
  float armC = spiralArm(q, 8.0, t * 0.55, 3.10, 24.0, t, 0.83, warp * 1.3);
  emit += mix(iceWhite, p3, 0.45) * armC * 0.80 * w3 * (0.42 + 0.08 * rar);

  // 4) Angin salju berputar dekat bingkai.
  float gustMask = exp(-pow((r - 1.34 - 0.10 * sin(ang * 3.0 + t * 2.4)) / 0.17, 2.0)) * smoothstep(1.02, 1.12, r);
  float gust = pnoise(vec2(an * 12.0 + t * 0.55 + r * 1.4, r * 5.0 - t * 1.2), 12.0);
  gust = pow(smoothstep(0.34, 0.92, gust), 2.0);
  emit += mix(p2, iceWhite, 0.45) * gust * gustMask * (0.50 + 0.14 * rar) * w2 * 0.72;

  // 4b) Garis angin meruncing.
  float streak = windStreaks(q, t, rar);
  emit += mix(iceWhite, p2, 0.40) * streak * w1 * (0.55 + 0.10 * rar);

  // 5) Komet es mengorbit cepat dengan ekor panjang.
  float cometCount = rar + w6 * 2.0;
  for (int k = 0; k < 8; k++) {
    float fk = float(k);
    float gate = smoothstep(fk + 0.5, fk + 1.0, cometCount);
    float h1 = fract(sin(fk * 12.9898 + 4.1) * 43758.5453);
    float h2 = fract(sin(fk * 78.233 + 1.7) * 43758.5453);
    float h3 = fract(sin(fk * 39.425 + 5.3) * 43758.5453);
    float odd = mod(fk, 2.0);
    float sgn = odd < 0.5 ? 1.0 : -1.0;
    float a0 = t * (1.15 + 0.65 * h1) * sgn + fk * 2.399 + 0.5;
    float rr = 1.26 + 0.95 * h2 + 0.06 * sin(t * 1.9 + fk * 2.1);
    float cv = comet(q, a0, rr, 6.0 + 3.0 * h3, sgn, 0.034 + 0.020 * h3);
    vec3 ccol = mix(iceWhite, odd < 0.5 ? p2 : p3, 0.30);
    emit += ccol * cv * 1.30 * gate * w1;
  }

  // 6) Konstelasi berlian es mengorbit (rare ke atas).
  if (w3 > 0.002) {
    float diaCount = 4.0 + w4 * 2.0 + w5 * 2.0;
    float diaSpin = t * 0.85;
    for (int k = 0; k < 8; k++) {
      float fk = float(k);
      float gateD = smoothstep(fk + 0.5, fk + 1.0, diaCount);
      float da = diaSpin + fk * TAU / 8.0 + 0.2;
      float drr = 1.72 + 0.10 * sin(t * 1.8 + fk * 1.4) + 0.05 * w5;
      vec2 dpos = vec2(cos(da), sin(da)) * drr;
      vec2 dd = q - dpos;
      float tiltA = da + PI * 0.5;
      float ca = cos(tiltA), sa = sin(tiltA);
      vec2 dl = vec2(ca * dd.x + sa * dd.y, -sa * dd.x + ca * dd.y);
      float dm = diamond(dl, 0.095 + 0.030 * w6, 0.045 + 0.018 * w6);
      float dtw = 0.68 + 0.32 * sin(t * 5.0 + fk * 1.7);
      emit += mix(iceWhite, p3, 0.35) * dm * dtw * 1.05 * gateD * w3;
    }
  }

  // 7) Medan kilau bintang yang berputar pelan dan berkelap-kelip.
  if (w2 > 0.002) {
    vec2 sq = rot2(t * 0.28) * q * 16.0;
    vec2 cell = floor(sq);
    vec2 cf = fract(sq) - 0.5;
    float sh = hash21(cell);
    float adx = abs(cf.x), ady = abs(cf.y);
    float twk = pow(max(0.0, sin(t * (2.2 + sh * 3.5) + sh * 40.0)), 6.0);
    float star = (exp(-dot(cf, cf) * 26.0) + exp(-adx * ady * 90.0) * exp(-dot(cf, cf) * 9.0) * 0.7) * step(0.62, sh) * twk;
    float sMask = smoothstep(1.08, 1.20, r) * (1.0 - smoothstep(2.10, 2.44, r));
    emit += iceWhite * star * sMask * 1.10 * w2 * (1.0 + 0.45 * w4);
  }

  // ================= LEGENDARY: lapisan khusus paling atas =================
  if (w6 > 0.002) {
    // 1) Cangkang badai luar: dua lengan lebar berputar berlawanan arah.
    float phO = ang + t * 0.48 - log(max(r, 0.25)) * 3.40;
    float sO = 0.5 + 0.5 * sin(phO * 2.0);
    float bandO = pow(max(sO, 0.0), 5.0);
    float radO = smoothstep(1.55, 1.80, r) * (1.0 - smoothstep(2.05, 2.45, r));
    float flowO = 0.65 + 0.35 * sin(ang * 2.0 + r * 9.0 + t * 3.2);
    emit += mix(mix(p2, p3, 0.5), iceWhite, 0.20) * bandO * radO * flowO * 0.80 * w6;

    // 2) Tiga petir es melingkar dengan kepala terang dan ekor berkelok.
    for (int k = 0; k < 3; k++) {
      float fk = float(k);
      float sgn = (k == 1) ? -1.0 : 1.0;
      float spd = (k == 0) ? 1.55 : (k == 1 ? 1.95 : 1.10);
      float headA = t * spd * sgn + fk * 2.094 + 0.7;
      float dAng = mod((headA - ang) * sgn, TAU);
      float fade = clamp(1.0 - dAng / 1.15, 0.0, 1.0);
      float jag = pnoise(vec2(an * 9.0 + fk * 3.0, t * 3.2 + fk * 5.0), 9.0) - 0.5;
      float jag2 = pnoise(vec2(an * 23.0 + fk * 7.0, t * 4.6 + fk * 2.0), 23.0) - 0.5;
      float rrL = 1.50 + 0.17 * fk + 0.17 * jag + 0.07 * jag2;
      float lineL = exp(-pow((r - rrL) / 0.024, 2.0)) + exp(-pow((r - rrL) / 0.080, 2.0)) * 0.22;
      emit += mix(mix(p3, p2, 0.35), iceWhite, 0.26) * lineL * fade * fade * 1.40 * w6;
      vec2 hp = vec2(cos(headA), sin(headA)) * (1.50 + 0.17 * fk);
      float hb = exp(-dot(q - hp, q - hp) / (0.0012 + PX * PX * 2.0));
      emit += iceWhite * hb * 1.15 * w6;
    }

    // 3) Garis rasi bintang: delapan berlian dihubungkan jadi kandang kristal berputar.
    float cageSpin = t * 0.85;
    for (int k = 0; k < 8; k++) {
      float fk = float(k);
      float a1 = cageSpin + fk * TAU / 8.0 + 0.2;
      float a2 = a1 + TAU / 8.0;
      float r1 = 1.72 + 0.10 * sin(t * 1.8 + fk * 1.4) + 0.05;
      float r2 = 1.72 + 0.10 * sin(t * 1.8 + (fk + 1.0) * 1.4) + 0.05;
      vec2 p1v = vec2(cos(a1), sin(a1)) * r1;
      vec2 p2v = vec2(cos(a2), sin(a2)) * r2;
      float dseg = sdSeg(q, p1v, p2v);
      float lineC = (exp(-pow(dseg / 0.017, 2.0)) + exp(-pow(dseg / 0.070, 2.0)) * 0.22) * (0.50 + 0.35 * sin(t * 6.5 + fk * 2.0));
      emit += mix(mix(p2, p3, 0.5), iceWhite, 0.25) * lineC * 1.10 * w6;
    }

    // 3b) Cincin rune es: tanda ukur berputar pelan, sorot cahaya menyapu.
    {
      const float RN = 48.0;
      float ru = (ang - t * 0.16) / TAU * RN;
      float rid = floor(ru);
      float rf = fract(ru);
      float isLong = step(mod(rid, 4.0), 0.5);
      float ext = mix(0.040, 0.095, isLong);
      float rdx = r - 1.95;
      float tk = (1.0 - smoothstep(0.07, 0.14, abs(rf - 0.5))) * (1.0 - smoothstep(ext - 0.012, ext, abs(rdx)));
      float beam2 = pow(max(0.0, cos(ang - t * 1.3)), 10.0);
      float rline = exp(-pow(rdx / max(0.010, PX * 0.7), 2.0));
      emit += mix(iceWhite, p3, 0.30) * (tk * (0.30 + 1.9 * beam2) + rline * (0.12 + 0.55 * beam2)) * w6 * 0.9;
    }

    // 4) Dua komet raksasa berekor sangat panjang, berlawanan arah.
    for (int k = 0; k < 2; k++) {
      float fk = float(k);
      float sg = (k == 0) ? 1.0 : -1.0;
      float ha = t * 1.05 * sg + fk * PI + 0.9;
      float rrB = (k == 0) ? 2.04 : 1.48;
      float cvB = comet(q, ha, rrB + 0.05 * sin(t * 2.2 + fk * 2.0), 3.2, sg, 0.056);
      emit += mix(k == 0 ? p3 : p2, iceWhite, 0.28) * cvB * 1.25 * w6;
    }
  }

  // ---------- Duri embun: retakan beku merekah dari cincin tiap denyut (rare ke atas) ----------
  if (w3 > 0.002 && pulse > 0.003 && r > 1.0 && r < 2.1) {
    const float FN = 28.0;
    float fu = ang / TAU * FN;
    float cid = floor(fu) + FN * 0.5;
    float lat = (fract(fu) - 0.5) * (TAU * r / FN);
    float hs = hash11(cid * 3.17 + 1.9);
    float hl = hash11(cid * 7.31 + 4.2);
    float grow = 1.0 - exp(-shockPh * 11.0);
    float flen = (0.20 + 0.50 * hl) * (0.70 + 0.30 * rar / 6.0) * grow;
    float fs = (r - 1.03) / max(flen, 0.001);
    if (fs > 0.0 && fs < 1.0 && hs > 0.38) {
      float sig = max(0.008 + 0.016 * (1.0 - fs), PX * 0.8);
      float spine = exp(-pow(lat / sig, 2.0)) * pow(1.0 - fs, 0.7);
      float bs = clamp((fs - 0.28) / 0.48, 0.0, 1.0);
      float bOn = step(0.28, fs) * step(fs, 0.76);
      float branch = exp(-pow((abs(lat) - bs * 0.11) / sig, 2.0)) * (1.0 - bs) * bOn * 0.75;
      emit += mix(iceWhite, p2, 0.30) * (spine + branch) * pow(pulse, 0.6) * 1.5 * w3 * (0.6 + 0.4 * hl);
    }
  }

  // ---------- Gelombang kejut beku saat denyut ----------
  if (w1 > 0.002 && pulse > 0.003) {
    float rad = 1.04 + shockPh * (1.35 + 0.10 * rar);
    float wv = 0.030 + 0.085 * shockPh;
    float ringS = exp(-pow((r - rad) / wv, 2.0));
    float frag = 0.62 + 0.38 * sin(ang * 8.0 - t * 4.0 + shockPh * 9.0);
    emit += mix(iceWhite, p2, 0.35) * ringS * frag * pow(pulse, 0.85) * (0.95 + 0.16 * rar) * smoothstep(1.0, 1.04, r) * w1;
    // Cincin kedua yang lebih dekat untuk mythic ke atas.
    if (w5 > 0.002) {
      float rad2 = 1.04 + shockPh * (0.85 + 0.08 * rar);
      float ringT = exp(-pow((r - rad2) / (0.020 + 0.040 * shockPh), 2.0));
      emit += mix(p3, iceWhite, 0.5) * ringT * (0.65 + 0.35 * sin(ang * 6.0 + t * 5.0)) * pulse * 1.05 * w5 * smoothstep(1.0, 1.04, r);
    }
    // Cincin ketiga yang jauh untuk legendary.
    if (w6 > 0.002) {
      float rad3 = 1.04 + shockPh * 1.95;
      float ring3 = exp(-pow((r - rad3) / (0.035 + 0.085 * shockPh), 2.0));
      emit += mix(p3, iceWhite, 0.4) * ring3 * (0.55 + 0.45 * sin(ang * 12.0 - t * 6.0)) * pulse * 0.75 * w6 * smoothstep(1.0, 1.04, r);
    }
    // Kilatan lembut saat gelombang lepas.
    emit += mix(p1, iceWhite, 0.55) * pulse * 0.09 * smoothstep(0.95, 1.12, r) * (1.0 - smoothstep(1.75, 2.30, r)) * w1;
  }

  // Legendary punya banyak lapisan: sedikit diredupkan agar detailnya tetap terbaca, bukan putih semua.
  emit *= 1.0 - 0.30 * w6;

  // Napas & kekuatan aura.
  float beat = 0.95 + 0.05 * sin(t * 1.8) + 0.025 * sin(t * 3.7 + 1.3);
  float env = (0.58 + 0.24 * clamp(uPower, 0.0, 2.0)) * beat * (0.92 + 0.08 * clamp(uGrade, 0.0, 1.0));
  emit *= env * (1.0 + 0.24 * pulse);

  // Gradasi warna es: putih di dekat cincin -> aksen di luar.
  {
    float lum = dot(emit, vec3(0.30, 0.50, 0.20));
    vec3 tint = mix(vec3(1.0), p1 * p1 * 1.10, smoothstep(1.10, 1.55, r) * 0.70);
    tint = mix(tint, p2 * p2 * 0.90 + p1 * 0.20, smoothstep(1.65, 2.40, r) * 0.50);
    emit = mix(emit, tint * lum * 1.15, 0.58);
  }

  float mq = length(vec2(q.x, q.y * (q.y > 0.0 ? 0.90 : 1.06)));
  float mask = (1.0 - smoothstep(2.28, 2.56, mq)) * (1.0 - smoothstep(0.90, 0.995, max(abs(v.x), abs(v.y))));
  vec3 emitT = 1.0 - exp(-emit);
  vec3 pre = min(veilCol * veilA + emitT, vec3(1.0));
  float a = max(veilA, max(emitT.r, max(emitT.g, emitT.b)));
  pre = min(pre, vec3(a));

  oCol = vec4(pre * mask, a * mask);
  oBright = vec4(emit * mask, 1.0);
}`;

// ================= PARTIKEL: salju halus, kilau bintang, pecahan kecil =================
const PART_VS = `#version 300 es
precision highp float;
uniform vec3 uC1, uC2, uC3;
uniform float uTime, uPower, uGrade, uPrism, uRarity, uPulse;
out vec2 vC;
out vec3 vColor;
out float vKind;
out float vRot;
out float vAlpha;

#define TAU 6.28318530718
const float SPAN = ${SPAN.toFixed(2)};

float h11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}
vec3 hueRot(vec3 c, float a) {
  const vec3 k = vec3(0.57735027);
  float ca = cos(a), sa = sin(a);
  return c * ca + cross(k, c) * sa + k * dot(k, c) * (1.0 - ca);
}

void main() {
  float fi = float(gl_InstanceID);
  float a1 = h11(fi * 1.173 + 1.7);
  float a2 = h11(fi * 2.719 + 5.3);
  float a3 = h11(fi * 3.371 + 9.1);
  float a4 = h11(fi * 5.113 + 2.9);
  // 0 = kilau bintang, 1 = kepingan salju, 2 = pecahan es kecil
  float kind = a4 < 0.30 ? 0.0 : (a4 < 0.74 ? 2.0 : 1.0);
  float t = uTime;
  float rar = clamp(uRarity, 0.0, 6.0);
  float atk = smoothstep(0.0, 0.12, 1.0 - pow(max(uPulse, 0.0001), 0.3333));
  float pls = uPulse * atk;

  float rad = 1.12 + 0.80 * pow(a1, 1.15) + 0.08 * sin(t * (1.0 + 0.9 * a2) + a1 * 24.0) + pls * (0.18 + 0.34 * a3);
  float dir = a2 > 0.5 ? 1.0 : -1.0;
  float theta = a3 * TAU + t * dir * (0.55 + 0.75 * a3) / (rad + 0.4);
  float tilt = (a2 - 0.5) * 0.55;
  float ct = cos(tilt);
  vec2 e = vec2(cos(theta), sin(theta)) * rad;
  vec2 center = vec2(e.x, e.y * ct) + vec2(0.0, 0.06);
  center.y -= 0.05 * sin(t * 0.5 + a1 * 20.0);
  float depth = 0.70 + 0.30 * (0.5 + 0.5 * sin(theta) * dir);

  float sz = kind < 0.5 ? 0.056 + 0.056 * a3 : (kind > 1.5 ? 0.064 + 0.045 * a3 : 0.040 + 0.034 * a3);
  float baseSize = sz * depth * (0.92 + 0.04 * rar) * (0.90 + 0.18 * sin(t * (2.0 + 1.5 * a2) + a1 * 30.0));
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  vC = corner * 2.0 - 1.0;
  vec2 off = vC * baseSize;
  if (kind > 1.5) {
    // Serpih es memanjang searah orbit: tampak seperti garis cahaya yang melesat.
    float ra = theta + dir * 1.5707963 + 0.10 * sin(t * 2.0 + a1 * 12.0);
    float c = cos(ra), s = sin(ra);
    off = vec2(c * off.x - s * off.y, s * off.x + c * off.y) * vec2(2.1, 0.62);
  }
  vec2 qp = center + off;
  gl_Position = vec4(qp.x / SPAN, (qp.y - 0.40) / SPAN, 0.0, 1.0);

  float rq = length(vec2(qp.x, qp.y * (qp.y > 0.0 ? 0.90 : 1.06)));
  float edge = 1.0 - smoothstep(2.05, 2.44, rq);
  float inner = smoothstep(1.02, 1.14, length(qp));
  vKind = kind;
  vRot = a1 * 6.28 + fi * 1.7 + t * (a2 - 0.15) * 2.6;

  float tw = 0.5 + 0.5 * sin(t * (1.6 + 2.6 * a2) + a1 * 50.0);
  float amp = kind < 0.5 ? 0.22 + 1.35 * tw * tw * tw : (kind > 1.5 ? 0.78 + 0.25 * tw : 0.82 + 0.25 * tw);
  vAlpha = (0.50 + 0.40 * a4) * depth * (0.55 + 0.42 * clamp(uPower, 0.0, 2.0)) * edge * inner * (0.74 + 0.045 * rar) * amp;

  vec3 col = mix(uC1, uC2, a3);
  col = mix(col, vec3(1.0), kind < 0.5 ? 0.75 : (kind > 1.5 ? 0.42 : 0.65));
  if (uPrism > 0.5) col = hueRot(col, t * 0.16 + rq * 0.12);
  vColor = col;
}`;

const PART_FS = `#version 300 es
precision highp float;
in vec2 vC;
in vec3 vColor;
in float vKind;
in float vRot;
in float vAlpha;
out vec4 oP;

#define TAU 6.28318530718

float segD(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  vec2 c = vC;
  float shape;
  vec3 col = vColor;
  if (vKind > 0.5 && vKind < 1.5) {
    // Kepingan salju 6 sudut.
    float cr = cos(vRot), sr = sin(vRot);
    vec2 lp = vec2(cr * c.x + sr * c.y, -sr * c.x + cr * c.y);
    float ang = atan(lp.y, lp.x);
    float r = length(lp);
    float fa = mod(ang, TAU / 6.0);
    fa = abs(fa - TAU / 12.0);
    vec2 fp = vec2(cos(fa), sin(fa)) * (r / 0.86);
    float aa = 0.075;
    float spine = 1.0 - smoothstep(0.0, aa, abs(fp.y));
    spine *= smoothstep(0.05, 0.14, fp.x) * (1.0 - smoothstep(0.92, 1.02, fp.x));
    float br = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float rb = 0.34 + fi * 0.20;
      float L = 0.28 - fi * 0.06;
      vec2 a = vec2(rb, 0.0);
      vec2 b = vec2(rb + L * 0.5, L * 0.866);
      br += (1.0 - fi * 0.16) * (1.0 - smoothstep(0.0, aa, segD(fp, a, b)));
    }
    float center = 1.0 - smoothstep(0.05, 0.11, r / 0.86);
    shape = clamp(spine + br * 0.8 + center * 0.9, 0.0, 1.5);
    shape *= 1.0 - smoothstep(0.90, 1.0, r);
    col = mix(col, vec3(1.0), 0.35);
  } else if (vKind > 1.5) {
    // Pecahan es kecil: belah ketupat berfaset.
    float d = abs(c.x) / 0.86 + abs(c.y) / 0.42;
    float inside = 1.0 - smoothstep(0.86, 1.0, d);
    float face = c.y > 0.0 ? 1.0 : 0.55;
    float rim = exp(-pow((d - 0.90) / 0.08, 2.0));
    shape = inside * face * 0.60 + rim * 0.65 + exp(-c.x * c.x * 10.0) * inside * 0.25;
    col = mix(col, vec3(1.0), 0.35);
  } else {
    // Kilau bintang empat sudut dengan inti putih panas.
    vec2 ad = abs(c);
    float d2 = dot(c, c);
    float star = exp(-ad.x * ad.y * 34.0) * exp(-d2 * 3.4) * 1.6 + exp(-d2 * 30.0) * 1.2;
    shape = star * (1.0 - smoothstep(0.85, 1.0, sqrt(d2)));
    col = mix(col, vec3(1.0), 0.55);
  }
  float I = shape * vAlpha * 1.05;
  oP = vec4(min(col * I, vec3(1.0)), clamp(I * 0.70, 0.0, 1.0));
}`;

const BRIGHT_FS = `#version 300 es
precision highp float;
in vec2 v;
uniform sampler2D uBright, uParts;
uniform vec2 uTexel;
out vec4 o;
void main() {
  vec2 uv = v * 0.5 + 0.5;
  vec3 b = 0.25 * (
      texture(uBright, uv + uTexel * vec2(-1.0, -1.0)).rgb
    + texture(uBright, uv + uTexel * vec2( 1.0, -1.0)).rgb
    + texture(uBright, uv + uTexel * vec2(-1.0,  1.0)).rgb
    + texture(uBright, uv + uTexel * vec2( 1.0,  1.0)).rgb);
  vec3 c = b + texture(uParts, uv).rgb * 0.85;
  c /= 1.0 + 0.30 * max(c.r, max(c.g, c.b));
  float l = max(c.r, max(c.g, c.b));
  const float thr = 0.50;
  const float knee = 0.28;
  float soft = clamp(l - thr + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 0.0001);
  float k = max(soft, l - thr) / max(l, 0.0001);
  o = vec4(c * k * 0.80, 1.0);
}`;

const BLUR_FS = `#version 300 es
precision highp float;
in vec2 v;
uniform sampler2D uTex;
uniform vec2 uDir;
out vec4 o;
void main() {
  vec2 uv = v * 0.5 + 0.5;
  vec3 s = texture(uTex, uv).rgb * 0.2270270270;
  s += (texture(uTex, uv + uDir * 1.3846153846).rgb + texture(uTex, uv - uDir * 1.3846153846).rgb) * 0.3162162162;
  s += (texture(uTex, uv + uDir * 3.2307692308).rgb + texture(uTex, uv - uDir * 3.2307692308).rgb) * 0.0702702703;
  o = vec4(s, 1.0);
}`;

const DOWN_FS = `#version 300 es
precision highp float;
in vec2 v;
uniform sampler2D uTex;
uniform vec2 uTexel;
out vec4 o;
void main() {
  vec2 uv = v * 0.5 + 0.5;
  vec3 c = 0.25 * (
      texture(uTex, uv + uTexel * vec2(-0.5, -0.5)).rgb
    + texture(uTex, uv + uTexel * vec2( 0.5, -0.5)).rgb
    + texture(uTex, uv + uTexel * vec2(-0.5,  0.5)).rgb
    + texture(uTex, uv + uTexel * vec2( 0.5,  0.5)).rgb);
  o = vec4(c, 1.0);
}`;

const COMP_FS = `#version 300 es
precision highp float;
in vec2 v;
uniform sampler2D uScene, uParts, uB1, uB2;
uniform float uK1, uK2, uCA, uTime, uGlitch, uRar;
uniform vec3 uAccent;
out vec4 fragColor;

const float SPAN = ${SPAN.toFixed(2)};

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = v * 0.5 + 0.5;
  float rn = uRar / 6.0;

  vec2 qv = v * SPAN + vec2(0.0, 0.40);
  float rq = length(qv);
  vec2 dir = qv / max(rq, 0.001);
  float shockPh = 1.0 - pow(max(uGlitch, 0.0001), 0.3333);
  float rad = 1.04 + shockPh * (1.05 + 0.16 * uRar);
  float on = uGlitch * smoothstep(0.0, 0.12, shockPh) * step(0.003, uGlitch);
  float sw = exp(-pow((rq - rad) / 0.12, 2.0)) * on;
  vec2 suv = uv - dir * (sw * (0.010 + 0.012 * rn));

  // Dispersi prisma radial: R, G, B dibiaskan berbeda seperti cahaya lewat kristal.
  vec2 sh = dir * (0.0012 + 0.0016 * rn + 0.0034 * on);
  vec4 sr = texture(uScene, suv - sh);
  vec4 sg = texture(uScene, suv);
  vec4 sb = texture(uScene, suv + sh);
  vec3 s = vec3(sr.r, sg.g, sb.b);
  float a = max(max(sr.a, sg.a), sb.a);

  vec4 pp = texture(uParts, suv);
  a = max(a, pp.a);

  float leg = smoothstep(5.5, 6.0, uRar);
  vec3 bl = (texture(uB1, uv).rgb * uK1 + texture(uB2, uv).rgb * uK2) * (1.0 - 0.50 * leg);
  vec3 bt = 1.0 - exp(-bl * 1.25);

  vec3 rgb = s + pp.rgb * (0.95 + 0.30 * on) + bt * (1.0 + 0.22 * on);
  float corner = smoothstep(0.7, 1.3, length(v * vec2(0.95, 1.0)));
  rgb += uAccent * corner * 0.015;

  float edge = 1.0 - smoothstep(0.82, 0.995, max(abs(v.x), abs(v.y)));
  rgb = clamp(rgb * edge, 0.0, 1.0);
  a = max(a, max(bt.r, max(bt.g, bt.b)) * 0.85);

  float alpha = clamp(max(a * edge, max(rgb.r, max(rgb.g, rgb.b))), 0.0, 1.0);
  float dn = (hash21(gl_FragCoord.xy + fract(uTime) * 13.0) - 0.5) / 255.0;
  alpha = clamp(alpha + dn * step(0.005, alpha), 0.0, 1.0);
  rgb = clamp(rgb + dn * 0.5, 0.0, alpha);
  fragColor = vec4(rgb, alpha);
}`;

type Tgt = {
  fbo: WebGLFramebuffer;
  tex: WebGLTexture;
  tex2?: WebGLTexture;
  w: number;
  h: number;
};
type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Progs = {
  scene: Prog;
  part: Prog | null;
  bright: Prog | null;
  blur: Prog | null;
  down: Prog | null;
  comp: Prog | null;
};
type Rig = { A: Tgt; P: Tgt; Q0: Tgt; Q1: Tgt; E0: Tgt; E1: Tgt };

let gl: WebGL2RenderingContext | null = null;
let failed = false;
let hdrCapable = true;
let progs: Progs | null = null;
const rigs = new Map<number, Rig>();

function makeProg(ctx: WebGL2RenderingContext, vs: string, fs: string, names: string[]): Prog | null {
  const p = ctx.createProgram();
  if (!p) return null;
  for (const [type, src] of [[ctx.VERTEX_SHADER, vs], [ctx.FRAGMENT_SHADER, fs]] as const) {
    const sh = ctx.createShader(type);
    if (!sh) return null;
    ctx.shaderSource(sh, src);
    ctx.compileShader(sh);
    if (!ctx.getShaderParameter(sh, ctx.COMPILE_STATUS)) {
      console.warn("[IceAura] shader gagal:", ctx.getShaderInfoLog(sh));
      ctx.deleteShader(sh);
      ctx.deleteProgram(p);
      return null;
    }
    ctx.attachShader(p, sh);
  }
  ctx.linkProgram(p);
  if (!ctx.getProgramParameter(p, ctx.LINK_STATUS)) {
    console.warn("[IceAura] link gagal:", ctx.getProgramInfoLog(p));
    ctx.deleteProgram(p);
    return null;
  }
  return { p, u: Object.fromEntries(names.map((n) => [n, ctx.getUniformLocation(p, n)])) };
}

function init(): WebGL2RenderingContext | null {
  if (gl || failed) return gl;
  const ctx = document.createElement("canvas").getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!ctx) {
    failed = true;
    return null;
  }
  const scene = makeProg(ctx, FULL_VS, SCENE_FS, ["uC1", "uC2", "uC3", "uTime", "uPower", "uGrade", "uPrism", "uRarity", "uVariant", "uPulse", "uPx"]);
  if (!scene) {
    failed = true;
    return null;
  }
  progs = {
    scene,
    part: makeProg(ctx, PART_VS, PART_FS, ["uC1", "uC2", "uC3", "uTime", "uPower", "uGrade", "uPrism", "uRarity", "uPulse"]),
    bright: makeProg(ctx, FULL_VS, BRIGHT_FS, ["uBright", "uParts", "uTexel"]),
    blur: makeProg(ctx, FULL_VS, BLUR_FS, ["uTex", "uDir"]),
    down: makeProg(ctx, FULL_VS, DOWN_FS, ["uTex", "uTexel"]),
    comp: makeProg(ctx, FULL_VS, COMP_FS, ["uScene", "uParts", "uB1", "uB2", "uK1", "uK2", "uCA", "uTime", "uGlitch", "uRar", "uAccent"]),
  };
  hdrCapable = !!(ctx.getExtension("EXT_color_buffer_float") || ctx.getExtension("EXT_color_buffer_half_float"));
  ctx.bindVertexArray(ctx.createVertexArray());
  ctx.disable(ctx.BLEND);
  ctx.disable(ctx.DEPTH_TEST);
  ctx.disable(ctx.CULL_FACE);
  ctx.canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    gl = null;
    progs = null;
    rigs.clear();
    hdrCapable = true;
  });
  gl = ctx;
  return gl;
}

function makeTarget(ctx: WebGL2RenderingContext, w: number, h: number, internal: number, type: number, count = 1): Tgt | null {
  const fbo = ctx.createFramebuffer();
  if (!fbo) return null;
  const texs: WebGLTexture[] = [];
  ctx.bindFramebuffer(ctx.FRAMEBUFFER, fbo);
  for (let i = 0; i < count; i++) {
    const tex = ctx.createTexture();
    if (!tex) break;
    ctx.bindTexture(ctx.TEXTURE_2D, tex);
    ctx.texImage2D(ctx.TEXTURE_2D, 0, internal, w, h, 0, ctx.RGBA, type, null);
    ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.LINEAR);
    ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.LINEAR);
    ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
    ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
    ctx.framebufferTexture2D(ctx.FRAMEBUFFER, ctx.COLOR_ATTACHMENT0 + i, ctx.TEXTURE_2D, tex, 0);
    texs.push(tex);
  }
  let ok = texs.length === count;
  if (ok && count > 1) {
    ctx.drawBuffers([ctx.COLOR_ATTACHMENT0, ctx.COLOR_ATTACHMENT1]);
  }
  ok = ok && ctx.checkFramebufferStatus(ctx.FRAMEBUFFER) === ctx.FRAMEBUFFER_COMPLETE;
  ctx.bindFramebuffer(ctx.FRAMEBUFFER, null);
  ctx.bindTexture(ctx.TEXTURE_2D, null);
  if (!ok) {
    texs.forEach((t) => ctx.deleteTexture(t));
    ctx.deleteFramebuffer(fbo);
    return null;
  }
  return { fbo, tex: texs[0], tex2: texs[1], w, h };
}

function buildRig(ctx: WebGL2RenderingContext, size: number, hdr: boolean): Rig | null {
  const q = Math.max(8, Math.round(size / 4));
  const e = Math.max(4, Math.round(size / 8));
  const internal = hdr ? ctx.RGBA16F : ctx.RGBA8;
  const type = hdr ? ctx.HALF_FLOAT : ctx.UNSIGNED_BYTE;

  const A = makeTarget(ctx, size, size, internal, type, 2);
  const P = makeTarget(ctx, size, size, ctx.RGBA8, ctx.UNSIGNED_BYTE);
  const Q0 = makeTarget(ctx, q, q, internal, type);
  const Q1 = makeTarget(ctx, q, q, internal, type);
  const E0 = makeTarget(ctx, e, e, internal, type);
  const E1 = makeTarget(ctx, e, e, internal, type);
  const all = [A, P, Q0, Q1, E0, E1];
  if (all.some((x) => !x)) {
    all.forEach((x) => {
      if (x) {
        ctx.deleteTexture(x.tex);
        if (x.tex2) ctx.deleteTexture(x.tex2);
        ctx.deleteFramebuffer(x.fbo);
      }
    });
    return null;
  }
  return { A: A!, P: P!, Q0: Q0!, Q1: Q1!, E0: E0!, E1: E1! };
}

function freeRig(ctx: WebGL2RenderingContext, r: Rig) {
  for (const t of [r.A, r.P, r.Q0, r.Q1, r.E0, r.E1]) {
    ctx.deleteTexture(t.tex);
    if (t.tex2) ctx.deleteTexture(t.tex2);
    ctx.deleteFramebuffer(t.fbo);
  }
}

function getRig(ctx: WebGL2RenderingContext, size: number): Rig | null {
  const known = rigs.get(size);
  if (known) return known;
  if (rigs.size >= 6) {
    const oldest = rigs.keys().next().value as number;
    freeRig(ctx, rigs.get(oldest)!);
    rigs.delete(oldest);
  }
  let rig = buildRig(ctx, size, hdrCapable);
  if (!rig && hdrCapable) {
    hdrCapable = false;
    rig = buildRig(ctx, size, false);
  }
  if (!rig) return null;
  rigs.set(size, rig);
  return rig;
}

function drawPass(
  ctx: WebGL2RenderingContext,
  prog: Prog,
  to: Tgt | null,
  vp: [number, number, number, number],
  inputs: WebGLTexture[],
  set: (u: Prog["u"]) => void,
) {
  ctx.bindFramebuffer(ctx.FRAMEBUFFER, to ? to.fbo : null);
  ctx.viewport(vp[0], vp[1], vp[2], vp[3]);
  if (to) {
    ctx.drawBuffers(to.tex2 ? [ctx.COLOR_ATTACHMENT0, ctx.COLOR_ATTACHMENT1] : [ctx.COLOR_ATTACHMENT0]);
  }
  ctx.useProgram(prog.p);
  inputs.forEach((tx, i) => {
    ctx.activeTexture(ctx.TEXTURE0 + i);
    ctx.bindTexture(ctx.TEXTURE_2D, tx);
  });
  set(prog.u);
  ctx.drawArrays(ctx.TRIANGLES, 0, 3);
}

/**
 * Menggambar satu frame aura es dengan WebGL2 dan mengembalikan kanvas bersama.
 * Hasil berada di pojok kiri-atas berukuran size x size. null = WebGL2 tidak tersedia.
 */
export function renderIceAuraGL(size: number, f: IceGLFrame): HTMLCanvasElement | null {
  const g = init();
  if (!g || g.isContextLost() || !progs) return null;
  const out = g.canvas as HTMLCanvasElement;
  if (out.width < size || out.height < size) {
    out.width = out.height = Math.max(out.width, out.height, size);
  }
  const P = progs;
  const screen: [number, number, number, number] = [0, out.height - size, size, size];
  const rarity = Math.min(6, Math.max(0, f.rarity));

  const setScene = (u: Prog["u"]) => {
    g.uniform3f(u.uC1, f.rgb[0][0], f.rgb[0][1], f.rgb[0][2]);
    g.uniform3f(u.uC2, f.rgb[1][0], f.rgb[1][1], f.rgb[1][2]);
    g.uniform3f(u.uC3, f.rgb[2][0], f.rgb[2][1], f.rgb[2][2]);
    g.uniform1f(u.uTime, f.t);
    g.uniform1f(u.uPower, f.power);
    g.uniform1f(u.uGrade, f.grade);
    g.uniform1f(u.uPrism, f.prism ? 1 : 0);
    g.uniform1f(u.uRarity, rarity);
    g.uniform1f(u.uVariant, Math.min(13, Math.max(1, f.variant)));
    g.uniform1f(u.uPulse, Math.max(0, Math.min(1, f.pulse)));
    g.uniform1f(u.uPx, (2 * SPAN) / size);
  };

  const rig = getRig(g, size);
  const postOk = !!(P.part && P.bright && P.blur && P.down && P.comp);
  if (!rig || !postOk) {
    g.disable(g.BLEND);
    drawPass(g, P.scene, null, screen, [], setScene);
    return out;
  }

  // 1. Scene -> A (MRT: warna + kecerahan HDR).
  g.disable(g.BLEND);
  drawPass(g, P.scene, rig.A, [0, 0, size, size], [], setScene);

  // 2. Partikel instanced -> target P (aditif).
  g.bindFramebuffer(g.FRAMEBUFFER, rig.P.fbo);
  g.viewport(0, 0, rig.P.w, rig.P.h);
  g.drawBuffers([g.COLOR_ATTACHMENT0]);
  g.clearColor(0, 0, 0, 0);
  g.clear(g.COLOR_BUFFER_BIT);
  if (f.particles > 0) {
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE);
    g.useProgram(P.part!.p);
    const u = P.part!.u;
    g.uniform3f(u.uC1, f.rgb[0][0], f.rgb[0][1], f.rgb[0][2]);
    g.uniform3f(u.uC2, f.rgb[1][0], f.rgb[1][1], f.rgb[1][2]);
    g.uniform3f(u.uC3, f.rgb[2][0], f.rgb[2][1], f.rgb[2][2]);
    g.uniform1f(u.uTime, f.t);
    g.uniform1f(u.uPower, f.power);
    g.uniform1f(u.uGrade, f.grade);
    g.uniform1f(u.uPrism, f.prism ? 1 : 0);
    g.uniform1f(u.uRarity, rarity);
    g.uniform1f(u.uPulse, Math.max(0, Math.min(1, f.pulse)));
    g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, f.particles);
    g.disable(g.BLEND);
  }

  // 3. Bright -> Q0 (1/4 resolusi).
  drawPass(g, P.bright!, rig.Q0, [0, 0, rig.Q0.w, rig.Q0.h], [rig.A.tex2!, rig.P.tex], (u) => {
    g.uniform1i(u.uBright, 0);
    g.uniform1i(u.uParts, 1);
    g.uniform2f(u.uTexel, 1 / size, 1 / size);
  });

  // 4. Bloom rapat.
  const blurPass = (from: Tgt, to: Tgt, dx: number, dy: number) =>
    drawPass(g, P.blur!, to, [0, 0, to.w, to.h], [from.tex], (u) => {
      g.uniform1i(u.uTex, 0);
      g.uniform2f(u.uDir, dx / from.w, dy / from.h);
    });
  blurPass(rig.Q0, rig.Q1, 1, 0);
  blurPass(rig.Q1, rig.Q0, 0, 1);

  // 5. Downsample -> E0 (1/8 resolusi), lalu blur lebar.
  drawPass(g, P.down!, rig.E0, [0, 0, rig.E0.w, rig.E0.h], [rig.Q0.tex], (u) => {
    g.uniform1i(u.uTex, 0);
    g.uniform2f(u.uTexel, 1 / rig.Q0.w, 1 / rig.Q0.h);
  });
  blurPass(rig.E0, rig.E1, 1.5, 0);
  blurPass(rig.E1, rig.E0, 0, 1.5);
  blurPass(rig.E0, rig.E1, 1.5, 0);
  blurPass(rig.E1, rig.E0, 0, 1.5);

  // 6. Composite ke layar.
  const rn = rarity / 6;
  drawPass(g, P.comp!, null, screen, [rig.A.tex, rig.P.tex, rig.Q0.tex, rig.E0.tex], (u) => {
    g.uniform1i(u.uScene, 0);
    g.uniform1i(u.uParts, 1);
    g.uniform1i(u.uB1, 2);
    g.uniform1i(u.uB2, 3);
    g.uniform1f(u.uK1, 0.34 + 0.18 * rn);
    g.uniform1f(u.uK2, 0.36 + 0.30 * rn);
    g.uniform1f(u.uCA, 0.0012 + 0.0016 * rn);
    g.uniform1f(u.uTime, f.t);
    g.uniform1f(u.uGlitch, Math.max(0, Math.min(1, f.pulse)));
    g.uniform1f(u.uRar, rarity);
    g.uniform3f(u.uAccent, f.rgb[1][0], f.rgb[1][1], f.rgb[1][2]);
  });
  return out;
}