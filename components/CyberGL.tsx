"use client";

import { useEffect, useRef } from "react";

/** Luas kanvas dibanding bingkai. */
const SPAN = 1.7;

const VS = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.0-1.0, 0.0, 1.0); }`;

const FS = `#version 300 es
precision highp float;
uniform float t, lv, size;
uniform vec3 col;
out vec4 o;
const float PI = 3.14159265, TAU = 6.2831853;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.0),f.x), f.y); }
float glow(float d, float w){ d=abs(d); return exp(-d*d/(w*w)) + 0.28*exp(-d/(w*5.0)); }
float tri(vec2 p, vec2 a, vec2 b, vec2 c){
  vec2 e0=b-a, e1=c-b, e2=a-c, v0=p-a, v1=p-b, v2=p-c;
  vec2 q0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.0,1.0);
  vec2 q1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.0,1.0);
  vec2 q2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.0,1.0);
  float s=sign(e0.x*e2.y-e0.y*e2.x);
  vec2 d=min(min(vec2(dot(q0,q0), s*(v0.x*e0.y-v0.y*e0.x)), vec2(dot(q1,q1), s*(v1.x*e1.y-v1.y*e1.x))), vec2(dot(q2,q2), s*(v2.x*e2.y-v2.y*e2.x)));
  return -sqrt(d.x)*sign(d.y);
}
float oct(vec2 p, float r){ p=abs(p); return max(max(p.x,p.y), (p.x+p.y)*0.7071) - r; }

void main(){
  vec2 p = (gl_FragCoord.xy/size*2.0-1.0)*${SPAN.toFixed(2)};
  // glitch: epic
  if (lv > 3.5 && lv < 4.5) {
    float k = step(0.86, h(vec2(floor(t*9.0), 2.0)));
    p.x += k*(h(vec2(floor(p.y*14.0), floor(t*20.0)))-0.5)*0.16;
  }
  float r = length(p), a = atan(p.y, p.x);
  vec3 c = vec3(0.0);
  float body = 0.0; // pelat gelap

  if (lv < 3.5) { // common, uncommon, rare
    float run = pow(0.5+0.5*cos(a - t*1.6), 12.0);
    if (lv < 2.5) c += col*glow(oct(p,1.14), 0.012)*(0.6+1.2*run);
    if (lv > 1.5 && lv < 2.5) {
      float corner = step(0.72, abs(sin(2.0*(a + t*0.25))));
      c += col*glow(oct(p,1.24), 0.022)*corner;
      c += col*glow(r-1.34, 0.008)*step(0.55, fract(a*18.0/TAU - t*0.4))*0.6;
    }
    if (lv > 2.5) {
      float d = oct(p,1.2);
      float side = smoothstep(-0.15, 0.15, dot(p, vec2(-0.7,0.7)));
      float low = smoothstep(0.55, 0.75, dot(p/r, vec2(0.7,-0.7)));
      float plate = max(abs(d)-0.07, 0.0);
      body = step(plate, 0.001)*max(side, low);
      c += col*(glow(abs(d)-0.07, 0.012)*max(side,low)*(0.8+run) + glow(d,0.006)*0.5);
      c += col*body*step(0.6, fract((p.x+p.y)*9.0 - t*1.5))*0.45;
      c += col*glow(r-1.45, 0.007)*step(0.8, fract(a*3.0/TAU + t*0.15))*1.2;
    }
  } else if (lv < 4.5) { // epic
    float d = oct(p,1.18);
    c += col*glow(d, 0.02)*(0.7+0.5*step(0.5, fract(a*8.0/TAU - t*0.8)));
    c += vec3(0.1,0.9,1.0)*glow(oct(p+vec2(0.025,0.0),1.3), 0.008)*step(0.3, fract(a*4.0/TAU+t*0.3));
    float cx = floor(p.x*15.0), fy = fract(p.y*1.3 + t*(0.5+h(vec2(cx,1.0))) + h(vec2(cx,7.0)));
    float cell = step(0.45, h(vec2(cx, floor(p.y*16.0+t*6.0))));
    c += col*pow(1.0-fy,4.0)*cell*step(0.25,fract(p.x*15.0))*smoothstep(1.2,1.35,r)*0.9;
  } else if (lv < 5.5) { // mythic: kitsune mekanik
    vec2 m = vec2(abs(p.x), p.y);
    float ear = tri(m, vec2(0.42,0.95), vec2(1.18,1.55), vec2(1.02,0.45));
    float cheek = tri(m, vec2(1.04,0.2), vec2(1.55,-0.25), vec2(0.86,-0.72));
    float jaw = tri(m, vec2(0.78,-0.82), vec2(0.0,-1.5), vec2(0.0,-1.08));
    float d = min(ear, min(cheek, jaw));
    body = step(d, 0.0);
    float fire = noise(vec2(a*5.0, r*4.0 - t*3.0))*noise(vec2(a*11.0+4.0, r*7.0 - t*5.0));
    c += col*fire*2.6*smoothstep(1.65,1.05,r)*smoothstep(-0.6,0.6,p.y)*(1.0-body);
    c += col*(glow(d,0.016)*1.3 + glow(r-1.06,0.014));
    c += col*body*step(0.9, fract(m.y*7.0 - t))*0.8;
    float eye = tri(m, vec2(0.45,1.08), vec2(0.86,1.2), vec2(0.8,1.04));
    c += vec3(1.0,0.95,0.9)*glow(max(eye,0.0),0.018)*(0.7+0.3*sin(t*4.0));
  } else { // legendary
    float open = smoothstep(0.35,0.55,fract(t/5.0)) - smoothstep(0.8,0.95,fract(t/5.0));
    float sa = mod(a + t*0.2, TAU/8.0) - TAU/16.0;
    vec2 s = vec2(r*cos(sa) - open*0.14, r*sin(sa));
    vec2 b = abs(s - vec2(1.17,0.0)) - vec2(0.065, 0.25 - (s.x-1.17)*0.7);
    float d = max(b.x, b.y);
    body = step(d, 0.0);
    c += col*(glow(d,0.012) + body*step(abs(s.x-1.17),0.012)*1.5);
    float boom = exp(-fract(t/5.0 - 0.5)*7.0);
    c += col*glow(r - (1.05 + fract(t/5.0 - 0.5)*1.8), 0.035)*boom*2.0;
    c += col*pow(0.5+0.5*sin(a*16.0 + t*0.7), 8.0)*smoothstep(1.7,1.1,r)*smoothstep(1.0,1.2,r)*(0.25+boom);
    // naga: kepala berputar, ekor mengecil
    float tail = mod(t*1.4 - a, TAU)/TAU;
    float path = 1.43 + 0.1*sin(a*5.0 - t*4.0);
    float w = 0.075*(1.0 - tail) + 0.004;
    float dd = abs(r - path) - w;
    float life = smoothstep(1.0, 0.75, tail);
    float scale = 0.55 + 0.45*sin(tail*130.0 + (r-path)*60.0);
    c += mix(col, vec3(1.0,0.35,0.1), tail)*(step(dd,0.0)*scale + glow(max(dd,0.0),0.022))*life*1.3;
    float ha = t*1.4;
    float hr = 1.43 + 0.1*sin(ha*5.0 - t*4.0);
    vec2 n = vec2(cos(ha), sin(ha)), tg = vec2(-n.y, n.x);
    vec2 q = vec2(dot(p,tg), dot(p,n) - hr);
    float head = min(tri(q, vec2(0.25,0.0), vec2(-0.05,0.13), vec2(-0.05,-0.13)), tri(q, vec2(0.0,0.08), vec2(-0.3,0.25), vec2(-0.1,0.02)));
    c += mix(col, vec3(1.0), 0.4)*glow(max(head,0.0),0.02)*1.4;
    c += vec3(1.0)*glow(length(q-vec2(0.07,0.04)),0.022);
  }

  // percikan naik, makin banyak tiap rarity
  vec2 g = vec2(p.x*9.0, p.y*9.0 - t*2.5), id = floor(g);
  float sp = step(1.0 - lv*0.018, h(id))*smoothstep(0.22,0.0,length(fract(g)-0.5));
  c += mix(col, vec3(1.0), 0.4)*sp*smoothstep(1.05,1.2,r);

  c *= smoothstep(0.98, 1.02, r);
  c = 1.0 - exp(-c*1.3);
  float fade = 1.0 - smoothstep(${(SPAN - 0.2).toFixed(2)}, ${SPAN.toFixed(2)}, r);
  float al = max(max(c.r, max(c.g, c.b)), body*0.92);
  o = vec4(c, al)*fade;
}`;

let gl: WebGL2RenderingContext | null = null;
let U: Record<string, WebGLUniformLocation | null> = {};

function init() {
  if (gl && !gl.isContextLost()) return gl;
  const x = document.createElement("canvas").getContext("webgl2", { premultipliedAlpha: true });
  if (!x) return null;
  const p = x.createProgram()!;
  for (const [type, src] of [[x.VERTEX_SHADER, VS], [x.FRAGMENT_SHADER, FS]] as const) {
    const s = x.createShader(type)!;
    x.shaderSource(s, src);
    x.compileShader(s);
    x.attachShader(p, s);
  }
  x.linkProgram(p);
  if (!x.getProgramParameter(p, x.LINK_STATUS)) {
    console.warn("[CyberGL]", x.getProgramInfoLog(p));
    return null;
  }
  x.useProgram(p);
  U = Object.fromEntries(["t", "lv", "size", "col"].map((n) => [n, x.getUniformLocation(p, n)]));
  return (gl = x);
}

export default function CyberGL({ level, rgb, still }: { level: number; rgb: string; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const [r, g, b] = rgb.split(",").map((n) => Number(n) / 255);
    let raf = 0;
    let visible = true;
    const frozen = still || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (ms: number) => {
      const x = init();
      const size = Math.min(640, Math.round(cv.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
      if (!x || size < 1) return;
      const out = x.canvas;
      if (out.width !== size) out.width = out.height = size;
      if (cv.width !== size) cv.width = cv.height = size;
      x.viewport(0, 0, size, size);
      x.uniform1f(U.t, ms / 1000);
      x.uniform1f(U.lv, level);
      x.uniform1f(U.size, size);
      x.uniform3f(U.col, r, g, b);
      x.drawArrays(x.TRIANGLES, 0, 3);
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(out, 0, 0);
    };
    const loop = (ms: number) => {
      if (visible) draw(ms);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver((e) => {
      visible = e[e.length - 1].isIntersecting;
      if (visible) draw(performance.now());
    });
    io.observe(cv);
    draw(performance.now());
    if (!frozen) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [level, rgb, still]);

  const off = `${-(SPAN - 1) * 50}%`;
  return <canvas ref={ref} aria-hidden style={{ position: "absolute", left: off, top: off, width: `${SPAN * 100}%`, height: `${SPAN * 100}%`, maxWidth: "none", pointerEvents: "none" }} />;
}
