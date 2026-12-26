"use client";

import { useEffect, useRef } from "react";
import { getPerfBudget } from "@/lib/device-tier";

const VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;

// Kabut tinta, bara yang naik, dan gelombang kejut di titik klik.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 res, hit; uniform float t, age; uniform vec3 c1, c2;
out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
float fbm4(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*n(p); p*=2.; a*=.5; } return v; }
float fbm3(vec2 p){ float v=0., a=.5; for(int i=0;i<3;i++){ v+=a*n(p); p*=2.; a*=.5; } return v; }
void main(){
  vec2 uv=gl_FragCoord.xy/res.y, d=uv-hit/res.y;
  float r=length(d), wave=exp(-pow((r-age*.9)*18.,2.))*exp(-age*2.);
  uv+=d/(r+.001)*wave*.08;
  float q=fbm4(uv*2.5+vec2(t*.05,-t*.08));
  float ink=smoothstep(.4,.85,fbm3(uv*3.+q*2.));
  float spark=0.;
  for(float k=1.;k<4.;k++){
    vec2 g=uv*(9.*k)+vec2(sin(t*.3+k),-t*(.4+k*.2));
    vec2 id=floor(g), f=fract(g)-.5;
    spark+=step(.93,h(id+k))*smoothstep(.12,0.,length(f))*(.5+.5*sin(t*3.+h(id)*6.));
  }
  vec3 col=mix(c2,c1,q)*ink*.45 + c1*spark + c1*wave*1.6;
  o=vec4(col, clamp(ink*.35+spark+wave,0.,1.));
}`;

// Resolusi menyesuaikan ukuran kanvas dan kerapatan layar, dengan batas atas
// agar tetap ringan. Laju gambar juga dibatasi.
// Tingkat kualitas: turun otomatis bila perangkat terasa lambat.
const TIERS = [
  { dpr: 2, edge: 720 },
  { dpr: 1.5, edge: 540 },
  { dpr: 1, edge: 360 },
] as const;
const MOBILE_FPS = 24;
const FAST_FPS = 60;

type BatteryLike = {
  charging: boolean;
  addEventListener: (type: "chargingchange", cb: () => void) => void;
  removeEventListener: (type: "chargingchange", cb: () => void) => void;
};

export default function Aura() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    // HP low: latar WebGL dilewati total supaya GPU tidak dibebani; latar CSS gradasi tetap tampil.
    if (getPerfBudget().tier === "low") return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });
    if (!gl) return; // tanpa WebGL2, latar CSS tetap tampil

    const program = gl.createProgram();
    if (!program) return;
    const shaders: WebGLShader[] = [];
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      shaders.push(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      shaders.forEach((shader) => gl.deleteShader(shader));
      return;
    }
    gl.useProgram(program);

    const uC1 = gl.getUniformLocation(program, "c1");
    const uC2 = gl.getUniformLocation(program, "c2");
    const uRes = gl.getUniformLocation(program, "res");
    const uHit = gl.getUniformLocation(program, "hit");
    const uT = gl.getUniformLocation(program, "t");
    const uAge = gl.getUniformLocation(program, "age");

    // Warna diambil dari tema yang sedang aktif.
    const color = (name: string) => {
      const [r = 200, g = 160, b = 90] = getComputedStyle(host)
        .getPropertyValue(name).trim().split(/[\s,]+/).map(Number);
      return [r / 255, g / 255, b / 255] as const;
    };

    let hit = [0, 0];
    let hitAt = -10000;
    const onDown = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const sx = box.width ? canvas.width / box.width : 1;
      const sy = box.height ? canvas.height / box.height : 1;
      hit = [(event.clientX - box.left) * sx, (box.bottom - event.clientY) * sy];
      hitAt = performance.now();
    };
    host.addEventListener("pointerdown", onDown);

    const isMobile = window.matchMedia("(pointer: coarse)").matches;
    // HP sentuh langsung mulai dari kualitas menengah (DPR 1.5 / tepi 540), lalu turun otomatis bila lambat.
    let tierIndex = isMobile ? 1 : 0;
    // Ukuran di-cache lewat ResizeObserver supaya loop tidak membaca clientWidth/Height tiap frame (forced layout).
    let cwCached = canvas.clientWidth;
    let chCached = canvas.clientHeight;
    const sizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver((entries) => {
            const rect = entries[0]?.contentRect;
            if (!rect) return;
            cwCached = rect.width;
            chCached = rect.height;
          })
        : null;
    sizeObserver?.observe(canvas);
    const syncSize = () => {
      const cw = cwCached;
      const ch = chCached;
      if (!cw || !ch) return false;
      const tier = TIERS[tierIndex];
      const scale = Math.min(
        window.devicePixelRatio || 1,
        tier.dpr,
        tier.edge / Math.max(cw, ch)
      );
      const w = Math.max(1, Math.round(cw * scale));
      const h = Math.max(1, Math.round(ch * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      return true;
    };

    let lastColor = -10000;
    const draw = (now: number) => {
      if (!syncSize()) return;
      if (now - lastColor > 500) {
        lastColor = now;
        const c1 = color("--fp-gold-bright");
        const c2 = color("--fp-accent");
        gl.uniform3f(uC1, c1[0], c1[1], c1[2]);
        gl.uniform3f(uC2, c2[0], c2[1], c2[2]);
      }
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uHit, hit[0], hit[1]);
      gl.uniform1f(uT, now / 1000);
      gl.uniform1f(uAge, (now - hitAt) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let lastDraw = 0;
    let visible = true;
    let stopped = false;

    // 24 fps di HP saat tidak dicas; 60 fps di desktop atau saat dicas.
    let charging = false;
    let frameMs = 1000 / FAST_FPS;
    const applyRate = () => {
      const base = isMobile && !charging ? MOBILE_FPS : FAST_FPS;
      const cap =
        tierIndex === 0 ? base : tierIndex === 1 ? Math.min(base, 30) : Math.min(base, 24);
      frameMs = 1000 / cap;
    };
    const downgrade = () => {
      if (tierIndex >= TIERS.length - 1) return;
      tierIndex += 1;
      applyRate();
    };
    applyRate();

    let alive = true;
    let battery: BatteryLike | null = null;
    const onCharging = () => {
      charging = battery?.charging ?? false;
      applyRate();
    };
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryLike> };
    if (isMobile && typeof nav.getBattery === "function") {
      nav
        .getBattery()
        .then((b) => {
          if (!alive) return;
          battery = b;
          charging = b.charging;
          applyRate();
          b.addEventListener("chargingchange", onCharging);
        })
        .catch(() => {});
    }

    let lastTick = 0;
    let sampleSum = 0;
    let sampleCount = 0;
    const loop = (now: number) => {
      frame = 0;
      if (stopped || !visible) return;
      // Saat pemilih bingkai terbuka, loop berhenti total agar dialog punya CPU/GPU penuh.
      if (document.documentElement.hasAttribute("data-aura-modal")) {
        lastTick = 0;
        lastDraw = 0;
        stop();
        return;
      }
      // Ukur jarak antar-frame untuk mendeteksi perangkat yang kewalahan.
      if (lastTick && now - lastTick < 250) {
        sampleSum += now - lastTick;
        sampleCount += 1;
        if (sampleCount >= 90) {
          const avg = sampleSum / sampleCount;
          sampleSum = 0;
          sampleCount = 0;
          if (avg > 28) {
            downgrade();
            lastTick = 0;
            frame = requestAnimationFrame(loop);
            return;
          }
        }
      }
      lastTick = now;
      if (now - lastDraw < frameMs - 1) {
        frame = requestAnimationFrame(loop);
        return;
      }
      lastDraw = now;
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (frame || still || stopped || !visible) return;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    // Berhenti total saat modal pemilih bingkai terbuka, lanjut lagi setelah ditutup.
    const modalObserver =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            if (document.documentElement.hasAttribute("data-aura-modal")) {
              lastTick = 0;
              lastDraw = 0;
              stop();
            } else {
              start();
            }
          })
        : null;
    modalObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-aura-modal"],
    });

    // Berhenti menggambar saat kanvas di luar layar.
    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              visible = entries[0]?.isIntersecting ?? true;
              if (visible) start();
              else stop();
            },
            { threshold: 0.01 }
          )
        : null;
    observer?.observe(canvas);

    // Berhenti menggambar saat tab tidak aktif.
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Saat konteks WebGL hilang, berhenti agar tidak membakar GPU.
    const onContextLost = (event: Event) => {
      event.preventDefault();
      stopped = true;
      stop();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    if (still) {
      requestAnimationFrame(draw);
    } else {
      start();
    }

    return () => {
      stop();
      alive = false;
      battery?.removeEventListener("chargingchange", onCharging);
      modalObserver?.disconnect();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      host.removeEventListener("pointerdown", onDown);
      sizeObserver?.disconnect();
      gl.deleteProgram(program);
      shaders.forEach((shader) => gl.deleteShader(shader));
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="ps-aura" />;
}
