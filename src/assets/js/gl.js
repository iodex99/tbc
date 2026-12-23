/* The Bassein Consultancy — live backgrounds, drawn on the GPU. No dependencies.
   <canvas data-gl="threads|silk|planet"> inside a positioned box. silk and planet are one fragment shader on one triangle;
   threads is a sheaf of thin ribbons shaped in the vertex shader, which soften their own edges: the browser's
   antialiasing looks the same and takes five times as long on integrated graphics.
   The CSS gradient underneath stays visible when WebGL is missing; reduced motion gets a single still frame;
   nothing is drawn while the canvas is off screen, and the resolution drops by itself on slow machines. */
(() => {
  'use strict';
  const canvases = [...document.querySelectorAll('canvas[data-gl]')];
  if (!canvases.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const HEAD = `precision highp float;
uniform vec2 R; uniform float T; uniform vec2 M; uniform float D;
const vec3 L = vec3(.80, .84, 1.); const vec3 I = vec3(.125, .19, .80); const vec3 N0 = vec3(.018, .022, .06);
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`;

  const SCENES = {
    /* Folded light, like silk. D changes the folds, so each page has its own. */
    silk: `
void main() {
  vec2 uv = (gl_FragCoord.xy - .5 * R) / R.y; float t = T * .11;
  vec2 p = uv * 1.05 + vec2(D * 7.3, D * 3.1) + M * .07;
  for (int i = 1; i < 6; i++) { float f = float(i);
    p.x += .62 / f * sin(f * 1.55 * p.y + t * 1.1 + D * 9.); p.y += .5 / f * cos(f * 1.4 * p.x + t * 1.4 + 1.7); }
  float v = .5 + .5 * sin(p.x * 1.5 + p.y * 1.1), fold = abs(sin(p.x * 1.9 - p.y * 1.4));
  float ridge = pow(1. - fold, 5.), line = pow(1. - fold, 42.);
  vec3 col = mix(vec3(.02, .028, .11), vec3(.12, .175, .72), v * v);
  col += vec3(.24, .31, .95) * ridge * .48 * (.35 + v) + L * line * .2 * v;
  col *= 1. - .45 * smoothstep(-.2, 1.2, uv.x);
  col += (hash(gl_FragCoord.xy + fract(T)) - .5) * .022;
  gl_FragColor = vec4(col, 1.);
}`,

    /* A planet at night with lights that never all go out. The pattern is noise, not a map. */
    planet: `
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.);
  #define H3(o) hash((i + o).xy + (i + o).z * 17.13)
  return mix(mix(mix(H3(e.xxx), H3(e.yxx), f.x), mix(H3(e.xyx), H3(e.yyx), f.x), f.y), mix(mix(H3(e.xxy), H3(e.yxy), f.x), mix(H3(e.xyy), H3(e.yyy), f.x), f.y), f.z); }
void main() {
  float m = max(R.y, R.x * .55); vec2 uv = (gl_FragCoord.xy - vec2(.5, 0.) * R) / m;
  float rad = 1.3; vec2 c = vec2(M.x * -.02, -.98 + M.y * .01); float d = length(uv - c); vec3 col = vec3(0.); float a = 0.;
  if (d < rad) {
    vec2 q = (uv - c) / rad; float z = sqrt(max(0., 1. - dot(q, q))); vec3 n = vec3(q, z);
    float tl = -.95; vec3 w = vec3(n.x, n.y * cos(tl) - n.z * sin(tl), n.y * sin(tl) + n.z * cos(tl));
    float lat = asin(clamp(w.y, -1., 1.)), lon = atan(w.x, w.z) + T * .035 + M.x * .05;
    float rows = 150., row = floor(lat / 3.14159 * rows), la = (row + .5) / rows * 3.14159, cells = max(1., floor(cos(la) * rows * 2.));
    float x = lon / 6.28318 * cells, cell = floor(x); vec2 o = vec2(fract(x) - .5, fract(lat / 3.14159 * rows) - .5);
    float cid = mod(cell, cells), al = cid / cells * 6.28318; vec3 s = vec3(cos(al) * cos(la), sin(la), sin(al) * cos(la));
    float land = smoothstep(.46, .62, n3(s * 3.1 + 4.) * .65 + n3(s * 8. + 9.) * .35);
    float h = hash(vec2(cid, row)), tw = .45 + .55 * sin(T * (.5 + h * 1.6) + h * 60.);
    float dotp = smoothstep(.34, .16, length(o)) * smoothstep(.04, .3, z);
    float side = .35 + .65 * smoothstep(-.9, .9, n.x + .25);
    col = vec3(.012, .016, .05) + I * .16 * (1. - z);
    col += (I * .55 + L * .9 * step(.72, h) * tw) * dotp * (.16 + land) * side;
    col += (I * 1.3 + L * .35) * pow(1. - z, 3.2) * side; a = 1.;
  }
  float e = abs(d - rad), out1 = step(rad, d), sun = .3 + .7 * smoothstep(-1., 1., uv.x * 1.3 + .3);
  vec3 air = (I * 1.15 * exp(-e * 7.) + vec3(.4, .48, 1.) * .8 * exp(-e * 26.) + L * 1.3 * exp(-e * 150.)) * sun;
  col += air * mix(.35, 1., out1); col = 1. - exp(-col * 1.4);
  if (out1 > .5) a = max(col.r, max(col.g, col.b));
  col += (hash(gl_FragCoord.xy + fract(T)) - .5) * .02 * a;
  gl_FragColor = vec4(min(col, vec3(a)), a);
}`
  };

  /* Loose threads of light that untangle into one straight beam. Each vertex carries its place along the thread (u),
     the thread's place in the sheaf (s), a random number (h) and its side of the ribbon (e). G draws the threads on when the page opens. */
  const THREADS_VS = `precision highp float;
attribute vec4 p; uniform vec2 R; uniform float T; uniform vec2 M; uniform float S; uniform float G; uniform float W; uniform float D; varying vec4 C; varying float E;
float calm;
vec3 place(float u, float s, float h) {
  float t = T * .16;
  calm = smoothstep(.12, .8, u + S * .5);                 // 0 tangled, 1 in order; scrolling helps it along
  float th = u * 5.2 + t * 1.7 + sin(u * 3.1 - t * 1.3) * 1.25;
  float wide = mix(.6, .085, pow(calm, .8)) * mix(.8, 1., W);
  float z = s * sin(th);
  float y = s * wide * cos(th);
  float loose = (1. - calm) * (1. - calm);
  y += loose * (.17 * sin(u * 8. + h * 44. + t * (2. + 3. * h)) + .1 * sin(u * 19. + h * 97. - t * 3.));
  float mid = mix(mix(.62, -.17, smoothstep(0., .62, u)), mix(.5, -.13, smoothstep(0., .6, u)) + .09 * sin(u * 4.6 + t * 1.6) * (1. - calm), W);
  vec2 q = vec2(mix(-1.18, 1.18, u) + z * .07 * (1. - calm) + loose * .06 * sin(h * 60. + t * 2.), mid + y);
  q /= 1. + z * .16;
  vec2 d = (q - M) * vec2(R.x / R.y, 1.); float near = exp(-dot(d, d) * 7.);   // the pointer parts them
  q.y += near * .13 * (s * .7 + .5 * d.y / (abs(d.y) + .16)) * (1. - calm * .5);
  return vec3(q, z);
}
void main() {
  float u = p.x, s = p.y, h = p.z;
  vec2 on = place(u + .004, s, h).xy; vec3 at = place(u, s, h); vec2 q = at.xy; float z = at.z;
  vec2 along = normalize((on - q) * R + vec2(1e-5, 0.));
  float drawn = smoothstep(0., .12, G * 1.25 - u - h * .12);
  float run = fract(u * .8 - T * (.05 + .07 * h) + h * 7.), spark = pow(run, 26.) * step(.45, fract(h * 13.7));
  float front = .5 + .5 * z;
  vec3 c = mix(vec3(.16, .23, .95), vec3(.55, .62, 1.), front); c = mix(c, vec3(.93, .95, 1.), calm * .55 + front * front * .25);
  float a = (.12 + .38 * front * front) * (1. - calm * .62) + spark * (.8 - calm * .3);
  a *= smoothstep(0., .1, u) * drawn * mix(.6, 1., W) * mix(.25, 1., smoothstep(.98, .7, q.y)) * D;
  C = vec4(c * a, a * .5); E = p.w; gl_Position = vec4(q + vec2(-along.y, along.x) * p.w * 2.6 / R, 0., 1.);
}`;
  const THREADS_FS = 'precision mediump float; varying vec4 C; varying float E; void main() { gl_FragColor = C * (1. - abs(E)); }';

  const pointer = { x: 0, y: 0 };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', (e) => {
    pointer.seen = true; pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = 1 - e.clientY / innerHeight * 2;
  }, { passive: true });

  canvases.forEach((cv) => {
    const name = cv.dataset.gl, src = SCENES[name], lines = name === 'threads';
    if (!src && !lines) return;
    const gl = cv.getContext('webgl', { alpha: name !== 'silk', antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return;
    const shader = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    const fs = shader(gl.FRAGMENT_SHADER, lines ? THREADS_FS : HEAD + src);
    const vs = shader(gl.VERTEX_SHADER, lines ? THREADS_VS : 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'); gl.attachShader(prog, vs);
    gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(`gl.js ${name}: ${gl.getShaderInfoLog(vs)}${gl.getShaderInfoLog(fs)}${gl.getProgramInfoLog(prog)}`); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    let data = new Float32Array([-1, -1, 3, -1, -1, 3]), count = 3, each = 3;
    if (lines) {
      const many = cv.clientWidth > 900 ? 170 : 90, steps = cv.clientWidth > 900 ? 120 : 80;
      // one long strip; the first and last corner of each thread are doubled to hop to the next
      each = steps * 2 + 4; count = many * each; data = new Float32Array(count * 4); let o = 0, rnd = 7;
      for (let i = 0; i < many; i++) {
        rnd = (rnd * 16807) % 2147483647; const h = rnd / 2147483647, s = ((i * 61) % many) / (many - 1) * 2 - 1;   // shuffled, so fewer threads still fill the sheaf
        for (let k = -1; k < each - 1; k++) { const v = clamp(k, 0, each - 3); data[o++] = (v >> 1) / steps; data[o++] = s; data[o++] = h; data[o++] = v & 1 ? 1 : -1; }
      }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
    }
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), lines ? 4 : 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['R', 'T', 'M', 'S', 'D', 'G', 'W'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    let seed = 0; for (const ch of location.pathname + (cv.dataset.seed || '')) seed = (seed * 31 + ch.charCodeAt(0)) % 997;

    const BASE = name === 'silk' ? 0.6 : 1;            // silk is soft, so it can be drawn small
    let quality = 1, on = false, raf = 0, clock = 4 + (seed % 60), last = 0, slow = 0, n = 0, grown = 0, share = 1, still = reduced;
    const m = { x: 0, y: lines ? 4 : 0 };   // the threads start with the pointer far away
    const size = () => {
      const k = Math.min(devicePixelRatio || 1, 1.5) * BASE * quality, w = Math.max(2, Math.round(cv.clientWidth * k)), h = Math.max(2, Math.round(cv.clientHeight * k));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    };
    const draw = () => {
      size();
      const box = cv.getBoundingClientRect(), wide = box.width > 900;
      gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, clock); gl.uniform2f(U.M, m.x, m.y);
      gl.uniform1f(U.S, clamp(-box.top / Math.max(1, box.height), 0, 1)); gl.uniform1f(U.D, lines ? 1 / Math.sqrt(share) : seed / 997);
      if (lines) { gl.uniform1f(U.G, still ? 1 : clamp(grown / 2.6, 0, 1)); gl.uniform1f(U.W, wide ? 1 : 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      gl.drawArrays(lines ? gl.TRIANGLE_STRIP : gl.TRIANGLES, 0, lines ? Math.round(count / each * share) * each : count);
      if (!cv.classList.contains('is-live')) cv.classList.add('is-live');
    };
    const loop = (t) => {
      raf = 0; if (!on) return;
      const dt = last ? t - last : 16; last = t;
      clock += Math.min(dt, 60) / 1000; grown += Math.min(dt, 60) / 1000;
      m.x += (pointer.x - m.x) * 0.045; if (!lines || pointer.seen) m.y += (pointer.y - m.y) * 0.045;
      draw();
      // average the frame time over 24 frames (12 for the hero, which loads first); step the resolution down while it is slow, then settle for a still
      if (dt < 400) { slow += dt; n++; }
      if (n === (lines ? 12 : 24)) {
        const avg = slow / n; slow = n = 0;
        if (lines && avg > 22 && share > 0.5) { share -= 0.2; quality = Math.max(0.6, quality * 0.84); }   // fewer threads and fewer pixels together
        else if (avg > 26 && quality > (lines ? 0.6 : 0.4)) quality = Math.max(lines ? 0.6 : 0.4, quality * 0.72);
        else if (avg > 70) { still = true; draw(); return; }
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (still) { draw(); return; } if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); on = false; still = true; cv.classList.remove('is-live'); });
    addEventListener('resize', () => { if (still && on) requestAnimationFrame(draw); });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) start(); }, { rootMargin: '80px' }).observe(cv);
  });
})();
