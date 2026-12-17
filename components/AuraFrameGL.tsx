"use client";

import { useEffect, useRef } from "react";

type Theme = "light" | "dark" | "cute";

type Props = {
  colors: [string, string, string];
  tier?: number; // 1..10
  theme?: Theme;
  speed?: number;
  smoke?: number;
  className?: string;
};

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;

const FS = `
precision mediump float;
varying vec2 v;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 c0, c1, c2;
uniform float uTier;
uniform float uTheme; // 0 light, 1 dark, 2 cute
uniform float uSmoke;
uniform float uSpeed;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  return 0.55 * noise(p) + 0.28 * noise(p * 2.07) + 0.17 * noise(p * 4.11);
}

void main(){
  vec2 uv = v;
  float r = length(uv);
  float ang = atan(uv.y, uv.x);
  float t = uTime * uSpeed;

  float tier = clamp(uTier, 0.0, 1.0);

  // Rotating light rays
  float rayCount = 6.0 + tier * 6.0;
  float rays = 0.5 + 0.5 * sin(ang * rayCount + t * 0.9);
  rays = pow(rays, 3.0 + (1.0 - tier) * 2.0);
  rays *= smoothstep(1.0, 0.15, r);

  // Animated waves
  float n = fbm(uv * (1.6 + tier * 0.6) + vec2(t * 0.35, -t * 0.25));
  float wave = smoothstep(0.35, 0.8, n);

  // Particle field (density by tier)
  float particles = 0.0;
  float gridScale = 10.0 + tier * 8.0;
  vec2 g = floor(uv * gridScale);
  float rnd = hash(g);
  float threshold = 0.45 + tier * 0.35;
  if (rnd < threshold) {
    vec2 center = (g + 0.5) / gridScale;
    float d = length(uv - center);
    float pulse = 0.5 + 0.5 * sin(t * (2.0 + rnd * 4.0) + rnd * 6.28);
    particles += exp(-d * d * (600.0 + tier * 400.0)) * pulse;
  }

  // Color blend
  vec3 col = mix(c0, c1, n);
  col = mix(col, c2, wave * 0.45);
  col += rays * mix(c1, c2, 0.5) * (0.3 + tier * 0.7);
  col += particles * c2 * (0.6 + tier * 0.4);

  // Core glow
  float glow = exp(-r * r * (1.6 + (1.0 - tier) * 0.6)) * (0.5 + tier * 0.5);
  col += glow * c0;

  // Theme tweaks
  if (uTheme > 0.5 && uTheme < 1.5) {
    // dark: deeper contrast
    col *= 0.85;
    col += vec3(0.05, 0.0, 0.1) * tier;
  } else if (uTheme > 1.5) {
    // cute: softer, pinkish
    col = mix(col, vec3(1.0, 0.75, 0.85), 0.15);
  }

  // Smoke
  float sm = fbm(uv * 3.0 - t * 0.5);
  col *= 1.0 - uSmoke * sm * 0.55;

  float alpha = clamp(glow + wave * 0.25 + particles * 0.7 + rays * 0.15, 0.0, 1.0);
  alpha *= smoothstep(1.25, 0.25, r);

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

let gl: WebGLRenderingContext | null = null;
let failed = false;
let loc: Record<string, WebGLUniformLocation | null> = {};

function init() {
  if (gl || failed) return gl;
  const ctx = document.createElement("canvas").getContext("webgl", { premultipliedAlpha: true, antialias: true });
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
  loc = Object.fromEntries(["uRes", "uTime", "c0", "c1", "c2", "uTier", "uTheme", "uSmoke", "uSpeed"].map((n) => [n, ctx.getUniformLocation(program, n)]));
  ctx.enable(ctx.BLEND);
  ctx.blendFunc(ctx.ONE, ctx.ONE_MINUS_SRC_ALPHA);
  ctx.canvas.addEventListener("webglcontextlost", () => { gl = null; });
  gl = ctx;
  return gl;
}

export default function AuraFrameGL({ colors, tier = 5, theme = "light", speed = 1, smoke = 0, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) return;

    const rgb = colors.map((s) => s.split(",").map((n) => Number(n) / 255));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true;
    let raf = 0;
    let last = 0;

    const draw = (seconds: number) => {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx2d.clearRect(0, 0, pw, ph);

      const g = init();
      if (!g || g.isContextLost()) {
        const grd = ctx2d.createRadialGradient(pw / 2, ph / 2, 0, pw / 2, ph / 2, Math.max(pw, ph) / 2);
        grd.addColorStop(0, `rgba(${colors[0]}, ${Math.min(1, (tier / 10) * 0.6)})`);
        grd.addColorStop(1, `rgba(${colors[0]}, 0)`);
        ctx2d.fillStyle = grd;
        ctx2d.fillRect(0, 0, pw, ph);
        return;
      }

      const out = g.canvas as HTMLCanvasElement;
      if (out.width < pw || out.height < ph) {
        out.width = Math.max(out.width, pw);
        out.height = Math.max(out.height, ph);
      }
      g.viewport(0, 0, pw, ph);
      g.uniform2f(loc.uRes, pw, ph);
      g.uniform1f(loc.uTime, seconds);
      (["c0", "c1", "c2"] as const).forEach((n, i) => g.uniform3f(loc[n], rgb[i][0], rgb[i][1], rgb[i][2]));
      g.uniform1f(loc.uTier, (tier - 1) / 9);
      g.uniform1f(loc.uTheme, theme === "dark" ? 1 : theme === "cute" ? 2 : 0);
      g.uniform1f(loc.uSmoke, smoke);
      g.uniform1f(loc.uSpeed, speed);
      g.clear(g.COLOR_BUFFER_BIT);
      g.drawArrays(g.TRIANGLES, 0, 3);

      ctx2d.save();
      ctx2d.setTransform(1, 0, 0, 1, 0, 0);
      ctx2d.drawImage(out, 0, 0, pw, ph, 0, 0, pw, ph);
      ctx2d.restore();
    };

    const loop = (now: number) => {
      if (visible) draw(now / 1000);
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver((e) => { visible = e[e.length - 1]?.isIntersecting ?? true; });
    io.observe(canvas);
    const ro = new ResizeObserver(() => draw(performance.now() / 1000));
    ro.observe(canvas);

    draw(performance.now() / 1000);
    if (!reduced) raf = requestAnimationFrame(loop);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [colors, tier, theme, speed, smoke]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
      style={{ display: "block", width: "100%", height: "100%" }}
    />
  );
}
