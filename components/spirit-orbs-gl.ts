import type { OrbFrameParams } from "./SpiritOrbs";

type RGB = OrbFrameParams["color"];
type Orb = OrbFrameParams["orbs"][number];
type Pt = { x: number; y: number; d: number };
type StateFn = (o: Orb, t: number, w: number, h: number) => Pt;

/** Ukuran kanvas relatif bingkai (260%), dipakai bersama SpiritOrbs supaya orbit dan glow tidak terpotong. */
export const ORB_SPAN = 2.6;

// Bentuk sprite (dipakai di fragment shader)
const GLOW = 0, DISC = 1, HEART = 2, STAR = 3, RING = 4, TRAIL = 5, SPARK = 6, FLARE = 7, PRISM = 8;
const STRIDE = 9; // x, y, u, v, r, g, b, a, shape

const VS = `
attribute vec2 p; attribute vec2 uv; attribute vec4 c; attribute float s;
uniform vec2 half_;
varying vec2 vUv; varying vec4 vC; varying float vS;
void main() {
  vUv = uv; vC = c; vS = s;
  gl_Position = vec4(p.x / half_.x, -p.y / half_.y, 0.0, 1.0);
}`;

const FS = `
precision mediump float;
varying vec2 vUv; varying vec4 vC; varying float vS;
uniform float ph; // fase gerak (0..2π), dihitung di JS agar tidak kehilangan presisi
uniform float slow; // fase lambat (0..2π) untuk pergeseran warna prisma
void main() {
  float d = length(vUv), m;
  vec3 rgb = vC.rgb;
  if (vS < 0.5) m = exp(-d * d * 3.5) * (1.0 - smoothstep(0.5, 1.0, d));
  else if (vS < 1.5) m = 1.0 - smoothstep(0.6, 1.0, d);
  else if (vS < 2.5) {
    vec2 q = vec2(vUv.x, 0.1 - vUv.y) * 1.3;
    float k = q.x * q.x + q.y * q.y - 1.0;
    m = 1.0 - smoothstep(-0.04, 0.04, k * k * k - q.x * q.x * q.y * q.y * q.y);
  }
  else if (vS < 3.5) m = 1.0 - smoothstep(0.85, 1.05, sqrt(abs(vUv.x)) + sqrt(abs(vUv.y)));
  else if (vS < 4.5) m = (1.0 - smoothstep(0.92, 1.0, d)) * (0.25 + 0.75 * smoothstep(0.65, 0.9, d));
  else if (vS < 5.5) {
    // Pita energi: inti putih tipis, badan lembut, dan aliran yang bergerak di sepanjang ekor.
    float edge = 1.0 - abs(vUv.x);
    float flow = 0.78 + 0.22 * sin(vUv.y * 24.0 - ph + vUv.x * 2.5);
    float core = pow(edge, 3.5);
    m = pow(edge, 1.3) * flow;
    rgb = mix(rgb, vec3(1.0), core * 0.85 * (1.0 - vUv.y));
    m += core * 0.35;
  }
  else if (vS < 6.5) {
    // Percikan berarah: kepala terang di u = +1, ekor tipis memudar ke belakang.
    float tl = (vUv.x + 1.0) * 0.5;
    m = pow(tl, 2.2) * exp(-vUv.y * vUv.y * 6.0);
    rgb = mix(rgb, vec3(1.0), smoothstep(0.7, 1.0, tl) * 0.8);
  }
  else if (vS < 7.5) {
    // Kilau lensa: inti putih + dua garis cahaya tipis yang memanjang (anamorphic).
    vec2 a = abs(vUv);
    float hz = exp(-a.y * a.y * 220.0) * exp(-a.x * 3.4);
    float vt = exp(-a.x * a.x * 220.0) * exp(-a.y * 3.4);
    float core = exp(-d * d * 26.0);
    m = (hz + vt) * 0.85 + core * 1.1;
    m *= 1.0 - smoothstep(0.88, 1.0, max(a.x, a.y));
    rgb = mix(rgb, vec3(1.0), clamp(core * 1.2, 0.0, 1.0));
  }
  else {
    // Cincin iridesen: warna pelangi yang berputar pelan di sepanjang tepi.
    float ang = atan(vUv.y, vUv.x);
    float ring = exp(-pow((d - 0.8) / 0.09, 2.0)) * (1.0 - smoothstep(0.92, 1.0, d));
    vec3 sp = 0.5 + 0.5 * cos(6.2831853 * (ang / 6.2831853 + slow / 6.2831853 + vec3(0.0, 0.33, 0.67)));
    rgb = mix(vC.rgb, sp, 0.7);
    m = ring * (0.55 + 0.45 * sin(ang * 3.0 + slow * 2.0));
  }
  float a = vC.a * clamp(m, 0.0, 1.0);
  gl_FragColor = vec4(rgb * a, a);
}`;

// Satu konteks WebGL untuk semua avatar: browser membatasi jumlah konteks aktif.
let gl: WebGLRenderingContext | null = null;
let half: WebGLUniformLocation | null = null;
let phase: WebGLUniformLocation | null = null;
let slowLoc: WebGLUniformLocation | null = null;
let failed = false;

function init(): WebGLRenderingContext | null {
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
  let offset = 0;
  for (const [name, size] of [["p", 2], ["uv", 2], ["c", 4], ["s", 1]] as const) {
    const loc = ctx.getAttribLocation(program, name);
    ctx.enableVertexAttribArray(loc);
    ctx.vertexAttribPointer(loc, size, ctx.FLOAT, false, STRIDE * 4, offset * 4);
    offset += size;
  }
  half = ctx.getUniformLocation(program, "half_");
  phase = ctx.getUniformLocation(program, "ph");
  slowLoc = ctx.getUniformLocation(program, "slow");
  ctx.enable(ctx.BLEND);
  ctx.blendFunc(ctx.ONE, ctx.ONE_MINUS_SRC_ALPHA);
  ctx.canvas.addEventListener("webglcontextlost", () => { gl = null; });
  gl = ctx;
  return gl;
}

function vert(out: number[], x: number, y: number, u: number, v: number, c: RGB, a: number, s: number) {
  out.push(x, y, u, v, c[0] / 255, c[1] / 255, c[2] / 255, a, s);
}

const CORNERS = [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]];
function sprite(out: number[], x: number, y: number, r: number, c: RGB, a: number, s: number, rot = 0) {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  for (const [u, v] of CORNERS) vert(out, x + (u * cos - v * sin) * r, y + (u * sin + v * cos) * r, u, v, c, a, s);
}

/** Percikan memanjang searah geraknya: kepala terang di (x, y), ekor memudar ke belakang. (dx, dy) = arah gerak, satuan. */
function streak(out: number[], x: number, y: number, dx: number, dy: number, len: number, wid: number, c: RGB, a: number) {
  const hl = len / 2;
  const cx = x - dx * hl, cy = y - dy * hl;
  const px = -dy, py = dx;
  for (const [u, v] of CORNERS) vert(out, cx + dx * hl * u + px * wid * v, cy + dy * hl * u + py * wid * v, u, v, c, a, SPARK);
}

function trail(layer: (d: number) => number[], pts: Pt[], r: number, from: RGB, to: RGB, alpha: number, t: number, wid?: number[]) {
  const n = pts.length - 1;
  const edge = pts.map((p, k) => {
    const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n, k + 1)];
    const dx = a.x - b.x, dy = a.y - b.y, len = Math.hypot(dx, dy) || 1;
    const u = k / n;
    // Lebar mengecil ke ujung dan sedikit berdenyut seperti energi.
    const hw = wid ? wid[k] : 0.8 * r * Math.pow(1 - u, 0.8) * (1 + 0.35 * p.d) * (1 + 0.18 * Math.sin(k * 0.8 - t * 9));
    const nx = (-dy / len) * hw, ny = (dx / len) * hw;
    const c = from.map((v, i) => v + (to[i] - v) * Math.min(1, u * 2.5)) as RGB;
    return { l: [p.x + nx, p.y + ny], r: [p.x - nx, p.y - ny], c, u, a: alpha * Math.pow(1 - u, 1.3) };
  });
  for (let k = 0; k < n; k++) {
    const out = layer((pts[k].d + pts[k + 1].d) / 2), p = edge[k], q = edge[k + 1];
    for (const [e, side] of [[p, -1], [p, 1], [q, -1], [q, -1], [p, 1], [q, 1]] as const) {
      const xy = side < 0 ? e.l : e.r;
      vert(out, xy[0], xy[1], side, e.u, e.c, e.a, TRAIL);
    }
  }
}


/**
 * Pita energi sisi light: ribbon cahaya yang melilit avatar di bidang miring, lewat belakang lalu depan foto.
 * Lebarnya berputar (efek terpelintir) dan ekornya meruncing. Dulu digambar di canvas 2D; kini satu pass dengan orb.
 */
function ribbonsGL(layer: (d: number) => number[], p: OrbFrameParams, t: number, scale: number) {
  const { w } = p;
  const N = 56;
  const TILTS = [-0.38, 0.52, -0.95];
  const white: RGB = [255, 255, 255];
  for (let i = 0; i < p.ribbons; i++) {
    const dir = i % 2 ? -1 : 1;
    const Rx = w * (0.66 + 0.06 * i);
    const Ry = Rx * (0.2 + 0.08 * i);
    const tilt = TILTS[i % TILTS.length] + 0.12 * Math.sin(t * 0.35 + i * 2);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const speed = (0.8 + 0.2 * i) * dir;
    const span = 3.3 + 0.4 * i;
    const col = i % 2 ? p.accent : p.color;
    const base = 10 * scale * (1 - 0.1 * i);
    const pts: Pt[] = [];
    const widths: number[] = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N;
      const th = t * speed + i * 2.1 - dir * u * span;
      const breathe = 1 + 0.06 * Math.sin(3 * th + t * 1.3 + i);
      const lx = Math.cos(th) * Rx * breathe, ly = Math.sin(th) * Ry * breathe;
      const d = Math.sin(th);
      const persp = 1 + 0.14 * d;
      pts.push({ x: (lx * ca - ly * sa) * persp, y: (lx * sa + ly * ca) * persp, d });
      const twist = 0.3 + 0.7 * Math.abs(Math.cos(th * 2.2 + t * 1.7));
      widths.push(Math.max(0.2, base * Math.pow(1 - u, 0.75) * twist * (1 + 0.3 * d)));
    }
    trail(layer, pts, base, col, col, 0.1, t, widths.map((x) => x * 2.1));
    trail(layer, pts, base, p.hot, col, 0.5, t, widths);
    const head = pts[0];
    const out = layer(head.d);
    const hr = base * (1.5 + 0.4 * head.d);
    sprite(out, head.x, head.y, hr * 3, col, 0.5, GLOW);
    sprite(out, head.x, head.y, hr * 1.7, p.hot, 0.85, GLOW);
    sprite(out, head.x, head.y, hr * 3.4, white, 0.8, FLARE, t * 0.6 + i);
  }
}

const rand = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Gambar satu frame lewat WebGL. false = WebGL tidak tersedia, pemanggil pakai canvas 2D. */
export function renderOrbsGL(back: CanvasRenderingContext2D, front: CanvasRenderingContext2D, p: OrbFrameParams, t: number, state: StateFn): boolean {
  const g = init();
  if (!g || g.isContextLost()) return false;

  const { kind, orbs, w, h, compact } = p;
  const backV: number[] = [], frontV: number[] = [];
  const layer = (d: number) => (d <= 0 ? backV : frontV);
  const scale = Math.max(0.3, Math.min(1.3, w / 164));
  const N = compact ? 14 : 32;
  const white: RGB = [255, 255, 255];
  const light = kind === "light";

  if (kind === "dark") sprite(backV, 0, 0, w * 0.95, [12, 2, 22], 0.5 + 0.1 * Math.sin(t * 1.3), GLOW);

  orbs.forEach((o, i) => {
    const col = o.accent ? p.accent : p.color;
    const pts: Pt[] = [];
    for (let k = 0; k <= N; k++) {
      const q = state(o, t - k * 0.034, w, h);
      const wob = Math.sin(k * 0.55 + t * 8 + o.phase) * (k / N) * 7 * scale;
      pts.push({ x: q.x + wob * 0.7, y: q.y + wob * 0.7, d: q.d });
    }
    const head = state(o, t, w, h);
    const small = kind === "dark" && !o.flame;
    const flick = 1 + 0.12 * Math.sin(t * 17 + o.phase * 3);
    const r = (kind === "cute" ? 10 : small ? 4 : 7.5) * scale * (1 + 0.38 * head.d);

    // Halo lebar di bawah ekor supaya jejaknya ikut menyala.
    const pearl = light && !o.flame ? 0.75 : 1;
    trail(layer, pts, r * 1.9, col, col, (kind === "dark" ? 0.22 : light ? 0.14 : 0.16) * pearl, t);
    trail(layer, pts, r, p.hot, col, (kind === "dark" ? 0.85 : light ? 0.6 : 0.6) * pearl, t);

    // Debu bintang yang berkelip di sepanjang jejak (light).
    if (light && !compact) {
      for (let k = 3; k < pts.length; k += 6) {
        const q = pts[k];
        const tw = 0.5 + 0.5 * Math.sin(t * 8 + o.phase * 2 + k * 1.7);
        if (tw < 0.4) continue;
        const ox = Math.sin(k * 2.1 + o.phase) * 6 * scale, oy = Math.cos(k * 1.7 + o.phase) * 6 * scale;
        const fadeK = 1 - k / N;
        const sz = (1.6 + (k % 3) * 0.7) * scale * tw * (1 + 0.3 * q.d) * 2.2;
        sprite(layer(q.d), q.x + ox, q.y + oy, sz, p.hot, 0.9 * fadeK * tw, STAR, t * 0.8 + k);
        sprite(layer(q.d), q.x + ox, q.y + oy, sz * 2.2, col, 0.35 * fadeK * tw, GLOW);
      }
    }

    if (!compact) {
      for (let j = 0; j < (small ? 2 : light ? 4 : 6); j++) {
        const period = 1.1 + rand(o.seed, j) * 1.4;
        const age = (t + rand(j, o.seed) * period) % period;
        const u = age / period;
        const s = state(o, t - age, w, h);
        const ang = rand(o.seed + j, Math.floor((t - age) * 10)) * Math.PI * 2;
        const sp = (6 + rand(j, i) * 20) * scale;
        const dxs = Math.cos(ang), dys = Math.sin(ang);
        const px = s.x + dxs * sp * age, py = s.y + dys * sp * age;
        const fade = Math.pow(1 - u, 1.6);
        if (kind === "cute") {
          sprite(layer(s.d), px, py, (1 - 0.6 * u) * 4 * scale, col, fade, GLOW);
        } else if (light) {
          // Percikan cahaya: melayang naik pelan sambil bergoyang dan berkelip, bukan menyembur lurus.
          const tw = 0.55 + 0.45 * Math.sin(t * 9 + j * 2.3 + o.seed);
          const lx = s.x + dxs * sp * 0.55 * age + Math.sin(age * 5 + j) * 3 * scale;
          const ly = s.y + dys * sp * 0.55 * age - 16 * scale * age;
          const sz = (1 - 0.5 * u) * (3.2 + (j % 3)) * scale * tw;
          sprite(layer(s.d), lx, ly, sz * 2.2, col, fade * 0.5, GLOW);
          sprite(layer(s.d), lx, ly, sz, p.hot, fade * 0.95, STAR, age * 1.5 + j);
        } else {
          // Garis tipis searah gerak: bara muda panjang, bara tua memendek.
          const len = (5 * scale + sp * 0.5) * (1 - 0.5 * u);
          streak(layer(s.d), px, py, dxs, dys, len, (1.8 + 1.6 * (1 - u)) * scale, col, fade);
          sprite(layer(s.d), px, py, (1 - 0.6 * u) * 2.6 * scale, col, fade * 0.8, GLOW);
        }
      }
    }

    const out = layer(head.d);
    // Glow berlapis: halo lebar berwarna + inti terang.
    sprite(out, head.x, head.y, r * 4.6, col, 0.42, GLOW);
    sprite(out, head.x, head.y, r * 2.8, col, 0.5, GLOW);
    sprite(out, head.x, head.y, r * 2.2, p.hot, 0.6, GLOW);
    // Pendar putih di pusat supaya tengahnya terasa panas.
    if (kind !== "cute") sprite(out, head.x, head.y, r * 1.8, white, light ? 0.25 : 0.45, GLOW);
    if (kind === "cute" && !o.accent) {
      const shape = o.flame ? HEART : STAR;
      const rot = o.flame ? Math.sin(t * 1.6 + o.phase) * 0.35 : t * 0.7 + o.phase;
      const size = r * (o.flame ? 1.15 : 1.7);
      sprite(out, head.x, head.y, size * 1.18, white, 0.95, shape, rot);
      sprite(out, head.x, head.y, size, col, 1, shape, rot);
    } else if (kind === "cute") {
      sprite(out, head.x, head.y, r * 0.75, white, 0.9, RING);
      sprite(out, head.x - r * 0.22, head.y - r * 0.25, r * 0.18, white, 0.9, DISC);
    } else {
      sprite(out, head.x, head.y, r * 1.25 * flick, col, 0.9, DISC);
      sprite(out, head.x, head.y, r * 0.8 * flick, p.hot, 1, DISC);
      sprite(out, head.x, head.y, r * 0.45 * flick, white, 0.95, DISC);
      if (light) {
        // Kilau lensa memanjang + cincin prisma: kepala orb terasa seperti bintang yang menyilaukan.
        const sway = Math.sin(t * 0.5 + o.phase) * 0.35;
        sprite(out, head.x, head.y, r * (o.flame ? 3.4 : 2.2) * (0.88 + 0.12 * flick), col, 0.55, FLARE, sway);
        if (o.flame) sprite(out, head.x, head.y, r * 3, p.hot, 0.85, STAR, t * 0.8 + o.phase);
        if (i % 3 === 0) sprite(out, head.x, head.y, r * 2.7, col, 0.7, PRISM);
      }
    }
  });

  if (light && p.ribbons > 0) ribbonsGL(layer, p, t, scale);

  const pw = back.canvas.width, ph = back.canvas.height;
  const cv = g.canvas as HTMLCanvasElement;
  if (cv.width < pw || cv.height < ph) {
    cv.width = Math.max(cv.width, pw);
    cv.height = Math.max(cv.height, ph);
  }
  g.viewport(0, cv.height - ph, pw, ph);
  g.enable(g.SCISSOR_TEST);
  g.scissor(0, cv.height - ph, pw, ph);
  // Setengah lebar kanvas dalam px CSS.
  g.uniform1f(phase, (t * 10) % (Math.PI * 2));
  g.uniform1f(slowLoc, (t * 0.7) % (Math.PI * 2));
  g.uniform2f(half, (w * ORB_SPAN) / 2, (h * ORB_SPAN) / 2);

  for (const [target, data] of [[back, backV], [front, frontV]] as const) {
    g.clear(g.COLOR_BUFFER_BIT);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array(data), g.STREAM_DRAW);
    g.drawArrays(g.TRIANGLES, 0, data.length / STRIDE);
    target.save();
    target.setTransform(1, 0, 0, 1, 0, 0);
    target.drawImage(cv, 0, 0, pw, ph, 0, 0, pw, ph);
    target.restore();
  }
  return true;
}