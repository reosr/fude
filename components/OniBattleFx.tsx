"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { getDeviceTier } from "@/lib/device-tier";

/**
 * Latar WebGL2 untuk duel Oni: segel 鬼, kabut tinta, bara, gelombang kejut
 * saat jawaban benar/salah, dan ledakan kemenangan. Bila WebGL2 tidak ada,
 * kanvas dilewati dan latar CSS di panel tetap tampil.
 */

const VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;

const FRAG = `#version 300 es
precision highp float;

uniform vec2 res;
uniform vec3 c1, c2, c3;
uniform float t, hp, combo, hitT, missT, winT, loseT, uActive, seed, charge;
uniform float specialT;

out vec4 o;

float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1.,0.)), f.x), mix(h(i+vec2(0.,1.)), h(i+1.), f.x), f.y);
}
float fbm(vec2 p){
  float v=0., a=.5;
  for(int i=0;i<4;i++){ v+=a*n(p); p=p*2.03+vec2(11.3,7.1); a*=.5; }
  return v;
}
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float ring(float r, float rad, float w){ return smoothstep(w, 0., abs(r-rad)); }

void main(){
  vec2 uv = (gl_FragCoord.xy - .5*res) / min(res.x, res.y);
  vec2 puv = uv;
  float r = length(puv);
  float a = atan(puv.y, puv.x);
  float live = mix(.55, 1., uActive);

  // ---- Kabut tinta & cahaya belakang ----
  float fog = fbm(puv * 2.7 + vec2(t*.06, -t*.045) + fbm(puv*2.1 - t*.035)*1.4);
  float fog2 = fbm(rot(.7) * puv * 5.2 + vec2(-t*.11, t*.08) + seed*.13);
  vec3 col = mix(vec3(.028, .018, .026), c2 * .24, smoothstep(.28, .85, fog));
  col += c1 * .11 * smoothstep(.55, .95, fog2);
  col += c2 * .10 * smoothstep(.62, .95, fog) * live;

  // Sinar radial di belakang Oni
  float rayA = a + sin(t*.35 + seed) * .35 + fbm(vec2(a*2.5, t*.18)) * 1.6;
  float rays = pow(max(0., sin(rayA * 14. + seed*2.)), 14.);
  col += mix(c2, c1, .35) * rays * .16 * (1. - smoothstep(.15, .95, r)) * live;

  // ---- Segel 鬼 berputar ----
  float spin = t * (.28 + charge * .5);
  float ar = a + spin;
  col += c1 * ring(r, .38, .009) * .55;
  col += c1 * ring(r, .43, .0045) * .28;
  float dash = smoothstep(.42, .52, fract(ar / 6.2831853 * 40.));
  col += c2 * ring(r, .64 + .008*sin(t*1.4), .012) * dash * .42 * live;
  // Gerigi segel
  float ticks = smoothstep(.40, .48, fract(ar / 6.2831853 * 8.))
              * (1. - smoothstep(.52, .60, fract(ar / 6.2831853 * 8.)));
  col += c1 * ticks * ring(r, .54, .016) * .55;
  // Segitiga dalam (dibentuk dari 3 garis polar)
  float tri = abs(fract((a + t*.08) / 6.2831853 * 3.) - .5);
  float triLine = smoothstep(.012, .0, abs(r * tri - .22)) * smoothstep(.42, .12, r);
  col += c2 * triLine * .18 * live;
  // Lingkaran dalam berdenyut
  col += c1 * ring(r, .27 + .01*sin(t*2.2), .004) * .35 * live;

  // ---- Bara naik ----
  for(int i=0;i<22;i++){
    float fi = float(i);
    vec2 sp = vec2(h(vec2(fi, seed))*1.7 - .85, fract(h(vec2(fi+3., 9.)) + t*(.05 + .06*h(vec2(fi, 2.))) + seed*.07) * 1.5 - .75);
    sp.x += sin(t*.7 + fi*1.7)*.05;
    float d = length((uv - sp) * vec2(1., .82));
    float em = smoothstep(.016, 0., d) * (.55 + .45*sin(t*4. + fi*2.3));
    vec3 ec = mix(c1, c2, step(.5, h(vec2(fi, 5.))));
    col += ec * em * .75 * live;
  }

  // ---- Kombo: energi masuk ke pusat ----
  if(charge > .01){
    float streak = pow(max(0., sin(ar*9. + r*24. - t*5.)), 22.);
    col += c1 * streak * smoothstep(.18, .7, r) * smoothstep(1.05, .5, r) * charge * .5;
  }

  // ---- Efek jawaban benar: tebasan + gelombang kejut ----
  if(hitT >= 0. && hitT < .95){
    float e = hitT / .95;
    float fade = pow(1. - e, 2.2);
    float wr = e * 1.25;
    col += mix(c1, vec3(1., .96, .85), .4) * ring(r, wr, .055 * (1. - e*.5)) * fade * 2.1;
    // tebasan diagonal
    vec2 q = rot(-.62 + seed*.2) * uv;
    q.y -= (e - .45) * .65;
    float slash = smoothstep(.045, .0, abs(q.y)) * smoothstep(1.35, .15, abs(q.x)) * fade;
    col += vec3(1., .95, .82) * slash * 2.4;
    float slash2 = smoothstep(.02, .0, abs(rot(.5) * uv).y - .18) * smoothstep(1.1, .2, abs(uv.x)) * fade;
    col += c1 * slash2 * 1.2;
    // percikan radial
    float sp = pow(max(0., sin(a*34. + e*12. + seed)), 18.)
             * ring(r, .12 + e*.85, .035) * fade;
    col += c1 * sp * 1.8;
  }

  // ---- Efek jawaban salah: retakan merah & glitch ----
  if(missT >= 0. && missT < 1.1){
    float e = missT / 1.1;
    float fade = pow(1. - e, 1.7);
    float band = step(.72, h(vec2(floor(uv.y*54.), floor(t*22.))));
    col += c2 * band * fade * .20 * smoothstep(.1, .9, r);
    float jag = abs(fbm(vec2(a*5., r*6. - missT*4.) + seed) - .5);
    col += c2 * smoothstep(.06, .0, jag) * ring(r, .1 + e*.7, .16) * fade * 1.15;
    col += vec3(.9, .08, .05) * smoothstep(.05, 0., abs(r - (.18 + e*.9))) * fade * .9;
  }

  // ---- Kemenangan: ledakan emas berlapis ----
  if(winT >= 0.){
    float e = clamp(winT / 3.0, 0., 1.);
    float fade = pow(1. - e, 1.35);
    // kilatan pembuka
    col += mix(c1, vec3(1.), .55) * exp(-winT * 8.5) * 1.1;
    // sinar emas berputar
    float wa = a + winT * .28;
    float wrays = pow(max(0., sin(wa * 20. + sin(wa * 3. + seed) * 1.4)), 10.);
    col += mix(c1, vec3(1., .94, .78), .4) * wrays * (1. - smoothstep(.25, 1.45, r)) * fade * 1.9;
    // cincin berlapis
    col += c1 * ring(r, e * 2.15, .07) * fade * 2.8;
    col += mix(c1, vec3(1.), .5) * ring(r, e * 1.45, .036) * fade * 2.3;
    col += c1 * ring(r, e * .92, .024) * pow(1. - e, 2.6) * 2.2;
    // segel ikut menyala
    col += c1 * (ring(r, .38, .014) + ring(r, .54, .022) + ring(r, .64, .018)) * fade * .85;
    // tebasan silang emas
    float sx = clamp((winT - .06) / .9, 0., 1.);
    if(sx > 0.){
      float sfade = pow(1. - sx, 1.8);
      vec2 q1 = rot(.74) * uv;
      vec2 q2 = rot(-.74) * uv;
      float s1 = smoothstep(.075, .0, abs(q1.y - (sx - .4) * .18)) * smoothstep(1.7, .1, abs(q1.x)) * sfade;
      float s2 = smoothstep(.075, .0, abs(q2.y - (sx - .5) * .14)) * smoothstep(1.7, .1, abs(q2.x)) * sfade;
      col += mix(c1, vec3(1.), .5) * (s1 + s2) * 2.8;
    }
    // hujan percikan emas dari pusat
    for(int i=0;i<34;i++){
      float fi = float(i);
      float ang = h(vec2(fi, 4.)) * 6.2831853;
      float sp = .12 + h(vec2(fi, 8.)) * .95;
      float ph = fract(winT * (.35 + h(vec2(fi, 6.)) * .45) + h(vec2(fi, 2.)));
      vec2 pos = vec2(cos(ang), sin(ang)) * (ph * sp * 1.35);
      pos.y -= ph * ph * .3 - .05;
      float d = length(uv - pos);
      float tw = .55 + .45 * sin(t * 11. + fi * 2.7);
      col += mix(c1, vec3(1., .93, .7), .5) * smoothstep(.02 + .008 * h(vec2(fi, 7.)), 0., d) * fade * tw * 2.5;
    }
    // pita emas melingkar
    float ribbon = pow(max(0., sin(wa * 5. + winT * 2.2)), 28.) * ring(r, .48 + .06 * sin(winT * 1.8), .045);
    col += mix(c1, vec3(1.), .35) * ribbon * fade * 2.1;
  }

  // ---- Kekalahan: kabut merah merayap ----
  if(loseT >= 0.){
    float e = clamp(loseT / 1.6, 0., 1.);
    float crawl = fbm(uv*4. + vec2(t*.15, -t*.2));
    col = mix(col, c2 * .22 + vec3(.015, .008, .012), e * (.45 + .35*crawl));
    col += vec3(.7, .05, .04) * smoothstep(.35, 1.2, r) * e * .5;
  }

  // ---- Tebasan khusus: dua tebasan silang + ledakan ----
  if(specialT >= 0. && specialT < 1.35){
    float e = specialT / 1.35;
    float fade = pow(1. - e, 1.9);
    vec2 q1 = rot(.78) * uv;
    vec2 q2 = rot(-.78) * uv;
    float s1 = smoothstep(.065, .0, abs(q1.y - (e - .4) * .18)) * smoothstep(1.55, .1, abs(q1.x)) * fade;
    float s2 = smoothstep(.065, .0, abs(q2.y - (e - .5) * .14)) * smoothstep(1.55, .1, abs(q2.x)) * fade;
    col += mix(c1, vec3(1.), .55) * (s1 + s2) * 3.2;
    col += c1 * ring(r, e * 1.75, .085) * fade * 2.7;
    col += vec3(1., .95, .85) * ring(r, e * 1.05, .05) * pow(1. - e, 3.) * 2.2;
    float ssp = pow(max(0., sin(a * 46. + e * 9.)), 12.) * ring(r, .1 + e * 1.15, .05) * fade;
    col += c1 * ssp * 2.6;
  }

  // ---- Kilau HP rendah: Oni makin mengamuk ----
  if(hp < .4 && uActive > .5){
    float rage = (1. - hp / .4);
    col += c2 * ring(r, .38 + .03*sin(t*9.), .02) * rage * .7 * (.6 + .4*sin(t*12.));
  }

  // Vignette & tone map
  float vig = smoothstep(1.25, .35, length(uv * vec2(1., 1.08)));
  col *= mix(.55, 1., vig);
  col = col / (1. + col * .55);
  col = pow(max(col, 0.), vec3(.9));
  // grain halus
  col += (h(gl_FragCoord.xy + floor(t*24.)) - .5) * .018;
  o = vec4(col, 1.);
}`;

// Versi ringan khusus perangkat tier low: presisi lebih rendah, kabut lebih
// sedikit lapis, dan bara/percikan lebih sedikit. Efek dan warnanya sama.
const FRAG_LOW = FRAG
  .replace("precision highp float;", "precision mediump float;")
  .replace("for(int i=0;i<4;i++)", "for(int i=0;i<2;i++)")
  .replace("for(int i=0;i<22;i++)", "for(int i=0;i<10;i++)")
  .replace("for(int i=0;i<34;i++)", "for(int i=0;i<14;i++)");

export default function OniBattleFx({
  className,
  level = 1,
  hp = 1,
  combo = 0,
  hitKey = 0,
  missKey = 0,
  specialKey = 0,
  result = "idle",
}: {
  className?: string;
  level?: number;
  hp?: number;
  combo?: number;
  hitKey?: number;
  missKey?: number;
  specialKey?: number;
  result?: "idle" | "fight" | "win" | "lose";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ hp, combo, result });
  // Level dibaca lewat ref supaya naik level tidak perlu memuat ulang shader.
  const levelRef = useRef(level);
  useLayoutEffect(() => {
    stateRef.current = { hp, combo, result };
    levelRef.current = level;
  }, [hp, combo, result, level]);
  const hitRef = useRef(0);
  const missRef = useRef(0);
  const specialRef = useRef(0);
  const prevHit = useRef(hitKey);
  const prevMiss = useRef(missKey);
  const prevSpecial = useRef(specialKey);
  const prevResult = useRef(result);
  const resultAtRef = useRef<{ kind: string; at: number }>({ kind: "idle", at: -1 });

  useEffect(() => {
    const now = performance.now();
    if (hitKey !== prevHit.current) {
      prevHit.current = hitKey;
      hitRef.current = now;
    }
    if (missKey !== prevMiss.current) {
      prevMiss.current = missKey;
      missRef.current = now;
    }
    if (specialKey !== prevSpecial.current) {
      prevSpecial.current = specialKey;
      specialRef.current = now;
    }
    if (result !== prevResult.current) {
      prevResult.current = result;
      resultAtRef.current = { kind: result, at: now };
    }
  }, [hitKey, missKey, specialKey, result]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const deviceTier = getDeviceTier();
    const isLow = deviceTier === "low";
    const targetFps = isLow ? 30 : deviceTier === "mid" ? 45 : 60;
    // Di perangkat lemah, saat duel hanya diam (tidak bertarung) animasi latar
    // diperlambat karena geraknya memang pelan; efek jawaban tetap 30 fps.
    const idleFps = 12;
    const baseDprCap = isLow ? 1 : deviceTier === "mid" ? 1.25 : 1.5;
    const baseEdge = isLow ? 360 : deviceTier === "mid" ? 640 : 760;
    const fragSrc = isLow ? FRAG_LOW : FRAG;

    type Controller = { setVisible: (visible: boolean) => void; destroy: () => void };

    const init = (): Controller | null => {
      const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
        preserveDrawingBuffer: false,
      });
      if (!gl) return null;

      const compile = (type: number, src: string) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          console.warn("[OniBattleFx] shader gagal:", gl.getShaderInfoLog(sh));
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
      if (!vs || !fs) return null;
      const program = gl.createProgram();
      if (!program) return null;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn("[OniBattleFx] link gagal:", gl.getProgramInfoLog(program));
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        return null;
      }
      gl.useProgram(program);

      const u = {
        res: gl.getUniformLocation(program, "res"),
        c1: gl.getUniformLocation(program, "c1"),
        c2: gl.getUniformLocation(program, "c2"),
        c3: gl.getUniformLocation(program, "c3"),
        t: gl.getUniformLocation(program, "t"),
        hp: gl.getUniformLocation(program, "hp"),
        combo: gl.getUniformLocation(program, "combo"),
        hitT: gl.getUniformLocation(program, "hitT"),
        missT: gl.getUniformLocation(program, "missT"),
        winT: gl.getUniformLocation(program, "winT"),
        loseT: gl.getUniformLocation(program, "loseT"),
        active: gl.getUniformLocation(program, "uActive"),
        seed: gl.getUniformLocation(program, "seed"),
        charge: gl.getUniformLocation(program, "charge"),
        specialT: gl.getUniformLocation(program, "specialT"),
      };

      const readColor = (name: string, fallback: [number, number, number]): [number, number, number] => {
        const raw = getComputedStyle(host).getPropertyValue(name).trim();
        const parts = raw.split(/[\s,]+/).map(Number);
        if (parts.length < 3 || parts.some((v) => !Number.isFinite(v))) return fallback;
        return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
      };

      let colors = {
        c1: [0.85, 0.71, 0.43] as [number, number, number],
        c2: [0.79, 0.2, 0.22] as [number, number, number],
        c3: [0.4, 0.72, 0.5] as [number, number, number],
      };

      const startAt = performance.now();
      let visible = false;
      let raf = 0;
      let last = 0;
      let lastColor = -10000;
      let stopped = false;
      // 0 = kualitas penuh sesuai tier, 1-2 = turun bertahap bila frame terasa berat.
      let degrade = 0;
      let lastSampleAt = 0;
      let sampleSum = 0;
      let sampleCount = 0;

      const edge = () => Math.max(240, Math.round(baseEdge * Math.pow(0.78, degrade)));
      const dprCap = () => baseDprCap * Math.pow(0.9, degrade);
      const fpsTarget = () =>
        degrade >= 2 ? Math.min(targetFps, 24) : degrade === 1 ? Math.min(targetFps, 30) : targetFps;

      const syncSize = () => {
        const cw = canvas.clientWidth;
        const ch = canvas.clientHeight;
        if (!cw || !ch) return false;
        const dpr = Math.min(window.devicePixelRatio || 1, dprCap());
        const scale = Math.min(dpr, edge() / Math.max(cw, ch));
        const w = Math.max(1, Math.round(cw * scale));
        const h = Math.max(1, Math.round(ch * scale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0, 0, w, h);
        }
        return true;
      };

      const activeNow = (now: number) => {
        const st = stateRef.current;
        const res = resultAtRef.current;
        if (st.result === "fight") return true;
        if (st.result === "win") return res.kind === "win" && res.at > 0 && now - res.at < 3200;
        if (st.result === "lose") return res.kind === "lose" && res.at > 0 && now - res.at < 1800;
        return (
          (hitRef.current > 0 && now - hitRef.current < 1000) ||
          (missRef.current > 0 && now - missRef.current < 1100) ||
          (specialRef.current > 0 && now - specialRef.current < 1400)
        );
      };

      const draw = (now: number, animate: boolean) => {
        if (!syncSize()) return;
        if (now - lastColor > 400) {
          lastColor = now;
          colors = {
            c1: readColor("--fp-gold-bright", colors.c1),
            c2: readColor("--fp-accent", colors.c2),
            c3: readColor("--fp-success", colors.c3),
          };
          gl.uniform3f(u.c1, ...colors.c1);
          gl.uniform3f(u.c2, ...colors.c2);
          gl.uniform3f(u.c3, ...colors.c3);
        }
        const st = stateRef.current;
        const level = levelRef.current;
        const t = animate ? (now - startAt) / 1000 : 0;
        const age = (at: number) => (at > 0 ? (now - at) / 1000 : -1);
        const res = resultAtRef.current;
        const winAge = st.result === "win" && res.kind === "win" && res.at > 0 ? Math.max(0, (now - res.at) / 1000) : -1;
        const loseAge = st.result === "lose" && res.kind === "lose" && res.at > 0 ? Math.max(0, (now - res.at) / 1000) : -1;
        const active = st.result === "fight" || st.result === "win" || st.result === "lose" ? 1 : 0;

        gl.uniform2f(u.res, canvas.width, canvas.height);
        gl.uniform1f(u.t, t + level * 1.37);
        gl.uniform1f(u.hp, Math.max(0, Math.min(1, st.hp)));
        gl.uniform1f(u.combo, st.combo);
        gl.uniform1f(u.hitT, age(hitRef.current));
        gl.uniform1f(u.missT, age(missRef.current));
        gl.uniform1f(u.winT, winAge);
        gl.uniform1f(u.loseT, loseAge);
        gl.uniform1f(u.active, active);
        gl.uniform1f(u.seed, level * 0.71);
        gl.uniform1f(u.charge, Math.min(1, Math.max(0, st.combo) / 6));
        gl.uniform1f(u.specialT, age(specialRef.current));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      const loop = (now: number) => {
        raf = 0;
        if (stopped || !visible || document.hidden) return;
        const active = activeNow(now);
        const fps = isLow && !active ? idleFps : fpsTarget();
        if (now - last >= 1000 / fps - 1) {
          if (active) {
            if (lastSampleAt > 0) {
              const gap = now - lastSampleAt;
              if (gap < 400) {
                sampleSum += gap;
                sampleCount += 1;
                if (sampleCount >= 40) {
                  const avg = sampleSum / sampleCount;
                  sampleSum = 0;
                  sampleCount = 0;
                  // Hanya turun bila frame benar-benar lambat, jadi perangkat
                  // yang sanggup tidak pernah berubah kualitasnya.
                  if (avg > (1000 / fpsTarget()) * 1.55 && degrade < 2) degrade += 1;
                }
              }
            }
            lastSampleAt = now;
          } else {
            lastSampleAt = 0;
            sampleSum = 0;
            sampleCount = 0;
          }
          last = now;
          draw(now, true);
        }
        raf = requestAnimationFrame(loop);
      };
      const startLoop = () => {
        if (raf || stopped || !visible || still || document.hidden) return;
        last = 0;
        raf = requestAnimationFrame(loop);
      };
      const stopLoop = () => {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      };

      const onVisibility = () => {
        if (document.hidden) stopLoop();
        else startLoop();
      };
      document.addEventListener("visibilitychange", onVisibility);

      const onContextLost = (event: Event) => {
        event.preventDefault();
        stopped = true;
        stopLoop();
      };
      canvas.addEventListener("webglcontextlost", onContextLost);

      const setVisible = (next: boolean) => {
        visible = next;
        if (visible && !document.hidden) {
          if (still) draw(performance.now(), false);
          else startLoop();
        } else {
          stopLoop();
        }
      };

      return {
        setVisible,
        destroy: () => {
          stopped = true;
          stopLoop();
          document.removeEventListener("visibilitychange", onVisibility);
          canvas.removeEventListener("webglcontextlost", onContextLost);
          gl.deleteProgram(program);
          gl.deleteShader(vs);
          gl.deleteShader(fs);
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        },
      };
    };

    // Shader baru dikompilasi saat panel duel mendekat ke layar, bukan saat
    // halaman profil pertama dibuka.
    let attempted = false;
    let controller: Controller | null = null;
    const current = (): Controller | null => controller;
    const ensure = (): Controller | null => {
      if (attempted) return current();
      attempted = true;
      controller = init();
      return current();
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const near = entries[0]?.isIntersecting ?? true;
              if (near) ensure()?.setVisible(true);
              else current()?.setVisible(false);
            },
            { threshold: 0.01, rootMargin: "160px" }
          )
        : null;

    if (observer) {
      observer.observe(canvas);
    } else {
      ensure()?.setVisible(!document.hidden);
    }

    return () => {
      observer?.disconnect();
      current()?.destroy();
      controller = null;
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className ?? "ps-duel__fx"} />;
}
