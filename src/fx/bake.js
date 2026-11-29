// Bake flipbook atlasu z vlastního objemového pole (D-004).
// Atlas 16 × 8 buněk: sloupce 0–7 = plamenný jazyk (64 snímků smyčky), 8–15 = kouřový chuchvalec (64 snímků).
// Plamen:  R = intenzita (1 − e^(−H)), G = vážená teplota (0..1), B = opacita sazí, A = pokrytí.
// Kouř:    R = optická tloušťka / τmax, G = propustnost ke světlu shora, B = okraj, A = 1.
import * as THREE from 'three';
import { GLSL_COMMON, sharedUniforms } from './shared.js';
import { VOLUME_FIELDS } from './volume.js';

const FS = /* glsl */`
precision highp float; precision highp sampler3D;
${GLSL_COMMON}
${VOLUME_FIELDS}
out vec4 o;
uniform vec2 uCell; // rozměr buňky v px
uniform float uBakeSteps;
float smokeField(vec3 p, float ph){
  vec3 c = p - 0.5;
  float r = length(c) * 2.0;
  vec3 q = p * 1.3 + vec3(uSeed);
  // periodická smyčka: rotace šumového prostoru kolem osy y (bezešvé)
  float a = ph * 6.2832;
  vec3 qa = vec3(q.x * cos(a) - q.z * sin(a), q.y, q.x * sin(a) + q.z * cos(a)) * 0.5;
  float b1 = w3(qa * 0.8 + 0.3), b2 = w3(qa * 1.9 + 0.7), n = fbm3(qa * 1.5 + 0.1);
  float dd = 0.8 - r + (b1 - 0.55) * 0.55 + (b2 - 0.5) * 0.28 + (n - 0.5) * 0.22;
  return smoothstep(0.0, 0.25, dd);
}
void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 cell = floor(px / uCell);
  vec2 uv = fract(px / uCell);
  float frame = mod(cell.x, 8.0) + cell.y * 8.0;
  float ph = frame / 64.0;
  float N = uBakeSteps;
  if (cell.x < 8.0) {
    float H = 0.0, Tw = 0.0, W = 0.0, trans = 1.0, cov = 0.0;
    for (int i = 0; i < 96; i++) {
      if (float(i) >= N) break;
      float z = (float(i) + 0.5) / N - 0.5;
      vec3 p = vec3(uv.x - 0.5, uv.y * 1.08 - 0.04, z);
      // čas snímku: smyčka délky uLoopT
      vec3 f = fieldFlameAt(p, ph * uLoopT);
      float w = clamp((f.y - uTamb) / (uTpeak - uTamb), 0.0, 1.0);
      float dt = 1.0 / N;
      H += trans * f.x * pow(w, 1.5) * dt * 4.0;
      Tw += trans * f.x * w * dt; W += trans * f.x * dt;
      trans *= exp(-f.z * 6.0 * dt);
      cov = max(cov, f.x);
    }
    float edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x) * smoothstep(0.0, 0.04, uv.y) * smoothstep(1.0, 0.93, uv.y);
    o = vec4(1.0 - exp(-H * 2.0), W > 1e-4 ? Tw / W : 0.0, 1.0 - trans, cov) * edge;
  } else {
    float tau = 0.0, trans = 1.0, G = 1.0; bool got = false;
    for (int i = 0; i < 96; i++) {
      if (float(i) >= N) break;
      float z = (float(i) + 0.5) / N;
      vec3 p = vec3(uv, z);
      float d = smokeField(p, ph);
      tau += d * 4.0 / N;
      if (!got && tau > 0.6) {
        got = true; float s = 0.0;
        for (int k = 1; k <= 6; k++) s += smokeField(p + vec3(0.06, 0.12, 0.0) * float(k), ph);
        G = exp(-s * 0.35);
      }
    }
    float edge = smoothstep(0.0, 0.05, uv.x) * smoothstep(1.0, 0.95, uv.x) * smoothstep(0.0, 0.05, uv.y) * smoothstep(1.0, 0.95, uv.y);
    o = vec4(clamp(tau / 3.0, 0.0, 1.0) * edge, G, 1.0 - smoothstep(0.0, 1.2, tau), 1.0);
  }
}`;

/**
 * fieldFlameAt: varianta fieldFlame s explicitním časem (pole čte uTime) – obalíme makrem.
 */
const FS_FULL = FS.replace(VOLUME_FIELDS, VOLUME_FIELDS + `
vec3 fieldFlameAt(vec3 p, float t){ return fieldFlame(p); }
`);

// Bake se kreslí PO DLAŽDICÍCH (jedna buňka 16 × 8 = jedno kreslení), ne jedním trojúhelníkem přes celý atlas.
// Celý atlas stojí na GPU ~40 snímků T0 najednou; na Intel HD 520 to jediné volání přesáhlo 2 s hlídače Windows (TDR):
// grafika se resetovala (bliknutí celé obrazovky), Chrome ztratil kontext a po obnovení atlas chyběl → žádné plameny
// ani kouř (hlášení 2026-11-28/29, D-057). Mezi kresleními může systém GPU přerušit; průběžný bake navíc rozkládá práci
// do snímků podle toho, kdy GPU skutečně dokončí předchozí dávku (fence).
function makeBakeScene(renderer, res, seed, steps) {
  const W = res * 16, H = res * 8;
  const src = FS_FULL.replace('uniform float uTime, uSeed, uSteps;', 'uniform float uSeed, uSteps; float uTime = 0.0;')
    .replace('vec3 fieldFlameAt(vec3 p, float t){ return fieldFlame(p); }', 'vec3 fieldFlameAt(vec3 p, float t){ uTime = t; return fieldFlame(p); }');
  const u = {
    ...sharedUniforms(),
    uCell: { value: new THREE.Vector2(res, res) }, uBakeSteps: { value: steps },
    uScale: { value: new THREE.Vector3(0.5, 1.4, 0.5) }, uSeed: { value: seed }, uSteps: { value: steps },
    uTpeak: { value: 1400 }, uTamb: { value: 500 }, uIntensity: { value: 1 },
    uShape: { value: new THREE.Vector4(0.36, 1.3, 0.0, 0.95) }, uAxis0: { value: 0 }, uShear: { value: 0 }, uRz: { value: 0.33 },
    uTurb: { value: new THREE.Vector4(0.75, 0.4, 1.6, 2.0) }, uPuff: { value: new THREE.Vector2(1.0 / 2.0, 0.35) },
    uSoot: { value: 0.35 }, uBlue: { value: 0 }, uSigma: { value: 0.2 }, uLift: { value: 0 }, uAge: { value: 0 }, uLoopT: { value: 2.0 },
    uRes: { value: new THREE.Vector2(W, H) },
    uFlame2: { value: new THREE.Vector4(1.5, 0, 0.12, 0.75) }, uFlowL: { value: 1.3 }, uDetail: { value: 2 }, uShapeK: { value: 1 }, uPixAng: { value: 0.0005 }, uTongues: { value: 3 },
  };
  const m = new THREE.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: src, uniforms: u, glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false;
  const sc = new THREE.Scene(); sc.add(mesh);
  return { W, H, m, g, sc, cam: new THREE.OrthographicCamera() };
}

/**
 * Průběžný bake atlasu. `pump()` volat jednou za snímek: pošle další dávku buněk, až GPU dokončí předchozí
 * (dávka roste, když GPU stíhá v rámci snímku, a klesá, když ne). `finish()` dokreslí zbytek hned (testy, export) –
 * pořád po buňkách. Hotový atlas: `done`, `rt.texture`. Postup: `progress` 0..1.
 */
export class AtlasBake {
  constructor(renderer, { res = 128, seed = 3, steps = 48, maxBatch = 16, log = null, verbose = false } = {}) {
    this.renderer = renderer; this.res = res; this.steps = steps; this.maxBatch = maxBatch; this.log = log; this.verbose = verbose;
    const s = (this.s = makeBakeScene(renderer, res, seed, steps));
    this.rt = new THREE.WebGLRenderTarget(s.W, s.H, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    this.rt.texture.colorSpace = THREE.NoColorSpace;
    renderer.initRenderTarget?.(this.rt); // úložiště i s úrovněmi mipmap; generují se až po poslední buňce
    this.rt.texture.generateMipmaps = false;
    this.tiles = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) this.tiles.push([x, y]);
    this.i = 0; this.batch = 1; this.fence = null; this.polls = 0; this.done = false; this.disposed = false;
    this.t0 = performance.now(); this.batches = 0; this.maxWaitMs = 0; this.tSubmit = 0; this.ready = true;
    this.rt.texture.userData = { res, frames: 64, layout: '16x8: 0-7 flame, 8-15 smoke', bakeMs: null, tiles: this.tiles.length };
  }
  get progress() { return this.i / this.tiles.length; }
  /** Předem přeložit shader bez blokování (KHR_parallel_shader_compile); do té doby pump() nic nekreslí. */
  precompile() {
    if (!this.renderer.compileAsync) return Promise.resolve();
    this.ready = false;
    return this.renderer.compileAsync(this.s.sc, this.s.cam).catch(() => {}).finally(() => { this.ready = true; });
  }
  _draw(n) {
    const r = this.renderer, prev = r.getRenderTarget(), rt = this.rt, res = this.res;
    const prevAuto = r.autoClear; r.autoClear = false; // buňky se kreslí do jednoho cíle postupně – nemazat
    for (let k = 0; k < n && this.i < this.tiles.length; k++, this.i++) {
      const [x, y] = this.tiles[this.i];
      rt.viewport.set(x * res, y * res, res, res); rt.scissor.set(x * res, y * res, res, res); rt.scissorTest = true;
      rt.texture.generateMipmaps = this.i === this.tiles.length - 1;
      r.setRenderTarget(rt); r.render(this.s.sc, this.s.cam);
    }
    rt.viewport.set(0, 0, rt.width, rt.height); rt.scissor.set(0, 0, rt.width, rt.height); rt.scissorTest = false;
    r.setRenderTarget(prev); r.autoClear = prevAuto;
  }
  _fenceDone() {
    if (!this.fence) return true;
    const gl = this.renderer.getContext();
    if (gl.isContextLost()) return true;
    const st = gl.getSyncParameter(this.fence, gl.SYNC_STATUS);
    if (st !== gl.SIGNALED) return false;
    gl.deleteSync(this.fence); this.fence = null; return true;
  }
  pump() {
    if (this.done || this.disposed || !this.ready) return this.done;
    this.polls++;
    if (!this._fenceDone()) return false;
    if (this.batches) {
      const w = performance.now() - this.tSubmit; this.maxWaitMs = Math.max(this.maxWaitMs, w);
      if (this.verbose) this.log?.(`atlas: dávka ${this.batches} (${this._lastN} buněk) hotová na GPU do ${w.toFixed(0)} ms, ${this.i}/${this.tiles.length}`);
      // dávka hotová do ~1 snímku → přidat; GPU ji zpracovávalo přes ~3 snímky → ubrat (cíl: bake nebrzdí obraz)
      if (w < 24 && this.polls <= 1) this.batch = Math.min(this.maxBatch, this.batch * 2); else if (w > 60) this.batch = Math.max(1, this.batch >> 1);
    }
    if (this.i >= this.tiles.length) return this._finalize();
    this._lastN = Math.min(this.batch, this.tiles.length - this.i); this._draw(this.batch); this.batches++;
    const gl = this.renderer.getContext();
    this.fence = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null; gl.flush();
    this.tSubmit = performance.now(); this.polls = 0;
    return false;
  }
  finish() {
    if (this.done || this.disposed) return this.done;
    this._fenceDone();
    while (this.i < this.tiles.length) { this._draw(8); this.batches++; this.renderer.getContext().flush(); }
    return this._finalize();
  }
  _finalize() {
    if (this.fence) { const gl = this.renderer.getContext(); if (!gl.isContextLost()) gl.deleteSync(this.fence); this.fence = null; }
    this.done = true;
    this.rt.texture.userData.bakeMs = Math.round(performance.now() - this.t0);
    this.rt.texture.userData.batches = this.batches; this.rt.texture.userData.maxWaitMs = Math.round(this.maxWaitMs);
    this.s.m.dispose(); this.s.g.dispose();
    this.log?.(`atlas ${this.res}px hotov: ${this.tiles.length} buněk v ${this.batches} dávkách, ${this.rt.texture.userData.bakeMs} ms, nejdelší čekání na GPU ${this.rt.texture.userData.maxWaitMs} ms`);
    return true;
  }
  dispose() { this.disposed = true; if (!this.done) { this.s.m.dispose(); this.s.g.dispose(); } this.rt.dispose(); }
}

/** Celý atlas najednou (knihovna, testy, export) – i tak po buňkách, ne jedním obřím kreslením. */
export function bakeAtlas(renderer, { res = 128, seed = 3, steps = 48 } = {}) {
  const b = new AtlasBake(renderer, { res, seed, steps });
  b.finish();
  return b.rt;
}

/** Původní způsob (jedno kreslení přes celý atlas) – jen pro diagnostiku a srovnání v testech. */
export function bakeAtlasSingleDraw(renderer, { res = 128, seed = 3, steps = 48 } = {}) {
  const s = makeBakeScene(renderer, res, seed, steps);
  const rt = new THREE.WebGLRenderTarget(s.W, s.H, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const prev = renderer.getRenderTarget();
  renderer.setRenderTarget(rt); renderer.render(s.sc, s.cam); renderer.setRenderTarget(prev);
  s.m.dispose(); s.g.dispose();
  rt.texture.colorSpace = THREE.NoColorSpace;
  return rt;
}

/** Čtení atlasu do canvasu (pro export PNG / galerii). */
export function atlasToCanvas(renderer, rt) {
  const { width: W, height: H } = rt;
  const buf = new Uint8Array(W * H * 4);
  renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) img.data.set(buf.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  g.putImageData(img, 0, 0);
  return c;
}

/** Náhledová podoba atlasu (obarvená teplotou), aby byl čitelný pro člověka. */
export function atlasPreviewCanvas(raw) {
  const W = raw.width, H = raw.height, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); const src = raw.getContext('2d').getImageData(0, 0, W, H), dst = g.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    const x = i % W, R = src.data[i * 4] / 255, G = src.data[i * 4 + 1] / 255, B = src.data[i * 4 + 2] / 255;
    let r, gg, b;
    if (x < W / 2) { const t = G; r = R * 255; gg = R * (60 + 170 * t); b = R * (10 + 120 * t * t); }
    else { const k = 30 + 200 * G; r = k * R + 18 * (1 - R); gg = k * R + 18 * (1 - R); b = k * R + 22 * (1 - R); }
    dst.data.set([r, gg, b, 255], i * 4);
  }
  g.putImageData(dst, 0, 0);
  return c;
}
