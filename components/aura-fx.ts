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
  /** x = galaksi, y = prominensa plasma, z = pedang hantu, w = cadangan. */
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
  /** 0 bara, 1 kelopak, 2 serpihan, 3 bintang, 4 orb, 5 tetes, 6 bulu, 7 daun. */
  shape: number;
  /** Ukuran partikel khusus. */
  specSz: number;
  /** Gerak partikel khusus. */
  pm2: [number, number, number, number];
  /** Warna partikel khusus (0..255). */
  cs: [number, number, number];
  /** Hanya tema light: x = sayap cahaya (jumlah pasang 1-3), y = mandala (jumlah titik bintang), z = teratai, w = tombak cahaya. */
  fd?: [number, number, number, number];
};

const T = (t: FxTier): FxTier => t;

export const FX_TIERS: FxTier[] = [
  // 0 Minarai: polos
  T({ P: 8, fa: [0, 0, 0, 0], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 0, sz: 0.03, stretch: 0.1, pm: [0.3, 1, 0, 0.1], spec: 0, shape: 0, specSz: 0.05, pm2: [0.3, 1, 0, 0.1], cs: [255, 255, 255] }),
  // 1 Kenshi: kunang-kunang roh
  T({ P: 8, fa: [0, 0, 0, 0.35], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 34, sz: 0.026, stretch: 0.09, pm: [0.25, 0.9, 0.4, 0.14], spec: 0.35, shape: 4, specSz: 0.05, pm2: [0.18, 0.5, 0.6, 0.2], cs: [190, 205, 255] }),
  // 2 Bushi: angin dan daun
  T({ P: 8, fa: [0, 0, 0.55, 0.3], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 56, sz: 0.027, stretch: 0.1, pm: [0.3, 1.0, 0.5, 0.16], spec: 0.5, shape: 7, specSz: 0.08, pm2: [0.5, 0.25, 1.6, 0.5], cs: [175, 255, 110] }),
  // 3 Samurai: sabetan merah + denyut pertama
  T({ P: 8, fa: [0.5, 0, 0.95, 0], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 90, sz: 0.028, stretch: 0.14, pm: [0.45, 1.4, 0.2, 0.12], spec: 0.2, shape: 2, specSz: 0.06, pm2: [1.0, 0.6, 0.3, 0.1], cs: [255, 160, 120] }),
  // 4 Hatamoto: badai listrik
  T({ P: 8, fa: [0.6, 0, 0.3, 0.65], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 130, sz: 0.026, stretch: 0.2, pm: [0.9, 0.6, 0.2, 0.3], spec: 0.35, shape: 2, specSz: 0.055, pm2: [1.5, 0.2, 0.0, 0.25], cs: [245, 220, 255] }),
  // 5 Daimyo: arus air + gelembung
  T({ P: 8, fa: [0.65, 0, 0, 0.95], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 170, sz: 0.026, stretch: 0.12, pm: [0.4, 1.2, 1.0, 0.18], spec: 0.35, shape: 4, specSz: 0.07, pm2: [0.35, 1.1, 1.4, 0.22], cs: [190, 245, 255] }),
  // 6 Shogun: sinar emas + tetesan lebur
  T({ P: 5, fa: [0.8, 0.85, 0, 0.4], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 220, sz: 0.03, stretch: 0.14, pm: [0.5, 1.5, 0.3, 0.12], spec: 0.3, shape: 5, specSz: 0.06, pm2: [0.22, -2.4, 0.0, 0.08], cs: [255, 205, 90] }),
  // 7 Tenkaichi: galaksi + bintang
  T({ P: 5, fa: [0.8, 0.2, 0, 0.3], fb: [0, 0, 0, 0], fc: [1, 0, 0, 0], n: 280, sz: 0.026, stretch: 0.12, pm: [0.5, 0.8, 1.2, 0.2], spec: 0.4, shape: 3, specSz: 0.09, pm2: [0.4, 0.5, 1.6, 0.25], cs: [255, 215, 245] }),
  // 8 Hao: ledakan serpihan
  T({ P: 5, fa: [1, 0.65, 0.4, 0.4], fb: [0, 0, 0, 0], fc: [0, 0, 0, 0], n: 340, sz: 0.032, stretch: 0.2, pm: [1.2, 1.2, 0.15, 0.15], spec: 0.4, shape: 2, specSz: 0.075, pm2: [1.5, 0.6, 0.4, 0.2], cs: [255, 190, 90] }),
  // 9 Ryujin: naga
  T({ P: 5, fa: [0.85, 0.3, 0, 0], fb: [1, 0, 0, 0], fc: [0, 0, 0, 0], n: 380, sz: 0.028, stretch: 0.14, pm: [0.6, 1.1, 1.4, 0.2], spec: 0.3, shape: 4, specSz: 0.06, pm2: [0.6, 0.6, 1.8, 0.2], cs: [170, 255, 215] }),
  // 10 Mugen: tak terhingga
  T({ P: 4, fa: [0.9, 0.25, 0, 0], fb: [0, 1, 0, 0], fc: [0.55, 0, 0, 0], n: 420, sz: 0.028, stretch: 0.14, pm: [0.6, 0.9, 1.0, 0.2], spec: 0.45, shape: 3, specSz: 0.095, pm2: [0.5, 0.5, 1.4, 0.3], cs: [255, 215, 255] }),
  // 11 Tenjin: pilar langit + halo + bulu
  T({ P: 4, fa: [0.9, 0.35, 0, 0], fb: [0, 0, 1, 1], fc: [0, 0, 0, 0], n: 460, sz: 0.027, stretch: 0.12, pm: [0.45, 1.3, 0.3, 0.16], spec: 0.5, shape: 6, specSz: 0.1, pm2: [0.3, -0.7, 0.9, 0.6], cs: [245, 245, 255] }),
  // 12 Kensei: pedang hantu + sabetan + petir
  T({ P: 4, fa: [1, 0.4, 1, 0], fb: [0, 0, 0, 0], fc: [0, 0, 1, 0], n: 520, sz: 0.03, stretch: 0.2, pm: [0.9, 0.9, 0.2, 0.15], spec: 0.4, shape: 2, specSz: 0.085, pm2: [1.6, 0.4, 0.2, 0.15], cs: [232, 238, 252] }),
  // 13 Nihonjin: gerhana + prominensa + badai sakura
  T({ P: 4, fa: [1, 0.7, 0.35, 0], fb: [0, 0, 0, 0.55], fc: [0.3, 1, 0, 0], n: 640, sz: 0.03, stretch: 0.14, pm: [0.7, 1.0, 0.8, 0.2], spec: 0.6, shape: 1, specSz: 0.095, pm2: [1.0, 0.25, 2.8, 0.8], cs: [255, 172, 204] }),
];


// ----------------------------------------------------------------------------------------------
// FX sisi LIGHT (juga dipakai gaya CINCIN lewat theme "circle", tanpa mandala).
// Satu kalimat per rank: apa yang baru dan tidak ada di rank di bawahnya.
// ----------------------------------------------------------------------------------------------
const NO: [number, number, number, number] = [0, 0, 0, 0];
export const FX_TIERS_LIGHT: FxTier[] = [
  // 0 Minarai: polos
  T({ ...FX_TIERS[0] }),
  // 1 Kenshi: debu perak melayang
  T({ P: 8, fa: [0, 0.25, 0, 0], fb: NO, fc: NO, fd: NO, n: 30, sz: 0.024, stretch: 0.08, pm: [0.2, 0.6, 0.4, 0.15], spec: 0.4, shape: 4, specSz: 0.05, pm2: [0.15, 0.4, 0.6, 0.2], cs: [235, 245, 255] }),
  // 2 Bushi: serbuk emas + sinar dewa lembut
  T({ P: 8, fa: [0, 0.5, 0, 0], fb: NO, fc: NO, fd: NO, n: 54, sz: 0.026, stretch: 0.09, pm: [0.25, 0.8, 0.5, 0.15], spec: 0.4, shape: 4, specSz: 0.055, pm2: [0.2, 0.5, 0.8, 0.2], cs: [255, 215, 150] }),
  // 3 Samurai: tombak cahaya meluncur dari cincin + denyut pertama
  T({ P: 8, fa: [0.5, 0.3, 0, 0.4], fb: NO, fc: NO, fd: [0, 0, 0, 1], n: 84, sz: 0.026, stretch: 0.14, pm: [0.4, 1.0, 0.3, 0.14], spec: 0.35, shape: 3, specSz: 0.08, pm2: [0.4, 0.6, 1.2, 0.2], cs: [255, 205, 170] }),
  // 4 Hatamoto: mandala heksagram berputar
  T({ P: 8, fa: [0.6, 0.3, 0, 0.5], fb: NO, fc: NO, fd: [0, 6, 0, 0], n: 110, sz: 0.026, stretch: 0.12, pm: [0.4, 0.9, 0.5, 0.15], spec: 0.35, shape: 4, specSz: 0.06, pm2: [0.4, 0.6, 1.0, 0.2], cs: [225, 200, 255] }),
  // 5 Daimyo: teratai cahaya mekar
  T({ P: 8, fa: [0.65, 0.3, 0, 0], fb: NO, fc: NO, fd: [0, 6, 1, 0], n: 150, sz: 0.025, stretch: 0.1, pm: [0.4, 1.0, 0.8, 0.18], spec: 0.4, shape: 1, specSz: 0.085, pm2: [0.5, -0.3, 1.4, 0.5], cs: [190, 255, 225] }),
  // 6 Shogun: sayap pertama + halo
  T({ P: 5, fa: [0.8, 0.7, 0, 0.4], fb: [0, 0, 0, 0.6], fc: NO, fd: [1, 7, 0, 0], n: 200, sz: 0.027, stretch: 0.12, pm: [0.45, 1.2, 0.4, 0.15], spec: 0.4, shape: 6, specSz: 0.1, pm2: [0.3, -0.6, 0.9, 0.6], cs: [255, 235, 170] }),
  // 7 Tenkaichi: galaksi emas di belakang sayap
  T({ P: 5, fa: [0.8, 0.5, 0, 0.3], fb: [0, 0, 0, 0.9], fc: [0.6, 0, 0, 0], fd: [1, 8, 0, 0], n: 260, sz: 0.025, stretch: 0.12, pm: [0.5, 0.8, 1.0, 0.2], spec: 0.4, shape: 3, specSz: 0.09, pm2: [0.4, 0.5, 1.4, 0.25], cs: [255, 235, 190] }),
  // 8 Hao: aurora (pilar) + dua pasang sayap
  T({ P: 5, fa: [0.9, 0.5, 0, 0.5], fb: [0, 0, 0.8, 0], fc: NO, fd: [2, 9, 1, 0], n: 320, sz: 0.026, stretch: 0.12, pm: [0.5, 1.0, 0.6, 0.2], spec: 0.45, shape: 6, specSz: 0.1, pm2: [0.3, -0.7, 0.9, 0.6], cs: [225, 235, 255] }),
  // 9 Ryujin: naga giok mengitari sayap
  T({ P: 5, fa: [0.85, 0.4, 0, 0], fb: [1, 0, 0, 0], fc: NO, fd: [2, 10, 0, 0], n: 360, sz: 0.026, stretch: 0.14, pm: [0.6, 1.1, 1.2, 0.2], spec: 0.35, shape: 4, specSz: 0.065, pm2: [0.6, 0.6, 1.6, 0.2], cs: [190, 255, 225] }),
  // 10 Mugen: lemniscate tak berbatas
  T({ P: 4, fa: [0.9, 0.4, 0, 0], fb: [0, 1, 0, 0.5], fc: [0.5, 0, 0, 0], fd: [2, 12, 0, 1], n: 400, sz: 0.026, stretch: 0.14, pm: [0.6, 0.9, 1.0, 0.2], spec: 0.45, shape: 3, specSz: 0.095, pm2: [0.5, 0.5, 1.4, 0.3], cs: [255, 225, 250] }),
  // 11 Tenjin: pilar langit + tiga pasang sayap
  T({ P: 4, fa: [0.9, 0.5, 0, 0], fb: [0, 0, 1, 1], fc: NO, fd: [3, 14, 0, 0], n: 440, sz: 0.026, stretch: 0.12, pm: [0.45, 1.2, 0.3, 0.16], spec: 0.5, shape: 6, specSz: 0.105, pm2: [0.3, -0.7, 0.9, 0.6], cs: [245, 248, 255] }),
  // 12 Kensei: pedang cahaya berputar + sabetan
  T({ P: 4, fa: [1, 0.4, 0.8, 0], fb: NO, fc: [0, 0, 1, 0], fd: [3, 16, 0, 0], n: 500, sz: 0.028, stretch: 0.2, pm: [0.9, 0.9, 0.2, 0.15], spec: 0.4, shape: 2, specSz: 0.085, pm2: [1.5, 0.4, 0.2, 0.15], cs: [240, 244, 255] }),
  // 13 Nihonjin (MAKS): matahari surgawi. Tiga pasang sayap + mandala 18 titik + teratai + tombak + halo + galaksi + hujan bulu emas
  T({ P: 4, fa: [1, 0.45, 0, 0.35], fb: [0, 0, 0, 1], fc: NO, fd: [3, 18, 0, 0], n: 360, sz: 0.026, stretch: 0.14, pm: [0.7, 1.0, 0.8, 0.2], spec: 0.5, shape: 6, specSz: 0.085, pm2: [0.35, -0.8, 1.2, 0.7], cs: [255, 232, 160] }),
];

// ----------------------------------------------------------------------------------------------
// Overlay fragment shader
// ----------------------------------------------------------------------------------------------

export const FX_VS = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;

export const FX_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform vec3 c1, c2, c3;
uniform float t, power, fxk, surgeP;
uniform vec4 fa, fb, fc, fd;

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

// 5. NAGA (Ryujin): tubuh bersisik yang meliuk mengitari foto, tulang punggung bergerigi, kepala bertanduk.
vec3 dragon(float r, float ang, inout float dk){
  float head = t * 0.52;
  float dd = wrapA(ang - head);
  float s = -dd;
  if (s < -0.6 || s > 5.6) return vec3(0.0);
  float sc = max(s, 0.0);
  float body = clamp(1.0 - sc / 5.6, 0.0, 1.0);
  float wob = 0.17 * sin(3.0 * ang - t * 2.5) + 0.045 * sin(5.0 * ang - t * 4.0);
  float R = 1.5 + wob * (0.35 + 0.65 * smoothstep(0.0, 1.2, sc));
  float th = (0.014 + 0.1 * pow(body, 0.55)) * smoothstep(-0.16, 0.3, s);
  float d = r - R;
  float arc = dd * r;
  float inner = exp(-d * d / (th * th + 0.0001));
  float scales = 0.7 + 0.3 * cos(sc * 64.0 + d * 40.0);
  float rim = exp(-pow(abs(d) - th * 0.9, 2.0) / (th * th * 0.05 + 0.00005));
  float belly = smoothstep(-th * 0.2, th * 0.9, -d) * 0.5;
  float spikeH = th * 1.9 * pow(0.5 + 0.5 * cos(sc * 30.0), 5.0);
  float spike = smoothstep(th * 0.6, th, d) * (1.0 - smoothstep(th, th + spikeH + 0.002, d)) * smoothstep(0.1, 0.5, sc) * body;
  vec3 bodyCol = mix(c1, c2, 0.5 + 0.5 * sin(sc * 2.2 - t));
  vec3 L = bodyCol * (inner * scales * (1.2 + belly)) + hotcol(0.75) * rim * body * 1.3 + hotcol(0.6) * spike * 1.5;
  dk = max(dk, exp(-d * d / (th * th * 3.6 + 0.0002)) * (0.35 + 0.65 * body) * 0.85);
  vec2 hp = vec2(arc, r - R);
  float hd = length(vec2(hp.x / 0.27, hp.y / 0.15));
  float headBlob = exp(-hd * hd * 1.1) * 1.7;
  float jaw = exp(-pow(hp.y + 0.035, 2.0) / 0.0022) * smoothstep(0.03, -0.25, hp.x) * smoothstep(-0.4, -0.14, hp.x) * 1.0;
  float behindB = max(-hp.x, 0.0);
  float hornO = exp(-pow(hp.y - (0.09 + 0.6 * behindB + 0.07 * sin(t * 5.0 + behindB * 8.0)), 2.0) / 0.0003) * smoothstep(0.0, 0.05, behindB) * (1.0 - smoothstep(0.22, 0.4, behindB));
  float hornI = exp(-pow(hp.y + (0.08 + 0.5 * behindB), 2.0) / 0.0003) * smoothstep(0.0, 0.05, behindB) * (1.0 - smoothstep(0.2, 0.34, behindB));
  float eye = exp(-(pow(hp.x + 0.02, 2.0) + pow(hp.y - 0.035, 2.0)) * 2200.0) * 2.6;
  L += hotcol(0.85) * (headBlob * 0.8 + jaw + hornO * 1.5 + hornI * 1.2) + vec3(1.0) * eye;
  dk = max(dk, exp(-hd * hd * 0.5) * 0.8);
  return L;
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

// ---- LIGHT ----
// SAYAP CAHAYA: bulu tiga lapis (primer, sekunder, penutup) yang mengipas dari pangkal di tepi cincin, mengepak pelan.
// cover = tutupan sayap (0..1) supaya lapisan di belakangnya meredup.
vec3 wingsFx(vec2 q, float r, float amt, out float cover){
  cover = 0.0;
  vec3 acc = vec3(0.0);
  vec2 p = vec2(abs(q.x), q.y);
  float rim = smoothstep(0.98, 1.08, r);
  for (int i = 2; i >= 0; i--) {
    float fi = float(i);
    if (amt < fi + 0.5) continue;
    float s = 1.25 - 0.3 * fi;
    vec2 d = p - vec2(0.88, 0.32 - 0.34 * fi);
    float len = length(d);
    float flap = 0.07 * sin(t * 1.5 - fi * 0.9 - len * 1.2) + 0.03 * sin(t * 0.7 + fi);
    float lo = -0.55 - 0.2 * fi;
    float hi = 1.95 - 0.7 * fi;
    float u = (atan(d.y, d.x) - flap - lo) / (hi - lo);
    if (u < 0.0 || u > 1.0) continue;
    for (int j = 0; j < 3; j++) {
      float fj = float(j);
      float N = 11.0 - 2.5 * fj;
      float f = u * N + 0.5 * fj;
      float lat = fract(f) - 0.5;
      float uu = clamp((floor(f) + 0.5 - 0.5 * fj) / N, 0.0, 1.0);
      float L = s * (1.2 - 0.48 * fj) * (0.5 + 0.5 * sin(3.14159 * (0.08 + 0.84 * (1.0 - uu))));
      float g = len / max(L, 0.05);
      float across = abs(lat) * 2.0;
      float wf = sqrt(max(1.0 - pow(g, 6.0), 0.0));
      float m = (1.0 - smoothstep(wf * 0.88, wf + 0.001, across)) * step(g, 1.0) * smoothstep(0.02, 0.1, len) * rim;
      float edge = smoothstep(0.78, 1.0, across) * 0.55 + exp(-pow(g - 1.0, 2.0) / 0.003) * 0.6;
      float rach = exp(-lat * lat * 260.0) * (0.45 - 0.2 * g);
      float barb = 0.93 + 0.07 * sin(len * 70.0 + lat * 14.0);
      vec3 col = mix(mix(c2, c3, 0.35), mix(c1, c2, 0.4), smoothstep(0.1, 0.9, g));
      col = col * barb * (0.62 + 0.18 * fj) + mix(c3, vec3(1.0), 0.4) * (edge * 0.7 + rach * 0.6);
      acc = mix(acc, col, m * 0.92);
      cover = max(cover, m);
    }
  }
  return acc * 1.1;
}

// MANDALA: bintang n titik (sisi dilompati k) dengan cincin ganda dan simpul yang berdenyut.
vec3 mandalaFx(float r, float ang, float n){
  float k = max(2.0, floor(n * 0.38));
  float R = 1.52;
  float sector = TAU / n;
  float a = mod(ang - t * 0.05, sector);
  vec2 pf = r * vec2(cos(a), sin(a));
  float dmin = 9.0;
  for (int j = -1; j <= 1; j++) {
    float aj = float(j) * sector;
    vec2 A = R * vec2(cos(aj), sin(aj));
    vec2 B = R * vec2(cos(aj + k * sector), sin(aj + k * sector));
    vec2 pa = pf - A;
    vec2 ba = B - A;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    dmin = min(dmin, length(pa - ba * h));
  }
  float pulse = 0.65 + 0.35 * sin(t * 2.0 - r * 4.0 + ang * n * 0.5);
  float line = (exp(-dmin * dmin / 0.00012) * 0.9 + exp(-dmin * dmin / 0.004) * 0.25) * pulse;
  float rings = exp(-pow(r - R, 2.0) / 0.00018) * 0.8 + exp(-pow(r - R * 0.9, 2.0) / 0.00004) * 0.5;
  vec2 n0 = pf - R * vec2(1.0, 0.0);
  vec2 n1 = pf - R * vec2(cos(sector), sin(sector));
  float node = exp(-dot(n0, n0) / 0.0016) + exp(-dot(n1, n1) / 0.0016);
  return mix(c1, c3, 0.35) * (line + rings) + mix(c3, vec3(1.0), 0.6) * node * 1.4;
}

// TERATAI: dua lapis kelopak runcing yang mengembang di sekeliling cincin dan bernapas pelan.
vec3 lotusFx(float r, float ang, float amt){
  vec3 acc = vec3(0.0);
  for (int l = 0; l < 2; l++) {
    float fl = float(l);
    float sector = TAU / 12.0;
    float a = mod(ang + fl * sector * 0.5 + t * 0.03 * (1.0 - 2.0 * fl), sector) - sector * 0.5;
    float x = r * cos(a) - 1.02;
    float y = r * sin(a);
    float Lp = (0.42 - 0.12 * fl) * (1.0 + 0.05 * sin(t * 1.2 + fl * 2.0));
    float u = x / Lp;
    if (u <= 0.0 || u >= 1.0) continue;
    float w = 0.22 * (1.0 - fl * 0.2) * pow(sin(3.14159 * pow(u, 0.75)), 0.9);
    float m = 1.0 - smoothstep(w * 0.9, w, abs(y));
    float edge = exp(-pow(abs(y) - w, 2.0) / 0.00012);
    float vein = exp(-y * y / 0.0005) * (1.0 - u * 0.5);
    vec3 col = mix(mix(c3, vec3(1.0), 0.5), mix(c2, c1, u), smoothstep(0.1, 0.9, u));
    acc = mix(acc, col * 0.9, m * 0.85) + c3 * edge * 0.7 + c3 * vein * 0.35 * m;
  }
  return acc * amt;
}

// TOMBAK CAHAYA: berkas tipis meluncur keluar dari cincin bergantian.
vec3 lances(float r, float ang){
  float N = 16.0;
  float cell = (ang + t * 0.06) / TAU * N;
  float id = floor(cell);
  float lat = (fract(cell) - 0.5) * TAU / N * r;
  float k = fract(t * 0.25 + hash(vec2(id, 2.0)));
  float launch = smoothstep(0.0, 0.15, k) * (1.0 - smoothstep(0.55, 1.0, k));
  float len = (0.35 + 0.5 * hash(vec2(id, 5.0))) * launch;
  float along = r - 1.04;
  float w = 0.03 * (1.0 - clamp(along / max(len, 0.01), 0.0, 1.0));
  float m = step(0.0, along) * step(along, len);
  float core = exp(-lat * lat / (w * w + 0.0001)) * m;
  return (mix(c2, vec3(1.0), 0.5) * core * 1.3 + c1 * exp(-lat * lat / (w * w * 30.0 + 0.001)) * m * 0.25) * launch;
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

  h *= mask * power * fxk;
  // Set-piece light: mandala, teratai, tombak, sayap. Masknya lebih lebar supaya ujung sayap tidak terpotong.
  if (fd.x + fd.y + fd.z + fd.w > 0.001) {
    float mk2 = (1.0 - smoothstep(2.0, 2.45, rr)) * (1.0 - smoothstep(0.86, 1.0, max(abs(v.x), abs(v.y)))) * smoothstep(0.9, 1.02, r);
    vec3 hl = vec3(0.0);
    if (fd.y > 0.5) hl += mandalaFx(r, ang, fd.y);
    if (fd.z > 0.001) hl += lotusFx(r, ang, fd.z);
    if (fd.w > 0.001) hl += lances(r, ang) * fd.w;
    float cover = 0.0;
    if (fd.x > 0.5) {
      vec3 wc = wingsFx(q, r, fd.x, cover);
      hl = hl * (1.0 - cover * 0.85) + wc;
    }
    h = h * (1.0 - cover * mk2 * 0.8) + hl * mk2 * power * fxk;
  }
  vec3 tm = 1.0 - exp(-h * 1.25);
  float a = max(max(tm.r, max(tm.g, tm.b)), clamp(dk * mask * fxk * min(power, 1.0), 0.0, 0.88));
  gl_FragColor = vec4(tm, a);
}`;

// ----------------------------------------------------------------------------------------------
// Partikel GPU (semua gerak dihitung di vertex shader)
// ----------------------------------------------------------------------------------------------

export const PT_VS = `
attribute vec4 sd;
attribute vec2 cn;
uniform float t, surgeP, burst, spec, shape, sz, specSz, stretch, fxk;
uniform vec4 pm, pm2;
uniform vec3 c1, c2, c3, cs;
varying vec2 vUv;
varying float vHead, vShape;
varying vec4 vCol;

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
  float stretched = (sh < 0.5 || (sh > 1.5 && sh < 2.5) || (sh > 4.5 && sh < 5.5)) ? 1.0 : 0.0;
  float size = (isSpec > 0.5 ? specSz : sz) * mix(0.7, 1.5, h1) * (1.0 - 0.5 * uu);
  if (isBurst > 0.5) size *= 1.25;
  float L = stretched > 0.5 ? clamp(spd * stretch * (1.0 - 0.45 * uu), 0.0, 0.55) : 0.0;
  if (sh > 1.5 && sh < 2.5) L *= 1.4;

  vec2 off;
  float hx;
  if (stretched > 0.5) {
    float a = mix(-(L + size), size, cn.x);
    vec2 perp = vec2(-dv.y, dv.x);
    off = dv * a + perp * cn.y * size;
    hx = L / (L + 2.0 * size);
    vUv = vec2(mix(-1.0, 1.0, cn.x), cn.y);
  } else {
    float rot = t * (0.6 + 1.4 * h2) * (h1 > 0.5 ? 1.0 : -1.0) + h3 * TAU;
    float flut = (sh > 0.5 && sh < 1.5) || (sh > 5.5) ? cos(t * (2.0 + 2.0 * h1) + h2 * TAU) : 1.0;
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

  float heat = pow(max(1.0 - uu, 0.0), 1.5);
  vec3 base = mix(c1, c2, h1 * 0.8);
  vec3 col = mix(base, mix(c3, vec3(1.0), 0.5), heat * 0.9);
  if (isSpec > 0.5) col = mix(cs / 255.0, vec3(1.0), heat * 0.35);
  float fade = smoothstep(0.0, 0.07, uu) * pow(max(1.0 - uu, 0.0), 1.25);
  float tw = (sh > 2.5 && sh < 3.5) ? 0.5 + 0.5 * sin(t * 6.0 + h1 * 40.0) : 1.0;
  float alive = (isBurst > 0.5 && ub > 1.0) ? 0.0 : 1.0;
  vCol = vec4(col * 1.25, fade * tw * alive * fxk);
}`;

export const PT_FS = `
precision mediump float;
varying vec2 vUv;
varying float vHead, vShape;
varying vec4 vCol;

void main(){
  vec2 p = vUv;
  vec3 col = vCol.rgb;
  float m = 0.0;
  if (vShape < 0.5 || (vShape > 1.5 && vShape < 2.5) || (vShape > 4.5 && vShape < 5.5)) {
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
      m = 1.0 - smoothstep(0.55, 1.0, abs(p.y) * 1.1 + abs(ext) * 0.85);
      col = mix(col, vec3(1.0), exp(-p.y * p.y * 24.0) * 0.7);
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
  } else {
    // daun runcing dua sisi
    float w = 0.5 * pow(max(1.0 - p.y * p.y, 0.0), 0.8);
    m = (1.0 - smoothstep(0.82, 1.0, abs(p.x) / max(w, 0.02))) * step(abs(p.y), 1.0);
    col = mix(col, vec3(1.0), exp(-p.x * p.x * 120.0) * 0.35);
  }
  float a = vCol.a * clamp(m, 0.0, 1.0);
  gl_FragColor = vec4(col * a, a);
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
  /** Tema: "dark" memakai FX_TIERS, "light" dan "circle" memakai FX_TIERS_LIGHT. */
  kind?: string;
};

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type FxGL = { overlay: Prog; part: Prog; vbo: WebGLBuffer; max: number };

const MAX_PARTICLES = 700;
const cache = new WeakMap<WebGLRenderingContext, FxGL | null>();

function compile(g: WebGLRenderingContext, vs: string, fs: string, attribs: string[], uniforms: string[]): Prog | null {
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

function initFx(g: WebGLRenderingContext): FxGL | null {
  if (cache.has(g)) return cache.get(g) ?? null;
  const overlay = compile(g, FX_VS, FX_FS, ["p"], ["c1", "c2", "c3", "t", "power", "fxk", "surgeP", "fa", "fb", "fc", "fd"]);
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
  const c = (kind === "light" || kind === "circle" ? FX_TIERS_LIGHT : FX_TIERS)[tier];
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
export function drawFx(g: WebGLRenderingContext, target: WebGLFramebuffer | null, vp: [number, number, number, number], f: FxFrame): boolean {
  const isLight = f.kind === "light" || f.kind === "circle";
  const cfg = (isLight ? FX_TIERS_LIGHT : FX_TIERS)[f.tier];
  if (!cfg || f.tier <= 0 || f.fx <= 0) return false;
  const fx = initFx(g);
  if (!fx) return false;

  const lite = f.fx < 0.6;
  const fa = mul(cfg.fa, 1);
  const fb = lite ? ([0, 0, 0, cfg.fb[3]] as [number, number, number, number]) : mul(cfg.fb, 1);
  const fc = lite ? ([0, cfg.fc[1], 0, 0] as [number, number, number, number]) : mul(cfg.fc, 1);
  // Light: dock (lite) tanpa sayap/mandala; gaya cincin sudah punya lingkaran sihir sendiri, jadi tanpa mandala.
  const fdBase = cfg.fd ?? [0, 0, 0, 0];
  const fd = (lite ? [0, 0, 0, 0] : [fdBase[0], f.kind === "circle" ? 0 : fdBase[1], fdBase[2], fdBase[3]]) as [number, number, number, number];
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
  g.uniform1f(o.u.power, Math.min(1.4, f.power) * (isLight ? 0.65 : 1));
  g.uniform1f(o.u.fxk, Math.min(1, f.fx));
  g.uniform1f(o.u.surgeP, cfg.P);
  g.uniform4f(o.u.fa, fa[0], fa[1], fa[2], fa[3]);
  g.uniform4f(o.u.fb, fb[0], fb[1], fb[2], fb[3]);
  g.uniform4f(o.u.fc, fc[0], fc[1], fc[2], fc[3]);
  g.uniform4f(o.u.fd, fd[0], fd[1], fd[2], fd[3]);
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