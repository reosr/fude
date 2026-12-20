"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Latar WebGL2 untuk kartu Gacha di Beranda.
 * Menggambar lingkaran pemanggilan (cincin + bintang segi lima), bara emas yang naik,
 * dan cahaya yang mengikuti kursor. Warna diambil dari variabel tema Fude, jadi ikut
 * berganti saat pengguna mengganti tema. Kalau WebGL2 tidak tersedia, latar CSS kartu
 * tetap tampil tanpa efek.
 */

type RGB = [number, number, number];

const FALLBACK: { bg: RGB; gold: RGB; primary: RGB; text: RGB } = {
  bg: [0.118, 0.114, 0.106],
  gold: [0.851, 0.714, 0.427],
  primary: [0.788, 0.204, 0.22],
  text: [0.918, 0.902, 0.867],
};

function parseColor(input: string, fallback: RGB): RGB {
  const value = input.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,8})$/.exec(value);
  if (hex) {
    const h = hex[1];
    if (h.length === 3 || h.length === 4) {
      return [parseInt(h[0] + h[0], 16) / 255, parseInt(h[1] + h[1], 16) / 255, parseInt(h[2] + h[2], 16) / 255];
    }
    if (h.length === 6 || h.length === 8) {
      return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
    }
  }
  const rgb = /^rgba?\(([^)]+)\)$/.exec(value);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    if (parts.length >= 3 && parts.slice(0, 3).every(Number.isFinite)) {
      return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
    }
  }
  return fallback;
}

function readThemePalette() {
  if (typeof window === "undefined") return FALLBACK;
  const style = getComputedStyle(document.documentElement);
  return {
    bg: parseColor(style.getPropertyValue("--fude-surface-card"), FALLBACK.bg),
    gold: parseColor(style.getPropertyValue("--fude-secondary"), FALLBACK.gold),
    primary: parseColor(style.getPropertyValue("--fude-primary"), FALLBACK.primary),
    text: parseColor(style.getPropertyValue("--fude-text"), FALLBACK.text),
  };
}

const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uEnergy;
uniform float uHover;
uniform float uIgnite;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uRipple;
uniform float uDpr;
uniform vec3 uGold;
uniform vec3 uPrimary;
uniform vec3 uText;
uniform vec3 uBg;

out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = P / uRes;
  float aspect = uRes.x / uRes.y;
  float t = uTime;

  // Latar: bidang gelap dengan kabut pelan
  vec2 q = (P - 0.5 * uRes) / uRes.y;
  float fog = fbm(q * 2.4 + vec2(t * 0.035, -t * 0.025));
  vec3 col = mix(uBg * 0.5, uBg * 0.95, smoothstep(0.0, 1.0, uv.y));
  col *= 0.86 + 0.3 * fog;

  // Cahaya tema: merah (primary) di kiri bawah, emas di kanan atas
  vec2 gp = (P - vec2(uRes.x * 0.1, uRes.y * 0.95)) / uRes.y;
  col += uPrimary * 0.22 * exp(-dot(gp, gp) * 3.0) * (0.75 + 0.25 * sin(t * 0.5));
  vec2 gg = (P - vec2(uRes.x * 0.93, uRes.y * 0.05)) / uRes.y;
  col += uGold * 0.14 * exp(-dot(gg, gg) * 2.6);

  // Bara emas yang naik pelan
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    vec2 g = vec2(uv.x * aspect, uv.y) * (6.5 + fk * 4.5);
    g.y += t * (0.22 + fk * 0.12);
    g.x += sin(t * 0.45 + g.y * 1.6 + fk * 2.1) * 0.32;
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float h = hash21(id + fk * 13.7);
    float present = step(0.74, h);
    float ph = hash21(id + 7.1 + fk);
    vec2 off = (vec2(hash21(id + 1.3), hash21(id + 2.7)) - 0.5) * 0.55;
    float d = length(f - off);
    float tw = 0.55 + 0.45 * sin(t * (1.1 + ph * 1.8) + ph * 6.283);
    float p = smoothstep(0.1, 0.0, d) * present * tw;
    col += mix(uGold, uText, 0.3) * p * (0.6 - fk * 0.12);
  }

  // Lingkaran pemanggilan di sekitar medali token
  vec2 c = P - uCenter;
  float r = length(c);
  float ang = atan(c.y, c.x);
  float R = max(uRadius, 24.0);
  float px = max(uDpr, 1.0);
  float boost = 0.72 + 0.28 * sin(t * 1.5);
  float spin = t * 0.2 + uEnergy * 0.75;
  vec3 ringCol = mix(uGold, uText, 0.28);

  // Cincin luar putus-putus
  float segF = fract((ang + spin) * 5.72958);
  float dash = smoothstep(0.32, 0.38, segF) * (1.0 - smoothstep(0.86, 0.92, segF));
  float dOuter = abs(r - R * 1.16);
  float gOuter = exp(-pow(dOuter / (1.5 * px), 2.0)) * dash;

  // Cincin tipis penuh
  float dThin = abs(r - R * 1.34);
  float gThin = exp(-pow(dThin / (1.0 * px), 2.0)) * 0.45;

  // Cincin dalam yang bergerak berlawanan
  float seg2 = fract((ang - spin * 0.7) * 11.45916);
  float dash2 = smoothstep(0.45, 0.5, seg2);
  float dInner = abs(r - R * 0.98);
  float gInner = exp(-pow(dInner / (1.1 * px), 2.0)) * dash2 * 0.5;

  // Bintang segi lima (pentagram) berputar pelan
  float star = 1e9;
  float a0 = 1.5708 - t * 0.12 - uEnergy * 0.4;
  for (int i = 0; i < 5; i++) {
    float ai = a0 + float(i) * 1.256637;
    float aj = a0 + float(i + 2) * 1.256637;
    vec2 pa = vec2(cos(ai), sin(ai)) * R * 1.0;
    vec2 pb = vec2(cos(aj), sin(aj)) * R * 1.0;
    star = min(star, sdSeg(c, pa, pb));
  }
  float starCore = exp(-pow(star / ((1.5 + uEnergy * 0.8) * px), 2.0));
  float starHalo = exp(-star / (10.0 * px)) * 0.35;

  // Titik-titik kecil di ujung bintang
  float nodeGlow = 0.0;
  for (int i = 0; i < 5; i++) {
    float ai = a0 + float(i) * 1.256637;
    vec2 pv = vec2(cos(ai), sin(ai)) * R * 1.0;
    float dn = length(c - pv);
    nodeGlow += exp(-pow(dn / (2.4 * px), 2.0));
  }

  // Hover pada medali: bintang dan cincin menyala dari tengah seperti sihir yang aktif.
  float act = clamp(uHover, 0.0, 1.0);
  float ignite = clamp(uIgnite, 0.0, 1.0);
  float starCoreWide = exp(-pow(star / ((1.5 + uEnergy * 0.8 + act * 1.3) * px), 2.0));
  col += ringCol * (gOuter * (0.55 + act * 0.7) + gThin * (1.0 + act * 0.9) + gInner * (1.0 + act * 0.8)) * (0.8 + 0.3 * boost + uEnergy * 0.5 + act * 0.9);
  col += ringCol * (starCoreWide * (0.7 + 0.35 * boost + uEnergy * 0.5 + act * 1.25) + starHalo * (0.6 + act * 1.1));
  col += mix(uGold, uText, 0.5) * nodeGlow * (0.55 + 0.25 * boost + act * 1.0);

  // Inti cahaya di tengah bintang
  float coreGlow = exp(-pow(r / (R * 0.85), 2.0) * 2.6) * act;
  col += mix(uGold, uText, 0.35) * coreGlow * 0.42;

  // Gelombang aktivasi yang memuai dari tengah ke seluruh lingkaran saat mulai di-hover
  float frontR = (0.12 + 0.9 * ignite) * R * 1.36;
  float front = exp(-pow((r - frontR) / ((5.0 + 3.0 * act) * px), 2.0)) * (1.0 - smoothstep(0.6, 1.0, ignite)) * act;
  col += mix(uGold, uText, 0.55) * front * 1.15;

  // Riak saat kartu diketuk / diklik
  if (uRipple >= 0.0) {
    float rr = abs(r - (0.3 + uRipple * 1.9) * R);
    float fade = max(0.0, 1.0 - uRipple * 0.85);
    col += mix(uGold, uText, 0.4) * exp(-pow(rr / (8.0 * px), 2.0)) * fade * 0.9;
  }

  // Cahaya lembut yang mengikuti kursor
  vec2 m = P - uMouse;
  float md = length(m) / uRes.y;
  col += uGold * 0.12 * exp(-md * md * 26.0) * (0.35 + uEnergy * 0.9);
  col += uPrimary * 0.05 * exp(-md * md * 9.0) * uEnergy;

  // Vignette tipis dan butiran halus
  vec2 vg = (uv - 0.5) * vec2(1.05, 1.0);
  col *= 1.0 - 0.32 * pow(dot(vg, vg), 1.2);
  col += (hash21(gl_FragCoord.xy + floor(t * 24.0)) - 0.5) * 0.018;

  outColor = vec4(max(col, 0.0), 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn("[GachaCardFx] shader gagal:", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export default function GachaCardFx({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });
    if (!gl) return; // latar CSS kartu tetap tampil

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("[GachaCardFx] link gagal:", gl.getProgramInfoLog(prog));
      gl.deleteProgram(prog);
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.useProgram(prog);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const loc = {
      res: u("uRes"),
      time: u("uTime"),
      mouse: u("uMouse"),
      energy: u("uEnergy"),
      hover: u("uHover"),
      ignite: u("uIgnite"),
      center: u("uCenter"),
      radius: u("uRadius"),
      ripple: u("uRipple"),
      dpr: u("uDpr"),
      gold: u("uGold"),
      primary: u("uPrimary"),
      text: u("uText"),
      bg: u("uBg"),
    };

    let palette = readThemePalette();
    gl.uniform3f(loc.gold, ...palette.gold);
    gl.uniform3f(loc.primary, ...palette.primary);
    gl.uniform3f(loc.text, ...palette.text);
    gl.uniform3f(loc.bg, ...palette.bg);

    let cssW = 1;
    let cssH = 1;
    let dpr = 1;
    let centerX = 0.5;
    let centerY = 0.5;
    let radius = 60;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, energy: 0, target: 0 };
    let ripple = -1;
    const hover = { value: 0, target: 0, ignite: 0 };
    let anchorEl: HTMLElement | null = null;

    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(1, Math.round(cssW * dpr));
      const h = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);

      // Pusat lingkaran mengikuti elemen medali token ([data-fx-center]) di dalam kartu.
      const anchor = wrap.querySelector<HTMLElement>("[data-fx-center]");
      anchorEl = anchor;
      if (anchor) {
        const ar = anchor.getBoundingClientRect();
        centerX = ar.left - rect.left + ar.width / 2;
        centerY = ar.top - rect.top + ar.height / 2;
        radius = Math.max(28, Math.min(ar.width, ar.height) * 0.46);
      } else {
        centerX = cssW * 0.5;
        centerY = cssH * 0.5;
        radius = Math.min(cssW, cssH) * 0.28;
      }
      if (mouse.x === 0 && mouse.y === 0) {
        mouse.x = mouse.tx = cssW * 0.72;
        mouse.y = mouse.ty = cssH * 0.4;
      }
    };

    measure();

    const draw = (time: number) => {
      gl.uniform2f(loc.res, canvas.width, canvas.height);
      gl.uniform1f(loc.time, time);
      gl.uniform2f(loc.mouse, mouse.x * dpr, mouse.y * dpr);
      gl.uniform1f(loc.energy, mouse.energy);
      gl.uniform1f(loc.hover, hover.value);
      gl.uniform1f(loc.ignite, hover.ignite);
      gl.uniform2f(loc.center, centerX * dpr, centerY * dpr);
      gl.uniform1f(loc.radius, radius * dpr);
      gl.uniform1f(loc.ripple, ripple);
      gl.uniform1f(loc.dpr, dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      draw(0);
    }

    const ro = new ResizeObserver(() => {
      measure();
      if (reduced) draw(0);
    });
    ro.observe(wrap);

    const themeObserver = new MutationObserver(() => {
      palette = readThemePalette();
      gl.uniform3f(loc.gold, ...palette.gold);
      gl.uniform3f(loc.primary, ...palette.primary);
      gl.uniform3f(loc.text, ...palette.text);
      gl.uniform3f(loc.bg, ...palette.bg);
      if (reduced) draw(0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-fude-theme"],
    });

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
      mouse.target = 1;
      if (reduced) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
        draw(0);
      }
    };
    const onLeave = () => {
      mouse.target = 0;
    };
    const onDown = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
      mouse.target = 1;
      ripple = 0;
    };
    // Hover/fokus pada medali menyalakan bintang dan lingkaran dari tengah.
    const onAnchorEnter = () => {
      hover.target = 1;
      if (hover.value < 0.05) hover.ignite = 0;
      if (reduced) {
        hover.value = 1;
        hover.ignite = 1;
        draw(0);
      }
    };
    const onAnchorLeave = () => {
      hover.target = 0;
      if (reduced) {
        hover.value = 0;
        hover.ignite = 0;
        draw(0);
      }
    };
    const anchorNode = anchorEl;
    anchorNode?.addEventListener("pointerenter", onAnchorEnter);
    anchorNode?.addEventListener("pointerleave", onAnchorLeave);
    anchorNode?.addEventListener("focusin", onAnchorEnter);
    anchorNode?.addEventListener("focusout", onAnchorLeave);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("pointerdown", onDown);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    let raf = 0;
    let last = performance.now();
    let time = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!visible || document.hidden) return;
      time += dt;
      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 10);
      mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 10);
      mouse.energy += (mouse.target - mouse.energy) * Math.min(1, dt * 3.5);
      hover.value += (hover.target - hover.value) * Math.min(1, dt * 6);
      if (hover.target > 0) hover.ignite = Math.min(1, hover.ignite + dt / 0.7);
      else hover.ignite = Math.max(0, hover.ignite - dt * 3);
      if (ripple >= 0) {
        ripple += dt;
        if (ripple > 1.4) ripple = -1;
      }
      draw(time);
    };
    if (!reduced) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      themeObserver.disconnect();
      io.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("pointerdown", onDown);
      anchorNode?.removeEventListener("pointerenter", onAnchorEnter);
      anchorNode?.removeEventListener("pointerleave", onAnchorLeave);
      anchorNode?.removeEventListener("focusin", onAnchorEnter);
      anchorNode?.removeEventListener("focusout", onAnchorLeave);
      if (vao) gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative isolate overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
