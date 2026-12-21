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
// stars in two depths: many small faint ones far away, a few bigger and brighter near, twinkling slowly
float starLayer(vec2 uv, float t, float cells, float thr, float size, float seed){
  vec2 g = uv * vec2(uRes.x / uRes.y, 1.0) * cells;
  vec2 id = floor(g) + seed, f = fract(g) - 0.5;
  float r = h(id);
  float on = step(thr, r);
  vec2 o = vec2(h(id + 3.1), h(id + 7.7)) - 0.5;
  float d = length(f - o * 0.7);
  float tw = 0.6 + 0.4 * sin(t * (0.4 + 2.0 * h(id + 1.3)) + r * 40.0);
  return on * smoothstep(size, 0.0, d) * tw * (0.3 + 0.7 * h(id + 9.1));
}
float stars(vec2 uv, float t){
  // more stars towards the middle of the sky, so it reads as space opening up inwards
  float mid = exp(-length((uv - vec2(0.5, 0.56)) * vec2(1.0, 1.4)) * 1.9);
  // each depth drifts at its own tiny speed (parallax), the far ones the least
  float s = starLayer(uv + vec2(t * 0.0004, 0.0), t, 170.0, 0.93 - 0.11 * mid, 0.09, 31.0) * 0.38
          + starLayer(uv + vec2(t * 0.0007, 0.0), t, 90.0, 0.90 - 0.13 * mid, 0.10, 0.0) * 0.55
          + starLayer(uv + vec2(t * 0.0011, 0.0), t, 48.0, 0.945 - 0.12 * mid, 0.11, 11.0) * 0.8
          + starLayer(uv + vec2(t * 0.0016, 0.0), t, 22.0, 0.975 - 0.08 * mid, 0.13, 23.0) * 1.0;
  // phones (tall, narrow): keep only the stars in the middle of the sky
  float mob = 1.0 - smoothstep(0.75, 1.05, uRes.x / uRes.y);
  vec2 cp = (uv - vec2(0.5, 0.58)) * vec2(uRes.x / uRes.y, 1.0);
  s *= mix(1.0, smoothstep(0.34, 0.12, length(cp)), mob);
  return s * smoothstep(0.16, 0.5, uv.y);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  // a tall, narrow screen would turn the same arc into a ball: flatten it so it looks like it does on a wide one
  float archK = clamp((uRes.x / uRes.y) / 1.9, 0.2, 1.0);
  float x = uv.x - 0.5;
  float ax = abs(x);
  // the horizon: a wide arc, level on both sides, highest in the middle, under the kicker line
  float arcY = 0.088 + 0.105 * archK * (1.0 - pow(ax * 2.0, 2.0));
  float d = uv.y - arcY;
  // the sun's glint creeps slowly from left to right (about 45 seconds), fading at the ends, then starts over
  float ph = fract(uT / 45.0 + 0.4);
  float fx = 0.1 + 0.8 * ph;
  float fAmp = smoothstep(0.0, 0.07, ph) * smoothstep(1.0, 0.93, ph);
  float fAx = mix(0.5, abs(uv.x - fx), fAmp);
  float fArc = 0.088 + 0.105 * archK * (1.0 - pow(abs(fx - 0.5) * 2.0, 2.0));
  // shimmer: the rim's colour drifts along the arc (gold, orange, copper, a little rose)
  float w = sin(ax * 5.0 - uT * 0.45) * 0.5 + 0.5;
  float w2 = sin(ax * 11.0 + uT * 0.3 + n(vec2(ax * 5.0, uT * 0.18)) * 3.0) * 0.5 + 0.5;
  vec3 gold = vec3(1.0, 0.80, 0.30);
  vec3 orange = vec3(1.0, 0.45, 0.10);
  vec3 copper = vec3(0.80, 0.27, 0.07);
  vec3 rose = vec3(0.92, 0.28, 0.30);
  float tpos = clamp(ax * 1.9 + (w - 0.5) * 0.35, 0.0, 1.0);
  vec3 rim = mix(mix(gold, orange, smoothstep(0.0, 0.45, tpos)), copper, smoothstep(0.4, 1.0, tpos));
  rim = mix(rim, rose, 0.35 * w2 * smoothstep(0.2, 0.9, tpos));
  // same strength on the left and the right, a little brighter in the middle; breathes slowly
  float k = (0.62 + 0.38 * (1.0 - smoothstep(0.0, 0.55, ax))) * (0.9 + 0.1 * sin(uT * 0.5 + ax * 6.0));
  float ad = abs(d);
  float line = exp(-ad * 260.0);
  float halo = exp(-max(d, 0.0) * 12.0) * 0.30 + exp(-max(d, 0.0) * 40.0) * 0.5;
  float below = d < 0.0 ? exp(d * 15.0) * 0.30 : 0.0;
  vec3 col = vec3(0.0);
  // deep space: a very faint blue-violet nebula haze, darker at the top
  float neb = n(uv * vec2(3.0, 2.0) + vec2(uT * 0.01, 0.0)) * n(uv * vec2(6.0, 4.0) - 3.0);
  col += vec3(0.006, 0.008, 0.02) * neb * 1.5 * smoothstep(0.1, 0.7, uv.y) * (0.4 + 1.4 * exp(-length((uv - vec2(0.5, 0.6)) * vec2(1.0, 1.4)) * 2.2));
  // depth: a faint deep-blue glow far back in the middle of the sky, darker towards the edges
  col += vec3(0.022, 0.028, 0.048) * exp(-length((uv - vec2(0.5, 0.6)) * vec2(1.0, 1.5)) * 3.0);
  // and a tighter, fainter core: the far end of the space
  col += vec3(0.018, 0.024, 0.04) * exp(-length((uv - vec2(0.5, 0.6)) * vec2(1.0, 1.7)) * 8.0);
  // the cool haze above the rim
  col += vec3(0.008, 0.013, 0.03) * exp(-max(d, 0.0) * 3.0);
  col += rim * (line * 1.25 + halo * 0.7 + below * 0.5) * k;
  // the thin blue-white atmosphere right above the rim
  float atm = exp(-max(d - 0.004, 0.0) * 75.0) * smoothstep(-0.006, 0.0, d);
  col += vec3(0.30, 0.58, 1.0) * atm * 0.75 * (0.55 + 0.45 * (1.0 - smoothstep(0.0, 0.5, fAx)));
  col += vec3(0.9, 0.95, 1.0) * exp(-ad * 620.0) * (0.35 + 0.6 * (1.0 - smoothstep(0.0, 0.5, fAx))) * k;
  // a soft white sheen just above the rim, along its whole length
  col += vec3(0.8, 0.88, 1.0) * exp(-max(d, 0.0) * 70.0) * smoothstep(-0.004, 0.0, d) * 0.22 * k;
  // a bright white-blue flare where the sun grazes the rim, with a faint cross of light
  vec2 fp = (uv - vec2(fx, fArc + 0.012)) * vec2(uRes.x / uRes.y, 1.0);
  // narrower than before, same height
  float fr = length(fp * vec2(1.7, 1.0));
  float flare = exp(-fr * 16.0) * 0.55 + exp(-fr * 70.0) * 0.9;
  float cross = (exp(-abs(fp.y) * 90.0) * exp(-abs(fp.x) * 4.5) + exp(-abs(fp.x) * 90.0) * exp(-abs(fp.y) * 14.0)) * 0.28;
  col += vec3(0.65, 0.82, 1.0) * (flare + cross) * (0.85 + 0.15 * sin(uT * 0.8)) * fAmp;
  // the planet's body: nearly black, warm at the very edge
  if (d < 0.0) col *= mix(0.35, 1.0, exp(d * 9.0));
  col += vec3(0.95, 0.97, 1.0) * stars(uv, uT);
  // soft vignette
  col *= mix(0.42, 1.0, smoothstep(1.25, 0.3, length((uv - 0.5) * vec2(1.1, 1.0))));
  col += (h(gl_FragCoord.xy + uT) - 0.5) * 0.008;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;

const STILL =
  'radial-gradient(70% 16% at 50% 100%, rgba(255,150,40,0.5) 0%, rgba(200,70,20,0.22) 45%, rgba(0,0,0,0) 100%), radial-gradient(90% 40% at 50% 100%, rgba(30,50,110,0.06) 0%, rgba(0,0,0,0) 100%), #000000';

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
