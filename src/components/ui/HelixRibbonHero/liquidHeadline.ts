/* Liquid-glass headline: the letters are rendered as clear, curved "water
   tubes" in WebGL. The scene behind them (the DataRain canvas) is refracted
   through each letter, with edge dispersion, specular streaks and a fresnel rim.
   One quad per text line; the line mask is a 2D-canvas texture. */

export interface LiquidLine {
  chars: string[];
  font: string; // e.g. '700 230px "Inter Tight"'
  size: number; // font size, css px
  spacing: number; // letter spacing, css px
  spaceW: number; // width of a space glyph, css px
  x: number; // css px, left edge of the line box in the stage
  y: number; // css px, top edge of the line box in the stage
  width: number; // css px
  baseline: number; // css px from the top of the line box
  lineIdx?: number;
  /** Tap radius in css px; defaults to a share of the font size (too coarse for small text). */
  radius?: number;
  /** 0 to 1: lifts the glass toward a light silver so small text stays legible. */
  lift?: number;
}

export interface LiquidFrame {
  dx: number[];
  /** Optional vertical offset per line, css px. */
  dy?: number[];
  /** Optional opacity per line, multiplied with alpha. */
  a?: number[];
  alpha: number;
  bgOpacity: number;
  bg: HTMLCanvasElement | null;
}

const PAD = 32;

const VERT = `
attribute vec2 aPos;
uniform vec2 uStage;
uniform vec4 uRect; // x, y, w, h in css px
varying vec2 vUv;
void main() {
  vUv = aPos;
  vec2 p = uRect.xy + aPos * uRect.zw;
  vec2 c = vec2(p.x / uStage.x * 2.0 - 1.0, 1.0 - p.y / uStage.y * 2.0);
  gl_Position = vec4(c, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
uniform sampler2D uMask;
uniform sampler2D uBg;
uniform vec2 uStage;
uniform vec4 uRect;
uniform float uR;       // tap radius, css px
uniform float uAlpha;
uniform float uBgOp;
uniform float uHasBg;
uniform float uLight;
uniform float uLift;
varying vec2 vUv;

float m(vec2 uv) { return texture2D(uMask, uv).a; }

vec3 bg(vec2 stagePx) {
  vec2 uv = vec2(stagePx.x / uStage.x, 1.0 - stagePx.y / uStage.y);
  if (uHasBg < 0.5 || uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.0);
  vec4 c = texture2D(uBg, uv);
  return c.rgb * uBgOp;
}

void main() {
  float cov = m(vUv);
  if (cov < 0.004) discard;

  vec2 size = uRect.zw;
  vec2 g = vec2(0.0);
  float cnt = 1.0;
  float acc = cov;
  for (int i = 0; i < 12; i++) {
    float a = 6.2831853 * float(i) / 12.0;
    vec2 d = vec2(cos(a), sin(a));
    vec2 o1 = d * uR * 0.45;
    vec2 o2 = d * uR;
    float s1 = m(vUv + o1 / size);
    float s2 = m(vUv + o2 / size);
    g += o1 * s1 + o2 * s2;
    acc += s1 + s2;
    cnt += 2.0;
  }
  float depth = acc / cnt;                 // 1 deep inside, ~0.5 at the rim
  vec2 gn = g / (uR * 12.0 * 1.2);          // points to the inside near rim
  float edge = clamp(length(gn) * 2.2, 0.0, 1.0);
  vec3 n = normalize(vec3(-gn * 2.6, 0.55 + 0.6 * depth));

  // refraction: the scene behind is bent by the surface slope
  vec2 stagePx = uRect.xy + vUv * size;
  vec2 off = n.xy * uR * 2.4;
  float disp = 0.04 + 0.14 * edge;
  vec3 refr = vec3(
    bg(stagePx + off * (1.0 + disp)).r,
    bg(stagePx + off).g,
    bg(stagePx + off * (1.0 - disp)).b
  );

  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 L1 = normalize(vec3(-0.55, -0.70, 0.55));   // key light, top-left
  vec3 L2 = normalize(vec3(0.60, 0.55, 0.45));     // soft fill, bottom-right
  vec3 H1 = normalize(L1 + V);
  vec3 H2 = normalize(L2 + V);
  float s1 = pow(max(dot(n, H1), 0.0), 70.0);
  float s2 = pow(max(dot(n, H2), 0.0), 55.0);
  float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.2);

  // clear glass: slightly darker body, bright thin edge streaks, cool fill
  refr = refr / (1.0 + refr * 1.6);
  vec3 col = refr * 0.85 + vec3(0.17, 0.185, 0.215);
  col *= 1.0 - 0.08 * edge;
  col += vec3(0.95, 0.97, 1.0) * s1 * 1.7;
  col += vec3(0.55, 0.72, 1.0) * s2 * 1.2;
  col += vec3(0.60, 0.72, 0.95) * fres * 0.75;
  // faint caustic lift where the surface bends the most
  col += vec3(0.5, 0.62, 0.85) * edge * (1.0 - edge) * 0.28;

  if (uLight > 0.5) {
    // black liquid mercury: a deep black body, chrome streaks and a faint
    // iridescent film that only live where the surface bends
    vec2 e2 = n.xy * 2.4;
    vec3 lc = vec3(0.022, 0.024, 0.032);
    float sheen = 0.5 + 0.5 * sin(e2.x * 5.5 + e2.y * 3.2 + depth * 2.0);
    float streak = smoothstep(0.62, 1.0, sheen) * smoothstep(0.05, 0.5, edge);
    vec3 film = 0.5 + 0.5 * cos(6.2831853 * (vec3(0.0, 0.33, 0.67) + e2.x * 0.55 - e2.y * 0.35));
    lc += vec3(0.30, 0.33, 0.40) * (0.35 + 0.65 * (1.0 - depth)) * edge * 0.5;
    lc += film * vec3(0.55, 0.65, 0.85) * streak * 0.55;
    lc += vec3(0.80, 0.84, 0.92) * streak * 0.22;
    lc += vec3(0.55, 0.62, 0.78) * fres * 0.55;
    lc += vec3(1.0) * s1 * 1.5;
    lc += vec3(0.45, 0.6, 0.95) * s2 * 0.5;
    col = lc;
  }
  // small text: lift the dark glass body toward silver, keep the streaks
  col = mix(col, vec3(0.84, 0.89, 0.98) * (0.72 + 0.28 * depth) + (col - refr * 0.85) * 0.6, uLift);
  gl_FragColor = vec4(col, cov * uAlpha);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) throw new Error('shader');
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(s) || 'compile');
  return s;
}

export interface LiquidHeadline {
  setLines(lines: LiquidLine[], stageW: number, stageH: number): void;
  render(frame: LiquidFrame): void;
  destroy(): void;
}

export function createLiquidHeadline(
  canvas: HTMLCanvasElement,
  light = false,
): LiquidHeadline | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
    });
  } catch {
    gl = null;
  }
  if (!gl) return null;

  let program: WebGLProgram;
  try {
    program = gl.createProgram() as WebGLProgram;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error('link');
  } catch {
    return null;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.useProgram(program);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl!.getUniformLocation(program, n);
  const uStage = U('uStage');
  const uRect = U('uRect');
  const uR = U('uR');
  const uAlpha = U('uAlpha');
  const uBgOp = U('uBgOp');
  const uHasBg = U('uHasBg');
  const uLift = U('uLift');
  gl.uniform1f(U('uLight'), light ? 1 : 0);
  gl.uniform1i(U('uMask'), 0);
  gl.uniform1i(U('uBg'), 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const bgTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, bgTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  type Prepared = {
    line: LiquidLine;
    tex: WebGLTexture;
    boxW: number;
    boxH: number;
  };
  let prepared: Prepared[] = [];
  let stageW = 1;
  let stageH = 1;
  let dpr = 1;

  const freeLines = () => {
    for (const p of prepared) gl!.deleteTexture(p.tex);
    prepared = [];
  };

  const setLines = (lines: LiquidLine[], w: number, h: number) => {
    const g = gl!;
    freeLines();
    stageW = Math.max(1, w);
    stageH = Math.max(1, h);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(stageW * dpr);
    const ch = Math.round(stageH * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    g.viewport(0, 0, canvas.width, canvas.height);

    for (const line of lines) {
      const boxW = Math.ceil(line.width + PAD * 2);
      const boxH = Math.ceil(line.size + PAD * 2);
      const c = document.createElement('canvas');
      c.width = Math.round(boxW * dpr);
      c.height = Math.round(boxH * dpr);
      const cx = c.getContext('2d');
      if (!cx) continue;
      cx.scale(dpr, dpr);
      cx.font = line.font;
      cx.fillStyle = '#fff';
      cx.textBaseline = 'alphabetic';
      let x = PAD;
      for (const ch2 of line.chars) {
        if (ch2 === ' ') {
          x += line.spaceW + line.spacing;
          continue;
        }
        cx.fillText(ch2, x, PAD + line.baseline);
        x += cx.measureText(ch2).width + line.spacing;
      }
      const tex = g.createTexture() as WebGLTexture;
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D, tex);
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      prepared.push({ line, tex, boxW, boxH });
    }
  };

  const render = (f: LiquidFrame) => {
    const g = gl!;
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    if (f.alpha <= 0.001 || prepared.length === 0) return;

    let hasBg = 0;
    if (f.bg && f.bg.width > 1 && f.bg.height > 1) {
      try {
        g.activeTexture(g.TEXTURE1);
        g.bindTexture(g.TEXTURE_2D, bgTex);
        g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, f.bg);
        hasBg = 1;
      } catch {
        hasBg = 0;
      }
    }
    g.uniform2f(uStage, stageW, stageH);
    g.uniform1f(uBgOp, f.bgOpacity);
    g.uniform1f(uHasBg, hasBg);
    g.activeTexture(g.TEXTURE0);
    prepared.forEach((p, i) => {
      g.bindTexture(g.TEXTURE_2D, p.tex);
      g.uniform1f(uAlpha, f.alpha * (f.a?.[i] ?? 1));
      g.uniform1f(uLift, p.line.lift ?? 0);
      g.uniform1f(uR, p.line.radius ?? Math.max(4, p.line.size * 0.055));
      g.uniform4f(
        uRect,
        p.line.x - PAD + (f.dx[i] ?? 0),
        p.line.y - PAD + (f.dy?.[i] ?? 0),
        p.boxW,
        p.boxH,
      );
      g.drawArrays(g.TRIANGLES, 0, 6);
    });
  };

  const destroy = () => {
    freeLines();
    if (gl) {
      gl.deleteTexture(bgTex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    }
  };

  return { setLines, render, destroy };
}
