"use client";

import { useEffect, useRef } from "react";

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
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.; a*=.5; } return v; }
void main(){
  vec2 uv=gl_FragCoord.xy/res.y, d=uv-hit/res.y;
  float r=length(d), wave=exp(-pow((r-age*.9)*18.,2.))*exp(-age*2.);
  uv+=d/(r+.001)*wave*.08;
  float q=fbm(uv*2.5+vec2(t*.05,-t*.08));
  float ink=smoothstep(.4,.85,fbm(uv*3.+q*2.));
  float spark=0.;
  for(float k=1.;k<4.;k++){
    vec2 g=uv*(9.*k)+vec2(sin(t*.3+k),-t*(.4+k*.2));
    vec2 id=floor(g), f=fract(g)-.5;
    spark+=step(.93,h(id+k))*smoothstep(.12,0.,length(f))*(.5+.5*sin(t*3.+h(id)*6.));
  }
  vec3 col=mix(c2,c1,q)*ink*.45 + c1*spark + c1*wave*1.6;
  o=vec4(col, clamp(ink*.35+spark+wave,0.,1.));
}`;

export default function Aura() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const gl = canvas?.getContext("webgl2");
    if (!canvas || !host || !gl) return; // tanpa WebGL2, latar CSS tetap tampil

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const u = (name: string) => gl.getUniformLocation(program, name);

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
      hit = [event.clientX - box.left, box.bottom - event.clientY];
      hitAt = performance.now();
    };
    host.addEventListener("pointerdown", onDown);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let count = 0;
    const loop = (now: number) => {
      if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      if (count++ % 30 === 0) {
        gl.uniform3f(u("c1"), ...color("--fp-gold-bright"));
        gl.uniform3f(u("c2"), ...color("--fp-accent"));
      }
      gl.uniform2f(u("res"), canvas.width, canvas.height);
      gl.uniform2f(u("hit"), hit[0], hit[1]);
      gl.uniform1f(u("t"), now / 1000);
      gl.uniform1f(u("age"), (now - hitAt) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointerdown", onDown);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="ps-aura" />;
}
