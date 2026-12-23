/* The Bassein Consultancy — live backgrounds, drawn on the GPU. No dependencies.
   <canvas data-gl="arcade|silk|planet"> inside a positioned box. Each is one fragment shader on one triangle.
   The CSS gradient underneath stays visible when WebGL is missing; reduced motion gets a single still frame;
   nothing is drawn while the canvas is off screen, and the resolution drops by itself on slow machines. */
(() => {
  'use strict';
  const canvases = [...document.querySelectorAll('canvas[data-gl]')];
  if (!canvases.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const HEAD = `precision highp float;
uniform vec2 R; uniform float T; uniform vec2 M; uniform float S; uniform vec2 V; uniform float D;
const vec3 L = vec3(.80, .84, 1.); const vec3 I = vec3(.125, .19, .80); const vec3 N0 = vec3(.018, .022, .06);
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`;

  const SCENES = {
    /* A walk through an endless arcade of gateways: the arches of the logo, lit from the far end, on a wet floor.
       Every arch is solved exactly (front face, then the inside of the vault), so there is no ray marching. */
    arcade: `
const float r = 1.; const float H = 1.15; const float W = .36; const float GAP = 1.7; const float DEP = .46;
float hole(vec2 p) { p.y = abs(p.y); return p.y < H ? abs(p.x) - r : length(vec2(p.x, p.y - H)) - r; }
void main() {
  vec2 uv = (gl_FragCoord.xy - V * R) / min(R.y, R.x * 1.25);
  float roll = M.x * .025; uv = mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * uv;
  vec3 ro = vec3(M.x * .34, 1.02 + M.y * .16, 0.);
  vec3 rd = vec3(uv.x - M.x * .05, uv.y - M.y * .03, 1.02);
  float go = T * .26 + S * 5.;
  float fl = 0.;
  if (rd.y < 0.) {                                   // the floor mirrors the arcade; ripples bend the mirror image
    float tf = ro.y / -rd.y, fz = tf * rd.z + go, fx = ro.x + rd.x * tf;
    float rip = sin(fz * 6. + sin(fx * 3. + T * .5) * 1.2 + T * .8) * .6 + sin(fx * 7. - fz * 3.4 - T * .8) * .4;
    fl = 1. - exp(-tf * .55);
    float amt = .012 * exp(-tf * .11);
    rd.x += rip * amt; rd.y += rip * amt * .5;
  }
  float far = length(uv * vec2(1.25, 1.) - vec2(0., .02));
  vec3 glow = L * 1.5 * exp(-far * 15.) + vec3(.42, .5, 1.) * .8 * exp(-far * 5.5) + I * .85 * exp(-far * 1.9);
  vec3 col = glow; float low = 0.; float off = mod(go, GAP);
  for (int k = 0; k < 20; k++) {
    float z0 = float(k) * GAP - off, z1 = z0 + DEP;
    if (z1 <= .02) continue;
    float a = max(z0, .02) / rd.z, b = z1 / rd.z;
    vec2 p0 = ro.xy + rd.xy * a, p1 = ro.xy + rd.xy * b;
    float d0 = hole(p0), fog = exp(-z0 * .085);
    float wave = pow(.5 + .5 * sin((z0 + go) * .55 + T * 1.1), 10.);   // light travelling towards the visitor
    if (d0 > W) { col = N0 + glow * .3; low = step(p0.y, 0.); break; }
    if (d0 > 0. && z0 > .02) {
      vec3 c = N0 * 1.3 + I * (.1 + .95 * exp(-d0 * 8.)) + L * (.5 + wave * 1.1) * exp(-d0 * 70.) + I * .7 * exp(-(W - d0) * 60.);
      c *= .75 + .25 * smoothstep(0., 2., abs(p0.y));
      col = mix(glow + I * .12, c, fog); low = step(p0.y, 0.); break;
    }
    float d1 = hole(p1);
    if (d1 > 0.) {
      float s = clamp(-d0 / max(d1 - d0, 1e-4), 0., 1.);
      vec3 c = mix(I * .26, I * 1.25 + L * .1, s) + L * (.28 + wave * .8) * pow(s, 9.) + vec3(.3, .38, 1.) * wave * .5;
      float course = smoothstep(.0, .05, abs(fract(atan(p1.x, abs(p1.y) - H) * 4.) - .5)); c *= .84 + .16 * course;
      col = mix(glow + I * .12, c, fog); low = step(mix(p0.y, p1.y, s), 0.); break;
    }
    if (k == 19) low = step(p1.y, 0.);
  }
  col *= mix(1., mix(.2, .62, fl), low);
  vec2 g = uv * 26. + vec2(T * .12, -T * .2), id = floor(g); float h = hash(id);   // dust in the light
  float mote = smoothstep(.09, .0, length(fract(g) - .5 - .3 * vec2(sin(T * .4 + h * 40.), cos(T * .3 + h * 70.)))) * step(.93, h);
  col += L * mote * (.25 + .6 * exp(-far * 2.6)) * (.5 + .5 * sin(T + h * 90.));
  col = 1. - exp(-col * 1.35);
  col += (hash(gl_FragCoord.xy + fract(T)) - .5) * .022;
  gl_FragColor = vec4(col, 1.);
}`,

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

  const pointer = { x: 0, y: 0 };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', (e) => {
    pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = 1 - e.clientY / innerHeight * 2;
  }, { passive: true });

  canvases.forEach((cv) => {
    const name = cv.dataset.gl, src = SCENES[name];
    if (!src) return;
    const gl = cv.getContext('webgl', { alpha: name === 'planet', antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return;
    const shader = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    const fs = shader(gl.FRAGMENT_SHADER, HEAD + src);
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'));
    gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(`gl.js ${name}: ${gl.getShaderInfoLog(fs)}`); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['R', 'T', 'M', 'S', 'V', 'D'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    let seed = 0; for (const ch of location.pathname + (cv.dataset.seed || '')) seed = (seed * 31 + ch.charCodeAt(0)) % 997;

    const BASE = name === 'silk' ? 0.6 : 1;            // silk is soft, so it can be drawn small
    let quality = 1, on = false, raf = 0, clock = 4 + (seed % 60), last = 0, slow = 0, n = 0, still = reduced;
    const m = { x: 0, y: 0 };
    const size = () => {
      const k = Math.min(devicePixelRatio || 1, 1.5) * BASE * quality, w = Math.max(2, Math.round(cv.clientWidth * k)), h = Math.max(2, Math.round(cv.clientHeight * k));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    };
    const draw = () => {
      size();
      const box = cv.getBoundingClientRect(), wide = box.width > 900;
      gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, clock); gl.uniform2f(U.M, m.x, m.y);
      gl.uniform1f(U.S, clamp(-box.top / Math.max(1, box.height), 0, 1)); gl.uniform1f(U.D, seed / 997);
      gl.uniform2f(U.V, wide ? 0.3 : 0.5, wide ? 0.56 : 0.45);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!cv.classList.contains('is-live')) cv.classList.add('is-live');
    };
    const loop = (t) => {
      raf = 0; if (!on) return;
      const dt = last ? t - last : 16; last = t;
      clock += Math.min(dt, 60) / 1000;
      m.x += (pointer.x - m.x) * 0.045; m.y += (pointer.y - m.y) * 0.045;
      draw();
      // average the frame time over 24 frames; step the resolution down while it is slow, then settle for a still
      if (dt < 400) { slow += dt; n++; }
      if (n === 24) {
        const avg = slow / n; slow = n = 0;
        if (avg > 26 && quality > 0.4) quality = Math.max(0.4, quality * 0.72);
        else if (avg > 70) { still = true; return; }
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (still) { draw(); return; } if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); on = false; still = true; cv.classList.remove('is-live'); });
    addEventListener('resize', () => { if (still && on) requestAnimationFrame(draw); });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) start(); }, { rootMargin: '80px' }).observe(cv);
  });
})();
