"use client";

import { useEffect, useRef } from "react";

type Props = {
  /** Tiga warna "r,g,b": utama, aksen, terang. */
  colors: [string, string, string];
  strength: number;
  /** Kecepatan naik (1 = normal). */
  speed?: number;
  /** Kepekatan asap hitam (0 = tanpa). */
  smoke?: number;
};

// Kanvas 280% bingkai, digeser ke atas karena aura memanjang ke atas.
const SPAN = 2.8;
const LIFT = 0.3;
/** Aura itu lembut, jadi cukup dirender di setengah resolusi. */
const RES = 0.5;

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `
precision mediump float;
varying vec2 v;
uniform vec3 c1, c2, c3;
uniform float t, power, smoke;
float hash(vec2 p){ return fract(sin(dot(mod(p, 64.0), vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ return 0.57 * noise(p) + 0.29 * noise(p * 2.03) + 0.14 * noise(p * 4.01); }
void main(){
  // Satuan: 1.0 = jari-jari bingkai, pusat di tengah foto, y ke atas.
  vec2 q = v * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(vec2(q.x, q.y * (q.y > 0.0 ? 0.55 : 1.1)));
  if (smoke > 0.0) {
    // Sisi gelap: badan api hitam, hanya tepi lidahnya yang menyala.
    float up = smoothstep(-0.6, 1.2, q.y);
    float bend = (noise(vec2(q.x * 1.4, q.y * 1.2 - t * 1.6)) - 0.5) * 0.9 * up;
    float n = fbm(vec2((q.x + bend) * 2.8, q.y * 1.25 - t * 2.6));
    float d = r - 1.05 - (n - 0.42) * (0.55 + 1.5 * up) * min(power, 1.2);
    float body = 1.0 - smoothstep(-0.04, 0.2, d);
    float rim = exp(-abs(d - 0.07) * 13.0);
    float vein = smoothstep(0.55, 0.8, fbm(vec2(q.x * 4.0 + bend * 3.0, q.y * 2.0 - t * 3.4)));
    vec3 dc = c1 * (0.04 + vein * body * 0.55);
    dc = mix(dc, c1, rim) + c3 * rim * rim * rim * 0.45;
    float da = clamp(max(body * 0.94, rim), 0.0, 1.0);
    da *= 1.0 - smoothstep(0.78, 1.0, max(abs(v.x), abs(v.y)));
    gl_FragColor = vec4(min(dc, vec3(1.0)) * da, da);
    return;
  }
  float dome = exp(-pow(max(r - 0.85, 0.0) * 2.1, 2.0));
  dome *= 1.0 - smoothstep(0.82, 1.0, max(abs(v.x), abs(v.y)));
  float wave = fbm(vec2(q.x * 1.6, q.y - t * 0.6)) - 0.5;
  float veins = smoothstep(0.38, 0.75, fbm(vec2(q.x * 3.2 + wave * 2.2, q.y * 1.3 - t * 1.5)));
  float a = clamp(dome * (0.28 + veins) * power, 0.0, 1.0);
  vec3 col = mix(c1, c2, smoothstep(0.35, 0.7, noise(vec2(q.x * 1.3, q.y - t))));
  col = mix(col, c3, veins * veins * 0.6);
  col *= 1.0 - smoke * smoothstep(0.45, 0.75, fbm(vec2(q.x * 2.4 + 7.0, q.y * 1.1 - t)));
  gl_FragColor = vec4(col * a, a);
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
  loc = Object.fromEntries(["c1", "c2", "c3", "t", "power", "smoke"].map((n) => [n, ctx.getUniformLocation(program, n)]));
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
      const size = Math.max(1, Math.round(canvas.clientWidth * RES));
      if (canvas.width !== size) canvas.width = canvas.height = size;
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
      if (out.width < size) out.width = out.height = size;
      g.viewport(0, out.height - size, size, size);
      (["c1", "c2", "c3"] as const).forEach((n, i) => g.uniform3f(loc[n], rgb[i][0], rgb[i][1], rgb[i][2]));
      g.uniform1f(loc.t, (seconds * speed * 0.6) % 640);
      g.uniform1f(loc.power, strength);
      g.uniform1f(loc.smoke, smoke);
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