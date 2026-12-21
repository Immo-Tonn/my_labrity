'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Hero backdrop: black space with only a hint of stars and a planet's curved
 * horizon at the bottom whose copper-orange rim slowly shimmers (orange, rose,
 * teal at the far ends). WebGL at half resolution, paused when off screen.
 * Touch screens and reduced motion get a still CSS version of the same glow.
 */
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `
precision mediump float;
uniform vec2 uRes; uniform float uT; uniform vec2 uM;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y);
}
// a hint of stars: few, small, faint, twinkling slowly
float stars(vec2 uv, float t){
  vec2 g = uv * vec2(uRes.x / uRes.y, 1.0) * 46.0;
  vec2 id = floor(g), f = fract(g) - 0.5;
  float r = h(id);
  float on = step(0.972, r);
  vec2 o = vec2(h(id + 3.1), h(id + 7.7)) - 0.5;
  float d = length(f - o * 0.6);
  float tw = 0.55 + 0.45 * sin(t * (0.4 + 2.0 * h(id + 1.3)) + r * 40.0);
  float s = on * smoothstep(0.09, 0.0, d) * tw * (0.25 + 0.75 * h(id + 9.1));
  return s * smoothstep(0.30, 0.75, uv.y);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  float x = uv.x - 0.5;
  // the horizon: a wide, shallow arc, highest a little left of centre
  float arcY = 0.215 + 0.075 * (1.0 - pow(abs((x + 0.08) * 1.9), 2.0)) - 0.02 * abs(x);
  float d = uv.y - arcY;
  // shimmer: the rim's colour drifts between copper, orange, rose and teal along the arc
  float w = sin(uv.x * 3.0 - uT * 0.35) * 0.5 + 0.5;
  float w2 = sin(uv.x * 7.0 + uT * 0.22 + n(vec2(uv.x * 4.0, uT * 0.15)) * 3.0) * 0.5 + 0.5;
  vec3 orange = vec3(1.0, 0.43, 0.10);
  vec3 copper = vec3(0.85, 0.30, 0.08);
  vec3 rose = vec3(0.95, 0.30, 0.34);
  vec3 teal = vec3(0.16, 0.55, 0.78);
  vec3 rim = mix(copper, orange, w);
  rim = mix(rim, rose, 0.45 * w2 * smoothstep(0.1, 0.5, abs(x) + 0.15 * w));
  rim = mix(rim, teal, smoothstep(0.30, 0.62, abs(x)) * (0.5 + 0.5 * sin(uT * 0.3)));
  // brighter in the middle, softer at the ends; breathes slowly
  float k = (0.55 + 0.45 * (1.0 - smoothstep(0.0, 0.62, abs(x + 0.06)))) * (0.88 + 0.12 * sin(uT * 0.5 + uv.x * 4.0));
  float ad = abs(d);
  float line = exp(-ad * 130.0);
  float halo = exp(-max(d, 0.0) * 11.0) * 0.30 + exp(-max(d, 0.0) * 40.0) * 0.5;
  float below = d < 0.0 ? exp(d * 16.0) * 0.28 : 0.0;
  vec3 col = vec3(0.008, 0.010, 0.020);
  // a cool haze high above the rim
  col += vec3(0.02, 0.035, 0.075) * exp(-max(d, 0.0) * 3.2) * 0.9;
  col += rim * (line * 1.25 + halo * 0.7 + below * 0.5) * k;
  // the planet's body: nearly black, warm at the very edge
  if (d < 0.0) col *= mix(0.35, 1.0, exp(d * 9.0));
  col += vec3(1.0, 0.95, 0.9) * stars(uv, uT);
  // soft vignette
  col *= mix(0.55, 1.0, smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(1.1, 1.0))));
  col += (h(gl_FragCoord.xy + uT) - 0.5) * 0.008;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;

const STILL =
  'radial-gradient(70% 22% at 44% 100%, rgba(255,110,25,0.5) 0%, rgba(200,70,20,0.22) 45%, rgba(0,0,0,0) 100%), radial-gradient(90% 40% at 50% 100%, rgba(30,50,110,0.18) 0%, rgba(0,0,0,0) 100%), #020306';

export default function HorizonBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    setLive(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!live || !canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false });
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        console.warn('HorizonBackdrop shader:', gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uT = gl.getUniformLocation(prog, 'uT');
    const uM = gl.getUniformLocation(prog, 'uM');

    const SCALE = 0.6;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(2, Math.round(r.width * SCALE));
      canvas.height = Math.max(2, Math.round(r.height * SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let visible = true;
    let raf = 0;
    const t0 = performance.now();
    const frame = () => {
      raf = 0;
      if (!visible) return;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uT, (performance.now() - t0) / 1000);
      gl.uniform2f(uM, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [live]);

  return (
    <div
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, background: STILL }}
    >
      {live && (
        <canvas
          ref={ref}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
          }}
        />
      )}
    </div>
  );
}
