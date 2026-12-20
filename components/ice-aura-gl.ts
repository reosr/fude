/**
 * Mesin aura es WebGL2 untuk sisi ES (IceFrame) — "Istana Beku".
 *
 * Pipeline (satu konteks WebGL2 bersama):
 *  1. Scene pass  -> MRT: warna (RGBA16F bila didukung) + mask cahaya HDR.
 *  2. Partikel    -> instanced draw (gl_InstanceID) ke target aditif terpisah.
 *  3. Bright pass -> downsample + threshold ke 1/4 resolusi.
 *  4. Bloom       -> blur horizontal/vertikal 1/4 dan 1/8 resolusi.
 *  5. Composite   -> riak refraksi gelombang beku + aberasi kromatik + tonemap.
 *
 * Bahasa visual (semua rarity memakai kosakata yang sama, makin tinggi makin lengkap):
 *   - Cincin kaca beku: pita tebal, kilau spekular yang menyapu, kerak embun yang tumbuh.
 *   - Duri es polar berfaset (dua lapis) tumbuh dari cincin; memanjang saat denyut beku.
 *   - Kabut beku, retakan es (voronoi), sinar dingin dari atas, cincin rune berputar.
 *   - Kristal berfaset (3 bidang + kilau menyapu), salju badai miring, kilau berlian.
 *
 *   RARE (1-4)       : halo embun + duri es + bintang salju + salju melayang + kabut bawah
 *   EPIC (5-7)       : mandala salju + es menggantung + retakan es + sinar + cincin rune
 *   MYTHIC (8-10)    : tirai aurora + rumpun kristal + karangan pita aurora + berlian orbit
 *   LEGENDARY (11-13): katedral es — mandala ganda, mahkota, sayap kristal, aurora tiga lapis,
 *                      karangan ganda, cincin rune berlapis, badai salju, riak beku
 *
 * Setiap tingkat rarity mencampur fitur lewat bobot halus (w1..w4), jadi transisi rarity
 * tidak "meletup". Denyut beku (uPulse, 1 -> 0) memicu gelombang kejut yang memuai.
 *
 * ORB ROH ES (Hyoga no Tamashii) — sistem orb instanced, bagian dari pipeline yang sama:
 *   - Orbit 3D miring (elips presesi): orb lewat BELAKANG foto (lapis "full", ikut bloom)
 *     lalu DEPAN foto (lapis "front", kanvas kedua di atas foto), mulus di titik silang.
 *   - Kepala orb: bola kaca beku (fresnel, kaustik, spekular) + inti kristal berfaset
 *     (heksagon / kepingan salju / berlian bergantian) + duri es + cincin gyro miring.
 *   - Ekor komet debu es (16 sampel) + butiran embun yang rontok jatuh pelan.
 *   - Orb menyalakan cincin & duri es saat lewat, dan dihubungkan jaring beku (konstelasi)
 *     dengan percikan yang berlari di sepanjang benang.
 *   - Denyut beku: orb membesar, menyala, melepas cincin kejut sendiri.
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
  /** Jumlah orb roh es (0..12). */
  orbs?: number;
  /** Waktu orb absolut 0..120 detik (harus sama di kedua lapis). */
  orbT?: number;
  /** "full" = aura penuh + orb belakang; "front" = hanya orb depan, langsung ke layar. */
  mode?: "full" | "front";
  /** 0..1: kerapatan ekor & butiran (dock memakai ~0.5). */
  detail?: number;
  /** Fase denyut 0..1 (siklus 4,4 dtk) untuk napas orb yang lembut. */
  phase?: number;
};

const SPAN = 2.6;


// Orbit orb roh es. Dipakai bersama oleh scene (cahaya + jaring) dan vertex orb.
// Semua laju sudut kelipatan bulat TAU/120 supaya mulus saat uOT melingkar tiap 120 detik.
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
  float R = 1.22 + 0.55 * fract(i * 0.618034 + 0.2 * h1) + 0.045 * sin(oW(3.0 + floor(h4 * 5.0)) * tt + h2 * TAU);
  float dir = h3 > 0.5 ? 1.0 : -1.0;
  float th = h2 * TAU + dir * oW(4.0 + floor(h4 * 6.0)) * tt;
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

float PX; // ukuran satu piksel dalam satuan scene, untuk anti-alias tanpa fwidth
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
// Noise melingkar tanpa jahitan di sudut +-PI.
float ringNoise(float ang, float k, vec2 off) {
  return noise(vec2(cos(ang), sin(ang)) * k + off);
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

// Jarak ke tepi sel voronoi (F2 - F1): garis retakan es.
float voroEdge(vec2 p) {
  vec2 n = floor(p), f = fract(p);
  float d1 = 8.0, d2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = vec2(hash21(n + g), hash21(n + g + 17.31));
      vec2 d = g + o - f;
      float dd = dot(d, d);
      if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) { d2 = dd; }
    }
  }
  return sqrt(d2) - sqrt(d1);
}

// Kepingan salju bertualang: lengan utama, tiga pasang cabang, cincin, dan inti.
float snowflake(vec2 p, float size, float rot, float arms) {
  float cr = cos(rot), sr = sin(rot);
  vec2 lp = vec2(cr * p.x + sr * p.y, -sr * p.x + cr * p.y);
  float r = length(lp);
  if (r > size * 1.12) return 0.0;
  float ang = atan(lp.y, lp.x);
  float sector = TAU / arms;
  float fa = mod(ang, sector);
  fa = abs(fa - sector * 0.5);
  vec2 fp = vec2(cos(fa), sin(fa)) * (r / size);
  float aa = 0.044 + PX / size * 0.9;
  float spine = 1.0 - smoothstep(0.0, aa, abs(fp.y));
  spine *= smoothstep(0.04, 0.14, fp.x) * (1.0 - smoothstep(0.94, 1.02, fp.x));
  float br = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float rb = 0.33 + fi * 0.21;
    float L = 0.27 - fi * 0.05;
    vec2 a = vec2(rb, 0.0);
    vec2 b = vec2(rb + L * 0.5, L * 0.866);
    float d = segDist(fp, a, b);
    br += (1.0 - fi * 0.15) * (1.0 - smoothstep(0.0, aa * 0.85, d));
    vec2 m = mix(a, b, 0.62);
    vec2 e2 = m + vec2(L * 0.25, L * 0.30);
    br += 0.5 * (1.0 - smoothstep(0.0, aa * 0.7, segDist(fp, m, e2)));
  }
  float center = 1.0 - smoothstep(0.06, 0.13, r / size);
  float ring = exp(-pow((r / size - 0.20) / 0.035, 2.0));
  float tipGlow = exp(-pow((fp.x - 0.98) / 0.05, 2.0)) * exp(-fp.y * fp.y * 90.0) * 0.8;
  return clamp(spine + br * 0.8 + ring * 0.45 + center * 0.7 + tipGlow, 0.0, 1.5);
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
  // Tiga bidang: kiri terang, tengah sedang, kanan gelap.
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

// Duri es polar berfaset di sekeliling cincin. x = isi, y = tepi + punggung.
vec2 frostSpikes(float r, float ang, float N, float baseLen, float varLen, float seed, float grow, float barbAmt) {
  float rr = r - 1.0;
  float maxLen = (baseLen + varLen) * grow * 1.1;
  if (rr < -0.01 || rr > maxLen + 0.02) return vec2(0.0);
  float a = (ang / TAU + 0.5) * N;
  float cell = mod(floor(a), N);
  float f = fract(a) - 0.5;
  float h = hash21(vec2(cell, seed));
  float h2 = hash21(vec2(cell + 11.3, seed + 4.7));
  f -= (h2 - 0.5) * 0.30;
  float len = (baseLen + varLen * h * h) * grow * (1.0 + 0.07 * sin(T * 0.9 + cell * 2.3));
  float u = clamp(rr / len, 0.0, 1.0);
  float halfW = 0.30 * pow(1.0 - u, 0.9);
  float cellW = TAU * r / N;
  float aaF = PX / cellW * 1.2 + 0.004;
  float af = abs(f);
  float base = smoothstep(-0.01, 0.01, rr);
  float inside = (1.0 - smoothstep(halfW - aaF, halfW + aaF, af)) * base * (1.0 - step(1.0, rr / len));
  float facet = mix(1.0, 0.18, smoothstep(-0.03, 0.03, f));
  float ridge = exp(-f * f * 160.0) * inside;
  float edge = exp(-pow((af - halfW) / (0.02 + aaF), 2.0)) * base * (1.0 - u);
  float fill = inside * facet * (0.30 + 0.70 * (1.0 - u * u));
  // Cabang samping seperti dendrit es: pola tulang ikan di sepanjang duri.
  float barb = exp(-pow((fract(u * 4.5 - af * 1.7) - 0.5) / 0.10, 2.0)) * step(af, 0.44 * (1.0 - u)) * step(0.10, u) * step(u, 0.94) * (1.0 - u) * base;
  return vec2(fill, edge * 0.8 + ridge * 0.45 + barb * barbAmt * 0.65);
}

// Es menggantung di busur bawah cincin. x = isi, y = tepi, z = kilau.
vec3 icicles(vec2 q, float t, float count, float seeding) {
  float r = length(q);
  float ang = atan(q.y, q.x);
  float rr = r - 1.0;
  if (rr < -0.02) return vec3(0.0);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    if (fi > count) continue;
    float h = hash21(vec2(fi * 1.9 + seeding, 4.3));
    float mid = (count - 1.0) * 0.5;
    float ac = -PI * 0.5 + (fi - mid) * 0.32 + 0.05 * sin(t * 0.45 + fi * 1.4);
    float lat = wrapA(ang - ac) * r;
    float len = (0.22 + 0.20 * h) * (1.0 - 0.30 * abs(fi - mid) / max(count * 0.5, 1.0));
    float w = 0.044 + 0.020 * h;
    acc += crystal(vec2(rr, lat), len, w, t * 0.18 + fi * 0.37) * (0.62 + 0.38 * h);
  }
  return acc;
}

// Tirai aurora lembut: pita vertikal dengan garis cahaya halus dan tepi bawah yang menyala.
float auroraCurtain(vec2 q, float t, float seed) {
  float x = q.x + seed;
  float y0 = 0.46 + 0.16 * sin(x * 2.1 + t * 0.26 + seed * 2.0) + 0.07 * sin(x * 4.7 - t * 0.38);
  float up = q.y - y0;
  float vert = up > 0.0 ? exp(-up * 1.10) : exp(up * up * -110.0);
  float hem = exp(-up * up * 650.0);
  float xwin = exp(-x * x * 0.50);
  float streak = 0.55 + 0.45 * sin(x * 15.0 + sin(x * 3.1 + t * 0.45 + seed) * 3.0 + t * 0.7);
  float fine = 0.72 + 0.28 * sin(x * 39.0 + sin(x * 7.0 + t * 0.6) * 2.0 + seed);
  float rays = pow(max(streak, 0.0), 2.1) * fine;
  float shimmer = 0.72 + 0.28 * sin(x * 2.6 - t * 0.55 + seed * 3.0);
  return (vert * rays + hem * 0.75) * xwin * shimmer;
}

// Pita aurora yang melingkari avatar seperti karangan cahaya.
float ribbon(float r, float ang, float t, float R0, float amp, float k, float spd, float w, float seed) {
  float R = R0 + amp * sin(ang * k + t * spd + seed) + 0.5 * amp * sin(ang * (k + 2.0) - t * spd * 0.7 + seed * 2.0);
  float d = r - R;
  float band = exp(-d * d / (w * w));
  float streak = 0.5 + 0.5 * sin(ang * 21.0 + t * 0.8 + sin(ang * 5.0 + seed) * 2.0);
  return band * (0.45 + 0.55 * streak);
}

// Kepingan salju besar yang melayang turun (maks 12).
float snowflakeField(vec2 q, float t, float count, float speedScale, float sizeScale) {
  float s = 0.0;
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    if (fi > count) continue;
    float h1 = hash21(vec2(fi * 1.7, 2.3));
    float h2 = hash21(vec2(fi * 3.1, 7.9));
    float h3 = hash21(vec2(fi * 5.3, 1.1));
    float speed = (0.05 + 0.05 * h3) * speedScale;
    float x = (h1 * 2.0 - 1.0) * 1.9 + 0.14 * sin(t * (0.25 + 0.25 * h2) + fi * 1.7);
    float y = 1.36 - mod(t * speed + h2 * 3.4, 3.8);
    vec2 p = q - vec2(x, y);
    float size = (0.058 + 0.065 * h3) * sizeScale;
    float d2 = dot(p, p);
    if (d2 > size * size * 1.3) continue;
    float rot = t * (0.10 + 0.20 * h1) * (h2 > 0.5 ? 1.0 : -1.0) + fi * 1.3;
    float shape = snowflake(p, size, rot, 6.0) + exp(-d2 / (size * size) * 3.0) * 0.20;
    float tw = 0.70 + 0.30 * sin(t * (0.8 + h1) + fi * 2.0);
    s += shape * tw;
  }
  return s;
}

// Berlian es yang mengorbit.
float orbitDiamonds(vec2 q, float t, float count, float R) {
  float e = 0.0;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float on = smoothstep(fi - 0.4, fi + 0.4, count);
    if (on < 0.002) continue;
    float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    float a = fi * TAU / 8.0 + t * 0.30 * dir + fi * 0.37;
    float rr = R * (0.92 + 0.10 * mod(fi, 3.0)) * (1.0 + 0.04 * sin(t * 0.7 + fi));
    vec2 p = vec2(cos(a), sin(a)) * rr;
    vec2 d = q - p;
    float c = cos(a), s = sin(a);
    vec2 lp = vec2(c * d.x + s * d.y, -s * d.x + c * d.y);
    float diamond = exp(-(abs(lp.x) / 0.030 + abs(lp.y) / 0.058) * 1.5);
    float core = exp(-dot(d, d) * 150.0);
    float glow = exp(-dot(d, d) * 24.0) * 0.35;
    e += on * (diamond * 0.9 + core * 0.9 + glow);
  }
  return e;
}

// Kilau berlian empat sudut yang berkedip bergantian.
float glints(vec2 q, float t, float count) {
  float s = 0.0;
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    if (fi >= count) break;
    float h1 = hash11(fi * 3.7 + 1.0);
    float h2 = hash11(fi * 5.9 + 2.0);
    float a = h1 * TAU + 0.05 * sin(t * 0.3 + fi);
    float rad = 1.10 + 0.60 * h2;
    vec2 p = vec2(cos(a), sin(a)) * rad;
    vec2 d = q - p;
    float tw = pow(max(0.0, sin(t * (0.7 + 0.5 * h2) + fi * 2.1)), 10.0);
    vec2 ad = abs(d);
    float star = exp(-ad.x * ad.y * 2800.0) * exp(-dot(d, d) * 40.0) * 2.4 + exp(-dot(d, d) * 600.0) * 1.4;
    s += star * tw;
  }
  return s;
}

// Salju badai: goresan miring tipis yang jatuh tertiup angin.
float snowStreaks(vec2 q, float t, float density) {
  vec2 w = rot2(0.42) * q;
  vec2 g = vec2(w.x * 7.0, w.y * 2.2 + t * 1.25);
  vec2 cell = floor(g);
  float h = hash21(cell);
  if (h > density) return 0.0;
  vec2 f = fract(g);
  float x = f.x - 0.5 + (hash21(cell + 3.1) - 0.5) * 0.5;
  float lat = exp(-x * x * 700.0);
  float c = 0.35 + 0.30 * hash21(cell + 7.7);
  float along = smoothstep(c - 0.32, c, f.y) * (1.0 - smoothstep(c, c + 0.32, f.y));
  return lat * along * (0.45 + 0.55 * hash21(cell + 1.9)) * 2.2;
}

// Cincin rune: busur putus-putus yang berputar.
float runeRing(float r, float ang, float R, float n, float rotT, float width, float duty) {
  float a = fract((ang / TAU) * n + rotT);
  float dash = smoothstep(0.0, 0.07, a) * (1.0 - smoothstep(duty, duty + 0.07, a));
  return exp(-pow((r - R) / width, 2.0)) * dash;
}
float runeMarks(float r, float ang, float R, float n, float rotT) {
  float c = cos(ang * n - rotT * TAU * n);
  return exp(-pow((r - R) / 0.016, 2.0)) * pow(max(0.0, c), 60.0);
}

// Bintang segi enam (dua segitiga) sebagai segel es yang berputar.
float hexagram(vec2 p, float R, float rot, float wd) {
  float d = 1000.0;
  for (int i = 0; i < 6; i++) {
    float tri = floor(float(i) / 3.0);
    float k = mod(float(i), 3.0);
    float a1 = rot + tri * PI / 3.0 + k * TAU / 3.0;
    float a2 = a1 + TAU / 3.0;
    d = min(d, segDist(p, R * vec2(cos(a1), sin(a1)), R * vec2(cos(a2), sin(a2))));
  }
  return exp(-pow(d / wd, 2.0));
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
  float tier = clamp(uVariant, 1.0, 13.0);
  float grade = clamp(uGrade, 0.0, 1.0);
  float pulse = clamp(uPulse, 0.0, 1.0);
  float shockPh = 1.0 - pow(max(pulse, 0.0001), 0.3333);
  // Serangan halus: denyut naik pelan selama ~0,5 dtk, bukan loncat ke puncak.
  pulse *= smoothstep(0.0, 0.12, shockPh);

  // Bobot fitur per tingkat rarity (halus saat rarity bergeser).
  float w1 = smoothstep(0.5, 1.0, rar);
  float w2 = smoothstep(1.25, 1.75, rar);
  float w3 = smoothstep(2.25, 2.75, rar);
  float w4 = smoothstep(3.25, 3.75, rar);
  float epicOnly = w2 * (1.0 - w3);
  float mythOnly = w3 * (1.0 - w4);
  float rareOnly = w1 * (1.0 - w2);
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
  vec3 frost = mix(iceWhite, p2, 0.30);
  vec3 aur1 = mix(p2, vec3(0.42, 1.0, 0.78), 0.55);
  vec3 aur2 = mix(p1, vec3(0.62, 0.48, 1.0), 0.50);
  float outside = smoothstep(0.99, 1.04, r);

  // ---------- Latar dingin: gradasi biru gelap + kabut pelan + cahaya cincin yang merembes ----------
  float veil = (1.0 - smoothstep(1.35, 2.55, r)) * smoothstep(0.94, 1.0, r);
  vec2 pp = vec2(q.x, q.y * 0.85 + 0.05);
  float cloud = fbm(pp * 1.25 + vec2(t * 0.02, -t * 0.03));
  float wisps = smoothstep(0.40, 0.85, cloud);
  float seep = exp(-(r - 1.0) * 2.6);
  vec3 veilCol = vec3(0.008, 0.022, 0.046)
               + p1 * (0.030 + 0.080 * wisps + 0.11 * seep)
               + p2 * (0.020 + 0.055 * (1.0 - wisps) + 0.05 * seep);
  float veilA = veil * (0.80 + 0.06 * smoothstep(0.4, 1.6, uPower));

  vec3 emit = vec3(0.0);
  vec3 auroraE = vec3(0.0); // aurora tidak ikut gradasi radial supaya hijau-ungu aslinya terjaga

  // ---------- Orb roh: cahaya pada cincin/duri saat orb lewat + jaring beku antar-orb ----------
  float orbLight = 0.0;
  if (uOrbCount > 0.5) {
    vec3 op[12];
    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      op[i] = fi < uOrbCount ? orbPos(fi, uOT) : vec3(0.0, 0.0, -99.0);
    }
    float web = 0.0;
    int n = int(uOrbCount + 0.5);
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
        float hs = clamp(dot(q - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
        float dl = length(q - (a + ab * hs));
        float fade = 1.0 - smoothstep(1.3, 2.8, L);
        float line = exp(-pow(dl / max(0.006, PX * 1.3), 2.0)) * fade;
        float bead = exp(-pow((hs - fract(uOT * 0.2 + fi * 0.37)) / 0.06, 2.0));
        float tw = 0.7 + 0.3 * sin(oW(10.0) * uOT + fi * 2.0 + hs * 20.0);
        web += line * (0.22 + 1.5 * bead) * tw;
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
  // Dua kilau spekular yang menyapu cincin seperti cahaya di permukaan kaca.
  float sweep1 = pow(max(0.0, cos(ang - t * 0.55)), 30.0);
  float sweep2 = pow(max(0.0, cos(ang + PI * 0.8 - t * 0.31)), 18.0) * 0.6;
  float spec = (sweep1 + sweep2) * exp(-pow((r - 1.020) / 0.020, 2.0));
  vec3 rimCol = mix(p1, p2, 0.35 + 0.30 * sin(ang * 3.0 + t * 0.45));
  emit += rimCol * (rimCore * 0.85 + rimGlow * 0.17 * rimFlow) * (1.0 + 0.7 * pulse);
  emit += iceWhite * (rimHot * 1.0 + spec * 1.5);
  emit += iceWhite * orbLight * (rimHot * 1.5 + rimCore * 0.6 + rimGlow * 0.35);
  // Cincin dipotong 24 faset kaca: tepi faset menyala, tiap faset berkilau bergantian.
  {
    float fa24 = (ang / TAU + 0.5) * 24.0;
    float fcell = mod(floor(fa24), 24.0);
    float ff = fract(fa24);
    float fh = hash21(vec2(fcell, 5.5));
    float shim = pow(0.5 + 0.5 * sin(t * 1.3 + fh * TAU + ang * 2.0), 8.0);
    float edgeF = exp(-pow(min(ff, 1.0 - ff) / 0.05, 2.0));
    float band = exp(-pow((r - 1.022) / 0.026, 2.0));
    emit += iceWhite * band * (edgeF * 0.40 + shim * 0.75 * fh) * smoothstep(0.5, 1.0, rar);
  }

  // ================= RARE+ : halo embun, duri es, salju, kabut =================
  if (w1 > 0.002) {
    float halo = exp(-pow((r - 1.085) / 0.055, 2.0));
    emit += mix(iceWhite, p2, 0.40) * halo * 0.30 * w1;

    // Duri es berfaset, dua lapis: belakang panjang/redup, depan pendek/terang.
    float grow = 1.0 + 0.32 * pulse + 0.10 * grade;
    float sl = 0.050 + 0.028 * rar;
    float sp = t * 0.006;
    vec2 sA = frostSpikes(r, ang + sp, 30.0, sl * 1.15, sl, 3.1, grow, smoothstep(0.5, 2.5, rar));
    vec2 sB = frostSpikes(r, ang - sp * 1.7, 54.0, sl * 0.45, sl * 0.50, 9.7, grow, 0.0);
    emit += mix(iceBlue, iceWhite, 0.40) * (sA.x * 0.50 + sA.y * 0.80) * w1 * (1.0 + 1.8 * orbLight);
    emit += iceWhite * (sB.x * 0.34 + sB.y * 0.62) * w1 * (1.0 + 1.8 * orbLight);

    // Bintang salju tipis berputar (khusus rare; epic ke atas diganti mandala).
    if (rareOnly > 0.002) {
      float star = snowflake(q, 1.24, -t * 0.06 + sub * 0.45, 6.0) * 0.60;
      if (sub >= 1.0) star += snowflake(q, 1.46, t * 0.04 + sub * 0.3, 6.0) * 0.34;
      if (sub >= 2.5) star += snowflake(q, 1.68, -t * 0.03, 6.0) * 0.22;
      emit += iceWhite * star * 0.72 * rareOnly * outside;
    }

    // Kepingan salju melayang turun; jumlahnya naik per rarity.
    float fcount = 2.0 + sub * 0.8;
    fcount = mix(fcount, 3.0 + sub * 1.2, w2);
    fcount = mix(fcount, 4.0 + sub * 1.2, w3);
    fcount = mix(fcount, 8.0 + sub * 1.5, w4);
    float fspeed = 0.8 + 0.1 * rar;
    emit += iceWhite * snowflakeField(q, t, fcount, fspeed, 1.0 + 0.05 * sub) * 0.90 * smoothstep(1.0, 1.06, r) * w1;

    // Kolam kabut beku yang bergulung di bawah (mulai tier 2 rare, selalu di epic+).
    float mistW = max(step(1.0, sub), w2) * w1;
    float mist = exp(-pow((q.y + 0.98) / 0.40, 2.0)) * (0.55 + 0.45 * fbm(vec2(q.x * 1.5 + t * 0.06, q.y * 2.2 - t * 0.03))) * exp(-q.x * q.x * 0.42) * outside;
    emit += mix(p2, iceWhite, 0.5) * mist * (0.20 + 0.10 * w3 + 0.10 * w4) * mistW;
  }

  // ================= EPIC+ : sinar dingin, retakan es, cincin rune, salju badai =================
  if (w2 > 0.002) {
    // Sinar dingin dari atas yang menembus kabut.
    float n1 = ringNoise(ang, 2.6, vec2(t * 0.06, 1.7));
    float n2 = ringNoise(ang, 5.5, vec2(-t * 0.05, 9.1));
    float rays = pow(smoothstep(0.40, 0.88, n1 * 0.6 + n2 * 0.4), 1.6);
    float reach = exp(-(r - 1.0) * (1.9 - 0.5 * w4)) * smoothstep(1.02, 1.12, r);
    float upw = 0.55 + 0.45 * smoothstep(-0.7, 0.9, sin(ang));
    emit += mix(p2, iceWhite, 0.55) * rays * reach * upw * (0.30 * w2 + 0.22 * w4);

    // Tiga berkas cahaya tajam yang menyapu pelan seperti mercusuar es.
    float shafts = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float a0 = t * (0.05 + 0.02 * fi) * (mod(fi, 2.0) < 0.5 ? 1.0 : -1.0) + fi * 2.1;
      float da = wrapA(ang - a0);
      float wid = 0.045 + 0.03 * fi;
      shafts += exp(-da * da / (wid * wid)) * (0.65 + 0.35 * sin(t * 0.7 + fi * 2.0));
    }
    float shaftFade = exp(-(r - 1.0) * 1.25) * smoothstep(1.03, 1.15, r);
    float shaftTex = 0.65 + 0.35 * ringNoise(ang, 6.0, vec2(r * 5.0 - t * 0.6, 0.0));
    emit += mix(p2, iceWhite, 0.65) * shafts * shaftFade * shaftTex * (0.20 * w2 + 0.14 * w4);

    // Retakan es: lembaran kaca pecah yang tersisa di sekeliling cincin.
    if (r > 1.0 && r < 2.4) {
      vec2 cp = q * 3.4 + vec2(sin(t * 0.07), cos(t * 0.05)) * 0.3;
      float e = voroEdge(cp);
      float lines = 1.0 - smoothstep(0.0, 0.05 + PX * 3.4, e);
      float fadeR = exp(-(r - 1.0) * 2.2) * smoothstep(1.03, 1.12, r) * (1.0 - smoothstep(1.7, 2.3, r));
      float twk = 0.45 + 0.55 * noise(cp * 0.7 + t * 0.25);
      emit += mix(p2, iceWhite, 0.5) * lines * fadeR * twk * (0.34 * w2 + 0.10 * w3 + 0.08 * w4);
    }

    // Cincin rune beku: busur dan berlian kecil yang berputar berlawanan.
    float rn = runeRing(r, ang, 1.190, 36.0, t * 0.015, max(0.0045, PX * 0.8), 0.55) * 0.55
             + exp(-pow((r - 1.215) / max(0.003, PX * 0.6), 2.0)) * 0.26
             + runeMarks(r, ang, 1.215, 12.0, t * 0.012) * 0.9;
    emit += mix(iceWhite, p2, 0.35) * rn * w2 * outside;
    if (w3 > 0.002) {
      float rn2 = runeRing(r, ang, 1.62, 24.0, -t * 0.011, max(0.004, PX * 0.8), 0.45) * 0.38
                + runeMarks(r, ang, 1.62, 8.0, -t * 0.009) * 0.7;
      emit += mix(iceWhite, p2, 0.45) * rn2 * w3 * outside;
    }
    if (w4 > 0.002) {
      float rn3 = runeRing(r, ang, 1.90, 60.0, t * 0.008, max(0.0035, PX * 0.7), 0.35) * 0.30
                + exp(-pow((r - 1.90) / max(0.003, PX * 0.6), 2.0)) * 0.16;
      emit += iceWhite * rn3 * w4 * outside;
    }

    // Salju badai miring (makin deras per rarity).
    float sdens = 0.07 * w2 + 0.04 * w3 + 0.05 * w4;
    float stz = snowStreaks(q, t, sdens) * smoothstep(1.05, 1.22, r) * (1.0 - smoothstep(1.8, 2.4, r));
    float gust = 0.65 + 0.35 * sin(t * 0.35 + 1.0);
    float stz2 = snowStreaks(q * 1.8 + vec2(3.7, 1.3), t * 1.5, sdens * 1.3) * smoothstep(1.05, 1.22, r) * (1.0 - smoothstep(1.9, 2.5, r));
    emit += iceWhite * (stz * 0.55 + stz2 * 0.30) * gust;

    // Kilau berlian: 3 (epic) sampai 7 (legendary).
    emit += iceWhite * glints(q, t, 3.0 + 2.0 * w3 + 5.0 * w4) * (0.55 + 0.20 * w4) * outside;
  }

  // ================= EPIC: mandala salju + es menggantung =================
  if (epicOnly > 0.002) {
    float arms = sub > 1.5 ? 8.0 : 6.0;
    float m1 = snowflake(q, 1.56, -t * 0.05 + sub * 0.3, arms) * 0.95;
    if (sub >= 1.0) m1 += snowflake(q, 1.96, t * 0.035 + sub * 0.4, arms) * 0.42;
    float sheen = 0.88 + 0.12 * sin(t * 0.9 - r * 3.0);
    emit += mix(iceWhite, p2, 0.28) * m1 * 0.70 * sheen * epicOnly * outside;
    vec3 ic = icicles(q, t, 5.0 + sub, sub * 2.7);
    emit += crystalCol(ic, iceBlue, iceWhite) * 0.80 * epicOnly;
  }

  // ================= MYTHIC+ : aurora, karangan pita, berlian orbit =================
  if (w3 > 0.002) {
    float up = q.y - 0.40;
    float au;
    float auK;
    if (w4 > 0.5) {
      au = auroraCurtain(q, t, 0.0) + auroraCurtain(q, t * 0.85, 2.7) * 0.8 + auroraCurtain(q, t * 0.70, 5.1) * (0.35 + 0.30 * sub) + auroraCurtain(q, t * 0.58, 7.9) * (0.30 + 0.15 * sub);
      auK = 1.05;
    } else {
      au = auroraCurtain(q, t, 0.0);
      if (sub >= 0.5) au += auroraCurtain(q, t * 0.85, 2.7) * 0.7;
      if (sub >= 1.5) au += auroraCurtain(q, t * 0.70, 5.1) * 0.6;
      auK = 1.15;
    }
    vec3 auCol = mix(aur1, aur2, smoothstep(0.0, 0.85, up));
    auCol = pow(auCol, vec3(2.0)) * 1.8;
    auroraE += auCol * au * auK * w3 * outside;

    // Karangan: pita aurora yang membelit avatar dan bergelombang pelan.
    vec3 wrCol = mix(aur1, aur2, 0.5 + 0.5 * sin(ang * 2.0 + t * 0.20));
    float wr = ribbon(r, ang, t, 1.40, 0.07, 3.0, 0.50, 0.060, 0.0) * 0.55;
    wr += ribbon(r, ang, t, 1.66, 0.09, 4.0, -0.40, 0.050, 2.3) * (0.30 + 0.25 * w4 + 0.10 * sub * (1.0 - w4));
    auroraE += mix(wrCol, iceWhite, 0.25) * wr * w3 * outside;

    // Berlian es mengorbit.
    float dcount = mix(3.0 + sub, 5.0 + sub * 2.0, w4);
    emit += iceWhite * orbitDiamonds(q, t, dcount, mix(1.45, 1.48, w4)) * mix(0.75, 0.80, w4) * smoothstep(1.0, 1.05, r) * w3;

    // Segel hexagram es: mythic satu, legendary dua berlawanan arah.
    float hw = max(0.006, PX * 1.1);
    float seal = hexagram(q, 1.56, -t * 0.025, hw) * 0.34 * (1.0 - w4);
    seal += (hexagram(q, 1.84, t * 0.020, hw) * 0.40 + hexagram(q, 1.50, -t * 0.030, hw) * 0.30) * w4;
    emit += mix(iceWhite, p2, 0.30) * seal * w3 * smoothstep(1.0, 1.06, r);
  }

  // ================= MYTHIC: rumpun kristal es berfaset =================
  if (mythOnly > 0.002) {
    float nC = 4.0 + sub;
    float rr = r - 1.0;
    if (rr >= -0.02) {
      float rt = t * 0.035 + sub * 0.22;
      for (int i = 0; i < 6; i++) {
        float fi = float(i);
        if (fi >= nC) continue;
        float h = hash21(vec2(fi * 1.9 + sub * 5.3, 3.1));
        float a = (fi + (sub > 0.5 ? 1.0 : 0.0)) * TAU / nC + rt + 0.5;
        float len = 0.40 + 0.26 * h;
        float w = 0.080 + 0.035 * hash21(vec2(fi * 2.7, 8.4));
        vec3 cs = crystal(vec2(rr, wrapA(ang - a) * r), len, w, t * 0.16 + fi * 0.41);
        emit += crystalCol(cs, mix(iceWhite, iceBlue, 0.45), iceWhite) * (0.72 + 0.08 * sub) * mythOnly;
      }
    }
  }

  // ================= LEGENDARY: katedral es =================
  if (w4 > 0.002) {
    // Mandala ganda (12 lengan + 6 lengan), lapis luar mulai tier 12.
    float m1 = snowflake(q, 1.62, -t * 0.04, 12.0) * 0.88;
    float m2 = snowflake(q, 2.06, t * 0.03, 6.0) * (0.48 + 0.14 * sub);
    if (sub >= 0.5) m2 += snowflake(q, 2.30, -t * 0.025, 12.0) * 0.34;
    float sheen = 0.88 + 0.12 * sin(t * 0.9 - r * 3.0);
    emit += mix(iceWhite, p2, 0.25) * (m1 * 0.75 + m2) * 0.52 * sheen * w4 * outside;
    float rr = r - 1.0;
    if (rr >= -0.02) {
      // Mahkota kristal di puncak (5 bilah).
      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float a = PI * 0.5 + (fi - 2.0) * 0.40 + 0.04 * sin(t * 0.45 + fi);
        float len = (fi == 2.0 ? 0.52 : 0.40 - 0.06 * abs(fi - 2.0)) * (1.0 + 0.10 * sub);
        vec3 cs = crystal(vec2(rr, wrapA(ang - a) * r), len, 0.075, t * 0.2 + fi * 0.3);
        emit += crystalCol(cs, mix(iceWhite, p3, 0.22), iceWhite) * 0.85 * w4;
      }
      // Sayap kristal di sisi kiri-kanan (mulai tier 12).
      if (sub >= 0.5) {
        for (int i = 0; i < 8; i++) {
          float fi = float(i);
          float side = fi < 4.0 ? 1.0 : -1.0;
          float k = mod(fi, 4.0);
          float spread = 0.28 + k * 0.26 + 0.03 * sin(t * 0.6 + k + side);
          float a = side > 0.0 ? spread : (PI - spread);
          float len = (0.62 - k * 0.10) * (0.85 + 0.15 * sub);
          float w = 0.060 + 0.010 * k;
          vec3 cs = crystal(vec2(rr, wrapA(ang - a) * r), len, w, t * 0.15 + fi * 0.27);
          emit += crystalCol(cs, mix(iceWhite, iceBlue, 0.45), iceWhite) * 0.80 * w4;
        }
      }
      // Es menggantung di busur bawah.
      vec3 ic = icicles(q, t, 7.0, 1.0 + sub * 2.3);
      emit += crystalCol(ic, iceBlue, iceWhite) * 0.85 * w4;
    }
    // Riak beku memuai.
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float ph = fract(t * (0.15 + 0.04 * fi) + 0.15 + fi * 0.5);
      float rad = 1.05 + pow(ph, 0.85) * 1.10;
      float wv = 0.035 + 0.050 * ph;
      emit += mix(iceWhite, p2, 0.30) * exp(-pow((r - rad) / wv, 2.0)) * 0.34 * pow(1.0 - ph, 1.6) * smoothstep(0.0, 0.06, ph) * w4;
    }
  }

  // ---------- Gelombang kejut beku: lahir bersama denyut, memuai dan memudar ----------
  if (w1 > 0.002 && pulse > 0.003) {
    float rad = 1.04 + shockPh * (0.90 + 0.14 * rar);
    float wv = 0.022 + 0.075 * shockPh;
    float ringS = exp(-pow((r - rad) / wv, 2.0));
    float frag = 0.62 + 0.38 * ringNoise(ang, 6.0, vec2(0.0, 3.3));
    emit += mix(iceWhite, p2, 0.35) * ringS * frag * pow(pulse, 0.9) * (0.85 + 0.18 * rar) * smoothstep(1.0, 1.04, r) * w1;
    // Retakan kaca menjalar di dalam gelombang kejut.
    float crk = 1.0 - smoothstep(0.0, 0.13, voroEdge(q * 5.5 + 2.0));
    emit += iceWhite * ringS * crk * pow(pulse, 1.1) * 0.65 * smoothstep(1.0, 1.04, r) * w2;
  }

  // Napas & kekuatan aura.
  float beat = 0.94 + 0.06 * sin(t * 1.8) + 0.025 * sin(t * 3.6 + 1.3);
  float rarityEnv = 0.86 + 0.05 * rar;
  float env = (0.44 + 0.30 * clamp(uPower, 0.0, 2.0)) * beat * rarityEnv * (0.90 + 0.10 * grade);
  emit *= env * (1.0 + 0.22 * pulse);

  // Gradasi warna es: putih panas di cincin -> cyan jenuh -> violet/aurora di luar.
  // Tanpa ini semua lapisan aditif menumpuk jadi abu-putih; dengan ini kedalaman dan warna terbaca.
  {
    float lum = dot(emit, vec3(0.30, 0.50, 0.20));
    vec3 d1 = p1 * p1 * 1.15;
    vec3 d2 = p2 * p2;
    vec3 tint = mix(vec3(1.0), d1, smoothstep(1.02, 1.40, r));
    tint = mix(tint, d2 * 0.85 + d1 * 0.25, smoothstep(1.45, 2.35, r) * (0.65 + 0.35 * sin(ang * 2.0 + t * 0.15)));
    emit = mix(emit, tint * lum * 1.30, 0.70);
  }
  emit += auroraE * env * 1.7 * (1.0 + 0.15 * pulse);

  // Mask: pudar melingkar + pudar tepi kanvas.
  float mq = length(vec2(q.x, q.y * (q.y > 0.0 ? 0.86 : 1.12)));
  float mask = (1.0 - smoothstep(2.2, 2.56, mq)) * (1.0 - smoothstep(0.90, 0.995, max(abs(v.x), abs(v.y))));
  vec3 emitT = 1.0 - exp(-emit);
  vec3 pre = min(veilCol * veilA + emitT, vec3(1.0));
  float a = max(veilA, max(emitT.r, max(emitT.g, emitT.b)));
  pre = min(pre, vec3(a));

  oCol = vec4(pre * mask, a * mask);
  oBright = vec4(emit * mask * 1.12, 1.0);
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
  vAlpha = (0.55 + 0.45 * a4) * depth * (0.55 + 0.45 * clamp(uPower, 0.0, 2.0)) * edge * inner * (0.74 + 0.05 * rar) * kindAmp * (1.0 + 0.8 * uPulse * smoothstep(0.0, 0.12, 1.0 - pow(max(uPulse, 0.0001), 0.3333)));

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

const ORB_VS = `#version 300 es
precision highp float;
uniform vec3 uC1, uC2, uC3;
uniform float uOT, uPower, uPrism, uRarity, uPulse, uLayer, uCount, uDetail;
out vec2 vC;
out vec3 vCol;
out vec3 vCol2;
out vec4 vInfo; // x = jenis (0 kepala, 1 ekor, 2 butiran), y = alpha, z = benih, w = umur 0..1
out vec4 vRot;  // x = putar inti, y = putar cincin, z = kemiringan cincin, w = gaya inti

#define TAU 6.28318530718
const float SPAN = ${SPAN.toFixed(2)};
const float TRAIL = 16.0;
const float PERORB = 28.0; // 1 kepala + 16 ekor + 11 butiran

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

  if (k < 0.5) {
    pos = orbPos(orb, t);
    float breath = 1.0 + 0.10 * sin(oW(9.0 + floor(hC * 8.0)) * t + hB * TAU);
    halfSz = headR * breath * flare * 4.6;
    alpha = 0.88 + 0.12 * tw;
  } else if (k <= TRAIL) {
    kind = 1.0;
    u = k / TRAIL;
    if (u > uDetail + 0.001) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    float tl = 1.9 + 0.25 * rar;
    float age = u * tl;
    pos = orbPos(orb, t - age);
    vec3 prev = orbPos(orb, t - age - 0.06);
    vec2 dv = pos.xy - prev.xy;
    vec2 dn = dv / max(length(dv), 0.0001);
    float j1 = oh(k * 3.3 + orb * 9.1) - 0.5;
    float j2 = oh(k * 1.7 + orb * 4.1) - 0.5;
    pos.xy += vec2(-dn.y, dn.x) * j1 * 0.09 * u + dn * j2 * 0.03;
    seed = oh(k * 5.1 + orb * 2.9);
    float sz = headR * mix(0.55, 0.10, pow(u, 0.8)) * (1.0 + 0.5 * uPulse * (1.0 - u));
    halfSz = sz * 2.3;
    float flick = 0.75 + 0.25 * sin(k * 2.1 + orb * 3.0 + oW(18.0) * t);
    alpha = pow(1.0 - u, 1.3) * 0.85 * flick;
  } else {
    kind = 2.0;
    float j = k - TRAIL - 1.0;
    if (j >= 11.0 * uDetail) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    float g1 = oh(j * 2.9 + orb * 11.3 + 1.0);
    float g2 = oh(j * 4.3 + orb * 6.1 + 2.0);
    float g3 = oh(j * 7.1 + orb * 3.7 + 3.0);
    float g4 = oh(j * 1.9 + orb * 5.3 + 4.0);
    float m = 46.0 + floor(g1 * 16.0);
    float ph = fract(t * m / 120.0 + g2);
    float age = ph * (120.0 / m);
    pos = orbPos(orb, t - age);
    float a = g3 * TAU;
    pos.xy += vec2(cos(a), sin(a)) * (0.05 + 0.14 * g4) * age + vec2(0.0, -0.22) * age * age;
    u = ph;
    seed = g4;
    float sz = (0.020 + 0.030 * g4) * (1.0 - 0.5 * ph);
    halfSz = sz * 2.6;
    float tws = 0.5 + 0.5 * sin(oW(20.0 + floor(g1 * 20.0)) * t + g3 * TAU);
    alpha = smoothstep(0.0, 0.08, ph) * pow(1.0 - ph, 1.2) * (0.35 + 0.65 * tws * tws) * 1.3;
  }

  // Pemilihan lapis: orb di depan foto digambar di kanvas depan, sisanya di kanvas aura.
  // Bobot lapis halus di sekitar z = 0: orb memudar dari belakang ke depan, tanpa loncat.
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
  vRot = vec4(dir * oW(7.0 + floor(hB * 6.0)) * t + hC * TAU, -oW(5.0 + floor(hA * 5.0)) * t + hB * TAU, 0.38 + 0.40 * hC, mod(orb, 3.0));
}`;

const ORB_FS = `#version 300 es
precision highp float;
in vec2 vC;
in vec3 vCol;
in vec3 vCol2;
in vec4 vInfo;
in vec4 vRot;
uniform float uPulse, uBake, uPh;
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
float segD(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
// Kepingan salju mini (inti orb gaya 1).
float flake(vec2 p) {
  float r = length(p);
  float ang = atan(p.y, p.x);
  float fa = abs(mod(ang, TAU / 6.0) - TAU / 12.0);
  vec2 fp = vec2(cos(fa), sin(fa)) * r;
  float spine = (1.0 - smoothstep(0.0, 0.11, abs(fp.y))) * smoothstep(0.0, 0.10, fp.x) * (1.0 - smoothstep(0.90, 1.02, fp.x));
  float br = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float rb = 0.38 + fi * 0.26;
    float L = 0.30 - fi * 0.08;
    br += 1.0 - smoothstep(0.0, 0.10, segD(fp, vec2(rb, 0.0), vec2(rb + L * 0.5, L * 0.866)));
  }
  float s = clamp(spine + br * 0.8 + (1.0 - smoothstep(0.05, 0.16, r)) * 0.8, 0.0, 1.4);
  return s * (1.0 - smoothstep(0.96, 1.06, r));
}

void main() {
  float kind = vInfo.x;
  vec3 white = vec3(1.0);
  vec3 col = vec3(0.0);

  vec3 add = vec3(0.0);   // cahaya pancar (tidak menutupi latar)
  float sA = 0.0;         // bagian padat (menutupi latar)

  if (kind < 0.5) {
    // ===== KEPALA ORB: bola kaca beku padat + inti kristal + duri es + cincin gyro =====
    vec2 p = vC * 4.6;
    float rho = length(p);
    float ang = atan(p.y, p.x);
    float pulse = uPulse;

    // Halo tipis berwarna (bukan gumpalan putih).
    add += vCol2 * (exp(-rho * rho * 0.55) * 0.26 + exp(-rho * rho * 3.5) * 0.30) * (1.0 + 0.5 * pulse);

    // Bola kaca padat: dasar biru tua, fresnel, kaustik, dua pantulan spekular.
    float inside = 1.0 - smoothstep(0.94, 1.02, rho);
    float zz = sqrt(max(0.0, 1.0 - rho * rho));
    float fres = pow(1.0 - zz, 2.2);
    vec2 L = vec2(-0.52, 0.62);
    float cau = exp(-pow((length(p + L * 0.55) - 0.34) / 0.17, 2.0));
    float spec = exp(-dot(p - L, p - L) * 30.0);
    float spec2 = exp(-dot(p + L * 0.85, p + L * 0.85) * 70.0) * 0.5;
    vec3 solid = mix(vec3(0.015, 0.05, 0.12), vCol * 0.55, zz * zz) + vCol * fres * 0.9 + vCol2 * cau * 0.55 + white * (spec * 1.1 + spec2);
    sA = inside * 0.94;

    // Inti kristal berputar (heksagon berfaset / salju / berlian).
    vec2 cp = rot2(vRot.x) * p / 0.50;
    float cr = length(cp);
    float cang = atan(cp.y, cp.x);
    vec3 coreCol = vec3(0.0);
    if (cr < 1.3) {
      if (vRot.w < 0.5) {
        float sec = TAU / 6.0;
        float fa = mod(cang, sec) - sec * 0.5;
        float apo = cr * cos(fa);
        float insideH = 1.0 - smoothstep(0.92, 1.0, apo);
        float idx = mod(floor(cang / sec), 6.0);
        float shade = 0.30 + 0.70 * hs(vec2(idx, vInfo.z * 17.0));
        float edgeL = exp(-pow((sec * 0.5 - abs(fa)) * cr / 0.07, 2.0)) * insideH;
        float rimH = exp(-pow((apo - 0.96) / 0.06, 2.0));
        float tbl = 1.0 - smoothstep(0.40, 0.46, apo);
        coreCol = mix(vCol, white, 0.25) * shade * 1.05 * insideH + white * (edgeL * 0.65 + rimH * 0.7 + tbl * 0.55);
      } else if (vRot.w < 1.5) {
        coreCol = mix(vCol, white, 0.55) * flake(cp) * 1.4;
      } else {
        float dd = abs(cp.x) / 0.62 + abs(cp.y) / 1.05;
        float ins = 1.0 - smoothstep(0.94, 1.0, dd);
        float side = cp.x > 0.0 ? 0.55 : 1.0;
        float tb = cp.y > 0.0 ? 1.0 : 0.7;
        float ridge = exp(-pow(cp.x / 0.05, 2.0)) * ins;
        float eg = exp(-pow((dd - 0.98) / 0.07, 2.0));
        coreCol = mix(vCol, white, 0.25) * side * tb * 1.1 * ins + white * (ridge * 0.7 + eg * 0.8);
      }
    }
    solid += coreCol * (1.0 + 0.5 * pulse);
    solid += white * exp(-rho * rho * 40.0) * 0.8;
    solid += white * exp(-pow((rho - 1.0) / 0.05, 2.0)) * 0.55;

    // Duri es di kulit orb (padat).
    float sp = (ang + vRot.y) / TAU * 12.0;
    float cell = mod(floor(sp), 12.0);
    float f = fract(sp) - 0.5;
    float lenK = 0.45 + 0.55 * hs(vec2(cell, 3.3 + vInfo.z * 9.0));
    float u = (rho - 0.98) / (0.46 * lenK * (1.0 + 0.4 * pulse));
    float halfW = 0.20 * max(1.0 - u, 0.0);
    float thorn = (1.0 - smoothstep(halfW - 0.05, halfW + 0.03, abs(f))) * step(0.0, u) * step(u, 1.0) * (1.0 - smoothstep(0.85, 1.0, u));
    solid += mix(vCol, white, 0.5) * thorn * 0.8 + white * exp(-f * f * 120.0) * thorn * 0.3;
    sA = max(sA, thorn * 0.85);

    // Kilau bintang enam arah (pancar).
    float st = pow(abs(cos(ang * 3.0 + vRot.x)), 70.0) * exp(-rho * 1.1) * smoothstep(0.8, 1.2, rho);
    add += mix(vCol, white, 0.6) * st * (0.55 + 0.8 * pulse);

    // Dua cincin gyro miring (pancar, tipis).
    vec2 rp = rot2(vRot.y) * p;
    float ell = length(vec2(rp.x, rp.y / vRot.z));
    float ra = atan(rp.y / vRot.z, rp.x);
    float ringL = exp(-pow((ell - 2.05) / 0.045, 2.0));
    float fr = fract((ra - vRot.x) / TAU * 18.0);
    float dash = smoothstep(0.0, 0.12, fr) * (1.0 - smoothstep(0.55, 0.67, fr));
    float bead = pow(max(0.0, cos(ra * 6.0 - vRot.x * 6.0)), 48.0);
    add += mix(white, vCol2, 0.35) * ringL * (0.22 * dash + 0.9 * bead);
    vec2 rp2 = rot2(-vRot.y * 1.3 + 1.5708) * p;
    float ell2 = length(vec2(rp2.x, rp2.y / (vRot.z * 0.8 + 0.1)));
    float ra2 = atan(rp2.y / (vRot.z * 0.8 + 0.1), rp2.x);
    float ringL2 = exp(-pow((ell2 - 2.85) / 0.04, 2.0));
    add += mix(white, vCol, 0.5) * ringL2 * (0.14 + 0.7 * pow(max(0.0, cos(ra2 * 4.0 + vRot.x * 4.0)), 40.0));

    // Cincin kejut sendiri saat denyut.
    float shR = 1.2 + uPh * 3.2;
    float shA = smoothstep(0.0, 0.25, uPh) * pow(1.0 - uPh, 2.0);
    add += mix(white, vCol2, 0.4) * exp(-pow((rho - shR) / 0.30, 2.0)) * shA * 0.45;

    float edgeM = 1.0 - smoothstep(3.6, 4.6, rho);
    add *= edgeM;
    col = min(solid, vec3(1.0)) * sA + add;
    float aOut = max(sA, max(add.r, max(add.g, add.b)) * 0.85);
    col *= vInfo.y;
    oP = vec4(min(col, vec3(1.0)), clamp(aOut * vInfo.y, 0.0, 1.0));
    return;
  } else if (kind < 1.5) {
    // ===== EKOR: kabut es + kristal debu berkilau =====
    float d2 = dot(vC, vC);
    vec2 ad = abs(vC);
    float core = exp(-d2 * 6.0);
    float mist = exp(-d2 * 2.2) * 0.35;
    float spark = exp(-ad.x * ad.y * 40.0) * exp(-d2 * 3.0) * step(0.55, vInfo.z);
    col = mix(white, vCol, 0.40 + 0.55 * vInfo.w) * core * 0.75 + vCol2 * mist * 0.7 + white * spark * 0.8;
    col *= 1.0 - smoothstep(0.70, 1.0, sqrt(d2));
  } else {
    // ===== BUTIRAN EMBUN: kilau empat dan delapan arah =====
    float d2 = dot(vC, vC);
    vec2 ad = abs(vC);
    vec2 r45 = vec2(vC.x - vC.y, vC.x + vC.y) * 0.7071;
    vec2 a45 = abs(r45);
    float star = exp(-ad.x * ad.y * 50.0) * exp(-d2 * 2.6) * 1.5 + exp(-d2 * 25.0) * 1.2 + exp(-a45.x * a45.y * 60.0) * exp(-d2 * 4.0) * 0.6;
    col = mix(vCol, white, 0.65) * star * (1.0 - smoothstep(0.80, 1.0, sqrt(d2)));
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

  // Gelombang kejut beku membias cahaya seperti lensa kaca yang lewat.
  vec2 qv = v * SPAN + vec2(0.0, 0.40);
  float rq = length(qv);
  float shockPh = 1.0 - pow(max(uGlitch, 0.0001), 0.3333);
  float rad = 1.04 + shockPh * (0.90 + 0.14 * uRar);
  float gAtk = smoothstep(0.0, 0.12, shockPh);
  float sw = exp(-pow((rq - rad) / 0.11, 2.0)) * uGlitch * gAtk * step(0.003, uGlitch);
  vec2 duv = (qv / max(rq, 0.001)) * sw * 0.0065;
  vec2 suv = uv - duv;

  // Aberasi kromatik sangat tipis (kilau bias kristal).
  float ca = uCA * 0.5 + 0.0012 * uGlitch * gAtk;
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
    g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, orbCount * 28);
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