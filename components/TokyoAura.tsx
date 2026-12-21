"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";
import { AURA_LIFT, AURA_SPAN } from "./aura-fx";

/** KYUBI NEON: ekor rubah plasma, torii neon, matahari garis, hujan katakana, api roh, tebasan. */
type Props = {
  colors: [string, string, string];
  strength: number;
  /** 0..1 (tier / 13). */
  grade: number;
  speed?: number;
  prism?: boolean;
  compact?: boolean;
};

const PERIOD = 6;
const CUT = 0.8;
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
  float hit = su > 0. ? exp(-su * 3.5) * epic : 0.;
  float cyc = floor(t / ${PERIOD}.);

  // glitch: irisan layar tergeser saat tebasan
  vec2 q = q0;
  float row = floor(q.y * 11.);
  q.x += (hash(vec2(row, floor(t * 24.))) - .5) * .5 * hit * step(.55, hash(vec2(row, cyc)));
  float r = length(q), a = atan(q.y, q.x);
  float outside = smoothstep(.99, 1.04, r);
  vec3 col = vec3(0);

  // matahari neon bergaris
  float stripe = step(.28 + .3 * clamp(-q.y * .5 + .5, 0., 1.), fract(q.y * 7. + t * .6));
  float sun = 1. - smoothstep(1.6, 1.63, r);
  col += mix(c2, c3, clamp(q.y * .6 + .3, 0., 1.)) * sun * stripe * .28;
  col += c2 * ln(r - 1.63, .014) * .6;

  // hujan katakana
  if (lite < .5) {
    float cx = floor(q.x * 8.), sp = .7 + hash(vec2(cx, 3.)) * 1.3;
    float y = q.y * 7. + t * sp * 5.;
    vec2 id = vec2(cx, floor(y));
    float g = floor(hash(id + floor(t * 3. + hash(id) * 5.)) * 64.);
    vec2 f = vec2(fract(q.x * 8.), 1. - fract(y));
    float ch = textureLod(atlas, (vec2(mod(g, 8.), floor(g / 8.)) + f) / 8., 0.).a;
    float trail = fract(-floor(y) / 14. - hash(vec2(cx, 8.)));
    col += mix(c1, vec3(1), step(.93, trail) * .8) * ch * pow(trail, 3.) * smoothstep(1.1, 1.5, abs(q.x)) * .9;
  }

  // torii neon (epic+)
  if (epic > .5) {
    float x = abs(q.x);
    float d = box(vec2(q.x, q.y - 1.38 - .085 * q.x * q.x), vec2(1.8, .075));
    d = min(d, box(q - vec2(0, 1.06), vec2(1.55, .045)));
    d = min(d, box(vec2(x - 1.34 - (.4 - q.y) * .05, q.y + .2), vec2(.07, 1.55)));
    float flick = .8 + .2 * step(.08, hash(vec2(floor(t * 14.), 2.)));
    vec3 tc = mix(vec3(1, .08, .25), c2, .25);
    col += tc * (ln(d, .016) * 1.5 + exp(-abs(d) * 14.) * .35 + step(d, 0.) * .12) * flick;
    col += vec3(1) * ln(d, .007) * pow(.5 + .5 * sin(q.x * 3. + q.y * 3. - t * 5.), 12.);
  }

  // ekor kyubi: api plasma yang meliuk
  float n = tier > 10.5 ? 9. : max(1., min(tier, 8.));
  float spread = min(.55, 4.6 / n);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    if (fi >= n) break;
    float an = PI * .5 + (fi - (n - 1.) * .5) * spread + .14 * sin(t * 1.3 + fi * 1.9);
    vec2 p = rot(-an) * (q - vec2(0, -.25));
    float L = 2.15 + .2 * sin(fi * 2.4 + t * 2.);
    float u = p.x / L;
    if (u < 0. || u > 1.1) continue;
    float w = p.y - sin(u * 5. - t * 3.4 + fi * 1.7) * .25 * u - (fi - (n - 1.) * .5) * .06 * u * u * 4.;
    float fl = fbm(vec2(p.x * 3.5 - t * 4., w * 6. + fi * 7.));
    float hw = .25 * pow(max(sin(PI * pow(clamp(u, 0., 1.), .8)), 0.), .8) * (.65 + .7 * fl);
    float d = abs(w) - hw;
    vec3 tc = mix(c1, c2, smoothstep(.35, .85, u + (fl - .5) * .5));
    tc = mix(tc, c3, smoothstep(.75, 1., u));
    float body = (1. - smoothstep(-.06, .02, d)) * (.18 + .7 * pow(fl, 2.));
    col += (tc * (body + ln(d, .014) * .85 + exp(-max(d, 0.) * 13.) * .12) + vec3(1) * ln(w, .012) * pow(fract(u * 2. - t * 1.2 + fi * .3), 8.))
           * smoothstep(1.0, 1.35, r) * (1. - smoothstep(.92, 1.1, u));
  }

  // telinga rubah (mythic+)
  if (myth > .5) {
    vec2 p = vec2(abs(q.x), q.y);
    p = rot(.52) * (p - vec2(.52, .88));
    p.y -= .06;
    float d = max(abs(p.x) * 1.9 + p.y - .55, -p.y);
    float d2 = max(abs(p.x) * 2.4 + p.y - .34, .06 - p.y);
    if (d < 0.) col = mix(col, c1 * .12, outside * .9);
    col += (mix(c3, vec3(1), .3) * ln(d, .018) * 1.4 + c2 * (ln(d2, .012) + step(d2, 0.) * .35)) * outside;
  }

  // mandala berputar (legendary)
  if (leg > .5) {
    float k = abs(fract((a + t * .18) / TAU * 24.) - .5);
    col += c3 * step(k, .12 * (1. - smoothstep(1.7, 2.3, r))) * smoothstep(1.72, 1.78, r) * (1. - smoothstep(1.9, 2.3, r)) * .7;
    float ph = fract(t * .5);
    col += c1 * ln(r - 1. - ph * 1.3, .02 + ph * .04) * (1. - ph);
  }

  col *= outside * (1. - smoothstep(2.0, 2.5, r));

  // bingkai: dua busur energi berkejaran
  float wob = (fbm(vec2(a * 5., t * 3.)) - .5) * .07;
  col += mix(c1, c2, .5 + .5 * sin(a * 2. - t * 3.)) * (ln(r - 1.035 - wob, .016) + ln(r - 1.035, .008));
  col += vec3(1) * ln(r - 1.035, .012) * (pow(.5 + .5 * cos(a - t * 2.6), 30.) + pow(.5 + .5 * cos(a + t * 1.9), 30.));

  // kelopak sakura neon berjatuhan
  if (lite < .5) for (int l = 0; l < 2; l++) {
    float fl = float(l);
    vec2 p = q0 * (2.6 + fl * 1.6);
    p.y += t * (1.1 + fl * .5); p.x += sin(p.y * .9 + t + fl * 3.) * .35;
    vec2 id = floor(p), f = fract(p) - .5;
    if (hash(id + fl * 31.) > .84) {
      f = rot(t * (1. + hash(id) * 3.)) * f;
      float d = length(f * vec2(1., 2.1)) - .17 + .07 * ln(f.y, .05) * step(0., f.x);
      col += mix(vec3(1, .45, .75), c3, .25) * (1. - smoothstep(-.02, .03, d)) * outside * (1. - smoothstep(1.8, 2.4, r)) * .85;
    }
  }

  // api roh mengorbit, lewat depan dan belakang foto (mythic+)
  if (myth > .5) for (int i = 0; i < 5; i++) {
    float fi = float(i);
    if (fi >= (leg > .5 ? 5. : 3.)) break;
    for (int j = 0; j < 7; j++) {
      float fj = float(j);
      float th = t * 1.5 + fi * TAU / (leg > .5 ? 5. : 3.) - fj * .085;
      vec2 c = rot(.25 * sin(t * .4)) * vec2(cos(th) * 1.38, sin(th) * .55 - .25);
      if (sin(th) > 0. && r < 1.02) continue;
      vec2 d = q - c - vec2(0, fj * .018);
      float s = .085 * (1. - fj / 8.);
      float fire = exp(-dot(d, d) / (s * s) * (1. + noise(d * 20. - t * 8.)));
      col += mix(c2, c3, fj / 7.) * fire * .55 + vec3(1) * pow(fire, 5.) * step(fj, .5);
    }
  }

  // tebasan iaido (epic+), melintas di atas foto
  if (hit > .001) {
    float an = .35 + hash(vec2(cyc, 4.)) * .5;
    float d = dot(q0, vec2(-sin(an), cos(an)));
    float along = dot(q0, vec2(cos(an), sin(an)));
    float head = 1. - smoothstep(-.1, .1, along - (su * 22. - 2.4));
    float taper = max(0., 1. - along * along / 5.);
    col += (vec3(1) * ln(d, .004 + .02 * taper * exp(-su * 6.)) * 2. + c1 * ln(d, .11) * .7) * head * taper * exp(-su * 3.);
    col += c3 * ln(r - 1. - su * 2.6, .025 + su * .08) * hit * outside;
    float sp = hash(vec2(floor(a * 22.), cyc));
    col += mix(c2, vec3(1), .5) * step(.6, sp) * ln(r - 1.1 - su * (1. + 3. * sp), .1) * ln(fract(a * 22.) - .5, .14) * hit * 2.;
  }

  // petir (mythic+)
  if (myth > .5) {
    float st = floor(t * 12.);
    float a0 = hash(vec2(st, 1.)) * TAU;
    float da = mod(a - a0 + PI, TAU) - PI + (fbm(vec2(r * 9., st)) - .5) * .5;
    col += mix(c1, vec3(1), .65) * ln(da * r, .012) * outside * (1. - smoothstep(1.5, 2.1, r)) * step(.55, hash(vec2(st, 7.))) * 1.3;
  }

  float edge = 1. - smoothstep(.82, 1., max(abs(v.x), abs(v.y)));
  col = (1. - exp(-col * (.95 + .3 * power))) * edge;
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
      glow += textureLod(tex, uv + off, float(l)).rgb * .085;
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