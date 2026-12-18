"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";

/**
 * Efek WebGL untuk modal hadiah/rank terbuka (UniversalRewardUnlock).
 * Menggambar latar sinar berputar, dua sigil lingkaran sihir (emas & lavender),
 * kilatan inti, ledakan partikel, dan bintang berkelip. Semua aditif dan transparan
 * di atas latar modal. Gerakan dimatikan untuk pengguna yang memilih "kurangi gerakan".
 */

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }`;

const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform float t;

float hash(vec2 p){ return fract(sin(dot(mod(p, 64.0), vec2(12.9898, 78.233))) * 43758.5453); }
float hash1(float x){ return fract(sin(x * 127.1 + 311.7) * 43758.5453); }
float lineSeg(vec2 p, vec2 a, vec2 b, float w){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return smoothstep(w, w * 0.45, length(pa - ba * h));
}
// Satu aksara rune prosedural dari beberapa goresan.
float runeGlyph(vec2 p, float h1, float h2){
  float w = 0.2;
  float d = 0.0;
  float s = h1 > 0.5 ? 1.0 : -1.0;
  d += lineSeg(p, vec2(-0.3, -0.85), vec2(-0.3, 0.85), w) * step(0.35, h1);
  d += lineSeg(p, vec2(0.3, -0.85), vec2(0.3, 0.85), w) * step(0.4, h2);
  d += lineSeg(p, vec2(-0.3, -0.45 * s), vec2(0.3, 0.45), w) * step(0.45, 1.0 - h1);
  float yy = (h2 - 0.5) * 1.1;
  d += lineSeg(p, vec2(-0.32, yy), vec2(0.32, yy), w) * step(0.4, h1 * 0.5 + h2 * 0.5);
  d += smoothstep(w * 1.2, w * 0.5, abs(length(p - vec2(0.0, (h1 - 0.5) * 1.3)) - 0.3)) * step(0.62, h2);
  return clamp(d, 0.0, 1.0);
}
// Pita aksara rune yang berputar mengelilingi pusat.
float runeBand(float r, float ang, float radius, float thick, float count, float spin, float seed){
  float y = (r - radius) / thick;
  if (abs(y) > 1.25) return 0.0;
  float asp = (6.28318 * radius / count) / (2.0 * thick);
  float cell = ang * count / 6.28318 + spin;
  float idx = floor(cell);
  float pxx = (fract(cell) - 0.5) * asp;
  float h1 = hash(vec2(idx + seed, seed * 3.3));
  float h2 = hash(vec2(idx + 4.7 + seed, seed * 1.7));
  float g = runeGlyph(vec2(pxx, y), h1, h2);
  float cellMask = smoothstep(asp * 0.5, asp * 0.5 - 0.22, abs(pxx));
  float bandMask = smoothstep(1.15, 0.82, abs(y));
  return g * cellMask * bandMask;
}

void main(){
  vec2 q = v;
  float r = length(q);
  float ang = atan(q.y, q.x);
  vec3 gold = vec3(1.0, 0.82, 0.46);
  vec3 lav = vec3(0.68, 0.54, 1.0);
  vec3 white = vec3(1.0);
  vec3 col = vec3(0.0);

  // 1. Sinar latar berputar + pendar inti lembut
  float rays = pow(0.5 + 0.5 * cos(ang * 4.0 - t * 0.35), 3.0) * 0.6
             + pow(0.5 + 0.5 * cos(ang * 9.0 + t * 0.22 + 1.2), 6.0) * 0.4;
  float rayFade = smoothstep(0.1, 0.4, r) * (1.0 - smoothstep(0.62, 0.98, r));
  col += mix(gold, lav, 0.5 + 0.5 * sin(ang * 2.0 + t * 0.25)) * rays * rayFade * 0.4;
  col += gold * exp(-r * 2.8) * 0.45;

  // 2. Sigil luar (emas, berputar pelan searah jarum jam)
  float ring1 = exp(-pow((r - 0.9) / 0.011, 2.0)) * 0.95 + exp(-pow((r - 0.9) / 0.045, 2.0)) * 0.2;
  float ring2 = exp(-pow((r - 0.8) / 0.009, 2.0)) * 0.85;
  float runesOut = runeBand(r, ang, 0.85, 0.028, 26.0, -t * 0.12, 2.0);
  float ticks = (1.0 - smoothstep(0.02, 0.05, abs(r - 0.93))) * pow(0.5 + 0.5 * cos(ang * 30.0 - t * 0.4), 4.0) * 0.55;
  float rotOut = t * 0.1;
  vec2 qd = mat2(cos(rotOut), -sin(rotOut), sin(rotOut), cos(rotOut)) * q;
  float dd = abs(qd.x) + abs(qd.y);
  float dOut = exp(-pow((dd - 0.72) / 0.009, 2.0)) * 0.55;
  float dIn = exp(-pow((dd - 0.78) / 0.008, 2.0)) * 0.35;
  float crossStar = (exp(-q.x * q.x * 9000.0) + exp(-q.y * q.y * 9000.0)) * smoothstep(0.26, 0.34, r) * (1.0 - smoothstep(0.86, 0.94, r)) * 0.5;
  col += gold * (ring1 + ring2 + runesOut + ticks + dOut + dIn + crossStar) * 0.95;

  // 3. Sigil dalam (lavender, berputar berlawanan arah)
  float ring3 = exp(-pow((r - 0.62) / 0.009, 2.0)) * 0.8;
  float runesIn = runeBand(r, ang, 0.57, 0.024, 16.0, t * 0.2, 9.0);
  float ring4 = exp(-pow((r - 0.51) / 0.008, 2.0)) * 0.6;
  float rotIn = -t * 0.16;
  vec2 qe = mat2(cos(rotIn), -sin(rotIn), sin(rotIn), cos(rotIn)) * q;
  float de = abs(qe.x) + abs(qe.y);
  float dIn2 = exp(-pow((de - 0.44) / 0.008, 2.0)) * 0.4;
  col += lav * (ring3 * 0.85 + runesIn * 0.95 + ring4 + dIn2) * 0.9;

  // 4. Kilatan inti saat item muncul (mulai 0.25 detik)
  if (t > 0.25 && t < 1.35) {
    float k = clamp((t - 0.25) / 1.1, 0.0, 1.0);
    float core = exp(-r * r / (0.0006 + 0.3 * k * k)) * pow(1.0 - k, 2.0) * 1.8;
    float rw = 0.1 + k * 1.05;
    float ringW = exp(-pow((r - rw) / 0.035, 2.0)) * pow(1.0 - k, 2.0) * 0.8 * step(0.02, k);
    col += (white * 0.8 + gold * 0.4) * (core + ringW);
  }

  // 5. Ledakan partikel saat frame muncul (mulai 0.72 detik, 1.8 detik)
  float fb = (t - 0.72) / 1.8;
  if (fb > 0.0 && fb < 1.0) {
    for (int i = 0; i < 16; i++) {
      float fi = float(i);
      float a = fi * 2.39996 + hash1(fi) * 0.7;
      vec2 dir = vec2(cos(a), sin(a));
      float spd = 0.6 + 0.5 * hash1(fi + 3.1);
      float rad = spd * (1.0 - exp(-fb * 2.4)) * 1.28 + 0.16;
      float along = dot(q, dir);
      float perp = abs(dot(q, vec2(-dir.y, dir.x)));
      float head = exp(-perp * perp * 2800.0) * smoothstep(rad - 0.2, rad - 0.02, along) * (1.0 - smoothstep(rad - 0.012, rad + 0.03, along));
      vec2 hd = q - dir * rad;
      float dotc = exp(-dot(hd, hd) * 2200.0);
      float fade = sin(clamp(fb, 0.0, 1.0) * 3.14159) * (1.0 - fb * 0.3);
      col += mix(gold, white, 0.45) * (head * 1.1 + dotc * 1.25) * fade;
    }
  }

  // 6. Bintang berkelip di sekitar sigil
  float stars = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float sc = 5.0 + fi * 3.0;
    vec2 gd = vec2(q.x * sc, q.y * sc - t * (0.16 + 0.08 * fi));
    vec2 id = floor(gd); vec2 f = fract(gd) - 0.5;
    float h = hash(id + fi * 9.0), h2 = hash(id + fi * 4.0 + 2.0), h3 = hash(id + 5.0);
    float on = step(0.74, h);
    vec2 pp = (vec2(h2, h3) - 0.5) * 0.5;
    pp.x += 0.1 * sin(t * (0.8 + 0.4 * h) + h3 * 6.28);
    vec2 d = f - pp;
    float tw = 0.5 + 0.5 * sin(t * (2.0 + 2.0 * h2) + h * 40.0);
    vec2 ad = abs(d);
    float core = exp(-dot(d, d) * 140.0);
    float arms = exp(-ad.x * ad.y * 480.0) * exp(-dot(d, d) * 7.0);
    stars += (core + arms * 0.8) * (0.35 + 0.65 * tw * tw) * on;
  }
  float ann = smoothstep(0.3, 0.45, r) * (1.0 - smoothstep(0.8, 0.96, r));
  col += white * stars * ann * 1.25;

  // Muncul halus; tepi kanvas dipudarkan ke nol supaya kotak kanvas tidak terlihat.
  col *= smoothstep(0.0, 0.45, t) * (1.0 - smoothstep(0.88, 1.0, r));
  vec3 tm = 1.0 - exp(-col * 1.45);
  float a = max(tm.r, max(tm.g, tm.b));
  gl_FragColor = vec4(tm, a);
}`;

export default function UnlockFxCanvas({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VS);
    const fs = compile(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return;
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const locT = gl.getUniformLocation(program, "t");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (seconds: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25) * getRenderScale();
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(locT, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    if (reduced) {
      draw(4);
      const ro = new ResizeObserver(() => draw(4));
      ro.observe(canvas);
      return () => ro.disconnect();
    }

    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      draw((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={"pointer-events-none absolute inset-0 h-full w-full " + className}
    />
  );
}
