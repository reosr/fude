"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { getPerfBudget } from "@/lib/device-tier";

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
  const bg = parseColor(style.getPropertyValue("--fude-surface-card"), FALLBACK.bg);
  // Tema terang (Akari): kartu Gacha tetap memakai palet gelap supaya efek
  // cahaya cincin dan bintang terlihat jelas, tidak tenggelam di latar terang.
  const bgLum = 0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2];
  if (bgLum > 0.5) return FALLBACK;
  return {
    bg,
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
uniform float uPress;
uniform float uIgnite;
uniform float uIntro;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uRipple;
uniform float uDpr;
uniform float uLite;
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

float band(float x, float c, float w) {
  float u = (x - c) / max(w, 0.0001);
  return exp(-u * u);
}

float wrapPi(float a) {
  return mod(a + 3.14159265, 6.2831853) - 3.14159265;
}

// Cincin aksara rune di luar lingkaran pemanggilan; hanya digambar saat lingkaran aktif.
float runeBand(vec2 P, float r, float ang, float R, float rot) {
  float rr = R * 1.56;
  float bw = R * 0.075;
  if (abs(r - rr) > bw) return 0.0;
  float n = 28.0;
  float cell = (ang - rot) / 6.2831853 * n;
  float id = floor(cell);
  float cw = 6.2831853 * rr / n;
  vec2 p = vec2((fract(cell) - 0.5) * cw / bw, (r - rr) / bw);
  if (abs(p.y) > 0.62 || abs(p.x) > 0.82) return 0.0;
  float h1 = hash21(vec2(id, 3.1));
  float h2 = hash21(vec2(id, 7.7));
  float h3 = hash21(vec2(id, 13.3));
  float d = 9.0;
  d = min(d, sdSeg(p, vec2(-0.52, (h1 - 0.5) * 0.7), vec2(0.52, (h1 - 0.5) * 0.3 + (h2 - 0.5) * 0.4)));
  d = min(d, sdSeg(p, vec2((h2 - 0.5) * 0.8, -0.45), vec2((h2 - 0.5) * 0.4, 0.45)));
  if (h3 > 0.3) d = min(d, sdSeg(p, vec2(-0.36, (h3 - 0.5) * 0.7), vec2(0.3, -0.35)));
  if (h1 > 0.55) d = min(d, abs(length(p - vec2(0.24, 0.18)) - 0.13));
  return 1.0 - smoothstep(0.045, 0.12, abs(d));
}

void main() {
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = P / uRes;
  float aspect = uRes.x / uRes.y;
  float t = uTime;

  // Latar: bidang gelap dengan kabut pelan (di perangkat lemah, lewati fbm)
  vec2 q = (P - 0.5 * uRes) / uRes.y;
  float fog = 1.0;
  if (uLite < 0.5) fog = fbm(q * 2.4 + vec2(t * 0.035, -t * 0.025));
  // Latar gelap dengan kabut pelan; efek cahaya dijumlahkan secara aditif.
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

  // Hover (mouse/keyboard) + tekan (sentuh/mouse): akt = tenang -> sihir aktif.
  float hov = clamp(uHover, 0.0, 1.0);
  float prs = clamp(uPress, 0.0, 1.0);
  float act = clamp(hov + prs, 0.0, 1.0);
  float actE = act * act * (3.0 - 2.0 * act);
  float ign = clamp(uIgnite, 0.0, 1.0);
  float intro = clamp(uIntro, 0.0, 1.0);

  // Gerbang radial: nyala garis menjalar dari tengah keluar mengikuti gelombang energi.
  // Gradasinya lebar dan tanpa cincin penghalang supaya animasi (bintang, rune, orb) tetap terlihat.
  float introFront = intro * 2.15 * R;
  float introLit = 1.0 - smoothstep(introFront - 0.45 * R, introFront, r);
  float actFront = ign * 2.15 * R;
  float actLit = 1.0 - smoothstep(actFront - 0.45 * R, actFront, r);
  float actGate = 0.2 + 0.8 * actLit;
  float lAct = actE * actGate;
  float lPrs = prs * actGate;

  // Saat aktif, cincin berputar lebih cepat; saat ditekan ada sentakan tambahan.
  float spin = t * (0.2 + 0.95 * actE + 0.4 * prs) + uEnergy * 0.75 + ign * 1.6;
  vec3 ringCol = mix(uGold, uText, 0.28);
  vec3 hotCol = mix(uGold, uText, 0.62);

  // Cincin luar putus-putus
  float segF = fract((ang + spin) * 5.72958);
  float dash = smoothstep(0.32, 0.38, segF) * (1.0 - smoothstep(0.86, 0.92, segF));
  float gOuter = band(r, R * 1.16, (1.5 + 0.9 * lAct + 0.4 * lPrs) * px) * dash;

  // Cincin tipis penuh
  float gThin = band(r, R * 1.34, (1.0 + 0.7 * lAct + 0.3 * lPrs) * px) * 0.45;

  // Cincin dalam yang bergerak berlawanan
  float seg2 = fract((ang - spin * 0.7) * 11.45916);
  float dash2 = smoothstep(0.45, 0.5, seg2);
  float gInner = band(r, R * 0.98, (1.1 + 0.8 * lAct + 0.3 * lPrs) * px) * dash2 * 0.5;

  // Cincin tick ukur di luar (muncul saat lingkaran aktif)
  float tickF = abs(fract((ang - spin * 0.5) / 6.2831853 * 60.0) - 0.5);
  float tickRing = band(r, R * 1.47, (1.2 + 0.5 * lAct) * px) * (1.0 - smoothstep(0.02, 0.07, tickF)) * lAct;

  // Bintang segi lima (pentagram): berputar jelas saat aktif/ditekan.
  float star = 1e9;
  float packet = 0.0;
  float a0 = 1.5708 - t * (0.14 + 0.62 * actE + 0.28 * prs) - uEnergy * 0.4;
  float flow = t * (0.5 + 1.25 * actE + 0.55 * prs);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float ai = a0 + fi * 1.256637;
    float aj = a0 + (fi + 2.0) * 1.256637;
    vec2 pa = vec2(cos(ai), sin(ai)) * R;
    vec2 pb = vec2(cos(aj), sin(aj)) * R;
    vec2 ba = pb - pa;
    vec2 pca = c - pa;
    float h = clamp(dot(pca, ba) / dot(ba, ba), 0.0, 1.0);
    float d = length(pca - ba * h);
    star = min(star, d);
    float ph = fract(h - flow + fi * 0.17);
    float pk = band(ph, 0.5, 0.11);
    float pw = (2.4 + 1.8 * actE + 0.6 * prs) * px;
    packet += pk * (band(d, 0.0, pw) + 0.35 * exp(-d / (9.0 * px)));
  }
  float starCore = band(star, 0.0, (1.5 + 1.5 * lAct + 0.7 * lPrs) * px);
  float starHalo = exp(-star / (10.0 * px)) * 0.35;

  // Titik-titik kecil di ujung bintang
  float nodeGlow = 0.0;
  for (int i = 0; i < 5; i++) {
    float ai = a0 + float(i) * 1.256637;
    vec2 pv = vec2(cos(ai), sin(ai)) * R;
    float dn = length(c - pv);
    nodeGlow += band(dn, 0.0, (2.4 + 1.3 * lAct + 0.5 * lPrs) * px) + 0.35 * exp(-dn / (7.0 * px)) * lAct;
  }

  // Busur cahaya (komet) yang menyapu cincin berlawanan arah saat aktif
  float da1 = wrapPi(ang - t * (1.0 + 1.8 * actE + 0.6 * prs));
  float da2 = wrapPi(ang + t * (0.8 + 1.4 * actE));
  float arcs = band(da1, 0.0, 0.5) * band(r, R * 1.34, (2.0 + 1.3 * lAct) * px)
             + band(da2, 0.0, 0.42) * band(r, R * 1.16, (1.8 + 1.1 * lAct) * px);
  arcs *= actGate * (actE + 0.35 * prs);

  // Cincin rune: muncul dari tengah lalu berputar pelan saat aktif (lewati saat diam)
  float runes = 0.0;
  if (act > 0.01) runes = runeBand(c, r, ang, R, -spin * 0.85) * lAct;

  // Percikan mana yang berputar masuk ke medali saat aktif
  float sparks = 0.0;
  if (act > 0.01) {
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float h0 = hash21(vec2(fi + 3.0, 2.4));
      float ph = fract(t * (0.34 + 0.05 * fi) + h0 * 7.0);
      float sa = fi * 2.399 + ph * 4.2 + t * 0.5;
      float sr = R * (1.44 - 0.96 * ph * ph);
      vec2 sp = vec2(cos(sa), sin(sa)) * sr;
      float dsp = length(c - sp);
      float tw = sin(ph * 3.14159);
      sparks += (band(dsp, 0.0, (1.6 + 1.3 * actE) * px) + 0.3 * exp(-dsp / (8.0 * px))) * tw * tw;
    }
    sparks *= actE;
  }

  // Tiga orb kecil mengorbit di jalur bintang saat aktif
  float orbs = 0.0;
  if (act > 0.01) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float oa = t * (1.0 + 0.9 * actE) + fi * 2.0944;
      float orad = R * (1.16 + 0.06 * sin(t * 1.8 + fi * 2.1));
      vec2 od = c - vec2(cos(oa), sin(oa)) * orad;
      float odl = length(od);
      float ow = (1.8 + 1.4 * actE) * px;
      orbs += band(odl, 0.0, ow) + 0.45 * exp(-odl / (8.0 * px));
      orbs += 0.32 * (exp(-abs(od.x) / (6.0 * px) - abs(od.y) / (1.2 * px)) + exp(-abs(od.y) / (6.0 * px) - abs(od.x) / (1.2 * px)));
    }
    orbs *= actE;
  }

  // Sinar radial tipis di dalam lingkaran saat aktif
  float ray = pow(0.5 + 0.5 * cos(ang * 8.0 - t * (1.1 + 1.3 * actE)), 16.0);
  float rayMask = smoothstep(R * 0.3, R * 0.85, r) * (1.0 - smoothstep(R * 0.98, R * 1.12, r));
  float rays = ray * rayMask * lAct;

  // Lingkaran dasar (saat halaman baru dimuat, tergambar dari tengah keluar lewat introLit)
  float baseGate = introLit * (0.25 + 0.75 * introLit);
  col += ringCol * (gOuter * (0.55 + lAct * 0.8 + lPrs * 0.22) + gThin * (1.0 + lAct * 1.05 + lPrs * 0.25) + gInner * (1.0 + lAct * 0.9 + lPrs * 0.22)) * baseGate * (0.8 + 0.3 * boost + uEnergy * 0.5 + lAct * 0.75 + lPrs * 0.22);
  col += ringCol * (starCore * (0.7 + 0.35 * boost + uEnergy * 0.5 + lAct * 1.1 + lPrs * 0.3) + starHalo * (0.6 + lAct * 1.1 + lPrs * 0.3)) * baseGate;
  col += mix(uGold, uText, 0.5) * nodeGlow * (0.55 + 0.25 * boost + lAct * 1.0 + lPrs * 0.28) * baseGate;

  // Elemen sihir aktif (ikut menyala mengikuti gelombang radial)
  col += ringCol * tickRing * 0.6 * (1.1 + 0.5 * boost);
  col += mix(uGold, uText, 0.45) * runes * (0.85 + 0.5 * boost + lPrs * 0.3);
  col += hotCol * arcs * 1.2 * (0.9 + 0.3 * lPrs);
  col += mix(uGold, uText, 0.6) * (packet * actGate * (actE * 1.1 + 0.45 * prs) + sparks * actGate * 1.4 + orbs * actGate * 1.3) * (0.85 + 0.35 * boost);
  col += mix(uGold, uText, 0.35) * rays * 0.48 * (0.8 + 0.4 * boost + lPrs * 0.35);

  // Inti cahaya di tengah bintang
  float heart = 0.8 + 0.2 * sin(t * (1.6 + 2.2 * actE));
  float coreGlow = exp(-pow(r / (R * 0.85), 2.0) * 2.6) * (lAct * 0.38 + lPrs * 0.26) * heart;
  col += mix(uGold, uText, 0.35) * coreGlow;

  // Kilau tekan: inti memanas saat medali ditekan / diketuk
  col += hotCol * lPrs * 0.15 * exp(-pow(r / (R * 0.7), 2.0)) * (0.8 + 0.2 * sin(t * 11.0));

  // Riak saat kartu diketuk / diklik (dua lapis)
  if (uRipple >= 0.0) {
    float rr = abs(r - (0.3 + uRipple * 1.9) * R);
    float fade = max(0.0, 1.0 - uRipple * 0.85);
    col += mix(uGold, uText, 0.4) * band(rr, 0.0, (8.0 + 4.0 * prs) * px) * fade * (0.95 + 0.5 * prs);
    float rr2 = abs(r - (0.2 + uRipple * 1.45) * R);
    col += ringCol * band(rr2, 0.0, (5.0 + 2.0 * prs) * px) * fade * 0.55;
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
      press: u("uPress"),
      ignite: u("uIgnite"),
      intro: u("uIntro"),
      center: u("uCenter"),
      radius: u("uRadius"),
      ripple: u("uRipple"),
      dpr: u("uDpr"),
      lite: u("uLite"),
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
    // Resolusi & FPS menyesuaikan spesifikasi perangkat (low / mid / high).
    const budget = getPerfBudget();
    // HP low: shader berhenti setelah animasi pembuka/interaksi selesai supaya GPU tidak terus bekerja.
    const ambientStatic = budget.mobile && budget.tier === "low";
    let wake: () => void = () => {};
    const maxEdge = budget.gacha.maxEdge;
    const targetFps = budget.gacha.fps;
    gl.uniform1f(loc.lite, budget.gacha.lite ? 1 : 0);
    let centerX = 0.5;
    let centerY = 0.5;
    let radius = 60;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, energy: 0, target: 0 };
    let ripple = -1;
    const hover = { value: 0, target: 0, ignite: 0 };
    const press = { value: 0, target: 0 };
    // Gelombang pembuka: 0 -> 1 setelah kartu pertama kali terlihat, supaya garis menyala dari tengah.
    const intro = { value: 0 };

    const anchorNode = wrap.querySelector<HTMLElement>("[data-fx-center]");

    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      // Batasi DPR dan sisi terpanjang supaya hemat GPU di HP (kartu bisa tinggi di layar sempit).
      dpr = Math.min(window.devicePixelRatio || 1, 1.5, maxEdge / Math.max(cssW, cssH));
      const w = Math.max(1, Math.round(cssW * dpr));
      const h = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);

      // Pusat lingkaran mengikuti elemen medali token ([data-fx-center]) di dalam kartu.
      if (anchorNode) {
        const ar = anchorNode.getBoundingClientRect();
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
      gl.uniform1f(loc.press, press.value);
      gl.uniform1f(loc.ignite, hover.ignite);
      gl.uniform1f(loc.intro, intro.value);
      gl.uniform2f(loc.center, centerX * dpr, centerY * dpr);
      gl.uniform1f(loc.radius, radius * dpr);
      gl.uniform1f(loc.ripple, ripple);
      gl.uniform1f(loc.dpr, dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      intro.value = 1;
      draw(0);
    }

    const remeasure = () => {
      measure();
      if (reduced) draw(0);
      else if (ambientStatic) wake();
    };
    const ro = new ResizeObserver(remeasure);
    ro.observe(wrap);
    if (anchorNode) ro.observe(anchorNode);
    window.addEventListener("resize", remeasure);
    document.fonts?.ready.then(remeasure).catch(() => {});
    // Beberapa layout shift setelah hydrate/gambar selesai dimuat.
    const settleTimers = [window.setTimeout(remeasure, 350), window.setTimeout(remeasure, 1200)];
    let lastMeasured = 0;
    const remeasureThrottled = () => {
      const now = performance.now();
      if (now - lastMeasured < 300) return;
      lastMeasured = now;
      measure();
    };

    const themeObserver = new MutationObserver(() => {
      palette = readThemePalette();
      gl.uniform3f(loc.gold, ...palette.gold);
      gl.uniform3f(loc.primary, ...palette.primary);
      gl.uniform3f(loc.text, ...palette.text);
      gl.uniform3f(loc.bg, ...palette.bg);
      if (reduced) draw(0);
      else if (ambientStatic) wake();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-fude-theme"],
    });

    const onMove = (e: PointerEvent) => {
      remeasureThrottled();
      const rect = wrap.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
      mouse.target = 1;
      if (reduced) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
        draw(0);
      } else wake();
    };
    const onLeave = () => {
      mouse.target = 0;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
      mouse.target = 1;
      ripple = 0;
      // Tekan medali (mouse maupun sentuhan di HP): lingkaran langsung aktif penuh.
      const onAnchor = !!anchorNode && !!e.target && anchorNode.contains(e.target as Node);
      if (onAnchor) {
        if (hover.value < 0.05 && press.value < 0.05) hover.ignite = 0;
        press.target = 1;
        if (reduced) {
          press.value = 1;
          draw(0);
        }
      }
      wake();
    };
    const onUp = () => {
      press.target = 0;
      if (reduced) {
        press.value = 0;
        draw(0);
      } else wake();
    };
    // Hover/fokus pada medali menyalakan bintang, rune, dan cincin dari tengah.
    const onAnchorEnter = (e: PointerEvent | FocusEvent) => {
      if ("pointerType" in e && e.pointerType === "touch") return;
      if (hover.value < 0.05 && press.value < 0.05) hover.ignite = 0;
      hover.target = 1;
      if (reduced) {
        hover.value = 1;
        hover.ignite = 1;
        draw(0);
      } else wake();
    };
    const onAnchorLeave = () => {
      hover.target = 0;
      if (reduced) {
        hover.value = 0;
        hover.ignite = 0;
        draw(0);
      } else wake();
    };
    anchorNode?.addEventListener("pointerenter", onAnchorEnter);
    anchorNode?.addEventListener("pointerleave", onAnchorLeave);
    anchorNode?.addEventListener("focusin", onAnchorEnter);
    anchorNode?.addEventListener("focusout", onAnchorLeave);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    let visible = true;
    let stopped = false;
    const frameMs = 1000 / targetFps;
    let lastDraw = 0;
    let raf = 0;
    let last = performance.now();
    let time = 0;
    const tick = (now: number) => {
      raf = 0;
      if (stopped || !visible || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      // Gelombang pembuka berjalan sekali saat kartu mulai terlihat di layar.
      intro.value = Math.min(1, intro.value + dt / 1.5);
      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 10);
      mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 10);
      mouse.energy += (mouse.target - mouse.energy) * Math.min(1, dt * 3.5);
      hover.value += (hover.target - hover.value) * Math.min(1, dt * 6);
      press.value += (press.target - press.value) * Math.min(1, dt * (press.target > press.value ? 16 : 7));
      if (hover.target > 0 || press.target > 0) hover.ignite = Math.min(1, hover.ignite + dt / 0.7);
      else hover.ignite = Math.max(0, hover.ignite - dt * 3);
      if (ripple >= 0) {
        ripple += dt;
        if (ripple > 1.4) ripple = -1;
      }
      // Di HP low, berhenti merender saat semua gerakan sudah tenang (bangun lagi lewat wake()).
      const settled =
        ambientStatic &&
        intro.value >= 1 &&
        Math.abs(mouse.x - mouse.tx) < 0.25 &&
        Math.abs(mouse.y - mouse.ty) < 0.25 &&
        Math.abs(mouse.energy - mouse.target) < 0.02 &&
        Math.abs(hover.value - hover.target) < 0.01 &&
        Math.abs(press.value - press.target) < 0.01 &&
        hover.ignite <= 0 &&
        ripple < 0;
      const due = now - lastDraw >= frameMs - 1;
      if (due || settled) {
        lastDraw = now;
        draw(time);
      }
      if (!settled) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (reduced || stopped || raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    wake = kick;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) kick();
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);
    const onVisibility = () => {
      if (!document.hidden) kick();
    };
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduced) kick();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      settleTimers.forEach((id) => window.clearTimeout(id));
      ro.disconnect();
      themeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", remeasure);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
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
