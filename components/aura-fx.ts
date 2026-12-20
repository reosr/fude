/**
 * Aura FX: lapisan VFX bergaya game AAA di atas aura dark.
 *
 * Tiga lapis, semuanya digambar ADITIF ke tekstur scene SEBELUM bloom, jadi semuanya ikut menyala:
 *  1. Overlay shader (satu segitiga layar penuh): shockwave "power surge", sinar dewa, sabetan,
 *     pita energi, naga, simbol tak terhingga, pilar cahaya + halo, galaksi spiral, prominensa
 *     plasma, dan pedang hantu. Tiap rank menyalakan set-piece sendiri (lihat FX_TIERS).
 *  2. Sistem partikel GPU: posisi dihitung seluruhnya di vertex shader dari waktu + seed
 *     (tanpa update di CPU), sprite memanjang searah gerak (motion stretch), warna menurut umur.
 *  3. Event "surge": tiap beberapa detik aura meledak (cincin kejut + semburan partikel + denyut
 *     kecerahan), sinkron antara shader dan partikel lewat waktu yang sama.
 *
 * Tidak ada dependensi DOM saat import, jadi aman dipakai di SSR.
 */

export const AURA_SPAN = 2.6;
export const AURA_LIFT = 0.2;
const S = AURA_SPAN.toFixed(2);
const L2 = (AURA_LIFT * 2).toFixed(2);

// ----------------------------------------------------------------------------------------------
// Konfigurasi per rank (indeks 0..13, sama dengan tierIndex di RankFrame)
// ----------------------------------------------------------------------------------------------

export type FxTier = {
  /** Periode surge dalam detik (harus pembagi 640: 4, 5, atau 8). */
  P: number;
  /** x = surge, y = sinar dewa, z = sabetan, w = pita energi. */
  fa: [number, number, number, number];
  /** x = naga, y = tak terhingga, z = pilar cahaya, w = halo. */
  fb: [number, number, number, number];
  /** x = galaksi, y = prominensa plasma, z = pedang hantu, w = lidah api matahari. */
  fc: [number, number, number, number];
  /** Jumlah partikel (sebelum dikali fx). */
  n: number;
  /** Ukuran partikel biasa (jari-jari bingkai = 1). */
  sz: number;
  /** Seberapa panjang ekor partikel biasa. */
  stretch: number;
  /** Gerak partikel biasa: [keluar, naik, putar, goyang]. Naik negatif = jatuh. */
  pm: [number, number, number, number];
  /** Bagian partikel yang berbentuk khusus (0..1). */
  spec: number;
  /** 0 bara, 1 kelopak, 2 serpihan (tajam, untuk petir/baja), 3 bintang, 4 orb, 5 tetes, 6 bulu, 7 daun, 9 lidah api cair. */
  shape: number;
  /** Ukuran partikel khusus. */
  specSz: number;
  /** Gerak partikel khusus. */
  pm2: [number, number, number, number];
  /** Warna partikel khusus (0..255). */
  cs: [number, number, number];
};

const T = (t: FxTier): FxTier => t;

export const FX_TIERS: FxTier[] = [
  // 0 Minarai: polos
  T({ P: 8, fa: [0, 0, 0, 0], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 0, sz: 0.03, stretch: 0.1, pm: [0.3, 1, 0, 0.1], spec: 0, shape: 0, specSz: 0.05, pm2: [0.3, 1, 0, 0.1], cs: [255, 255, 255] }),
  // 1 Kenshi: kunang-kunang roh
  T({ P: 8, fa: [0, 0, 0, 0.35], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 34, sz: 0.026, stretch: 0.09, pm: [0.25, 0.9, 0.4, 0.14], spec: 0.35, shape: 4, specSz: 0.05, pm2: [0.18, 0.5, 0.6, 0.2], cs: [190, 205, 255] }),
  // 2 Bushi: angin dan bara racun
  T({ P: 8, fa: [0, 0, 0.55, 0.3], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 56, sz: 0.027, stretch: 0.1, pm: [0.3, 1.0, 0.5, 0.16], spec: 0.5, shape: 0, specSz: 0.05, pm2: [0.5, 0.25, 1.6, 0.5], cs: [175, 255, 110] }),
  // 3 Samurai: sabetan merah + denyut pertama
  T({ P: 8, fa: [0.5, 0, 0.95, 0], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0.6], n: 90, sz: 0.028, stretch: 0.14, pm: [0.45, 1.4, 0.2, 0.12], spec: 0.2, shape: 0, specSz: 0.05, pm2: [1.0, 0.6, 0.3, 0.1], cs: [255, 160, 120] }),
  // 4 Hatamoto: badai listrik
  T({ P: 8, fa: [0.6, 0, 0.3, 0.65], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 130, sz: 0.026, stretch: 0.2, pm: [0.9, 0.6, 0.2, 0.3], spec: 0.35, shape: 2, specSz: 0.055, pm2: [1.5, 0.2, 0.0, 0.25], cs: [245, 220, 255] }),
  // 5 Daimyo: arus air + gelembung
  T({ P: 8, fa: [0.65, 0, 0, 0.95], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 170, sz: 0.026, stretch: 0.12, pm: [0.4, 1.2, 1.0, 0.18], spec: 0.35, shape: 4, specSz: 0.07, pm2: [0.35, 1.1, 1.4, 0.22], cs: [190, 245, 255] }),
  // 6 Shogun: sinar emas + tetesan lebur
  T({ P: 5, fa: [0.8, 0.85, 0, 0.4], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0.8], n: 220, sz: 0.03, stretch: 0.14, pm: [0.5, 1.5, 0.3, 0.12], spec: 0.3, shape: 5, specSz: 0.06, pm2: [0.22, -2.4, 0.0, 0.08], cs: [255, 205, 90] }),
  // 7 Tenkaichi: galaksi + bintang
  T({ P: 5, fa: [0.8, 0.2, 0, 0.3], fb: [0, 0, 0, 0], fc: [1, 0, 0, 0], n: 280, sz: 0.026, stretch: 0.12, pm: [0.5, 0.8, 1.2, 0.2], spec: 0.4, shape: 3, specSz: 0.09, pm2: [0.4, 0.5, 1.6, 0.25], cs: [255, 215, 245] }),
  // 8 Hao: ledakan serpihan
  T({ P: 5, fa: [1, 0.65, 0.4, 0.4], fb: [0, 0, 0, 0], fc: [0, 0, 0, 1], n: 340, sz: 0.032, stretch: 0.2, pm: [1.2, 1.2, 0.15, 0.15], spec: 0.4, shape: 0, specSz: 0.05, pm2: [1.5, 0.6, 0.4, 0.2], cs: [255, 190, 90] }),
  // 9 Ryujin: naga
  T({ P: 5, fa: [0.85, 0.3, 0, 0], fb: [1, 0, 0, 0], fc: [0, 0, 0, 0], n: 380, sz: 0.028, stretch: 0.14, pm: [0.6, 1.1, 1.4, 0.2], spec: 0.3, shape: 4, specSz: 0.06, pm2: [0.6, 0.6, 1.8, 0.2], cs: [170, 255, 215] }),
  // 10 Mugen: tak terhingga
  T({ P: 4, fa: [0.9, 0.25, 0, 0], fb: [0, 1, 0, 0], fc: [0.55, 0, 0, 0], n: 420, sz: 0.028, stretch: 0.14, pm: [0.6, 0.9, 1.0, 0.2], spec: 0.45, shape: 3, specSz: 0.095, pm2: [0.5, 0.5, 1.4, 0.3], cs: [255, 215, 255] }),
  // 11 Tenjin: pilar langit + halo + bulu
  T({ P: 4, fa: [0.9, 0.35, 0, 0], fb: [0, 0, 1, 1], fc: [0, 0, 0, 0], n: 460, sz: 0.027, stretch: 0.12, pm: [0.45, 1.3, 0.3, 0.16], spec: 0.5, shape: 6, specSz: 0.1, pm2: [0.3, -0.7, 0.9, 0.6], cs: [245, 245, 255] }),
  // 12 Kensei: pedang hantu + sabetan + petir
  T({ P: 4, fa: [1, 0.4, 1, 0], fb: [0, 0, 0, 0], fc: [0, 0, 1, 0], n: 520, sz: 0.03, stretch: 0.2, pm: [0.9, 0.9, 0.2, 0.15], spec: 0.4, shape: 2, specSz: 0.085, pm2: [1.6, 0.4, 0.2, 0.15], cs: [232, 238, 252] }),
  // 13 Nihonjin: gerhana + prominensa + bara gerhana
  T({ P: 4, fa: [1, 0.7, 0.35, 0], fb: [0, 0, 0, 0.55], fc: [0.3, 1, 0, 0], n: 640, sz: 0.03, stretch: 0.14, pm: [0.7, 1.0, 0.8, 0.2], spec: 0.6, shape: 0, specSz: 0.05, pm2: [1.0, 0.25, 2.8, 0.8], cs: [255, 120, 150] }),
];

/**
 * Konfigurasi FX sisi LIGHT (dan gaya CINCIN), indeks sama dengan rank. Memakai mesin yang sama dengan dark,
 * tapi hanya efek yang lembut dan suci: surge, pita energi, sinar halus, galaksi; tanpa sabetan/naga/pedang
 * (efek tajam dan bayangan gelap tidak cocok untuk tema terang).
 * shape 8 = hati, 1 = kelopak, 3 = bintang, 4 = orb/gelembung.
 */
export const LIGHT_FX_TIERS: FxTier[] = [
  // 0 Minarai: polos
  T({ P: 8, fa: [0, 0, 0, 0], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 0, sz: 0.03, stretch: 0.05, pm: [0.3, 1, 0, 0.1], spec: 0, shape: 8, specSz: 0.05, pm2: [0.3, 1, 0, 0.1], cs: [255, 255, 255] }),
  // 1 Kenshi: kunang-kunang pastel
  T({ P: 8, fa: [0, 0, 0, 0], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 24, sz: 0.022, stretch: 0.04, pm: [0.2, 0.7, 0.5, 0.14], spec: 0.4, shape: 4, specSz: 0.06, pm2: [0.18, 0.5, 0.6, 0.2], cs: [255, 215, 235] }),
  // 2 Bushi: gelembung dan hati kecil
  T({ P: 8, fa: [0, 0, 0, 0], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 36, sz: 0.022, stretch: 0.04, pm: [0.22, 0.8, 0.5, 0.16], spec: 0.5, shape: 8, specSz: 0.06, pm2: [0.25, 0.7, 0.8, 0.22], cs: [255, 175, 205] }),
  // 3 Samurai: kelopak pertama
  T({ P: 8, fa: [0.3, 0, 0, 0], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 54, sz: 0.022, stretch: 0.04, pm: [0.25, 0.8, 0.5, 0.16], spec: 0.55, shape: 1, specSz: 0.075, pm2: [0.4, -0.35, 1.6, 0.5], cs: [255, 190, 215] }),
  // 4 Hatamoto: surge lembut + pita energi
  T({ P: 8, fa: [0.45, 0, 0, 0.5], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 76, sz: 0.022, stretch: 0.05, pm: [0.35, 0.8, 0.8, 0.18], spec: 0.5, shape: 8, specSz: 0.075, pm2: [0.4, 0.6, 1.0, 0.22], cs: [255, 180, 220] }),
  // 5 Daimyo: badai kelopak
  T({ P: 8, fa: [0.55, 0, 0, 0.6], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 100, sz: 0.022, stretch: 0.05, pm: [0.4, 0.9, 1.0, 0.18], spec: 0.6, shape: 1, specSz: 0.08, pm2: [0.6, -0.4, 2.0, 0.6], cs: [255, 195, 220] }),
  // 6 Shogun: bintang berkelip
  T({ P: 5, fa: [0.65, 0.3, 0, 0.7], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 130, sz: 0.024, stretch: 0.05, pm: [0.45, 1.0, 0.8, 0.2], spec: 0.5, shape: 3, specSz: 0.085, pm2: [0.4, 0.5, 1.4, 0.25], cs: [255, 240, 190] }),
  // 7 Tenkaichi: hati dan bintang, sinar lembut
  T({ P: 5, fa: [0.7, 0.4, 0, 0.8], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 165, sz: 0.024, stretch: 0.05, pm: [0.5, 1.0, 1.0, 0.2], spec: 0.55, shape: 8, specSz: 0.085, pm2: [0.45, 0.7, 1.2, 0.25], cs: [255, 175, 210] }),
  // 8 Hao: galaksi pertama
  T({ P: 5, fa: [0.8, 0.4, 0, 0.8], fb: [0, 0, 0, 0], fc: [0.55, 0, 0, 0], n: 200, sz: 0.024, stretch: 0.05, pm: [0.55, 1.0, 1.2, 0.2], spec: 0.55, shape: 3, specSz: 0.09, pm2: [0.45, 0.6, 1.5, 0.25], cs: [235, 215, 255] }),
  // 9 Ryujin: gelembung dan galaksi
  T({ P: 5, fa: [0.85, 0.45, 0, 0.9], fb: [0, 0, 0, 0], fc: [0.6, 0, 0, 0], n: 240, sz: 0.024, stretch: 0.05, pm: [0.6, 1.1, 1.2, 0.2], spec: 0.55, shape: 4, specSz: 0.085, pm2: [0.5, 0.9, 1.5, 0.25], cs: [200, 245, 235] }),
  // 10 Mugen: galaksi lebih penuh
  T({ P: 4, fa: [0.9, 0.5, 0, 0.95], fb: [0, 0, 0, 0], fc: [0.7, 0, 0, 0], n: 290, sz: 0.024, stretch: 0.05, pm: [0.6, 1.0, 1.3, 0.22], spec: 0.6, shape: 8, specSz: 0.09, pm2: [0.5, 0.7, 1.6, 0.28], cs: [255, 200, 225] }),
  // 11 Tenjin: hujan bintang
  T({ P: 4, fa: [0.95, 0.55, 0, 1], fb: [0, 0, 0, 0], fc: [0.8, 0, 0, 0], n: 350, sz: 0.024, stretch: 0.05, pm: [0.55, 1.1, 1.3, 0.22], spec: 0.6, shape: 3, specSz: 0.1, pm2: [0.45, 0.4, 1.8, 0.3], cs: [225, 215, 255] }),
  // 12 Kensei: badai kelopak dan lavender
  T({ P: 4, fa: [1, 0.6, 0, 1], fb: [0, 0, 0, 0], fc: [0.85, 0, 0, 0], n: 430, sz: 0.026, stretch: 0.05, pm: [0.7, 1.0, 1.5, 0.22], spec: 0.65, shape: 1, specSz: 0.095, pm2: [0.9, -0.3, 2.6, 0.7], cs: [255, 185, 215] }),
  // 13 Nihonjin: kembang api, galaksi dan pita penuh
  T({ P: 4, fa: [1, 0.7, 0, 1], fb: [0, 0, 0, 0], fc: [1, 0, 0, 0], n: 560, sz: 0.026, stretch: 0.05, pm: [0.8, 1.0, 1.5, 0.24], spec: 0.7, shape: 8, specSz: 0.1, pm2: [0.9, 0.6, 2.0, 0.3], cs: [255, 170, 210] }),
];

// ----------------------------------------------------------------------------------------------
// Overlay fragment shader
// ----------------------------------------------------------------------------------------------

export const FX_VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;

export const FX_FS = `#version 300 es
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
in vec2 v;
out vec4 fragColor;
uniform vec3 c1, c2, c3;
uniform float t, power, fxk, surgeP;
uniform vec4 fa, fb, fc;

const float PI = 3.14159265;
const float TAU = 6.2831853;

float hash(vec2 p){ return fract(sin(dot(mod(p, 64.0), vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){ return 0.57 * noise(p) + 0.29 * noise(p * 2.03) + 0.14 * noise(p * 4.01); }
float wrapA(float x){ return mod(x + PI, TAU) - PI; }
vec3 hotcol(float k){ return mix(c3, vec3(1.0), k); }

// 1. SURGE: cincin kejut yang memuai + kilat di cincin + ekor bergerigi.
vec3 surgeFx(vec2 q, float r){
  float ub = mod(t, surgeP) / 1.6;
  if (ub > 1.0) return vec3(0.0);
  float e = 1.0 - exp(-3.2 * ub);
  float R = 1.0 + 0.95 * e;
  float th = mix(0.05, 0.17, ub);
  float d = r - R;
  vec2 dir = q / max(r, 0.001);
  float jag = 0.55 + 0.45 * noise(dir * 5.0 + vec2(t * 2.0, 0.0));
  float front = exp(-d * d / (th * th * 0.5)) * jag;
  float tail = (d < 0.0 ? exp(d * 4.5) : 0.0) * 0.4 * (0.4 + 0.6 * noise(dir * 9.0 + vec2(0.0, t * 3.0)));
  float fade = (1.0 - ub) * (1.0 - ub);
  float flash = exp(-ub * 12.0) * exp(-pow(r - 1.05, 2.0) * 9.0) * 0.75;
  return (mix(c2, vec3(1.0), 0.3) * (front * 1.5 + tail) + hotcol(0.5) * flash) * fade;
}

// 2. SINAR DEWA: berkas cahaya radial yang berputar lambat dari noise sudut.
vec3 godrays(vec2 q, float r){
  vec2 dir = q / max(r, 0.001);
  float n1 = fbm(dir * 3.0 + vec2(t * 0.09, -t * 0.06));
  float n2 = noise(dir * 8.5 + vec2(-t * 0.2, t * 0.13));
  float ray = pow(smoothstep(0.36, 0.86, n1 * 0.72 + n2 * 0.38), 2.0);
  float rx = max(r - 1.0, 0.0);
  float fall = exp(-rx * 0.9) * smoothstep(0.96, 1.12, r);
  return mix(c2, vec3(1.0), 0.35) * ray * fall * 1.5;
}

// 3. SABETAN: tiga busur bulan sabit yang menyapu cepat lalu memudar.
vec3 slashes(float r, float ang, inout float dk){
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float per = 1.7 + 0.55 * fi;
    float cyc = t / per + fi * 0.31;
    float u = fract(cyc);
    float id = floor(cyc) + fi * 13.0;
    float a0 = hash(vec2(id, 3.7)) * TAU - PI;
    float dirS = hash(vec2(id, 1.3)) > 0.5 ? 1.0 : -1.0;
    float sweep = 1.0 - pow(1.0 - clamp(u / 0.34, 0.0, 1.0), 3.0);
    float span = 1.7 + 0.9 * hash(vec2(id, 5.5));
    float head = a0 + dirS * (sweep - 0.5) * span;
    float da = wrapA(ang - head) * dirS;
    float len = max(span * sweep, 0.05);
    float tl = clamp(-da / len, 0.0, 1.0);
    float behind = da <= 0.02 ? 1.0 : 0.0;
    float R = 1.24 + 0.5 * hash(vec2(id, 7.7)) + (hash(vec2(id, 9.1)) - 0.5) * 0.7 * tl;
    float thick = 0.038 * (1.0 - tl) + 0.004;
    float dr = r - R;
    float body = exp(-dr * dr / (thick * thick)) * (1.0 - tl) * behind;
    float glow = exp(-dr * dr / (thick * thick * 36.0)) * 0.3 * (1.0 - tl) * behind;
    float hd = exp(-da * da * 30.0 - dr * dr * 420.0) * 1.7;
    float life = 1.0 - smoothstep(0.34, 0.85, u);
    dk = max(dk, exp(-dr * dr / (thick * thick * 14.0)) * (1.0 - tl) * behind * life * 0.55);
    acc += (mix(c2, vec3(1.0), 0.55) * (body * 1.7 + hd) + c1 * glow) * life;
  }
  return acc;
}

// 4. PITA ENERGI: aliran cahaya melingkar bergelombang dengan kepala terang.
vec3 ribbons(float r, float ang, float amt){
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float on = smoothstep(fi * 0.28 - 0.1, fi * 0.28 + 0.2, amt);
    float spd = (0.9 - 0.25 * fi) * (mod(fi, 2.0) < 0.5 ? 1.0 : -1.0);
    float head = t * spd + fi * 2.1;
    float dd = wrapA(ang - head) * sign(spd);
    float tl = clamp(-dd / (2.6 - 0.5 * fi), 0.0, 1.0);
    float behind = dd <= 0.03 ? 1.0 : 0.0;
    float R = 1.17 + 0.13 * fi + 0.07 * sin(3.0 * ang + t * (1.7 + fi) + fi * 3.0) + 0.04 * sin(5.0 * ang - t * 2.3);
    float d = r - R;
    float w = 0.016 + 0.01 * (1.0 - tl);
    float core = exp(-d * d / (w * w)) * pow(1.0 - tl, 1.5) * behind;
    float halo = exp(-d * d / (w * w * 40.0)) * 0.22 * pow(1.0 - tl, 1.3) * behind;
    float hd = exp(-dd * dd * 90.0 - d * d * 900.0) * 2.0;
    vec3 col = mix(mix(c1, c2, 0.5 + 0.5 * mod(fi, 2.0)), vec3(1.0), 0.25);
    acc += (col * (core * 1.6 + halo) + hotcol(0.7) * hd) * on;
  }
  return acc;
}

float segDist(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
float ellMask(vec2 p, vec2 c, vec2 rad){
  return 1.0 - smoothstep(0.78, 1.0, length((p - c) / rad));
}
float ellRim(vec2 p, vec2 c, vec2 rad){
  float d = length((p - c) / rad);
  return exp(-pow((d - 0.92) / 0.075, 2.0));
}

// 5. NAGA (Ryujin/Orochi): naga timur yang mengejar mutiara api mengelilingi foto.
// Badan ular bersisik dengan gelombang berjalan dari kepala ke ekor, punggung bergerigi miring ke belakang,
// surai api yang mengalir, empat kaki bercakar yang melangkah, ekor berumbai api, dan kepala dengan tanduk bercabang,
// mata menyala berpupil celah, taring, rahang yang membuka, kumis panjang berujung manik, serta semburan energi ke mutiara.
// Denyut energi mengalir ke arah kepala, dan tiap surge mengirim gelombang cahaya dari kepala ke ekor.

// Kapsul meruncing: jarak bertanda ke ruas a-b (jari-jari ra di a, rb di b).
float tube(vec2 p, vec2 a, vec2 b, float ra, float rb){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}
float smin(float a, float b, float k){
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float fillOf(float sdf, float aa){ return 1.0 - smoothstep(-aa, aa, sdf); }
float glowOf(float sdf, float w){ return exp(-sdf * sdf / (w * w)); }
vec2 rot2(vec2 p, float a){
  float cs = cos(a), sn = sin(a);
  return vec2(cs * p.x - sn * p.y, sn * p.x + cs * p.y);
}

// Taring runcing. dir = -1 menggantung ke bawah, +1 mencuat ke atas.
float fang(vec2 p, vec2 base, float len, float wid, float dir){
  float s = (p.y - base.y) * dir / len;
  if (s < 0.0 || s > 1.0) return 0.0;
  float cx = p.x - base.x + 0.035 * s * s;
  float w = wid * (1.0 - s);
  return 1.0 - smoothstep(w * 0.6, w, abs(cx));
}

// Tanduk bercabang (rusa naga): batang melengkung ke belakang dengan dua cabang.
float hornSdf(vec2 p, float sw){
  vec2 h0 = vec2(-0.02, 0.105);
  vec2 h1 = vec2(-0.16, 0.205);
  vec2 h2 = vec2(-0.31, 0.215 + sw * 0.6);
  vec2 h3 = vec2(-0.47, 0.150 + sw * 1.6);
  float d = tube(p, h0, h1, 0.034, 0.026);
  d = min(d, tube(p, h1, h2, 0.026, 0.016));
  d = min(d, tube(p, h2, h3, 0.016, 0.004));
  d = min(d, tube(p, h1, vec2(-0.115, 0.365 + sw * 0.5), 0.018, 0.004));
  d = min(d, tube(p, h2, vec2(-0.30 + sw * 0.4, 0.375 + sw), 0.013, 0.004));
  return d;
}

// Kepala. hq: x = arah maju, y = ke luar cincin. hfill = seberapa tertutup kepala di piksel ini.
vec3 dragonHead(vec2 hq, vec3 bc, float open, float roar, inout float dk, out float hfill){
  vec3 L = vec3(0.0);
  float sw = 0.025 * sin(t * 2.0 + 1.0);

  // Tanduk: yang jauh lebih redup dan sedikit bergeser supaya ada kedalaman.
  vec2 hqf = rot2(hq - vec2(0.03, -0.015), -0.16);
  float hornF = hornSdf(hqf, -sw * 0.8);
  float hornN = hornSdf(hq, sw);
  float hf = fillOf(hornF, 0.005);
  float hn = fillOf(hornN, 0.005);
  float hk = clamp(length(hq - vec2(-0.02, 0.105)) / 0.5, 0.0, 1.0);
  vec3 hornCol = mix(mix(c3, c1, 0.3), vec3(1.0), hk * 0.75);
  L += hornCol * (hf * 0.08 + glowOf(hornF, 0.008) * 0.25);
  L += hornCol * (hn * 0.15 + glowOf(hornN, 0.008) * 1.1);
  dk = max(dk, max(hf * 0.35, hn * 0.7));

  // Siluet: tengkorak, moncong, hidung, alis, pipi, rahang bawah, dagu.
  float skull = tube(hq, vec2(-0.07, 0.03), vec2(0.13, 0.045), 0.118, 0.090);
  float snoutU = tube(hq, vec2(0.12, 0.04), vec2(0.37, 0.020), 0.076, 0.046);
  float nose = length((hq - vec2(0.395, 0.036)) / vec2(1.2, 1.0)) - 0.048;
  float brow = tube(hq, vec2(0.015, 0.112), vec2(0.20, 0.098), 0.030, 0.020);
  float cheek = tube(hq, vec2(-0.10, -0.015), vec2(0.04, -0.07), 0.075, 0.05);
  float jaw = tube(hq, vec2(-0.03, -0.060), vec2(0.30, -0.070 - open), 0.058, 0.026);
  float chin = length(hq - vec2(0.325, -0.072 - open)) - 0.030;
  float sdUp = smin(smin(skull, snoutU, 0.05), smin(nose, brow, 0.02), 0.03);
  float sdLo = smin(smin(jaw, chin, 0.03), cheek, 0.05);
  float sdHead = min(sdUp, sdLo);

  float fill = fillOf(sdHead, 0.006);
  float rimH = glowOf(sdHead, 0.010);
  float shade = 0.5 + 0.5 * smoothstep(-0.12, 0.12, hq.y);
  float hs = 0.75 + 0.25 * cos(hq.x * 70.0 + hq.y * 40.0) * cos(hq.y * 60.0 - hq.x * 30.0);
  L += bc * fill * (0.05 + 0.20 * shade * hs);
  L += hotcol(0.8) * rimH * 1.5 * (0.6 + 0.4 * shade);
  dk = max(dk, fill * 0.9);
  hfill = fill;

  // Isi mulut menyala saat rahang membuka.
  float gx = smoothstep(0.03, 0.10, hq.x) * (1.0 - smoothstep(0.30, 0.40, hq.x));
  float gap = smoothstep(0.0, 0.010, sdUp) * smoothstep(0.0, 0.010, sdLo) * (1.0 - smoothstep(0.03, 0.06, max(sdUp, sdLo))) * gx;
  L += mix(hotcol(0.5), vec3(1.0, 0.85, 0.5), 0.5) * gap * (0.5 + 1.8 * roar);

  // Sirip pipi (insang) yang bergoyang.
  float fr = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    vec2 a = vec2(-0.06, -0.02 - 0.02 * fi);
    vec2 b = a + vec2(-0.20 - 0.04 * fi, 0.05 - 0.07 * fi + 0.035 * sin(t * 3.0 + fi * 1.5));
    fr = max(fr, 1.0 - smoothstep(0.004, 0.012, segDist(hq, a, b)));
  }
  L += mix(c2, vec3(1.0), 0.4) * fr * 1.1;

  // Mata: almond miring, pupil celah, berkedip sesekali.
  float blink = 1.0 - pow(max(sin(t * 0.83 + 2.0), 0.0), 90.0);
  vec2 ep = rot2(hq - vec2(0.088, 0.062), 0.35);
  float eyeD = length(ep / vec2(0.050, 0.022 * (0.15 + 0.85 * blink)));
  float eye = 1.0 - smoothstep(0.75, 1.0, eyeD);
  float pupil = 1.0 - smoothstep(0.0, 1.0, length(ep / vec2(0.007, 0.019)));
  vec3 eyeCol = mix(vec3(1.0, 0.92, 0.55), vec3(1.0), 0.3);
  L += eyeCol * eye * (1.0 - 0.8 * pupil) * 2.8;
  L += hotcol(0.7) * exp(-dot(ep, ep) * 600.0) * 0.6;

  // Lubang hidung menyala mengikuti tarikan napas.
  vec2 np = (hq - vec2(0.392, 0.050)) / vec2(0.016, 0.010);
  L += hotcol(0.9) * exp(-dot(np, np) * 1.5) * (0.4 + 0.6 * roar);

  // Taring atas dan bawah.
  float fu = max(fang(hq, vec2(0.305, -0.026), 0.085, 0.022, -1.0), fang(hq, vec2(0.18, -0.034), 0.055, 0.017, -1.0));
  float fl = max(fang(hq, vec2(0.265, -0.044 - open), 0.060, 0.016, 1.0), fang(hq, vec2(0.345, -0.050 - open), 0.040, 0.013, 1.0));
  L += vec3(1.0, 0.98, 0.9) * max(fu, fl) * 1.5;

  // Kumis panjang: maju lalu melengkung ke belakang, ujungnya lambat mengikuti (jeda gelombang), berujung manik.
  float wk = 0.0;
  float bead = 0.0;
  if (hq.x > -0.85 && hq.x < 0.5 && abs(hq.y) < 0.42) {
    for (int k = 0; k < 2; k++) {
      float sg = k == 0 ? 1.0 : -1.0;
      float ph = float(k) * 1.9;
      vec2 prev = vec2(0.33, 0.012 * sg);
      vec2 tip = prev;
      float best = 9.0;
      float bs = 0.0;
      for (int i = 1; i <= 10; i++) {
        float s = float(i) / 10.0;
        float lag = s * s;
        vec2 cur = vec2(
          0.33 + 0.46 * s - 1.5 * s * s,
          sg * (0.01 + 0.23 * s * (1.0 - 0.35 * s)) + 0.085 * sin(s * 5.5 - t * 3.0 + ph) * lag + 0.03 * sin(t * 1.3 + ph) * s
        );
        float d = segDist(hq, prev, cur);
        if (d < best) { best = d; bs = s - 0.05; }
        prev = cur;
        tip = cur;
      }
      float w = 0.0085 * (1.0 - 0.7 * bs);
      wk = max(wk, exp(-best * best / (w * w)) * (1.0 - 0.5 * bs));
      vec2 bd = hq - tip;
      bead = max(bead, exp(-dot(bd, bd) * 900.0) * (0.7 + 0.3 * sin(t * 5.0 + ph)));
    }
  }
  L += mix(c2, vec3(1.0), 0.45) * wk * 1.2 + hotcol(0.85) * bead * 1.6;
  return L;
}

// Semburan energi dari moncong menuju mutiara (bidang kepala tanpa rotasi).
vec3 dragonBeam(vec2 p, float roar){
  float x0 = 0.43;
  float x1 = 0.80;
  if (p.x < x0 || p.x > x1) return vec3(0.0);
  float k = (p.x - x0) / (x1 - x0);
  float yc = mix(-0.015, 0.03, k) + 0.022 * sin(p.x * 22.0 - t * 11.0) * (0.3 + k) + 0.012 * sin(p.x * 41.0 - t * 19.0);
  float w = 0.008 + 0.012 * k;
  float dy = p.y - yc;
  float core = exp(-dy * dy / (w * w));
  float soft = exp(-dy * dy / (w * w * 14.0)) * 0.3;
  float n = 0.55 + 0.45 * noise(vec2(p.x * 16.0 - t * 9.0, dy * 20.0));
  float vis = smoothstep(0.0, 0.1, k) * (1.0 - smoothstep(0.85, 1.0, k)) * (0.35 + 0.65 * roar);
  return mix(c2, vec3(1.0), 0.45) * (core * 1.8 + soft) * n * vis;
}

// Mutiara api yang dikejar naga: inti putih, pusaran, cincin tepi, lidah api, dan kilau bintang berputar.
vec3 dragonPearl(vec2 p, float roar){
  vec2 c = vec2(0.92 + 0.05 * sin(t * 1.6), 0.03 + 0.05 * sin(t * 2.1 + 1.0));
  vec2 d = p - c;
  float rd = length(d);
  if (rd > 0.5) return vec3(0.0);
  float a = atan(d.y, d.x);
  float pcore = exp(-rd * rd / 0.0016);
  float pdisc = 1.0 - smoothstep(0.050, 0.062, rd);
  float swirl = 0.5 + 0.5 * sin(a * 3.0 + rd * 55.0 - t * 5.0 + 2.0 * noise(d * 14.0 + t));
  float prim = exp(-pow((rd - 0.058) / 0.009, 2.0));
  float flick = fbm(vec2(a * 2.0 + t * 1.2, rd * 18.0 - t * 4.0));
  float flame = smoothstep(0.35, 0.8, flick) * smoothstep(0.30, 0.06, rd) * smoothstep(0.045, 0.07, rd);
  float glw = exp(-rd * 11.0) * (0.5 + 0.4 * roar);
  vec2 sp = abs(rot2(d, t * 0.5));
  float star = exp(-sp.x * sp.y * 900.0) * exp(-rd * rd * 30.0);
  vec3 pc = mix(c2, vec3(1.0), 0.55);
  return pc * (pdisc * (0.35 + 0.8 * swirl) + prim * 1.6)
       + vec3(1.0) * (pcore * 2.2 + star * 1.2)
       + mix(c1, c2, 0.5) * (flame * 1.1 + glw * 0.45);
}

// Simpangan jalur kepala (radial) sebagai fungsi waktu. Beberapa frekuensi tak sebanding + bentuk miring (bukan sinus murni),
// jadi liukannya tidak berulang kaku dan ada tikungan tajam diselingi lengkung landai.
float pathLat(float tau){
  float a = 0.9 * tau;
  float b = 1.55 * tau + 1.0;
  return 0.115 * sin(a + 0.55 * sin(a * 0.5 + 0.7)) + 0.055 * sin(b + 0.6 * sin(b)) + 0.03 * sin(2.7 * tau + 2.0);
}

vec3 dragon(float r, float ang, inout float dk){
  if (r < 0.9 || r > 2.5) return vec3(0.0);
  const float LB = 4.7;   // panjang badan (radian)
  const float VB = 0.34;  // kecepatan jejak: badan di sc melewati titik yang dilewati kepala sc/VB detik lalu

  // Irama: roar memuncak bersama surge, di sela itu berdenyut pelan.
  float surgeK = exp(-mod(t, surgeP) * 1.8);
  float roar = max(0.6 * pow(0.5 + 0.5 * sin(t * 1.5), 2.0), surgeK);
  float open = 0.014 + 0.040 * roar;

  // Kepala melaju, melambat, melesat lagi.
  float headA = t * 0.34 + 0.32 * sin(t * 0.6) + 0.05 * sin(t * 2.3 + 1.0);
  float dd = wrapA(ang - headA);
  float sc = mod(-dd, TAU);       // jarak ke belakang kepala (radian)

  // ---------- Kepala + mutiara ----------
  // Gerak jalur: badan mengikuti jejak kepala (follow-the-leader). Sebelum surge badan menggulung (coil), saat surge terlepas.
  float coil = smoothstep(surgeP - 1.3, surgeP - 0.1, mod(t, surgeP));
  float amp = 0.9 * (1.0 + 0.45 * coil - 0.3 * surgeK);
  float lat0 = pathLat(t);
  float latD = (pathLat(t + 0.05) - pathLat(t - 0.05)) / 0.1;
  float Rh = 1.42 + amp * lat0 + 0.012 * sin(t * 2.4);
  float headSlope = -amp * latD / VB / Rh;
  vec2 hq0 = vec2(dd * r, r - Rh) / 1.3;
  // Kepala menghadap arah geraknya, ditambah anggukan, getar kecil saat meraung, dan sentakan saat surge.
  float hr = atan(headSlope) + 0.08 * sin(t * 1.3) + 0.12 * roar + 0.025 * roar * sin(t * 17.0) - 0.16 * surgeK;
  vec2 hq = rot2(hq0, hr);
  vec3 bc0 = mix(c1, c2, 0.5 + 0.5 * sin(t));
  vec3 Lh = vec3(0.0);
  float hfill = 0.0;
  if (hq0.x > -0.95 && hq0.x < 1.35 && abs(hq0.y) < 0.62) {
    Lh += dragonHead(hq, bc0, open, roar, dk, hfill);
    Lh += dragonBeam(hq0, roar) + dragonPearl(hq0, roar);
  }

  // ---------- Badan ----------
  float bodyVis = 1.0 - smoothstep(LB - 0.25, LB, sc);
  float tau = t - sc / VB;
  float whip = 1.0 + 0.5 * smoothstep(1.8, LB, sc);        // ekor mencambuk lebih lebar
  float latB = pathLat(tau);
  float latBd = (pathLat(tau + 0.05) - pathLat(tau - 0.05)) / 0.1;
  float R = 1.42 + amp * whip * latB
          + 0.010 * sin(sc * 10.0 - t * 6.0) * smoothstep(0.0, 0.5, sc)
          + 0.012 * sin(t * 2.4) * (1.0 - smoothstep(0.0, 1.0, sc));
  float slope = -amp * whip * latBd / VB / R;
  float dpr = (r - R) / sqrt(1.0 + slope * slope);   // jarak tegak lurus ke garis tengah

  // Gelombang denyut surge: menyapu dari kepala ke ekor, badan menggembung sesaat.
  float wv = mod(t, surgeP) * 3.2;
  float pulse = exp(-pow((sc - wv) / 0.55, 2.0));
  float prof = pow(clamp(1.0 - sc / (LB + 0.1), 0.0, 1.0), 0.62);
  float th = (0.028 + 0.118 * prof) * (1.0 + 0.10 * sin(sc * 6.0 - t * 4.5) + 0.09 * pulse + 0.06 * coil);

  float sa = sc * 1.42;
  float u = dpr / max(th, 0.001);               // -1 perut ... +1 punggung
  float au = abs(u);
  float edge = 1.0 - smoothstep(0.82, 1.0, au);
  float rimB = exp(-pow((au - 0.93) / 0.07, 2.0));

  // Sisik: baris bergeser setengah sel, tepi sisik terang, kilau kecil.
  float row = floor(dpr * 26.0 + 100.0);
  float cx = sa * 21.0 + 0.25 * sin(sc * 3.0 - t * 2.5) + 0.5 * mod(row, 2.0);
  vec2 sf = vec2(fract(cx) - 0.5, fract(dpr * 26.0) - 0.5);
  float sd = length(vec2(sf.x, sf.y * 1.15));
  float scale = smoothstep(0.30, 0.50, sd);
  float scaleHi = 1.0 - smoothstep(0.0, 0.34, length(sf - vec2(0.1, 0.12)));

  vec3 bodyCol = mix(c1, c2, 0.5 + 0.5 * sin(sc * 2.2 - t));
  float belly = smoothstep(-0.25, -0.75, u);
  float plates = 0.7 + 0.3 * cos(sa * 48.0);
  float flowP = pow(0.5 + 0.5 * sin(sc * 2.8 + t * 3.0), 6.0);     // denyut energi menuju kepala
  float spec = pow(0.5 + 0.5 * sin(sc * 4.0 - t * 1.8 + u * 1.5), 10.0);
  float ridge = exp(-pow((u - 0.55) / 0.12, 2.0));

  vec3 Lb = bodyCol * edge * (0.05 + 0.16 * scale + 0.11 * scaleHi)
          + mix(c1, c2, 0.65) * edge * belly * plates * 0.22
          + hotcol(0.75) * rimB * 1.9
          + hotcol(0.7) * (ridge * 0.55 + rimB * 0.6) * flowP * 1.4
          + c2 * edge * spec * 0.45
          + hotcol(0.8) * (edge * 0.5 + rimB) * pulse * 0.9;
  dk = max(dk, edge * bodyVis * 0.82);

  // Duri punggung: segitiga miring ke belakang, tinggi bergelombang, ujung memutih.
  float hgt = (0.045 + 0.30 * th) * (0.75 + 0.25 * sin(sc * 9.0 - t * 2.5));
  float yb = dpr - th * 0.92;
  float cellp = fract(sc * 8.0 - yb * (7.0 + 3.0 * sin(sc * 2.5 - t * 3.5)));
  float yh = clamp(yb / hgt, 0.0, 1.0);
  float sw2 = 0.5 * (1.0 - yh) + 0.02;
  float spineM = (1.0 - smoothstep(sw2 * 0.65, sw2, abs(cellp - 0.5))) * step(0.0, yb) * step(yb, hgt) * smoothstep(0.1, 0.45, sc);
  float spineIn = (1.0 - smoothstep(sw2 * 0.45, sw2 * 0.62, abs(cellp - 0.5))) * step(0.0, yb) * step(yb, hgt);
  vec3 spineCol = mix(c2, vec3(1.0), pow(yh, 2.0) * 0.7);
  Lb += spineCol * (spineM * 0.35 + max(spineM - spineIn * 0.7, 0.0) * 1.5);

  // Surai api: untaian cahaya yang mengalir dari belakang kepala sepanjang leher.
  float mane = 0.0;
  if (sc < 2.2) {
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float lenS = 1.0 + 0.35 * fi;
      float off = th * 0.85 + 0.03 + 0.05 * fi
                + 0.06 * sin(sc * 4.0 - t * 3.0 + fi * 1.7 + 1.5 * sin(t * 1.1)) * smoothstep(0.0, 0.8, sc)
                + sc * 0.035 * (0.4 + fi * 0.3);
      float w = 0.0085 * (1.0 - 0.8 * sc / lenS);
      float lineM = exp(-pow((dpr - off) / max(w, 0.002), 2.0)) * smoothstep(0.02, 0.2, sc) * (1.0 - smoothstep(lenS * 0.6, lenS, sc));
      mane += lineM * (0.6 + 0.4 * sin(sc * 12.0 - t * 5.0 + fi));
    }
  }
  Lb += mix(c2, vec3(1.0), 0.45) * mane * 1.3;

  vec3 Ll = vec3(0.0);
  // Kaki: dua pasang (sisi jauh lebih redup), melangkah bergantian, tiga cakar.
  for (int j = 0; j < 4; j++) {
    float fj = float(j);
    float sc0 = j < 2 ? 1.2 + 0.32 * fj : 3.1 + 0.32 * (fj - 2.0);
    float farSide = mod(fj, 2.0);
    vec2 lp = vec2((sc - sc0) * R, dpr);
    if (abs(lp.x) > 0.5 || lp.y > 0.0 || lp.y < -0.5) continue;
    float thL = 0.028 + 0.118 * pow(clamp(1.0 - sc0 / (LB + 0.1), 0.0, 1.0), 0.62);
    vec2 hip = vec2(0.0, -thL * 0.8);
    float dirx = j < 2 ? -1.0 : 1.0;
    float stp = headA * 7.0 + fj * 1.7 + sc0;   // langkah ikut jarak tempuh: cepat saat melesat, pelan saat meluncur
    vec2 knee = hip + vec2(dirx * (0.03 + 0.055 * sin(stp)), -0.085);
    vec2 paw = knee + vec2(dirx * (0.06 + 0.07 * sin(stp - 1.2)), -0.075 + 0.025 * cos(stp - 1.2));
    float legSd = min(tube(lp, hip, knee, 0.030, 0.019), tube(lp, knee, paw, 0.019, 0.011));
    float clawSd = 9.0;
    for (int k = 0; k < 3; k++) {
      float fk = float(k) - 1.0;
      vec2 tipC = paw + vec2(dirx * (0.045 - 0.010 * abs(fk)), fk * 0.028 - 0.018);
      clawSd = min(clawSd, tube(lp, paw, tipC, 0.009, 0.0015));
    }
    float dim = farSide > 0.5 ? 0.5 : 1.0;
    float legFill = fillOf(legSd, 0.004);
    Ll += (bodyCol * legFill * 0.12 + hotcol(0.75) * glowOf(legSd, 0.007) * 1.4) * dim;
    Ll += vec3(1.0, 0.97, 0.88) * fillOf(clawSd, 0.003) * 1.3 * dim;
    dk = max(dk, legFill * 0.7 * dim);
  }

  // Ekor berumbai: lima untai api mengipas dan menggeliat dari ujung badan.
  vec3 Lt = vec3(0.0);
  float tx = (sc - (LB - 0.05)) * R;
  if (tx > 0.0 && tx < 0.6) {
    for (int i = 0; i < 5; i++) {
      float fi = float(i) - 2.0;
      float len = 0.50 - 0.07 * abs(fi);
      float yi = fi * 0.11 * tx + 0.05 * sin(tx * 9.0 - t * 3.5 + fi * 1.4) * tx;
      float wd = 0.009 * (1.0 - tx / len);
      float lineT = exp(-pow((dpr - yi) / max(wd, 0.002), 2.0)) * (1.0 - smoothstep(len * 0.6, len, tx));
      Lt += mix(c2, c3, abs(fi) / 2.0) * lineT * 1.4 * (0.7 + 0.3 * sin(tx * 20.0 - t * 6.0 + fi));
    }
  }

  // Badan tertutup kepala di tempat kepala berada.
  return (Lb * bodyVis + Ll + Lt) * (1.0 - 0.9 * hfill) + Lh;
}

// 6. TAK TERHINGGA (Mugen): lemniscate yang mengitari foto dengan dua kepala komet.
vec3 infinityFx(vec2 q, float r, inout float dk){
  if (r > 2.45) return vec3(0.0);
  float rot = 0.22 * sin(t * 0.35);
  float cr = cos(rot), sr = sin(rot);
  vec2 p = vec2(cr * q.x + sr * q.y, -sr * q.x + cr * q.y);
  float dmin = 9.0;
  float sbest = 0.0;
  vec2 prev = vec2(2.05, 0.0);
  for (int i = 1; i <= 36; i++) {
    float s = float(i) / 36.0;
    float th = s * TAU;
    float sn = sin(th), cs0 = cos(th);
    float den = 1.0 + sn * sn;
    vec2 pt = vec2(2.05 * cs0 / den, 3.1 * sn * cs0 / den);
    vec2 pa = p - prev, ba = pt - prev;
    float hh = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
    float d = length(pa - ba * hh);
    if (d < dmin) { dmin = d; sbest = (float(i - 1) + hh) / 36.0; }
    prev = pt;
  }
  float b1 = fract(t * 0.14 - sbest + 0.5) - 0.5;
  float b2 = fract(t * 0.14 + 0.5 - sbest + 0.5) - 0.5;
  float tr = max(b1 > 0.0 ? exp(-b1 * 5.5) : exp(b1 * 70.0), b2 > 0.0 ? exp(-b2 * 5.5) : exp(b2 * 70.0));
  float hd = max(exp(-b1 * b1 * 900.0), exp(-b2 * b2 * 900.0));
  float line = exp(-dmin * dmin / 0.0026);
  float glow = exp(-dmin * dmin / 0.06);
  vec3 col = mix(c1, c2, 0.5 + 0.5 * sin(sbest * TAU * 2.0 + t));
  dk = max(dk, exp(-dmin * dmin / 0.011) * 0.7 * (0.4 + 0.6 * tr));
  return col * (line * (0.45 + 1.7 * tr) + glow * 0.2 * (0.3 + tr)) + hotcol(0.8) * line * hd * 2.6;
}

// 7. PILAR LANGIT (Tenjin): kolom cahaya dengan pita yang bergulir naik.
vec3 pillars(vec2 q, float r){
  float e = 0.0;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float x0 = (fi - 3.0) * 0.42 + 0.05 * sin(t * 0.5 + fi * 2.0);
    float w = 0.045 + 0.04 * hash(vec2(fi, 2.0));
    float dx = q.x - x0;
    float beam = exp(-dx * dx / (w * w));
    float bands = 0.5 + 0.5 * sin(q.y * 6.0 - t * (2.2 + fi * 0.3) + fi * 1.7);
    float flick = 0.65 + 0.35 * noise(vec2(fi * 3.0, t * 1.3));
    float vy = smoothstep(0.7, 1.3, q.y) * (1.0 - smoothstep(2.3, 2.9, q.y)) + 0.35 * smoothstep(-2.0, -0.8, q.y) * (1.0 - smoothstep(-0.6, 0.2, q.y));
    float h = 0.6 + 0.4 * hash(vec2(fi, 6.0));
    e += beam * bands * flick * vy * h * (1.0 - smoothstep(0.5, 1.4, abs(x0)) * 0.5);
  }
  float outside = smoothstep(0.95, 1.15, r);
  return mix(c2, vec3(1.0), 0.55) * e * 0.9 * outside;
}

// Halo malaikat yang melayang di atas kepala (dengan bayangan gelap supaya tetap terbaca di atas api terang).
vec3 halo(vec2 q, inout float dk){
  vec2 c = q - vec2(0.0, 1.62 + 0.04 * sin(t * 1.4));
  vec2 e = vec2(c.x / 0.74, c.y / 0.17);
  float d = length(e) - 1.0;
  float ring = exp(-d * d * 220.0);
  float glow = exp(-d * d * 12.0) * 0.3;
  float ang = atan(c.y / 0.17, c.x / 0.74);
  float sweep = 0.5 + 0.5 * pow(0.5 + 0.5 * cos(ang - t * 1.8), 3.0);
  dk = max(dk, exp(-d * d * 18.0) * 0.8);
  return mix(vec3(1.0), c3, 0.3) * (ring * sweep * 2.6 + glow);
}

// 8. GALAKSI (Tenkaichi, Mugen): lengan spiral logaritmik dengan debu dan bintang.
vec3 galaxy(vec2 q, float r, float ang){
  float lr = log(max(r, 0.25));
  float arms = pow(0.5 + 0.5 * cos(3.0 * ang - 4.2 * lr - t * 0.55), 2.6);
  float a2 = ang - 1.15 * r + t * 0.12;
  vec2 pp = r * vec2(cos(a2), sin(a2));
  float dust = smoothstep(0.35, 0.8, fbm(pp * 1.9 + 4.0));
  float fall = exp(-max(r - 1.0, 0.0) * 0.8) * smoothstep(0.98, 1.12, r) * (1.0 - smoothstep(1.9, 2.4, r));
  vec2 gp = pp * 9.0;
  vec2 id = floor(gp);
  vec2 f = fract(gp) - 0.5;
  float h = hash(id), h2 = hash(id + 3.3);
  vec2 d = f - (vec2(h, h2) - 0.5) * 0.6;
  float tw = 0.5 + 0.5 * sin(t * (2.0 + 3.0 * h2) + h * 30.0);
  float star = step(0.78, h) * exp(-dot(d, d) * 90.0) * (0.4 + 0.6 * tw);
  vec3 L = mix(c1, c2, 0.5) * arms * dust * fall * 1.2 + mix(c2, vec3(1.0), 0.5) * star * fall * 2.2;
  L += hotcol(0.5) * arms * exp(-max(r - 1.0, 0.0) * 5.0) * 0.5 * smoothstep(0.98, 1.1, r);
  return L;
}

// 9. PROMINENSA (Nihonjin): busur plasma yang meletup dari tepi gerhana lalu melengkung kembali.
vec3 prominences(float r, float ang){
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float per = 3.4 + fi * 0.9;
    float cyc = t / per + fi * 0.27;
    float u = fract(cyc);
    float id = floor(cyc) + fi * 7.0;
    float a0 = hash(vec2(id, fi + 1.0)) * TAU - PI;
    float span = 0.55 + 0.45 * hash(vec2(id, 4.4));
    float x = wrapA(ang - a0) / span + 0.5;
    float inx = step(0.0, x) * step(x, 1.0);
    float grow = smoothstep(0.0, 0.3, u) * (1.0 - smoothstep(0.65, 1.0, u));
    float hgt = (0.38 + 0.4 * hash(vec2(id, 8.8))) * pow(max(sin(PI * clamp(x, 0.0, 1.0)), 0.0), 0.75) * grow;
    float Rb = 1.3;
    float d = r - (Rb + hgt);
    float line = exp(-d * d / 0.0005) * inx * grow;
    float curtain = smoothstep(Rb - 0.01, Rb + 0.02, r) * (1.0 - smoothstep(Rb + hgt - 0.05, Rb + hgt, r)) * inx * grow * (0.35 + 0.65 * noise(vec2(x * 8.0, r * 6.0 - t * 2.0)));
    vec3 col = mix(c1 * 1.5, vec3(1.0, 0.55, 0.45), 0.5);
    acc += col * (line * 1.6 + curtain * 0.5) + vec3(1.0, 0.85, 0.8) * line * 0.4;
  }
  return acc;
}

// 10. PEDANG HANTU (Kensei): sepuluh bilah spektral meluncur keluar bergantian dari lingkar foto.
vec3 blades(float r, float ang, inout float dk){
  const float N = 10.0;
  float rot = t * 0.3;
  float cell = (ang + rot) / TAU * N;
  float idx = floor(cell + 0.5);
  float lat = (fract(cell + 0.5) - 0.5) * TAU / N * r;
  float k = fract(t * 0.2 + idx * 0.137);
  float launch = smoothstep(0.0, 0.3, k) * (1.0 - smoothstep(0.72, 1.0, k));
  float r0 = 1.06 + 0.55 * smoothstep(0.0, 0.34, k);
  float along = r - r0;
  float L = 0.85 + 0.35 * hash(vec2(idx, 3.0));
  float tp = clamp(along / L, 0.0, 1.0);
  float w = 0.06 * pow(1.0 - tp, 0.75) * smoothstep(0.0, 0.05, along);
  float body = (1.0 - smoothstep(w * 0.6, w, abs(lat))) * step(0.0, along) * step(along, L);
  float edge = exp(-pow(abs(lat) - w * 0.9, 2.0) / (w * w * 0.03 + 0.00003)) * step(0.0, along) * step(along, L);
  float spine = exp(-lat * lat * 1800.0) * step(0.0, along) * step(along, L) * (0.6 + 0.4 * sin(along * 30.0 - t * 8.0));
  float guard = (1.0 - smoothstep(0.0, 0.012, abs(along + 0.01))) * (1.0 - smoothstep(0.07, 0.1, abs(lat)));
  float hilt = (1.0 - smoothstep(0.008, 0.016, abs(lat))) * step(-0.17, along) * step(along, -0.01);
  float glow = exp(-lat * lat / 0.012) * exp(-pow(along - L * 0.4, 2.0) / 0.4) * 0.12;
  dk = max(dk, (1.0 - smoothstep(w * 0.9, w * 2.4 + 0.004, abs(lat))) * step(-0.18, along) * step(along, L + 0.02) * launch * 0.75);
  float I = (body * 0.55 + edge * 1.3 + spine * 0.6 + guard * 1.1 + hilt * 0.8) * launch + glow * launch;
  return mix(c2, vec3(1.0), 0.55) * I * 1.3 + c1 * glow * launch * 0.5;
}

// 11. LIDAH MATAHARI (Hao, Samurai, Shogun): lengkung api cair yang menyembur dari cincin lalu melengkung kembali,
// seperti prominensa matahari. Tiap lengkung punya empat untai yang bergejolak dan mengalir, tirai api tipis,
// dan gumpalan plasma yang lepas dari puncaknya lalu naik. Semuanya berdenyut mengikuti surge.
vec3 solarFlares(float r, float ang){
  vec3 acc = vec3(0.0);
  float pump = 1.0 + 0.7 * exp(-mod(t, surgeP) * 2.4);
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float per = 2.4 + fi * 0.45;
    float cyc = t / per + fi * 0.17;
    float u = fract(cyc);
    float id = floor(cyc) + fi * 11.0;
    float a0 = hash(vec2(id, fi + 2.0)) * TAU - PI;
    float span = 0.65 + 0.6 * hash(vec2(id, 4.1));
    float x = wrapA(ang - a0) / span + 0.5;
    float inx = step(0.0, x) * step(x, 1.0);
    float grow = smoothstep(0.0, 0.22, u) * (1.0 - smoothstep(0.62, 1.0, u));
    float xc = clamp(x, 0.0, 1.0);
    float arch = pow(max(sin(PI * pow(xc, 0.85)), 0.0), 0.8);
    float Hm = 0.35 + 0.45 * hash(vec2(id, 8.8));
    float H = Hm * grow * (0.9 + 0.1 * pump);
    float R0 = 1.04;
    for (int k = 0; k < 4; k++) {
      float fk = float(k);
      float hs = H * (1.0 - 0.14 * fk);
      float wob = (noise(vec2(xc * 4.0 + fk * 3.0 + fi * 5.0, t * 1.1 + fk)) - 0.5) * 0.16 * arch
                + sin(xc * 9.0 - t * 3.0 + fk * 1.7 + fi) * 0.025 * arch;
      float d = r - (R0 + hs * arch + wob);
      float w = (0.016 + 0.04 * (1.0 - arch)) * (1.0 - 0.13 * fk) * (0.85 + 0.3 * sin(t * 5.0 + fk * 2.0 + fi));
      float line = exp(-d * d / (w * w));
      float flow = 0.5 + 0.5 * sin(xc * 18.0 - t * 6.0 + fk * 2.0 + fi);
      vec3 lc = mix(mix(c1, c2, 0.5), vec3(1.0, 0.92, 0.65), 0.3 + 0.35 * (1.0 - fk * 0.3));
      acc += lc * line * (0.35 + flow) * grow * inx * 1.35 * pump;
    }
    float top = R0 + H * arch;
    float curtain = smoothstep(R0 - 0.01, R0 + 0.02, r) * (1.0 - smoothstep(top - 0.07, top, r)) * grow * inx
                  * (0.25 + 0.75 * noise(vec2(xc * 7.0 + fi, r * 5.0 - t * 2.4)));
    acc += c1 * curtain * 0.5 * pump;
    // gumpalan plasma lepas dari puncak lengkung lalu naik dan memudar
    float rel = smoothstep(0.45, 0.58, u) * (1.0 - smoothstep(0.72, 1.0, u));
    for (int j = 0; j < 3; j++) {
      float fj = float(j);
      float bx = 0.28 + 0.22 * fj;
      float bArch = pow(max(sin(PI * pow(bx, 0.85)), 0.0), 0.8);
      float ba = a0 + (bx - 0.5) * span;
      float br = R0 + Hm * 0.55 * bArch + max(u - 0.45, 0.0) * (1.0 + 0.4 * fj);
      float da = wrapA(ang - ba) * r;
      float dr = r - br;
      float blob = exp(-(da * da * 1.6 + dr * dr) / 0.0018) * rel;
      acc += mix(c2, vec3(1.0, 0.9, 0.6), 0.5) * blob * 1.4 * pump;
    }
  }
  return acc;
}

void main(){
  vec2 q = v * ${S} + vec2(0.0, ${L2});
  float r = length(q);
  float ang = atan(q.y, q.x);
  float rr = length(vec2(q.x, q.y * (q.y > 0.0 ? 0.88 : 1.14)));
  float mask = (1.0 - smoothstep(1.8, 2.42, rr)) * (1.0 - smoothstep(0.86, 1.0, max(abs(v.x), abs(v.y)))) * smoothstep(0.9, 1.02, r);
  vec3 h = vec3(0.0);
  float dk = 0.0;

  if (fa.x > 0.001) h += surgeFx(q, r) * fa.x;
  if (fa.y > 0.001) h += godrays(q, r) * fa.y;
  if (fa.z > 0.001) h += slashes(r, ang, dk) * fa.z;
  if (fa.w > 0.001) h += ribbons(r, ang, fa.w);
  if (fb.x > 0.001) h += dragon(r, ang, dk) * fb.x;
  if (fb.y > 0.001) h += infinityFx(q, r, dk) * fb.y;
  if (fb.z > 0.001) h += pillars(q, r) * fb.z;
  if (fb.w > 0.001) h += halo(q, dk) * fb.w;
  if (fc.x > 0.001) h += galaxy(q, r, ang) * fc.x;
  if (fc.y > 0.001) h += prominences(r, ang) * fc.y;
  if (fc.z > 0.001) h += blades(r, ang, dk) * fc.z;
  if (fc.w > 0.001) h += solarFlares(r, ang) * fc.w;

  h *= mask * power * fxk;
  vec3 tm = 1.0 - exp(-h * 1.25);
  float a = max(max(tm.r, max(tm.g, tm.b)), clamp(dk * mask * fxk * min(power, 1.0), 0.0, 0.88));
  fragColor = vec4(tm, a);
}`;

// ----------------------------------------------------------------------------------------------
// Partikel GPU (semua gerak dihitung di vertex shader)
// ----------------------------------------------------------------------------------------------

export const PT_VS = `#version 300 es
in vec4 sd;
in vec2 cn;
uniform float t, surgeP, burst, spec, shape, sz, specSz, stretch, fxk;
uniform vec4 pm, pm2;
uniform vec3 c1, c2, c3, cs;
out vec2 vUv;
out float vHead, vShape, vPh;
out vec4 vCol;

const float TAU = 6.2831853;

float h11(float x){ return fract(sin(x * 127.1 + 311.7) * 43758.5453); }

vec2 pos(float u, float th, float r0, vec4 m, float ph){
  float k = 1.8;
  float dist = r0 + m.x * (1.0 - exp(-k * u)) / k;
  float a = th + m.z * u;
  vec2 p = vec2(cos(a), sin(a)) * dist;
  p.y += m.y * u * u;
  p += m.w * vec2(sin(u * 6.0 + ph), cos(u * 5.0 + ph * 1.7)) * u;
  return p;
}

void main(){
  float life = mix(1.5, 3.6, sd.x);
  float cyc = t / life + sd.y;
  float u0 = fract(cyc);
  float id0 = floor(cyc) + sd.z * 23.0;
  float seedA = h11(id0 * 3.1 + sd.w * 41.0);
  float isSpec = step(1.0 - spec, h11(id0 * 9.3 + sd.z * 7.0 + 2.0));
  float isBurst = (1.0 - isSpec) * step(h11(sd.w * 17.0 + sd.x * 5.0), burst);
  float ub = mod(t, surgeP) / 1.5;
  float uu = isBurst > 0.5 ? ub : u0;
  float id = isBurst > 0.5 ? floor(t / surgeP) + sd.z * 23.0 : id0;
  float h1 = h11(id * 3.1 + sd.w * 41.0);
  float h2 = h11(id * 5.7 + sd.w * 13.0 + 1.0);
  float h3 = h11(id * 7.3 + sd.z * 3.0 + 5.0);

  float th = h1 * TAU;
  if (isSpec < 0.5 && isBurst < 0.5 && h3 < 0.45) th = mix(th, 1.5708 + (h1 - 0.5) * 2.4, 0.8);
  float r0 = 1.0 + 0.08 * h2;
  vec4 m = isSpec > 0.5 ? pm2 : pm;
  m.x *= 0.6 + 0.8 * h2;
  if (isBurst > 0.5) m = vec4(1.2 + 2.0 * h2, 0.25, (h1 - 0.5) * 0.9, 0.06);
  if (isSpec > 0.5) m.z *= mix(-1.0, 1.0, step(0.5, h1));

  float ph = h2 * TAU;
  vec2 head = pos(uu, th, r0, m, ph);
  vec2 prev = pos(max(uu - 0.04, 0.0), th, r0, m, ph);
  vec2 vel = (head - prev) / 0.04;
  float spd = length(vel);
  vec2 dv = spd > 0.0001 ? vel / spd : vec2(0.0, 1.0);

  float sh = isSpec > 0.5 ? shape : 0.0;
  float stretched = (sh < 0.5 || (sh > 1.5 && sh < 2.5) || (sh > 4.5 && sh < 5.5) || sh > 8.5) ? 1.0 : 0.0;
  float size = (isSpec > 0.5 ? specSz : sz) * mix(0.7, 1.5, h1) * (1.0 - 0.5 * uu);
  if (isBurst > 0.5) size *= 1.25;
  float L = stretched > 0.5 ? clamp(spd * stretch * (1.0 - 0.45 * uu), 0.0, 0.55) : 0.0;
  if (sh > 1.5 && sh < 2.5) L *= 1.4;
  if (sh > 8.5) L *= 1.6;

  vec2 off;
  float hx;
  if (stretched > 0.5) {
    float a = mix(-(L + size), size, cn.x);
    vec2 perp = vec2(-dv.y, dv.x);
    float wid = sh > 8.5 ? size * 1.2 : size;
    off = dv * a + perp * cn.y * wid;
    hx = L / (L + 2.0 * size);
    vUv = vec2(mix(-1.0, 1.0, cn.x), cn.y);
  } else {
    float rot = t * (0.6 + 1.4 * h2) * (h1 > 0.5 ? 1.0 : -1.0) + h3 * TAU;
    float flut = (sh > 0.5 && sh < 1.5) || (sh > 5.5 && sh < 7.5) ? cos(t * (2.0 + 2.0 * h1) + h2 * TAU) : 1.0;
    float sc = (sh > 2.5 && sh < 3.5) ? 1.4 : 1.0;
    vec2 lc = vec2(cn.x * 2.0 - 1.0, (cn.y) * (0.3 + 0.7 * abs(flut))) * sc;
    float cr = cos(rot), sr = sin(rot);
    off = vec2(cr * lc.x - sr * lc.y, sr * lc.x + cr * lc.y) * size;
    hx = 0.0;
    vUv = vec2(cn.x * 2.0 - 1.0, cn.y);
  }
  vec2 q = head + off;
  gl_Position = vec4(q.x / ${S}, (q.y - ${L2}) / ${S}, 0.0, 1.0);
  vHead = hx;
  vShape = sh;
  vPh = mod(t * (3.0 + 4.0 * h1) + h2 * TAU, TAU);

  float heat = pow(max(1.0 - uu, 0.0), 1.5);
  vec3 base = mix(c1, c2, h1 * 0.8);
  vec3 col = mix(base, mix(c3, vec3(1.0), 0.5), heat * 0.9);
  if (isSpec > 0.5) col = mix(cs / 255.0, vec3(1.0), heat * 0.35);
  float fade = smoothstep(0.0, 0.07, uu) * pow(max(1.0 - uu, 0.0), 1.25);
  float tw = (sh > 2.5 && sh < 3.5) ? 0.5 + 0.5 * sin(t * 6.0 + h1 * 40.0) : 1.0;
  float alive = (isBurst > 0.5 && ub > 1.0) ? 0.0 : 1.0;
  // kedip individual: tiap partikel menyala dan meredup dengan iramanya sendiri
  float flk = 0.8 + 0.2 * sin(t * (5.0 + 9.0 * h1) + h2 * TAU);
  vCol = vec4(col * 1.25, fade * tw * alive * fxk * flk);
}`;

export const PT_FS = `#version 300 es
precision mediump float;
in vec2 vUv;
in float vHead, vShape, vPh;
in vec4 vCol;
out vec4 fragColor;

void main(){
  vec2 p = vUv;
  vec3 col = vCol.rgb;
  float m = 0.0;
  if (vShape < 0.5 || (vShape > 1.5 && vShape < 2.5) || (vShape > 4.5 && vShape < 5.5) || vShape > 8.5) {
    float ext = p.x > vHead ? (p.x - vHead) / max(1.0 - vHead, 0.001) : (p.x - vHead) / max(1.0 + vHead, 0.001);
    float taper = ext < 0.0 ? 0.25 + 0.75 * (1.0 + ext) : 1.0;
    float yy = p.y / taper;
    if (vShape < 0.5) {
      float head = exp(-(ext * ext * 5.0 + p.y * p.y * 5.0));
      float tail = ext < 0.0 ? pow(1.0 + ext, 1.4) * exp(-yy * yy * 5.0) : 0.0;
      m = max(head, tail * 0.85);
      float core = exp(-(ext * ext * 14.0 + p.y * p.y * 14.0));
      col = mix(col, vec3(1.0), core * 0.8);
    } else if (vShape < 2.5) {
      // percikan energi: kepala runcing terang, ekor tipis memudar, tepi lembut (bukan potongan datar)
      float st = p.x * 0.5 + 0.5;
      float sw = mix(0.04, 0.5, pow(st, 1.5)) * (1.0 - smoothstep(0.85, 1.0, st));
      float sd = abs(p.y) / max(sw, 0.02);
      m = (1.0 - smoothstep(0.4, 1.0, sd)) * smoothstep(0.0, 0.5, st);
      col = mix(col, vec3(1.0), exp(-sd * sd * 2.0) * st * 0.8);
    } else if (vShape > 8.5) {
      // lidah api: pangkal lebar dan panas (memudar halus ke belakang), sisi cekung menyempit ke ujung yang meliuk dan berkedip.
      float ft = p.x * 0.5 + 0.5;                                   // 0 pangkal, 1 ujung
      float fw = pow(max(1.0 - ft, 0.0), 1.5) * 0.95 + 0.04;
      float sway = (sin(ft * 4.0 - vPh) * 0.22 + sin(ft * 9.0 - vPh * 1.7) * 0.08) * ft * ft;
      float lick = 1.0 + 0.18 * sin(ft * 11.0 - vPh * 2.3) * ft;
      float fd = abs(p.y - sway) / (fw * lick);
      m = (1.0 - smoothstep(0.55, 1.0, fd)) * smoothstep(0.0, 0.3, ft + 0.12) * (1.0 - 0.55 * ft);
      float hot = exp(-fd * fd * 2.5) * pow(max(1.0 - ft, 0.0), 1.2);
      col = mix(col, vec3(1.0, 0.82, 0.45), hot * 0.7);
      col *= 1.0 - 0.35 * ft;
      m = clamp(m * 1.3, 0.0, 1.0);
    } else {
      float bulb = exp(-(ext * ext + p.y * p.y) * 3.0);
      float tail = ext < 0.0 ? (1.0 - smoothstep(0.0, 1.0, abs(p.y) / max(0.12 + 0.88 * (1.0 + ext), 0.05))) * (1.0 + ext) : 0.0;
      m = max(ext >= 0.0 ? bulb : bulb * 0.9, tail * 0.9);
      col = mix(col, vec3(1.0), exp(-(ext * ext + p.y * p.y) * 12.0) * 0.6);
    }
  } else if (vShape < 1.5) {
    // kelopak: elips dengan lekuk di ujung
    float d = length(vec2(p.x / 0.62, p.y / 0.9)) - 1.0;
    float notch = exp(-p.x * p.x / 0.015) * smoothstep(0.3, 0.9, p.y);
    m = (1.0 - smoothstep(-0.05, 0.14, d)) * (1.0 - notch * 0.9);
    col = mix(col, vec3(1.0), smoothstep(0.1, 1.0, p.y) * 0.35) * (0.85 + 0.15 * (1.0 - abs(p.x)));
  } else if (vShape < 3.5) {
    // bintang empat sudut
    vec2 a = abs(p);
    m = exp(-a.x * a.y * 55.0) * exp(-dot(p, p) * 2.6) + exp(-dot(p, p) * 40.0);
    col = mix(col, vec3(1.0), exp(-dot(p, p) * 30.0) * 0.8);
  } else if (vShape < 4.5) {
    // orb lembut
    float d = length(p);
    m = exp(-d * d * 3.6) * (1.0 - smoothstep(0.7, 1.0, d));
    col = mix(col, vec3(1.0), exp(-d * d * 14.0) * 0.7);
  } else if (vShape < 6.5) {
    // bulu: elips tipis + tulang
    float d = length(vec2(p.x / 0.3, p.y / 0.95)) - 1.0;
    m = (1.0 - smoothstep(-0.08, 0.1, d)) * (0.55 + 0.45 * exp(-p.x * p.x * 200.0));
    col = mix(col, vec3(1.0), exp(-p.x * p.x * 160.0) * 0.5);
  } else if (vShape < 7.5) {
    // daun runcing dua sisi
    float w = 0.5 * pow(max(1.0 - p.y * p.y, 0.0), 0.8);
    m = (1.0 - smoothstep(0.82, 1.0, abs(p.x) / max(w, 0.02))) * step(abs(p.y), 1.0);
    col = mix(col, vec3(1.0), exp(-p.x * p.x * 120.0) * 0.35);
  } else {
    // hati pastel: kurva implisit, dengan kilau putih di kiri atas
    vec2 s = vec2(p.x, p.y + 0.1) * 1.25;
    float b = s.x * s.x + s.y * s.y - 1.0;
    float k = b * b * b - s.x * s.x * s.y * s.y * s.y;
    m = 1.0 - smoothstep(-0.05, 0.05, k);
    col = mix(col, vec3(1.0), exp(-dot(p - vec2(-0.35, 0.35), p - vec2(-0.35, 0.35)) * 14.0) * 0.7);
  }
  float a = vCol.a * clamp(m, 0.0, 1.0);
  fragColor = vec4(col * a, a);
}`;

// ----------------------------------------------------------------------------------------------
// Sisi JS
// ----------------------------------------------------------------------------------------------

export type FxFrame = {
  rgb: number[][];
  /** Waktu nyata (detik) untuk FX, tidak ikut kecepatan aura. */
  tf: number;
  power: number;
  tier: number;
  /** 0..1: kualitas. < 0.6 mematikan set-piece berat dan memangkas partikel. */
  fx: number;
  /** Tema pemilik FX. "light" dan "circle" memakai LIGHT_FX_TIERS; selain itu FX_TIERS (dark). */
  kind?: string;
};

const tiersFor = (kind?: string) => (kind === "light" || kind === "circle" ? LIGHT_FX_TIERS : FX_TIERS);

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type FxGL = { overlay: Prog; part: Prog; vbo: WebGLBuffer; max: number };

const MAX_PARTICLES = 700;
const cache = new WeakMap<WebGL2RenderingContext, FxGL | null>();

function compile(g: WebGL2RenderingContext, vs: string, fs: string, attribs: string[], uniforms: string[]): Prog | null {
  const p = g.createProgram();
  if (!p) return null;
  for (const [type, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]] as const) {
    const sh = g.createShader(type)!;
    g.shaderSource(sh, src);
    g.compileShader(sh);
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) {
      console.warn("[AuraFX] shader gagal:", g.getShaderInfoLog(sh));
      return null;
    }
    g.attachShader(p, sh);
  }
  attribs.forEach((n, i) => g.bindAttribLocation(p, i, n));
  g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
  return { p, u: Object.fromEntries(uniforms.map((n) => [n, g.getUniformLocation(p, n)])) };
}

function prng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function initFx(g: WebGL2RenderingContext): FxGL | null {
  if (cache.has(g)) return cache.get(g) ?? null;
  const overlay = compile(g, FX_VS, FX_FS, ["p"], ["c1", "c2", "c3", "t", "power", "fxk", "surgeP", "fa", "fb", "fc"]);
  // Atribut 0 dibiarkan untuk segitiga layar penuh milik AuraCanvas, partikel pakai 1 dan 2.
  const part = compile(g, PT_VS, PT_FS, ["_unused", "sd", "cn"], ["t", "surgeP", "burst", "spec", "shape", "sz", "specSz", "stretch", "fxk", "pm", "pm2", "c1", "c2", "c3", "cs"]);
  const vbo = g.createBuffer();
  if (!overlay || !part || !vbo) {
    cache.set(g, null);
    return null;
  }
  const rand = prng(1337);
  const corners = [[0, -1], [1, -1], [0, 1], [0, 1], [1, -1], [1, 1]];
  const data = new Float32Array(MAX_PARTICLES * 6 * 6);
  let o = 0;
  for (let i = 0; i < MAX_PARTICLES; i++) {
    const s = [rand(), rand(), rand(), rand()];
    for (const [cx, cy] of corners) {
      data[o++] = s[0]; data[o++] = s[1]; data[o++] = s[2]; data[o++] = s[3];
      data[o++] = cx; data[o++] = cy;
    }
  }
  g.bindBuffer(g.ARRAY_BUFFER, vbo);
  g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);
  const fxgl = { overlay, part, vbo, max: MAX_PARTICLES };
  cache.set(g, fxgl);
  return fxgl;
}

/** 0..1: seberapa kuat denyut surge saat ini (dipakai untuk memompa kecerahan aura dasar dan bloom). */
export function surgeEnv(tf: number, tier: number, kind?: string): number {
  const c = tiersFor(kind)[tier];
  if (!c || c.fa[0] <= 0) return 0;
  const ub = (tf % c.P) / 1.6;
  if (ub >= 1) return 0;
  return Math.exp(-ub * 4.5) * c.fa[0];
}

const mul = (a: number[], k: number) => a.map((x) => x * k) as [number, number, number, number];

/**
 * Menggambar lapisan FX secara aditif ke framebuffer yang sedang jadi target (target = null untuk layar).
 * Mengembalikan false kalau FX tidak tersedia (shader gagal dsb): aura dasar tetap tampil.
 */
export function drawFx(g: WebGL2RenderingContext, target: WebGLFramebuffer | null, vp: [number, number, number, number], f: FxFrame): boolean {
  const cfg = tiersFor(f.kind)[f.tier];
  if (!cfg || f.tier <= 0 || f.fx <= 0) return false;
  const fx = initFx(g);
  if (!fx) return false;

  const lite = f.fx < 0.6;
  const fa = mul(cfg.fa, 1);
  const fb = lite ? ([0, 0, 0, cfg.fb[3]] as [number, number, number, number]) : mul(cfg.fb, 1);
  const fc = lite ? ([0, cfg.fc[1], 0, 0] as [number, number, number, number]) : mul(cfg.fc, 1);
  const [c1, c2, c3] = f.rgb;
  const tf = f.tf % 640;

  g.bindFramebuffer(g.FRAMEBUFFER, target);
  g.viewport(vp[0], vp[1], vp[2], vp[3]);
  g.enable(g.BLEND);
  // Overlay: "over" premultiplied, jadi bayangan gelap (alpha) bisa meredupkan api yang terlalu terang.
  g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);

  // 1. Overlay shader
  const o = fx.overlay;
  g.useProgram(o.p);
  g.uniform3f(o.u.c1, c1[0], c1[1], c1[2]);
  g.uniform3f(o.u.c2, c2[0], c2[1], c2[2]);
  g.uniform3f(o.u.c3, c3[0], c3[1], c3[2]);
  g.uniform1f(o.u.t, tf);
  g.uniform1f(o.u.power, Math.min(1.4, f.power));
  g.uniform1f(o.u.fxk, Math.min(1, f.fx));
  g.uniform1f(o.u.surgeP, cfg.P);
  g.uniform4f(o.u.fa, fa[0], fa[1], fa[2], fa[3]);
  g.uniform4f(o.u.fb, fb[0], fb[1], fb[2], fb[3]);
  g.uniform4f(o.u.fc, fc[0], fc[1], fc[2], fc[3]);
  g.drawArrays(g.TRIANGLES, 0, 3);

  // 2. Partikel (aditif)
  g.blendFunc(g.ONE, g.ONE);
  const n = Math.min(fx.max, Math.round(cfg.n * Math.min(1, f.fx)));
  if (n > 0) {
    const pp = fx.part;
    g.useProgram(pp.p);
    g.bindBuffer(g.ARRAY_BUFFER, fx.vbo);
    g.enableVertexAttribArray(1);
    g.enableVertexAttribArray(2);
    g.vertexAttribPointer(1, 4, g.FLOAT, false, 24, 0);
    g.vertexAttribPointer(2, 2, g.FLOAT, false, 24, 16);
    g.uniform1f(pp.u.t, tf);
    g.uniform1f(pp.u.surgeP, cfg.P);
    g.uniform1f(pp.u.burst, 0.38 * cfg.fa[0]);
    g.uniform1f(pp.u.spec, cfg.spec);
    g.uniform1f(pp.u.shape, cfg.shape);
    g.uniform1f(pp.u.sz, cfg.sz);
    g.uniform1f(pp.u.specSz, cfg.specSz);
    g.uniform1f(pp.u.stretch, cfg.stretch);
    g.uniform1f(pp.u.fxk, Math.min(1, 0.55 + f.power * 0.5));
    g.uniform4f(pp.u.pm, cfg.pm[0], cfg.pm[1], cfg.pm[2], cfg.pm[3]);
    g.uniform4f(pp.u.pm2, cfg.pm2[0], cfg.pm2[1], cfg.pm2[2], cfg.pm2[3]);
    g.uniform3f(pp.u.c1, c1[0], c1[1], c1[2]);
    g.uniform3f(pp.u.c2, c2[0], c2[1], c2[2]);
    g.uniform3f(pp.u.c3, c3[0], c3[1], c3[2]);
    g.uniform3f(pp.u.cs, cfg.cs[0], cfg.cs[1], cfg.cs[2]);
    g.drawArrays(g.TRIANGLES, 0, n * 6);
    g.disableVertexAttribArray(1);
    g.disableVertexAttribArray(2);
  }

  g.disable(g.BLEND);
  return true;
}