"use client";

import { useEffect, useRef } from "react";
import { getPerfBudget } from "@/lib/device-tier";

const VERTEX_SOURCE = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SOURCE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;
uniform vec2 u_mouse;
uniform float u_time;
uniform float u_scroll;
uniform float u_strength;
uniform float u_lite;
uniform vec4 u_pulse; // xy = posisi (px), z = umur (detik), w = aktif
uniform vec3 u_gold;
uniform vec3 u_accent;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += amp * vnoise(p);
    p = rot * p * 2.03;
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5 * u_res) / u_res.y;

  float t = u_time * 0.05;

  vec2 q = p * 2.2;
  q.y += u_scroll * 0.0005;

  float n;
  if (u_lite > 0.5) {
    // HP: satu fbm saja (tanpa warp ganda) supaya tetap lembut tapi jauh lebih ringan.
    n = fbm(q + vec2(t * 1.4, -t));
  } else {
    vec2 warp = vec2(
      fbm(q + vec2(0.0, t)),
      fbm(q + vec2(5.2, 1.3 - t))
    );
    n = fbm(q + warp * 1.6 + vec2(t * 1.4, -t));
  }

  float ink = smoothstep(0.30, 0.85, n);

  vec2 m = (u_mouse - 0.5 * u_res) / u_res.y;
  float halo = exp(-length(p - m) * 2.4) * u_strength;

  vec3 col = vec3(0.020, 0.012, 0.028);
  col = mix(col, u_accent * 0.45, ink * 0.55);
  col += u_gold * smoothstep(0.60, 1.0, n) * 0.25;
  col += u_gold * halo * 0.30;
  col += u_accent * halo * 0.35;

  if (u_pulse.w > 0.5) {
    vec2 pp = (u_pulse.xy - 0.5 * u_res) / u_res.y;
    float age = u_pulse.z;
    float ring = exp(-abs(length(p - pp) - age * 0.55) * 13.0) * exp(-age * 2.0);
    col += mix(u_gold, u_accent, 0.5) * ring * 0.85;
  }

  vec2 g = p * 15.0;
  vec2 gi = floor(g);
  vec2 gf = fract(g) - 0.5;
  float seed = hash21(gi);
  float twinkle = 0.5 + 0.5 * sin(u_time * (0.7 + seed * 2.2) + seed * 39.0);
  float mote = smoothstep(0.42, 0.0, length(gf)) * step(0.88, seed);
  col += u_gold * mote * twinkle * 0.5;

  vec2 vuv = frag / u_res;
  float vig = smoothstep(1.5, 0.25, length((vuv - 0.5) * vec2(u_res.x / u_res.y, 1.0)) * 1.2);
  col *= mix(0.35, 1.0, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

function parseColor(raw: string, fallback: [number, number, number]): [number, number, number] {
  const value = raw.trim();
  // Token --fp-* berisi channel "r g b" (atau "r, g, b").
  if (!value || !/^[\d.]/.test(value)) return fallback;
  const parts = value.split(/[\s,]+/).filter(Boolean).map(Number);
  if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return fallback;
  return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
}

export default function KosakataBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      }) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    // Tanpa WebGL: biarkan CSS biasa yang tampil.
    if (!gl) return;

    const compile = (type: number, source: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("Kosakata backdrop shader:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compile(gl.VERTEX_SHADER, VERTEX_SOURCE);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, FRAGMENT_SOURCE);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("Kosakata backdrop link:", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      res: gl.getUniformLocation(program, "u_res"),
      mouse: gl.getUniformLocation(program, "u_mouse"),
      time: gl.getUniformLocation(program, "u_time"),
      scroll: gl.getUniformLocation(program, "u_scroll"),
      strength: gl.getUniformLocation(program, "u_strength"),
      lite: gl.getUniformLocation(program, "u_lite"),
      pulse: gl.getUniformLocation(program, "u_pulse"),
      gold: gl.getUniformLocation(program, "u_gold"),
      accent: gl.getUniformLocation(program, "u_accent"),
    };

    let gold: [number, number, number] = [1, 0.78, 0.42];
    let accent: [number, number, number] = [1, 0.35, 0.55];

    const readTheme = () => {
      const style = getComputedStyle(document.documentElement);
      gold = parseColor(style.getPropertyValue("--fp-gold-bright"), gold);
      accent = parseColor(style.getPropertyValue("--fp-accent"), accent);
    };
    readTheme();

    // Ikut kalau tema diganti (class/data-theme di <html>).
    const themeObserver = new MutationObserver(readTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-fude-theme"] });

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    // Resolusi, FPS, dan jalur shader menyesuaikan spesifikasi perangkat (low / mid / high).
    const budget = getPerfBudget();
    const backdrop = budget.backdrop;
    // HP low/mid dan perangkat low (desktop core sedikit): shader penuh layar cukup digambar sekali (statis) supaya GPU tidak terpakai terus.
    const staticBackdrop = budget.tier === "low" || (budget.mobile && budget.tier !== "high");
    const still = reduceMotion || staticBackdrop;
    const frameMs = 1000 / backdrop.fps;
    gl.uniform1f(uniforms.lite, backdrop.lite ? 1 : 0);

    const state = {
      targetX: 0.5,
      targetY: 0.4,
      x: 0.5,
      y: 0.4,
      strength: 0,
      targetStrength: 0,
      pulseX: 0.5,
      pulseY: 0.5,
      pulseAt: -1,
    };

    let lastResizeW = 0;
    let lastResizeH = 0;
    const resize = (force = false) => {
      const iw = window.innerWidth;
      const ih = window.innerHeight;
      // Di HP, sembunyinya address bar hanya mengubah tinggi sedikit; jangan alokasi ulang kanvas.
      if (
        !force &&
        coarse &&
        iw === lastResizeW &&
        Math.abs(ih - lastResizeH) < 140
      ) {
        return;
      }
      lastResizeW = iw;
      lastResizeH = ih;
      const dpr = Math.min(window.devicePixelRatio || 1, backdrop.dprCap);
      const scale = backdrop.scale; // render lebih kecil lalu di-upscale: jauh lebih ringan
      const width = Math.max(1, Math.round(iw * dpr * scale));
      const height = Math.max(1, Math.round(ih * dpr * scale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };
    resize(true);

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || coarse) return;
      state.targetX = event.clientX / window.innerWidth;
      state.targetY = event.clientY / window.innerHeight;
      state.targetStrength = 1;
    };
    const onPointerLeave = () => { state.targetStrength = 0; };
    const onPointerDown = (event: PointerEvent) => {
      state.pulseX = event.clientX / window.innerWidth;
      state.pulseY = event.clientY / window.innerHeight;
      state.pulseAt = performance.now();
    };
    const onResize = () => {
      resize(false);
      if (still) draw(performance.now());
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);

    let raf = 0;
    let running = true;
    let lastDraw = 0;

    const draw = (now: number) => {
      state.x += (state.targetX - state.x) * 0.08;
      state.y += (state.targetY - state.y) * 0.08;
      state.strength += (state.targetStrength - state.strength) * 0.05;

      const width = canvas.width;
      const height = canvas.height;

      gl.uniform2f(uniforms.res, width, height);
      gl.uniform2f(uniforms.mouse, state.x * width, (1 - state.y) * height);
      gl.uniform1f(uniforms.time, now * 0.001);
      gl.uniform1f(uniforms.scroll, window.scrollY);
      gl.uniform1f(uniforms.strength, state.strength);

      const age = state.pulseAt >= 0 ? (now - state.pulseAt) * 0.001 : 99;
      gl.uniform4f(
        uniforms.pulse,
        state.pulseX * width,
        (1 - state.pulseY) * height,
        age,
        age < 1.6 ? 1 : 0
      );
      gl.uniform3f(uniforms.gold, gold[0], gold[1], gold[2]);
      gl.uniform3f(uniforms.accent, accent[0], accent[1], accent[2]);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (now - lastDraw < frameMs - 1) return;
      lastDraw = now;
      draw(now);
    };

    if (still) {
      draw(performance.now());
    } else {
      raf = requestAnimationFrame(loop);
    }

    // Hemat baterai: berhenti saat tab tidak terlihat.
    const onVisibility = () => {
      if (still) return;
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="fude-backdrop-canvas" />;
}