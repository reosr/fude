"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

/** HANABIRA: pusaran plasma, pita cahaya katana, badai sakura, segel, supernova. */
type Props = {
  colors: [string, string, string];
  strength: number;
  /** 0..1 (tier / 13). */
  grade: number;
  speed?: number;
  prism?: boolean;
  compact?: boolean;
};

const PERIOD = 4;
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
  vec2 q = v * ${AURA_SPAN.toFixed(3)} + vec2(0., ${(AURA_LIFT * 2).toFixed(3)});
  float epic = step(4.5, tier), myth = step(7.5, tier), leg = step(10.5, tier);
  float su = mod(t, ${PERIOD}.) - ${CUT};
  float hit = su > 0. ? exp(-su * 2.6) * epic : 0.;
  float r = length(q), a = atan(q.y, q.x), d = max(r - 1., 0.);
  float outside = smoothstep(.98, 1.05, r);
  vec3 pink = vec3(1., .08, .5), cyan = vec3(.02, .75, 1.), violet = vec3(.4, .08, 1.), gold = vec3(1., .65, .2);
  vec3 col = vec3(0);

  // nebula filamen: pusaran plasma tipis (domain warp)
  vec2 sw = rot(1.6 / (r + .2) - t * .45) * q;
  vec2 w = vec2(fbm(sw * 2. + t * .3), fbm(sw * 2. + 7. - t * .25));
  float ridge = 1. - abs(2. * fbm(sw * 2.4 + w * 2.8) - 1.);
  vec3 neb = mix(violet, mix(pink, cyan, smoothstep(.35, .65, w.y)), smoothstep(.3, .7, w.x));
  col += neb * (pow(ridge, 10.) * 1.1 + pow(ridge, 3.) * .08) * exp(-d * 1.9);

  // korona: lidah cahaya halus dari bingkai
  vec2 cd = vec2(cos(a), sin(a));
  float cor = fbm(cd * 5. + vec2(r * 2.5 - t * 2.5, t * .4));
  col += mix(pink, cyan, .5 + .5 * sin(a * 2. - t)) * pow(cor, 4.) * exp(-d * (5. - 1.5 * hit)) * 2.;

  // pita cahaya katana: orbit 3D miring, ekor komet, depan-belakang
  float n = 3. + 2. * step(.5, tier) + 2. * epic + 2. * myth + 2. * leg;
  for (int i = 0; i < 11; i++) {
    float fi = float(i);
    if (fi >= n) break;
    float h = hash(vec2(fi, 3.)), h2 = hash(vec2(fi, 8.));
    float tilt = fi * 2.4 + t * (h - .5) * .5;
    vec2 p = rot(tilt) * q;
    float ax = 1.18 + .75 * h2, ay = .25 + .55 * h;
    vec2 e = p / vec2(ax, ay);
    float th = atan(e.y, e.x), el = length(e);
    float dist = abs(el - 1.) * el / max(length(e / vec2(ax, ay)), .001);
    float head = t * (1.4 + 1.8 * h) * (mod(fi, 2.) * 2. - 1.) + fi * 1.7;
    float back = mod((head - th) * (mod(fi, 2.) * 2. - 1.), TAU);
    float tail = exp(-back * .75);
    float vis = e.y < 0. ? 1. : .3 * outside;
    vec3 rc = fi < 4. ? cyan : (fi < 8. ? pink : gold);
    float wd = .01 + .03 * tail;
    col += (rc * (wd / (dist + wd * .5) * .35) + vec3(1) * ln(dist, wd * .6)) * tail * vis * exp(-dist * 4.) * 3.5;
    vec2 hp = vec2(cos(head) * ax, sin(head) * ay);
    vec2 hd = p - hp;
    col += mix(rc, vec3(1), .6) * (.0028 / (dot(hd, hd) + .0018)) * exp(-dot(hd, hd) * 30.) * (sin(head) < 0. ? 1. : .3 * outside);
  }

  // badai sakura bercahaya: tiga lapis kedalaman dalam pusaran
  if (lite < .5) for (int l = 0; l < 3; l++) {
    float fl = float(l);
    float N = 18. + fl * 12.;
    vec2 g = vec2((a / TAU + .5 + log(r + .1) * .22 - t * (.09 - fl * .02)) * N, log(r + .1) * (7. + fl * 3.) - t * (1.6 - fl * .35) - hit * 2.);
    g.x = mod(g.x, N);
    vec2 id = floor(g), f = fract(g) - .5;
    float h = hash(id + fl * 19.);
    if (h < .74) continue;
    f = rot(t * (h - .85) * 14. + h * 30.) * f;
    float pd = length(f * vec2(1., 1.9 + sin(t * 4. + h * 50.))) - .24 + .1 * ln(f.y, .06) * step(0., f.x);
    vec3 pc = mix(pink, vec3(1., .7, .85), h * 3. - 2.2);
    col += pc * ((1. - smoothstep(-.05, .05 + fl * .04, pd)) * (.9 - fl * .2) + .05 * exp(-max(pd, 0.) * 9.)) * outside * exp(-d * 1.2);
  }

  // cincin tanda segel berputar (mythic+)
  if (myth > .5) {
    float u = (a + t * .35) / TAU * 48.;
    float cell = floor(mod(u, 48.));
    float glyph = step(.5, hash(floor(vec2(fract(u) * 3., (r - 1.62) * 34.)) + cell));
    float bandm = step(abs(r - 1.665), .044) * step(abs(fract(u) - .5), .34);
    col += gold * (glyph * bandm * .8 + ln(r - 1.59, .006) + ln(r - 1.74, .006) * .7);
  }

  // ledakan supernova
  if (hit > .001) {
    col += mix(cyan, vec3(1), .6) * (ln(r - 1. - su * 2.4, .02) * 2. + ln(r - 1. - su * 2.4, .16) * .5) * hit * 1.6;
    float ray = pow(noise(vec2(a * 28., floor(t / ${PERIOD}.))), 5.);
    col += mix(pink, vec3(1), .5) * ray * exp(-d * (1.2 + su * 2.)) * hit * 5.;
    col += vec3(1, .8, .9) * ln(q.y, .012) * exp(-abs(q.x) * .9) * hit * 2.;
  }
  if (leg > .5) col += gold * pow(.5 + .5 * cos(a * 12. + t * .6), 24.) * exp(-d * 1.6) * .5;

  col *= outside;
  col += mix(cyan, vec3(1), .5) * ln(r - 1.025, .01) * 1.1 + mix(pink, cyan, .5 + .5 * sin(a - t * 3.)) * exp(-abs(r - 1.03) * 24.) * .35;
  col *= (1. - smoothstep(2.0, 2.5, r)) * (1. - smoothstep(.84, 1., max(abs(v.x), abs(v.y)))) * smoothstep(.95, 1., r);
  col = 1. - exp(-col * (.72 + .12 * power));
  o = vec4(col, max(col.r, max(col.g, col.b)));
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
      glow += textureLod(tex, uv + off, float(l)).rgb * .07;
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