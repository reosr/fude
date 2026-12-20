/**
 * Mesin aura es WebGL2 untuk sisi ES (IceFrame) — "ZERO KELVIN".
 *
 * Pipeline (satu konteks WebGL2 bersama, sama seperti sebelumnya, jadi IceAura/IceFrame tidak perlu diubah):
 *  1. Scene pass  -> MRT: warna (RGBA16F bila didukung) + mask cahaya HDR.
 *  2. Partikel    -> instanced: pecahan es berputar, kepingan salju, kilau bintang, debu bokeh.
 *  3. Bright pass -> downsample + threshold ke 1/4 resolusi.
 *  4. Bloom       -> blur 1/4 dan 1/8 resolusi, plus kilau horizontal.
 *  5. Composite   -> dispersi prisma radial, riak lensa gravitasi, tonemap.
 *
 * Bahasa visual baru: bukan lagi "istana es yang tenang" tapi ES YANG MENGAMUK — pusaran badai kutub,
 * kaca pecah yang melayang, petir beku, mandala fraktal, dan waktu yang berhenti.
 *
 *   - Pusaran kutub    : spiral logaritmik + cincin angin berputar di sekeliling bingkai (semua rarity).
 *   - Cincin kaca      : cincin padat + paku keling berlian + pembuluh embun fraktal yang TUMBUH keluar.
 *   - Pecahan kaca     : pita voronoi kaca pecah yang mengorbit, tiap keping punya normal sendiri
 *                        sehingga kilau menyapu seperti sinar menyorot kaca (1 pita epic, 2 mythic, 3 legendary).
 *   - Mandala fraktal  : lipatan kaleidoskop (KIFS) 12 simetri, berevolusi terus, tidak pernah sama dua kali.
 *   - Petir beku       : sambaran bercabang dari cincin, berkedip patah-patah (mythic+).
 *   - Korona aurora    : sinar aurora radial yang menjilat keluar seperti korona matahari (mythic+).
 *   - Waktu berhenti   : cincin jam; jarum ber-tick patah-patah dengan jejak hantu (legendary).
 *   - Denyut beku      : gelombang kejut + hexagon memindai area + pecahan terlempar + petir menyambar serempak.
 *
 *   RARE (1-4)       : pusaran + cincin kaca + pembuluh embun + angin + bintang salju + pecahan melayang
 *   EPIC (5-7)       : + mandala fraktal + 1 pita kaca pecah + pindai hexagon + sinar dingin
 *   MYTHIC (8-10)    : + 2 pita kaca pecah + petir beku + korona aurora + mahkota kristal
 *   LEGENDARY (11-13): + 3 pita kaca pecah + mandala ganda 5 lipatan + jam waktu-berhenti + petir 7 cabang
 *
 * ROH ES (Hyoga no Tamashii) = ANGSA ES (Cygnus), sistem instanced:
 *   - Orbit 3D: separuh angsa terbang di elips miring, separuh di lintasan mawar (rosette 3 kelopak).
 *     Angsa lewat BELAKANG foto (lapis "full", ikut bloom) lalu DEPAN foto (lapis "front"), mulus di titik silang.
 *   - Tubuh: siluet angsa kaca bersegi yang dihitung di shader (SDF), menghadap arah terbang, sayap mengepak.
 *     Belok = menyempit lalu berbalik. Rare = angsa polos. Epic = + kilau bintang di ujung sayap.
 *     Mythic = + tiga bulu ekor panjang & jambul kristal. Legendary = + sayap hantu & cincin cahaya.
 *   - Ekor: pita manik tipis yang berawal dari ekor angsa, plus bulu es & kilau salju yang berguguran.
 *   - Jaring beku antar-angsa jadi benang petir bergerigi untuk mythic+, dengan percikan berlari.
 *   Waktu orb (uOT) melingkar tiap 120 dtk dan semua laju sudut kelipatan bulat TAU/120,
 *   jadi dua kanvas selalu sinkron dan tidak ada loncatan saat waktu melingkar.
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
  /** Jumlah angsa es (0..12). */
  orbs?: number;
  /** Waktu angsa absolut 0..120 detik (harus sama di kedua lapis). */
  orbT?: number;
  /** "full" = aura penuh + orb belakang; "front" = hanya angsa depan, langsung ke layar. */
  mode?: "full" | "front";
  /** 0..1: kerapatan ekor & butiran (dock memakai ~0.5). */
  detail?: number;
  /** Fase denyut 0..1 (siklus 4,4 dtk) untuk napas angsa yang lembut. */
  phase?: number;
};

const SPAN = 2.6;
/** Instance per angsa: 1 angsa + 72 manik pita + 15 partikel. Dipakai shader dan jumlah draw. */
const ORB_PER = 88;

// Orbit orb roh es. Dipakai bersama oleh scene (cahaya + jaring) dan vertex orb.
// Semua laju sudut kelipatan bulat TAU/120 supaya mulus saat uOT melingkar tiap 120 detik.
// Orb genap: elips miring berpresesi. Orb ganjil: lintasan mawar 3 kelopak (R berdenyut 3x per putaran).
const ORB_COMMON = `
float oh(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}
float oW(float k) { return k * 0.05235988; }
// Posisi 3D orb i pada waktu tt: z > 0 = di depan foto, z <= 0 = di belakang.
vec3 orbPos(float i, float tt) {
  float h1 = oh(i * 1.31 + 0.7);
  float h2 = oh(i * 2.17 + 3.1);
  float h3 = oh(i * 3.73 + 5.9);
  float h4 = oh(i * 4.91 + 8.3);
  float h5 = oh(i * 6.13 + 1.9);
  float h6 = oh(i * 7.37 + 4.4);
  float rose = mod(i, 2.0);
  float R = 1.26 + 0.54 * fract(i * 0.618034 + 0.2 * h1) + 0.05 * sin(oW(3.0 + floor(h4 * 5.0)) * tt + h2 * TAU);
  float dir = h3 > 0.5 ? 1.0 : -1.0;
  float th = h2 * TAU + dir * oW(4.0 + floor(h4 * 6.0)) * tt;
  R *= 1.0 + rose * 0.17 * sin(3.0 * th + h1 * TAU);
  float incl = (h5 > 0.5 ? 1.0 : -1.0) * (0.40 + 0.70 * h6);
  float ct = cos(incl), st = sin(incl);
  vec2 e = vec2(cos(th), sin(th)) * R;
  vec2 xy = vec2(e.x, e.y * ct);
  float z = e.y * st;
  float nr = h1 * TAU + dir * oW(1.0) * tt;
  float cn = cos(nr), sn = sin(nr);
  return vec3(cn * xy.x - sn * xy.y, sn * xy.x + cn * xy.y, z);
}
`;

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
uniform float uTime, uPower, uGrade, uPrism, uRarity, uVariant, uPulse, uPx, uOT, uOrbCount;

#define PI 3.14159265359
#define TAU 6.28318530718
const float SPAN = ${SPAN.toFixed(2)};

float PX; // ukuran satu piksel dalam satuan scene
float T;  // waktu global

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
float ringNoise(float ang, float k, vec2 off) {
  return noise(vec2(cos(ang), sin(ang)) * k + off);
}
// Ridged fbm: urat-urat tajam seperti embun beku di kaca.
float ridged(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) {
    float n = 1.0 - abs(2.0 * noise(p) - 1.0);
    s += a * n * n;
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return s;
}
float wrapA(float a) { return mod(a + PI, TAU) - PI; }
mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
vec3 hueRot(vec3 c, float a) {
  const vec3 k = vec3(0.57735027);
  float ca = cos(a), sa = sin(a);
  return c * ca + cross(k, c) * sa + k * dot(k, c) * (1.0 - ca);
}
float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}

// Kristal es berfaset (prisma segi enam yang meruncing). lp.x = sumbu keluar, lp.y = menyamping.
// x = isi 3 bidang, y = tepi tajam, z = kilau yang menyapu sepanjang kristal.
vec3 crystal(vec2 lp, float len, float w, float ph) {
  float u = lp.x / len;
  float aa = PX * 1.2;
  float prof = u < 0.28 ? mix(0.82, 1.0, smoothstep(0.0, 0.28, u)) : pow(clamp(1.0 - (u - 0.28) / 0.72, 0.0, 1.0), 0.80);
  float hw = max(w * prof, 0.0016);
  float inside = (1.0 - smoothstep(hw - aa, hw + aa, abs(lp.y))) * smoothstep(-aa, aa, lp.x) * (1.0 - smoothstep(len - aa, len + aa, lp.x));
  float s = lp.y / hw;
  float k = 0.10;
  float face = mix(mix(1.0, 0.62, smoothstep(-0.34 - k, -0.34 + k, s)), 0.30, smoothstep(0.34 - k, 0.34 + k, s));
  float body = 0.34 + 0.40 * (1.0 - u * 0.55);
  float ew = max(0.0055, PX * 0.8);
  float fill = inside * face * body * 0.50;
  float seam = exp(-pow((abs(s) - 0.34) / 0.06, 2.0)) * inside * 0.35;
  float edge = exp(-pow((abs(lp.y) - hw) / ew, 2.0)) * smoothstep(-0.002, 0.004, lp.x) * (1.0 - smoothstep(len - 0.004, len + 0.004, lp.x));
  float tip = exp(-pow((len - lp.x) / 0.022, 2.0)) * exp(-lp.y * lp.y / (hw * hw * 3.0 + 0.0004)) * 0.7;
  float spec = exp(-pow((u - fract(ph)) / 0.07, 2.0)) * inside * (0.55 + 0.45 * (1.0 - smoothstep(0.0, 0.7, abs(s))));
  return vec3(fill + seam * 0.4, edge + tip, spec);
}
vec3 crystalCol(vec3 cs, vec3 body, vec3 hi) {
  return body * (cs.x * 1.5) + hi * (cs.y * 1.05 + cs.z * 1.3);
}

// ---------- MANDALA FRAKTAL (KIFS) ----------
// Lipat ke 12 simetri lalu iterasi lipat-geser-putar-skala. Jarak minimum ke garis/lingkaran tiap iterasi
// membentuk renda fraktal yang berevolusi. Hasil: jarak (satuan lokal) ke garis terdekat.
float kflake(vec2 p, float iters, float t, float seed) {
  float a = atan(p.y, p.x);
  float r = length(p);
  float sec = PI / 3.0;
  a = abs(mod(a, sec) - sec * 0.5);
  p = r * vec2(cos(a), sin(a));
  float d = 1e3;
  float s = 1.0;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    if (fi >= iters) break;
    p = abs(p) - vec2(0.46, 0.05 + 0.05 * sin(t * 0.17 + fi * 1.3 + seed));
    float c = cos(0.52 + 0.10 * fi + 0.12 * sin(t * 0.11 + seed)), sn = sin(0.52 + 0.10 * fi + 0.12 * sin(t * 0.11 + seed));
    p = mat2(c, -sn, sn, c) * p;
    p *= 1.62;
    s /= 1.62;
    d = min(d, min(abs(p.y), abs(length(p - vec2(0.82, 0.0)) - 0.30)) * s);
  }
  return d;
}

// ---------- PITA KACA PECAH (voronoi polar) ----------
// x = isi (terang kena sinar), y = tepi menyala, z = kilau spekular yang menyapu antar-keping.
vec3 shardBand(float r, float ang, float t, float r0, float bw, float cols, float rows, float spin, float seed, float blast, float dens) {
  float rr = (r - r0 - blast) / bw;
  if (rr < -0.12 || rr > 1.12) return vec3(0.0);
  float a = (ang + spin) / TAU * cols;
  vec2 p = vec2(a, rr * rows);
  vec2 n = floor(p), f = fract(p);
  float d1 = 8.0, d2 = 8.0;
  vec2 id1 = vec2(0.0), o1 = vec2(0.0);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 cell = n + g;
      cell.x = mod(cell.x, cols);
      vec2 o = vec2(hash21(cell + seed), hash21(cell + seed + 17.3));
      vec2 dv = g + o - f;
      float dd = dot(dv, dv);
      if (dd < d1) { d2 = d1; d1 = dd; id1 = cell; o1 = dv; }
      else if (dd < d2) { d2 = dd; }
    }
  }
  float edge = sqrt(d2) - sqrt(d1);
  float hh = hash21(id1 + seed * 3.1);
  // Keping yang hilang timbul acak: kaca terus pecah dan tumbuh lagi.
  float alive = step(dens, hash21(id1 + seed + floor(t * 0.12 + hh * 9.0) * 1.37));
  float body = smoothstep(0.04, 0.10, edge);
  float bandA = smoothstep(-0.12, 0.10, rr) * (1.0 - smoothstep(0.90, 1.12, rr));
  float nx = hash21(id1 + 1.1) - 0.5;
  float ny = hash21(id1 + 2.2) - 0.5;
  vec3 N = normalize(vec3(nx * 1.5, ny * 1.5, 0.62));
  float la = t * 0.42 + seed;
  vec3 L = normalize(vec3(cos(la), sin(la), 0.85));
  float diff = max(dot(N, L), 0.0);
  float spec = pow(diff, 26.0);
  float edgeL = exp(-edge * edge / 0.0030);
  float fade = alive * bandA;
  return vec3(body * (0.06 + 0.55 * diff) * fade, edgeL * (0.30 + 0.6 * diff) * fade, spec * body * fade);
}

// ---------- GRID HEXAGON ----------
// xy = koordinat lokal, zw = id sel.
vec4 hexGrid(vec2 p) {
  const vec2 s = vec2(1.0, 1.7320508);
  vec4 hC = floor(vec4(p, p - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
  vec4 h = vec4(p - hC.xy * s, p - (hC.zw + 0.5) * s);
  return dot(h.xy, h.xy) < dot(h.zw, h.zw) ? vec4(h.xy, hC.xy) : vec4(h.zw, hC.zw + 0.5);
}
float hexDist(vec2 p) {
  p = abs(p);
  return max(dot(p, vec2(0.5, 0.8660254)), p.x);
}

// ---------- PETIR BEKU ----------
// Sambaran dari cincin keluar sepanjang arah a0. Kedutan patah-patah (8 Hz). Mengembalikan inti + pendar.
vec2 bolt(vec2 q, float a0, float seed, float tq, float reach) {
  vec2 lp = rot2(a0) * q;
  float x = lp.x - 1.0;
  if (x < 0.0 || x > reach) return vec2(0.0);
  float xu = x / reach;
  float n = noise(vec2(x * 6.5, seed + tq)) + 0.5 * noise(vec2(x * 15.0, seed * 1.7 + tq * 1.3)) + 0.25 * noise(vec2(x * 33.0, seed * 2.3 - tq));
  float lat = lp.y - (n - 0.875) * 0.34 * (xu + 0.15);
  float w = 0.011 + PX * 0.7;
  float core = exp(-lat * lat / (w * w));
  float glow = exp(-lat * lat / (w * w * 42.0)) * 0.30;
  float taper = (1.0 - xu * 0.8) * smoothstep(0.0, 0.04, x);
  return vec2(core, glow) * taper;
}

// Cincin jam: 60 tanda, 12 tebal.
float tickRing(float r, float ang, float R, float N, float big, float lenS, float lenB) {
  float a = fract(ang / TAU * N + 0.5) - 0.5;
  float lat = a * TAU * r / N;
  float idx = floor(ang / TAU * N + 0.5);
  float isBig = step(mod(idx, big), 0.5);
  float len = mix(lenS, lenB, isBig);
  float radial = 1.0 - smoothstep(len * 0.6, len, abs(r - R));
  float w = mix(0.0045, 0.0085, isBig) + PX * 0.5;
  return exp(-lat * lat / (w * w)) * radial;
}

${ORB_COMMON}

void main() {
  PX = uPx;
  T = uTime;
  vec2 q = v * SPAN + vec2(0.0, 0.40);
  float t = uTime;
  float r = length(q);
  float ang = atan(q.y, q.x);
  float rar = clamp(uRarity, 0.0, 4.0);
  float rn = rar / 4.0;
  float tier = clamp(uVariant, 1.0, 13.0);
  float grade = clamp(uGrade, 0.0, 1.0);
  float pulse = clamp(uPulse, 0.0, 1.0);
  float shockPh = 1.0 - pow(max(pulse, 0.0001), 0.3333);
  pulse *= smoothstep(0.0, 0.12, shockPh);

  float w1 = smoothstep(0.5, 1.0, rar);
  float w2 = smoothstep(1.25, 1.75, rar);
  float w3 = smoothstep(2.25, 2.75, rar);
  float w4 = smoothstep(3.25, 3.75, rar);
  float epicOnly = w2 * (1.0 - w3);
  float sub = rar < 1.5 ? tier - 1.0 : (rar < 2.5 ? tier - 5.0 : (rar < 3.5 ? tier - 8.0 : tier - 11.0));
  sub = clamp(sub, 0.0, 3.0);

  vec3 p1 = uC1, p2 = uC2, p3 = uC3;
  if (uPrism > 0.5) {
    float ph = t * 0.18 + r * 0.14 + ang * 0.04;
    p1 = hueRot(uC1, ph);
    p2 = hueRot(uC2, ph + 0.45);
    p3 = mix(uC3, hueRot(uC3, ph + 0.22), 0.35);
  }
  vec3 iceWhite = mix(p3, vec3(1.0), 0.80);
  vec3 iceBlue = mix(p1, p2, 0.55);
  vec3 aur1 = mix(p2, vec3(0.42, 1.0, 0.78), 0.55);
  vec3 aur2 = mix(p1, vec3(0.62, 0.48, 1.0), 0.50);
  float outside = smoothstep(0.99, 1.04, r);

  // ---------- Latar: pusaran badai kutub (spiral logaritmik + kabut terpilin) ----------
  vec2 vq = rot2(1.7 / (r + 0.6) - t * 0.10) * q;
  float cloud = fbm(vq * 1.35 + vec2(0.0, t * 0.03));
  float arms = pow(0.5 + 0.5 * cos(3.0 * ang - 3.4 * log(r + 0.15) - t * 0.30 + cloud * 2.2), 2.0);
  float veilR = mix(2.30, 2.50, rn);
  float veil = (1.0 - smoothstep(1.35, veilR, r)) * smoothstep(0.94, 1.0, r);
  float seep = exp(-(r - 1.0) * 2.6);
  vec3 veilCol = vec3(0.006, 0.018, 0.042)
               + p1 * (0.025 + 0.11 * cloud * arms * (0.5 + 0.8 * rn) + 0.11 * seep)
               + p2 * (0.020 + 0.06 * (1.0 - cloud) * (1.0 - 0.5 * arms) + 0.05 * seep);
  float veilA = veil * (0.80 + 0.06 * smoothstep(0.4, 1.6, uPower));

  vec3 emit = vec3(0.0);
  vec3 auroraE = vec3(0.0);

  // ---------- Orb roh: cahaya pada cincin + benang petir beku antar-orb ----------
  float orbLight = 0.0;
  if (uOrbCount > 0.5) {
    vec3 op[12];
    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      op[i] = fi < uOrbCount ? orbPos(fi, uOT) : vec3(0.0, 0.0, -99.0);
    }
    float web = 0.0;
    int n = int(uOrbCount + 0.5);
    float jag = 0.012 + 0.05 * w3;
    float tq = floor(uOT * 9.0);
    for (int i = 0; i < 12; i++) {
      if (i >= n) break;
      float fi = float(i);
      vec2 a = op[i].xy;
      vec2 dd = q - a;
      orbLight += exp(-dot(dd, dd) * 7.0);
      if (n > 1) {
        vec2 b = op[(i + 1) % n].xy;
        vec2 ab = b - a;
        float L = length(ab);
        vec2 dirv = ab / max(L, 0.0001);
        float hs = clamp(dot(q - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
        float side = dirv.x * (q - a).y - dirv.y * (q - a).x;
        float jit = (noise(vec2(hs * L * 11.0, fi * 3.7 + tq)) - 0.5) * jag * sin(hs * PI);
        float dl = abs(side - jit);
        float fade = 1.0 - smoothstep(1.3, 2.8, L);
        float line = exp(-pow(dl / max(0.006, PX * 1.3), 2.0)) * fade;
        float bead = exp(-pow((hs - fract(uOT * 0.2 + fi * 0.37)) / 0.05, 2.0));
        float tw = 0.7 + 0.3 * sin(oW(10.0) * uOT + fi * 2.0 + hs * 20.0);
        web += line * (0.22 + 1.7 * bead) * tw;
      }
    }
    emit += mix(iceWhite, p2, 0.35) * web * 0.55 * smoothstep(0.99, 1.06, r);
  }

  // ---------- Cincin kaca beku (semua rarity) ----------
  float crust = 0.80 + 0.20 * ringNoise(ang, 3.0, vec2(t * 0.05, 0.0));
  float rimX = r - 1.028;
  float rimCore = exp(-rimX * rimX * 1000.0) * crust;
  float hwid = max(0.0065, PX * 0.9);
  float rimHot = exp(-pow((r - 1.020) / hwid, 2.0));
  float rimGlow = exp(-max(rimX, -0.02) * 5.0) * smoothstep(0.94, 1.01, r);
  float rimFlow = 0.68 + 0.32 * pow(0.5 + 0.5 * cos(ang * 2.0 - t * 0.85), 2.0);
  float sweep1 = pow(max(0.0, cos(ang - t * 0.55)), 30.0);
  float sweep2 = pow(max(0.0, cos(ang + PI * 0.8 - t * 0.31)), 18.0) * 0.6;
  float sweep3 = pow(max(0.0, cos(ang - PI * 0.4 + t * 0.9)), 60.0) * 0.8 * w3;
  float spec = (sweep1 + sweep2 + sweep3) * exp(-pow((r - 1.020) / 0.020, 2.0));
  vec3 rimCol = mix(p1, p2, 0.35 + 0.30 * sin(ang * 3.0 + t * 0.45));
  emit += rimCol * (rimCore * 0.85 + rimGlow * 0.17 * rimFlow) * (1.0 + 0.7 * pulse);
  emit += iceWhite * (rimHot * 1.0 + spec * 1.5);
  emit += iceWhite * orbLight * (rimHot * 1.5 + rimCore * 0.6 + rimGlow * 0.35);

  // ================= RARE+ : cincin ganda, paku berlian, pembuluh embun, angin kutub =================
  if (w1 > 0.002) {
    // Cincin luar tipis + paku keling berlian (48 buah, tiap 4 lebih besar).
    float ring2 = exp(-pow((r - 1.082) / max(0.0035, PX * 0.7), 2.0)) * 0.55;
    float rv = fract(ang / TAU * 48.0 + 0.5) - 0.5;
    float ridx = floor(ang / TAU * 48.0 + 0.5);
    float big = step(mod(ridx, 4.0), 0.5);
    vec2 rvp = vec2(rv * TAU * 1.082 / 48.0, r - 1.082);
    float rivet = exp(-(abs(rvp.x) / mix(0.012, 0.022, big) + abs(rvp.y) / mix(0.020, 0.040, big)) * 1.6) * mix(0.6, 1.4, big);
    float twk = 0.6 + 0.4 * sin(t * 1.7 + ridx * 2.3);
    emit += mix(iceWhite, p2, 0.3) * (ring2 + rivet * twk) * w1;

    // Pembuluh embun fraktal: tumbuh dari cincin keluar; saat denyut menjalar jauh.
    float reachV = 0.10 + 0.055 * rar + 0.55 * pulse + 0.04 * grade;
    float gate = exp(-(r - 1.0) / reachV) * smoothstep(1.03, 1.07, r);
    float rg = ridged(q * 3.3 + vec2(t * 0.025, -t * 0.02) + vec2(cos(ang * 2.0), sin(ang * 2.0)) * 0.3);
    float vein = smoothstep(0.44 - 0.12 * gate, 0.80, rg) * gate;
    emit += mix(iceWhite, p2, 0.30) * vein * (0.55 + 0.35 * pulse) * w1;

    // Angin kutub: arus melingkar berkecepatan beda tiap radius (3 lapis).
    float wind = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float per = 24.0 + 12.0 * fi;
      float rs = 11.0 + 4.0 * fi;
      float off = t * (0.55 + 0.25 * fi) / (r + 0.35) * (mod(fi, 2.0) < 0.5 ? 1.0 : -1.0);
      float nw = pnoise(vec2(ang / TAU * per + off * per * 0.16, r * rs + fi * 7.3), per);
      wind += smoothstep(0.66, 0.92, nw) * (0.62 - 0.12 * fi);
    }
    float windMask = smoothstep(1.10, 1.28, r) * (1.0 - smoothstep(1.45, 1.95, r));
    emit += mix(iceWhite, p2, 0.45) * wind * windMask * (0.20 + 0.04 * w2) * w1;

    // Bintang salju besar tipis berputar (hanya rare; epic ke atas diganti mandala).
    if (w2 < 0.999) {
      float sa = ang * 6.0 + t * 0.3 + sub * 0.5;
      float star = pow(abs(cos(sa)), 28.0) * exp(-pow((r - 1.30) / 0.10, 2.0)) * 0.7;
      star += pow(abs(cos(sa * 0.5 + 0.6)), 40.0) * exp(-pow((r - 1.52) / 0.14, 2.0)) * 0.4 * step(1.0, sub);
      emit += iceWhite * star * (1.0 - w2) * w1 * outside;
    }
  }

  // ================= EPIC+ : mandala fraktal, pita kaca pecah, pindai hexagon =================
  if (w2 > 0.002) {
    // Mandala fraktal: lipatan 12 simetri; legendary = dua lapis berlawanan arah dan 5 iterasi.
    float it1 = 3.0 + w3;
    vec2 mp = rot2(t * 0.035 + sub * 0.4) * q / 1.62;
    float dm = kflake(mp, it1, t, sub * 1.7) * 1.62;
    float lw = 0.011 + PX * 1.0;
    float lineM = exp(-dm * dm / (lw * lw));
    float haloM = exp(-dm * dm / (lw * lw * 40.0)) * 0.22;
    float mMask = smoothstep(1.26, 1.40, r) * (1.0 - smoothstep(1.88, 2.00, r));
    float sheen = 0.80 + 0.20 * sin(t * 0.9 - r * 4.0);
    vec3 mcol = mix(iceWhite, p2, 0.30 + 0.25 * smoothstep(1.3, 1.9, r));
    emit += mcol * (lineM * 1.15 + haloM * 1.1) * mMask * sheen * w2;

    // Pita kaca pecah.
    float blast = pulse * 0.22;
    vec3 sb = shardBand(r, ang, t, 1.14, 0.30, 52.0, 2.0, t * 0.045, 3.1, blast, 0.24);
    emit += (mix(iceBlue, iceWhite, 0.35) * sb.x * 0.95 + iceWhite * (sb.y * 0.70 + sb.z * 1.5)) * w2 * outside * (1.0 - 0.25 * w3);
    if (w3 > 0.002) {
      vec3 sb1 = shardBand(r, ang, t, 1.80, 0.28, 78.0, 2.0, -t * 0.036, 8.7, blast * 1.5, mix(0.58, 0.40, w4));
      emit += (mix(iceBlue, p2, 0.5) * sb1.x * 0.85 + iceWhite * (sb1.y * 0.60 + sb1.z * 1.3)) * w3 * outside;
    }

    // Sinar dingin dari atas.
    float n1 = ringNoise(ang, 2.6, vec2(t * 0.06, 1.7));
    float n2 = ringNoise(ang, 5.5, vec2(-t * 0.05, 9.1));
    float rays = pow(smoothstep(0.40, 0.88, n1 * 0.6 + n2 * 0.4), 1.6);
    float reach = exp(-(r - 1.0) * (1.9 - 0.5 * w4)) * smoothstep(1.02, 1.12, r);
    float upw = 0.55 + 0.45 * smoothstep(-0.7, 0.9, sin(ang));
    emit += mix(p2, iceWhite, 0.55) * rays * reach * upw * 0.20 * w2;

    // Pindai hexagon: grid heksagonal menyala mengikuti gelombang kejut, plus kilat samar yang acak saat idle.
    {
      vec2 hp = q * 4.4;
      vec4 hg = hexGrid(hp);
      float hd = 0.5 - hexDist(hg.xy);
      float hEdge = 1.0 - smoothstep(0.0, 0.05 + PX * 2.0, hd);
      float cellR = length(hg.zw * vec2(1.0, 1.7320508)) / 4.4;
      float rad2 = 1.04 + shockPh * (1.15 + 0.2 * rar);
      float waveH = exp(-pow((cellR - rad2) / 0.20, 2.0)) * pulse;
      float hr = hash21(hg.zw);
      float idle = pow(0.5 + 0.5 * sin(t * (0.5 + hr) + hr * 40.0), 18.0) * 0.28;
      float hMask = smoothstep(1.06, 1.2, r) * (1.0 - smoothstep(1.9, 2.5, r));
      emit += mix(iceWhite, p2, 0.4) * (hEdge * (waveH * 1.3 + idle) + (hd > 0.07 ? waveH * 0.22 * hr : 0.0)) * hMask * w2;
    }
  }

  // ================= MYTHIC+ : petir beku, korona aurora, mahkota kristal =================
  if (w3 > 0.002) {
    // Petir beku: kedutan 8 Hz; saat denyut semua cabang menyambar penuh.
    float tq = floor(t * 8.0);
    float nBolts = 3.0 + 4.0 * w4;
    float lite = 0.0;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      if (fi >= nBolts) break;
      float a0 = fi * TAU / nBolts + t * (mod(fi, 2.0) < 0.5 ? 0.06 : -0.045) + 0.7 * hash11(fi + 3.0);
      float da = wrapA(ang - a0);
      float strike = 0.40 + 0.60 * step(0.45, hash21(vec2(fi * 7.1, floor(t * 3.0 + fi * 0.37))));
      strike = max(strike * 0.55, pulse);
      if (abs(da) > 0.55) continue;
      vec2 b = bolt(q, a0, fi * 5.3, tq + fi * 3.0, 0.95 + 0.25 * w4);
      lite += (b.x * 2.4 + b.y * 1.4) * strike;
      // Cabang sekunder dari cincin pada offset sudut.
      vec2 b2 = bolt(q, a0 - 0.22, fi * 9.1 + 2.0, tq * 1.3 + fi, 0.55);
      lite += (b2.x * 1.4 + b2.y * 0.9) * strike * 0.8;
    }
    emit += mix(iceWhite, aur2, 0.40) * lite * 1.5 * w3 * outside;

    // Korona aurora: sinar radial yang menjilat keluar; warna bergeser hijau-cyan -> violet sepanjang radius.
    float c1 = pnoise(vec2(ang / TAU * 40.0 + t * 0.20, r * 1.3 - t * 0.12), 40.0);
    float c2 = pnoise(vec2(ang / TAU * 92.0 - t * 0.33, r * 0.9 + 3.0), 92.0);
    float cray = pow(smoothstep(0.42, 0.90, c1 * 0.6 + c2 * 0.4), 2.0);
    float cfall = exp(-(r - 1.1) * 1.6) * smoothstep(1.08, 1.26, r) * (1.0 - smoothstep(1.70 + 0.22 * w4, 2.00 + 0.28 * w4, r));
    float ctop = 0.65 + 0.35 * smoothstep(-0.8, 0.9, sin(ang));
    float cshim = 0.75 + 0.25 * sin(ang * 5.0 + t * 0.6 + r * 6.0);
    vec3 cCol = mix(aur1, aur2, smoothstep(1.1, 2.1, r));
    cCol = pow(cCol, vec3(1.6)) * 3.4;
    auroraE += cCol * cray * cfall * ctop * cshim * (1.9 + 0.5 * w4) * w3;

    // Mahkota kristal: 5 bilah (mythic) -> 9 bilah (legendary).
    float rr = r - 1.0;
    if (rr >= -0.02) {
      float nBl = 5.0 + 4.0 * w4;
      float mid = (nBl - 1.0) * 0.5;
      float grow = 1.0 + 0.45 * pulse;
      for (int i = 0; i < 9; i++) {
        float fi = float(i);
        if (fi >= nBl) break;
        float a = PI * 0.5 + (fi - mid) * (0.40 - 0.03 * w4) + 0.04 * sin(t * 0.45 + fi);
        float len = (0.54 - 0.065 * abs(fi - mid) * (1.0 - 0.3 * w4)) * (1.0 + 0.10 * sub) * grow;
        vec3 cs = crystal(vec2(rr, wrapA(ang - a) * r), len, 0.072, t * 0.2 + fi * 0.3);
        emit += crystalCol(cs, mix(iceWhite, p3, 0.22), iceWhite) * 0.62 * w3;
      }
    }
  }

  // ================= LEGENDARY : waktu berhenti =================
  if (w4 > 0.002) {
    float RC = 2.04;
    float tk = tickRing(r, ang, RC, 60.0, 5.0, 0.040, 0.085);
    emit += mix(iceWhite, p2, 0.30) * tk * 1.15 * w4;
    emit += iceWhite * exp(-pow((r - (RC - 0.095)) / max(0.0035, PX * 0.7), 2.0)) * 0.45 * w4;
    emit += iceWhite * exp(-pow((r - (RC + 0.07)) / max(0.0030, PX * 0.6), 2.0)) * 0.30 * w4;
    // Jarum ber-tick: loncat tiap ~1,25 dtk dengan easing patah, lalu diam (waktu "terkunci").
    float sp = t * 0.8;
    float stepIdx = floor(sp);
    float fr = fract(sp);
    float eas = 1.0 - pow(1.0 - min(fr * 6.0, 1.0), 4.0);
    float handA = PI * 0.5 - (stepIdx + eas) * TAU / 60.0;
    float da = wrapA(ang - handA);
    float lat = da * r;
    float handBody = exp(-lat * lat / (0.0110 * 0.0110 + PX * PX * 0.6)) * smoothstep(1.62, 1.74, r) * (1.0 - smoothstep(RC - 0.01, RC + 0.02, r));
    float ghost = step(da, 0.0) * exp(da * 7.0) * smoothstep(1.7, 1.95, r) * (1.0 - smoothstep(RC - 0.02, RC + 0.03, r)) * 0.75;
    float tickFlash = exp(-fr * 14.0);
    emit += iceWhite * (handBody * 1.2 + ghost) * w4;
    emit += iceWhite * exp(-pow((r - RC) / 0.03, 2.0)) * exp(-da * da / 0.012) * (0.6 + 2.2 * tickFlash) * w4;
    // Riak waktu: dua cincin memuai pelan.
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float ph = fract(t * (0.15 + 0.04 * fi) + 0.15 + fi * 0.5);
      float radw = 1.05 + pow(ph, 0.85) * 1.10;
      float wv = 0.035 + 0.050 * ph;
      emit += mix(iceWhite, p2, 0.30) * exp(-pow((r - radw) / wv, 2.0)) * 0.30 * pow(1.0 - ph, 1.6) * smoothstep(0.0, 0.06, ph) * w4;
    }
  }

  // ---------- Gelombang kejut beku (rarity apa pun; lebih besar di rarity tinggi) ----------
  if (w1 > 0.002 && pulse > 0.003) {
    float rad = 1.04 + shockPh * (0.90 + 0.14 * rar);
    float wv = 0.022 + 0.075 * shockPh;
    float ringS = exp(-pow((r - rad) / wv, 2.0));
    float frag = 0.62 + 0.38 * ringNoise(ang, 6.0, vec2(0.0, 3.3));
    emit += mix(iceWhite, p2, 0.35) * ringS * frag * pow(pulse, 0.9) * (0.85 + 0.18 * rar) * smoothstep(1.0, 1.04, r) * w1;
    // Gema gema kedua yang menyusul lebih lambat.
    float rad3 = 1.04 + pow(shockPh, 1.4) * (0.78 + 0.12 * rar);
    emit += iceWhite * exp(-pow((r - rad3) / (wv * 0.7), 2.0)) * pow(pulse, 1.4) * 0.40 * smoothstep(1.0, 1.04, r) * w2;
  }

  // Napas & kekuatan aura.
  float beat = 0.94 + 0.06 * sin(t * 1.8) + 0.025 * sin(t * 3.6 + 1.3);
  float rarityEnv = 1.02 - 0.085 * rar;
  float env = (0.44 + 0.30 * clamp(uPower, 0.0, 2.0)) * beat * rarityEnv * (0.90 + 0.10 * grade);
  emit *= env * (1.0 + 0.25 * pulse);

  // Gradasi warna es: putih panas di cincin -> cyan jenuh -> palet aksen di luar.
  {
    float lum = dot(emit, vec3(0.30, 0.50, 0.20));
    vec3 d1 = p1 * p1 * 1.15;
    vec3 d2 = p2 * p2;
    vec3 tint = mix(vec3(1.0), d1, smoothstep(1.02, 1.40, r));
    tint = mix(tint, d2 * 0.85 + d1 * 0.25, smoothstep(1.45, 2.35, r) * (0.65 + 0.35 * sin(ang * 2.0 + t * 0.15)));
    emit = mix(emit, tint * lum * 1.25, 0.78);
  }
  emit += auroraE * env * 1.7 * (1.0 + 0.15 * pulse);

  float mq = length(vec2(q.x, q.y * (q.y > 0.0 ? 0.86 : 1.12)));
  float mask = (1.0 - smoothstep(2.2, 2.56, mq)) * (1.0 - smoothstep(0.90, 0.995, max(abs(v.x), abs(v.y))));
  vec3 emitT = 1.0 - exp(-emit);
  vec3 pre = min(veilCol * veilA + emitT, vec3(1.0));
  float a = max(veilA, max(emitT.r, max(emitT.g, emitT.b)));
  pre = min(pre, vec3(a));

  oCol = vec4(pre * mask, a * mask);
  oBright = vec4(emit * mask * 1.12, 1.0);
}`;


// ================= PARTIKEL: bokeh, salju, PECAHAN ES berputar, kilau bintang =================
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
  // 0 = bokeh, 1 = salju jatuh, 2 = PECAHAN ES berputar dalam pusaran, 3 = kilau bintang
  float kind = a4 < 0.14 ? 0.0 : (a4 < 0.34 ? 1.0 : (a4 < 0.74 ? 2.0 : 3.0));
  float t = uTime;
  float rar = clamp(uRarity, 0.0, 4.0);
  float atk = smoothstep(0.0, 0.12, 1.0 - pow(max(uPulse, 0.0001), 0.3333));
  float pls = uPulse * atk;

  vec2 center;
  float depth = 1.0;
  float rotQ = 0.0;
  if (kind > 0.5 && kind < 1.5) {
    float spd = 0.10 + 0.12 * a3;
    float x = (a1 * 2.0 - 1.0) * 1.95 + 0.16 * sin(t * (0.35 + 0.4 * a2) + a1 * 20.0);
    float y = 3.0 - mod(t * spd + a2 * 5.2, 5.2);
    center = vec2(x, y);
    depth = 0.62 + 0.38 * a3;
  } else if (kind > 1.5 && kind < 2.5) {
    // Pecahan: spiral di dalam pusaran; makin dekat makin cepat; denyut melemparnya keluar.
    float dir = a2 > 0.5 ? 1.0 : -1.0;
    float rad0 = 1.12 + 0.95 * pow(a1, 1.2);
    float w = dir * (0.34 + 0.30 * a3) / (rad0 + 0.4);
    float theta = a3 * TAU + t * w * (0.8 + 0.1 * uGrade);
    float rad = rad0 + 0.09 * sin(t * (0.5 + a2) + a1 * 30.0) + pls * (0.30 + 0.65 * a3);
    float tilt = (a2 - 0.5) * 0.5;
    vec2 e = vec2(cos(theta), sin(theta)) * rad;
    center = vec2(e.x, e.y * 0.90 + e.x * tilt * 0.22) + vec2(0.0, 0.04);
    float zz = sin(theta);
    depth = 0.70 + 0.30 * (0.5 + 0.5 * zz * dir);
    rotQ = theta + dir * 1.5707963;
  } else {
    float dir = a2 > 0.5 ? 1.0 : -1.0;
    float speed = dir * (0.08 + 0.16 * a3) * (0.8 + 0.1 * uGrade);
    float theta = a1 * TAU + t * speed;
    float rad = kind > 2.5 ? 1.06 + 0.78 * pow(a2, 1.1) : 1.12 + 0.82 * pow(a2, 1.1);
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

  float sz = kind < 0.5 ? 0.020 + 0.030 * a3 : (kind < 1.5 ? 0.060 + 0.050 * a3 : (kind < 2.5 ? 0.075 + 0.075 * a3 : 0.105 + 0.100 * a3));
  float baseSize = sz * depth * (0.86 + 0.035 * rar);
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  vC = corner * 2.0 - 1.0;
  vec2 off = vC * baseSize;
  if (kind > 1.5 && kind < 2.5) {
    // Putar kuad searah singgung orbit + sedikit goyang; pecahan memanjang searah gerak.
    float ra = rotQ + 0.5 * sin(t * (0.6 + a1) + a2 * 12.0);
    float c = cos(ra), s = sin(ra);
    off = vec2(c * off.x - s * off.y, s * off.x + c * off.y) * 1.55;
  }
  vec2 qp = center + off;

  gl_Position = vec4(qp.x / SPAN, (qp.y - 0.40) / SPAN, 0.0, 1.0);

  float rq = length(vec2(qp.x, qp.y * (qp.y > 0.0 ? 0.86 : 1.12)));
  float edge = 1.0 - smoothstep(2.16, 2.52, rq);
  float inner = smoothstep(0.98, 1.10, length(qp));
  vKind = kind;
  vRot = kind > 1.5 && kind < 2.5 ? t * (1.2 + 2.0 * a3) * (a2 > 0.5 ? 1.0 : -1.0) + a1 * 6.28 : a1 * 6.28 + fi * 1.7 + t * (a2 - 0.5) * 0.8;

  float tw = 0.5 + 0.5 * sin(t * (1.2 + 2.2 * a2) + a1 * 50.0);
  float kindAmp = kind > 2.5 ? 0.20 + 1.60 * tw * tw * tw : (kind < 0.5 ? 0.75 + 0.25 * sin(t * 0.9 + a1 * 30.0) : 1.0);
  vAlpha = (0.55 + 0.45 * a4) * depth * (0.55 + 0.45 * clamp(uPower, 0.0, 2.0)) * edge * inner * (0.74 + 0.05 * rar) * kindAmp * (1.0 + 0.8 * pls);

  vec3 col = mix(uC1, uC2, a3);
  col = mix(col, vec3(1.0), kind > 2.5 ? 0.70 : (kind > 1.5 ? 0.30 : (kind > 0.5 ? 0.62 : 0.40)));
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
  } else if (vKind > 1.5 && vKind < 2.5) {
    // Pecahan es: layang-layang tajam berfaset yang berguling 3D (lebar mengikuti cos).
    float fl = cos(vRot);
    float w0 = 0.07 + 0.30 * abs(fl);
    // Titik lebar di y = -0.18: bentuk layang-layang.
    float yy = c.y + 0.18;
    float d = abs(c.x) / w0 + (yy > 0.0 ? yy / 0.80 : -yy / 0.58);
    float inside = 1.0 - smoothstep(0.90, 1.0, d);
    float face = (c.x * fl) > 0.0 ? 1.0 : 0.38;
    float face2 = yy > 0.0 ? 1.0 : 0.65;
    float rim = exp(-pow((d - 0.97) / 0.06, 2.0));
    float ridge = exp(-c.x * c.x / (w0 * w0 * 0.03 + 0.0004)) * inside;
    float glint = pow(max(0.0, sin(vRot * 2.0 + yy * 3.0)), 18.0) * inside;
    shape = inside * face * face2 * 0.62 + rim * 0.9 + ridge * 0.35 + glint * 1.2;
    col = mix(col, vec3(1.0), 0.20 + 0.5 * glint);
  } else if (vKind > 2.5) {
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

// ================= ANGSA ES: siluet SDF mengepak + pita manik + bulu jatuh =================
const ORB_VS = `#version 300 es
precision highp float;
uniform vec3 uC1, uC2, uC3;
uniform float uOT, uPower, uPrism, uRarity, uPulse, uLayer, uCount, uDetail;
out vec2 vC;
out vec3 vCol;
out vec3 vCol2;
out vec4 vInfo; // x = jenis (0 kepala, 1 manik heliks, 2 butiran), y = alpha, z = benih, w = umur 0..1
out vec4 vRot;  // kepala: x = putar permata, y = putar cincin, z = kemiringan cincin, w = benih. manik: x = untai (0/1)

#define TAU 6.28318530718
const float SPAN = ${SPAN.toFixed(2)};
const float TRAIL = 72.0;
const float PERORB = ${ORB_PER.toFixed(1)}; // 1 angsa + 72 manik pita (3 untai x 24) + 15 partikel (5 kabut, 5 bulu, 5 kilau)

${ORB_COMMON}

vec3 hueRot(vec3 c, float a) {
  const vec3 k = vec3(0.57735027);
  float ca = cos(a), sa = sin(a);
  return c * ca + cross(k, c) * sa + k * dot(k, c) * (1.0 - ca);
}

void main() {
  float id = float(gl_InstanceID);
  float orb = floor(id / PERORB);
  float k = (PERORB - 1.0) - (id - orb * PERORB);
  float t = uOT;
  float rar = clamp(uRarity, 0.0, 4.0);
  float hA = oh(orb * 5.17 + 2.3);
  float hB = oh(orb * 8.41 + 6.7);
  float hC = oh(orb * 3.19 + 0.9);
  vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
  vC = corner * 2.0 - 1.0;

  float headR = (0.100 + 0.045 * hA) * (0.92 + 0.04 * rar);
  float flare = 1.0 + 0.22 * uPulse;
  float tw = 0.5 + 0.5 * sin(oW(14.0 + floor(hB * 20.0)) * t + hC * TAU);

  vec3 pos;
  float halfSz;
  float alpha;
  float kind = 0.0;
  float u = 0.0;
  float seed = hA;
  float strand = 0.0;
  float crest = 0.5;
  float headFace = 1.0;
  float headPitch = 0.0;
  vec4 hr = vec4(0.0);
  // Kecepatan & arah terbang di bidang layar (dipakai kepala dan awal ekor).
  vec2 vel = orbPos(orb, t).xy - orbPos(orb, t - 0.10).xy;
  float spd = max(length(vel), 0.0001);
  // Jejak berawal dari ekor angsa, bukan dari pusatnya.
  float age0 = clamp(0.24 / max(spd * 10.0, 0.05), 0.2, 1.2);

  if (k < 0.5) {
    pos = orbPos(orb, t);
    float breath = 1.0 + 0.06 * sin(oW(9.0 + floor(hC * 8.0)) * t + hB * TAU);
    // Angsa: hadap & kemiringan mengikuti arah terbang; belok = menyempit lalu berbalik.
    headFace = clamp(vel.x / spd * 2.4, -1.0, 1.0);
    headPitch = clamp(atan(vel.y, abs(vel.x) + 0.0001), -0.75, 0.75);
    // Laju kepak: kelipatan bulat TAU/120 supaya mulus saat waktu melingkar.
    float flapP = oW(110.0 + floor(hB * 30.0)) * t + hC * TAU;
    hr = vec4(flapP, headFace, headPitch, hB);
    halfSz = (0.34 + 0.08 * hA) * (0.92 + 0.04 * rar) * breath * flare;
    alpha = 0.90 + 0.10 * tw;
  } else if (k <= TRAIL) {
    kind = 1.0;
    // 3 untai: 0 dan 1 = untai luar berlawanan sisi, 2 = tulang punggung (inti, lebih terang).
    float j = floor((k - 1.0) / 3.0);
    strand = mod(k - 1.0, 3.0);
    u = (j + 1.0) / 24.0;
    if (u > uDetail + 0.001) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    float tl = 3.0 + 0.4 * rar;
    float age = age0 + u * tl;
    pos = orbPos(orb, t - age);
    vec3 prev = orbPos(orb, t - age - 0.06);
    vec2 dv = pos.xy - prev.xy;
    vec2 dn = dv / max(length(dv), 0.0001);
    vec2 nrm = vec2(-dn.y, dn.x);
    seed = oh(k * 5.1 + orb * 2.9);
    // Pita merekam kepakan: fase sayap SAAT titik ini ditinggalkan, jadi tiap kepakan
    // menjadi gelombang yang merambat ke belakang. Pita membuka seperti turbulensi lalu memudar.
    float flapAt = oW(110.0 + floor(hB * 30.0)) * (t - age) + hC * TAU;
    float wave = sin(flapAt);
    float side = strand < 0.5 ? 1.0 : (strand < 1.5 ? -1.0 : 0.0);
    float spread = 0.020 + 0.115 * pow(u, 0.65) * (1.0 - 0.35 * u);
    float lat = side * spread * (0.55 + 0.45 * wave) + wave * 0.11 * sqrt(u) * (strand > 1.5 ? 1.0 : 0.45);
    lat += 0.035 * sin(age * 2.6 + seed * TAU + strand * 2.0) * u;
    pos.xy += nrm * lat;
    pos.z += wave * 0.10 + side * 0.05;
    // Puncak gelombang lebih terang & besar; fase tiap untai bergeser 120 derajat supaya berkilau berputar.
    crest = 0.5 + 0.5 * sin(flapAt + strand * 2.094);
    float bsz = 0.038 * (1.0 - 0.72 * pow(u, 0.8)) * (0.75 + 0.55 * crest) * (1.0 + 0.5 * uPulse * (1.0 - u));
    halfSz = bsz * 2.6 * (strand > 1.5 ? 1.25 : 1.0);
    float flick = 0.70 + 0.30 * sin(k * 2.1 + orb * 3.0 + oW(18.0 + floor(seed * 10.0)) * t);
    alpha = pow(1.0 - u, 0.65) * 0.80 * flick * (0.55 + 0.65 * crest);
  } else {
    float j = k - TRAIL - 1.0;
    if (j >= 15.0 * uDetail) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    float g1 = oh(j * 2.9 + orb * 11.3 + 1.0);
    float g2 = oh(j * 4.3 + orb * 6.1 + 2.0);
    float g3 = oh(j * 7.1 + orb * 3.7 + 3.0);
    float g4 = oh(j * 1.9 + orb * 5.3 + 4.0);
    float a = g3 * TAU;
    if (j < 5.0) {
      // KABUT BEKU: gumpalan lembut yang mengembang dan melayang menjauh dari lintasan.
      kind = 3.0;
      float m = 38.0 + floor(g1 * 10.0);
      float ph = fract(t * m / 120.0 + g2);
      float age = ph * (120.0 / m);
      pos = orbPos(orb, t - age0 - age);
      pos.xy += vec2(cos(a), sin(a)) * (0.10 + 0.20 * g4) * age + vec2(0.0, 0.08) * age;
      u = ph;
      seed = g4;
      halfSz = (0.12 + 0.14 * g4) * (0.6 + 0.8 * ph);
      alpha = smoothstep(0.0, 0.15, ph) * pow(1.0 - ph, 1.5) * 0.30;
    } else if (j < 10.0) {
      // BULU ES: jatuh sambil berayun.
      kind = 2.0;
      float m = 46.0 + floor(g1 * 16.0);
      float ph = fract(t * m / 120.0 + g2);
      float age = ph * (120.0 / m);
      pos = orbPos(orb, t - age0 - age);
      pos.xy += vec2(cos(a), sin(a)) * (0.05 + 0.10 * g4) * age + vec2(0.0, -0.22) * age * age;
      pos.x += 0.07 * sin(age * 5.0 + g2 * TAU) * min(age, 1.0);
      u = ph;
      seed = g4 * 0.49;
      halfSz = (0.030 + 0.030 * g4) * (1.0 - 0.45 * ph) * 2.6 * 1.8;
      alpha = smoothstep(0.0, 0.08, ph) * pow(1.0 - ph, 1.0) * 1.2;
    } else {
      // KILAU SALJU: titik berkelip kecil.
      kind = 2.0;
      float m = 46.0 + floor(g1 * 16.0);
      float ph = fract(t * m / 120.0 + g2);
      float age = ph * (120.0 / m);
      pos = orbPos(orb, t - age0 * 0.6 - age);
      pos.xy += vec2(cos(a), sin(a)) * (0.05 + 0.14 * g4) * age + vec2(0.0, -0.22) * age * age;
      u = ph;
      seed = 0.5 + g4 * 0.5;
      halfSz = (0.020 + 0.030 * g4) * (1.0 - 0.5 * ph) * 2.6;
      float tws = 0.5 + 0.5 * sin(oW(20.0 + floor(g1 * 20.0)) * t + g3 * TAU);
      alpha = smoothstep(0.0, 0.08, ph) * pow(1.0 - ph, 1.2) * (0.35 + 0.65 * tws * tws) * 1.3;
    }
  }

  float sFront = smoothstep(-0.14, 0.14, pos.z);
  float layerW = uLayer > 0.5 ? sFront : 1.0 - sFront;
  if (layerW < 0.003) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }

  float ps = 1.0 + 0.10 * pos.z;
  float dep = 0.74 + 0.26 * smoothstep(-1.2, 1.2, pos.z);
  halfSz *= ps;
  vec2 qp = pos.xy + vC * halfSz;
  gl_Position = vec4(qp.x / SPAN, (qp.y - 0.40) / SPAN, 0.0, 1.0);

  float rq = length(vec2(pos.x, pos.y * (pos.y > 0.0 ? 0.86 : 1.12)));
  float edge = 1.0 - smoothstep(2.16, 2.52, rq);
  vInfo = vec4(kind, alpha * layerW * dep * edge * (0.60 + 0.40 * clamp(uPower, 0.0, 2.0)), seed, u);

  vec3 body = mix(uC1, uC2, hB * 0.30);
  vec3 acc = mix(uC1, uC2, 0.35 + 0.25 * hC);
  if (uPrism > 0.5) {
    float ha = oW(6.0) * t + orb * 0.9;
    body = hueRot(body, ha);
    acc = hueRot(acc, ha + 0.5);
  }
  vCol = mix(body, vec3(1.0), 0.12);
  vCol2 = acc;
  float dir = hA > 0.5 ? 1.0 : -1.0;
  vRot = hr;
  if (kind > 0.5 && kind < 1.5) vRot = vec4(strand > 1.5 ? 0.5 : strand, strand > 1.5 ? 1.0 : 0.0, crest, 0.0);
}`;

const ORB_FS = `#version 300 es
precision highp float;
in vec2 vC;
in vec3 vCol;
in vec3 vCol2;
in vec4 vInfo;
in vec4 vRot;
uniform float uPulse, uBake, uPh, uRarity;
out vec4 oP;

#define TAU 6.28318530718

float hs(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
// ---- Angsa es: fungsi jarak bertanda 2D (negatif = di dalam) ----
float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
float sdEll(vec2 p, vec2 r) {
  return (length(p / r) - 1.0) * min(r.x, r.y);
}
// Sayap berbentuk daun dengan tepi belakang bergerigi bulu. Pangkal di s, arah sudut a, panjang L, lebar W.
// uv.x = 0..1 sepanjang sayap, uv.y = posisi melintang (dinormalkan lebar), sisi +y = tepi belakang.
float wingSd(vec2 p, vec2 s, float a, float L, float W, out vec2 uv) {
  vec2 q = rot2(a) * (p - s);
  q.y -= 0.30 * q.x * q.x / L;
  float u = q.x / L;
  float uc = clamp(u, 0.0, 1.0);
  float prof = pow(max(sin(3.14159265 * pow(uc, 0.62)), 0.0), 0.85);
  float hw = W * prof + 0.010;
  float sc = abs(fract(uc * 7.0) - 0.5) * 2.0;
  float hwB = hw * 1.25 + W * 0.26 * sc * smoothstep(0.30, 0.65, uc) * (1.0 - 0.6 * uc);
  float hwF = hw * 0.55;
  uv = vec2(u, q.y / max(hw, 0.001));
  float d = max(q.y - hwB, -q.y - hwF);
  return max(d, max(-q.x, q.x - L) * 0.8);
}
vec3 wingCol(vec2 uv, vec3 base, vec3 acc, float seed, float d, float dim) {
  float sid = uv.y * 3.2 + 0.5;
  float shaft = exp(-pow((fract(sid) - 0.5) / 0.09, 2.0));
  float hf = hs(vec2(floor(sid), seed * 7.0));
  float tipG = smoothstep(0.30, 1.0, uv.x);
  vec3 c = mix(vec3(0.015, 0.06, 0.14), base, 0.30 + 0.45 * tipG) * (0.60 + 0.55 * hf);
  c += vec3(1.0) * shaft * 0.35 * (0.40 + 0.60 * tipG);
  float rim = exp(-pow((d + 0.012) / 0.016, 2.0));
  c += mix(vec3(1.0), acc, 0.25) * rim * 0.85;
  return c * dim;
}
// Susun lapis dengan alpha premultiplied.
void over(inout vec3 c, inout float a, vec3 lc, float la) {
  c = lc * la + c * (1.0 - la);
  a = la + a * (1.0 - la);
}

void main() {
  float kind = vInfo.x;
  vec3 white = vec3(1.0);
  vec3 col = vec3(0.0);

  if (kind < 0.5) {
    // ===== KEPALA: angsa es (Cygnus) mengepak, terbang menyusuri orbit =====
    float rr = uRarity;
    float e2 = smoothstep(1.25, 1.75, rr);
    float e3 = smoothstep(2.25, 2.75, rr);
    float e4 = smoothstep(3.25, 3.75, rr);
    float pulse = uPulse;
    float flapP = vRot.x;
    float face = vRot.y;
    float pitch = vRot.z;
    float seedH = vRot.w;
    float aa = max(fwidth(vC.x), 0.003) * 1.4;
    float rl = length(vC);
    float angS = atan(vC.y, vC.x);

    // Koordinat lokal angsa (menghadap +x). Belok = menyempit lalu berbalik (yaw), tetap tegak.
    float sgn = face < 0.0 ? -1.0 : 1.0;
    float sw = max(abs(face), 0.10);
    vec2 L0 = rot2(pitch) * vec2(vC.x * sgn, vC.y);
    vec2 l = vec2(L0.x / sw, L0.y);

    // Kepakan: sayap jauh sedikit tertinggal dari sayap dekat.
    float amp = 0.95 * (0.85 + 0.15 * pulse);
    float a1 = 1.75 + amp * sin(flapP);
    float a2 = 1.75 + amp * sin(flapP - 0.45);
    vec2 uvN, uvF;
    float dWN = wingSd(l, vec2(0.05, 0.09), a1, 0.80, 0.17, uvN);
    float dWF = wingSd(l, vec2(0.00, 0.10), a2, 0.70, 0.15, uvF);

    // Badan, leher melengkung, kepala, paruh, ekor.
    float dBody = smin(sdEll(l - vec2(-0.05, -0.005), vec2(0.38, 0.150)), sdEll(l - vec2(0.17, 0.03), vec2(0.22, 0.115)), 0.08);
    // Leher S: tiga kapsul bertingkat tebal dengan sambungan halus (k besar supaya tanpa siku).
    float dNeck = smin(sdSeg(l, vec2(0.20, 0.05), vec2(0.36, 0.18)) - 0.070, smin(sdSeg(l, vec2(0.36, 0.18), vec2(0.48, 0.27)) - 0.056, sdSeg(l, vec2(0.48, 0.27), vec2(0.60, 0.26)) - 0.046, 0.12), 0.12);
    float dHead = length(l - vec2(0.67, 0.255)) - 0.060;
    float dBeak = sdSeg(l, vec2(0.71, 0.25), vec2(0.82, 0.228)) - 0.017;
    float dTail = sdEll(l - vec2(-0.50, -0.015), vec2(0.19, 0.050));
    float dAngsa = smin(smin(dBody, dNeck, 0.10), smin(dHead, dTail, 0.04), 0.05);
    // MYTHIC+: tiga bulu ekor panjang + jambul kristal.
    if (e3 > 0.002) {
      float off = 0.5 * (1.0 - e3);
      float dPl = min(sdSeg(l, vec2(-0.35, 0.0), vec2(-0.80, 0.07)), min(sdSeg(l, vec2(-0.35, -0.01), vec2(-0.76, -0.10)), sdSeg(l, vec2(-0.35, 0.005), vec2(-0.84, -0.02)))) - 0.018 * e3;
      float dCr = min(sdSeg(l, vec2(0.64, 0.29), vec2(0.55, 0.375)), min(sdSeg(l, vec2(0.62, 0.29), vec2(0.49, 0.345)), sdSeg(l, vec2(0.66, 0.295), vec2(0.62, 0.395)))) - 0.011 * e3;
      dAngsa = min(dAngsa, min(dPl, dCr) + off);
    }

    // Badan kaca bersegi: pita faset acak, atas lebih terang, jantung roh di dada.
    float f1 = floor(l.x * 8.0 + l.y * 5.0);
    float f2 = floor(l.y * 6.0 - l.x * 9.0);
    float hf = mix(hs(vec2(f1, seedH * 9.0)), hs(vec2(f2, seedH * 5.0 + 3.0)), 0.35);
    float lit = clamp(0.5 + l.y * 2.2, 0.0, 1.0);
    vec3 bodyC = mix(vec3(0.012, 0.045, 0.11), vCol, 0.25 + 0.55 * lit) * (0.62 + 0.55 * hf) + white * pow(hf, 6.0) * 0.35;
    vec2 ch = l - vec2(0.10, 0.02);
    bodyC += mix(vCol2, white, 0.35) * exp(-dot(ch, ch) * 55.0) * 0.50 * (1.0 + 0.7 * pulse);
    bodyC += white * exp(-pow((dAngsa + 0.012) / 0.016, 2.0)) * 0.8 * (0.6 + 0.4 * hf);

    vec3 c = vec3(0.0);
    float a = 0.0;
    float cF = 1.0 - smoothstep(-aa, aa, dWF);
    float cB = 1.0 - smoothstep(-aa, aa, dAngsa);
    float cK = 1.0 - smoothstep(-aa, aa, dBeak);
    float cN = 1.0 - smoothstep(-aa, aa, dWN);
    over(c, a, wingCol(uvF, vCol, vCol2, seedH + 0.3, dWF, 0.62), cF * 0.92);
    over(c, a, bodyC, cB * 0.97);
    over(c, a, mix(vCol2, vec3(1.0, 0.86, 0.62), 0.55) * 0.95, cK * 0.95);
    over(c, a, wingCol(uvN, vCol, vCol2, seedH, dWN, 1.0), cN * 0.96);

    vec3 add = vec3(0.0);
    // Mata berkilau.
    vec2 eye = l - vec2(0.69, 0.268);
    add += white * exp(-dot(eye, eye) * 1400.0) * 1.2 * cB;

    // Pendar roh di sekeliling siluet (hanya di luar badan).
    float dAll = min(dAngsa, min(dWN, dWF));
    float cAll = max(cN, max(cF, cB));
    float glow = exp(-max(dAll, 0.0) * 10.0) * 0.38 + exp(-max(dAll, 0.0) * 40.0) * 0.35;
    add += mix(vCol2, vCol, 0.4) * glow * (1.0 - cAll) * (1.0 + 0.6 * pulse);
    add += vCol2 * exp(-rl * rl * 2.2) * 0.12 * (1.0 + pulse);

    // EPIC+: kilau bintang di ujung kedua sayap.
    if (e2 > 0.002) {
      float tw = 0.6 + 0.4 * sin(flapP * 0.7 + seedH * 6.0);
      vec2 tN = l - (vec2(0.05, 0.09) + 0.80 * vec2(cos(a1), sin(a1)));
      vec2 tF = l - (vec2(0.00, 0.10) + 0.70 * vec2(cos(a2), sin(a2)));
      float sN = exp(-abs(tN.x * tN.y) * 350.0) * exp(-dot(tN, tN) * 25.0);
      float sF = exp(-abs(tF.x * tF.y) * 350.0) * exp(-dot(tF, tF) * 25.0);
      add += white * (sN + 0.6 * sF) * 1.3 * tw * e2;
    }
    // LEGENDARY: sayap hantu bercahaya + cincin cahaya berputar mengelilingi angsa.
    if (e4 > 0.002) {
      vec2 uvG;
      for (int i = 0; i < 2; i++) {
        float sd = i == 0 ? 1.0 : -1.0;
        float dG = wingSd(l, vec2(0.05, 0.09), a1 + 0.30 * sd, 0.86, 0.20, uvG);
        float cG = 1.0 - smoothstep(-aa, aa, dG);
        add += mix(white, vCol2, 0.5) * (cG * 0.22 + exp(-pow((dG + 0.01) / 0.016, 2.0)) * 0.35) * e4;
      }
      float dash = 0.15 + 0.60 * pow(max(0.0, cos(angS * 6.0 - flapP * 0.25)), 10.0);
      add += mix(white, vCol2, 0.35) * exp(-pow((rl - 0.82) / 0.012, 2.0)) * dash * e4;
    }

    // Cincin kejut sendiri saat denyut.
    float shR = 0.30 + uPh * 0.62;
    float shA = smoothstep(0.0, 0.25, uPh) * pow(1.0 - uPh, 2.0);
    add += mix(white, vCol2, 0.4) * exp(-pow((rl - shR) / 0.05, 2.0)) * shA * 0.40;

    add *= 1.0 - smoothstep(0.88, 1.0, rl);
    vec3 col2 = c + add;
    float aOut = max(a, max(add.r, max(add.g, add.b)) * 0.85);
    col2 *= vInfo.y;
    oP = vec4(min(col2, vec3(1.0)), clamp(aOut * vInfo.y, 0.0, 1.0));
    return;
  } else if (kind < 1.5) {
    // ===== MANIK HELIKS: manik kristal + kilau empat sudut; dua untai beda warna =====
    float d2 = dot(vC, vC);
    vec2 ad = abs(vC);
    float core = exp(-d2 * 7.0);
    float star = exp(-ad.x * ad.y * 45.0) * exp(-d2 * 3.0) * step(0.35, vInfo.z);
    float mist = exp(-d2 * 2.4) * 0.30;
    vec3 strandCol = mix(vCol, vCol2, vRot.x);
    col = mix(white, strandCol, 0.30 + 0.60 * vInfo.w) * core * (0.95 + 0.6 * vRot.y) + strandCol * mist + white * star * (0.4 + 0.7 * vRot.z);
    col *= 1.0 - smoothstep(0.70, 1.0, sqrt(d2));
  } else {
    // ===== BULU ES JATUH (separuh) + KILAU SALJU (separuh) =====
    float d2 = dot(vC, vC);
    if (kind > 2.5) {
      col = mix(vCol, vCol2, 0.5 + 0.3 * vInfo.z) * exp(-d2 * 3.2) * 0.9 + white * exp(-d2 * 14.0) * 0.12;
    } else if (vInfo.z < 0.5) {
      float fa = vInfo.z * 12.566 + vInfo.w * 4.0;
      vec2 fp = rot2(fa) * vC;
      float lf = length(fp / vec2(0.95, 0.30)) - 1.0;
      float leaf = 1.0 - smoothstep(-0.12, 0.08, lf);
      float quill = exp(-pow(fp.y / 0.07, 2.0)) * step(abs(fp.x), 0.9);
      col = (mix(vCol, white, 0.55) * 0.55 + white * quill * 0.7) * leaf;
    } else {
      vec2 ad = abs(vC);
      vec2 r45 = vec2(vC.x - vC.y, vC.x + vC.y) * 0.7071;
      vec2 a45 = abs(r45);
      float star = exp(-ad.x * ad.y * 50.0) * exp(-d2 * 2.6) * 1.5 + exp(-d2 * 25.0) * 1.2 + exp(-a45.x * a45.y * 60.0) * exp(-d2 * 4.0) * 0.6;
      col = mix(vCol, white, 0.65) * star * (1.0 - smoothstep(0.80, 1.0, sqrt(d2)));
    }
  }

  col *= vInfo.y;
  float mx = max(col.r, max(col.g, col.b));
  oP = vec4(min(col, vec3(1.0)), clamp(mx * 0.9, 0.0, 1.0));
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
  float rn = uRar / 4.0;

  vec2 qv = v * SPAN + vec2(0.0, 0.40);
  float rq = length(qv);
  vec2 dir = qv / max(rq, 0.001);
  float shockPh = 1.0 - pow(max(uGlitch, 0.0001), 0.3333);
  float rad = 1.04 + shockPh * (0.90 + 0.14 * uRar);
  float gAtk = smoothstep(0.0, 0.12, shockPh);
  float on = uGlitch * gAtk * step(0.003, uGlitch);
  // Gelombang kejut membias cahaya seperti lensa kaca yang lewat (kini lebih kuat).
  float sw = exp(-pow((rq - rad) / 0.12, 2.0)) * on;
  // Riak lensa gravitasi permanen di sekitar bingkai; makin tinggi rarity makin terasa.
  float rip = sin(rq * 15.0 - uTime * 2.2) * exp(-pow((rq - 1.28) / 0.55, 2.0)) * smoothstep(0.98, 1.2, rq) * (0.10 + 1.1 * rn * rn);
  vec2 suv = uv - dir * (sw * 0.0105 + rip * 0.0030);

  // Dispersi prisma radial: R, G, B dibiaskan berbeda seperti cahaya lewat kristal.
  float edgeBoost = 0.55 + 0.45 * smoothstep(0.95, 1.8, rq);
  vec2 sh = dir * (0.0016 + 0.0042 * rn + 0.0035 * on) * edgeBoost + (suv - 0.5) * uCA * 0.5;
  vec4 sr = texture(uScene, suv - sh);
  vec4 sg = texture(uScene, suv);
  vec4 sb = texture(uScene, suv + sh);
  vec3 s = vec3(sr.r, sg.g, sb.b);
  float a = max(max(sr.a, sg.a), sb.a);

  vec4 pp = vec4(texture(uParts, suv - sh * 0.6).r, texture(uParts, suv).g, texture(uParts, suv + sh * 0.6).b, texture(uParts, suv).a);
  a = max(a, pp.a);

  vec3 b1 = texture(uB1, uv).rgb * uK1;
  vec3 b2 = texture(uB2, uv).rgb * uK2;
  vec3 st = texture(uStreak, uv).rgb * uK3 * mix(vec3(1.0), uAccent, 0.3);
  vec3 bl = b1 + b2 + st;
  vec3 bt = 1.0 - exp(-bl * 0.95);

  vec3 rgb = s + pp.rgb * 0.95 + bt;

  float corner = smoothstep(0.6, 1.3, length(v * vec2(0.95, 1.0)));
  rgb += uAccent * corner * 0.022;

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
  orb: Prog | null;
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
  const scene = makeProg(ctx, FULL_VS, SCENE_FS, ["uC1", "uC2", "uC3", "uTime", "uPower", "uGrade", "uPrism", "uRarity", "uVariant", "uPulse", "uPx", "uOT", "uOrbCount"]);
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
    orb: makeProg(ctx, ORB_VS, ORB_FS, [
      "uC1", "uC2", "uC3", "uOT", "uPower", "uPrism", "uRarity", "uPulse", "uLayer", "uCount", "uDetail", "uBake", "uPh",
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
    g.uniform1f(u.uOT, f.orbT ?? 0);
    g.uniform1f(u.uOrbCount, Math.min(12, Math.max(0, Math.floor(f.orbs ?? 0))));
  };

  const orbCount = Math.min(12, Math.max(0, Math.floor(f.orbs ?? 0)));
  const drawOrbs = (layer: number, bake: number) => {
    const po = P.orb;
    if (!po || orbCount <= 0) return;
    g.useProgram(po.p);
    const u = po.u;
    g.uniform3f(u.uC1, f.rgb[0][0], f.rgb[0][1], f.rgb[0][2]);
    g.uniform3f(u.uC2, f.rgb[1][0], f.rgb[1][1], f.rgb[1][2]);
    g.uniform3f(u.uC3, f.rgb[2][0], f.rgb[2][1], f.rgb[2][2]);
    g.uniform1f(u.uOT, f.orbT ?? 0);
    g.uniform1f(u.uPower, f.power);
    g.uniform1f(u.uPrism, f.prism ? 1 : 0);
    g.uniform1f(u.uRarity, Math.min(4, Math.max(0, f.rarity)));
    const ph = Math.max(0, Math.min(1, f.phase ?? 1));
    const swell = Math.sin(Math.PI * ph);
    g.uniform1f(u.uPulse, swell * swell);
    g.uniform1f(u.uPh, ph);
    g.uniform1f(u.uLayer, layer);
    g.uniform1f(u.uCount, orbCount);
    g.uniform1f(u.uDetail, Math.max(0.1, Math.min(1, f.detail ?? 1)));
    g.uniform1f(u.uBake, bake);
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, orbCount * ORB_PER);
    g.disable(g.BLEND);
  };

  // Lapis depan: hanya orb yang sedang di depan foto, langsung ke layar (halo dibakar, tanpa bloom).
  if (f.mode === "front") {
    if (!P.orb || orbCount <= 0) return null;
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.viewport(screen[0], screen[1], screen[2], screen[3]);
    g.enable(g.SCISSOR_TEST);
    g.scissor(screen[0], screen[1], screen[2], screen[3]);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    drawOrbs(1, 1);
    g.disable(g.SCISSOR_TEST);
    return out;
  }

  const rig = getRig(g, size);
  if (!rig) {
    drawPass(g, P.scene, null, screen, [], setScene);
    drawOrbs(0, 1);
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
    // Orb belakang digambar langsung setelah komposit, sama persis dengan lapis depan (tanpa lonjakan bloom).
    drawOrbs(0, 1);
    return out;
  }

  drawPass(g, P.scene, null, screen, [], setScene);
  drawOrbs(0, 1);
  return out;
}