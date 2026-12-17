"use client";

import { useEffect, useRef } from "react";

type Theme = "dark" | "light" | "cute";

type Props = {
  /** Tiga warna "r,g,b": utama, terang/aksen, panas/aksen. Urutan ikut pemanggil lama. */
  colors: [string, string, string];
  strength: number;
  /** Kecepatan naik (1 = normal). */
  speed?: number;
  /** Kepekatan asap hitam (hanya tema dark). */
  smoke?: number;
  /** Jumlah aksesori melayang (0 = tanpa, 1 = normal). Di dock kecil sebaiknya 0. */
  embers?: number;
  /**
   * dark  = bara + asap gelap + lidah api tajam
   * light = aura putih: kabut, selendang, teratai, lingkar suci + partikel cahaya (diatur lewat grade)
   * cute  = awan pastel lembut + hati, gelembung, dan bintang kecil
   * Bawaan: dark kalau smoke > 0, selain itu light.
   */
  theme?: Theme;
  /** 0..1, hanya tema light: makin tinggi makin banyak bentuk (kabut -> selendang -> teratai -> lingkar suci). */
  grade?: number;
};

// Kanvas 200% bingkai (sebelumnya 280%), digeser sedikit ke atas.
const SPAN = 2.0;
const LIFT = 0.2;
/** Lebih tajam dari versi awal; kanvasnya lebih kecil jadi biayanya tetap sebanding. */
const RES = 0.75;
const THEME_ID: Record<Theme, number> = { dark: 0, light: 1, cute: 2 };

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform vec3 c1, c2, c3;
uniform float t, power, smoke, embers, theme, grade;

float pick(float d, float l, float c){ return theme < 0.5 ? d : (theme < 1.5 ? l : c); }

float hash(vec2 p){ return fract(sin(dot(mod(p, 64.0), vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ return 0.57 * noise(p) + 0.29 * noise(p * 2.03) + 0.14 * noise(p * 4.01); }
float fbm4(vec2 p){ return 0.5 * noise(p) + 0.27 * noise(p * 2.03 + 3.1) + 0.15 * noise(p * 4.01 + 7.7) + 0.08 * noise(p * 8.05 + 1.3); }

// Bentuk hati (y ke atas). p kira-kira di [-1, 1].
float heart(vec2 p){
  vec2 s = vec2(p.x, p.y + 0.1) * 1.3;
  float b = s.x * s.x + s.y * s.y - 1.0;
  float k = b * b * b - s.x * s.x * s.y * s.y * s.y;
  return 1.0 - smoothstep(-0.05, 0.05, k);
}
// Kilau empat sudut.
float cross4(vec2 d, float tw){
  vec2 a = abs(d);
  float arm = exp(-a.x * a.y * 700.0) * exp(-dot(d, d) * 14.0);
  float core = exp(-dot(d, d) * 900.0);
  return (arm * 0.8 + core) * (0.3 + 0.7 * tw * tw);
}

// Aksesori melayang per tema. x = terang, y = seberapa putih.
vec2 motes(vec2 q){
  float e = 0.0, wh = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float sc = pick(6.0 + fi * 5.0, 4.0 + fi * 3.5, 3.0 + fi * 2.6);
    float rise = pick(1.1 + fi * 0.7, 0.28 + fi * 0.18, 0.4 + fi * 0.25);
    vec2 g = vec2(q.x * sc + fi * 3.7, q.y * sc - t * rise);
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float h = hash(id + fi * 19.0), h2 = hash(id + 7.3 + fi * 5.0);
    vec2 pos = (vec2(h, h2) - 0.5) * 0.2 + vec2(sin(t * pick(2.0, 1.0, 1.6) + h * 6.28) * 0.08, 0.0);
    vec2 d = f - pos;
    float on = step(pick(0.7, 0.72, 0.62), h);
    float tw = 0.55 + 0.45 * sin(t * pick(7.0, 3.0, 2.5) + h * 40.0);
    if (theme < 0.5) {
      // dark: bara kecil yang tajam
      float m = 1.0 - smoothstep(0.0, 0.07 + 0.05 * h2, length(d));
      e += m * on * tw; wh += m * on * tw * 0.5;
    } else if (theme < 1.5) {
      // light: kilau bintang yang berkedip pelan
      float m = cross4(d, tw);
      e += m * on; wh += m * on;
    } else if (i == 0) {
      // cute: hati
      float m = heart(d / (0.13 + 0.08 * h2));
      e += m * on * (0.7 + 0.3 * tw); wh += m * on * 0.35;
    } else if (h2 < 0.5) {
      // cute: gelembung
      float u = (length(d) - 0.13) * 28.0;
      vec2 hl = d - vec2(-0.04, 0.05);
      float m = exp(-u * u) * 0.9 + exp(-dot(hl, hl) * 2000.0) * 0.9;
      e += m * on; wh += m * on * 0.8;
    } else {
      // cute: bintang kecil
      float m = cross4(d, tw);
      e += m * on; wh += m * on;
    }
  }
  return vec2(e, wh);
}

// ---------- LIGHT: aura putih, bentuknya bertambah seiring rank ----------
// Satu lapis partikel cahaya lembut yang naik pelan dan berkedip. Mengembalikan kecerahan.
float orbLayer(vec2 q, float sc, float rise, float size, float seed, float dens){
  vec2 g = vec2(q.x * sc + seed * 3.7, q.y * sc - t * rise);
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id + seed * 17.0), h2 = hash(id + 7.3 + seed * 5.0), h3 = hash(id + 3.1 + seed * 11.0);
  float on = step(1.0 - dens, h);
  vec2 pos = (vec2(h2, h3) - 0.5) * 0.5
           + vec2(sin(t * (0.6 + h) + h2 * 6.28) * 0.12, cos(t * (0.5 + h2) + h3 * 6.28) * 0.06);
  vec2 d = f - pos;
  float tw = 0.5 + 0.5 * sin(t * (1.5 + 2.0 * h3) + h * 40.0);
  float sz = size * (0.6 + 0.8 * h2);
  float dd = dot(d, d) / (sz * sz);
  float m = exp(-dd * 6.0) + exp(-dd * 1.2) * 0.25;
  return m * on * (0.35 + 0.65 * tw);
}

// Selendang cahaya (hagoromo): pita melayang mengelilingi foto, bagian terangnya mengalir sepanjang pita.
float ribbons(float r, float ang, float g){
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float on = clamp(1.0 + g * 3.0 - fi, 0.0, 1.0);
    float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    float rr = 1.12 + 0.12 * fi + 0.11 * sin(ang * (2.0 + fi) + t * 0.6 * dir + fi * 2.1);
    float dist = r - rr;
    float wd = 0.035 + 0.03 * (0.5 + 0.5 * sin(ang * 2.0 - t * 0.8 * dir + fi));   // menipis dan menebal
    float flowB = pow(0.5 + 0.5 * cos(ang - t * 0.7 * dir + fi * 2.0), 2.0);
    s += (exp(-dist * dist / (wd * wd)) * 0.9 + exp(-dist * dist * 40.0) * 0.2) * (0.25 + 0.75 * flowB) * on;
  }
  return s;
}

// Light: aura putih lembut seperti roh. Dasarnya kabut + partikel; rank tinggi menambah
// selendang cahaya, kelopak teratai, dan lingkar suci. Tanpa sinar memancar.
// Mengembalikan cahaya aditif (belum di-tonemap). Satuan: 1.0 = jari-jari bingkai.
vec3 holy(vec2 q){
  float r = length(q);
  float ang = atan(q.y, q.x);
  float g = grade;
  float d = max(r - 0.95, 0.0);
  float up = smoothstep(-0.3, 1.0, q.y / max(r, 0.001));
  float ds = d / (1.0 + 0.6 * up);

  // 1. Kabut putih mengalir naik
  vec2 p = vec2(q.x * 1.3, q.y * 0.85 - t * 0.3);
  vec2 w = vec2(fbm(p + vec2(0.0, t * 0.2)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.12, 0.0))) - 0.5;
  float body = fbm4(vec2((p.x + w.x * 1.6) * 1.1, (p.y + w.y * 1.6) * 0.9));
  float flow = 0.8 + 0.2 * sin(q.y * 3.0 - t * 1.4 + w.x * 4.0);
  float mist = smoothstep(0.3, 0.8, body) * flow * exp(-ds * 1.9) * smoothstep(0.0, 0.1, d + 0.06);
  float wisp = smoothstep(0.45, 0.8, fbm(q * 3.0 + w * 2.0 - vec2(0.0, t * 0.6))) * exp(-ds * 3.0);
  float rim = exp(-d * 9.0) * (0.85 + 0.15 * sin(t * 1.7));
  float halo = exp(-ds * 2.4) * 0.45;

  // 2. Selendang cahaya (1 pita di rank rendah, sampai 4 di rank tertinggi)
  float rib = ribbons(r, ang, g);

  // 3. Kelopak teratai berlapis (muncul sekitar rank menengah). Ujung kelopak runcing, bukan sinar.
  float lw = smoothstep(0.25, 0.5, g);
  float petals = 0.0, fillP = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float kk = mod(fi, 2.0) < 0.5 ? 4.0 : 6.0;
    float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    float pt = pow(1.0 - abs(sin(kk * ang + t * 0.12 * dir + fi * 0.9)), 1.7);
    float rb = 1.04 + (0.30 - 0.07 * fi) * pt;
    float x = r - rb;
    petals += (exp(-x * x * 500.0) + exp(-x * x * 40.0) * 0.25) * (0.7 - 0.15 * fi);
    fillP += (1.0 - smoothstep(-0.03, 0.03, x)) * smoothstep(0.98, 1.1, r) * 0.1 * (1.0 - 0.2 * fi);
  }
  petals *= lw; fillP *= lw;

  // 4. Lingkar suci: cincin putus-putus yang berputar + gelombang cahaya memuai (rank tinggi)
  float hw = smoothstep(0.55, 0.8, g);
  float dr = r - 1.5;
  float dash = pow(0.5 + 0.5 * cos(ang * 16.0 - t * 0.9), 3.0);
  float dashRing = (exp(-dr * dr * 500.0) * (0.25 + 0.75 * dash) + exp(-dr * dr * 30.0) * 0.06) * hw;
  float ph = fract(t * 0.14);
  float pd = r - (1.02 + ph * 0.8);
  float shock = exp(-pd * pd * 240.0) * (1.0 - ph) * (1.0 - ph) * smoothstep(0.0, 0.1, ph) * (0.4 + 0.6 * smoothstep(0.1, 0.6, g));

  // 5. Partikel cahaya (makin rapat di rank tinggi)
  float s = max(r - 1.0, 0.0) * 0.75;
  float pm = exp(-s * s) * (0.55 + 0.45 * smoothstep(-0.5, 0.6, q.y)) * (1.0 - smoothstep(1.4, 2.0, q.y));
  float dn = 0.6 + 0.8 * g;
  float parts = (orbLayer(q, 9.0, 0.35, 0.13, 1.0, 0.32 * dn) * 0.9
              +  orbLayer(q, 5.0, 0.22, 0.20, 2.0, 0.28 * dn)
              +  orbLayer(q, 2.8, 0.12, 0.32, 3.0, 0.30 * dn) * 0.45) * pm;

  // Warna: putih di dekat bingkai, makin keluar makin condong ke warna rank
  vec3 white = mix(vec3(1.0), c2, 0.25);
  vec3 tint = mix(white, c1, smoothstep(0.0, 1.1, d) * 0.55);
  return tint * (halo * 0.8 + rim * 0.9 + mist * 0.85 + wisp * 0.5)
       + mix(white, c2, 0.3) * rib
       + mix(white, c3, 0.35) * petals * 0.9 + mix(white, c1, 0.5) * fillP
       + white * (dashRing * 0.9 + shock * 0.5)
       + mix(white, c3, 0.2) * parts * 1.2;
}

void main(){
  // Satuan: 1.0 = jari-jari bingkai, pusat di tengah foto, y ke atas.
  vec2 q = v * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(vec2(q.x, q.y * (q.y > 0.0 ? pick(0.66, 0.72, 0.85) : 1.1)));

  // Pudar melingkar, nol sebelum tepi kanvas: tidak ada garis kotak.
  float mq = length(vec2(q.x, q.y * (q.y > 0.0 ? 0.8 : 1.2)));
  float mask = (1.0 - smoothstep(1.2, 1.85, mq)) * (1.0 - smoothstep(0.88, 1.0, max(abs(v.x), abs(v.y))));
  float breath = 0.92 + 0.08 * sin(t * 2.3) + 0.04 * sin(t * 5.1 + 1.7);

  vec3 col;
  float a;

  if (theme > 0.5 && theme < 1.5) {
    // Light: cahaya aditif, di-tonemap lembut supaya inti memutih tanpa clipping kasar
    vec3 hc = holy(q) * (mask * power * breath);
    vec3 tm = 1.0 - exp(-hc * 1.35);
    a = max(tm.r, max(tm.g, tm.b));
    col = tm / (max(a, 0.001) * 1.25);
  } else {
    float rad = max(r - 0.85, 0.0);

    // Domain warping: aliran meliuk. Cute pakai frekuensi rendah supaya gumpalannya besar dan lembut.
    vec2 p = vec2(q.x * 1.5, q.y * 0.9 - t * pick(0.9, 0.5, 0.35));
    vec2 w = vec2(fbm(p + vec2(0.0, t * 0.25)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.15, 0.0))) - 0.5;
    float body = fbm4(vec2((p.x + w.x * 1.7) * pick(1.8, 1.4, 0.9), (p.y + w.y * 1.7) * pick(1.1, 0.9, 0.7)));
    float veins = smoothstep(0.38, 0.75, fbm(vec2(q.x * 3.2 + w.x * 2.2, q.y * 1.3 - t * pick(1.5, 0.8, 0.5))));

    float halo = exp(-rad * pick(3.8, 3.2, 2.8));
    float dome = exp(-pow(rad * pick(2.6, 2.3, 2.2), 2.0));
    float bloom = exp(-rad * 1.8);
    float u = max(rad - 0.12, 0.0) * 1.5;
    float tongues = smoothstep(pick(0.45, 0.5, 0.3), pick(0.85, 0.9, 0.9), body) * exp(-u * u) * (0.6 + 0.4 * smoothstep(-0.3, 1.0, q.y));

    float I = halo * 0.75 * breath
            + dome * (0.28 + veins * pick(1.0, 0.7, 0.45))
            + tongues * pick(0.9, 0.5, 0.35)
            + bloom * 0.3 * (0.5 + body);
    I *= mask * power;

    col = mix(c1, c2, smoothstep(0.35, 0.7, noise(vec2(q.x * 1.3, q.y - t))));
    col = mix(col, c3, veins * veins * 0.6 + tongues * 0.35);
    col = mix(c1 * pick(0.7, 0.9, 1.0), col, smoothstep(0.05, 0.5, I));
    float heat = smoothstep(pick(0.7, 0.9, 0.9), pick(2.2, 2.4, 2.4), I);
    col = mix(col, mix(c3, vec3(1.0), 0.65), heat * pick(0.8, 0.5, 0.4));
    // Cute: dipastelkan ke arah putih
    col = mix(col, vec3(1.0), theme > 1.5 ? 0.25 + 0.2 * heat : 0.0);
    // Asap gelap hanya untuk dark
    col *= 1.0 - (theme < 0.5 ? smoke : 0.0) * smoothstep(0.45, 0.75, fbm(vec2(q.x * 2.4 + 7.0, q.y * 1.1 - t)));

    a = (1.0 - exp(-I * pick(1.5, 1.2, 1.1))) * pick(1.0, 1.0, 0.85);
  }

  // Aksesori melayang: muncul dan hilang halus mengikuti tinggi dan jarak dari cincin
  vec3 em = vec3(0.0);
  float ea = 0.0;
  if (embers > 0.0) {
    float s = max(r - 1.0, 0.0) * 0.9;
    float pm = exp(-s * s) * smoothstep(-0.4, 0.5, q.y) * (1.0 - smoothstep(1.3, 2.0, q.y)) * mask;
    vec2 mt = motes(q);
    ea = clamp(mt.x * pm * embers, 0.0, 1.0);
    vec3 base = theme < 0.5 ? mix(c3, vec3(1.0), 0.4) : (theme < 1.5 ? mix(c3, vec3(1.0), 0.5) : mix(c3, c2, 0.5));
    em = mix(base, vec3(1.0), clamp(mt.y, 0.0, 1.0)) * ea;
  }

  float alpha = clamp(a + ea, 0.0, 1.0);
  vec3 rgb = min(min(col * 1.25, vec3(1.0)) * a + em, vec3(alpha));
  // Dither tipis supaya gradasi tidak berpita
  float dn = (hash(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.004, alpha);
  alpha = clamp(alpha + dn, 0.0, 1.0);
  rgb = clamp(rgb + dn, 0.0, alpha);
  gl_FragColor = vec4(rgb, alpha);
}`;

// Satu konteks WebGL untuk semua aura.
let gl: WebGLRenderingContext | null = null;
let failed = false;
let loc: Record<string, WebGLUniformLocation | null> = {};

function init() {
  if (gl || failed) return gl;
  const ctx = document.createElement("canvas").getContext("webgl");
  if (!ctx) { failed = true; return null; }
  const program = ctx.createProgram()!;
  for (const [type, src] of [[ctx.VERTEX_SHADER, VS], [ctx.FRAGMENT_SHADER, FS]] as const) {
    const sh = ctx.createShader(type)!;
    ctx.shaderSource(sh, src);
    ctx.compileShader(sh);
    ctx.attachShader(program, sh);
  }
  ctx.linkProgram(program);
  if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) { failed = true; return null; }
  ctx.useProgram(program);
  ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer());
  ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
  ctx.enableVertexAttribArray(0);
  ctx.vertexAttribPointer(0, 2, ctx.FLOAT, false, 0, 0);
  loc = Object.fromEntries(["c1", "c2", "c3", "t", "power", "smoke", "embers", "theme", "grade"].map((n) => [n, ctx.getUniformLocation(program, n)]));
  ctx.canvas.addEventListener("webglcontextlost", () => { gl = null; });
  gl = ctx;
  return gl;
}

// Satu loop bersama, dibatasi sekitar 30 fps.
const runners = new Set<(seconds: number) => void>();
let raf = 0;
let last = 0;
function loop(now: number) {
  if (now - last >= 32) {
    last = now;
    runners.forEach((run) => run(now / 1000));
  }
  raf = runners.size ? requestAnimationFrame(loop) : 0;
}

const parse = (s: string) => s.split(",").map((n) => Number(n) / 255);

export default function AuraCanvas({ colors, strength, speed = 1, smoke = 0, embers = 1, theme, grade = 0.5 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  // Nilai tujuan. Loop menggeser nilai yang tampil pelan-pelan ke sini,
  // jadi aura menyala bertahap dan ganti rank tidak "klik" mendadak.
  const goal = useRef({ colors, strength, speed, smoke, embers, grade, kind: theme ?? (smoke > 0 ? "dark" : "light") });
  goal.current = { colors, strength, speed, smoke, embers, grade, kind: theme ?? (smoke > 0 ? "dark" : "light") };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = { rgb: goal.current.colors.map(parse), power: 0, smoke: 0, embers: 0, grade: goal.current.grade };
    let clock = 0;
    let prev: number | null = null;
    let visible = true;

    const draw = (seconds: number) => {
      const g0 = goal.current;
      const dt = prev === null ? 0 : Math.min(0.1, Math.max(0, seconds - prev));
      prev = seconds;
      clock += dt * g0.speed * 0.6;
      // Bingkai diam atau gerak dikurangi: langsung ke nilai akhir, tanpa animasi nyala.
      const snap = reduced || !!canvas.closest(".rf-still");
      const k = snap ? 1 : 1 - Math.exp(-dt * 3);
      g0.colors.forEach((s, i) => {
        const to = parse(s);
        for (let j = 0; j < 3; j++) cur.rgb[i][j] += (to[j] - cur.rgb[i][j]) * k;
      });
      cur.power += (g0.strength - cur.power) * k;
      cur.smoke += (g0.smoke - cur.smoke) * k;
      cur.embers += (g0.embers - cur.embers) * k;
      cur.grade += (g0.grade - cur.grade) * k;

      const size = Math.max(1, Math.round(canvas.clientWidth * RES));
      if (canvas.width !== size) canvas.width = canvas.height = size;
      ctx.clearRect(0, 0, size, size);
      const g = init();
      if (!g || g.isContextLost()) {
        // Cadangan tanpa WebGL: pendar diam.
        const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        glow.addColorStop(0.2, `rgba(${g0.colors[0]},${Math.min(1, cur.power * 0.6)})`);
        glow.addColorStop(0.6, `rgba(${g0.colors[0]},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);
        return;
      }
      const out = g.canvas as HTMLCanvasElement;
      if (out.width < size || out.height < size) {
        out.width = out.height = Math.max(out.width, out.height, size);
      }
      g.viewport(0, out.height - size, size, size);
      (["c1", "c2", "c3"] as const).forEach((n, i) => g.uniform3f(loc[n], cur.rgb[i][0], cur.rgb[i][1], cur.rgb[i][2]));
      g.uniform1f(loc.t, clock % 640);
      g.uniform1f(loc.power, cur.power);
      g.uniform1f(loc.smoke, cur.smoke);
      g.uniform1f(loc.embers, cur.embers);
      g.uniform1f(loc.grade, cur.grade);
      g.uniform1f(loc.theme, THEME_ID[g0.kind as Theme]);
      g.drawArrays(g.TRIANGLES, 0, 3);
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
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ position: "absolute", left: offset, top: `${-(SPAN - 1) * 50 - LIFT * 100}%`, width: `${SPAN * 100}%`, height: `${SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" }}
    />
  );
}