"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

type Props = {
  colors: [string, string, string];
  strength: number;
  /** 0..1 (tier / 13). Lapisan baru terbuka di tier 5, 8, 11. */
  grade: number;
  speed?: number;
  prism?: boolean;
  compact?: boolean;
};

const PERIOD = 6; // detik per siklus tebasan
const CUT = 0.8; // saat tebasan dalam siklus
const KANJI = "電脳侍刃零龍桜雷神影魂夜光鬼斬閃";

const VS = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const SCENE = `#version 300 es
precision highp float;
out vec4 o;
uniform vec3 c1, c2, c3;
uniform float t, power, tier, lite, size;
uniform sampler2D atlas;
float hit;
#define TAU 6.2831853

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.02 + 7.3; a *= .5; } return s; }
float line(float d, float w){ return exp(-d * d / (w * w)); }
mat2 rot(float a){ return mat2(cos(a), sin(a), -sin(a), cos(a)); }

// Naga mecha 3D: rantai bola berperspektif dengan uji kedalaman, plus kepala bertanduk.
void dragon(vec2 q, float phase, float dirS, float R, float sc, vec3 ca, vec3 cb, inout vec3 col, inout float cover, inout float zbuf){
  float face = length(q);
  vec2 hp = vec2(0), prevp = vec2(0); float hz = 0., hk = 1., glow = 0.;
  for (int i = 0; i < 60; i++) {
    float s = float(i) / 59.;
    float th = dirS * (t * 1.15 - s * 4.4) + phase;
    vec3 P = vec3(cos(th) * R, sin(th) * R * .46 * dirS - .22 + .13 * sin(th * 3. - t * 4.) * (.3 + s), sin(th));
    float k = 1. / (1. - P.z * .2);
    vec2 c = P.xy * k;
    if (i == 0) { hp = c; hz = P.z; hk = k; }
    if (i == 2) prevp = c;
    float rad = mix(.135, .012, s) * k * sc;
    vec2 d = q - c; float l = length(d);
    bool vis = P.z > 0. || face > 1.;
    if (!vis) continue;
    glow += exp(-max(l - rad, 0.) * 22.) * .016 * (1. - s);
    // sirip punggung menyala
    float fin = line(l - rad * 1.55, .008) * step(.5, fract(float(i) * .5)) * step(0., d.y);
    col += cb * fin * .8;
    if (l < rad && P.z > zbuf) {
      zbuf = P.z;
      float nz = sqrt(1. - l * l / (rad * rad));
      float rim = pow(1. - nz, 1.6);
      float plate = line(fract(s * 22. - l / rad * .45) - .5, .09);
      float pulse = pow(fract(s * 2. - t * 1.5), 6.);
      vec3 body = vec3(.015, .02, .07) + ca * (.12 * nz) + mix(ca, cb, s) * (rim * 1.7 + plate * (.25 + 1.6 * pulse)) + vec3(1) * pow(max(dot(vec3(d / rad, nz), normalize(vec3(-.5, .7, .6))), 0.), 18.) * .7;
      col = body * (.65 + .35 * k);
      cover = 1.;
    }
  }
  col += ca * glow;
  if ((hz <= 0. && face <= 1.) || hz + .2 < zbuf) return;
  vec2 f = normalize(hp - prevp), n = vec2(-f.y, f.x);
  vec2 d = (q - hp) / (hk * sc);
  float u = dot(d, f), w = dot(d, n), aw = abs(w);
  // moncong dengan rahang menganga
  float gape = .035 + .03 * sin(t * 5.) + .05 * hit;
  float jaw = max(max(-u - .1, u - .34), max(aw - (.17 - u * .36), (u - .06) * gape * 5. - aw));
  if (jaw < 0.) { col = vec3(.02, .02, .08) + ca * line(jaw, .014) * 1.8 + cb * step(.6, fract(u * 16. - aw * 9.)) * .22; cover = 1.; zbuf = hz; }
  // tanduk, surai, kumis
  float back = -u;
  if (back > 0. && back < .42) col += mix(c3, vec3(1), .4) * line(aw - .08 - back * back * 1.1, .013 * (1. - back * 2.)) * 1.5;
  if (back > 0. && back < .3) col += cb * line(fract(aw * 18. - back * 7. + t * 3.) - .5, .16) * step(aw, .18 - back * .3) * step(.1, aw) ;
  if (u > -.45 && u < .24) col += mix(cb, vec3(1), .5) * line(aw - .13 - (.24 - u) * .25 - .05 * sin(u * 14. + t * 8.), .006) * .9;
  vec2 e = vec2(u - .09, aw - .075);
  col += vec3(1, .15, .25) * exp(-dot(e, e) * 1800.) * 3. + vec3(1) * exp(-dot(e * vec2(1, 3), e * vec2(1, 3)) * 9000.) * 2.;
  // napas energi
  if (u > .3) col += mix(c3, ca, u - .3) * exp(-w * w / (.003 + (u - .3) * .03)) * fbm(vec2(u * 9. - t * 14., w * 14.)) * exp(-(u - .3) * 3.) * (.5 + 3. * hit);
}

#define GOLD vec3(1., .72, .24)

// Segel jutsu (mythic+): heksagram berlapis dan cincin rune berputar.
vec3 seal(vec2 q, vec3 tint){
  float r = length(q), a = atan(q.y, q.x);
  vec3 L = tint * (line(r - 1.93, .009) + line(r - 2.03, .004) + line(r - 1.3, .006));
  for (int i = 0; i < 2; i++) {
    float n = a + t * .25 * (i == 0 ? 1. : -1.) + float(i) * .5236;
    float tri = r * cos(mod(n, TAU / 3.) - TAU / 6.);
    L += tint * line(tri - .96, .008);
  }
  float x = fract(a / TAU * 64. + t * 1.2);
  float rune = step(.45, hash(vec2(floor(a / TAU * 64. + t * 1.2), floor((r - 1.93) * 40.))));
  L += tint * rune * step(abs(r - 1.98), .035) * step(.2, x) * step(x, .8);
  return L * (.55 + .45 * pow(.5 + .5 * cos(a * 3. - t * 3.), 4.) + hit);
}

// Sayap cahaya (legendary): dua lapis bulu pedang yang mengepak.
vec3 wings(vec2 q){
  vec2 m = vec2(abs(q.x) - .72, q.y + .05);
  float flap = sin(t * 2.2) * .12 + hit * .25;
  vec3 L = vec3(0);
  for (int i = 0; i < 14; i++) {
    float fi = float(i), layer = step(8.5, fi), j = fi - 9. * layer;
    float an = mix(1.2, -.75, j / (layer > 0. ? 4. : 8.)) + flap * (1. - j * .08);
    vec2 p = rot(-an) * m;
    float len = layer > 0. ? 1.05 : 1.85 - j * .09;
    float u = p.x / len;
    if (u < 0. || u > 1.) continue;
    float wd = .105 * sin(3.14159 * pow(u, .7)) + .004;
    float e = abs(p.y - .22 * u * u) - wd;
    float fill = 1. - smoothstep(-.012, 0., e);
    float flow = pow(fract(u * 1.5 - t * 1.1 - fi * .09), 7.);
    vec3 fc = mix(mix(vec3(1), GOLD, smoothstep(0., .45, u)), c2, smoothstep(.5, 1., u));
    L = L * (1. - fill * .6) + fc * (line(e, .008) * 1.1 + fill * (.16 + .9 * flow + .25 * line(p.y - .22 * u * u, .009)));
  }
  return L;
}

// Genderang Raijin (legendary): busur taiko bertomoe, tersambung petir.
vec3 raijin(vec2 q){
  vec3 L = vec3(0);
  float r = length(q), a = atan(q.y, q.x);
  float beat = floor(t * 4.);
  for (int i = 0; i < 7; i++) {
    float fi = float(i), an = -.25 + fi * .607 + .04 * sin(t + fi);
    vec2 d = q - vec2(cos(an), sin(an)) * (1.88 + .08 * hit);
    float l = length(d);
    float on = step(abs(mod(beat, 7.) - fi), .5) + hit;
    float tomoe = pow(.5 + .5 * cos(3. * atan(d.y, d.x) + l * 38. - t * 7.), 3.);
    L += GOLD * (line(l - .19, .01) + line(l - .145, .004)) * (1. + on);
    L += mix(GOLD, vec3(1), on * .6) * step(l, .12) * tomoe * (.55 + on);
    L += GOLD * exp(-l * 9.) * on * .5;
  }
  float jag = (noise(vec2(a * 14., floor(t * 18.))) - .5) * .2 + (noise(vec2(a * 41., floor(t * 18.) + 7.)) - .5) * .07;
  L += mix(c1, vec3(1), .7) * line(r - 1.88 - jag, .006) * smoothstep(-.4, -.2, q.y) * step(.35, noise(vec2(a * 3., t * 9.))) * 1.6;
  return L;
}

// Katana mengorbit dalam 3D (mythic+), berbagi depth buffer dengan naga.
void swords(vec2 q, int n, vec3 glowC, inout vec3 col, inout float cover, inout float zbuf){
  for (int i = 0; i < 9; i++) {
    if (i >= n) break;
    float th = t * .65 + float(i) * TAU / float(n);
    vec3 P = vec3(cos(th) * 1.68, sin(th) * .42 - .1 + .07 * sin(t * 2. + float(i)), sin(th));
    float k = 1. / (1. - P.z * .2);
    vec2 d = rot(-cos(th) * .3) * (q - P.xy * k) / k;
    if (P.z <= 0. && length(q) <= 1.) continue;
    float y = d.y, x = d.x - y * y * .22;
    float inB = step(-.12, y) * step(y, .52);
    float wd = .034 * (1. - smoothstep(.34, .52, y));
    float e = abs(x) - wd;
    col += glowC * exp(-abs(x) * 26.) * inB * .38 * k;
    bool blade = e < 0. && inB > 0.;
    bool hilt = abs(d.x) < .022 && y < -.12 && y > -.33;
    bool guard = abs(d.x) < .09 && abs(y + .12) < .018;
    if ((blade || hilt || guard) && P.z > zbuf) {
      zbuf = P.z; cover = 1.;
      col = blade ? mix(vec3(.55, .65, .85), vec3(1), line(x + wd * .5, .01)) + glowC * line(e, .009) * 2.
          : guard ? GOLD * 1.3 : vec3(.05, .02, .08) + glowC * step(.5, fract((y + d.x) * 28.)) * .7;
      col *= .6 + .35 * k;
    }
  }
}

void main(){
  vec2 v = gl_FragCoord.xy / size * 2. - 1.;
  vec2 q0 = v * ${AURA_SPAN.toFixed(3)} + vec2(0., ${(AURA_LIFT * 2).toFixed(3)});
  float epic = step(4.5, tier), myth = step(7.5, tier), leg = step(10.5, tier);
  float su = mod(t, 6.) - .8;
  hit = su > 0. ? exp(-su * 3.2) : 0.;
  float cyc = floor(t / 6.);

  // Tiga tebasan beruntun yang benar-benar menggeser ruang.
  vec2 q = q0; float blade = 0.;
  if (epic > 0. && su > 0.) for (int i = 0; i < 3; i++) {
    float fi = float(i), age = su - fi * .14;
    if (age < 0.) continue;
    float an = hash(vec2(cyc, fi)) * 3.14;
    vec2 nr = vec2(-sin(an), cos(an));
    float off = (hash(vec2(fi, cyc + 9.)) - .5) * 1.4;
    float d = dot(q0, nr) - off;
    q += vec2(cos(an), sin(an)) * sign(d) * exp(-age * 4.) * .11;
    blade += (line(d, .006 + .025 * exp(-age * 9.)) * 2. + line(d, .09) * .4) * exp(-age * 5.);
  }

  float r = length(q), a = atan(q.y, q.x);
  vec2 circ = vec2(cos(a), sin(a));
  float outside = smoothstep(.99, 1.04, r), far = 1. - smoothstep(1.8, 2.45, r);
  vec3 col = vec3(0);

  // Terowongan warp: panel kota neon melesat keluar (koordinat log-polar).
  float depth = log(max(r, .2)) * 3.2 - t * (1.3 + 2.5 * hit);
  vec2 cell = vec2(a / TAU * 24., depth * 1.6);
  vec2 id = floor(vec2(mod(cell.x, 24.), cell.y)), fc = fract(cell) - .5;
  float h = hash(id);
  float box = max(abs(fc.x) - .38, abs(fc.y) - .4);
  col += mix(c1, c2, h) * step(.62, h) * (line(box, .035) * .5 + step(box, 0.) * step(.5, fract(fc.y * 6.)) * .22);
  col += c1 * line(fract(cell.x) - .5, .025) * pow(fract(depth * .5 + hash(vec2(id.x, 1.))), 5.) * 1.4;
  // gerbang segi delapan (torii warp)
  float oct = r * cos(mod(a, TAU / 8.) - TAU / 16.);
  float gate = fract(log(max(oct, .2)) * 2.6 - t * .7);
  col += mix(vec3(1, .1, .3), c2, .3) * (line(gate - .5, .025) + line(gate - .57, .01)) * .8;
  col *= smoothstep(1.02, 1.5, r);

  // Asap tinta holografik (domain warp berlapis).
  vec2 w1 = vec2(fbm(q * 1.7 + t * .3), fbm(q * 1.7 - t * .25 + 4.));
  float ink = fbm(q * 2.2 + w1 * 3.5 - vec2(0, t * .9));
  vec3 holo = mix(c1, c2, smoothstep(.3, .7, w1.x)) + c3 * pow(w1.y, 4.) * 2.;
  col += holo * (pow(ink, 3.) * 2.4 + line(fract(ink * 7.) - .5, .08) * .28) * exp(-(r - 1.) * 2.2);
  col += mix(c1, vec3(1), .5) * line(r - 1.025, .018) * 1.3;

  // Kanji raksasa menghantam (mythic+).
  if (myth > 0. && su > 0.) {
    vec2 uv = q / (3.4 + .8 * exp(-su * 14.)) + .5;
    if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) {
      float k = leg > 0. ? 5. : 13.;
      vec2 at = (vec2(mod(k, 4.), floor(k / 4.)) + vec2(uv.x, 1. - uv.y)) / 4.;
      col += mix(c3, vec3(1), .3) * textureLod(atlas, at, 0.).a * exp(-su * 1.6) * (.5 + .5 * step(.35, fract(uv.y * 40. - t * 6.)));
    }
  }
  col *= outside * far;

  vec3 tint = mix(c3, GOLD, leg);
  if (myth > 0.) col += seal(q, tint) * outside * (.6 + .2 * (tier - 8.));
  if (leg > 0.) {
    // roda matahari emas di belakang kepala
    float ray = pow(abs(cos(a * 16. + t * .8)), 24.) * .6 + pow(abs(cos(a * 7. - t * .5)), 60.);
    col += GOLD * ray * exp(-(r - 1.) * 2.4) * (.55 + hit) * outside;
    col += (wings(q) * .95 + raijin(q)) * outside;
  }

  // Ledakan percikan saat tebasan.
  float ray = hash(vec2(floor(a * 30.), cyc));
  col += mix(c3, vec3(1), .5) * step(.75, ray) * line(r - 1. - su * (1. + 3. * ray), .09) * hit * epic * line(fract(a * 30.) - .5, .2) * 2.5 * outside;
  col += c2 * line(r - 1. - su * 2.8, .03 + su * .06) * hit * 1.3 * outside;

  float cover = 0., zbuf = -9.;
  if (tier > .5) dragon(q, 0., 1., 1.45, .75 + .25 * epic + .1 * leg, c1, c2, col, cover, zbuf);
  if (leg > 0.) dragon(q, 3.6, -1., 1.62, .85, c2, c3, col, cover, zbuf);

  if (myth > 0.) swords(q, leg > 0. ? 6 + int(tier - 11.) : 3 + int(tier - 8.), mix(c1, GOLD, leg), col, cover, zbuf);

  // Ultimate legendary (tiap siklus genap): pilar surgawi dan gelombang emas berlapis.
  if (leg > 0. && mod(cyc, 2.) > .5 && su > 0.) {
    float beam = exp(-abs(q0.x) * (3. + su * 5.)) * step(1., length(q0)) * exp(-su * 1.5);
    col += mix(GOLD, vec3(1), .5) * beam * (.7 + fbm(vec2(q0.x * 9., q0.y * 2. - t * 9.))) * 1.6;
    for (int i = 0; i < 4; i++) {
      float age = su - float(i) * .18;
      if (age > 0.) col += GOLD * line(r - 1. - age * 2.2, .018) * exp(-age * 2.) * outside;
    }
  }

  col += mix(c1, vec3(1), .75) * blade * (1. - smoothstep(1.7, 2.5, r));
  float edge = 1. - smoothstep(.84, 1., max(abs(v.x), abs(v.y)));
  col = (1. - exp(-col * 1.35 * (.65 + .3 * power))) * edge;
  o = vec4(col, max(cover * edge, max(col.r, max(col.g, col.b))));
}`;

// Bloom dari mipmap + aberasi kromatik + selubung gelap supaya neon kontras.
const POST = `#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D tex;
uniform float size, hit;
void main(){
  vec2 uv = gl_FragCoord.xy / size, v = uv * 2. - 1.;
  vec2 d = v * (.003 + .016 * hit);
  vec4 s = texture(tex, uv);
  s.r = texture(tex, uv - d).r; s.b = texture(tex, uv + d).b;
  vec3 glow = vec3(0.);
  for (int l = 2; l <= 5; l++) {
    float px = exp2(float(l)) / size;
    for (int i = 0; i < 4; i++) {
      vec2 off = vec2(i < 2 ? -.6 : .6, i % 2 == 0 ? -.6 : .6) * px;
      glow += textureLod(tex, uv + off, float(l)).rgb * .075;
    }
  }
  float edge = 1. - smoothstep(.75, .98, max(abs(v.x), abs(v.y)));
  float open = .25 + .75 * smoothstep(.75, 1.05, length(v * ${AURA_SPAN.toFixed(3)} + vec2(0., ${(AURA_LIFT * 2).toFixed(3)})));
  vec3 c = clamp((s.rgb + glow * (1. + hit) * open) * edge, 0., 1.);
  float fr = length(v * ${AURA_SPAN.toFixed(3)} + vec2(0., ${(AURA_LIFT * 2).toFixed(3)}));
  float veil = smoothstep(.98, 1.04, fr) * (1. - smoothstep(1.4, 2.3, fr)) * .74;
  float a = max(max(veil, s.a * edge), max(c.r, max(c.g, c.b)));
  o = vec4(c, a);
}`;

type Core = {
  gl: WebGL2RenderingContext;
  scene: WebGLProgram;
  post: WebGLProgram;
  atlas: WebGLTexture;
  targets: Map<number, { tex: WebGLTexture; fbo: WebGLFramebuffer }>;
};
let core: Core | null = null;
let failed = false;

function program(gl: WebGL2RenderingContext, fs: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("[TokyoAura]", gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

function init(): Core | null {
  if (core || failed) return core;
  const gl = document.createElement("canvas").getContext("webgl2", { antialias: false, depth: false });
  const scene = gl && program(gl, SCENE);
  const post = gl && program(gl, POST);
  if (!gl || !scene || !post) {
    failed = true;
    return null;
  }
  const cv = document.createElement("canvas");
  cv.width = cv.height = 512;
  const c = cv.getContext("2d")!;
  c.font = '900 96px "Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif';
  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.textBaseline = "middle";
  Array.from(KANJI).forEach((ch, i) => c.fillText(ch, (i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 68));
  const atlas = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, atlas);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    core = null;
  });
  core = { gl, scene, post, atlas, targets: new Map() };
  return core;
}

export function cyberSurge(t: number): number {
  const su = (t % PERIOD) - CUT;
  return su > 0 ? Math.exp(-su * 3.5) : 0;
}

function render(size: number, rgb: number[][], t: number, power: number, tier: number, lite: boolean) {
  const k = init();
  if (!k || k.gl.isContextLost()) return null;
  const { gl } = k;
  const out = gl.canvas as HTMLCanvasElement;
  if (out.width < size) out.width = out.height = size;
  let tg = k.targets.get(size);
  if (!tg) {
    if (k.targets.size >= 6) {
      k.targets.forEach((x) => { gl.deleteTexture(x.tex); gl.deleteFramebuffer(x.fbo); });
      k.targets.clear();
    }
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(size)) + 1, gl.RGBA8, size, size);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    tg = { tex, fbo };
    k.targets.set(size, tg);
  }
  const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
  gl.viewport(0, 0, size, size);

  gl.bindFramebuffer(gl.FRAMEBUFFER, tg.fbo);
  gl.useProgram(k.scene);
  gl.bindTexture(gl.TEXTURE_2D, k.atlas);
  rgb.forEach((c, i) => gl.uniform3f(u(k.scene, `c${i + 1}`), c[0], c[1], c[2]));
  gl.uniform1f(u(k.scene, "t"), t);
  gl.uniform1f(u(k.scene, "power"), power);
  gl.uniform1f(u(k.scene, "tier"), tier);
  gl.uniform1f(u(k.scene, "lite"), lite ? 1 : 0);
  gl.uniform1f(u(k.scene, "size"), size);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.useProgram(k.post);
  gl.bindTexture(gl.TEXTURE_2D, tg.tex);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1f(u(k.post, "size"), size);
  gl.uniform1f(u(k.post, "hit"), tier > 4.5 ? cyberSurge(t) : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return out;
}

const runners = new Set<(s: number) => void>();
let raf = 0;
function loop(now: number) {
  runners.forEach((run) => run(now / 1000));
  raf = runners.size ? requestAnimationFrame(loop) : 0;
}

export default function TokyoAura(props: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const goal = useRef(props);
  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    goal.current = props;
    redraw.current();
  });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = canvas.closest<HTMLElement>("[data-rank-side]");
    let clock = 0;
    let prev = 0;
    let visible = true;

    const draw = (s: number) => {
      const g = goal.current;
      const still = reduced || !!canvas.closest(".rf-still");
      clock = still ? 1.1 : (clock + Math.min(0.1, prev ? s - prev : 0) * (g.speed ?? 1) * 0.8) % 600;
      prev = s;
      const size = Math.min(1024, Math.max(16, Math.round(canvas.clientWidth * (getRenderScale() || 1))));
      if (canvas.width !== size) canvas.width = canvas.height = size;
      let rgb = g.colors.map((c) => c.split(",").map((n) => Number(n) / 255));
      // prisma: rotasi kanal halus antar warna
      if (g.prism) {
        const m = 0.5 - 0.5 * Math.cos(clock * 0.5);
        rgb = rgb.map((c) => c.map((x, i) => x + (c[(i + 1) % 3] - x) * m));
      }
      const tier = Math.round(g.grade * 13);
      root?.style.setProperty("--cp-surge", (still || tier < 5 ? 0 : cyberSurge(clock)).toFixed(3));
      const img = render(size, rgb, clock, g.strength, tier, !!g.compact);
      ctx.clearRect(0, 0, size, size);
      if (img) ctx.drawImage(img, 0, img.height - size, size, size, 0, 0, size, size);
    };

    redraw.current = () => draw(performance.now() / 1000);
    const run = (s: number) => {
      if (visible && !canvas.closest(".rf-still")) draw(s);
    };
    const io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; });
    const ro = new ResizeObserver(() => redraw.current());
    io.observe(canvas);
    ro.observe(canvas);
    if (!reduced) {
      runners.add(run);
      if (!raf) raf = requestAnimationFrame(loop);
    }
    return () => {
      runners.delete(run);
      io.disconnect();
      ro.disconnect();
      redraw.current = () => {};
    };
  }, []);

  const off = -(AURA_SPAN - 1) * 50;
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ position: "absolute", left: `${off}%`, top: `${off - AURA_LIFT * 100}%`, width: `${AURA_SPAN * 100}%`, height: `${AURA_SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" }}
    />
  );
}