/**
 * Mesin aura cyberpunk WebGL2 untuk sisi cahaya (Aura Frame).
 *
 * Pipeline (semua dalam satu konteks WebGL2 bersama):
 *  1. Scene pass  -> MRT: warna (RGBA16F bila didukung) + mask cahaya HDR.
 *  2. Partikel    -> instanced draw (gl_InstanceID) ke target aditif terpisah.
 *  3. Bright pass -> downsample + threshold ke 1/4 resolusi.
 *  4. Bloom       -> blur horizontal/vertikal 1/4 dan 1/8 resolusi.
 *  5. Streak      -> blur horizontal lebar (lens flare anamorphic).
 *  6. Composite   -> chromatic aberration, glitch slice, scanline, tonemap.
 *
 * Koordinat scene sama dengan AuraCanvas: q = v * 2.6 + (0, 0.4);
 * 1.0 = jari-jari bingkai avatar, y ke atas, pusat avatar di q = (0, 0).
 */

export type CyberFrame = {
  /** Tiga warna neon "rgb" 0..1: utama, aksen, panas. */
  rgb: number[][];
  /** Waktu animasi (detik, sudah dikali kecepatan). */
  t: number;
  /** Kekuatan aura (0..2). */
  power: number;
  /** 0..1, makin tinggi makin halus variasi di dalam tingkat rarity yang sama. */
  grade: number;
  /** 0..5 = common, uncommon, rare, epic, mythic, legendary. Menentukan level kemegahan animasi. */
  rarity: number;
  /** Palet berputar warna (rank prismatik). */
  prism: boolean;
  /** Jumlah partikel instanced. */
  particles: number;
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
uniform float uTime, uPower, uGrade, uPrism, uRarity;

#define PI 3.14159265359
#define TAU 6.28318530718
const float SPAN = ${SPAN.toFixed(2)};

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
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
float wrapA(float a) { return mod(a + PI, TAU) - PI; }
vec3 hueRot(vec3 c, float a) {
  const vec3 k = vec3(0.57735027);
  float ca = cos(a), sa = sin(a);
  return c * ca + cross(k, c) * sa + k * dot(k, c) * (1.0 - ca);
}
float glitchEnv(float t) {
  float c = fract(t * 0.31 + 0.19);
  return smoothstep(0.0, 0.02, c) * (1.0 - smoothstep(0.02, 0.08, c));
}

// Sel hexagon: x,y = koordinat lokal sel, z,w = id sel.
vec4 hexCoords(vec2 uv) {
  vec2 r = vec2(1.0, 1.7320508);
  vec2 h = r * 0.5;
  vec2 a = mod(uv, r) - h;
  vec2 b = mod(uv - h, r) - h;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  return vec4(gv, uv - gv);
}

// Busur HUD: garis tipis dengan glow lembut, terputus-putus sesuai duty.
float arcLine(float r, float ang, float radius, float width, float segs, float duty, float spin) {
  float on = step(fract((ang + spin) * segs / TAU), duty);
  float x = (r - radius) / width;
  return on * (exp(-x * x) + 0.14 * exp(-x * x * 0.055));
}
float tickBand(float r, float ang, float radius, float thick, float count, float duty, float spin) {
  float x = (r - radius) / thick;
  float band = 1.0 - smoothstep(0.68, 1.0, abs(x));
  float on = step(fract((ang + spin) * count / TAU), duty);
  return band * on;
}

// Petir energi yang menyambar keluar dari cincin.
float jag(float x, float seed) {
  return (noise(vec2(x * 7.0 + seed, seed * 3.1)) - 0.5) * 0.9 + (noise(vec2(x * 19.0 + seed * 2.0, seed)) - 0.5) * 0.35;
}
float energyArcs(float r, float ang, float t, float rarity) {
  float e = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float cyc = t / (1.9 + fi * 0.7) + fi * 0.43;
    float u = fract(cyc);
    float ci = floor(cyc);
    float fl = exp(-u * 8.0) * (0.55 + 0.45 * sin(u * 120.0 + fi));
    // Petir ketiga hanya menyambar di tingkat legendary.
    float onArc = i == 2 ? smoothstep(4.45, 4.95, rarity) : 1.0;
    if (u < 0.62 && onArc > 0.002) {
      float seed = hash21(vec2(ci + fi * 7.0, fi + 1.3)) * 60.0;
      float a0 = hash21(vec2(ci * 1.3 + fi, 4.1)) * TAU;
      float len = 0.55 + 0.3 * hash21(vec2(ci + 2.0, fi + 9.0));
      float tt = max(r - 1.02, 0.0);
      float daM = ang - a0 - jag(r * 1.5, seed) * tt * 0.65;
      float dM = wrapA(daM) * r;
      float vr = smoothstep(1.0, 1.06, r) * (1.0 - smoothstep(len - 0.08, len, r));
      float bolt = exp(-pow(dM / 0.011, 2.0)) + exp(-pow(dM / 0.045, 2.0)) * 0.28;
      // Cabang yang membelah dari batang utama.
      float rb0 = 1.25 + 0.12 * hash21(vec2(ci + 3.0, fi));
      float dirB = hash21(vec2(ci + 5.0, fi + 2.0)) > 0.5 ? 1.0 : -1.0;
      float rr = max(r - rb0, 0.0);
      float dB = wrapA(daM - dirB * rr * 1.4 - jag(r * 1.7, seed + 9.0) * rr * 0.45) * r;
      float vb = smoothstep(rb0, rb0 + 0.02, r) * (1.0 - smoothstep(rb0 + 0.18, rb0 + 0.34, r));
      float branch = (exp(-pow(dB / 0.008, 2.0)) + exp(-pow(dB / 0.03, 2.0)) * 0.22) * vb;
      e += (bolt * vr + branch * 0.8) * fl * onArc;
    }
  }
  return e;
}

// Sayap mecha holografik: lima bilah neon bercabang dari pangkal di samping avatar.
// Tiap tingkat rarity menambah satu bilah: uncommon 1 bilah ... legendary 5 bilah.
vec3 mechaWings(vec2 q, vec3 p1, vec3 p2, vec3 p3, float t, float rarity, float grade) {
  vec2 w = vec2(abs(q.x), q.y);
  vec2 p = w - vec2(0.90, -0.24);
  vec3 acc = vec3(0.0);
  float wingAmt = 0.72 + 0.075 * rarity + 0.05 * grade;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float angDeg = 24.0 + fi * 22.0 + fi * fi * 0.1;
    float L0 = 1.16, W0 = 0.115;
    if (i == 1) { L0 = 1.52; W0 = 0.150; }
    else if (i == 2) { L0 = 1.66; W0 = 0.158; }
    else if (i == 3) { L0 = 1.46; W0 = 0.130; }
    else if (i == 4) { L0 = 1.12; W0 = 0.096; }

    float th = 1.0 + fi;
    float on = smoothstep(th - 0.22, th + 0.08, rarity);
    if (on > 0.002) {
      float lift = (fi - 1.6) * 0.026 * sin(t * 1.1 + 0.4) * (0.35 + 0.11 * rarity + 0.25 * grade);
      float angB = radians(angDeg) + lift + 0.02 * sin(t * 1.45 + fi * 0.7);
      vec2 dir = vec2(cos(angB), sin(angB));
      float u = dot(p, dir);
      float vv = dot(p, vec2(-dir.y, dir.x));
      float L = L0 * (0.82 + 0.045 * rarity + 0.02 * grade) * (1.0 + 0.035 * sin(t * 1.6 + fi * 0.9));
      float W = W0 * (0.78 + 0.048 * rarity + 0.02 * grade);
      float uu = u / L;
      float taper = (0.34 + 0.66 * smoothstep(0.0, 0.16, uu));
      float hw = W * taper * pow(max(1.0 - uu, 0.0), 0.62);
      float inside = step(0.0, u) * step(u, L);
      float edge = hw - abs(vv);
      float aa = fwidth(edge) * 1.05 + 0.0015;
      float fill = smoothstep(-aa, aa, edge) * inside;
      float rim = exp(-pow(edge / 0.0075, 2.0)) * inside;
      float halo = exp(-pow(max(edge, 0.0) / 0.05, 2.0)) * inside * 0.085;
      float tip = exp(-pow((u - L) / 0.055, 2.0)) * inside;
      float ribs = (1.0 - smoothstep(0.0, 0.055, abs(fract(u * 7.0 + fi * 0.31) - 0.5))) * fill;
      float lattice = (1.0 - smoothstep(0.0, 0.05, abs(fract((u - vv * 0.85) * 12.0 + fi * 0.27) - 0.5))) * fill;
      float scan = 0.55 + 0.45 * sin(u * 82.0 - t * 6.2 + fi * 1.3 + vv * 12.0);
      float sheen = pow(0.5 + 0.5 * sin(u * 7.0 - t * 2.3 - fi * 1.1), 4.0);
      float grad = clamp(uu * 1.06 + 0.07 * sin(vv * 24.0 + t * 2.0 + fi), 0.0, 1.0);
      vec3 wc = mix(p1, p2, smoothstep(0.04, 0.82, grad));
      wc = mix(wc, p3, smoothstep(0.62, 1.0, uu) * 0.72);
      vec3 hot = mix(wc, vec3(1.0), 0.28);
      acc += on * wingAmt * (
          wc * fill * (0.085 + 0.10 * scan + 0.19 * sheen)
        + wc * ribs * 0.34
        + wc * lattice * 0.16
        + wc * halo * 1.25
        + hot * rim * 1.18
        + p3 * tip * 0.60
      );
    }
  }
  return acc;
}

void main() {
  vec2 q = v * SPAN + vec2(0.0, 0.40);
  float t = uTime;
  float r = length(q);
  float ang = atan(q.y, q.x);
  float grade = clamp(uGrade, 0.0, 1.0);
  float rarity = clamp(uRarity, 0.0, 5.0);
  float leg = smoothstep(4.45, 4.95, rarity); // gerbang khusus legendary
  float d = max(r - 1.0, 0.0);

  // Palet neon; untuk rank prismatik seluruh warna berputar pelan.
  vec3 p1 = uC1, p2 = uC2, p3 = uC3;
  if (uPrism > 0.5) {
    float ph = t * 0.32 + r * 0.20 + ang * 0.06;
    p1 = hueRot(uC1, ph);
    p2 = hueRot(uC2, ph + 0.62);
    p3 = mix(uC3, hueRot(uC3, ph + 0.3), 0.35);
  }

  // ---------- 1. Ruang hampa neon (latar gelap) + nebula plasma + grid hex ----------
  float rr = length(vec2(q.x, q.y * (q.y > 0.0 ? 0.80 : 1.06)));
  float veil = (1.0 - smoothstep(1.30, 2.30, rr)) * smoothstep(0.95, 1.0, r);
  vec2 pp = vec2(q.x * 1.15, q.y * 0.95 + 0.1);
  vec2 wp = vec2(fbm(pp * 1.25 + vec2(0.0, t * 0.15)), fbm(pp * 1.25 + vec2(5.2, 1.3 - t * 0.10))) - 0.5;
  float cloud = fbm(pp * 1.9 + wp * 2.0 + vec2(t * 0.04, -t * 0.08));
  float wisps = smoothstep(0.42, 0.80, cloud);
  vec3 veilCol = vec3(0.010, 0.013, 0.050)
               + p1 * (0.058 + 0.19 * wisps)
               + p2 * (0.028 + 0.10 * (1.0 - wisps));

  // Grid hexagon: garis tipis + sel yang berkedip seperti blok data.
  vec4 hx = hexCoords(pp * 3.1 + vec2(0.0, t * 0.055));
  float hd = max(abs(hx.x), 0.5 * abs(hx.x) + 0.8660254 * abs(hx.y));
  float hedge = 0.5 - hd;
  float hline = 1.0 - smoothstep(0.0, 0.038, hedge);
  float cellH = hash21(hx.zw + 19.0);
  float cellTick = floor(t * (0.55 + cellH * 1.5));
  float litCell = smoothstep(0.17, 0.0, hedge) * step(0.86, cellH) * step(0.45, hash21(hx.zw + cellTick * 3.17));
  vec3 hexCol = mix(p1, p2, cellH) * (hline * (0.10 + 0.022 * rarity) + litCell * (0.22 + 0.045 * rarity));
  veilCol += hexCol * smoothstep(1.03, 1.30, r);
  // Pita scan halus di dalam veil.
  veilCol *= 0.92 + 0.08 * sin(q.y * 55.0 - t * 2.2);
  float veilA = veil * (0.86 + 0.06 * smoothstep(0.4, 1.6, uPower));

  vec3 emit = vec3(0.0);

  // ---------- 2. Rim plasma di tepi bingkai ----------
  float rimX = r - 1.025;
  float rimCore = exp(-rimX * rimX * 1350.0);
  float rimHot = exp(-rimX * rimX * 4600.0);
  float rimGlow = exp(-max(rimX, -0.02) * 7.2) * smoothstep(0.94, 1.01, r);
  float rimFlow = 0.62 + 0.38 * pow(0.5 + 0.5 * cos(ang * 2.0 - t * 1.15), 2.0);
  vec3 rimCol = mix(p1, p2, 0.35 + 0.33 * sin(ang * 3.0 + t * 0.6));
  emit += rimCol * (rimCore * 1.55 + rimGlow * 0.34 * rimFlow);
  emit += mix(p3, vec3(1.0), 0.28) * rimHot * 1.35;

  // ---------- 3. Gelombang kejut (common 1 gelombang, +1 mulai uncommon, +1 lagi di legendary) ----------
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float ph = fract(t * (0.21 + 0.05 * fi) + 0.18 + fi * 0.53);
    float rad = 1.04 + pow(ph, 0.85) * 1.16;
    float wv = 0.012 + 0.022 * ph;
    float ring = exp(-pow((r - rad) / wv, 2.0));
    float trail = (r < rad ? exp(-(rad - r) * 15.0) : 0.0) * 0.16;
    float on = i == 0 ? 1.0 : (i == 1 ? smoothstep(0.72, 1.12, rarity) : leg);
    emit += mix(p1, p2, ph) * (ring + trail) * pow(1.0 - ph, 1.8) * 1.15 * on * smoothstep(0.0, 0.055, ph);
  }

  // ---------- 4. Cincin HUD bersegmen, tick, dan bracket reticle ----------
  // Tiap tingkat rarity membuka lapisan HUD baru.
  float g2 = smoothstep(0.72, 1.12, rarity);
  float g3 = smoothstep(1.72, 2.12, rarity);
  float g3b = smoothstep(2.55, 2.95, rarity);
  float g4 = smoothstep(2.72, 3.12, rarity);
  float g5 = smoothstep(3.72, 4.12, rarity);
  float g5b = smoothstep(4.52, 4.92, rarity);

  float sA = pow(0.5 + 0.5 * cos(ang - t * 0.85), 22.0);
  float sB = pow(0.5 + 0.5 * cos(ang + t * 0.55 + 0.9), 18.0);
  float sC = pow(0.5 + 0.5 * cos(ang - t * 0.40 + 2.1), 10.0);

  float a1 = arcLine(r, ang, 1.115, 0.0065, 36.0, 0.62, t * 0.10);
  float a2 = arcLine(r, ang, 1.225, 0.0090, 5.0, 0.68, -t * 0.16);
  float a2b = tickBand(r, ang, 1.170, 0.011, 72.0, 0.45, -t * 0.16);
  float a3 = arcLine(r, ang, 1.395, 0.0125, 3.0, 0.76, t * 0.11 + 0.3);
  float a3b = arcLine(r, ang, 1.505, 0.0055, 18.0, 0.55, -t * 0.07);
  float a4 = arcLine(r, ang, 1.660, 0.0175, 4.0, 0.14, PI * 0.25 + t * 0.05);
  float a4b = arcLine(r, ang, 1.706, 0.0060, 4.0, 0.24, PI * 0.25 + t * 0.05);
  float a5 = arcLine(r, ang, 1.860, 0.0070, 12.0, 0.26, -t * 0.05);
  float a5b = tickBand(r, ang, 1.950, 0.012, 120.0, 0.25, t * 0.04);

  vec3 hudCol = vec3(0.0);
  hudCol += p1 * a1 * (0.80 + 0.65 * sA) * 0.78;
  hudCol += mix(p1, p2, 0.35) * a2 * (0.75 + 0.50 * sB) * g2 * 0.92;
  hudCol += p2 * a2b * g2 * 0.70;
  hudCol += mix(p1, p2, 0.55) * a3 * (0.70 + 0.65 * sC) * g3 * 0.98;
  hudCol += p2 * a3b * (0.80 + 0.40 * sA) * g3b * 0.64;
  hudCol += mix(p3, vec3(1.0), 0.22) * (a4 * 1.15 + a4b * 0.65) * g4;
  hudCol += mix(p1, p2, 0.65) * a5 * (0.75 + 0.60 * sB) * g5 * 0.76;
  hudCol += p2 * a5b * g5b * 0.48;
  emit += hudCol * (0.68 + 0.08 * rarity);

  // Halo ganda khusus legendary.
  if (leg > 0.002) {
    float lh1 = arcLine(r, ang, 2.045, 0.0105, 24.0, 0.30, t * 0.08);
    float lh2 = arcLine(r, ang, 2.105, 0.0060, 8.0, 0.20, -t * 0.06);
    vec3 legCol = mix(mix(p1, p2, 0.45), p3, 0.30);
    if (uPrism > 0.5) legCol = hueRot(legCol, t * 0.42 + ang * 0.5);
    emit += legCol * (lh1 * 1.0 + lh2 * 0.78) * leg;
  }

  // ---------- 5. Sayap mecha holografik (hanya di luar lingkaran avatar) ----------
  emit += mechaWings(q, p1, p2, p3, t, rarity, grade) * smoothstep(0.965, 1.025, r);

  // ---------- 6. Petir energi (mulai mythic, makin liar di legendary) ----------
  float arcGate = smoothstep(3.42, 4.02, rarity);
  if (arcGate > 0.002) {
    float arcs = energyArcs(r, ang, t, rarity);
    float arcAmt = (0.92 + 0.14 * max(rarity - 3.0, 0.0)) * (1.12 + 0.26 * grade);
    emit += mix(p2, vec3(1.0), 0.4) * arcs * arcGate * arcAmt;
  }

  // ---------- 7. Batang glitch horizontal (epic ke atas) ----------
  float ge = glitchEnv(t) * smoothstep(2.65, 3.12, rarity);
  if (ge > 0.002) {
    float tick = floor(t * 22.0);
    float band = floor((q.y + 2.2) * 30.0);
    float hb = hash21(vec2(band * 1.7, tick * 3.1));
    float hc = hash21(vec2(floor(q.x * 3.5), band * 2.3 + tick));
    float barOn = step(0.82, hb) * step(0.48, hc);
    float ax = abs(q.x);
    float bx = smoothstep(1.10, 1.38, ax) * (1.0 - smoothstep(1.95, 2.22, ax));
    float by = 1.0 - smoothstep(1.55, 2.05, abs(q.y));
    emit += mix(p2, p3, hc) * (barOn * bx * by * ge * (0.65 + 0.08 * rarity));
  }

  // Napas & kekuatan aura.
  float beat = 0.93 + 0.07 * sin(t * 2.6) + 0.03 * sin(t * 5.2 + 1.3);
  float rarityEnv = 0.78 + 0.072 * rarity;
  float env = (0.40 + 0.34 * clamp(uPower, 0.0, 2.0)) * beat * rarityEnv;
  emit *= env;

  // Mask: pudar melingkar + pudar tepi kanvas supaya tidak ada garis kotak.
  float mq = length(vec2(q.x, q.y * (q.y > 0.0 ? 0.82 : 1.14)));
  float mask = (1.0 - smoothstep(2.15, 2.52, mq)) * (1.0 - smoothstep(0.90, 0.995, max(abs(v.x), abs(v.y))));

  vec3 emitT = 1.0 - exp(-emit * 1.02);
  vec3 pre = min(veilCol * veilA + emitT, vec3(1.0));
  float a = max(veilA, max(emitT.r, max(emitT.g, emitT.b)));
  pre = min(pre, vec3(a));

  oCol = vec4(pre * mask, a * mask);
  // Kecerahan HDR untuk bloom (di luar veil gelap).
  oBright = vec4(emit * mask, 1.0);
}`;

const PART_VS = `#version 300 es
precision highp float;
uniform vec3 uC1, uC2, uC3;
uniform float uTime, uPower, uGrade, uPrism, uRarity;
out vec2 vC;
out vec3 vColor;
out float vKind;
out float vSeed;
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
  float kind = step(0.52, a4); // 1 = komet berekor, 0 = serpihan berlian
  float t = uTime;
  float rar = clamp(uRarity, 0.0, 5.0);

  float dir = a2 > 0.5 ? 1.0 : -1.0;
  float speed = dir * (0.28 + 0.55 * a3) * (0.80 + 0.04 * rar + 0.12 * uGrade);
  float theta = a1 * TAU + t * speed;
  float rad = 1.10 + 0.86 * pow(a2, 1.15);
  float tilt = (a3 - 0.5) * 0.9;
  float ct = cos(tilt), st = sin(tilt);
  vec2 orb = vec2(cos(theta) * rad, sin(theta) * rad * 0.82);
  float z = orb.y * 0.5;
  vec2 xy = vec2(orb.x, orb.y * ct - z * st);
  float zz = orb.y * st + z * ct;
  float depth = 0.66 + 0.34 * (0.5 + 0.5 * zz / max(rad, 0.001));
  vec2 center = xy + vec2(0.0, 0.06);

  // Arah gerak untuk ekor komet.
  vec2 tang = normalize(vec2(-sin(theta) * rad, cos(theta) * rad * 0.82 * ct));
  vec2 vel = tang * (speed >= 0.0 ? 1.0 : -1.0);
  vec2 perp = vec2(-vel.y, vel.x);

  float ix = float(gl_VertexID & 1);
  float iy = float((gl_VertexID >> 1) & 1);
  vec2 c = vec2(ix, iy) * 2.0 - 1.0;

  float baseSize = (kind > 0.5 ? 0.050 : 0.038) * (0.65 + 0.75 * a3) * depth * (0.84 + 0.035 * rar);
  float len = kind > 0.5 ? 5.4 + 4.4 * a2 : 1.7 + 0.7 * a1;
  float halfL = baseSize * len * (kind > 0.5 ? 1.0 : 1.0);
  float halfW = baseSize;
  vec2 qp = center + vel * c.x * halfL + perp * c.y * halfW;

  vec2 ndc = vec2(qp.x / SPAN, (qp.y - 0.40) / SPAN);
  gl_Position = vec4(ndc, 0.0, 1.0);

  float rq = length(vec2(qp.x, qp.y * (qp.y > 0.0 ? 0.82 : 1.14)));
  float edge = 1.0 - smoothstep(2.12, 2.48, rq);
  vC = c;
  vKind = kind;
  vSeed = a1;
  vAlpha = (0.55 + 0.45 * a4) * depth * (0.55 + 0.45 * clamp(uPower, 0.0, 2.0)) * edge * (0.72 + 0.06 * rar);

  vec3 col = mix(uC1, uC2, a3);
  if (kind > 0.5) col = mix(col, vec3(1.0), min(0.5, 0.15 + 0.22 * a2 + 0.02 * rar));
  else col = mix(col, uC3, min(0.6, 0.12 + 0.30 * a1 + 0.02 * rar));
  if (uPrism > 0.5) col = hueRot(col, t * 0.32 + rq * 0.20);
  vColor = col;
}`;

const PART_FS = `#version 300 es
precision highp float;
in vec2 vC;
in vec3 vColor;
in float vKind;
in float vSeed;
in float vAlpha;
out vec4 oP;

void main() {
  vec2 c = vC;
  float shape;
  vec3 col = vColor;
  if (vKind > 0.5) {
    // Komet: kepala terang di ujung depan, ekor memudar ke belakang.
    vec2 hp = c - vec2(0.68, 0.0);
    vec2 hq = hp * vec2(1.0, 2.8);
    float head = exp(-dot(hq, hq) * 6.5);
    float tx = clamp(0.68 - c.x, 0.0, 2.0);
    float tail = exp(-tx * 1.7) * exp(-c.y * c.y * 20.0 / (0.28 + tx * 0.75)) * step(c.x, 0.72);
    float flick = 0.78 + 0.22 * sin(vSeed * 60.0 + c.x * 13.0 + c.y * 7.0);
    float edgeMask = (1.0 - smoothstep(0.78, 1.0, abs(c.y))) * (1.0 - smoothstep(0.88, 1.0, abs(c.x)));
    shape = (head + tail * 0.85) * flick * edgeMask;
    col = mix(col, vec3(1.0), clamp(head * 0.65, 0.0, 1.0));
  } else {
    // Serpihan berlian.
    float dd = abs(c.x) * 0.82 + abs(c.y) * 1.32;
    shape = pow(max(0.0, 1.0 - dd), 2.2) * 2.1;
    vec2 cq = c * vec2(2.0, 2.5);
    float core = exp(-dot(cq, cq) * 5.0);
    shape += core * 1.45;
    col = mix(col, vec3(1.0), clamp(core * 0.65, 0.0, 1.0));
  }
  float I = shape * vAlpha * 1.35;
  oP = vec4(min(col * I, vec3(1.0)), clamp(I * 0.72, 0.0, 1.0));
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
  vec3 c = b + texture(uParts, uv).rgb * 0.95;
  float l = max(c.r, max(c.g, c.b));
  const float thr = 0.46;
  const float knee = 0.24;
  float soft = clamp(l - thr + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 0.0001);
  float k = max(soft, l - thr) / max(l, 0.0001);
  o = vec4(c * k * 0.62, 1.0);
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

const STREAK_FS = `#version 300 es
precision highp float;
in vec2 v;
uniform sampler2D uTex;
uniform float uSpread;
out vec4 o;
void main() {
  vec2 uv = v * 0.5 + 0.5;
  vec3 acc = vec3(0.0);
  float wsum = 0.0;
  for (int i = -8; i <= 8; i++) {
    float fi = float(i);
    float w = exp(-fi * fi * 0.052);
    acc += texture(uTex, uv + vec2(fi * uSpread, 0.0)).rgb * w;
    wsum += w;
  }
  o = vec4(acc / wsum * 0.85, 1.0);
}`;

const COMP_FS = `#version 300 es
precision highp float;
in vec2 v;
uniform sampler2D uScene, uParts, uB1, uB2, uStreak;
uniform float uK1, uK2, uK3, uCA, uTime, uGlitch;
uniform vec2 uRes;
uniform vec3 uAccent;
out vec4 fragColor;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = v * 0.5 + 0.5;
  float tick = floor(uTime * 22.0);
  float line = floor(uv.y * 48.0);
  float rnd = hash21(vec2(line * 7.13, tick * 3.31));
  float sliceOn = step(0.80, rnd) * step(0.0005, uGlitch);
  float shift = (hash21(vec2(line * 3.77 + 11.0, tick)) - 0.5) * 0.11 * uGlitch * sliceOn;
  vec2 suv = uv + vec2(shift, 0.0);

  // Glitch slice + chromatic aberration (melebar saat burst).
  float ca = uCA + 0.0045 * uGlitch * sliceOn;
  vec2 d = (uv - 0.5) * ca;
  vec2 dg = (suv - 0.5) * (ca * 1.9 + 0.006 * sliceOn * uGlitch);
  vec4 sr = texture(uScene, suv - d);
  vec4 sg = texture(uScene, suv);
  vec4 sb = texture(uScene, suv + d);
  vec4 gr = texture(uScene, suv - dg);
  vec4 gb = texture(uScene, suv + dg);
  float mixG = clamp(sliceOn * uGlitch + 0.35 * uGlitch, 0.0, 1.0);
  sr = mix(sr, gr, mixG);
  sb = mix(sb, gb, mixG);
  vec3 s = vec3(sr.r, sg.g, sb.b);
  float a = max(max(sr.a, max(sg.a, sb.a)), sg.a);

  vec4 pp = texture(uParts, suv);
  a = max(a, pp.a);

  // Bloom rapat + lebar + lens flare horizontal.
  vec3 b1 = texture(uB1, suv).rgb * uK1;
  vec3 b2 = texture(uB2, suv).rgb * uK2;
  vec3 st = texture(uStreak, suv).rgb * uK3 * mix(vec3(1.0), uAccent, 0.55);
  vec3 bl = b1 + b2 + st;
  vec3 bt = 1.0 - exp(-bl * 0.95);

  vec3 rgb = s + pp.rgb * 0.95 + bt;

  // Scanline tipis (hanya terlihat di ukuran yang cukup besar).
  float scanAmt = smoothstep(140.0, 300.0, uRes.y) * 0.085;
  float scan = 0.5 + 0.5 * sin(uv.y * 760.0 - uTime * 4.0);
  rgb *= 1.0 - scanAmt * scan;

  // Sedikit kilau warna di tepi lensa.
  vec2 vc = v * vec2(0.92, 1.0);
  rgb += uAccent * 0.035 * pow(max(0.0, 1.0 - length(vc)), 3.0) * (0.5 + 0.5 * uGlitch);

  // Edge fade: nol tepat di tepi kanvas supaya tidak tampak kotak.
  float edge = 1.0 - smoothstep(0.82, 0.995, max(abs(v.x), abs(v.y)));
  rgb = clamp(rgb * edge, 0.0, 1.0);
  a = max(a, max(bt.r, max(bt.g, bt.b)) * 0.88);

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
  streak: Prog | null;
  comp: Prog | null;
};
type Rig = { A: Tgt; P: Tgt; Q0: Tgt; Q1: Tgt; E0: Tgt; E1: Tgt; S: Tgt };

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
      console.warn("[CyberAura] shader gagal:", ctx.getShaderInfoLog(sh));
      ctx.deleteShader(sh);
      ctx.deleteProgram(p);
      return null;
    }
    ctx.attachShader(p, sh);
  }
  ctx.linkProgram(p);
  if (!ctx.getProgramParameter(p, ctx.LINK_STATUS)) {
    console.warn("[CyberAura] link gagal:", ctx.getProgramInfoLog(p));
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
  const scene = makeProg(ctx, FULL_VS, SCENE_FS, ["uC1", "uC2", "uC3", "uTime", "uPower", "uGrade", "uPrism", "uRarity"]);
  if (!scene) {
    failed = true;
    return null;
  }
  progs = {
    scene,
    part: makeProg(ctx, PART_VS, PART_FS, ["uC1", "uC2", "uC3", "uTime", "uPower", "uGrade", "uPrism", "uRarity"]),
    bright: makeProg(ctx, FULL_VS, BRIGHT_FS, ["uBright", "uParts", "uTexel"]),
    blur: makeProg(ctx, FULL_VS, BLUR_FS, ["uTex", "uDir"]),
    down: makeProg(ctx, FULL_VS, DOWN_FS, ["uTex", "uTexel"]),
    streak: makeProg(ctx, FULL_VS, STREAK_FS, ["uTex", "uSpread"]),
    comp: makeProg(ctx, FULL_VS, COMP_FS, [
      "uScene", "uParts", "uB1", "uB2", "uStreak",
      "uK1", "uK2", "uK3", "uCA", "uTime", "uGlitch", "uRes", "uAccent",
    ]),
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

  // Scene + bright (MRT) memakai format HDR bila tersedia.
  const A = makeTarget(ctx, size, size, internal, type, 2);
  // Partikel selalu RGBA8 supaya additive blending aman di semua perangkat.
  const P = makeTarget(ctx, size, size, ctx.RGBA8, ctx.UNSIGNED_BYTE);
  const Q0 = makeTarget(ctx, q, q, internal, type);
  const Q1 = makeTarget(ctx, q, q, internal, type);
  const E0 = makeTarget(ctx, e, e, internal, type);
  const E1 = makeTarget(ctx, e, e, internal, type);
  const S = makeTarget(ctx, e, e, internal, type);
  const all = [A, P, Q0, Q1, E0, E1, S];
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
  return { A: A!, P: P!, Q0: Q0!, Q1: Q1!, E0: E0!, E1: E1!, S: S! };
}

function freeRig(ctx: WebGL2RenderingContext, r: Rig) {
  for (const t of [r.A, r.P, r.Q0, r.Q1, r.E0, r.E1, r.S]) {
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
    // RGBA16F ternyata tidak bisa dirender: coba RGBA8.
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
 * Menggambar satu frame aura cyberpunk dengan WebGL2 dan mengembalikan kanvas bersama.
 * Hasil berada di pojok kiri-atas berukuran size x size. null = WebGL2 tidak tersedia.
 */
export function renderCyberAuraGL(size: number, f: CyberFrame): HTMLCanvasElement | null {
  const g = init();
  if (!g || g.isContextLost() || !progs) return null;
  const out = g.canvas as HTMLCanvasElement;
  if (out.width < size || out.height < size) {
    out.width = out.height = Math.max(out.width, out.height, size);
  }
  const P = progs;
  const screen: [number, number, number, number] = [0, out.height - size, size, size];

  const setScene = (u: Prog["u"]) => {
    g.uniform3f(u.uC1, f.rgb[0][0], f.rgb[0][1], f.rgb[0][2]);
    g.uniform3f(u.uC2, f.rgb[1][0], f.rgb[1][1], f.rgb[1][2]);
    g.uniform3f(u.uC3, f.rgb[2][0], f.rgb[2][1], f.rgb[2][2]);
    g.uniform1f(u.uTime, f.t);
    g.uniform1f(u.uPower, f.power);
    g.uniform1f(u.uGrade, f.grade);
    g.uniform1f(u.uPrism, f.prism ? 1 : 0);
    g.uniform1f(u.uRarity, Math.min(5, Math.max(0, f.rarity)));
  };

  const rig = getRig(g, size);
  if (!rig) {
    // Cadangan: gambar scene langsung tanpa bloom.
    drawPass(g, P.scene, null, screen, [], setScene);
    return out;
  }

  const postOk = !!(P.part && P.bright && P.blur && P.down && P.streak && P.comp);

  // 1. Scene -> A (MRT: warna + kecerahan HDR).
  g.disable(g.BLEND);
  drawPass(g, P.scene, rig.A, [0, 0, size, size], [], setScene);

  if (postOk) {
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
      g.uniform1f(u.uRarity, Math.min(5, Math.max(0, f.rarity)));
      g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, f.particles);
      g.disable(g.BLEND);
    }

    // 3. Bright -> Q0 (1/4 resolusi).
    drawPass(g, P.bright!, rig.Q0, [0, 0, rig.Q0.w, rig.Q0.h], [rig.A.tex2!, rig.P.tex], (u) => {
      g.uniform1i(u.uBright, 0);
      g.uniform1i(u.uParts, 1);
      g.uniform2f(u.uTexel, 1 / size, 1 / size);
    });

    // 4. Bloom rapat: blur H lalu V di 1/4 resolusi.
    const blurPass = (from: Tgt, to: Tgt, dx: number, dy: number) =>
      drawPass(g, P.blur!, to, [0, 0, to.w, to.h], [from.tex], (u) => {
        g.uniform1i(u.uTex, 0);
        g.uniform2f(u.uDir, dx / from.w, dy / from.h);
      });
    blurPass(rig.Q0, rig.Q1, 1, 0);
    blurPass(rig.Q1, rig.Q0, 0, 1);

    // 5. Downsample -> E0 (1/8 resolusi), lalu blur H/V untuk glow lebar.
    drawPass(g, P.down!, rig.E0, [0, 0, rig.E0.w, rig.E0.h], [rig.Q0.tex], (u) => {
      g.uniform1i(u.uTex, 0);
      g.uniform2f(u.uTexel, 1 / rig.Q0.w, 1 / rig.Q0.h);
    });
    blurPass(rig.E0, rig.E1, 1.5, 0);
    blurPass(rig.E1, rig.E0, 0, 1.5);
    blurPass(rig.E0, rig.E1, 1.5, 0);
    blurPass(rig.E1, rig.E0, 0, 1.5);

    // 6. Lens flare horizontal (streak anamorphic).
    drawPass(g, P.streak!, rig.S, [0, 0, rig.S.w, rig.S.h], [rig.Q0.tex], (u) => {
      g.uniform1i(u.uTex, 0);
      g.uniform1f(u.uSpread, 0.026);
    });

    // 7. Composite ke layar.
    const rarity = Math.min(5, Math.max(0, f.rarity));
    const rn = rarity / 5;
    const glitch = rarity >= 3 ? glitchEnv(f.t) * (0.20 + 0.16 * rarity) * (0.88 + 0.12 * f.grade) : 0;
    drawPass(g, P.comp!, null, screen, [rig.A.tex, rig.P.tex, rig.Q0.tex, rig.E0.tex, rig.S.tex], (u) => {
      g.uniform1i(u.uScene, 0);
      g.uniform1i(u.uParts, 1);
      g.uniform1i(u.uB1, 2);
      g.uniform1i(u.uB2, 3);
      g.uniform1i(u.uStreak, 4);
      g.uniform1f(u.uK1, 0.38 + 0.26 * rn);
      g.uniform1f(u.uK2, 0.46 + 0.40 * rn);
      g.uniform1f(u.uK3, 0.32 + 0.54 * rn);
      g.uniform1f(u.uCA, 0.0024 + 0.0026 * rn);
      g.uniform1f(u.uTime, f.t);
      g.uniform1f(u.uGlitch, glitch);
      g.uniform2f(u.uRes, size, size);
      g.uniform3f(u.uAccent, f.rgb[1][0], f.rgb[1][1], f.rgb[1][2]);
    });
    return out;
  }

  // Program post tidak lengkap: cukup scene langsung (tetap tanpa bloom).
  drawPass(g, P.scene, null, screen, [], setScene);
  return out;
}

function glitchEnv(t: number): number {
  const c = ((t * 0.31 + 0.19) % 1 + 1) % 1;
  const smooth = (a: number, b: number, x: number) => {
    const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  return smooth(0, 0.02, c) * (1 - smooth(0.02, 0.08, c));
}
