// post.js - HDR pipeline: scene -> (MSAA) half float -> bloom mip chain -> one composite pass.
// The caller owns the canvas size (renderer.setSize / setPixelRatio). Post.setSize only sizes the
// internal targets, so passing a smaller pixelRatio than the renderer's gives dynamic resolution.
import * as THREE from 'three';

const MAX_SHOCKS = 8;
const SAMPLES = [0, 2, 4, 4], MSAA_PIXELS = 1.6e6;   // high quality drops to 2 samples above this size: integrated GPUs run out of memory bandwidth first
const MIPS = [4, 5, 6, 7];

const VS = /* glsl */`
out vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// 13-tap (or 4-tap on low) downsample. FIRST adds the soft knee threshold and a Karis average,
// which stops single very hot pixels from flickering.
const DOWN_FS = /* glsl */`
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D tSrc; uniform vec2 uTexel; uniform vec2 uKnee; // threshold, knee
vec3 S(vec2 d){ return min(max(texture(tSrc, vUv + d*uTexel).rgb, vec3(0.0)), vec3(48.0)); }
float W(vec3 c){ return 1.0/(1.0 + max(c.r, max(c.g, c.b))); }
vec3 knee(vec3 c){
  float b = max(c.r, max(c.g, c.b));
  float s = clamp(b - uKnee.x + uKnee.y, 0.0, 2.0*uKnee.y);
  s = s*s/(4.0*uKnee.y + 1e-4);
  return c*max(s, b - uKnee.x)/max(b, 1e-4);
}
void main(){
  vec3 r;
#ifdef CHEAP
  vec3 a = S(vec2(-1.0,-1.0)), b = S(vec2(1.0,-1.0)), c = S(vec2(-1.0,1.0)), d = S(vec2(1.0,1.0));
  #ifdef FIRST
    float wa=W(a), wb=W(b), wc=W(c), wd=W(d);
    r = knee((a*wa+b*wb+c*wc+d*wd)/(wa+wb+wc+wd));
  #else
    r = (a+b+c+d)*0.25;
  #endif
#else
  vec3 a=S(vec2(-2.,2.)), b=S(vec2(0.,2.)), c=S(vec2(2.,2.));
  vec3 d=S(vec2(-2.,0.)), e=S(vec2(0.,0.)), f=S(vec2(2.,0.));
  vec3 g=S(vec2(-2.,-2.)), h=S(vec2(0.,-2.)), i=S(vec2(2.,-2.));
  vec3 j=S(vec2(-1.,1.)), k=S(vec2(1.,1.)), l=S(vec2(-1.,-1.)), m=S(vec2(1.,-1.));
  #ifdef FIRST
    vec3 q0=(j+k+l+m)*0.25, q1=(a+b+d+e)*0.25, q2=(b+c+e+f)*0.25, q3=(d+e+g+h)*0.25, q4=(e+f+h+i)*0.25;
    float w0=W(q0)*0.5, w1=W(q1)*0.125, w2=W(q2)*0.125, w3=W(q3)*0.125, w4=W(q4)*0.125;
    r = knee((q0*w0+q1*w1+q2*w2+q3*w3+q4*w4)/(w0+w1+w2+w3+w4));
  #else
    r = e*0.125 + (a+c+g+i)*0.03125 + (b+d+f+h)*0.0625 + (j+k+l+m)*0.125;
  #endif
#endif
  o = vec4(r, 1.0);
}`;

// 9-tap tent, blended over the next larger mip with a constant weight: mix() keeps total energy.
const UP_FS = /* glsl */`
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uMix;
void main(){
  vec2 t = uTexel;
  vec3 r = texture(tSrc, vUv).rgb*4.0;
  r += (texture(tSrc, vUv+vec2(t.x,0.)).rgb + texture(tSrc, vUv-vec2(t.x,0.)).rgb
      + texture(tSrc, vUv+vec2(0.,t.y)).rgb + texture(tSrc, vUv-vec2(0.,t.y)).rgb)*2.0;
  r += texture(tSrc, vUv+t).rgb + texture(tSrc, vUv-t).rgb
     + texture(tSrc, vUv+vec2(t.x,-t.y)).rgb + texture(tSrc, vUv+vec2(-t.x,t.y)).rgb;
  o = vec4(r/16.0, uMix);
}`;

const COMPOSITE_FS = /* glsl */`
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D tScene, tBloom, tWide;
uniform vec2 uRes; uniform float uAspect, uTime;
uniform float uExposure, uBloom, uSat, uContrast, uVignette, uHaze;
uniform vec3 uTint, uLift; uniform vec4 uFlash; uniform vec4 uCurve; // a, a*d, b, c
uniform float uAberr, uSlow, uDanger, uFade, uWarp;
uniform int uShockN; uniform vec4 uShock[${MAX_SHOCKS}]; // x, y (uv), radius, strength
uniform float uShockW[${MAX_SHOCKS}];

float maxc(vec3 c){ return max(c.r, max(c.g, c.b)); }
float luma(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x+q.y)*q.z); }
vec3 HDR(vec2 uv){ return min(max(texture(tScene, uv).rgb, vec3(0.0)), vec3(64.0)); }
vec3 SQ(vec3 c){ return c/(1.0 + maxc(c)); }

// Generic filmic curve (toe + shoulder) with constants solved on the CPU.
float curve(float x){ return pow(x, uCurve.x)/(pow(x, uCurve.y)*uCurve.z + uCurve.w); }

// Tone map the peak and re-apply the channel ratios, so a saturated teal at 6.0 stays teal and only
// its very hot centre drifts to white. A share of plain per-channel mapping gives film-like hue bends.
vec3 tonemap(vec3 c){
  c = max(c, vec3(1e-6));
  float pk = maxc(c);
  float tp = min(curve(pk), 1.0);
  vec3 ratio = c/pk;
  float hot = smoothstep(1.2, 14.0, pk);
  ratio = pow(ratio, vec3(1.0/(1.0 + 1.9*hot)));        // hot colours open up slowly
  ratio = mix(ratio, vec3(1.0), 0.55*hot*hot);
  vec3 a = ratio*tp;
  vec3 b = min(vec3(curve(c.r), curve(c.g), curve(c.b)), vec3(1.0));
  return mix(a, b, 0.32);
}
vec3 toSRGB(vec3 c){ return mix(c*12.92, 1.055*pow(max(c, vec3(1e-6)), vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }

void main(){
  vec2 uv = vUv;
  vec2 asp = vec2(uAspect, 1.0);
  float localCA = 0.0, ringGlow = 0.0;
  for(int i = 0; i < uShockN; i++){
    vec2 d = (vUv - uShock[i].xy)*asp;
    float r = length(d) + 1e-5;
    float x = (r - uShock[i].z)/uShockW[i];
    float g = exp(-x*x);
    float prof = g*(x*1.3 - 0.35);                         // compress ahead, stretch behind
    vec2 dir = d/r/asp;
    uv += dir*prof*uShock[i].w*0.042;   // bullets must stay close to where they really are
    localCA += g*uShock[i].w;
    ringGlow += g*g*g*uShock[i].w;
  }
  vec2 c = uv - 0.5;
  float r2 = dot(c*asp, c*asp);
  float ca = uAberr*0.0055 + uWarp*0.006 + uSlow*0.0012;
  vec2 caV = c*(ca*(0.35 + 1.9*r2));
  if(localCA > 0.001) caV += normalize(c + 1e-4)*localCA*0.0024;
  float warp = uWarp*0.16;

  vec3 col;
  if(warp > 0.0005){
    // radial blur with a spectral spread: early taps lean blue, late taps lean red
    vec3 acc = vec3(0.0), ws = vec3(0.0);
    float j = hash(gl_FragCoord.xy + fract(uTime)*61.0);
    float amt = warp*smoothstep(0.0, 0.42, r2 + 0.05);
    for(int i = 0; i < WARP_TAPS; i++){
      float k = (float(i) + j)/float(WARP_TAPS);
      vec3 w = vec3(0.4 + k, 0.55 + 1.8*k*(1.0-k), 1.4 - k);
      acc += HDR(uv - c*amt*k + caV*(k - 0.5)*2.0)*w; ws += w;
    }
    col = acc/ws;
  } else if(ca + localCA > 0.0004){
    col = vec3(HDR(uv + caV).r, HDR(uv).g, HDR(uv - caV).b);
  } else {
    col = HDR(uv);
#ifdef SHARPEN
    vec2 px = 1.0/uRes;
    vec3 m = SQ(col), n = SQ(HDR(uv + vec2(0., px.y))), s = SQ(HDR(uv - vec2(0., px.y)));
    vec3 e = SQ(HDR(uv + vec2(px.x, 0.))), w = SQ(HDR(uv - vec2(px.x, 0.)));
    vec3 lo = min(m, min(min(n, s), min(e, w))), hi = max(m, max(max(n, s), max(e, w)));
    vec3 sh = clamp(m + (m*4.0 - n - s - e - w)*0.16, lo*0.96, min(hi*1.03, vec3(0.985)));
    col = sh/(1.0 - maxc(sh));
#endif
  }

  vec3 bloom = texture(tBloom, uv).rgb;
  col += bloom*uBloom;
  if(uHaze > 0.0){ vec3 wd = texture(tWide, uv).rgb; col += wd*uHaze*0.9; }
  col *= 1.0 + ringGlow*0.22;
  col += bloom*ringGlow*0.3;

  // grade in scene-linear light
  col *= uExposure*uTint;
  float vr = dot((vUv - 0.5)*vec2(mix(1.0, uAspect, 0.45), 1.0), (vUv - 0.5)*vec2(mix(1.0, uAspect, 0.45), 1.0));
  float vig = 1.0 - (uVignette + uSlow*0.25)*smoothstep(0.08, 0.62, vr)*1.15;
  col *= max(vig, 0.0);
  col = 0.18*pow(max(col, vec3(1e-6))/0.18, vec3(uContrast));
  float sat = uSat*(1.0 - 0.35*uSlow);
  col = max(mix(vec3(luma(col)), col, sat), vec3(0.0));
  col = tonemap(col);
  col += uLift*(1.0 - col);

  // danger: a breathing blood-red rim, multiplied in first so it also reads on bright sectors
  if(uDanger > 0.0){
    float puls = 0.82 + 0.18*sin(uTime*5.2);
    float edge = smoothstep(0.10, 0.52, vr)*uDanger*puls;
    col = mix(col, col*vec3(1.0, 0.18, 0.16) + vec3(0.20, 0.004, 0.010)*edge, edge*0.88);
  }
  col = mix(col, uFlash.rgb, clamp(uFlash.a, 0.0, 1.0));
  col *= 1.0 - clamp(uFade, 0.0, 1.0);

  col = toSRGB(clamp(col, 0.0, 1.0));
  // film grain fades out towards the highlights; triangular noise hides 8 bit banding
  vec2 gp = gl_FragCoord.xy + vec2(fract(uTime*7.13)*173.0, fract(uTime*3.71)*271.0);
  float n1 = hash(gp), n2 = hash(gp + 71.7);
  float gl = luma(col);
  float tri = n1 + n2 - 1.0;
  col += tri*(1.0/255.0 + GRAIN*(1.0 - gl)*smoothstep(0.0, 0.12, gl)*(1.0 - uFade));
  o = vec4(col, 1.0);
}`;

const COLOR = [0x8CE0], DEPTH = [0x8D00];              // gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT
const D_TINT = [1, 1, 1], D_LIFT = [0, 0, 0], D_LOOK = {};
const num = (v, d) => (typeof v === 'number' && v === v ? v : d);

export class Post {
  constructor(renderer, { quality = 2 } = {}) {
    this.renderer = renderer;
    this.quality = quality;
    this.params = { flash: [1, 1, 1, 0], aberration: 0, slowmo: 0, danger: 0, fade: 0, warp: 0 };
    this._w = 0; this._h = 0; this._W = 16; this._H = 16;
    this.bloomThreshold = 1.0; this.bloomKnee = 0.55; this.bloomRadius = 0.62;

    this._geo = new THREE.BufferGeometry();
    this._geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this._geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    this._tri = new THREE.Mesh(this._geo);
    this._tri.frustumCulled = false;
    this._scene = new THREE.Scene();
    this._scene.matrixWorldAutoUpdate = false;
    this._scene.add(this._tri);
    this._cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const mk = (fs, uniforms, extra) => new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: fs, uniforms,
      depthTest: false, depthWrite: false, toneMapped: false, ...extra });
    const down = () => ({ tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uKnee: { value: new THREE.Vector2(1, .5) } });
    this._mFirst = mk(DOWN_FS, down(), { defines: { FIRST: 1 } });
    this._mDown = mk(DOWN_FS, down(), { defines: {} });
    this._mUp = mk(UP_FS, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uMix: { value: .6 } }, {
      transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });

    this._shocks = [];
    const sv = [], sw = [];
    for (let i = 0; i < MAX_SHOCKS; i++) {
      this._shocks.push({ x: 0, y: 0, p: 0, d: 1, age: 2 });
      sv.push(new THREE.Vector4()); sw.push(1);
    }
    this._next = 0;
    this._mComp = mk(COMPOSITE_FS, {
      tScene: { value: null }, tBloom: { value: null }, tWide: { value: null },
      uRes: { value: new THREE.Vector2(1, 1) }, uAspect: { value: 1 }, uTime: { value: 0 },
      uExposure: { value: 1 }, uBloom: { value: 1 }, uSat: { value: 1 }, uContrast: { value: 1 },
      uVignette: { value: .3 }, uHaze: { value: 0 },
      uTint: { value: new THREE.Vector3(1, 1, 1) }, uLift: { value: new THREE.Vector3() },
      uFlash: { value: new THREE.Vector4(1, 1, 1, 0) }, uCurve: { value: solveCurve(1.22, .97, .18, .205, 11) },
      uAberr: { value: 0 }, uSlow: { value: 0 }, uDanger: { value: 0 }, uFade: { value: 0 }, uWarp: { value: 0 },
      uShockN: { value: 0 }, uShock: { value: sv }, uShockW: { value: sw },
    }, { defines: {} });
    this._rt = null; this._mips = [];
    this._applyDefines();
  }

  _applyDefines() {
    const q = this.quality, cheap = q === 0;
    for (const m of [this._mFirst, this._mDown]) {
      if (cheap) m.defines.CHEAP = 1; else delete m.defines.CHEAP;
      m.needsUpdate = true;
    }
    const d = this._mComp.defines;
    if (q >= 2) d.SHARPEN = 1; else delete d.SHARPEN;
    d.WARP_TAPS = [5, 8, 12, 16][q];
    d.GRAIN = '0.013';
    this._mComp.needsUpdate = true;
  }

  setQuality(q) {
    q = Math.max(0, Math.min(3, q | 0));
    if (q === this.quality) return;
    this.quality = q;
    this._applyDefines();
    if (this._w) this._alloc();
  }

  setSize(w, h, pixelRatio = 1) {
    const W = Math.max(16, Math.floor(w * pixelRatio)), H = Math.max(16, Math.floor(h * pixelRatio));
    this._w = w; this._h = h;
    if (this._rt && W === this._W && H === this._H) return;
    this._W = W; this._H = H;
    this._alloc();
  }

  _alloc() {
    this._free();
    const W = this._W, H = this._H;
    const maxS = this.renderer.capabilities.maxSamples || 0;
    this._rt = new THREE.WebGLRenderTarget(W, H, {
      type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
      depthBuffer: true, stencilBuffer: false, generateMipmaps: false, samples: Math.min(this.quality === 2 && W * H > MSAA_PIXELS ? 2 : SAMPLES[this.quality], maxS) });
    this._rt.resolveDepthBuffer = false;
    let w = W, h = H;
    for (let i = 0; i < MIPS[this.quality]; i++) {
      w = Math.max(2, Math.round(w / 2)); h = Math.max(2, Math.round(h / 2));
      this._mips.push(new THREE.WebGLRenderTarget(w, h, {
        type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
        depthBuffer: false, stencilBuffer: false, generateMipmaps: false }));
      if (Math.min(w, h) <= 6) break;
    }
    const u = this._mComp.uniforms;
    u.tScene.value = this._rt.texture; u.tBloom.value = this._mips[0].texture;
    u.tWide.value = this._mips[Math.max(0, this._mips.length - 2)].texture;
    u.uRes.value.set(W, H); u.uAspect.value = W / H;
  }

  _free() {
    if (this._rt) this._rt.dispose();
    this._rt = null;
    for (const m of this._mips) m.dispose();
    this._mips.length = 0;
  }

  _drop(what) { const gl = this.renderer.getContext(); gl.invalidateFramebuffer(gl.FRAMEBUFFER, what); }

  /** Screen-space refraction ring. ndc -1..1, power ~0.3 (small) .. 2 (boss), duration in seconds. */
  shock(ndcX, ndcY, power = 1, duration = .6) {
    let s = null;
    for (let i = 0; i < MAX_SHOCKS; i++) if (this._shocks[i].age >= 1) { s = this._shocks[i]; break; }
    if (!s) { s = this._shocks[this._next]; this._next = (this._next + 1) % MAX_SHOCKS; }
    s.x = ndcX * .5 + .5; s.y = ndcY * .5 + .5; s.p = power; s.d = Math.max(.05, duration); s.age = 0;
  }

  clearShocks() { for (const s of this._shocks) s.age = 2; }

  /** fresh: the pass overwrites every pixel, so tile based GPUs need not load the old contents */
  _pass(mat, target, fresh) {
    this._tri.material = mat;
    this.renderer.setRenderTarget(target);
    if (fresh) this._drop(COLOR);
    this.renderer.render(this._scene, this._cam);
  }

  render(scene, camera, t = 0, dt = 0, look = D_LOOK) {
    const r = this.renderer;
    if (!this._rt) { const s = r.getSize(new THREE.Vector2()); this.setSize(s.x, s.y, r.getPixelRatio()); }
    look = look || D_LOOK;
    const auto = r.autoClear;
    r.autoClear = true;
    r.setRenderTarget(this._rt);
    r.render(scene, camera);
    if (!this._rt.samples) this._drop(DEPTH);          // never read again; multisampled targets do this when they resolve
    r.autoClear = false;

    // bloom
    const mips = this._mips, n = mips.length;
    let u = this._mFirst.uniforms;
    u.tSrc.value = this._rt.texture; u.uTexel.value.set(1 / this._W, 1 / this._H);
    u.uKnee.value.set(this.bloomThreshold, this.bloomKnee);
    this._pass(this._mFirst, mips[0], true);
    u = this._mDown.uniforms;
    for (let i = 1; i < n; i++) {
      const s = mips[i - 1];
      u.tSrc.value = s.texture; u.uTexel.value.set(1 / s.width, 1 / s.height);
      this._pass(this._mDown, mips[i], true);
    }
    u = this._mUp.uniforms;
    u.uMix.value = this.bloomRadius;
    for (let i = n - 1; i > 0; i--) {
      const s = mips[i];
      u.tSrc.value = s.texture; u.uTexel.value.set(1 / s.width, 1 / s.height);
      this._pass(this._mUp, mips[i - 1]);
    }

    // composite
    const c = this._mComp.uniforms, p = this.params;
    c.uTime.value = t % 1000;
    c.uExposure.value = num(look.exposure, 1);
    c.uBloom.value = num(look.bloom, 1) * .85;
    c.uSat.value = num(look.saturation, 1);
    c.uContrast.value = num(look.contrast, 1);
    c.uVignette.value = num(look.vignette, .3);
    c.uHaze.value = num(look.haze, 0);
    const ti = look.tint || D_TINT, li = look.lift || D_LIFT, f = p.flash;
    c.uTint.value.set(num(ti[0], 1), num(ti[1], 1), num(ti[2], 1));
    c.uLift.value.set(num(li[0], 0), num(li[1], 0), num(li[2], 0));
    if (f) c.uFlash.value.set(f[0], f[1], f[2], num(f[3], 0));
    c.uAberr.value = num(p.aberration, 0); c.uSlow.value = num(p.slowmo, 0); c.uDanger.value = num(p.danger, 0);
    c.uFade.value = num(p.fade, 0); c.uWarp.value = num(p.warp, 0);
    let k = 0;
    for (let i = 0; i < MAX_SHOCKS; i++) {
      const s = this._shocks[i];
      if (s.age >= 1) continue;
      s.age += dt / s.d;
      if (s.age >= 1) continue;
      const a = s.age, e = 1 - (1 - a) * (1 - a) * (1 - a);
      const reach = .16 + .3 * Math.sqrt(s.p);
      c.uShock.value[k].set(s.x, s.y, .012 + e * reach, s.p * (1 - a) * (1 - a) * Math.min(1, a * 14 + .3));
      c.uShockW.value[k] = (.022 + .05 * e) * (.65 + .35 * s.p);
      k++;
    }
    c.uShockN.value = k;
    this._pass(this._mComp, null);
    r.autoClear = auto;
  }

  dispose() {
    this._free();
    this._geo.dispose();
    this._mFirst.dispose(); this._mDown.dispose(); this._mUp.dispose(); this._mComp.dispose();
  }
}

// y = x^a / (x^(a*d) * b + c), solved so midIn -> midOut and hdrMax -> 1.
function solveCurve(a, d, midIn, midOut, hdrMax) {
  const ma = Math.pow(midIn, a), mad = Math.pow(midIn, a * d), ha = Math.pow(hdrMax, a), had = Math.pow(hdrMax, a * d);
  const b = (-ma + ha * midOut) / ((had - mad) * midOut);
  const c = (had * ma - ha * mad * midOut) / ((had - mad) * midOut);
  return new THREE.Vector4(a, a * d, b, c);
}
