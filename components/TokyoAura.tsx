"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

/** TOKYO NEON: papan neon, Tokyo Tower, gedung, hujan, ticker LED, shinkansen, koi, hanabi. */
type Props = {
  colors: [string, string, string];
  strength: number;
  /** 0..1 (tier / 13). */
  grade: number;
  speed?: number;
  prism?: boolean;
  compact?: boolean;
};

const PERIOD = 5;
const CUT = 0.5;
const SIGNS = ["ラーメン", "電脳東京", "居酒屋", "新宿"];

const VS = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const SCENE = `#version 300 es
precision highp float;
out vec4 o;
uniform vec3 c1, c2, c3;
uniform float t, power, tier, lite, size;
uniform sampler2D atlas;
#define PI 3.14159265
#define TAU 6.2831853

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p){ return .57 * noise(p) + .29 * noise(p * 2.1 + 5.) + .14 * noise(p * 4.3 + 9.); }
float ln(float d, float w){ return exp(-d * d / (w * w)); }
float box(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
mat2 rot(float a){ return mat2(cos(a), sin(a), -sin(a), cos(a)); }

void main(){
  vec2 v = gl_FragCoord.xy / size * 2. - 1.;
  vec2 q0 = v * ${AURA_SPAN.toFixed(3)} + vec2(0., ${(AURA_LIFT * 2).toFixed(3)});
  float epic = step(4.5, tier), myth = step(7.5, tier), leg = step(10.5, tier);
  float su = mod(t, ${PERIOD}.) - ${CUT};
  float hit = su > 0. ? exp(-su * 4.) * epic : 0.;
  float cyc = floor(t / ${PERIOD}.);
  vec2 q = q0;
  float row = floor(q.y * 12.);
  q.x += (hash(vec2(row, floor(t * 24.))) - .5) * .55 * hit * step(.6, hash(vec2(row, cyc)));
  float r = length(q), a = atan(q.y, q.x);
  float outside = smoothstep(.99, 1.04, r);
  vec3 pink = vec3(1., .08, .55), cyan = vec3(0., .9, 1.), red = vec3(1., .1, .15), gold = vec3(1., .72, .2);
  vec3 col = vec3(0);

  // bulan neon bergaris
  float stripe = step(.25, fract(q.y * 8. - t * .8));
  col += mix(pink, gold, clamp(q.y * .55 + .2, 0., 1.)) * (1. - smoothstep(1.66, 1.68, r)) * stripe * .42;

  // Tokyo Tower
  vec2 p = q - vec2(-.95, .2);
  if (p.y > -.2 && p.y < 2.) {
    float k = clamp((2. - p.y) / 2.2, 0., 1.);
    float w = .02 + .42 * k * k;
    float d = abs(p.x) - w;
    float lattice = max(ln(fract((p.y + p.x * 1.4) * 9.) - .5, .09), ln(fract((p.y - p.x * 1.4) * 9.) - .5, .09));
    col += mix(red, gold, step(.75, fract(p.y * 2. - t))) * (ln(d, .016) + step(d, 0.) * lattice * .7 + ln(p.y - .75, .025) * step(d, .08) + ln(p.y - 1.35, .02) * step(d, .06));
  }

  // gedung kota dengan jendela menyala
  float bx = floor(q.x * 5.5);
  float top = -1.45 + hash(vec2(bx, 4.)) * .85 + .25 * smoothstep(.6, 1.8, abs(q.x));
  if (q.y < top && q.y > -2.2 && outside > .5) {
    vec2 w = vec2(q.x * 27.5, q.y * 17.);
    float lit = step(.55, hash(floor(w) + floor(t * .7 + hash(floor(w)) * 9.)));
    float win = step(.25, fract(w.x)) * step(.4, fract(w.y));
    col = vec3(.015, .02, .09) + mix(cyan, pink, step(.6, hash(vec2(bx, 9.)))) * win * lit * .85;
  }
  col += cyan * ln(q.y - top, .012) * step(abs(fract(q.x * 5.5) - .5), .46);

  // hujan neon miring
  vec2 rp = vec2((q.x + q.y * .18) * 17., q.y * 1.6 + t * 4.);
  rp.y += hash(vec2(floor(rp.x), 1.)) * 7.;
  col += mix(cyan, vec3(1), .3) * ln(fract(rp.x) - .5, .09) * pow(fract(rp.y), 6.) * step(.5, hash(floor(rp))) * .7;
  col *= outside * (1. - smoothstep(2., 2.45, r));

  // ticker LED melingkar
  float band = (r - 1.09) / .22;
  if (band > 0. && band < 1.) {
    float u = fract(-a / TAU * 2. + t * .12);
    float ch = textureLod(atlas, vec2(.5 + u * .5, (1. - band) * .125), 0.).a;
    float dots = .65 + .35 * step(.25, fract(band * 14.));
    col = vec3(.03, .0, .08) + mix(cyan, vec3(1), .25) * ch * dots * 1.4;
  }
  col += pink * (ln(r - 1.09, .012) + ln(r - 1.31, .012)) * 1.3;
  col += vec3(1) * ln(r - 1.035, .014) * (.5 + pow(.5 + .5 * cos(a - t * 4.), 20.));

  // papan neon vertikal
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    if (i > 1 && epic < .5) break;
    float side = mod(fi, 2.) * 2. - 1.;
    vec2 c = i < 2 ? vec2(side * 1.72, .42) : vec2(side * 1.38, -.95);
    c.y += .04 * sin(t * 2. + fi * 2.);
    vec2 hs = i < 2 ? vec2(.24, .96) : vec2(.16, .64);
    vec2 d = q - c;
    float sd = box(d, hs);
    vec3 sc = i == 0 ? pink : (i == 1 ? cyan : (i == 2 ? gold : red));
    float on = .35 + .65 * step(.07, hash(vec2(floor(t * 11.), fi)));
    if (sd < 0.) {
      vec2 uv = d / (2. * hs) + .5;
      float ch = textureLod(atlas, vec2((fi + uv.x) * .125, 1. - uv.y), 0.).a;
      col = vec3(.02, .01, .07) + sc * .12 + mix(sc, vec3(1), .55) * ch * 1.6 * on;
    }
    col += sc * (ln(sd, .018) * 1.5 + exp(-max(sd, 0.) * 11.) * .25 * step(0., sd)) * on;
  }

  // torii neon
  if (epic > .5) {
    float d = box(vec2(q.x, q.y - 1.5 - .1 * q.x * q.x), vec2(1.25, .06));
    d = min(d, box(q - vec2(0, 1.36), vec2(1.02, .035)));
    d = min(d, box(vec2(abs(q.x) - .86, q.y - 1.12), vec2(.055, .38)));
    d = max(d, 1.33 - r);
    col += red * (ln(d, .016) * 1.7 + step(d, 0.) * .35 + exp(-abs(d) * 14.) * .3);
  }

  // koi hologram berenang (mythic+)
  if (myth > .5) for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float th = t * .9 + fi * PI;
    float da = mod(th - a + PI, TAU) - PI;
    float s = da / 1.15;
    if (s < 0. || s > 1.) continue;
    float d = r - 1.55 - .11 * sin(s * 9. - t * 8.) * s;
    float w = .17 * pow(sin(PI * min(s * .72 + .1, 1.)), 1.5) + .16 * smoothstep(.78, 1., s);
    float body = 1. - smoothstep(w - .02, w, abs(d));
    float scale = ln(fract(s * 14. + abs(d) * 8.) - .5, .18);
    vec3 kc = i == 0 ? gold : cyan;
    col = mix(col, kc * (.25 + .6 * scale) + vec3(1, .2, .1) * step(.55, noise(vec2(s * 7., d * 12. + fi))) * .7, body * .9);
    col += kc * ln(abs(d) - w, .014) * 1.3 + vec3(1) * ln(length(vec2((s - .09) * 1.6, d - .06)), .025) * 2.;
  }

  // lampion chochin
  if (epic > .5) for (int i = 0; i < 2; i++) {
    float side = float(i) * 2. - 1.;
    vec2 d = rot(.14 * sin(t * 2.2 + side)) * (q - vec2(side * 1.45, 1.9)) + vec2(0, .34);
    float e = length(d / vec2(.19, .25)) - 1.;
    if (e < 0.) col = mix(red, gold, exp(-dot(d, d) * 45.)) * (.75 + .25 * step(.2, fract(d.y * 18.)));
    col += red * exp(-max(e, 0.) * 5.) * .35 * step(0., e) + gold * ln(box(vec2(d.x, abs(d.y) - .26), vec2(.1, .025)), .012);
  }

  // shinkansen mengorbit, lewat depan foto
  for (int i = 0; i < 2; i++) {
    if (i == 1 && leg < .5) break;
    float fi = float(i);
    vec2 e = rot(i == 0 ? -.2 : .5) * (q - vec2(0, i == 0 ? -.62 : -.8));
    vec2 s = vec2(e.x / 1.6, e.y / .48);
    float th = atan(s.y, s.x), rad = length(s);
    float d = (rad - 1.) * .55;
    float front = step(s.y, 0.);
    float vis = max(front, outside);
    col += mix(cyan, pink, fi) * ln(d, .008) * .7 * vis;
    float back = mod(t * (2.6 - fi * .5) * (i == 0 ? 1. : -1.) - th, TAU);
    if (i == 1) back = mod(th + t * 2.1, TAU);
    float len = 1.7;
    if (back < len) {
      float w = .085 * min(1., back * 4. + .15);
      float body = 1. - smoothstep(w - .012, w, abs(d));
      vec3 tc = vec3(.85, .93, 1.) * (1. - .3 * step(d, -.02));
      tc = mix(tc, vec3(.0, .3, 1.), ln(d + .035, .014));
      tc = mix(tc, gold, step(abs(d - .015), .022) * step(.35, fract(back * 13.)) * step(.2, back));
      col = mix(col, tc, body * vis);
    }
    col += vec3(1) * exp(-back * 14.) * ln(d, .08) * vis + mix(cyan, pink, fi) * step(len, back) * exp(-(back - len) * 2.5) * ln(d, .05) * vis;
  }

  // hanabi (legendary)
  if (leg > .5) for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float cy = floor(t * .8 + fi / 3.), age = fract(t * .8 + fi / 3.);
    vec2 c = vec2((hash(vec2(cy, fi)) - .5) * 3., .9 + hash(vec2(fi, cy)) * 1.1);
    vec2 d = q - c + vec2(0, age * age * .25);
    float ray = pow(abs(cos(atan(d.y, d.x) * 9.)), 12.);
    col += (i == 0 ? pink : (i == 1 ? cyan : gold)) * ln(length(d) - .65 * sqrt(age), .09) * ray * (1. - age) * 2. * outside;
  }

  col += cyan * ln(r - 1.3 - su * 3., .04) * hit * 2. * outside;
  float edge = 1. - smoothstep(.86, 1., max(abs(v.x), abs(v.y)));
  col = min(col, vec3(1.3)) * edge * (.9 + .08 * power);
  o = vec4(min(col, 1.), min(1., max(col.r, max(col.g, col.b))));
}`;

const POST = `#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D tex;
uniform float size, hit;
void main(){
  vec2 uv = gl_FragCoord.xy / size, v = uv * 2. - 1.;
  vec2 d = v * (.004 + .02 * hit);
  vec3 s = vec3(texture(tex, uv - d).r, texture(tex, uv).g, texture(tex, uv + d).b);
  vec3 glow = vec3(0.);
  for (int l = 2; l <= 5; l++) {
    float px = exp2(float(l)) / size;
    for (int i = 0; i < 4; i++) {
      vec2 off = vec2(i < 2 ? -.6 : .6, i % 2 == 0 ? -.6 : .6) * px;
      glow += textureLod(tex, uv + off, float(l)).rgb * .065;
    }
  }
  float fr = length(v * ${AURA_SPAN.toFixed(3)} + vec2(0., ${(AURA_LIFT * 2).toFixed(3)}));
  float edge = 1. - smoothstep(.75, .98, max(abs(v.x), abs(v.y)));
  vec3 c = clamp((s + glow * (1. + hit) * (.2 + .8 * smoothstep(.75, 1.05, fr))) * edge, 0., 1.);
  float veil = smoothstep(.98, 1.04, fr) * (1. - smoothstep(1.3, 2.2, fr)) * .68;
  o = vec4(c, max(veil, max(c.r, max(c.g, c.b))));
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
  cv.width = 1024;
  cv.height = 512;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.textBaseline = "middle";
  const font = (px: number) => `900 ${px}px "Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif`;
  // empat papan neon (tulisan vertikal), lalu satu baris teks berjalan
  SIGNS.forEach((word, i) => {
    const chars = Array.from(word);
    const step = 480 / chars.length;
    c.font = font(Math.min(104, step * 0.92));
    chars.forEach((ch, j) => c.fillText(ch === "ー" ? "｜" : ch, i * 128 + 64, 16 + step * (j + 0.5)));
  });
  c.font = font(46);
  c.fillText("東京サイバー ◆ 電脳都市 ◆", 768, 34, 500);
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
let last = 0;
function loop(now: number) {
  if (now - last >= 15) {
    last = now;
    runners.forEach((run) => run(now / 1000));
  }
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
      const size = Math.min(768, Math.max(16, Math.round(canvas.clientWidth * (getRenderScale() || 1))));
      if (canvas.width !== size) canvas.width = canvas.height = size;
      let rgb = g.colors.map((c) => c.split(",").map((n) => Number(n) / 255));
      if (g.prism) {
        const m = 0.5 - 0.5 * Math.cos(clock * 0.5);
        rgb = rgb.map((c, j) => c.map((x, i) => x + (rgb[(j + 1) % 3][i] - x) * m));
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