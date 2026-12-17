"use client";

import { useEffect, useRef } from "react";

type Props = {
  /** Tiga warna "r,g,b": utama, aksen, terang. */
  colors: [string, string, string];
  strength: number;
  /** Kecepatan (1 = normal). */
  speed?: number;
  /** Tepi gelap di sekitar aura (0 = tanpa), dipakai sisi dark. */
  smoke?: number;
};

/**
 * GANTI GAYA AURA DI SINI:
 *   "ki"      = lidah energi tajam ala Dragon Ball
 *   "nen"     = selubung energi tembus pandang dengan arus cahaya ala Hunter x Hunter
 *   "eclipse" = korona gerhana: serat cahaya memancar dari tepi bingkai
 */
const STYLE: "ki" | "nen" | "eclipse" = "ki";

const SPAN = 2.8;
const LIFT = 0.3;
const RES = 0.75;

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform vec3 c1, c2, c3;
uniform float t, power, smoke, style;
float hash(vec2 p){
  p = mod(p, 289.0);
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float ridge(vec2 p){ return 1.0 - abs(2.0 * noise(p) - 1.0); }

vec4 ki(vec2 q, float r){
  float up = max(q.y, 0.0);
  float k = smoothstep(-0.9, 0.9, q.y);
  float x = q.x * (1.0 + up * 0.55);
  float d = length(vec2(x, q.y > 0.0 ? q.y * 0.6 : q.y)) - 1.08;
  vec2 p = vec2(q.x * 3.6 * (1.0 + up * 0.3), q.y * 1.15 - t * 2.6);
  float tongue = pow(ridge(p), 2.2) * 0.72 + pow(ridge(p * vec2(2.1, 1.35) + 7.0), 2.6) * 0.34;
  float e = d - tongue * (0.16 + 0.72 * k) * (0.65 + 0.35 * power);
  float fill = 1.0 - smoothstep(-0.02, 0.035, e);
  float inner = 1.0 - smoothstep(-0.3, -0.16, e);
  float edge = exp(-abs(e) * 24.0);
  float halo = exp(-max(e, 0.0) * 5.5) * 0.32;
  float hug = exp(-max(r - 1.0, 0.0) * 6.0);
  vec3 col = c1 * (fill * 0.5 + halo * 1.2) + c2 * inner * 0.35 + mix(c2, c3, 0.65) * edge * 1.15 + c3 * hug * 0.75;
  return vec4(col, fill * 0.55 + edge * 0.65 + halo + hug * 0.55);
}

vec4 nen(vec2 q, float r){
  float up = max(q.y, 0.0);
  float wob = (noise(vec2(q.x * 2.2, q.y * 1.6 - t * 1.4)) - 0.5) * 0.3;
  float d = length(vec2(q.x * (1.0 + up * 0.3), q.y > 0.0 ? q.y * 0.67 : q.y)) - 1.34 - wob;
  float body = 1.0 - smoothstep(-0.04, 0.1, d);
  float depth = clamp(1.0 + d / 0.55, 0.0, 1.0);
  float fres = body * pow(depth, 2.0);
  float bend = (noise(vec2(q.x * 1.5, q.y * 1.2 - t)) - 0.5) * 1.6;
  float lines = pow(ridge(vec2(q.x * 5.2 + bend, q.y * 0.85 - t * 2.2)), 6.0);
  lines += 0.6 * pow(ridge(vec2(q.x * 9.0 + bend * 1.4 + 3.0, q.y * 1.1 - t * 3.3)), 8.0);
  lines *= body;
  float edge = exp(-abs(d) * 17.0);
  float hug = exp(-max(r - 1.0, 0.0) * 5.0);
  float halo = exp(-max(d, 0.0) * 4.5) * 0.25;
  vec3 col = c1 * (fres * 0.8 + body * 0.18 + halo) + c2 * lines * 1.15 + mix(c2, c3, 0.6) * edge * 0.95 + c3 * hug * 0.7;
  return vec4(col, fres * 0.62 + body * 0.12 + lines * 0.75 + edge * 0.6 + halo + hug * 0.5);
}

vec4 eclipse(vec2 q, float r){
  vec2 dir = q / max(r, 0.001);
  float o = max(r - 1.0, 0.0);
  float top = 0.5 + 0.5 * dir.y;
  float sway = (noise(dir * 2.0 + t * 0.25) - 0.5) * o * 0.5;
  vec2 rd = mat2(cos(sway), sin(sway), -sin(sway), cos(sway)) * dir;
  float a1 = ridge(rd * 7.0 + vec2(t * 0.22, 4.0));
  float a2 = ridge(rd * 15.0 + vec2(9.0, -t * 0.3));
  float fil = pow(a1, 3.0) * 0.8 + pow(a2, 4.0) * 0.55;
  float len = (0.28 + 0.62 * noise(rd * 3.2 + t * 0.35)) * (0.65 + 0.75 * top) * (0.7 + 0.3 * power);
  float reach = exp(-o / len * 2.4);
  float flow = 0.7 + 0.3 * sin(o * 9.0 - t * 5.0 + a1 * 6.0);
  float rays = fil * reach * flow;
  float ring = exp(-abs(r - 1.02) * 13.0);
  float halo = exp(-o * 3.8) * 0.48;
  vec3 col = c1 * (halo + rays * 0.8) + c2 * rays * 0.85 + c3 * (ring * 1.2 + rays * rays * 0.8);
  return vec4(col, rays * 0.95 + ring * 0.85 + halo);
}

void main(){
  // Satuan: 1.0 = jari-jari bingkai, pusat di tengah foto, y ke atas.
  vec2 q = v * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(q);
  vec4 o = style < 0.5 ? ki(q, r) : style < 1.5 ? nen(q, r) : eclipse(q, r);
  float fade = 1.0 - smoothstep(0.72, 0.99, length(v));
  float k = power * fade;
  float a = clamp(o.a * k, 0.0, 1.0);
  vec3 col = 1.0 - exp(-o.rgb * k * 1.35);
  // Sisi dark: tepian luar sedikit digelapkan supaya warnanya lebih dalam.
  float shade = smoke * 0.3 * exp(-max(r - 1.25, 0.0) * 2.5) * smoothstep(1.05, 1.5, r) * fade;
  a = max(a, shade * min(power, 1.0));
  gl_FragColor = vec4(min(col, vec3(a)), a);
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
  loc = Object.fromEntries(["c1", "c2", "c3", "t", "power", "smoke", "style"].map((n) => [n, ctx.getUniformLocation(program, n)]));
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

export default function AuraCanvas({ colors, strength, speed = 1, smoke = 0 }: Props) {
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
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const size = Math.min(640, Math.max(1, Math.round(canvas.clientWidth * RES * dpr)));
      if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
      ctx.clearRect(0, 0, size, size);
      const g = init();
      if (!g || g.isContextLost()) {
        // Cadangan tanpa WebGL: pendar diam.
        const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        glow.addColorStop(0.3, `rgba(${a},${Math.min(1, strength * 0.6)})`);
        glow.addColorStop(1, `rgba(${a},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);
        return;
      }
      const out = g.canvas as HTMLCanvasElement;
      if (out.width < size || out.height < size) out.width = out.height = Math.max(out.width, out.height, size);
      g.viewport(0, out.height - size, size, size);
      (["c1", "c2", "c3"] as const).forEach((n, i) => g.uniform3f(loc[n], rgb[i][0], rgb[i][1], rgb[i][2]));
      g.uniform1f(loc.t, (seconds * speed * 0.6) % 640);
      g.uniform1f(loc.power, strength);
      g.uniform1f(loc.smoke, smoke);
      g.uniform1f(loc.style, STYLE === "ki" ? 0 : STYLE === "nen" ? 1 : 2);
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
  }, [a, b, c, strength, speed, smoke]);

  const offset = `${-(SPAN - 1) * 50}%`;
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ position: "absolute", left: offset, top: `${-(SPAN - 1) * 50 - LIFT * 100}%`, width: `${SPAN * 100}%`, height: `${SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" }}
    />
  );
}