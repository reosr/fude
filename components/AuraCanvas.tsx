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
  /** Jumlah percikan bara yang naik (0 = tanpa, 1 = normal). */
  embers?: number;
};

// Kanvas 280% bingkai, digeser ke atas karena aura memanjang ke atas.
const SPAN = 2.8;
const LIFT = 0.3;
/** Aura itu lembut, jadi cukup dirender di setengah resolusi. */
const RES = 0.5;

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform vec3 c1, c2, c3;
uniform float t, power, smoke, embers;

float hash(vec2 p){ return fract(sin(dot(mod(p, 64.0), vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ return 0.57 * noise(p) + 0.29 * noise(p * 2.03) + 0.14 * noise(p * 4.01); }
// Empat oktaf: dipakai sekali saja untuk lidah api utama.
float fbm4(vec2 p){ return 0.5 * noise(p) + 0.27 * noise(p * 2.03 + 3.1) + 0.15 * noise(p * 4.01 + 7.7) + 0.08 * noise(p * 8.05 + 1.3); }

// Percikan bara: dua lapis butir yang melayang naik sambil bergoyang dan berkedip.
float ember(vec2 q){
  float e = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float sc = 6.0 + fi * 5.0;
    vec2 g = vec2(q.x * sc + fi * 3.7, q.y * sc - t * (1.1 + fi * 0.7));
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float h = hash(id + fi * 19.0);
    float h2 = hash(id + 7.3 + fi * 5.0);
    vec2 pos = (vec2(h, h2) - 0.5) * 0.36 + vec2(sin(t * 2.0 + h * 6.28) * 0.12, 0.0);
    float d = length(f - pos);
    float dot_ = 1.0 - smoothstep(0.0, 0.07 + 0.05 * h2, d);
    float on = step(0.7, h);
    e += dot_ * on * (0.55 + 0.45 * sin(t * 7.0 + h * 40.0));
  }
  return e;
}

void main(){
  // Satuan: 1.0 = jari-jari bingkai, pusat di tengah foto, y ke atas.
  vec2 q = v * ${SPAN.toFixed(2)} + vec2(0.0, ${(LIFT * 2).toFixed(2)});
  float r = length(vec2(q.x, q.y * (q.y > 0.0 ? 0.55 : 1.1)));
  float rad = max(r - 0.85, 0.0);
  float edge = 1.0 - smoothstep(0.82, 1.0, max(abs(v.x), abs(v.y)));
  float breath = 0.92 + 0.08 * sin(t * 2.3) + 0.04 * sin(t * 5.1 + 1.7);

  // Domain warping: koordinat dibelokkan noise lain, hasilnya aliran energi yang meliuk.
  vec2 p = vec2(q.x * 1.5, q.y * 0.9 - t * 0.9);
  vec2 w = vec2(fbm(p + vec2(0.0, t * 0.25)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.15, 0.0))) - 0.5;
  float body = fbm4(vec2((p.x + w.x * 1.7) * 1.8, (p.y + w.y * 1.7) * 1.1));
  float veins = smoothstep(0.38, 0.75, fbm(vec2(q.x * 3.2 + w.x * 2.2, q.y * 1.3 - t * 1.5)));

  // Tiga lapis cahaya: rim light menempel di cincin, kubah sedang, dan bloom lebar.
  float halo = exp(-rad * 3.4);
  float dome = exp(-pow(rad * 2.1, 2.0));
  float bloom = exp(-rad * 1.1);
  float tongues = smoothstep(0.42, 0.85, body)
    * exp(-pow(max(rad - 0.15, 0.0) * 1.25, 2.0))
    * (0.6 + 0.4 * smoothstep(-0.3, 1.0, q.y));

  float I = halo * 0.75 * breath + dome * (0.28 + veins) + tongues * 0.9 + bloom * 0.35 * (0.5 + body);
  I *= edge * power;

  // Warna: gelap di tepi luar, terang di inti, putih-panas di puncak intensitas.
  vec3 col = mix(c1, c2, smoothstep(0.35, 0.7, noise(vec2(q.x * 1.3, q.y - t))));
  col = mix(col, c3, veins * veins * 0.6 + tongues * 0.35);
  col = mix(c1 * 0.7, col, smoothstep(0.05, 0.5, I));
  col = mix(col, mix(c3, vec3(1.0), 0.65), smoothstep(0.7, 2.2, I) * 0.8);
  col *= 1.0 - smoke * smoothstep(0.45, 0.75, fbm(vec2(q.x * 2.4 + 7.0, q.y * 1.1 - t)));

  // Tone mapping: terang sekali jadi saturasi lembut, bukan terpotong keras.
  float a = 1.0 - exp(-I * 1.5);

  vec3 em = vec3(0.0);
  float ea = 0.0;
  if (embers > 0.0) {
    float mask = exp(-pow(max(r - 1.0, 0.0) * 0.8, 2.0)) * smoothstep(-0.2, 0.5, q.y) * edge;
    ea = clamp(ember(q) * mask * embers, 0.0, 1.0);
    em = mix(c3, vec3(1.0), 0.55) * ea;
  }

  float alpha = clamp(a + ea, 0.0, 1.0);
  vec3 rgb = min(min(col * 1.25, vec3(1.0)) * a + em, vec3(alpha));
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
  loc = Object.fromEntries(["c1", "c2", "c3", "t", "power", "smoke", "embers"].map((n) => [n, ctx.getUniformLocation(program, n)]));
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

export default function AuraCanvas({ colors, strength, speed = 1, smoke = 0, embers = 1 }: Props) {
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
      if (out.width < size || out.height < size) {
        out.width = out.height = Math.max(out.width, out.height, size);
      }
      g.viewport(0, out.height - size, size, size);
      (["c1", "c2", "c3"] as const).forEach((n, i) => g.uniform3f(loc[n], rgb[i][0], rgb[i][1], rgb[i][2]));
      g.uniform1f(loc.t, (seconds * speed * 0.6) % 640);
      g.uniform1f(loc.power, strength);
      g.uniform1f(loc.smoke, smoke);
      g.uniform1f(loc.embers, embers);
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
  }, [a, b, c, strength, speed, smoke, embers]);

  const offset = `${-(SPAN - 1) * 50}%`;
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ position: "absolute", left: offset, top: `${-(SPAN - 1) * 50 - LIFT * 100}%`, width: `${SPAN * 100}%`, height: `${SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" }}
    />
  );
}