/**
 * Mesin aura es WebGL2 untuk sisi ES (IceFrame) — "Kristal Raymarch 3D".
 *
 * Pipeline (satu konteks WebGL2 bersama, tidak berubah):
 *  1. Scene pass  -> MRT: warna (RGBA16F bila didukung) + mask cahaya HDR.
 *  2. Partikel    -> instanced draw (gl_InstanceID) ke target aditif terpisah.
 *  3. Bright pass -> downsample + threshold ke 1/4 resolusi.
 *  4. Bloom       -> blur horizontal/vertikal 1/4 dan 1/8 resolusi.
 *  5. Composite   -> riak refraksi gelombang beku + aberasi kromatik + tonemap.
 *
 * Yang baru: scene pass sekarang MERAYMARCH geometri 3D sungguhan (SDF), bukan lagi gambar 2D.
 *   - Kristal es prisma segi enam meruncing, tumbuh melingkar dengan kemiringan 3D (ada yang
 *     menghadap kamera, ada yang condong ke belakang avatar) dan kamera perspektif.
 *   - Material kaca es: fresnel, refraksi berdispersi (RGB beda indeks bias), penyerapan warna
 *     menurut ketebalan, hamburan dalam, retakan & gelembung beku, cahaya cincin yang merembes
 *     lewat kristal, spekular menyapu, dan pantulan lingkungan prosedural (aurora + softbox).
 *   - Cincin kaca beku (torus) di tepi bingkai.
 *   - Latar volumetrik: kabut beku ber-fbm, sinar dingin, kabut bawah, tirai aurora.
 *
 *   RARE (1-4)       : cincin kaca + deret kristal + kerak embun rapat
 *   EPIC (5-7)       : + deret kedua yang condong ke kamera, sinar dingin lebih tegas
 *   MYTHIC (8-10)    : + kristal besar condong ke belakang, berlian orbit, tirai aurora
 *   LEGENDARY (11-13): + mahkota kristal, sayap kristal, aurora berlapis
 *
 * Setiap tingkat rarity mencampur fitur lewat bobot halus (W1..W4): panjang kristal dikali bobot,
 * jadi transisi rarity tumbuh pelan, tidak "meletup". Denyut beku (uPulse, 1 -> 0) memicu
 * gelombang kejut yang memuai. Biaya hitung dijaga: deret yang jauh dilewati, dan kanvas kecil
 * memakai lebih sedikit langkah raymarch.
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
  /** 0..4 = polos, rare, epic, mythic, legendary. */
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
const float CAMZ = 6.0;

// ---- state global (diisi di main) ----
float T, PXS, W1, W2, W3, W4, SUB, RAR, GRADE, PULSE;
vec3 P1, P2, P3, ICEW, ICEB, AUR1, AUR2;
// ---- info material dari map() ----
float gMat, gU, gH;

float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}
float noise3(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x), mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x), mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec2 p) {
  return 0.533 * noise(p) + 0.267 * noise(p * 2.03 + 3.1) + 0.133 * noise(p * 4.01 + 7.7) + 0.067 * noise(p * 8.05 + 1.3);
}
float ringNoise(float ang, float k, vec2 off) { return noise(vec2(cos(ang), sin(ang)) * k + off); }
mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec3 hueRot(vec3 c, float a) {
  const vec3 k = vec3(0.57735027);
  float ca = cos(a), sa = sin(a);
  return c * ca + cross(k, c) * sa + k * dot(k, c) * (1.0 - ca);
}

// =====================================================================
//  GEOMETRI 3D
// =====================================================================
float sdHex(vec2 p, float r) {
  const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
  p = abs(p);
  p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
  p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
  return length(p) * sign(p.y);
}

// Kristal prisma segi enam yang meruncing jadi ujung tajam. Sumbu = +x, panjang L, setengah lebar w.
float sdCrystal(vec3 p, float L, float w) {
  float k = clamp((p.x - 0.60 * L) / (0.40 * L), 0.0, 1.0);
  float ww = w * (1.0 - k) * (1.0 - 0.22 * clamp(p.x / L, 0.0, 1.0));
  float d = sdHex(p.yz, max(ww, 0.0005)) * 0.78;
  return max(max(d, -p.x), p.x - L);
}

// Satu deret kristal mengelilingi cincin (domain repetition polar, 3 sel tetangga).
float crystalRow(vec3 p, float N, float R0, float lenB, float lenV, float wB, float tiltB, float tiltV, float rot, float seed, float grow) {
  float ang = atan(p.y, p.x) - rot;
  float c0 = floor(ang / TAU * N + 0.5);
  float best = 1e9;
  for (int k = -1; k <= 1; k++) {
    float ci = c0 + float(k);
    float idx = mod(ci, N);
    float h = hash11(idx * 1.37 + seed);
    float h2 = hash11(idx * 2.91 + seed * 3.7 + 5.0);
    float a = ci / N * TAU + rot + (h2 - 0.5) * 0.55 * TAU / N;
    vec2 er = vec2(cos(a), sin(a));
    vec2 et = vec2(-er.y, er.x);
    vec3 q = vec3(dot(p.xy, er) - R0, dot(p.xy, et), p.z);
    float tilt = tiltB + (h - 0.5) * tiltV;
    float c = cos(tilt), s = sin(tilt);
    q.xz = vec2(c * q.x + s * q.z, -s * q.x + c * q.z);
    q.yz = rot2(h2 * TAU) * q.yz;
    float L = (lenB + lenV * h * h) * grow * (1.0 + 0.06 * sin(T * 0.8 + idx));
    float w = wB * (0.75 + 0.55 * h2) * (0.6 + 0.4 * min(grow, 1.0));
    float d = sdCrystal(q, L, w);
    if (d < best) { best = d; gU = clamp(q.x / max(L, 0.001), 0.0, 1.0); gH = h; }
  }
  return best;
}

// Kristal tunggal dengan sudut, panjang, lebar, dan kemiringan eksplisit.
float singleCrystal(vec3 p, float a, float R0, float L, float w, float tilt, float roll) {
  vec2 er = vec2(cos(a), sin(a));
  vec2 et = vec2(-er.y, er.x);
  vec3 q = vec3(dot(p.xy, er) - R0, dot(p.xy, et), p.z);
  float c = cos(tilt), s = sin(tilt);
  q.xz = vec2(c * q.x + s * q.z, -s * q.x + c * q.z);
  q.yz = rot2(roll) * q.yz;
  float d = sdCrystal(q, L, w);
  gU = clamp(q.x / L, 0.0, 1.0);
  gH = fract(a * 3.7 + L * 5.0);
  return d;
}

// Berlian es (bipiramida lonjong) yang mengorbit.
float sdShard(vec3 p, float s) {
  p = abs(p);
  p.y *= 0.42;
  return (p.x + p.y + p.z - s) * 0.577;
}

// Batas bawah jarak ke satu deret kristal (selubung silinder) supaya deret yang jauh dilewati.
float rowBound(float rxy, float z, float R0, float Lmax) {
  return max(max(rxy - (R0 + Lmax + 0.12), (R0 - 0.22) - rxy), abs(z) - (0.78 * Lmax + 0.12));
}

float map(vec3 p) {
  float rxy = length(p.xy);
  // Cincin kaca beku (torus) di tepi bingkai.
  float d = length(vec2(rxy - 1.020, p.z)) - (0.024 + 0.004 * W2);
  gMat = 1.0; gU = 0.0; gH = 0.0;

  if (W1 > 0.002 && rowBound(rxy, p.z, 0.97, 0.45 + 0.05 * RAR) < d) {
    float dA = crystalRow(p, 16.0 + 2.0 * SUB + 2.0 * RAR, 0.97,
                          0.14 + 0.05 * RAR, 0.24 + 0.05 * RAR, 0.034 + 0.003 * RAR,
                          0.05, 0.9, T * 0.012, 1.0, W1);
    if (dA < d) { d = dA; gMat = 0.0; }
  }
  if (W1 > 0.002 && rowBound(rxy, p.z, 1.0, 0.13) < d) {
    float dF = crystalRow(p, 64.0, 1.0, 0.03, 0.08, 0.013, 0.85, 1.3, -T * 0.008, 21.0, W1);
    if (dF < d) { d = dF; gMat = 0.0; }
  }
  if (W2 > 0.002 && rowBound(rxy, p.z, 1.0, 0.30) < d) {
    float dB = crystalRow(p, 26.0 + 3.0 * SUB, 1.00, 0.10, 0.20, 0.030,
                          0.62, 0.7, -T * 0.02 + 0.2, 7.0, W2);
    if (dB < d) { d = dB; gMat = 0.0; }
  }
  if (W3 > 0.002) {
    if (rowBound(rxy, p.z, 0.98, 0.95) < d) {
      float dC = crystalRow(p, 7.0 + SUB, 0.98, 0.46, 0.46, 0.085,
                            -0.38, 0.55, T * 0.025 + 0.4, 13.0, W3);
      if (dC < d) { d = dC; gMat = 0.0; }
    }
    // Berlian orbit.
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      if (fi > 3.0 + SUB) break;
      float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
      float a = fi * TAU / 6.0 + T * 0.28 * dir + fi * 0.4;
      vec3 c = vec3(cos(a) * 1.62, sin(a) * 1.50, sin(a * 2.0 + T * 0.5 + fi) * 0.45);
      if (length(p - c) - 0.22 < d) {
        vec3 lp = p - c;
        lp.xy = rot2(T * 0.7 * dir + fi) * lp.xy;
        lp.xz = rot2(T * 0.5 + fi * 2.0) * lp.xz;
        float dS = sdShard(lp, 0.115 + 0.020 * mod(fi, 3.0));
        if (dS < d) { d = dS; gMat = 2.0; gU = 0.3; gH = fi / 6.0; }
      }
    }
  }
  if (W4 > 0.002) {
    // Mahkota kristal di puncak.
    if (p.y > 0.35 && abs(p.x) < 1.3) {
      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float m = abs(fi - 2.0);
        float L = (m < 0.5 ? 1.18 : 0.92 - 0.14 * m) * W4;
        float dK = singleCrystal(p, PI * 0.5 + (fi - 2.0) * 0.36, 0.98, L, 0.095 - 0.012 * m, 0.10 + 0.14 * m, fi * 1.3);
        if (dK < d) { d = dK; gMat = 0.0; }
      }
    }
    // Sayap kristal di kiri-kanan, mengarah ke belakang supaya terasa 3D.
    if (abs(p.y) < 1.7) {
      vec3 pm = vec3(abs(p.x), p.y, p.z);
      for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float L = (1.08 - 0.15 * fi) * W4 * (0.85 + 0.05 * SUB);
        float dW = singleCrystal(pm, 0.40 - fi * 0.24 + 0.03 * sin(T * 0.6 + fi), 0.98, L, 0.066 - 0.006 * fi, -0.42 + 0.1 * fi, fi * 0.9);
        if (dW < d) { d = dW; gMat = 0.0; }
      }
    }
  }
  return d;
}

vec3 calcNormal(vec3 p, float e) {
  const vec2 k = vec2(1.0, -1.0);
  return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
}

float thickness(vec3 p, vec3 dir) {
  float t = 0.015;
  for (int i = 0; i < 6; i++) {
    float d = -map(p + dir * t);
    if (d < 0.004) break;
    t += d * 0.95;
  }
  return t;
}

// =====================================================================
//  LINGKUNGAN (dipakai untuk pantulan & refraksi)
// =====================================================================
vec3 env(vec3 d) {
  float y = d.y;
  vec3 deep = vec3(0.012, 0.035, 0.085);
  vec3 col = mix(deep, ICEB * 0.30 + vec3(0.02, 0.05, 0.10), smoothstep(-0.9, 0.7, y));
  // Pita aurora di langit.
  float band = sin(d.x * 4.2 + sin(d.z * 3.0 + T * 0.35) * 1.6 + T * 0.22) * 0.5 + 0.5;
  float hgt = exp(-pow((y - 0.35) / 0.28, 2.0));
  col += mix(AUR1, AUR2, 0.5 + 0.5 * sin(d.x * 2.0 + T * 0.2)) * band * hgt * (0.55 + 0.65 * W3);
  // Softbox terang: kunci kiri-atas, pengisi kanan-bawah, lampu cincin dari belakang.
  vec3 k1 = normalize(vec3(-0.55, 0.78, 0.55));
  vec3 k2 = normalize(vec3(0.75, -0.35, 0.50));
  vec3 k3 = normalize(vec3(0.15, 0.25, -0.95));
  col += ICEW * pow(max(dot(d, k1), 0.0), 18.0) * 2.4;
  col += ICEB * 1.6 * pow(max(dot(d, k2), 0.0), 14.0);
  col += mix(ICEW, P2, 0.4) * pow(max(dot(d, k3), 0.0), 8.0) * 1.5;
  col += ICEW * pow(max(dot(d, vec3(0.0, 1.0, 0.0)), 0.0), 40.0) * 0.8;
  return col;
}

vec3 shadeIce(vec3 P, vec3 N, vec3 rd) {
  float u = gU, h = gH, mat = gMat;
  float ndv = clamp(dot(N, -rd), 0.0, 1.0);
  float fres = 0.04 + 0.96 * pow(1.0 - ndv, 4.5);
  vec3 R = reflect(rd, N);

  vec3 rr = refract(rd, N, 1.0 / 1.305);
  vec3 rg = refract(rd, N, 1.0 / 1.325);
  vec3 rb = refract(rd, N, 1.0 / 1.350);
  vec3 body = vec3(env(rr).r, env(rg).g, env(rb).b);
  float th = thickness(P, rg);
  vec3 absorb = exp(-th * vec3(7.0, 2.4, 0.9));
  body *= absorb;

  // Warna dasar es: biru dalam, bukan putih. Es tebal makin pekat.
  vec3 deep = mix(P1 * P1, P1, 0.45);
  float sss = 1.0 - exp(-th * 5.0);
  body += deep * (0.16 + 0.55 * sss) * (0.45 + 0.55 * ndv);

  // Cahaya cincin merembes lewat kristal: terang di pangkal, memudar ke ujung.
  float conduit = exp(-u * 3.0) * (mat < 0.5 ? 1.0 : 0.25);
  body += mix(P1, P2, 0.35) * conduit * (0.50 + 0.80 * (1.0 - ndv));

  // Diffuse lembut dari dua lampu supaya bentuk terbaca.
  vec3 Lk = normalize(vec3(-0.5, 0.8, 0.6));
  vec3 Lb = normalize(vec3(0.6, -0.4, 0.5));
  float dif = max(dot(N, Lk), 0.0) * 0.55 + max(dot(N, Lb), 0.0) * 0.35;
  body += mix(P1, P2, 0.5) * dif * 0.38;

  // Retakan dan gelembung beku di dalam es.
  float cr = noise3(P * 11.0 + h * 17.0);
  float crack = pow(1.0 - abs(cr * 2.0 - 1.0), 16.0) * (0.25 + sss);
  body += ICEW * crack * 0.40;
  float bub = smoothstep(0.80, 0.86, noise3(P * 22.0 + h * 5.0)) * sss;
  body += ICEW * bub * 0.45;

  // Faset: tiap bidang berbeda terangnya.
  float fac = 0.70 + 0.60 * hash31(floor(N * 2.5 + 7.0 + h * 11.0));
  body *= fac;

  vec3 col = mix(body, env(R), fres);

  // Kilau spekular menyapu, kedip di ujung.
  vec3 L2 = normalize(vec3(cos(T * 0.5) * 0.8, -0.3, 0.6));
  float spec = pow(max(dot(R, Lk), 0.0), 120.0) * 2.6 + pow(max(dot(R, L2), 0.0), 80.0) * 1.6;
  col += ICEW * spec;
  float tipGlow = smoothstep(0.82, 1.0, u) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(T * 1.7 + h * 40.0), 6.0));
  col += mix(ICEW, P2, 0.3) * tipGlow * 0.9;

  // Tepi bidang bersinar tipis.
  col += mix(P2, ICEW, 0.4) * pow(1.0 - ndv, 3.0) * 0.55;

  if (mat > 1.5) col = col * 1.1 + mix(P2, ICEW, 0.4) * 0.25;
  if (mat > 0.5 && mat < 1.5) {
    float a = atan(P.y, P.x);
    col = col * 0.5 + mix(P1, P2, 0.5) * 0.55;
    col += ICEW * (pow(max(0.0, cos(a - T * 0.55)), 28.0) * 1.8 + pow(max(0.0, cos(a + 2.5 - T * 0.31)), 16.0) * 0.8);
  }
  return col;
}

// =====================================================================
//  LATAR VOLUMETRIK
// =====================================================================
float auroraCurtain(vec2 q, float t, float seed) {
  float x = q.x + seed;
  float y0 = 0.50 + 0.18 * sin(x * 2.1 + t * 0.26 + seed * 2.0) + 0.08 * sin(x * 4.7 - t * 0.38);
  float up = q.y - y0;
  float vert = up > 0.0 ? exp(-up * 1.05) : exp(up * up * -110.0);
  float hem = exp(-up * up * 650.0);
  float xwin = exp(-x * x * 0.45);
  float streak = 0.55 + 0.45 * sin(x * 15.0 + sin(x * 3.1 + t * 0.45 + seed) * 3.0 + t * 0.7);
  float fine = 0.72 + 0.28 * sin(x * 39.0 + sin(x * 7.0 + t * 0.6) * 2.0 + seed);
  float shimmer = 0.72 + 0.28 * sin(x * 2.6 - t * 0.55 + seed * 3.0);
  return (vert * pow(max(streak, 0.0), 2.1) * fine + hem * 0.75) * xwin * shimmer;
}

// Pita aurora yang melilit avatar seperti karangan cahaya.
float auroraRibbon(float r, float ang, float t, float R0, float amp, float k, float spd, float w, float seed) {
  float R = R0 + amp * sin(ang * k + t * spd + seed) + 0.5 * amp * sin(ang * (k + 2.0) - t * spd * 0.7 + seed * 2.0);
  float d = r - R;
  float band = exp(-d * d / (w * w));
  float streak = 0.5 + 0.5 * sin(ang * 21.0 + t * 0.8 + sin(ang * 5.0 + seed) * 2.0);
  return band * (0.40 + 0.60 * streak);
}

void main() {
  T = uTime;
  PXS = uPx;
  RAR = clamp(uRarity, 0.0, 4.0);
  GRADE = clamp(uGrade, 0.0, 1.0);
  PULSE = clamp(uPulse, 0.0, 1.0);
  float tier = clamp(uVariant, 1.0, 13.0);
  W1 = smoothstep(0.5, 1.0, RAR);
  W2 = smoothstep(1.25, 1.75, RAR);
  W3 = smoothstep(2.25, 2.75, RAR);
  W4 = smoothstep(3.25, 3.75, RAR);
  float sub = RAR < 1.5 ? tier - 1.0 : (RAR < 2.5 ? tier - 5.0 : (RAR < 3.5 ? tier - 8.0 : tier - 11.0));
  SUB = clamp(sub, 0.0, 3.0);

  P1 = uC1; P2 = uC2; P3 = uC3;
  vec2 q = v * SPAN + vec2(0.0, 0.40);
  float r = length(q);
  float ang = atan(q.y, q.x);
  if (uPrism > 0.5) {
    float ph = 0.60 * sin(T * 0.17 + r * 0.30 + ang * 0.15);
    P1 = hueRot(uC1, ph); P2 = hueRot(uC2, -ph * 0.8); P3 = mix(uC3, hueRot(uC3, ph * 0.5), 0.35);
  }
  ICEW = mix(P3, vec3(1.0), 0.80);
  ICEB = mix(P1, P2, 0.55);
  AUR1 = mix(P2, vec3(0.42, 1.0, 0.82), 0.50);
  AUR2 = mix(P1, vec3(0.62, 0.48, 1.0), 0.50);

  // ---------------- latar: kabut beku, sinar, aurora ----------------
  vec3 emit = vec3(0.0);
  float outside = smoothstep(0.98, 1.06, r);
  float veil = (1.0 - smoothstep(1.2, 2.5, r)) * smoothstep(0.96, 1.02, r);
  vec2 pp = vec2(q.x, q.y * 0.85 + 0.05);
  float cloud = fbm(pp * 1.4 + vec2(T * 0.025, -T * 0.035) + fbm(pp * 0.9 - T * 0.02) * 1.2);
  float wisps = smoothstep(0.38, 0.85, cloud);
  float seep = exp(-(r - 1.0) * 2.4);
  vec3 veilCol = vec3(0.004, 0.012, 0.034) + P1 * (0.020 + 0.080 * wisps + 0.12 * seep) + P2 * (0.012 + 0.050 * (1.0 - wisps) + 0.06 * seep);
  float veilA = veil * (0.50 + 0.08 * smoothstep(0.4, 1.6, uPower));

  if (W1 > 0.002) {
    float crust = 0.75 + 0.25 * ringNoise(ang, 3.0, vec2(T * 0.05, 0.0));
    float halo = exp(-pow((r - 1.09) / 0.06, 2.0)) * crust;
    float seepR = exp(-max(r - 1.0, 0.0) * 4.2) * smoothstep(0.98, 1.04, r);
    emit += mix(P1, P2, 0.35) * (halo * 0.45 + seepR * 0.40) * W1;
  }
  // Sinar dingin dari atas (RARE+ lemah, makin tegas tiap rarity).
  if (W1 > 0.002) {
    float n1 = ringNoise(ang, 2.8, vec2(T * 0.05, 1.7));
    float n2 = ringNoise(ang, 6.0, vec2(-T * 0.04, 9.1));
    float rays = pow(smoothstep(0.38, 0.9, n1 * 0.6 + n2 * 0.4), 1.7);
    float reach = exp(-(r - 1.0) * 1.7) * smoothstep(1.02, 1.15, r);
    float upw = 0.45 + 0.55 * smoothstep(-0.6, 0.9, sin(ang));
    emit += mix(P2, ICEW, 0.5) * rays * reach * upw * (0.12 + 0.12 * W2 + 0.08 * W4);
    // Kabut tebal di bawah.
    float mist = exp(-pow((q.y + 0.95) / 0.42, 2.0)) * (0.55 + 0.45 * fbm(vec2(q.x * 1.5 + T * 0.06, q.y * 2.2 - T * 0.03))) * exp(-q.x * q.x * 0.40) * outside;
    emit += mix(P2, ICEW, 0.5) * mist * (0.10 + 0.10 * W2 + 0.08 * W4) * W1;
  }
  if (W3 > 0.002) {
    float up = q.y - 0.40;
    float au = auroraCurtain(q, T, 0.0) + auroraCurtain(q, T * 0.85, 2.7) * (0.55 + 0.25 * W4) + auroraCurtain(q, T * 0.7, 5.1) * (0.2 + 0.4 * W4 + 0.1 * SUB);
    vec3 auCol = mix(AUR1, AUR2, smoothstep(0.0, 0.9, up));
    emit += auCol * au * 1.7 * W3 * outside;
    vec3 wrA = mix(AUR1, AUR2, 0.5 + 0.5 * sin(ang * 2.0 + T * 0.20));
    float wr = auroraRibbon(r, ang, T, 1.42, 0.08, 3.0, 0.50, 0.065, 0.0) * 0.55;
    wr += auroraRibbon(r, ang, T, 1.70, 0.10, 4.0, -0.40, 0.055, 2.3) * (0.20 + 0.45 * W4);
    wr += auroraRibbon(r, ang, T, 1.98, 0.12, 5.0, 0.32, 0.050, 4.1) * 0.55 * W4;
    emit += mix(wrA, ICEW, 0.20) * wr * 1.3 * W3 * outside;
    emit += mix(AUR1, AUR2, 0.5 + 0.5 * sin(T * 0.3 + ang)) * exp(-pow((r - 1.25) / 0.22, 2.0)) * (0.20 + 0.25 * W4) * W3 * outside;
  }

  // ---------------- raymarch kristal ----------------
  vec3 ro = vec3(0.0, 0.0, CAMZ);
  vec3 rd = normalize(vec3(q, 0.0) - ro);
  vec3 crystalCol = vec3(0.0);
  float cover = 0.0;
  float frontness = 0.0;

  if (W1 > 0.002 && r < 2.45) {
    float t = CAMZ - 2.3;
    float tEnd = CAMZ + 2.3;
    float dmin = 1e9, tmin = t;
    bool hit = false;
    float stepCap = mix(56.0, 32.0, smoothstep(0.012, 0.045, PXS));
    for (int i = 0; i < 56; i++) {
      if (float(i) > stepCap) break;
      vec3 p = ro + rd * t;
      float d = map(p);
      if (d < dmin) { dmin = d; tmin = t; }
      float eps = 0.0012 + PXS * 0.35;
      if (d < eps) { hit = true; break; }
      t += d * 0.82;
      if (t > tEnd) break;
    }
    float pxw = PXS * (CAMZ / SPAN) * 0.5 + 0.0008; // lebar piksel pada jarak scene
    float edgeK = 1.0 - smoothstep(0.0, pxw * 1.6, dmin);
    if (hit || edgeK > 0.01) {
      float tt = hit ? t : tmin;
      vec3 P = ro + rd * tt;
      map(P);
      vec3 N = calcNormal(P, 0.0016 + PXS * 0.5);
      map(P);
      vec3 sc = shadeIce(P, N, rd);
      crystalCol = sc;
      cover = hit ? 1.0 : edgeK;
    }
  }

  // Avatar menutupi r < ~1: jangan gambar apa pun di sana.
  float hole = smoothstep(0.93, 0.99, r);
  cover *= hole;
  crystalCol *= hole;

  // ---------------- gelombang kejut beku ----------------
  float shockPh = 1.0 - pow(max(PULSE, 0.0001), 0.3333);
  if (W1 > 0.002 && PULSE > 0.003) {
    float rad = 1.06 + shockPh * (0.90 + 0.14 * RAR);
    float wv = 0.022 + 0.075 * shockPh;
    float ringS = exp(-pow((r - rad) / wv, 2.0));
    float frag = 0.62 + 0.38 * ringNoise(ang, 6.0, vec2(0.0, 3.3));
    emit += mix(ICEW, P2, 0.35) * ringS * frag * pow(PULSE, 0.9) * (0.85 + 0.18 * RAR) * smoothstep(1.0, 1.06, r) * W1;
  }

  // Napas & kekuatan aura.
  float beat = 0.94 + 0.06 * sin(T * 1.8) + 0.025 * sin(T * 3.6 + 1.3);
  float env2 = (0.50 + 0.28 * clamp(uPower, 0.0, 2.0)) * beat * (0.92 + 0.08 * GRADE);
  emit *= env2 * (1.0 + 0.20 * PULSE);
  crystalCol *= (0.78 + 0.22 * clamp(uPower, 0.0, 2.0)) * (1.0 + 0.25 * PULSE);

  // Mask pudar melingkar + tepi kanvas.
  float mq = length(vec2(q.x, q.y * (q.y > 0.0 ? 0.86 : 1.12)));
  float mask = (1.0 - smoothstep(2.15, 2.56, mq)) * (1.0 - smoothstep(0.90, 0.995, max(abs(v.x), abs(v.y))));

  vec3 emitT = 1.0 - exp(-emit);
  vec3 bg = min(veilCol * veilA + emitT, vec3(1.0));
  float bgA = max(veilA, max(emitT.r, max(emitT.g, emitT.b)));
  bg = min(bg, vec3(bgA));

  vec3 cT = 1.0 - exp(-crystalCol * 1.05);
  float cA = cover * 0.97;
  vec3 pre = cT * cover + bg * (1.0 - cA);
  float a = cA + bgA * (1.0 - cA);
  pre = min(pre, vec3(a));

  oCol = vec4(pre * mask, a * mask);
  oBright = vec4((emit + crystalCol * cover * 0.85) * mask, 1.0);
}`;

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
  // 0 = butir bokeh lembut (mengorbit), 1 = kepingan jatuh, 2 = kilau bintang (mengorbit, berkedip)
  float kind = a4 < 0.30 ? 0.0 : (a4 < 0.66 ? 1.0 : 2.0);
  float t = uTime;
  float rar = clamp(uRarity, 0.0, 4.0);

  vec2 center;
  float depth;
  if (kind > 0.5 && kind < 1.5) {
    float spd = 0.10 + 0.12 * a3;
    float x = (a1 * 2.0 - 1.0) * 1.95 + 0.16 * sin(t * (0.35 + 0.4 * a2) + a1 * 20.0);
    float y = 3.0 - mod(t * spd + a2 * 5.2, 5.2);
    center = vec2(x, y);
    depth = 0.62 + 0.38 * a3;
  } else {
    float dir = a2 > 0.5 ? 1.0 : -1.0;
    float speed = dir * (0.08 + 0.16 * a3) * (0.8 + 0.1 * uGrade);
    float theta = a1 * TAU + t * speed;
    float rad = kind > 1.5 ? 1.06 + 0.70 * pow(a2, 1.1) : 1.12 + 0.82 * pow(a2, 1.1);
    float tilt = (a3 - 0.5) * 0.7;
    float ct = cos(tilt), st = sin(tilt);
    vec2 orb = vec2(cos(theta) * rad, sin(theta) * rad * 0.84);
    float z = orb.y * 0.5;
    vec2 xy = vec2(orb.x, orb.y * ct - z * st);
    float zz = orb.y * st + z * ct;
    depth = 0.66 + 0.34 * (0.5 + 0.5 * zz / max(rad, 0.001));
    center = xy + vec2(0.0, 0.06);
    center.y -= 0.06 * sin(t * 0.4 + a1 * 20.0);
    center.x += 0.05 * sin(t * 0.5 + a2 * 14.0);
  }

  float sz = kind < 0.5 ? 0.020 + 0.030 * a3 : (kind < 1.5 ? 0.060 + 0.050 * a3 : 0.110 + 0.100 * a3);
  float baseSize = sz * depth * (0.86 + 0.035 * rar);
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  vec2 qp = center + corner * 2.0 * baseSize - vec2(baseSize);

  vec2 ndc = vec2(qp.x / SPAN, (qp.y - 0.40) / SPAN);
  gl_Position = vec4(ndc, 0.0, 1.0);

  float rq = length(vec2(qp.x, qp.y * (qp.y > 0.0 ? 0.86 : 1.12)));
  float edge = 1.0 - smoothstep(2.16, 2.52, rq);
  float inner = smoothstep(0.98, 1.10, length(qp));
  vC = corner * 2.0 - 1.0;
  vKind = kind;
  vRot = a1 * 6.28 + fi * 1.7 + t * (a2 - 0.5) * 0.8;

  float tw = 0.5 + 0.5 * sin(t * (1.2 + 2.2 * a2) + a1 * 50.0);
  float kindAmp = kind > 1.5 ? 0.20 + 1.60 * tw * tw * tw : (kind < 0.5 ? 0.75 + 0.25 * sin(t * 0.9 + a1 * 30.0) : 1.0);
  vAlpha = (0.55 + 0.45 * a4) * depth * (0.55 + 0.45 * clamp(uPower, 0.0, 2.0)) * edge * inner * (0.74 + 0.05 * rar) * kindAmp * (1.0 + 0.8 * uPulse);

  vec3 col = mix(uC1, uC2, a3);
  col = mix(col, vec3(1.0), kind > 1.5 ? 0.70 : (kind > 0.5 ? 0.62 : 0.40));
  if (uPrism > 0.5) col = hueRot(col, t * 0.20 + rq * 0.16);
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
    // Kepingan salju 6 sudut yang berputar pelan.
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
    // Kilau bintang empat sudut dengan inti putih panas.
    vec2 ad = abs(c);
    float d2 = dot(c, c);
    float star = exp(-ad.x * ad.y * 30.0) * exp(-d2 * 3.2) * 1.7 + exp(-d2 * 28.0) * 1.3;
    shape = star * (1.0 - smoothstep(0.85, 1.0, sqrt(d2)));
    col = mix(col, vec3(1.0), 0.45);
  } else {
    // Butir salju lembut (bola bokeh).
    float d = length(c);
    shape = exp(-d * d * 6.0) * (1.0 - smoothstep(0.7, 1.0, d));
    col = mix(col, vec3(1.0), 0.4);
  }
  float I = shape * vAlpha * 1.15;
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
  vec3 c = b + texture(uParts, uv).rgb * 0.90;
  c /= 1.0 + 0.28 * max(c.r, max(c.g, c.b));
  float l = max(c.r, max(c.g, c.b));
  const float thr = 0.46;
  const float knee = 0.30;
  float soft = clamp(l - thr + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 0.0001);
  float k = max(soft, l - thr) / max(l, 0.0001);
  o = vec4(c * k * 0.85, 1.0);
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
  o = vec4(acc / wsum * 0.55, 1.0);
}`;

const COMP_FS = `#version 300 es
precision highp float;
in vec2 v;
uniform sampler2D uScene, uParts, uB1, uB2, uStreak;
uniform float uK1, uK2, uK3, uCA, uTime, uGlitch, uRar;
uniform vec2 uRes;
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

  // Gelombang kejut beku membias cahaya seperti lensa kaca yang lewat.
  vec2 qv = v * SPAN + vec2(0.0, 0.40);
  float rq = length(qv);
  float shockPh = 1.0 - pow(max(uGlitch, 0.0001), 0.3333);
  float rad = 1.04 + shockPh * (0.90 + 0.14 * uRar);
  float sw = exp(-pow((rq - rad) / 0.11, 2.0)) * uGlitch * step(0.003, uGlitch);
  vec2 duv = (qv / max(rq, 0.001)) * sw * 0.0065;
  vec2 suv = uv - duv;

  // Aberasi kromatik sangat tipis (kilau bias kristal).
  float ca = uCA * 0.5 + 0.0012 * uGlitch;
  vec2 d = (suv - 0.5) * ca;
  vec4 sr = texture(uScene, suv - d);
  vec4 sg = texture(uScene, suv);
  vec4 sb = texture(uScene, suv + d);
  vec3 s = vec3(sr.r, sg.g, sb.b);
  float a = max(max(sr.a, sg.a), sb.a);

  vec4 pp = texture(uParts, suv);
  a = max(a, pp.a);

  // Bloom lembut + kilau es tipis.
  vec3 b1 = texture(uB1, uv).rgb * uK1;
  vec3 b2 = texture(uB2, uv).rgb * uK2;
  vec3 st = texture(uStreak, uv).rgb * uK3 * mix(vec3(1.0), uAccent, 0.3);
  vec3 bl = b1 + b2 + st;
  vec3 bt = 1.0 - exp(-bl * 0.95);

  vec3 rgb = s + pp.rgb * 0.95 + bt;

  // Embun beku di sudut kanvas.
  float corner = smoothstep(0.6, 1.3, length(v * vec2(0.95, 1.0)));
  rgb += uAccent * corner * 0.022;

  // Edge fade: nol tepat di tepi kanvas supaya tidak tampak kotak.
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
    streak: makeProg(ctx, FULL_VS, STREAK_FS, ["uTex", "uSpread"]),
    comp: makeProg(ctx, FULL_VS, COMP_FS, [
      "uScene", "uParts", "uB1", "uB2", "uStreak",
      "uK1", "uK2", "uK3", "uCA", "uTime", "uGlitch", "uRar", "uRes", "uAccent",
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

  const A = makeTarget(ctx, size, size, internal, type, 2);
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

  const setScene = (u: Prog["u"]) => {
    g.uniform3f(u.uC1, f.rgb[0][0], f.rgb[0][1], f.rgb[0][2]);
    g.uniform3f(u.uC2, f.rgb[1][0], f.rgb[1][1], f.rgb[1][2]);
    g.uniform3f(u.uC3, f.rgb[2][0], f.rgb[2][1], f.rgb[2][2]);
    g.uniform1f(u.uTime, f.t);
    g.uniform1f(u.uPower, f.power);
    g.uniform1f(u.uGrade, f.grade);
    g.uniform1f(u.uPrism, f.prism ? 1 : 0);
    g.uniform1f(u.uRarity, Math.min(4, Math.max(0, f.rarity)));
    g.uniform1f(u.uVariant, Math.min(13, Math.max(1, f.variant)));
    g.uniform1f(u.uPulse, Math.max(0, Math.min(1, f.pulse)));
    g.uniform1f(u.uPx, (2 * SPAN) / size);
  };

  const rig = getRig(g, size);
  if (!rig) {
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
      g.uniform1f(u.uRarity, Math.min(4, Math.max(0, f.rarity)));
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

    // 6. Kilau horizontal tipis.
    drawPass(g, P.streak!, rig.S, [0, 0, rig.S.w, rig.S.h], [rig.Q0.tex], (u) => {
      g.uniform1i(u.uTex, 0);
      g.uniform1f(u.uSpread, 0.020);
    });

    // 7. Composite ke layar.
    const rarity = Math.min(4, Math.max(0, f.rarity));
    const rn = rarity / 4;
    drawPass(g, P.comp!, null, screen, [rig.A.tex, rig.P.tex, rig.Q0.tex, rig.E0.tex, rig.S.tex], (u) => {
      g.uniform1i(u.uScene, 0);
      g.uniform1i(u.uParts, 1);
      g.uniform1i(u.uB1, 2);
      g.uniform1i(u.uB2, 3);
      g.uniform1i(u.uStreak, 4);
      g.uniform1f(u.uK1, 0.28 + 0.18 * rn);
      g.uniform1f(u.uK2, 0.32 + 0.26 * rn);
      g.uniform1f(u.uK3, 0.10 + 0.16 * rn);
      g.uniform1f(u.uCA, 0.0014 + 0.0014 * rn);
      g.uniform1f(u.uTime, f.t);
      g.uniform1f(u.uGlitch, Math.max(0, Math.min(1, f.pulse)));
      g.uniform1f(u.uRar, rarity);
      g.uniform2f(u.uRes, size, size);
      g.uniform3f(u.uAccent, f.rgb[1][0], f.rgb[1][1], f.rgb[1][2]);
    });
    return out;
  }

  drawPass(g, P.scene, null, screen, [], setScene);
  return out;
}