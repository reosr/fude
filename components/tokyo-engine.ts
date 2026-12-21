/**
 * NEO-TOKYO AURA ENGINE (WebGL2, tanpa dependensi).
 *
 * Satu konteks WebGL2 bersama untuk semua bingkai. Hasilnya disalin ke kanvas 2D milik tiap bingkai.
 * Tiap bingkai punya DUA lapisan: "back" (di belakang foto) dan "front" (di depan foto),
 * sehingga naga dan orbit benar-benar melilit foto dalam 3D.
 *
 * Pipeline per lapisan:
 *   1. scene   : satu shader layar penuh (dunia 2D: payung, torii, katana, bulan, matahari, ring, dll.)
 *   2. ribbon  : geometri prosedural dari gl_VertexID (naga 3D, sembilan ekor rubah, jejak lampu)
 *   3. head    : kepala naga (SDF poligon) + napas api
 *   4. sprite  : partikel instanced (bara, kelopak sakura, api rubah)
 *   5. bloom   : bright pass 1/4 + blur 1/4 dan 1/8, format HDR RGBA16F bila didukung
 *   6. composite: aberasi kromatik, glitch, tonemap yang menjaga hue
 *
 * Identitas tier:
 *   1-4   RARE      雨 hujan neon: enso kuas, cincin HUD, payung janome (3+), sakura (4)
 *   5-7   EPIC      刃 pedang: torii, tebasan iai, dua katana (6+), cincin kanji (7)
 *   8-10  MYTHIC    狐 rubah: bulan, 5/7/9 ekor, topeng kitsune, api rubah
 *   11-13 LEGENDARY 龍 naga: matahari terbit, naga 3D (13: dua naga), petir, sakura, MEGA BOOM
 *
 * Koordinat: q = v * span + (0, lift). 1.0 = jari-jari bingkai, pusat foto di (0,0), y ke atas.
 */

export const SPAN = 2.3;
export const LIFT = 0.1;
export const MAX_TIER = 13;

const SURGE_P = 6.4;
const SURGE_AT = 0.5;

export type Layer = "back" | "front";

export type RenderState = {
  tier: number;
  /** Tiga warna 0..1: utama, aksen, panas. */
  colors: number[][];
  /** Detik animasi. */
  time: number;
  /** 0..2 */
  power: number;
  compact: boolean;
  /** Jari-jari dalam cincin bingkai (0.8..0.99). 0 = tanpa cincin. */
  inner: number;
  span?: number;
  lift?: number;
  /** Kosongkan seluruh isi lingkaran foto (untuk kanvas tunggal di atas avatar). */
  hollow?: boolean;
};

// ───────────────────────────── GLSL bersama ─────────────────────────────

const GLYPHS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン電脳夜街光魂鬼狐龍刃零神影闇雷武力新";
const CELL = 96;

const COMMON = `
precision highp float;
precision highp int;
uniform vec3 C1, C2, C3;
uniform float T, tier, span, lift, ring, boom, su, mega, lite, front, px;
#define PI 3.14159265359
#define TAU 6.28318530718
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return 0.57*noise(p) + 0.29*noise(p*2.03+7.1) + 0.14*noise(p*4.1+3.3); }
float sq(float x){ return x*x; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float wrapA(float a){ return mod(a + PI, TAU) - PI; }
float fill(float d){ return 1.0 - smoothstep(-px, px, d); }
float neon(float d, float w){ w = max(w, px*0.75); float x = abs(d)/w; return exp(-x*x) + 0.2*exp(-x/5.0); }
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p-a, ba = b-a; return length(pa - ba*clamp(dot(pa,ba)/dot(ba,ba), 0.0, 1.0)); }
// akumulator premultiplied
vec3 acc = vec3(0.0); float cov = 0.0;
void solid(vec3 c, float k){ k = clamp(k, 0.0, 1.0); acc = mix(acc, c, k); cov = mix(cov, 1.0, k); }
void light(vec3 c){ acc += c; }
`;

/** Buat fungsi SDF poligon dengan titik konstan. */
function poly(name: string, pts: number[][]) {
  const n = pts.length;
  const list = pts.map(([x, y]) => `vec2(${x.toFixed(3)},${y.toFixed(3)})`).join(",");
  return `float ${name}(vec2 p){
    const vec2 v[${n}] = vec2[${n}](${list});
    float d = dot(p-v[0], p-v[0]), s = 1.0;
    for (int i = 0, j = ${n - 1}; i < ${n}; j = i, i++) {
      vec2 e = v[j]-v[i], w = p-v[i];
      vec2 b = w - e*clamp(dot(w,e)/dot(e,e), 0.0, 1.0);
      d = min(d, dot(b,b));
      bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x*w.y > e.y*w.x);
      if (all(c) || all(not(c))) s = -s;
    }
    return s*sqrt(d);
  }`;
}

const FULL_VS = `#version 300 es
out vec2 v;
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); v = p*2.0-1.0; gl_Position = vec4(v, 0.0, 1.0); }`;

// ───────────────────────────── SCENE ─────────────────────────────

const SCENE_FS = `#version 300 es
${COMMON}
uniform sampler2D atlas;
in vec2 v; out vec4 o;

float glyph(float idx, vec2 lp, float W){
  if (lp.x < 0.0 || lp.x > 1.0 || lp.y < 0.0 || lp.y > 1.0) return 0.0;
  float lod = clamp(log2(${CELL.toFixed(1)} / max(W/px, 1.0)), 0.0, 5.0);
  vec2 cell = vec2(mod(idx, 8.0), floor(idx/8.0));
  return textureLod(atlas, (cell + vec2(lp.x, 1.0-lp.y))/8.0, lod).a;
}

${poly("maskShape", [[-0.25, 0.36], [0.3, 0.42], [0.7, 1.0], [0.84, 0.38], [0.82, -0.08], [0.5, -0.46], [0.2, -0.82], [0, -0.92], [-0.25, -0.9]])}

void rain(vec2 p, float r, float amt){
  float zone = smoothstep(1.02, 1.3, r) * (1.0 - smoothstep(1.7, 2.2, r));
  if (zone < 0.01) return;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float cols = 12.0 + fi*9.0;
    float x = (p.x + p.y*0.2)*cols + fi*5.3;
    float id = floor(x), fx = fract(x) - 0.5;
    float h = hash(vec2(id, 3.0+fi));
    float y = p.y*0.8 + T*(1.5 + h*1.6 + fi*0.5) + h*17.0;
    float on = step(1.0-amt, hash(vec2(id, floor(y))));
    float streak = max(0.0, 1.0 - fract(y)/0.45) * smoothstep(0.0, 0.03, fract(y));
    light(mix(C1, vec3(1.0), 0.3) * streak * exp(-sq(fx/0.07)) * on * zone * (0.7 - 0.25*fi));
  }
}

// 1-4: enso, goresan kuas neon yang berputar
void enso(vec2 p, float r, float a){
  float u = fract((a - T*0.45)/TAU);
  float body = smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.5, 0.93, u));
  if (body < 0.001) return;
  float w = 0.085 * body * (0.7 + 0.6*noise(vec2(u*16.0, 2.0)));
  float d = r - (1.19 + 0.018*sin(a*3.0 + T));
  float bristle = noise(vec2(u*22.0, d*120.0));
  float ink = fill(abs(d) - w) * smoothstep(0.12, 0.6, bristle + (0.6-u));
  vec3 col = mix(C1, C2, smoothstep(0.1, 0.8, u));
  light(col*ink*1.25 + col*exp(-abs(d)/0.07)*0.22*body);
  light(vec3(1.0)*neon(length(vec2(wrapA((u-0.015)*TAU)*r, d)), 0.028)*0.7);
}

// 3-4: payung janome di belakang foto
void wagasa(vec2 p, float r, float a){
  float aa = a + T*0.14;
  float R = 1.7 - 0.06*(1.0 - abs(sin(aa*14.0)));
  float d = r - R, ins = fill(d);
  if (d < 0.0) {
    solid(vec3(0.012, 0.016, 0.052) + C1*0.07*smoothstep(1.0, 1.7, r), ins*0.93);
    float band = fill(abs(r-1.37) - 0.11);
    solid(C2*0.3, band*0.85);
    float rib = abs(sin(aa*14.0))/14.0*r;
    light(C3 * exp(-sq(rib/0.007)) * 0.38 * ins);
    float sweep = pow(max(0.0, cos(a - T*0.9)), 24.0);
    light(mix(C1, vec3(1.0), 0.4) * sweep * 0.22 * ins);
  }
  light(C1*neon(d, 0.013)*1.1);
  light(C2*(neon(r-1.48, 0.006) + neon(r-1.26, 0.006))*0.65);
}

// 5-7: torii neon
void torii(vec2 p){
  float ax = abs(p.x);
  float pil = sdBox(vec2(ax - 1.4 - (1.4-p.y)*0.018, p.y + 0.22), vec2(0.078, 1.62));
  float top = sdBox(vec2(p.x, p.y - 1.55 - 0.16*pow(min(ax/1.95, 1.0), 3.0)), vec2(1.95, 0.085));
  float sub = sdBox(vec2(p.x, p.y - 1.40), vec2(1.72, 0.038));
  float nuki = sdBox(vec2(p.x, p.y - 1.08), vec2(1.66, 0.055));
  float plq = sdBox(vec2(p.x, p.y - 1.24), vec2(0.13, 0.155));
  float d = min(min(pil, top), min(sub, min(nuki, plq)));
  float fadeY = smoothstep(-1.9, -0.9, p.y);
  float flick = 0.92 + 0.08*step(0.08, hash(vec2(floor(T*11.0), 4.0)));
  solid(vec3(0.04, 0.008, 0.035) + C2*0.09, fill(d)*fadeY);
  float scan = step(0.55, fract(p.y*13.0 - T*1.6));
  light(C2*neon(d, 0.012)*1.15*fadeY*flick + C2*fill(d)*scan*0.13*fadeY);
  if (plq < 0.0) light(mix(C3, vec3(1.0), 0.3) * glyph(51.0, (p - vec2(0.0, 1.24))/0.26 + 0.5, 0.26) * 1.2);
}

// 6-7: dua katana bersilang
void katana(vec2 p, float s){
  vec2 dir = normalize(vec2(s*0.66, 0.75));
  float u = dot(p, dir);
  float w = dot(p, vec2(-dir.y, dir.x))*s - 0.028*u*u + 0.02;
  if (abs(w) > 0.3 || u < -2.2 || u > 2.25) return;
  float hw = 0.062*(1.0 - 0.85*smoothstep(1.82, 2.14, u));
  float blade = max(abs(w) - hw, max(-1.3-u, u-2.14));
  solid(mix(vec3(0.13, 0.17, 0.3), vec3(0.62, 0.74, 0.95), smoothstep(-0.02, 0.02, w)), fill(blade));
  float hamon = w - 0.014 - 0.011*sin(u*27.0) - 0.006*sin(u*63.0);
  light(vec3(0.8, 0.9, 1.0)*neon(hamon, 0.004)*0.45*fill(blade));
  light(C1*neon(blade, 0.008)*0.85);
  float glint = exp(-sq((u - (mod(T*2.2 + s*1.5, 7.0) - 2.0))/0.1));
  light(vec3(1.0)*glint*fill(blade - 0.01)*1.6);
  // tsuba
  float tsuba = sdBox(vec2(u+1.34, w), vec2(0.038, 0.155)) - 0.012;
  solid(C3*0.45, fill(tsuba)); light(C3*neon(tsuba, 0.007)*0.9);
  // tsuka berbalut ito
  float hilt = max(abs(w) - 0.062, max(-2.07-u, u+1.39));
  solid(vec3(0.03, 0.02, 0.06), fill(hilt));
  float wrap = step(0.34, abs(fract(u*9.0 + w*5.5) - 0.5)) + step(0.34, abs(fract(u*9.0 - w*5.5) - 0.5));
  light(C2*min(wrap, 1.0)*fill(hilt)*0.75 + C2*neon(hilt, 0.006)*0.6);
  float cap = sdBox(vec2(u+2.11, w), vec2(0.035, 0.075)) - 0.008;
  solid(C3*0.5, fill(cap)); light(C3*neon(cap, 0.006)*0.7);
}

// 8-10: bulan neon dengan awan kumo
void moon(vec2 p){
  vec2 c = p - vec2(0.0, 0.42);
  float rm = length(c), R = 1.46, d = rm - R;
  if (d < 0.0) {
    vec3 col = mix(C1, C2, clamp(c.y/R*0.5 + 0.5, 0.0, 1.0));
    float tex = fbm(c*2.6 + 4.0);
    solid(col*(0.09 + 0.3*smoothstep(0.35, 0.8, tex)) * (0.45 + 0.75*smoothstep(0.5, R, rm)), fill(d)*0.92);
  }
  light(mix(C2, vec3(1.0), 0.3)*neon(d, 0.013)*0.95 + C2*exp(-max(d, 0.0)*7.0)*step(0.0, d)*0.28);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float side = mod(fi, 2.0)*2.0 - 1.0;
    vec2 k = p - vec2(side*(1.38 + 0.14*sin(T*0.35 + fi*2.0)), -0.55 + fi*0.56);
    float cl = min(sdSeg(k, vec2(-0.45, 0), vec2(0.45, 0)) - 0.058, sdSeg(k, vec2(-0.12*side - 0.2, 0.09), vec2(-0.12*side + 0.2, 0.09)) - 0.052);
    solid(vec3(0.025, 0.014, 0.06), fill(cl)*0.96);
    light(C1*neon(cl, 0.007)*0.75);
  }
}

// 11-13: matahari terbit bergaris + sinar asahi
void sun(vec2 p, float r, float a){
  vec2 c = p - vec2(0.0, 0.2);
  float rs = length(c), R = 1.56 + 0.05*boom, d = rs - R;
  float y = clamp((c.y + R)/(2.0*R), 0.0, 1.0);
  if (d < 0.02) {
    float gap = y < 0.68 ? step(fract(y*17.0 - T*0.45), mix(0.62, 0.04, y/0.68)) : 0.0;
    vec3 col = mix(C2, C3, y);
    solid(col*(0.24 + 0.2*boom)*(0.55 + 0.5*smoothstep(0.7, R, rs)), fill(d)*(1.0-gap)*0.94);
  }
  light(C3*neon(d, 0.01)*0.65*smoothstep(0.3, 0.6, y));
  float zone = smoothstep(1.62, 1.72, r) * (1.0 - smoothstep(1.9, 2.25, r));
  float wedge = 1.0 - smoothstep(0.34, 0.5, abs(fract(a/TAU*20.0 + T*0.06) - 0.5)*2.0);
  light(mix(C2, C3, 0.6)*wedge*zone*(0.13 + 0.3*boom));
}

void kanjiRing(float r, float a, float R0, float speed){
  float H = 0.14;
  float rr = (r - R0)/H + 0.5;
  if (rr < -0.3 || rr > 1.3) return;
  float N = floor(TAU*R0/(H*1.3));
  float x = -a/TAU*N + T*speed;
  float id = mod(floor(x), N);
  float gi = floor(hash(vec2(id, floor(T*0.5 + hash(vec2(id, 1.0))*7.0)))*64.0);
  float g = glyph(gi, vec2((fract(x)-0.5)*1.3 + 0.5, rr), H);
  float sweep = pow(0.5 + 0.5*cos(a - T*1.2), 6.0);
  light(mix(mix(C1, C2, step(0.5, hash(vec2(id, 9.0)))), vec3(1.0), 0.2 + 0.6*sweep) * g * (0.4 + 0.9*sweep + boom));
  light(C1*(neon(r - R0 + H*0.68, 0.003) + neon(r - R0 - H*0.68, 0.003)*step(0.4, fract(a*14.0 + T)))*0.38);
}

void hudRing(float r, float a, float R, float segs, float duty, float spin, vec3 col, float w){
  float on = step(fract((a + spin)*segs/TAU), duty);
  float run = pow(0.5 + 0.5*cos(a + spin*4.0), 14.0);
  light(col*neon(r - R, w)*on*(0.38 + 0.9*run));
}

// gelombang kejut + grid heksagon yang tersingkap
void shock(vec2 p, float r){
  if (su <= 0.0 || su > 1.5) return;
  float rw = 1.0 + su*1.9, w = 0.018 + 0.05*su, e = exp(-su*2.0)*(0.45 + boom);
  vec3 ringc = vec3(exp(-sq((r-rw-0.035)/w)), exp(-sq((r-rw)/w)), exp(-sq((r-rw+0.035)/w)));
  light(mix(C1, vec3(1.0), 0.45)*ringc*e*0.95);
  if (lite > 0.5 || tier < 4.5) return;
  float band = exp(-sq((r - rw + 0.2)/0.17));
  if (band < 0.02) return;
  vec2 k = vec2(1.0, 1.7320508), h = k*0.5, u = p*9.0;
  vec2 g1 = mod(u, k) - h, g2 = mod(u - h, k) - h;
  vec2 g = dot(g1,g1) < dot(g2,g2) ? g1 : g2;
  float edge = 0.5 - max(abs(g.x), dot(abs(g), vec2(0.5, 0.8660254)));
  light(mix(C1, C2, 0.5 + 0.5*sin(u.y*0.3))*(1.0 - smoothstep(0.0, 0.09, edge))*band*e*0.9);
}

void lightning(float r, float a){
  if (r < 1.0 || r > 2.2) return;
  float fr = floor(T*15.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float on = step(0.82 - 0.5*min(boom, 1.0), hash(vec2(fr, fi+20.0)));
    if (on < 0.5) continue;
    float a0 = hash(vec2(fr, fi*7.0+1.0))*TAU;
    float jit = (noise(vec2(r*9.0 + fi*3.0, fr)) - 0.5)*0.8*(r-0.98) + (noise(vec2(r*27.0, fr+fi)) - 0.5)*0.14;
    float d = abs(wrapA(a - a0 + jit))*r;
    light(mix(C1, vec3(1.0), 0.55)*neon(d, 0.007)*smoothstep(1.0, 1.08, r)*(1.0 - smoothstep(1.4, 2.1, r))*(0.4 + boom));
  }
}

// cincin bingkai (lapisan depan)
void frameRing(vec2 p, float r, float a){
  float lo = ring, hi = 1.035, mid = (lo+hi)*0.5, hw = (hi-lo)*0.5;
  float d = abs(r - mid) - hw;
  float n = (r - mid)/hw;
  solid(mix(vec3(0.02, 0.025, 0.07), vec3(0.1, 0.12, 0.24), 0.5 + 0.5*sin(a*2.0 - 0.8)), fill(d));
  float inside = fill(d);
  float segs = tier < 4.5 ? 24.0 : (tier < 7.5 ? 36.0 : (tier < 10.5 ? 45.0 : 60.0));
  float cell = fract(a/TAU*segs - T*0.25);
  float run1 = pow(0.5 + 0.5*cos(a - T*1.7), 10.0);
  float run2 = pow(0.5 + 0.5*cos(a + T*1.15 + 2.4), 16.0);
  float blk = step(0.18, cell)*step(abs(n), 0.42);
  if (tier > 4.5 && tier < 7.5) blk = step(0.45, fract(a/TAU*segs + abs(n)*0.45 - T*0.5))*step(abs(n), 0.5);
  light(mix(C1, C2, 0.5 + 0.5*sin(a*3.0 + T)) * blk * inside * (0.16 + 1.1*run1 + 0.8*run2));
  light(mix(C1, vec3(1.0), 0.25)*neon(r - hi, 0.006)*(0.75 + 0.6*run1 + boom*0.5));
  light(C2*neon(r - lo - 0.006, 0.005)*(0.6 + 0.6*run2));
  if (tier > 10.5) light(C3*neon(r - hi - 0.022, 0.003)*0.8);
  light(C1*exp(-max(r-hi, 0.0)*26.0)*step(hi, r)*(0.22 + 0.4*boom));
  // empat pengunci di diagonal
  if (tier > 1.5) {
    vec2 q = rot(T*(tier > 8.5 ? 0.12 : 0.0) - PI*0.25)*p;
    q = abs(q); if (q.y > q.x) q = q.yx;
    float lug = sdBox(q - vec2(1.04, 0.0), vec2(0.022, 0.085 - (q.x - 1.04)*0.9));
    solid(vec3(0.04, 0.05, 0.12), fill(lug));
    light(mix(C3, C1, 0.3)*neon(lug, 0.005)*0.85 + C3*neon(sdSeg(q, vec2(1.02, 0.0), vec2(1.06, 0.0)) - 0.004, 0.008)*0.9);
  }
}

// 8-10: topeng kitsune porselen
void kitsune(vec2 p){
  float S = tier > 9.5 ? 0.40 : 0.36;
  vec2 m = (p - vec2(0.0, 1.14 + 0.025*sin(T*1.6)))/S;
  if (abs(m.x) > 1.5 || abs(m.y) > 1.6) return;
  vec2 h = vec2(abs(m.x), m.y);
  float d = maskShape(h)*S;
  light(C1*exp(-max(d, 0.0)*16.0)*step(0.0, d)*0.45);
  if (d > 0.03) return;
  float ins = fill(d);
  float shade = 0.5 + 0.28*smoothstep(-0.9, 0.9, m.y) - 0.16*h.x + 0.08*step(0.0, m.x);
  solid(vec3(0.82, 0.84, 0.98)*shade, ins);
  vec3 ink = C1*0.95;
  // telinga, dahi, pipi
  float ear = maskShape((h - vec2(0.62, 0.6))*2.9 + vec2(0.0, 0.05))*S/2.9;
  solid(ink, fill(ear)*ins);
  float brow = (abs(m.x)*2.4 + abs(m.y - 0.14)) - 0.3;
  solid(ink, fill(brow*S*0.4)*ins);
  float cheek = min(sdSeg(h, vec2(0.44, -0.24), vec2(0.82, -0.02)), sdSeg(h, vec2(0.4, -0.4), vec2(0.66, -0.3))) - 0.033;
  solid(ink, fill(cheek*S)*ins);
  // mata sipit menyala
  vec2 e = rot(-0.42)*(h - vec2(0.36, -0.03));
  float eye = (length(e/vec2(0.23, 0.085)) - 1.0)*0.085;
  solid(ink, fill((eye - 0.045)*S)*ins);
  solid(vec3(0.02, 0.01, 0.05), fill(eye*S)*ins);
  light(mix(C3, vec3(1.0), 0.2)*fill((length(e/vec2(0.15, 0.03)) - 1.0)*0.03*S)*(1.5 + boom));
  float nose = length((m - vec2(0.0, -0.74))/vec2(1.4, 1.0)) - 0.07;
  solid(vec3(0.05, 0.02, 0.08), fill(nose*S)*ins);
  light(mix(C2, vec3(1.0), 0.2)*neon(d, 0.007)*0.9);
}

// tebasan iai (epic ke atas), sangat singkat saat BOOM
void slash(vec2 p, float ang, float off, float delay){
  float s = su - delay;
  if (s <= 0.0 || s > 0.55) return;
  vec2 dir = vec2(cos(ang), sin(ang));
  float u = dot(p, dir), w = dot(p, vec2(-dir.y, dir.x)) - off;
  float head = -2.1 + s*30.0;
  float taper = max(0.0, 1.0 - sq(u/2.05));
  float fade = 1.0 - smoothstep(0.12, 0.55, s);
  float vis = step(u, head)*taper*fade;
  light(vec3(1.0)*neon(w, 0.016*taper*fade)*vis*1.7);
  light(C1*exp(-abs(w)/0.05)*vis*0.45);
}

void main(){
  vec2 p = v*span + vec2(0.0, lift);
  float r = length(p), a = atan(p.y, p.x);

  if (front < 0.5) {
    if (r < 0.86) { o = vec4(0.0); return; }
    solid(vec3(0.01, 0.01, 0.042), (1.0 - smoothstep(1.02, 1.95, r))*(0.3 + 0.022*tier));
    if (tier < 4.5) {
      rain(p, r, 0.3 + 0.07*tier);
      if (tier > 2.5) wagasa(p, r, a);
      if (tier < 2.5 || tier > 3.5) enso(p, r, a); else enso(p*0.96, r*0.96, a);
      if (tier > 1.5) {
        hudRing(r, a, 1.34, 5.0, 0.62, T*0.3, C2, 0.006);
        hudRing(r, a, 1.40, 60.0, 0.4, -T*0.15, C1, 0.004);
      }
    } else if (tier < 7.5) {
      rain(p, r, 0.3);
      torii(p);
      if (tier > 5.5) { katana(p, -1.0); katana(p, 1.0); }
      hudRing(r, a, 1.13, 3.0, 0.72, T*0.42, C1, 0.007);
      hudRing(r, a, 1.21, 48.0, 0.45, -T*0.2, C2, 0.005);
      if (tier > 6.5 && lite < 0.5) kanjiRing(r, a, 1.92, 1.5);
    } else if (tier < 10.5) {
      moon(p);
      rain(p, r, 0.16);
    } else {
      sun(p, r, a);
      hudRing(r, a, 1.12, 36.0, 0.6, T*0.25, C1, 0.005);
      if (lite < 0.5) kanjiRing(r, a, 1.93, tier > 12.5 ? 2.2 : 1.4);
      if (tier > 11.5 && lite < 0.5) lightning(r, a);
    }
    shock(p, r);
  } else {
    if (ring > 0.01) frameRing(p, r, a);
    if (tier > 7.5 && tier < 10.5) kitsune(p);
    if (tier > 4.5 && tier < 10.5) {
      float cyc = floor(T/${SURGE_P.toFixed(1)});
      float ang = 0.5 + 0.3*hash(vec2(cyc, 2.0)) + (mod(cyc, 2.0) < 1.0 ? 0.0 : 1.9);
      slash(p, ang, -0.12, 0.0);
      if (tier > 6.5) slash(p, ang + 1.75, 0.16, 0.11);
    }
  }
  o = vec4(acc, cov);
}`;

// ───────────────────────────── RIBBON (naga, ekor, jejak) ─────────────────────────────

const PATHS = `
uniform float count;
// xy = posisi layar, z = kedalaman (+ di depan foto)
vec3 dragonPath(float s, float k){
  float dir = k < 0.5 ? 1.0 : -1.0;
  float th = dir*(T*0.95 - s*4.9) + k*3.5 + 0.9;
  float R = 1.36 + 0.16*k + 0.085*sin(s*16.0 - T*4.2);
  vec2 xy = vec2(R*cos(th), 0.2 - 1.04*sin(th) + 0.07*sin(s*21.0 - T*5.0));
  float z = R*sin(th);
  return vec3(rot(dir*0.3)*xy/(1.0 - z*0.075), z);
}
`;

const RIB_SEG = 150;

const RIB_VS = `#version 300 es
${COMMON}
${PATHS}
uniform float kind;
out vec2 uvq; out float vz; flat out float vi;

vec3 tailPath(float s, float i){
  float q = count > 1.0 ? i/(count-1.0) - 0.5 : 0.0;
  float len = 1.98 + 0.16*sin(i*2.7) - 0.25*abs(q);
  float ang = PI*0.5 + q*4.35 + 0.42*sin(T*1.5 + i*1.9 - s*3.4)*s - q*1.35*s*s;
  return vec3(vec2(0.0, -0.12) + vec2(cos(ang), sin(ang))*len*s, -1.0);
}
vec3 trailPath(float s, float i){
  float dir = mod(i, 2.0) < 0.5 ? 1.0 : -1.0;
  float th = dir*(T*(1.5 + 0.3*i) - s*2.7) + i*2.2;
  float R = 1.52 + 0.14*i;
  float z = R*sin(th);
  return vec3(rot((i - 1.0)*0.55)*vec2(R*cos(th), -(1.08 + 0.05*i)*sin(th))/(1.0 - z*0.04), z);
}
vec3 path(float s, float i){
  if (kind < 0.5) return dragonPath(s, i);
  if (kind < 1.5) return tailPath(s, i);
  return trailPath(s, i);
}

void main(){
  float s = float(gl_VertexID/2)/float(${RIB_SEG});
  float side = float(gl_VertexID%2)*2.0 - 1.0;
  float i = float(gl_InstanceID);
  // ekor: gambar dari luar ke dalam supaya tumpang tindihnya simetris
  if (kind > 0.5 && kind < 1.5) i = gl_InstanceID%2 == 0 ? float(gl_InstanceID/2) : count - 1.0 - float(gl_InstanceID/2);
  // naga & jejak: digambar dari ekor ke kepala
  float sp = (kind > 0.5 && kind < 1.5) ? s : 1.0 - s;
  vec3 P = path(sp, i);
  vec2 tg = normalize(path(sp + 0.004, i).xy - path(sp - 0.004, i).xy);
  vec2 n = vec2(-tg.y, tg.x);
  float w, ext;
  if (kind < 0.5) {
    if (dot(n, P.xy - vec2(0.0, 0.15)) < 0.0) n = -n;
    w = (0.014 + 0.135*pow(1.0 - sp, 0.6)*(0.72 + 0.28*smoothstep(0.0, 0.1, sp)))*(1.0 + P.z*0.1);
    ext = 2.4;
  } else if (kind < 1.5) {
    w = 0.025 + 0.215*pow(sin(PI*clamp(sp*0.88 + 0.06, 0.0, 1.0)), 1.6);
    ext = 1.7;
  } else {
    w = 0.028*(1.0 - sp*0.7);
    ext = 3.0;
  }
  vec2 pos = P.xy + n*side*w*ext;
  uvq = vec2(sp, side*ext); vz = P.z; vi = i;
  gl_Position = vec4((pos - vec2(0.0, lift))/span, 0.0, 1.0);
}`;

const RIB_FS = `#version 300 es
${COMMON}
uniform float kind, count;
in vec2 uvq; in float vz; flat in float vi; out vec4 o;

void main(){
  if ((front > 0.5) != (vz > 0.0)) discard;
  float s = uvq.x, y = uvq.y, ay = abs(y);
  if (kind < 0.5) {
    vec3 main_ = vi < 0.5 ? C1 : C2, alt = vi < 0.5 ? C2 : C1;
    float depth = 0.72 + 0.28*smoothstep(-1.4, 1.4, vz);
    float aa = 0.09;
    // sirip punggung
    float tooth = fract(s*30.0 + max(y - 1.0, 0.0)*0.28);
    float finH = 1.0 + 0.95*pow(1.0 - tooth, 1.5)*step(0.04, s)*(1.0 - 0.4*s);
    float fin = step(0.8, y)*(1.0 - smoothstep(finH - aa*2.0, finH, y));
    solid(mix(alt*0.55, C3*1.5, smoothstep(1.2, 1.9, y)), fin);
    // badan silinder berlapis zirah
    float body = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, ay);
    float nz = sqrt(max(0.0, 1.0 - y*y));
    float plate = fract(s*44.0 - ay*ay*0.55);
    vec3 base = vec3(0.015, 0.022, 0.06) + main_*(0.05 + 0.3*nz*nz)*(0.55 + 0.45*plate);
    solid(base*depth, body);
    float seam = 1.0 - smoothstep(0.0, 0.16, plate);
    light(main_*seam*body*(0.55 + 0.45*nz)*depth);
    light(mix(main_, vec3(1.0), 0.35)*pow(1.0 - nz, 2.0)*body*1.0*depth);
    // perut bercahaya
    float belly = body*smoothstep(-0.3, -0.55, y)*step(0.35, fract(s*88.0));
    light(C3*belly*0.6*depth);
    // jalur energi di tulang belakang
    float pulse = pow(0.5 + 0.5*sin(s*24.0 + T*9.0), 6.0);
    light(mix(alt, vec3(1.0), 0.4)*exp(-sq((y - 0.34)/0.09))*body*(0.45 + 1.7*pulse)*depth);
    light(main_*exp(-max(ay - 1.0, 0.0)*2.6)*(1.0 - body)*0.2*smoothstep(2.4, 1.6, ay));
    // api di ujung ekor
    float tip = smoothstep(0.86, 1.0, s);
    float fl = noise(vec2(s*40.0 - T*10.0, y*2.0));
    light(mix(alt, C3, fl)*tip*smoothstep(2.3, 0.0, ay + fl)*2.2);
  } else if (kind < 1.5) {
    float n = fbm(vec2(s*6.5 - T*2.3, y*1.7 + vi*7.0));
    float edge = 1.0 - ay - (n - 0.5)*0.9*smoothstep(0.15, 1.0, s);
    float body = smoothstep(-0.06, 0.12, edge);
    float appear = smoothstep(0.06, 0.34, s);
    float tip = smoothstep(0.62, 0.95, s);
    float strand = pow(0.5 + 0.5*sin(y*11.0 + n*5.0 + s*3.0), 5.0);
    vec3 base = mix(C1*0.14, C1*0.5, s);
    base = mix(base, mix(C2, C3, 0.6)*0.85, tip);
    solid(base, body*appear*0.93);
    vec3 rimc = mix(C1, C2, smoothstep(0.25, 0.8, s));
    light(rimc*exp(-sq(edge/0.11))*appear*1.15);
    light(mix(C2, vec3(1.0), 0.2)*strand*body*appear*0.3*(1.0 - tip));
    light(C1*exp(-max(-edge, 0.0)*4.0)*(1.0 - body)*appear*0.22*smoothstep(1.7, 1.0, ay));
  } else {
    vec3 col = vi < 0.5 ? C1 : (vi < 1.5 ? C2 : C3);
    float tail = pow(1.0 - s, 1.8);
    float core = exp(-sq(y/0.55));
    light(col*(core + 0.18*exp(-ay*1.4)*smoothstep(3.0, 2.0, ay))*tail*1.5);
    light(vec3(1.0)*core*exp(-s*38.0)*2.0);
  }
  o = vec4(acc, cov);
}`;

// ───────────────────────────── KEPALA NAGA ─────────────────────────────

const HEAD_VS = `#version 300 es
${COMMON}
${PATHS}
out vec2 l; out float vz; flat out float vi;
void main(){
  float i = float(gl_InstanceID);
  vec3 H = dragonPath(0.0, i);
  vec2 f = normalize(dragonPath(-0.012, i).xy - dragonPath(0.012, i).xy);
  vec2 up = vec2(-f.y, f.x);
  if (dot(up, H.xy - vec2(0.0, 0.15)) < 0.0) up = -up;
  float S = 0.37*(1.0 + H.z*0.1);
  vec2 c = vec2(gl_VertexID&1, (gl_VertexID>>1)&1);
  l = mix(vec2(-1.8, -1.3), vec2(2.9, 1.6), c);
  vz = H.z; vi = i;
  vec2 pos = H.xy + (f*l.x + up*l.y)*S;
  gl_Position = vec4((pos - vec2(0.0, lift))/span, 0.0, 1.0);
}`;

const HEAD_FS = `#version 300 es
${COMMON}
in vec2 l; in float vz; flat in float vi; out vec4 o;

${poly("upperJaw", [[-0.62, 0.3], [-0.28, 0.54], [0.12, 0.56], [0.34, 0.34], [0.82, 0.3], [1.08, 0.46], [1.24, 0.16], [1.04, 0.0], [0.34, -0.02], [-0.02, -0.12], [-0.62, -0.18]])}
${poly("lowerJaw", [[-0.52, -0.16], [0.0, -0.2], [0.5, -0.38], [1.02, -0.5], [0.9, -0.66], [0.2, -0.62], [-0.55, -0.4]])}

float horn(vec2 p, vec2 a, vec2 b, float wa, float wb){
  vec2 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0.0, 1.0);
  return length(pa - ba*h) - mix(wa, wb, h);
}

void main(){
  if ((front > 0.5) != (vz > 0.0)) discard;
  float S = 0.37*(1.0 + vz*0.1);
  float aa = px/S;
  vec3 main_ = vi < 0.5 ? C1 : C2, alt = vi < 0.5 ? C2 : C1;
  vec2 p = l;

  // surai api di tengkuk
  if (p.x < 0.0 && p.x > -1.75) {
    float n = fbm(vec2(p.x*3.0 + T*5.0, p.y*3.5));
    float mane = smoothstep(0.62, 0.0, abs(p.y - 0.12) - 0.28 + (-p.x)*0.2 + (n - 0.5)*0.9) * smoothstep(-1.75, -0.7, p.x) * smoothstep(0.0, -0.35, p.x);
    solid(mix(alt, C3, n*n)*0.7, mane*0.8);
  }
  // tanduk
  float hn = min(horn(p, vec2(-0.12, 0.46), vec2(-0.82, 0.84), 0.12, 0.07), horn(p, vec2(-0.82, 0.84), vec2(-1.46, 0.86), 0.07, 0.008));
  hn = min(hn, horn(p, vec2(-0.72, 0.8), vec2(-0.96, 1.22), 0.06, 0.008));
  hn = min(hn, horn(p, vec2(0.98, 0.34), vec2(1.02, 0.72), 0.06, 0.006));
  solid(C3*0.75, 1.0 - smoothstep(-aa, aa, hn));
  light(C3*exp(-sq(hn/0.04))*0.8);

  float u = upperJaw(p), j = lowerJaw(p);
  // rongga mulut menyala
  float maw = max(sdSeg(p, vec2(0.0, -0.17), vec2(0.82, -0.24)) - 0.17, -min(u, j));
  solid(mix(alt, C3, 0.4)*(0.35 + 1.2*boom), 1.0 - smoothstep(-aa, aa, maw));
  // taring
  float fang = min(horn(p, vec2(0.9, 0.02), vec2(0.86, -0.3), 0.065, 0.004), horn(p, vec2(0.52, 0.0), vec2(0.5, -0.2), 0.05, 0.004));
  fang = min(fang, horn(p, vec2(0.76, -0.45), vec2(0.8, -0.2), 0.05, 0.004));
  solid(vec3(0.95, 0.97, 1.0), 1.0 - smoothstep(-aa, aa, fang));

  float d = min(u, j);
  float k = 1.0 - smoothstep(-aa, aa, d);
  vec3 armor = vec3(0.015, 0.02, 0.055) + main_*(0.1 + 0.55*smoothstep(-0.5, 0.55, p.y));
  // pelat rahang dan moncong lebih gelap
  armor *= 1.0 - 0.5*smoothstep(0.05, -0.02, sdSeg(p, vec2(-0.25, 0.12), vec2(0.9, 0.1)) - 0.11);
  solid(armor, k);
  // garis panel mecha
  float pn = min(sdSeg(p, vec2(-0.3, 0.34), vec2(0.36, 0.14)), sdSeg(p, vec2(0.36, 0.14), vec2(1.06, 0.16)));
  pn = min(pn, sdSeg(p, vec2(-0.35, 0.3), vec2(-0.2, -0.08)));
  pn = min(pn, sdSeg(p, vec2(-0.3, -0.34), vec2(0.82, -0.55)));
  light(mix(main_, vec3(1.0), 0.3)*exp(-sq(pn/0.018))*k*0.6);
  light(mix(main_, vec3(1.0), 0.45)*exp(-sq(d/0.032))*0.75);
  light(main_*exp(-max(d, 0.0)*5.0)*step(0.0, d)*0.18*smoothstep(1.7, 1.0, abs(p.x)));

  // mata
  vec2 e = rot(-0.3)*(p - vec2(0.12, 0.3));
  float eye = abs(e.x)*0.55 + abs(e.y) - 0.085;
  solid(vec3(1.0, 0.95, 0.85)*1.6, 1.0 - smoothstep(-aa, aa, eye));
  light(C3*exp(-max(eye, 0.0)*11.0)*(0.8 + boom));
  light(C3*exp(-sq(e.y/0.025))*exp(-abs(e.x + 0.35)*3.5)*step(e.x, 0.0)*0.8);

  // kumis panjang berombak
  float wx = clamp(1.05 - p.x, 0.0, 2.6);
  for (int n = 0; n < 2; n++) {
    float sg = n == 0 ? 1.0 : -1.0;
    float wy = 0.1 + sg*wx*0.36 + 0.14*wx*sin(wx*3.8 - T*7.0 + sg);
    float line = exp(-sq((p.y - wy)/0.03))*smoothstep(0.0, 0.15, wx)*(1.0 - smoothstep(1.5, 2.5, wx));
    light(mix(alt, vec3(1.0), 0.4)*line*0.9);
  }
  // napas api saat MEGA BOOM
  if (mega > 0.5 && su > 0.0 && su < 1.3 && p.x > 0.9) {
    float f = p.x - 1.0;
    float n = fbm(vec2(f*4.5 - T*13.0, (p.y + 0.2)*5.0));
    float cone = exp(-sq((p.y + 0.18)/(0.07 + 0.3*max(f, 0.0))))*smoothstep(-0.05, 0.18, f)*(1.0 - smoothstep(0.7, 1.85, f));
    light(mix(vec3(1.0, 0.95, 0.85), alt, smoothstep(0.0, 1.1, f))*cone*(0.25 + 1.5*n)*exp(-su*1.9)*2.0);
  }
  float fade = 1.0 - smoothstep(0.82, 1.0, max(abs(l.x - 0.55)/2.35, abs(l.y - 0.15)/1.45));
  o = vec4(acc, cov)*fade;
}`;

// ───────────────────────────── SPRITE ─────────────────────────────

const SPR_VS = `#version 300 es
${COMMON}
uniform float kind, count;
out vec2 c; out float al; flat out vec3 vc; flat out float seed;
void main(){
  float i = float(gl_InstanceID);
  float h1 = hash(vec2(i, 1.3 + kind)), h2 = hash(vec2(i, 7.1 + kind)), h3 = hash(vec2(i, 13.7 + kind)), h4 = hash(vec2(i, 23.9));
  c = vec2(gl_VertexID&1, (gl_VertexID>>1)&1)*2.0 - 1.0;
  vec2 pos, size; float ang = 0.0, z;
  seed = h4;
  if (kind < 0.5) {          // bara naik
    float y = fract(h2 + T*(0.07 + 0.13*h3));
    pos = vec2((h1-0.5)*3.9 + 0.08*sin(T*2.0 + i), y*4.0 - 1.95);
    size = vec2(0.016, 0.05)*(0.6 + h4);
    z = h3 - 0.78;
    al = smoothstep(0.0, 0.15, y)*(1.0 - smoothstep(0.7, 1.0, y))*(0.6 + 0.4*sin(T*9.0 + i*3.0));
    vc = mix(mix(C1, C2, step(0.5, h4)), vec3(1.0), 0.25);
  } else if (kind < 1.5) {   // kelopak sakura
    float y = fract(h2 - T*(0.08 + 0.06*h3));
    pos = vec2(mod((h1-0.5)*4.2 + T*0.22 + 0.2*sin(T + i), 4.2) - 2.1, y*4.0 - 1.95);
    ang = T*(0.8 + h3*2.0)*(h4 > 0.5 ? 1.0 : -1.0) + h1*6.0;
    size = vec2(0.062, 0.062*(0.3 + 0.7*abs(cos(T*2.0*h3 + i))))*(0.7 + 0.6*h4);
    z = h3 - 0.7;
    al = smoothstep(0.0, 0.12, y)*(1.0 - smoothstep(0.85, 1.0, y));
    vc = mix(vec3(1.0, 0.42, 0.72), vec3(1.0, 0.82, 0.92), h4);
  } else {                   // api rubah (hitodama)
    float th = T*0.75 + i*TAU/count;
    float R = 1.5;
    z = R*sin(th);
    pos = vec2(R*cos(th), -0.48*sin(th) - 0.1 + 0.08*sin(T*2.2 + i*2.0))/(1.0 - z*0.07);
    size = vec2(0.13, 0.21)*(1.0 + z*0.14);
    al = 1.0; vc = mod(i, 2.0) < 0.5 ? C1 : C2;
  }
  float rr = length(pos);
  if (kind < 1.5) al *= (z > 0.0 ? smoothstep(0.88, 1.15, rr) : smoothstep(1.0, 1.15, rr));
  al *= 1.0 - smoothstep(1.85, 2.2, rr);
  if ((front > 0.5) != (z > 0.0)) al = 0.0;
  vec2 q = pos + rot(ang)*(c*size);
  gl_Position = al > 0.001 ? vec4((q - vec2(0.0, lift))/span, 0.0, 1.0) : vec4(2.0, 2.0, 0.0, 1.0);
}`;

const SPR_FS = `#version 300 es
${COMMON}
uniform float kind;
in vec2 c; in float al; flat in vec3 vc; flat in float seed; out vec4 o;
void main(){
  if (kind < 0.5) {
    light(vc*exp(-dot(c, c)*4.5)*1.8*al);
  } else if (kind < 1.5) {
    float e = length(vec2(c.x, c.y*1.55 + 0.0)) - 0.9;
    float notch = 0.34 - abs(c.y)*1.3 - (1.0 - c.x);
    float k = (1.0 - smoothstep(-0.08, 0.08, max(e, notch)));
    solid(vc*(0.55 + 0.35*c.x), k*al*0.95);
    light(vc*exp(-sq(c.y/0.09))*k*al*0.4);
  } else {
    vec2 p = c*vec2(1.25, 1.35) + vec2(0.0, 0.35);
    float n = fbm(vec2(p.x*3.0 + seed*9.0, p.y*2.5 - T*4.5));
    p.x += (n - 0.5)*0.8*smoothstep(0.0, 1.2, p.y);
    float w = p.y > 0.0 ? 0.55*max(0.0, 1.0 - p.y/1.35) : sqrt(max(0.0, 0.3025 - p.y*p.y));
    float d = abs(p.x) - w;
    float body = 1.0 - smoothstep(-0.18, 0.08, d);
    float core = exp(-dot(p - vec2(0.0, 0.02), p - vec2(0.0, 0.02))*14.0);
    float edge = 1.0 - smoothstep(0.75, 1.0, max(abs(c.x), abs(c.y)));
    light((vc*(body*0.8 + exp(-max(d, 0.0)*5.0)*0.18) + vec3(1.0)*core*1.6)*edge*al);
  }
  o = vec4(acc, cov);
}`;

// ───────────────────────────── POST ─────────────────────────────

const BRIGHT_FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D tex; uniform vec2 d;
void main(){
  vec2 u = v*0.5+0.5;
  vec3 c = 0.25*(texture(tex, u+d*vec2(-1,-1)).rgb + texture(tex, u+d*vec2(1,-1)).rgb + texture(tex, u+d*vec2(-1,1)).rgb + texture(tex, u+d*vec2(1,1)).rgb);
  float m = max(c.r, max(c.g, c.b));
  o = vec4(c*smoothstep(0.5, 1.25, m), 1.0);
}`;

const BLUR_FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D tex; uniform vec2 d;
void main(){
  vec2 u = v*0.5+0.5;
  vec3 s = texture(tex, u).rgb*0.227027;
  s += (texture(tex, u+d*1.384615).rgb + texture(tex, u-d*1.384615).rgb)*0.316216;
  s += (texture(tex, u+d*3.230769).rgb + texture(tex, u-d*3.230769).rgb)*0.070270;
  o = vec4(s, 1.0);
}`;

const COMP_FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D scene, b1, b2;
uniform float T, ca, glitch, gain, span, lift, hollow;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){
  vec2 u = v*0.5+0.5;
  float tick = floor(T*20.0), line = floor(u.y*36.0);
  float on = step(0.82, hash(vec2(line, tick)))*glitch;
  u.x += (hash(vec2(line+9.0, tick)) - 0.5)*0.09*on;
  vec2 d = (u-0.5)*(ca + on*0.02);
  vec4 s = texture(scene, u);
  vec4 sr = texture(scene, u-d), sb = texture(scene, u+d);
  vec3 c = vec3(sr.r, s.g, sb.b);
  float a = max(s.a, max(sr.a, sb.a));
  c += texture(b1, u).rgb*0.5 + texture(b2, u).rgb*0.75;
  c *= gain;
  float m = max(c.r, max(c.g, c.b));
  float tm = 1.0 - exp(-m*1.35);
  vec3 col = c*(tm/max(m, 1e-4));
  col = mix(col, vec3(tm), smoothstep(1.3, 3.6, m)*0.7);
  float al = max(a, max(col.r, max(col.g, col.b)));
  float fade = (1.0 - smoothstep(0.9, 1.0, max(abs(v.x), abs(v.y)))) * (1.0 - smoothstep(0.93, 1.06, length(v)));
  if (hollow > 0.5) fade *= smoothstep(0.985, 1.005, length(v*span + vec2(0.0, lift)));
  float dn = (hash(gl_FragCoord.xy) - 0.5)/255.0*step(0.004, al);
  al = clamp(al + dn, 0.0, 1.0)*fade;
  o = vec4(min(max(col + dn, 0.0)*fade, vec3(al)), al);
}`;

// ───────────────────────────── GL ─────────────────────────────

type Prog = { p: WebGLProgram; loc: Map<string, WebGLUniformLocation | null> };
type Tgt = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type Rig = { A: Tgt; Q0: Tgt; Q1: Tgt; E0: Tgt; E1: Tgt };
type Ctx = {
  gl: WebGL2RenderingContext;
  scene: Prog; rib: Prog; head: Prog; spr: Prog; bright: Prog; blur: Prog; comp: Prog;
  atlas: WebGLTexture;
  rigs: Map<number, Rig>;
  hdr: boolean;
};

let ctx: Ctx | null = null;
let failed = false;

function makeProg(gl: WebGL2RenderingContext, vs: string, fs: string): Prog {
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error("shader: " + gl.getShaderInfoLog(sh));
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(p));
  return { p, loc: new Map() };
}

function makeAtlas(gl: WebGL2RenderingContext): WebGLTexture {
  const cv = document.createElement("canvas");
  cv.width = cv.height = CELL * 8;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `700 ${Math.round(CELL * 0.74)}px "Noto Sans JP","Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic","Meiryo","MS Gothic","Noto Sans CJK JP",sans-serif`;
  Array.from(GLYPHS).forEach((ch, i) => c.fillText(ch, ((i % 8) + 0.5) * CELL, (Math.floor(i / 8) + 0.53) * CELL));
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function init(): Ctx | null {
  if (ctx) return ctx.gl.isContextLost() ? null : ctx;
  if (failed) return null;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, depth: false, stencil: false, antialias: false });
  if (!gl) { failed = true; return null; }
  try {
    ctx = {
      gl,
      scene: makeProg(gl, FULL_VS, SCENE_FS),
      rib: makeProg(gl, RIB_VS, RIB_FS),
      head: makeProg(gl, HEAD_VS, HEAD_FS),
      spr: makeProg(gl, SPR_VS, SPR_FS),
      bright: makeProg(gl, FULL_VS, BRIGHT_FS),
      blur: makeProg(gl, FULL_VS, BLUR_FS),
      comp: makeProg(gl, FULL_VS, COMP_FS),
      atlas: makeAtlas(gl),
      rigs: new Map(),
      hdr: !!gl.getExtension("EXT_color_buffer_float"),
    };
  } catch (err) {
    console.warn("[tokyo-engine]", err);
    failed = true;
    return null;
  }
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); ctx = null; });
  return ctx;
}

function makeTarget(c: Ctx, w: number, h: number): Tgt {
  const { gl } = c;
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, c.hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, c.hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { tex, fbo, w, h };
}

function getRig(c: Ctx, size: number): Rig {
  const known = c.rigs.get(size);
  if (known) return known;
  if (c.rigs.size >= 6) {
    const oldest = c.rigs.keys().next().value as number;
    for (const t of Object.values(c.rigs.get(oldest)!)) {
      c.gl.deleteTexture(t.tex);
      c.gl.deleteFramebuffer(t.fbo);
    }
    c.rigs.delete(oldest);
  }
  const q = Math.max(8, size >> 2), e = Math.max(4, size >> 3);
  const rig = { A: makeTarget(c, size, size), Q0: makeTarget(c, q, q), Q1: makeTarget(c, q, q), E0: makeTarget(c, e, e), E1: makeTarget(c, e, e) };
  c.rigs.set(size, rig);
  return rig;
}

function uni(c: Ctx, prog: Prog, name: string) {
  let l = prog.loc.get(name);
  if (l === undefined) {
    l = c.gl.getUniformLocation(prog.p, name);
    prog.loc.set(name, l);
  }
  return l;
}

function set(c: Ctx, prog: Prog, values: Record<string, number | number[]>) {
  c.gl.useProgram(prog.p);
  for (const [k, val] of Object.entries(values)) {
    const l = uni(c, prog, k);
    if (typeof val === "number") c.gl.uniform1f(l, val);
    else if (val.length === 2) c.gl.uniform2f(l, val[0], val[1]);
    else c.gl.uniform3f(l, val[0], val[1], val[2]);
  }
}

// ───────────────────────────── FRAME ─────────────────────────────

/** Fase siklus overdrive: 0.5 detik mengisi, lalu BOOM yang meluruh. */
export function surgeAt(t: number, tier: number) {
  const su = (t % SURGE_P) - SURGE_AT;
  const mega = tier >= 11 && Math.floor(t / SURGE_P) % 2 === 1 ? 1 : 0;
  const boom = su > 0 && tier > 0 ? Math.min(1.5, Math.exp(-su * 3.2) * (0.3 + 0.065 * tier) * (1 + 0.45 * mega)) : 0;
  return { su, mega, boom };
}

/** Gambar satu lapisan ke pojok kiri-atas kanvas bersama. null = WebGL2 tidak tersedia. */
export function renderAura(size: number, s: RenderState, layer: Layer): HTMLCanvasElement | null {
  const c = init();
  if (!c) return null;
  const { gl } = c;
  const out = gl.canvas as HTMLCanvasElement;
  if (out.width < size || out.height < size) out.width = out.height = Math.max(out.width, size);
  const rig = getRig(c, size);
  const span = s.span ?? SPAN;
  const lift = s.lift ?? LIFT;
  const t = s.time % 640;
  const tier = Math.max(0, Math.min(MAX_TIER, Math.round(s.tier)));
  const { su, mega, boom } = surgeAt(t, tier);
  const front = layer === "front" ? 1 : 0;
  const base = {
    C1: s.colors[0], C2: s.colors[1], C3: s.colors[2],
    T: t, tier, span, lift, ring: s.inner, boom, su, mega,
    lite: s.compact ? 1 : 0, front, px: (2 * span) / size,
  };

  gl.bindFramebuffer(gl.FRAMEBUFFER, rig.A.fbo);
  gl.viewport(0, 0, size, size);
  gl.disable(gl.BLEND);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, c.atlas);
  set(c, c.scene, base);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  // geometri dan partikel: "over" premultiplied, jadi cahaya menambah dan benda padat menutupi
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const ribbon = (kind: number, count: number) => {
    set(c, c.rib, { ...base, kind, count });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (RIB_SEG + 1) * 2, count);
  };
  const sprites = (kind: number, count: number) => {
    set(c, c.spr, { ...base, kind, count });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  };

  if (tier >= 8 && tier <= 10 && !front) ribbon(1, 5 + (tier - 8) * 2);
  if (tier === 7 || tier === 10) ribbon(2, 2);
  if (tier >= 11) {
    if (!s.compact) ribbon(2, 3);
    const dragons = tier === 13 ? 2 : 1;
    ribbon(0, dragons);
    set(c, c.head, base);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, dragons);
  }
  if (tier > 0) sprites(0, (s.compact ? 8 : 14) + tier * (s.compact ? 1 : 4));
  if (tier === 4 || tier >= 12) sprites(1, s.compact ? 10 : tier === 4 ? 16 : 30);
  if (tier >= 8 && tier <= 10) sprites(2, 3 + (tier - 8) * 2);
  gl.disable(gl.BLEND);

  const pass = (prog: Prog, to: Tgt, from: Tgt, d: number[]) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo);
    gl.viewport(0, 0, to.w, to.h);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, from.tex);
    set(c, prog, { d });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  pass(c.bright, rig.Q0, rig.A, [1 / size, 1 / size]);
  pass(c.blur, rig.Q1, rig.Q0, [1 / rig.Q0.w, 0]);
  pass(c.blur, rig.Q0, rig.Q1, [0, 1 / rig.Q0.h]);
  pass(c.blur, rig.E0, rig.Q0, [1.5 / rig.Q0.w, 0]);
  pass(c.blur, rig.E1, rig.E0, [0, 1.5 / rig.E0.h]);
  pass(c.blur, rig.E0, rig.E1, [2 / rig.E0.w, 0]);
  pass(c.blur, rig.E1, rig.E0, [0, 2 / rig.E0.h]);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, out.height - size, size, size);
  [rig.A, rig.Q0, rig.E1].forEach((tg, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tg.tex);
  });
  const glitch = tier >= 5 && su > 0 && su < 0.22 ? Math.min(1, boom) : 0;
  set(c, c.comp, { T: t, ca: 0.002 + 0.012 * boom, glitch, gain: 0.68 + 0.26 * Math.min(2, s.power), span, lift, hollow: s.hollow ? 1 : 0 });
  gl.uniform1i(uni(c, c.comp, "scene"), 0);
  gl.uniform1i(uni(c, c.comp, "b1"), 1);
  gl.uniform1i(uni(c, c.comp, "b2"), 2);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return out;
}

// ───────────────────────────── MOUNT ─────────────────────────────

export type MountOptions = Omit<RenderState, "time" | "inner"> & {
  speed: number;
  /** Tebal cincin bingkai dalam px. 0 = tanpa cincin. */
  thickness: number;
  /** Warna bergeser halus. */
  prism?: boolean;
  still?: boolean;
  /** Skala resolusi (mis. devicePixelRatio). */
  scale: number;
  onSurge?: (boom: number) => void;
};

function shiftHue([r, g, b]: number[], rad: number): number[] {
  const k = 0.57735, co = Math.cos(rad), si = Math.sin(rad), d = k * (r + g + b) * k * (1 - co);
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  return [
    clamp(r * co + k * (b - g) * si + d),
    clamp(g * co + k * (r - b) * si + d),
    clamp(b * co + k * (g - r) * si + d),
  ];
}

type Runner = (now: number) => void;
const runners = new Set<Runner>();
let raf = 0;
function loop(now: number) {
  runners.forEach((run) => run(now));
  raf = runners.size ? requestAnimationFrame(loop) : 0;
}

/** Hidupkan satu kanvas 2D sebagai satu lapisan aura. Mengembalikan fungsi pembersih. */
export function mountAura(canvas: HTMLCanvasElement, layer: Layer, options: () => MountOptions): () => void {
  const c2d = canvas.getContext("2d");
  if (!c2d) return () => {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;
  let last = -1e9;

  const draw = (now: number) => {
    const o = options();
    const span = o.span ?? SPAN;
    const size = Math.min(960, Math.round(canvas.clientWidth * o.scale));
    if (size < 8) return;
    if (canvas.width !== size) canvas.width = canvas.height = size;
    const frozen = reduced || o.still;
    const time = frozen ? 4.2 : (now / 1000) * o.speed;
    const radius = canvas.clientWidth / span / 2;
    const inner = o.thickness > 0 && radius > 0 ? Math.min(0.975, Math.max(0.82, 1 - o.thickness / radius)) : 0;
    const colors = o.prism ? o.colors.map((col) => shiftHue(col, 0.38 * Math.sin(time * 0.5))) : o.colors;
    const out = renderAura(size, { ...o, colors, time, inner }, layer);
    c2d.clearRect(0, 0, size, size);
    if (out) c2d.drawImage(out, 0, 0, size, size, 0, 0, size, size);
    o.onSurge?.(frozen ? 0 : surgeAt(time % 640, o.tier).boom);
  };

  const run: Runner = (now) => {
    const o = options();
    if (!visible || o.still || canvas.closest(".rf-still")) return;
    if (now - last < (o.compact ? 32 : 15)) return;
    last = now;
    draw(now);
  };
  const io = new IntersectionObserver((e) => {
    visible = e[e.length - 1].isIntersecting;
    if (visible) draw(performance.now());
  });
  io.observe(canvas);
  const ro = new ResizeObserver(() => draw(performance.now()));
  ro.observe(canvas);
  draw(performance.now());
  if (!reduced) {
    runners.add(run);
    if (!raf) raf = requestAnimationFrame(loop);
  }
  return () => {
    runners.delete(run);
    io.disconnect();
    ro.disconnect();
  };
}
