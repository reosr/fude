"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

/** RAIJIN OVERDRIVE: warp, pusaran plasma, taiko petir, tanduk oni, hantaman kanji, ledakan. */
type Props = {
  colors: [string, string, string];
  strength: number;
  /** 0..1 (tier / 13). */
  grade: number;
  speed?: number;
  prism?: boolean;
  compact?: boolean;
};

const PERIOD = 3;
const CUT = 0.5;
const KANA = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン狐火夜桜雷神影魂刃零龍電脳鬼斬閃夢";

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
  float hit = su > 0. ? exp(-su * 3.) : 0.;
  float charge = su < 0. ? 1. + su / ${CUT} : 0.;
  float cyc = floor(t / ${PERIOD}.);
  float power2 = .55 + .15 * step(.5, tier) + .1 * epic + .1 * myth + .1 * leg;

  // guncangan kamera + zoom hentakan + irisan glitch
  vec2 q = q0 + (vec2(hash(vec2(floor(t * 40.), 1.)), hash(vec2(floor(t * 40.), 2.))) - .5) * .18 * hit * epic;
  q *= 1. + .13 * hit - .05 * charge;
  float row = floor(q.y * 9.);
  q.x += (hash(vec2(row, floor(t * 30.))) - .5) * .9 * hit * step(.6, hash(vec2(row, cyc)));
  float r = length(q), a = atan(q.y, q.x);
  float outside = smoothstep(.99, 1.04, r);
  vec3 hot = mix(c3, vec3(1), .5);
  vec3 col = vec3(0);

  // terowongan warp: garis kecepatan
  for (int i = 0; i < 2; i++) {
    float fi = float(i), n = 46. + fi * 30.;
    float x = (a / TAU + .5) * n, id = floor(x);
    float h = hash(vec2(id, fi));
    float s = fract(log(max(r, .3)) * (.8 + h) - t * (1.6 + 2. * h) - hit * 1.5 + h * 9.);
    col += mix(c1, c2, h) * ln(fract(x) - .5, .13) * pow(s, 5.) * step(.35, h) * 1.5 * smoothstep(1.1, 1.6, r);
  }

  // pusaran plasma spiral
  float sw = a * 3. + log(max(r, .4)) * 7. - t * 5.;
  float pl = fbm(vec2(r * 3. - t * 3., a * 3. + sin(sw) * .8));
  float arm = pow(.5 + .5 * sin(sw + pl * 5.), 4.);
  col += mix(c1, c2, pl) * (arm * pl * 2.2 + pow(pl, 4.) * 2.5) * exp(-(r - 1.) * 1.7);

  // mahkota api ledakan di bingkai
  float f = fbm(vec2(a * 6. + sin(a * 3. + t), r * 3.5 - t * 6.));
  float reach = .18 + .75 * pow(f, 2.) + .3 * hit;
  float flame = smoothstep(reach, 0., r - 1.) * f;
  col += mix(c2, hot, flame) * flame * 2.4;

  // taiko Raijin berputar dengan tomoe
  float drums = 3. + 2. * epic + 2. * myth + leg;
  float R = 1.62 + .16 * hit;
  col += c3 * ln(r - R, .012) * .9;
  float da = TAU / drums;
  float spin = t * .9 + cyc * da * .5;
  float k = floor((a - spin) / da + .5);
  float ca = k * da + spin;
  vec2 p = q - vec2(cos(ca), sin(ca)) * R;
  float pr = length(p), pa = atan(p.y, p.x) + t * 6.;
  float ds = .25 + .05 * hit;
  if (pr < ds) {
    float tomoe = step(0., sin(pa * 3. + pr / ds * 6.));
    col = mix(vec3(.02, .0, .05), mix(c2, hot, tomoe), .25 + .75 * tomoe);
  }
  col += hot * ln(pr - ds, .018) * 1.6 + c1 * ln(pr - ds - .065, .01) + c2 * exp(-pr * 9.) * hit * 2.;

  // petir liar: antar taiko dan menyambar keluar
  float st = floor(t * 18.);
  float j = (fbm(vec2(a * 9., st * 3.1)) - .5) * .5 + (noise(vec2(a * 34., st)) - .5) * .12;
  float bz = ln(r - R - j, .011) + ln(r - R - j, .05) * .3;
  col += mix(c1, vec3(1), .65) * bz * 1.6 * step(.3, hash(vec2(k, st)));
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    if (fi >= 1. + epic + myth + leg * 2. && hit < .2) break;
    float a0 = hash(vec2(st, fi)) * TAU;
    float d = (mod(a - a0 + PI, TAU) - PI + (fbm(vec2(r * 8., st + fi * 7.)) - .5) * .9) * r;
    col += mix(c2, vec3(1), .7) * (ln(d, .012) + ln(d, .07) * .25) * outside * 1.5;
  }

  // tanduk oni raksasa (mythic+)
  if (myth > .5) {
    vec2 h = vec2(abs(q.x), q.y);
    float u = clamp((h.y - .75) / 1.45, 0., 1.);
    float cx = .45 + .85 * u * u;
    float d = abs(h.x - cx) - .17 * (1. - u);
    if (h.y > .75 && h.y < 2.2 && outside > .5) {
      if (d < 0.) col = mix(vec3(.08, 0., .03), c2, pow(fract(u * 5. - t * 3.), 3.));
      col += hot * ln(d, .018) * 1.8;
    }
  }

  // hantaman kanji
  if (epic > .5 && su > 0.) {
    float g = leg > .5 ? 59. : (myth > .5 ? 56. : 50.);
    vec2 uv = q / (2.6 + 3. * exp(-su * 16.)) + .5;
    if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) {
      float ch = textureLod(atlas, (vec2(mod(g, 8.), floor(g / 8.)) + vec2(uv.x, 1. - uv.y)) / 8., 0.).a;
      col += mix(vec3(1, .05, .2), vec3(1), exp(-su * 9.)) * ch * exp(-su * 3.5) * 1.6 * mix(.45, 1., outside);
    }
  }

  // ledakan: tiga gelombang kejut + percikan
  if (su > 0.) for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float rr = 1. + max(su - fi * .1, 0.) * 3.2;
    col += mix(c1, c3, fi * .5) * ln(r - rr, .03 + .06 * su) * exp(-su * 2.) * 1.8 * outside;
    float x = a / TAU * (50. + fi * 23.), h = hash(vec2(floor(x), cyc + fi));
    col += hot * ln(r - 1. - su * (1. + 3. * h), .14) * ln(fract(x) - .5, .15) * exp(-su * 2.) * 1.8 * outside;
  }

  // pengisian energi tersedot ke dalam sebelum meledak
  float x = a / TAU * 60., h = hash(vec2(floor(x), 5.));
  col += hot * ln(fract(r * 1.5 + charge * 3. + h) - .5, .07) * ln(fract(x) - .5, .15) * charge * 1.5 * outside;

  col *= mix(.0, 1., max(outside, hit * .35)) * (1. - smoothstep(2.05, 2.5, length(q0))) * power2;
  col += hot * exp(-su * 14.) * step(0., su) * .55 * (1. - smoothstep(.5, 2.2, length(q0)));
  col += mix(c1, vec3(1), .6) * (ln(length(q0) - 1.035, .022) * 1.4);

  float edge = 1. - smoothstep(.84, 1., max(abs(v.x), abs(v.y)));
  col = (1. - exp(-col * (1.25 + .3 * power))) * edge;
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
      glow += textureLod(tex, uv + off, float(l)).rgb * .12;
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
  cv.width = cv.height = 512;
  const c = cv.getContext("2d")!;
  c.font = '900 52px "Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif';
  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.textBaseline = "middle";
  Array.from(KANA).slice(0, 64).forEach((ch, i) => c.fillText(ch, (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 34));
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