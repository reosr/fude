"use client";

import { useEffect, useRef } from "react";
import { getRenderScale } from "@/lib/device-tier";

/**
 * Angin kencang untuk sisi Angin (legendary): udara yang benar-benar mengalir MENGELILINGI avatar,
 * seperti arus yang membelah di sekitar batu. Wajah di foto tetap bersih; angin membelok di tepinya.
 *
 * Kanvas ini lapisan di atas kotak avatar (zIndex 6), tanpa pembungkus yang membuat stacking
 * context. Semua dihitung per piksel di shader WebGL2, dan medannya diturunkan dari aliran
 * potensial di sekitar silinder (jari-jari = tepi avatar):
 *   psi = b (1 - R^2/r^2)   -> garis arus (streamline)
 *   phi = a (1 + R^2/r^2)   -> posisi sepanjang arus
 * Jadi semua elemen di bawah ini otomatis melengkung rapat di sisi avatar dan melebar di depan
 * dan belakangnya, tanpa lintasan buatan tangan:
 * - serat angin: pita cahaya tipis dengan kepala putih panas dan ekor yang menirus, meliuk
 *   halus, meluncur sepanjang garis arus;
 * - debu cahaya: partikel kecil berkedip yang terbawa arus dengan jejak pendek;
 * - kabut angin: awan tipis (noise fbm yang diregangkan searah arus) dengan pencahayaan semu,
 *   mengalir membungkus avatar;
 * - hembusan: tiap beberapa detik datang gust, arus berlari lebih cepat, semua lebih terang,
 *   gelombang depan angin menyapu kanvas, sapuan cahaya menyeberangi foto, dan tepi avatar
 *   yang menghadap angin berpendar.
 * Cahaya dijumlahkan lalu di-tone-map (1 - exp) supaya inti panas memutih mulus.
 *
 * Kanvas menutupi 260% bingkai supaya lintasan tidak terpotong. Mati untuk pengguna
 * "kurangi gerakan" dan saat elemen induk berkelas "rf-still" (kartu statis).
 * Props sama persis dengan WindSlash, jadi cukup ganti import-nya.
 */

/**
 * Tombol tuning tanpa menyentuh shader:
 * [exposure (terang keseluruhan), gain serat, gain kabut + pendar tepi, gain debu cahaya]
 */
const TUNE: [number, number, number, number] = [1.5, 1.0, 1.0, 1.0];

const SPAN = 2.6;
const NS = 24; // serat panjang
const NM = 28; // debu cahaya
const NT = NS + NM;
const GUST_CYCLE = 5.0;

const VS = `#version 300 es
precision highp float;
out vec2 v;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  v = p * 2.0 - 1.0;
  gl_Position = vec4(v, 0.0, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
in vec2 v;
out vec4 fragColor;

uniform vec3 uC1, uC2, uC3;
uniform float uTime, uPx;
// (waktu aliran, kekuatan gust 0..1, sudut angin, progres gelombang depan atau -1)
uniform vec4 uMisc;
// (exposure, gain serat, gain kabut dan pendar, gain debu)
uniform vec4 uTune;
// Serat dan debu: S0 = (jalur psi, kepala phi, panjang ekor, kecerahan)
//                 S1 = (amplitudo liuk, frekuensi liuk, fase liuk, lebar)
uniform vec4 uS0[${NT}];
uniform vec4 uS1[${NT}];

float g2(float x) { return exp(-x * x); }

float h21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vn(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = h21(i);
  float b = h21(i + vec2(1.0, 0.0));
  float c = h21(i + vec2(0.0, 1.0));
  float d = h21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * vn(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return s;
}

void main() {
  vec2 p = v * ${SPAN.toFixed(1)};
  float r = length(p);
  float flow = uMisc.x;
  float gust = uMisc.y;

  // Koordinat searah angin (a) dan melintang (b).
  vec2 wd = vec2(cos(uMisc.z), sin(uMisc.z));
  vec2 rp = vec2(dot(p, wd), dot(p, vec2(-wd.y, wd.x)));

  // Aliran potensial mengelilingi silinder jari-jari R (sedikit di luar tepi avatar).
  const float R = 1.06;
  float r2 = max(dot(rp, rp), 1e-4);
  float k = R * R / r2;
  float psi = rp.y * (1.0 - k);
  float phi = rp.x * (1.0 + k);
  // Kecepatan lokal aliran (dijepit di dekat titik stagnasi).
  float spd = sqrt(max(1.0 - 2.0 * k * (rp.x * rp.x - rp.y * rp.y) / r2 + k * k, 0.0625));
  float outside = smoothstep(R * 0.98, R * 1.06, r);
  float insideM = 1.0 - smoothstep(0.96, 1.0, r);

  vec3 col = vec3(0.0);

  // --- Serat angin dan debu cahaya sepanjang garis arus ---
  if (outside > 0.001) {
    for (int i = 0; i < ${NT}; i++) {
      vec4 s0 = uS0[i];
      if (s0.w <= 0.001) continue;
      vec4 s1 = uS1[i];
      bool mote = i >= ${NS};
      float wob = s1.x * sin(phi * s1.y + s1.z);
      float dist = (psi - s0.x - wob) / spd;
      if (abs(dist) > 0.28) continue;
      float ds = (s0.y - phi) / spd;           // jarak ruang di belakang kepala (> 0 = ekor)
      float Lt = s0.z;
      float behind = smoothstep(0.0, 0.025, ds);
      float trail = exp(-max(ds, 0.0) / (Lt * 0.38));
      float wt = max(s1.w * (0.35 + 0.65 * trail), uPx * 1.1);   // ekor menirus
      float core = g2(dist / wt);
      float headD = exp(-(ds * ds + dist * dist) / (wt * wt * 9.0));
      float I = core * trail * behind * (mote ? 0.9 : 0.75) + headD * (mote ? 1.4 : 1.0);
      float hh = fract(float(i) * 0.6180339 + 0.17);
      vec3 tc = mix(uC1, uC3, hh);
      float gain = mote ? uTune.w : uTune.y;
      col += mix(tc, vec3(1.0), mote ? 0.7 : 0.55) * I * s0.w * gain * outside;
    }
  }

  // --- Kabut angin: noise diregangkan searah arus, jadi otomatis membungkus avatar ---
  float mask = smoothstep(1.05, 1.32, r) * (1.0 - smoothstep(1.9, 2.45, r));
  if (mask > 0.001) {
    vec2 mc = vec2(phi * 0.42 - flow * 0.55, psi * 1.7);
    mc += 0.55 * vec2(vn(mc * 0.9 + 3.1), vn(mc * 0.9 + 8.7)) - 0.275;
    float D = fbm(mc);
    float Dl = fbm(mc + vec2(-0.12, 0.07));
    float veil = smoothstep(0.50, 0.86, D);
    float shade = clamp(0.55 + 4.0 * (D - Dl), 0.0, 1.5);   // pencahayaan semu dari gradien noise
    vec3 mcol = mix(uC2, vec3(1.0), 0.65);
    col += mcol * veil * shade * 0.38 * mask * outside * uTune.z * (1.0 + 0.9 * gust);
  }

  // --- Gelombang depan gust + sapuan cahaya di foto ---
  if (uMisc.w > -0.5) {
    float bandPos = -3.4 + uMisc.w * 6.8;
    float band = g2((rp.x - bandPos) / 0.5) * (1.0 - smoothstep(1.6, 3.0, abs(rp.y)));
    col += mix(uC1, vec3(1.0), 0.6) * band * 0.16 * outside * (1.0 - smoothstep(1.9, 2.5, r)) * uTune.z;
    float sheen = g2((rp.x - bandPos) / 0.28);
    col += vec3(1.0) * sheen * 0.10 * insideM;
  }

  // --- Tepi avatar yang menghadap angin berpendar saat gust ---
  float rimG = g2((r - 1.10) / 0.04);
  float windward = clamp(0.5 - 0.5 * rp.x / max(r, 1e-3), 0.0, 1.0);
  col += mix(uC1, vec3(1.0), 0.5) * rimG * (0.06 + 0.45 * gust) * (0.35 + 0.65 * windward) * uTune.z;

  float edgeFade = 1.0 - smoothstep(2.30, 2.58, max(abs(p.x), abs(p.y)));
  col *= edgeFade;

  // Tone mapping lembut + dither tipis supaya glow tidak berpita.
  col = 1.0 - exp(-col * uTune.x);
  float mx0 = max(col.r, max(col.g, col.b));
  col += (h21(gl_FragCoord.xy + uTime * 37.0) - 0.5) * 0.012 * smoothstep(0.0, 0.03, mx0);
  col = max(col, 0.0);

  float aOut = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  fragColor = vec4(min(col, vec3(aOut)), aOut);
}`;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const parseRgb = (s: string) => s.split(",").map((n) => Math.max(0, Math.min(255, Number(n))) / 255);

function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

type Streak = {
  mote: boolean;
  active: boolean;
  lane: number;
  tail: number;
  vel: number;
  ph0: number;
  bright: number;
  wobAmp: number;
  wobFreq: number;
  wobSpeed: number;
  wobPh0: number;
  width: number;
};

/** Parameter statis serat dan debu. Jalur disebar merata supaya tidak menggerombol. */
function streaksFor(tierIndex: number): Streak[] {
  const rand = seeded(7919 * (tierIndex + 5) + 31);
  const dense = tierIndex >= 13;
  const list: Streak[] = [];
  for (let i = 0; i < NT; i++) {
    const mote = i >= NS;
    const n = mote ? NM : NS;
    const j = mote ? i - NS : i;
    const lane = (((j + rand() * 0.8) / n) * 2 - 1) * (mote ? 2.2 : 2.1);
    list.push({
      mote,
      active: dense || i % 10 < 7,
      lane,
      tail: mote ? 0.08 + rand() * 0.22 : 0.8 + rand() * 1.8,
      vel: mote ? 1.8 + rand() * 2.2 : 1.2 + rand() * 1.4,
      ph0: rand(),
      bright: mote ? 0.8 + rand() * 0.5 : 0.75 + rand() * 0.35,
      wobAmp: mote ? 0.03 + rand() * 0.05 : 0.015 + rand() * 0.03,
      wobFreq: mote ? 2 + rand() * 4 : 1.5 + rand() * 3,
      wobSpeed: 1 + rand() * 2,
      wobPh0: rand() * Math.PI * 2,
      width: mote ? 0.008 + rand() * 0.007 : 0.0065 + rand() * 0.006,
    });
  }
  return list;
}

/** Kekuatan hembusan 0..1, berulang tiap GUST_CYCLE detik. */
const gustAt = (tt: number) => {
  const g = tt % GUST_CYCLE;
  return smooth(0.2, 0.7, g) * (1 - smooth(1.4, 2.4, g));
};
/** Progres gelombang depan 0..1 saat gust, -1 di luar itu. */
const frontAt = (tt: number) => {
  const g = tt % GUST_CYCLE;
  return g >= 0.3 && g <= 1.9 ? (g - 0.3) / 1.6 : -1;
};

type GlState = {
  gl: WebGL2RenderingContext;
  prog: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null>;
  vao: WebGLVertexArrayObject | null;
};

function createGL(canvas: HTMLCanvasElement): GlState | null {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const mk = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("[WindGale] shader gagal:", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = mk(gl.VERTEX_SHADER, VS);
  const fs = mk(gl.FRAGMENT_SHADER, FS);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("[WindGale] link gagal:", gl.getProgramInfoLog(prog));
    return null;
  }
  const loc = (name: string) => gl.getUniformLocation(prog, name);
  const u: Record<string, WebGLUniformLocation | null> = {
    uC1: loc("uC1"),
    uC2: loc("uC2"),
    uC3: loc("uC3"),
    uTime: loc("uTime"),
    uPx: loc("uPx"),
    uMisc: loc("uMisc"),
    uTune: loc("uTune"),
    uS0: loc("uS0[0]"),
    uS1: loc("uS1[0]"),
  };
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  return { gl, prog, u, vao };
}

export default function WindGale({
  tierIndex,
  colors,
  compact = false,
}: {
  tierIndex: number;
  colors: [string, string, string];
  compact?: boolean;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (compact) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wrap = wrapRef.current;
    const canvas = cvRef.current;
    if (!wrap || !canvas) return;
    const state = createGL(canvas);
    if (!state) return;
    const { gl, prog, u } = state;

    const rgb = colors.map(parseRgb);
    const specs = streaksFor(tierIndex);
    const S0 = new Float32Array(NT * 4);
    const S1 = new Float32Array(NT * 4);
    let size = 0;
    let dpr = 1;
    let visible = true;
    let t = 0;
    // Waktu aliran diintegralkan (bukan t * kecepatan) supaya gust tidak membuat gerakan melompat.
    let flow = 0;
    let last = performance.now();
    let raf = 0;
    let cleared = false;

    const resize = () => {
      const box = Math.max(1, wrap.clientWidth || 1);
      dpr = Math.min(2, window.devicePixelRatio || 1) * getRenderScale();
      const px = Math.max(1, Math.round(box * SPAN * dpr));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = canvas.height = px;
      }
      size = px;
    };

    const draw = () => {
      if (!size) return;
      const gust = gustAt(t);
      const windAngle = -0.2 + 0.18 * Math.sin(t * 0.35) + 0.12 * gust;

      for (let i = 0; i < NT; i++) {
        const sp = specs[i];
        const k = i * 4;
        if (!sp.active) {
          S0[k + 3] = 0;
          continue;
        }
        const span = 7 + sp.tail;
        const ph = (((flow * sp.vel + sp.ph0 * span) % span) + span) % span;
        const tw = sp.mote ? 0.65 + 0.35 * Math.sin(t * (4 + sp.vel * 3) + sp.ph0 * 30) : 1;
        S0[k] = sp.lane;
        S0[k + 1] = -3.5 + ph;
        S0[k + 2] = sp.tail;
        S0[k + 3] = sp.bright * tw * (1 + 0.7 * gust);
        S1[k] = sp.wobAmp;
        S1[k + 1] = sp.wobFreq;
        S1[k + 2] = sp.wobPh0 - flow * sp.wobSpeed;
        S1[k + 3] = sp.width;
      }

      gl.viewport(0, 0, size, size);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindVertexArray(state.vao);
      gl.uniform3f(u.uC1, rgb[0][0], rgb[0][1], rgb[0][2]);
      gl.uniform3f(u.uC2, rgb[1][0], rgb[1][1], rgb[1][2]);
      gl.uniform3f(u.uC3, rgb[2][0], rgb[2][1], rgb[2][2]);
      gl.uniform1f(u.uTime, t);
      gl.uniform1f(u.uPx, (2 * SPAN) / size);
      gl.uniform4f(u.uMisc, flow, gust, windAngle, frontAt(t));
      gl.uniform4f(u.uTune, TUNE[0], TUNE[1], TUNE[2], TUNE[3]);
      gl.uniform4fv(u.uS0, S0);
      gl.uniform4fv(u.uS1, S1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const still = !!wrap.closest(".rf-still");
      if (still || !visible) {
        if (!cleared) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          cleared = true;
        }
        return;
      }
      cleared = false;
      t += dt;
      flow += dt * (1 + 2.4 * gustAt(t));
      draw();
    };

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? true;
    });
    io.observe(wrap);
    resize();
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [tierIndex, colors, compact]);

  if (compact) return null;

  const offset = `${((-(SPAN - 1) / 2) * 100).toFixed(1)}%`;
  return (
    <span ref={wrapRef} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <canvas
        ref={cvRef}
        style={{
          position: "absolute",
          left: offset,
          top: offset,
          width: `${SPAN * 100}%`,
          height: `${SPAN * 100}%`,
          zIndex: 6,
          pointerEvents: "none",
        }}
      />
    </span>
  );
}