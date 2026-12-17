"use client";

/**
 * Aura WebGL: domain warping, render HDR + bloom + tone mapping, bara GPU,
 * dan lapisan depan yang menjilat di atas cincin.
 *
 * - Satu konteks WebGL dipakai bersama, satu loop bersama.
 * - compact (dock): tanpa bloom dan tanpa bara.
 * - Berhenti saat offscreen / tab disembunyikan / di dalam .rf-still.
 * - Tanpa WebGL: pendar radial diam.
 */

import { useEffect, useRef } from "react";

type Theme = "light" | "dark" | "cute";

type Props = {
  /** Tiga warna "r,g,b": utama, aksen, terang. */
  colors: [string, string, string];
  strength: number;
  /** Kecepatan naik (1 = normal). */
  speed?: number;
  /** Kepekatan asap hitam (0 = tanpa). */
  smoke?: number;
  theme?: Theme;
  /** Indeks rank (0..13): menentukan tinggi api, jumlah bara, dan petir. */
  tier?: number;
  compact?: boolean;
  /** "front" = lidah energi tipis di atas cincin. Render SETELAH kotak avatar. */
  layer?: "back" | "front";
};

const SPAN = 2.8;
const LIFT = 0.3;
const MAX_EMBERS = 90;

const QUAD_VS = `
attribute vec2 p; varying vec2 v;
void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;

const HEAD = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;`;

const SCENE_FS = `${HEAD}
uniform vec3 c1, c2, c3;
uniform float t, power, smoke, theme, tier, front, enc;

float hash(vec2 p){
  p = mod(p, 289.0);
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){
  float s = 0.0, a = 0.54;
  for (int i = 0; i < 4; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.48; }
  return s;
}
float bolt(vec2 q, float id){
  float clock = t * (1.25 + id * 0.31) + id * 3.7;
  float k = floor(clock), ph = fract(clock);
  float on = step(0.58, hash(vec2(k, id))) * exp(-ph * 5.0) * (0.65 + 0.35 * sin(ph * 70.0));
  float ang = (hash(vec2(k, id + 9.0)) - 0.5) * 4.6 + 1.5708;
  vec2 dir = vec2(cos(ang), sin(ang));
  float along = dot(q, dir), side = dot(q, vec2(-dir.y, dir.x));
  float len = 1.55 + hash(vec2(k, id + 4.0)) * 0.75;
  float u = (along - 0.98) / (len - 0.98);
  float j = (noise(vec2(along * 5.0, k + id)) - 0.5) * 0.42 + (noise(vec2(along * 16.0, k)) - 0.5) * 0.13;
  float d = abs(side - j * sin(clamp(u, 0.0, 1.0) * 2.6));
  float m = smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.55, 1.0, u));
  return on * m * min(0.018 / (d + 0.006), 3.0) * exp(-d * 9.0);
}

void main(){
  vec2 q = v * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(q);
  float cute = step(1.5, theme);
  float dark = step(0.5, theme) * (1.0 - cute);
  float light = 1.0 - step(0.5, theme);

  // Domain warping: arus yang melilit sambil naik.
  vec2 f = vec2(q.x * 1.35, q.y * 0.9 - t * 1.05);
  vec2 w1 = vec2(fbm(f + vec2(0.0, t * 0.18)), fbm(f + vec2(5.2, 1.3 - t * 0.12)));
  vec2 w2 = vec2(fbm(f + 2.4 * w1 + vec2(1.7, 9.2)), fbm(f + 2.4 * w1 + vec2(8.3, 2.8)));
  float n = fbm(f + 2.1 * w2);

  float up = max(q.y, 0.0);
  float height = mix(0.55, 1.65, tier) * mix(1.0, 0.72, cute);
  vec2 wq = q + (w2 - 0.5) * vec2(0.75, 0.55) * smoothstep(0.75, 1.8, r);
  float pinch = 1.0 + up * mix(0.58, 0.3, tier);
  float shape = length(vec2(wq.x * pinch, wq.y > 0.0 ? wq.y / (1.0 + height) : wq.y * 1.12));
  float body = 1.0 - smoothstep(0.9, 1.5 + 0.18 * tier, shape);

  float e = body * (0.32 + 1.55 * n) - (1.0 - body) * 0.25;
  float flame = smoothstep(0.34, 0.92, e);
  float core = smoothstep(0.78, 1.28, e) * exp(-max(r - 1.0, 0.0) * 1.25);
  float ridge = pow(1.0 - abs(2.0 * fbm(f * 1.55 + 1.6 * w2) - 1.0), 7.0) * flame;

  vec3 col = mix(c1, c2, smoothstep(0.3, 0.72, w1.y));
  vec3 hdr = col * flame * 1.35 + c2 * ridge * 1.8 + c3 * core * mix(1.1, 2.5, tier) * (1.0 - 0.75 * cute);
  float rim = exp(-abs(r - 1.02) * 7.5);
  hdr += mix(c1, c3, 0.35 * (1.0 - cute)) * rim * (0.45 + n) * mix(0.75, 1.1, tier);
  float a = flame * 0.78 + rim * 0.35;

  float fade = 1.0 - smoothstep(0.66, 0.98, length(v));

  if (front > 0.5) {
    // Hanya lidah tipis di sekitar cincin, lebih kuat di bawah; wajah tetap bersih.
    float band = smoothstep(0.84, 0.98, r) * (1.0 - smoothstep(1.02, 1.3, r));
    float low = 1.0 - smoothstep(-0.55, 0.55, q.y);
    float lick = smoothstep(0.48, 0.8, n) * band * (0.25 + 0.75 * low);
    vec3 fc = mix(col, c3, lick * 0.65) * lick * 1.55 * power;
    fc = 1.0 - exp(-fc);
    gl_FragColor = vec4(fc, max(fc.r, max(fc.g, fc.b)) * 0.9);
    return;
  }

  // Gelap: pita asap hitam + petir di rank tinggi.
  float soot = smoothstep(0.42, 0.7, fbm(f * 1.25 + w1 * 1.8 + 11.0)) * body * smoke * dark;
  hdr *= 1.0 - soot * 0.88;
  a = max(a, soot * 0.72);
  if (dark > 0.5 && tier > 0.2) {
    float z = bolt(q, 1.0);
    if (tier > 0.45) z += bolt(q, 2.0);
    if (tier > 0.75) z += bolt(q, 3.0);
    hdr += mix(c2, c3, 0.6) * z * 2.4;
    a += z * 0.75;
  }

  // Terang: berkas cahaya.
  if (light > 0.5) {
    float ang = atan(q.y, q.x);
    float ray = noise(vec2(ang * 5.5 + 20.0, t * 0.22)) * noise(vec2(ang * 11.0 + 40.0, -t * 0.31));
    ray = smoothstep(0.16, 0.58, ray) * smoothstep(0.95, 1.2, r) * exp(-(r - 1.0) * mix(2.5, 1.25, tier));
    hdr = hdr * mix(0.9, 0.62, tier) + mix(c1, c3, 0.2) * ray * 1.15;
    a += ray * 0.45;
  }

  // Imut: cangkang gelembung sabun.
  if (cute > 0.5) {
    float R = 1.27 + (w1.x - 0.5) * 0.24;
    float shell = exp(-abs(r - R) * 10.0) + 0.3 * smoothstep(R, R - 0.4, r);
    vec3 iri = 0.55 + 0.45 * cos(6.2831 * (n * 0.9 + r * 0.55 - t * 0.08 + vec3(0.0, 0.33, 0.67)));
    hdr = hdr * 0.5 + mix(c1, iri, 0.5) * shell * 0.68;
    a += shell * 0.5;
  }

  hdr *= power * fade;
  a = clamp(a * power * fade, 0.0, 1.0);
  gl_FragColor = vec4(hdr * enc, a);
}`;

const EMBER_VS = `
attribute vec4 s;
uniform float t, px, tier, theme, enc;
uniform vec3 c2, c3;
varying vec4 col;
void main(){
  float life = fract(s.x + t * (0.16 + s.y * 0.24));
  float ang = (s.z - 0.5) * 5.2 + 1.5708;
  vec2 p = vec2(cos(ang), sin(ang)) * (0.98 + s.w * 0.25);
  p.y += life * (0.8 + 1.7 * tier) * (0.55 + s.y);
  p.x *= 1.0 - life * 0.38;
  p.x += sin(life * 7.0 + s.w * 6.28 + t * 0.7) * 0.2 * life;
  float a = smoothstep(0.0, 0.12, life) * pow(1.0 - life, 1.5);
  a *= 0.65 + 0.35 * sin(t * (5.0 + s.z * 7.0) + s.w * 20.0);
  col = vec4(mix(c3, c2, life) * a * 3.4 * enc, a);
  gl_Position = vec4((p - vec2(0.0, ${(LIFT * 2).toFixed(2)})) / ${SPAN.toFixed(2)}, 0.0, 1.0);
  gl_PointSize = max(2.0, px * (0.009 + s.w * 0.014) * (theme > 1.5 ? 1.35 : 1.0));
}`;

const EMBER_FS = `
precision mediump float;
varying vec4 col;
void main(){
  vec2 d = gl_PointCoord * 2.0 - 1.0;
  float k = exp(-dot(d, d) * 3.5);
  gl_FragColor = col * k;
}`;

const BLUR_FS = `${HEAD}
uniform sampler2D tex;
uniform vec2 dir;
uniform float cut;
vec3 tap(vec2 uv){ return max(texture2D(tex, uv).rgb - cut, 0.0); }
void main(){
  vec2 uv = v * 0.5 + 0.5;
  vec3 c = tap(uv) * 0.227
    + (tap(uv + dir * 1.385) + tap(uv - dir * 1.385)) * 0.316
    + (tap(uv + dir * 3.231) + tap(uv - dir * 3.231)) * 0.070;
  gl_FragColor = vec4(c, 1.0);
}`;

const COMP_FS = `${HEAD}
uniform sampler2D tex, bloom;
void main(){
  vec2 uv = v * 0.5 + 0.5;
  vec4 s = texture2D(tex, uv);
  float fade = 1.0 - smoothstep(0.7, 0.99, length(v));
  vec3 b = texture2D(bloom, uv).rgb * fade;
  vec3 c = 1.0 - exp(-(s.rgb * 4.0 + b * 4.6) * 1.15);
  float glow = max(c.r, max(c.g, c.b));
  float a = clamp(max(s.a, glow * 0.88), 0.0, 1.0);
  gl_FragColor = vec4(min(c, vec3(a)), a);
}`;

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Target = { tex: WebGLTexture; fb: WebGLFramebuffer };
type State = {
  gl: WebGLRenderingContext;
  scene: Prog; ember: Prog; blur: Prog; comp: Prog;
  quad: WebGLBuffer; seeds: WebGLBuffer;
  targets: Map<number, [Target, Target, Target]>;
};

let state: State | null = null;
let failed = false;

function makeProg(gl: WebGLRenderingContext, vs: string, fs: string, attr: string, names: string[]): Prog {
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
    gl.attachShader(p, sh);
  }
  gl.bindAttribLocation(p, 0, attr);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
  return { p, u: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) };
}

function init(): State | null {
  if (state || failed) return state;
  const gl = document.createElement("canvas").getContext("webgl", { antialias: false, depth: false });
  if (!gl) { failed = true; return null; }
  if (gl.isContextLost()) return null;
  try {
    const quad = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const seeds = gl.createBuffer()!;
    let x = 1234567;
    const rand = () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296);
    gl.bindBuffer(gl.ARRAY_BUFFER, seeds);
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: MAX_EMBERS * 4 }, rand), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    state = {
      gl, quad, seeds, targets: new Map(),
      scene: makeProg(gl, QUAD_VS, SCENE_FS, "p", ["c1", "c2", "c3", "t", "power", "smoke", "theme", "tier", "front", "enc"]),
      ember: makeProg(gl, EMBER_VS, EMBER_FS, "s", ["t", "px", "tier", "theme", "enc", "c2", "c3"]),
      blur: makeProg(gl, QUAD_VS, BLUR_FS, "p", ["tex", "dir", "cut"]),
      comp: makeProg(gl, QUAD_VS, COMP_FS, "p", ["tex", "bloom"]),
    };
    gl.canvas.addEventListener("webglcontextlost", () => { state = null; });
  } catch (err) {
    console.warn("[AuraCanvas]", err);
    failed = true;
  }
  return state;
}

function target(gl: WebGLRenderingContext, size: number): Target {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { tex, fb };
}

function targetsFor(s: State, size: number) {
  let set = s.targets.get(size);
  if (!set) {
    if (s.targets.size >= 6) {
      s.targets.forEach((old) => old.forEach((o) => { s.gl.deleteTexture(o.tex); s.gl.deleteFramebuffer(o.fb); }));
      s.targets.clear();
    }
    const small = size >> 2;
    set = [target(s.gl, size), target(s.gl, small), target(s.gl, small)];
    s.targets.set(size, set);
  }
  return set;
}

type Opts = {
  rgb: number[][]; t: number; power: number; smoke: number;
  theme: number; tier: number; front: boolean; rich: boolean;
};

function render(s: State, size: number, o: Opts): HTMLCanvasElement {
  const { gl } = s;
  const out = gl.canvas as HTMLCanvasElement;
  if (out.width < size || out.height < size) out.width = out.height = Math.max(out.width, out.height, size);

  const bloom = o.rich && !o.front;
  const set = bloom ? targetsFor(s, size) : null;
  const enc = bloom ? 0.25 : 1;
  const quad = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, s.quad);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, set ? set[0].fb : null);
  gl.viewport(0, 0, size, size);
  gl.useProgram(s.scene.p);
  const u = s.scene.u;
  (["c1", "c2", "c3"] as const).forEach((n, i) => gl.uniform3f(u[n], o.rgb[i][0], o.rgb[i][1], o.rgb[i][2]));
  gl.uniform1f(u.t, o.t);
  gl.uniform1f(u.power, o.power);
  gl.uniform1f(u.smoke, o.smoke);
  gl.uniform1f(u.theme, o.theme);
  gl.uniform1f(u.tier, o.tier);
  gl.uniform1f(u.front, o.front ? 1 : 0);
  gl.uniform1f(u.enc, enc);
  quad();
  if (!set) return out;

  // Bara: titik-titik aditif, posisinya dihitung di GPU.
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.useProgram(s.ember.p);
  const e = s.ember.u;
  gl.uniform1f(e.t, o.t);
  gl.uniform1f(e.px, size);
  gl.uniform1f(e.tier, o.tier);
  gl.uniform1f(e.theme, o.theme);
  gl.uniform1f(e.enc, enc);
  gl.uniform3f(e.c2, o.rgb[1][0], o.rgb[1][1], o.rgb[1][2]);
  gl.uniform3f(e.c3, o.rgb[2][0], o.rgb[2][1], o.rgb[2][2]);
  gl.bindBuffer(gl.ARRAY_BUFFER, s.seeds);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.POINTS, 0, Math.round(10 + o.tier * (MAX_EMBERS - 10)));
  gl.disable(gl.BLEND);

  // Bloom: blur dua arah di seperempat resolusi.
  const small = size >> 2;
  gl.useProgram(s.blur.p);
  gl.uniform1i(s.blur.u.tex, 0);
  gl.activeTexture(gl.TEXTURE0);
  const pass = (from: Target, to: Target, x: number, y: number, cut: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb);
    gl.viewport(0, 0, small, small);
    gl.bindTexture(gl.TEXTURE_2D, from.tex);
    gl.uniform2f(s.blur.u.dir, x / small, y / small);
    gl.uniform1f(s.blur.u.cut, cut);
    quad();
  };
  pass(set[0], set[1], 1.2, 0, 0.13);
  pass(set[1], set[2], 0, 1.2, 0);
  pass(set[2], set[1], 2.4, 0, 0);
  pass(set[1], set[2], 0, 2.4, 0);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, size, size);
  gl.useProgram(s.comp.p);
  gl.uniform1i(s.comp.u.tex, 0);
  gl.uniform1i(s.comp.u.bloom, 1);
  gl.bindTexture(gl.TEXTURE_2D, set[0].tex);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, set[2].tex);
  quad();
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return out;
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

const THEME_ID: Record<Theme, number> = { light: 0, dark: 1, cute: 2 };

export default function AuraCanvas({
  colors, strength, speed = 1, smoke = 0, theme = "light", tier = 5, compact = false, layer = "back",
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [a, b, c] = colors;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rgb = [a, b, c].map((s) => s.split(",").map((n) => Number(n) / 255));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true;

    const draw = (seconds: number) => {
      if (!canvas.clientWidth) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const raw = canvas.clientWidth * (compact ? 0.6 : 0.75 * dpr);
      const size = Math.min(640, Math.max(64, Math.ceil(raw / 32) * 32));
      if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
      ctx.clearRect(0, 0, size, size);
      const s = init();
      if (!s || s.gl.isContextLost()) {
        if (layer === "front") return;
        const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        glow.addColorStop(0.3, `rgba(${a},${Math.min(1, strength * 0.6)})`);
        glow.addColorStop(1, `rgba(${a},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);
        return;
      }
      const out = render(s, size, {
        rgb,
        t: (seconds * Math.min(1.8, 0.45 + speed * 0.4)) % 600,
        power: Math.min(1.35, 0.55 + strength * 0.5),
        smoke,
        theme: THEME_ID[theme],
        tier: Math.min(1, Math.max(0, (tier - 1) / 12)),
        front: layer === "front",
        rich: !compact,
      });
      // Origin WebGL di kiri-bawah, drawImage di kiri-atas.
      ctx.drawImage(out, 0, out.height - size, size, size, 0, 0, size, size);
    };

    const run = (seconds: number) => {
      if (visible && !document.hidden && !canvas.closest(".rf-still")) draw(seconds);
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
  }, [a, b, c, strength, speed, smoke, theme, tier, compact, layer]);

  const offset = -(SPAN - 1) * 50;
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ position: "absolute", left: `${offset}%`, top: `${offset - LIFT * 100}%`, width: `${SPAN * 100}%`, height: `${SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" }}
    />
  );
}