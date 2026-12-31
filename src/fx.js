// fx.js - GPU particles, explosions, beams and bullets. All output is linear HDR, premultiplied alpha
// (rgb = light added, a = how much of the background is covered), so glows, smoke and dark bullet
// outlines share the same draw calls. Angles are maths angles: 0 = +X, PI/2 = up (Math.atan2(vy, vx)).
import * as THREE from 'three';

const TAU = Math.PI * 2;
const STRIDE = 20;
// particle types
const GLOW = 0, STREAK = 1, BUBBLE = 2, PLANKTON = 3, RING = 4, FLASH = 5, EMBER = 6, PUFF = 7, SMOKE = 8, TRAIL = 9, RAYS = 10;
const CAP_GLOW = [2600, 5200, 9000, 14000], CAP_UNDER = [260, 520, 900, 1400], CAP_DEBRIS = [200, 420, 760, 1100];
const DENSITY = [.45, .72, 1, 1.35];
const MAX_BEAMS = 48;

function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) { const c = i / 255; LUT[i] = c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
/** hex number | THREE.Color | [r,g,b] linear -> out (linear) */
function toLin(out, c) {
  if (typeof c === 'number') { out[0] = LUT[(c >> 16) & 255]; out[1] = LUT[(c >> 8) & 255]; out[2] = LUT[c & 255]; }
  else if (c && c.isColor) { out[0] = c.r; out[1] = c.g; out[2] = c.b; }
  else if (c && c.length >= 3) { out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; }
  else { out[0] = .13; out[1] = 1; out[2] = .85; }
  return out;
}
function setCol(o, r, g, b) { o[0] = r; o[1] = g; o[2] = b; return o; }

// ---- shared tileable noise: R fbm, G cellular, B fine fbm, A ridged ----
let noiseTex = null, noiseRefs = 0;
function acquireNoise() {
  noiseRefs++;
  if (noiseTex) return noiseTex;
  const N = 256, rnd = mulberry(90210), data = new Uint8Array(N * N * 4);
  const lat = [];
  for (let k = 0; k < 8; k++) { const f = new Float32Array(64 * 64); for (let i = 0; i < f.length; i++) f[i] = rnd(); lat.push(f); }
  const vn = (k, x, y, per) => {
    const L = lat[k], xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
    fx = fx * fx * fx * (fx * (fx * 6 - 15) + 10); fy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const x0 = xi % per, x1 = (xi + 1) % per, y0 = (yi % per) * 64, y1 = ((yi + 1) % per) * 64;
    const a = L[y0 + x0], b = L[y0 + x1], c = L[y1 + x0], d = L[y1 + x1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  const CN = 9, px = [], py = [];
  for (let i = 0; i < CN * CN; i++) { px.push(rnd()); py.push(rnd()); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, o = (y * N + x) * 4;
    let f = 0, r = 0, g = 0, amp = .5, per = 4;
    for (let k = 0; k < 4; k++) { const n = vn(k, u * per, v * per, per); f += n * amp; r += (1 - Math.abs(n * 2 - 1)) * amp; amp *= .5; per *= 2; }
    g = vn(4, u * 16, v * 16, 16) * .55 + vn(5, u * 32, v * 32, 32) * .3 + vn(6, u * 64, v * 64, 64) * .15;
    let md = 9; const cx = Math.floor(u * CN), cy = Math.floor(v * CN);
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const ii = ((cy + j + CN) % CN) * CN + (cx + i + CN) % CN;
      const dx = cx + i + px[ii] - u * CN, dy = cy + j + py[ii] - v * CN, d = dx * dx + dy * dy; if (d < md) md = d;
    }
    data[o] = Math.min(255, Math.max(0, (f / .9375 - .5) * 1.55 + .5) * 255);
    data[o + 1] = Math.min(255, Math.sqrt(md) * 235);
    data[o + 2] = Math.min(255, Math.max(0, (g - .5) * 1.6 + .5) * 255);
    data[o + 3] = Math.min(255, r / .9375 * 255);
  }
  noiseTex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  noiseTex.minFilter = noiseTex.magFilter = THREE.LinearFilter;
  noiseTex.needsUpdate = true;
  return noiseTex;
}
function releaseNoise() { if (--noiseRefs <= 0 && noiseTex) { noiseTex.dispose(); noiseTex = null; noiseRefs = 0; } }

const BLEND = {
  glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
};

// ------------------------------------------------------------------ particles
const PART_ATTR = /* glsl */`
in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iD; in vec4 iE;
uniform float uTime, uFlow;
float h11(float p){ p = fract(p*0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
`;
const PART_VS = /* glsl */`
${PART_ATTR}
out vec2 vP; out vec3 vC, vC2; out vec4 vI; // age, seed, aux, seconds
flat out int vT;
void main(){
  float tt = uTime - iA.w, life = iB.w, age = tt/life;
  int T = int(iC.z + 0.5); vT = T;
  if(age < 0.0 || age >= 1.0){ gl_Position = vec4(0.0, 0.0, 3.0, 1.0); vP = vec2(0.0); vC = vC2 = vec3(0.0); vI = vec4(0.0); return; }
  float k = iD.w, seed = iC.w, ex = exp(-k*tt);
  vec3 v = iB.xyz;
  if(T == ${RING}) v = vec3(0.0);
  vec3 p = iA.xyz + v*(k > 0.001 ? (1.0 - ex)/k : tt);
  float flow = 0.0, wob = 0.0;
  if(T == ${BUBBLE}){ flow = 0.25; wob = 0.35; }
  else if(T == ${PLANKTON}){ flow = 0.45; wob = 0.8; }
  else if(T == ${EMBER}){ flow = 0.7; wob = 0.45; }
  else if(T == ${PUFF}) flow = 0.6;
  else if(T == ${SMOKE}) flow = 1.0;
  p.y -= uFlow*flow*tt;
  if(wob > 0.0){
    float w = wob*smoothstep(0.0, 0.5, age);
    p.x += w*(sin(tt*2.3 + seed*41.0) + 0.5*sin(tt*4.7 + seed*17.0));
    p.y += w*(cos(tt*1.9 + seed*29.0) + 0.5*sin(tt*5.3 + seed*61.0))*0.8;
  }
  float g = 1.0 - (1.0 - age)*(1.0 - age)*(1.0 - age);      // fast out
  float s = mix(iC.x, iC.y, g);
  vec3 col = iD.rgb; float f = 1.0;
  if(T == ${GLOW}) f = (1.0 - age)*(1.0 - age)*smoothstep(0.0, 0.04, age);
  else if(T == ${FLASH}) f = pow(1.0 - age, 1.6);
  else if(T == ${STREAK}) f = 1.0 - age*age*age;
  else if(T == ${BUBBLE}){ s = mix(iC.x, iC.y, smoothstep(0.0, 0.25, age)); float pop = smoothstep(0.93, 1.0, age); s *= 1.0 + pop*0.5; f = (1.0 - pop)*smoothstep(0.0, 0.08, age); }
  else if(T == ${PLANKTON}){ s = mix(iC.x, iC.y, age); float tw = 0.5 + 0.5*sin(tt*(5.0 + seed*9.0) + seed*50.0); f = (0.35 + 0.65*tw*tw)*smoothstep(0.0, 0.1, age)*(1.0 - smoothstep(0.55, 1.0, age)); }
  else if(T == ${EMBER}){ s = mix(iC.x, iC.y, age); col = mix(iD.rgb, iE.rgb, smoothstep(0.1, 0.8, age)); f = (0.7 + 0.3*sin(tt*31.0 + seed*90.0))*(1.0 - age*age); }
  else if(T == ${TRAIL}){ s = mix(iC.x, iC.y, age); f = (1.0 - age); }
  else if(T == ${RAYS}) f = smoothstep(0.0, 0.25, age)*(1.0 - smoothstep(0.45, 1.0, age));
  vec4 mv = viewMatrix*vec4(p, 1.0);
  vec2 q = position.xy;
  if(T == ${STREAK} || T == ${TRAIL}){
    vec3 cv = (viewMatrix*vec4(v*ex, 0.0)).xyz;
    float sp = length(cv.xy); vec2 dir = sp > 1e-3 ? cv.xy/sp : vec2(0.0, 1.0);
    float len = T == ${STREAK} ? s*1.5 + sp*iE.w*(0.55 + 0.45*(1.0 - age)) : s*1.2 + sp*iE.w;
    float wd = T == ${STREAK} ? s*(1.0 - 0.55*age) : s;
    len = max(len, wd);
    mv.xy += dir*(q.x*len - (len - wd)) + vec2(-dir.y, dir.x)*q.y*wd;   // head sits on the particle
  } else {
    float a = T == ${FLASH} || T == ${RAYS} ? iE.w + tt*(T == ${RAYS} ? 0.25 : 0.0) : 0.0;
    vec2 qs = q*s;
    if(T == ${RING} && iB.x > 0.0){ a = iB.y; qs.y *= iB.x; }                // tilted shock disc
    float ca = cos(a), sa = sin(a);
    mv.xy += mat2(ca, sa, -sa, ca)*qs;
  }
  vP = q; vC = col*f; vC2 = iE.rgb; vI = vec4(age, seed, T == ${RING} ? iE.w/max(s, 0.01) : iE.w, tt);
  gl_Position = projectionMatrix*mv;
}`;
const PART_FS = /* glsl */`
precision highp float; precision highp int;
in vec2 vP; in vec3 vC, vC2; in vec4 vI; flat in int vT; out vec4 o;
uniform sampler2D tN; uniform float uTime;
vec4 N(vec2 p){ return textureLod(tN, p, 0.0); }
vec3 hotter(vec3 c, float k){ float m = max(c.r, max(c.g, c.b)) + 1e-5; return m*pow(c/m, vec3(k)); }  // orange -> gold, teal -> aqua, never grey
void main(){
  float d = length(vP), age = vI.x, seed = vI.y;
  if(vT == ${STREAK}){
    float x = vP.x*0.5 + 0.5;                       // 0 tail .. 1 head
    float w = mix(0.12, 0.62, x*x);
    float y = vP.y/w;
    float a = exp(-y*y*2.6)*smoothstep(0.0, 0.75, x)*(1.0 - smoothstep(0.9, 1.0, x));
    float core = exp(-y*y*11.0)*x*x;
    o = vec4((vC*1.15 + hotter(vC, 0.35)*core*2.4)*a, 0.0);
    return;
  }
  if(d >= 1.0) discard;
  float e = 1.0 - d*d;
  if(vT == ${GLOW}){ o = vec4(vC*e*e*e, 0.0); return; }
  if(vT == ${TRAIL}){ o = vec4(vC*e*e*(0.6 + e*e*0.9), 0.0); return; }
  if(vT == ${EMBER}){ float c = smoothstep(0.42, 0.18, d); o = vec4(vC*(e*e*e*0.35 + c*1.6), c*0.4); return; }
  if(vT == ${PLANKTON}){
    float c = exp(-d*d*42.0), h = e*e*e;
    float m = max(vC.r, max(vC.g, vC.b));
    o = vec4(vC*h*0.26 + mix(vC, vec3(m), 0.5)*c*2.4, 0.0); return;
  }
  if(vT == ${BUBBLE}){
    float f = max(vC.r, max(vC.g, vC.b))/max(max(vC2.r, max(vC2.g, vC2.b)), 1e-3);
    vec2 n = vP; float aa = fwidth(d)*1.5;
    float disk = 1.0 - smoothstep(1.0 - aa, 1.0, d);
    float fr = pow(d, 5.0);
    vec3 film = 0.5 + 0.5*cos(6.283*(vec3(0.0, 0.33, 0.67) + d*1.1 + n.y*0.45 + seed + age*0.8));
    float hl = smoothstep(0.24, 0.05, length(n - vec2(-0.38, 0.46)));
    float hl2 = smoothstep(0.5, 0.0, abs(d - 0.74)*5.0)*smoothstep(0.35, 0.95, dot(n/max(d, 1e-3), vec2(0.62, -0.78)));
    vec3 c = mix(vC, film*max(vC.r, max(vC.g, vC.b)), 0.38)*fr*1.25 + vC*0.05 + (hl*1.7 + hl2*0.55)*mix(vC, vec3(max(vC.r, max(vC.g, vC.b))), 0.75);
    o = vec4(c*disk, disk*0.10*min(1.0, f)); return;
  }
  if(vT == ${RING}){
    float an = atan(vP.y, vP.x)*0.15915;
    vec4 n = N(vec2(an*1.0, seed + age*0.15)), n2 = N(vec2(an*3.0, seed*3.1 - age*0.2));
    float R = 0.955 - (0.012 + 0.03*age)*n.r;
    float th = clamp(vI.z*(1.0 - 0.85*sqrt(age))*(0.60 + 0.8*n.r), 0.005, 0.15);
    float x = (d - R)/th;
    float line = exp(-x*x*(x > 0.0 ? 3.0 : 1.0));
    float wake = exp(min(x, 0.0)*0.42)*(1.0 - smoothstep(0.0, 0.8, x));   // light trailing behind the front
    float f = (1.0 - age)*(1.0 - age);
    float brk = mix(1.0, smoothstep(0.25, 0.75, n.r*0.6 + n2.b*0.5), smoothstep(0.1, 0.8, age));   // the front tears apart as it ages
    float m = max(vC.r, max(vC.g, vC.b));
    vec3 c = hotter(vC, 0.4 + 0.6*age)*line*1.5*brk + mix(vC, vC2*m, 0.7)*wake*0.17*(0.35 + 0.9*n2.a);
    o = vec4(c*f*(1.0 - smoothstep(0.97, 1.0, d)), 0.0); return;
  }
  if(vT == ${FLASH}){
    float an = atan(vP.y, vP.x)*0.15915;
    float sp = N(vec2(an*3.0, seed)).b*0.65 + N(vec2(an*7.0, seed*2.3)).b*0.5;
    sp = smoothstep(0.45, 0.95, sp);
    float edge = 1.0 - smoothstep(0.72, 1.0, d);
    float burst = sp*(1.0 - smoothstep(0.15, 0.35 + 0.65*sp, d));
    float core = exp(-d*d*20.0);
    float m = max(vC.r, max(vC.g, vC.b));
    o = vec4(((vC*(burst*0.9 + e*e*e*e*0.55) + mix(vC, vec3(m), 0.85)*(core*2.2 + burst*burst*exp(-d*4.0)*1.6)))*edge, 0.0); return;
  }
  if(vT == ${RAYS}){
    float an = atan(vP.y, vP.x)*0.15915;
    float r = N(vec2(an, seed + uTime*0.02)).r*0.8 + N(vec2(an*2.0, seed*1.7 - uTime*0.03)).r*0.7 - 0.35;
    r = smoothstep(0.12, 0.95, r); r *= r;
    o = vec4(hotter(vC, 0.8)*r*exp(-d*2.4)*e*e*1.9*smoothstep(0.0, 0.10, d), 0.0); return;
  }
  // PUFF (glowing plasma / ink / fire) and SMOKE: domain-warped noise eroded over life
  float cs = cos(seed*6.283), sn = sin(seed*6.283);
  vec2 q = mat2(cs, sn, -sn, cs)*vP;
  vec4 w = N(q*0.16 + seed*vec2(3.1, 7.7) + age*0.05);
  vec2 q2 = q + (w.rb - 0.5)*(0.55 + 0.5*age);
  vec2 nb = q2*0.27 + seed*vec2(5.3, 1.9);
  vec4 n = N(nb);
#ifdef LOWQ
  float dens = n.r*0.75 + n.b*0.25, lit = 0.6, nz = n.b;
#else
  vec4 nf = N(q2*0.62 + seed*9.0 + age*0.06);
  float dens = n.r*0.55 + nf.r*0.27 + n.b*0.18, nz = nf.b;
  vec2 ld = mat2(cs, sn, -sn, cs)*vec2(-0.55, 0.83)*0.035;
  float lit = clamp(0.5 + (n.r - N(nb + ld).r)*3.2 + (vP.y - vP.x*0.6)*0.28, 0.0, 1.0);
#endif
  float dd = d + (w.g - 0.5)*0.28;
  float body = 1.0 - smoothstep(0.12, 0.98, dd);
  float x = body*1.15 + (dens - 0.5)*1.25*smoothstep(0.0, 0.35, body);
  x *= smoothstep(0.0, 0.18, 1.0 - d);
  if(vT == ${SMOKE}){
    float ero = mix(0.10, 0.85, age*age);
    float a = smoothstep(ero, ero + 0.42, x)*smoothstep(0.0, 0.12, age)*(1.0 - smoothstep(0.6, 1.0, age))*vI.z;
    vec3 c = vC2*(0.35 + 1.5*lit) + vC*pow(max(x - 0.25, 0.0), 2.0)*exp(-age*5.0)*2.0;
    o = vec4(c*a, a*0.9); return;
  }
  float ero = mix(0.10, 1.10, pow(age, 0.85));
  x += (nz - 0.5)*0.22;
  float a = smoothstep(ero, ero + 0.20, x);
  float heat = smoothstep(ero, ero + 0.75, x)*(1.0 - age*0.75);
  float cool = pow(1.0 - age, 1.4);
  float rim = a*(1.0 - smoothstep(ero + 0.05, ero + 0.30, x));
  vec3 hotc = hotter(vC, 0.42);
  vec3 c = mix(vC2, vC, smoothstep(0.05, 0.42, heat))*(0.35 + 0.9*lit)*(0.28 + 1.15*heat)
         + hotc*pow(heat, 3.0)*1.7 + mix(vC2, vC, 0.4)*rim*0.75;
  o = vec4(c*a*(0.12 + 0.95*cool), a*vI.z*(1.0 - smoothstep(0.22, 0.80, age)));   // cover goes before the light does: no dark leftovers
}`;

// Debris: bevelled, bent plates with true 3D tumbling; drawn opaque with depth.
const DEBRIS_VS = /* glsl */`
${PART_ATTR}
in vec4 aS; // ring index angle, radius class, height, id
out vec3 vV; out vec3 vC, vC2; out vec4 vI; out float vE; out vec3 vL;
vec3 rotA(vec3 p, vec3 a, float t){ float c = cos(t), s = sin(t); return p*c + cross(a, p)*s + a*dot(a, p)*(1.0 - c); }
void main(){
  float tt = uTime - iA.w, age = tt/iB.w, seed = iC.w;
  if(age < 0.0 || age >= 1.0){ gl_Position = vec4(0.0, 0.0, 3.0, 1.0); vV = vC = vC2 = vL = vec3(0.0); vI = vec4(0.0); vE = 0.0; return; }
  float k = iD.w, ex = exp(-k*tt), tr = (1.0 - ex)/max(k, 1e-3);
  vec3 c = iA.xyz + iB.xyz*tr; c.y -= uFlow*0.55*tt;
  float s = iC.x*smoothstep(1.0, 0.72, age);
  float r = aS.y*(0.62 + 0.5*h11(aS.w*7.3 + seed*113.0));
  float el = 0.45 + 0.75*h11(seed*57.0);
  vec3 p = vec3(cos(aS.x)*r*(1.25 - el*0.35), sin(aS.x)*r*el, aS.z);
  p.z -= (0.25 + 0.5*h11(seed*31.0))*p.x*p.x;
  vL = p;
  vec3 ax = normalize(vec3(h11(seed*11.0) - 0.5, h11(seed*23.0) - 0.5, h11(seed*37.0) - 0.5) + 1e-3);
  float an = seed*40.0 + iE.w*(tr*0.7 + tt*0.3);
  p = rotA(p, ax, an)*s;
  vec4 mv = viewMatrix*vec4(c + p, 1.0);
  vV = mv.xyz; vC = iD.rgb; vC2 = iE.rgb; vI = vec4(age, seed, iC.y, tt); vE = aS.y;
  gl_Position = projectionMatrix*mv;
}`;
const DEBRIS_FS = /* glsl */`
precision highp float;
in vec3 vV; in vec3 vC, vC2; in vec4 vI; in float vE; in vec3 vL; out vec4 o;
uniform sampler2D tN;
void main(){
  vec3 n = normalize(cross(dFdx(vV), dFdy(vV)));
  vec4 t = textureLod(tN, vL.xy*0.35 + vI.y, 0.0);
  n = normalize(n + (vec3(t.b, t.r, 0.5) - 0.5)*0.22);
  vec3 V = normalize(-vV);
  if(dot(n, V) < 0.0) n = -n;
  float nv = clamp(dot(n, V), 0.0, 1.0);
  vec3 R = reflect(-V, n);
  float fr = pow(1.0 - nv, 3.0);
  float key = max(dot(n, normalize(vec3(-0.45, 0.75, 0.55))), 0.0);
  float sp = pow(max(dot(R, normalize(vec3(-0.45, 0.75, 0.55))), 0.0), 38.0);
  float strip = smoothstep(0.86, 0.97, sin(R.y*5.0 + R.x*1.7));
  float metal = vI.z;                                              // 0 nacre shell, 1 metal
  vec3 iri = 0.5 + 0.5*cos(6.283*(vec3(0.0, 0.33, 0.67) + nv*1.15 + t.r*0.35 + vI.y));
  vec3 cl = normalize(vC + 1e-3);
  vec3 spec = mix(mix(iri, cl, 0.45)*1.2, vC2*1.5 + 0.05, metal);
  vec3 c = vC2*(0.16 + 1.15*key) + spec*(0.14 + 0.35*max(R.y, 0.0) + strip*0.55 + fr*0.8) + sp*2.4*mix(vec3(1.0), vC2*1.5 + 0.2, metal*0.8);
  c *= 0.75 + 0.5*t.r;
  float hot = exp(-vI.x*mix(5.0, 3.4, metal));
  float edge = smoothstep(0.62, 1.0, vE);
  c += vC*(edge*edge*(0.6 + 0.9*t.b)*2.2*hot + 0.55*exp(-vI.w*9.0));    // glowing torn edges, blast light
  o = vec4(c, 1.0);
}`;

// ------------------------------------------------------------------ beams
const BEAM_KIND = { laser: 0, tractor: 1, link: 2, warn: 3 };
const BEAM_VS = /* glsl */`
in vec4 iP; in vec4 iQ; in vec4 iC;
out vec2 vS; out vec4 vQ; out vec4 vC; flat out int vK; flat out float vL;
void main(){
  vec2 d = iP.zw - iP.xy; float L = max(length(d), 1e-3); d /= L;
  int K = int(iQ.y + 0.5); vK = K; vL = L;
  float w = iQ.x, hw, pad;
  if(K == 0){ hw = w*2.4 + 0.25; pad = w*1.9 + 0.3; }
  else if(K == 1){ hw = w*0.62; pad = w*0.12 + 0.32; }
  else if(K == 2){ hw = w*2.0 + 0.45; pad = 0.5; }
  else { hw = max(w*0.6, 0.35); pad = 0.1; }
  float s = mix(-pad, L + pad, position.x*0.5 + 0.5), u = position.y*hw;
  vec2 p = iP.xy + d*s + vec2(-d.y, d.x)*u;
  vS = vec2(s, u); vQ = iQ; vC = iC;
  gl_Position = projectionMatrix*viewMatrix*vec4(p, 0.0, 1.0);
}`;
const BEAM_FS = /* glsl */`
precision highp float; precision highp int;
in vec2 vS; in vec4 vQ; in vec4 vC; flat in int vK; flat in float vL; out vec4 o;
uniform sampler2D tN; uniform float uTime;
vec4 N(vec2 p){ return textureLod(tN, p, 0.0); }
float gs(float x){ return exp(-x*x); }
void main(){
  float s = vS.x, u = vS.y, w = vQ.x, al = vQ.z, seed = vQ.w, t = uTime, age = vC.w;
  vec3 col = vC.rgb; float m = max(col.r, max(col.g, col.b)); vec3 hot = mix(col, vec3(m), 0.72);
  vec3 cr = vec3(0.0); float ca = 0.0;
  if(vK == 0){
    float h = w*0.5, y = u/h;
    float grow = smoothstep(0.0, 0.12, age);
    y /= max(grow, 0.05)*(1.0 + 0.05*sin(t*47.0 + seed*9.0));
    float n1 = N(vec2(s*0.05 - t*1.1, seed + y*0.05)).r, n2 = N(vec2(s*0.13 - t*2.3, seed*1.7 + y*0.11)).b;
    float n3 = N(vec2(s*0.028/w - t*1.7, y*0.16 + seed)).a;
    float cap = smoothstep(-h*0.55, h*0.25, s)*smoothstep(-h*0.55, h*0.25, vL - s);
    float yc = y + (n1 - 0.5)*0.22;
    float core = 1.0 - smoothstep(0.16 + 0.10*n1, 0.52 + 0.08*n1, abs(yc));
    float sheath = 1.0 - smoothstep(0.62, 1.06, abs(y) + (n3 - 0.5)*0.5);
    float edge = gs((abs(y) - 0.86 - (n1 - 0.5)*0.12)*9.0);
    float halo = exp(-abs(y)*0.95)*(1.0 - smoothstep(3.0, 4.8, abs(y)));
    float ph = s*2.4/max(w, 0.3) - t*26.0;
    float st = gs((y - sin(ph)*0.98)*8.0)*(0.55 + 0.45*cos(ph)) + gs((y + sin(ph)*0.98)*8.0)*(0.55 - 0.45*cos(ph));
    float pulse = 0.85 + 0.35*smoothstep(0.55, 1.0, N(vec2(s*0.03 - t*0.9, seed)).r);
    cr = hot*core*2.9*pulse + col*(sheath*(0.45 + 1.1*n3)*1.25 + edge*1.0 + st*1.5 + halo*0.30);
    cr *= cap; ca = cap*max(core*0.95, sheath*0.90);
    // muzzle bloom and impact flare
    vec2 a = vec2(s, u)/w, b = vec2(s - vL, u)/w;
    float an = N(vec2(atan(b.y, b.x)*0.4775, seed + floor(t*30.0)*0.137)).b;
    float an0 = N(vec2(atan(a.y, a.x)*0.4775, seed + floor(t*24.0)*0.211)).b;
    float ra = length(a), rb = length(b);
    float fa = 1.0 - smoothstep(1.0, 1.85, ra), fb = 1.0 - smoothstep(1.0, 1.85, rb);
    cr += (hot*1.7*exp(-ra*ra*7.0) + col*0.9*exp(-ra*(2.0 + 2.2*an0)))*fa*grow;
    cr += (hot*2.2*exp(-rb*rb*5.5) + col*1.6*exp(-rb*(1.1 + 2.8*an)))*fb*grow;
  } else if(vK == 1){
    float x = s/vL;
    float grow = smoothstep(0.0, 0.35, age);
    float hw = w*mix(0.055, 0.5, pow(clamp(x, 0.0, 1.0), 0.85));
    float y = u/hw, ay = abs(y);
    float cir = sqrt(max(1.0 - y*y, 0.0));
    float len = smoothstep(-0.015, 0.03, x)*(1.0 - smoothstep(0.66*grow, 1.0*grow + 0.01, x + 0.05*cir + (N(vec2(y*0.13 + seed, t*0.05)).r - 0.5)*0.05));
    float inside = 1.0 - smoothstep(0.90, 1.02, ay);
    float vol = cir*cir*0.75 + 0.25*cir;
    vec4 mist = N(vec2(y*0.16 + seed, x*0.55*vL*0.08 + t*0.16)); float mi = N(vec2(y*0.31 - t*0.03, x*vL*0.10 + t*0.33)).a;
    float shaft = 0.6 + 0.7*N(vec2(y*0.42 + seed, t*0.035)).b;
    float ed = gs((ay - 0.955)*24.0) + 0.30*gs((ay - 0.90)*7.0);
    // rings are circles in perspective: a bright front arc and a faint back arc, climbing to the source
    float per = 2.3/vL, k = 0.36*hw/vL;
    float zf = (x + k*cir)/per + t*1.15, zb = (x - k*cir)/per + t*1.15;
    float rf = fract(zf) - 0.5, rb = fract(zb) - 0.5;
    float wr = 0.06 + 0.02*x;
    float ring = gs(rf/wr)*1.0 + gs(rf/(wr*4.0))*0.20, back = gs(rb/(wr*0.8))*0.30;
    vec2 g = vec2(y*4.0*(0.35 + x), (x*vL + t*3.4)*0.8);
    vec2 gi = floor(g), gf = fract(g) - 0.5; float hs = fract(sin(dot(gi, vec2(12.9898, 78.233)))*43758.55);
    vec2 off = (vec2(hs, fract(hs*17.3)) - 0.5)*0.6;
    float mote = gs(length((gf - off)*vec2(1.0, 0.75))*15.0)*step(0.60, hs)*(0.5 + 0.5*sin(t*9.0 + hs*80.0));
    vec3 cool = mix(col, col.brg*vec3(0.35, 1.0, 1.0) + vec3(0.0, 0.25*m, 0.22*m), 0.55);
    vec3 cc = mix(hot, col, smoothstep(0.0, 0.30, x));
    float fall = mix(1.0, 0.55, x) + 1.4*exp(-x*9.0);
    cr = cc*inside*(vol*(0.10 + 0.30*mist.r*shaft + 0.18*mi*mi)*fall)
       + mix(cc, cool, x*0.7)*inside*(ring*1.25 + back)*(0.35 + 0.65*cir + ed*0.5)
       + mix(cc, cool, 0.35)*ed*0.85*fall + hot*mote*1.9*inside;
    cr *= len; ca = inside*len*min(0.14 + 0.16*vol + 0.35*ring*cir + 0.45*ed, 0.8);
    float r0 = length(vec2(s, u))/(w*0.09 + 0.22);
    cr += (hot*exp(-r0*r0*5.0)*1.6 + col*exp(-r0*2.6)*0.7)*(1.0 - smoothstep(0.8, 1.25, r0));
  } else if(vK == 2){
    float x = clamp(s/vL, 0.0, 1.0), env = sin(3.14159*x);
    float in01 = smoothstep(-0.02, 0.0, s)*smoothstep(-0.02, 0.0, vL - s), so = smoothstep(0.0, 0.9, s)*smoothstep(0.0, 0.9, vL - s);
    float amp = (w*0.75 + 0.12)*env, th = w*0.16 + 0.028;
    float nn = (N(vec2(s*0.05 - t*0.35, seed)).r - 0.5)*0.9*env*(w + 0.2);
    float y1 = u - nn - sin(s*1.7 - t*5.0)*amp, y2 = u - nn + sin(s*1.7 - t*5.0)*amp, y3 = u - nn*1.6 - sin(s*3.1 + t*7.0)*amp*0.45;
    float pls = gs((fract(s*0.16 - t*0.9 + seed) - 0.5)*7.0);
    float l1 = gs(y1/th), l2 = gs(y2/th), l3 = gs(y3/(th*0.6));
    cr = (mix(col, hot, 0.35)*(l1 + l2)*0.75 + col*l3*0.35 + col*(gs(y1/(th*4.5)) + gs(y2/(th*4.5)))*0.16*so)*(0.50 + 1.2*pls)*in01;
    ca = in01*max(max(l1, l2)*0.60, 0.12*gs(min(abs(y1), abs(y2))/(th*3.0)));
    float e0 = length(vec2(s, u)), e1 = length(vec2(s - vL, u));
    cr += (hot*0.9*gs(e0/(th*1.8)) + col*0.25*gs(e0/0.24)) + (hot*0.9*gs(e1/(th*1.8)) + col*0.25*gs(e1/0.24));
  } else {
    float x = s/vL, h = w*0.5;
    float ends = smoothstep(0.0, 0.05, x)*(1.0 - smoothstep(0.72, 1.0, x));
    float px = fwidth(u);
    float th = max(0.028, px*0.75);
    float line = 1.0 - smoothstep(th, th + px*1.2, abs(u));
    float dash = smoothstep(0.02, 0.10, abs(fract(s*0.75 - t*2.2) - 0.5) - 0.12);
    float band = 1.0 - smoothstep(h*0.82, h, abs(u));
    float be = gs((abs(u) - h*0.92)/(0.025 + px*0.6));
    float hatch = smoothstep(0.32, 0.42, abs(fract((s + abs(u))*1.1 - t*1.6) - 0.5));
    float pl = 0.65 + 0.35*sin(t*22.0);
    cr = (hot*line*dash*1.9 + col*be*0.55 + col*band*(0.05 + 0.10*hatch) + col*exp(-abs(u)*9.0)*0.35)*ends*pl;
    ca = min(line*dash*0.85 + be*0.85 + band*(0.22 + 0.22*hatch), 1.0)*ends;
  }
  o = vec4(cr*al, clamp(ca*al, 0.0, 1.0));
}`;

function quadGeo() {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = 0;
  return g;
}
function shardGeo() {
  const g = new THREE.InstancedBufferGeometry(), S = 7, a = [], ix = [];
  const pos = [];
  const add = (an, r, z, id) => { a.push(an, r, z, id); pos.push(Math.cos(an) * r, Math.sin(an) * r, z); };
  add(0, 0, .1, 0);
  for (let i = 0; i < S; i++) add(i / S * TAU, .68, .1, i + 1);
  for (let i = 0; i < S; i++) add(i / S * TAU, 1, -.02, i + 1);
  add(0, 0, -.12, 0);
  for (let i = 0; i < S; i++) {
    const j = (i + 1) % S;
    ix.push(0, 1 + i, 1 + j, 1 + i, 1 + S + i, 1 + S + j, 1 + i, 1 + S + j, 1 + j, 1 + S + j, 1 + S + i, 1 + 2 * S);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(a, 4));
  g.setIndex(ix); g.instanceCount = 0;
  return g;
}

/** Ring buffer of particles living entirely on the GPU; only newly born ranges are uploaded. */
class Layer {
  constructor(scene, geo, mat, cap, order) {
    this.cap = cap; this.data = new Float32Array(cap * STRIDE);
    for (let i = 0; i < cap; i++) { this.data[i * STRIDE + 3] = -1e6; this.data[i * STRIDE + 7] = 1; }
    this.buf = new THREE.InstancedInterleavedBuffer(this.data, STRIDE, 1);
    this.buf.setUsage(THREE.DynamicDrawUsage);
    ['iA', 'iB', 'iC', 'iD', 'iE'].forEach((n, i) => geo.setAttribute(n, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4)));
    this.geo = geo; this.head = 0; this.high = 0; this.born = 0; this.dieAt = -1;
    this.r0 = { start: 0, count: 0 }; this.r1 = { start: 0, count: 0 };
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = order; this.mesh.visible = false;
    this.mesh.castShadow = this.mesh.receiveShadow = false; this.mesh.matrixAutoUpdate = false;
    this.scene = scene; scene.add(this.mesh);
  }
  slot(end) {
    const i = this.head;
    this.head = i + 1 === this.cap ? 0 : i + 1;
    if (i >= this.high) this.high = i + 1;
    this.born++;
    if (end > this.dieAt) this.dieAt = end;
    return i * STRIDE;
  }
  flush(now) {
    if (now > this.dieAt && this.born === 0) {       // everything is dead: rewind so the GPU skips it all
      if (this.high) { this.head = 0; this.high = 0; this.mesh.visible = false; this.geo.instanceCount = 0; }
      return;
    }
    this.mesh.visible = true; this.geo.instanceCount = this.high;
    if (!this.born) return;
    const b = this.buf, n = Math.min(this.born, this.cap), start = this.head - n;
    const free = b.updateRanges.length === 0;
    const r0 = free ? this.r0 : { start: 0, count: 0 }, r1 = free ? this.r1 : { start: 0, count: 0 };
    if (start >= 0) { r0.start = start * STRIDE; r0.count = n * STRIDE; b.updateRanges.push(r0); }
    else {
      r0.start = (start + this.cap) * STRIDE; r0.count = -start * STRIDE; b.updateRanges.push(r0);
      if (this.head > 0) { r1.start = 0; r1.count = this.head * STRIDE; b.updateRanges.push(r1); }
    }
    b.needsUpdate = true; this.born = 0;
  }
  clear() {
    for (let i = 0; i < this.cap; i++) this.data[i * STRIDE + 3] = -1e6;
    this.buf.clearUpdateRanges(); this.buf.needsUpdate = true;
    this.head = this.high = this.born = 0; this.dieAt = -1; this.geo.instanceCount = 0; this.mesh.visible = false;
  }
  dispose() { this.scene.remove(this.mesh); this.geo.dispose(); }
}

const C1 = [0, 0, 0], C2 = [0, 0, 0], K = [0, 0, 0], K2 = [0, 0, 0];
const DEF = {};
// darker, hue-shifted partner colour used when color2 is not given
function partner(o, c) { return setCol(o, c[0] * .3 + c[2] * .42, c[1] * .22 + c[0] * .1, c[2] * .75 + c[1] * .35); }
const FIRE = [1, .36, .06], FIRE_DK = [.55, .05, .012], AMBER = [1, .55, .13], TEAL = [.1, .95, .85], WHITE = [1, .95, .86], EMBER_DK = [.7, .03, .01];
const SMOKE_C = [.05, .05, .065], STEEL = [.10, .11, .13], BRASS = [.42, .22, .06], ENAMEL = [.62, .61, .58], SHELL = [.012, .018, .035];

export class Fx {
  constructor(scene, { quality = 2 } = {}) {
    this.scene = scene; this.quality = quality;
    this.time = 0; this.rng = mulberry(1337); this.flow = 1.6;   // flow: downward drift of lingering matter, units/s
    this._delay = 0;
    this._u = { uTime: { value: 0 }, uFlow: { value: this.flow }, tN: { value: acquireNoise() } };
    this._mat = new THREE.ShaderMaterial({ ...BLEND, uniforms: this._u, vertexShader: PART_VS, fragmentShader: PART_FS, defines: {} });
    this._dmat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this._u, vertexShader: DEBRIS_VS, fragmentShader: DEBRIS_FS, side: THREE.DoubleSide, toneMapped: false });
    this._bmat = new THREE.ShaderMaterial({ ...BLEND, uniforms: this._u, vertexShader: BEAM_VS, fragmentShader: BEAM_FS });
    this._build();

    const g = this._bgeo = quadGeo();
    this._bdata = new Float32Array(MAX_BEAMS * 12);
    this._bbuf = new THREE.InstancedInterleavedBuffer(this._bdata, 12, 1); this._bbuf.setUsage(THREE.DynamicDrawUsage);
    ['iP', 'iQ', 'iC'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(this._bbuf, 4, i * 4)));
    this._bmesh = new THREE.Mesh(g, this._bmat);
    this._bmesh.frustumCulled = false; this._bmesh.renderOrder = 22; this._bmesh.visible = false;
    scene.add(this._bmesh);
    this._beams = [];
    for (let i = 0; i < MAX_BEAMS; i++) this._beams.push({ id: null, on: false, seen: -9, born: 0, off: 0, x0: 0, y0: 0, x1: 0, y1: 0, w: 1, k: 0, a: 1, r: 1, g: 1, b: 1, seed: i * .381966 % 1 });
    this._frame = 0;
  }
  _build() {
    const q = this.quality;
    if (q === 0) this._mat.defines.LOWQ = 1; else delete this._mat.defines.LOWQ;
    this._mat.needsUpdate = true;
    this.den = DENSITY[q];
    this._d = new Layer(this.scene, shardGeo(), this._dmat, CAP_DEBRIS[q], 5);
    this._s = new Layer(this.scene, quadGeo(), this._mat, CAP_UNDER[q], 10);   // smoke and plasma
    this._g = new Layer(this.scene, quadGeo(), this._mat, CAP_GLOW[q], 20);    // light
  }
  setQuality(q) {
    q = Math.max(0, Math.min(3, q | 0)); if (q === this.quality) return;
    this.quality = q; this._d.dispose(); this._s.dispose(); this._g.dispose(); this._build();
  }

  // raw particle: c / c2 are linear rgb arrays, m / m2 their HDR multipliers
  _p(L, type, x, y, z, vx, vy, vz, life, s0, s1, drag, aux, c, m, c2, m2) {
    const t0 = this.time + this._delay, i = L.slot(t0 + life), d = L.data;
    d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = t0;
    d[i + 4] = vx; d[i + 5] = vy; d[i + 6] = vz; d[i + 7] = life;
    d[i + 8] = s0; d[i + 9] = s1; d[i + 10] = type; d[i + 11] = this.rng();
    d[i + 12] = c[0] * m; d[i + 13] = c[1] * m; d[i + 14] = c[2] * m; d[i + 15] = drag;
    d[i + 16] = c2[0] * m2; d[i + 17] = c2[1] * m2; d[i + 18] = c2[2] * m2; d[i + 19] = aux;
  }
  _n(n) { const f = n * this.den, k = Math.floor(f); return Math.max(1, k + (this.rng() < f - k ? 1 : 0)); }

  // ---- building blocks, s = scale in world units
  _sparks(n, x, y, vx, vy, sp, s, life, c, m, dir = 0, spread = TAU, z = .2) {
    const r = this.rng; n = this._n(n);
    for (let i = 0; i < n; i++) {
      const a = spread >= TAU ? (i + r()) / n * TAU : dir + (r() - .5) * spread;
      const u = r(), v = sp * (.28 + .95 * u * u + .25 * r());
      this._p(this._g, STREAK, x, y, z, vx + Math.cos(a) * v, vy + Math.sin(a) * v, (r() - .4) * v * .35, life * (.55 + .9 * r()), s * (.7 + .7 * r()), s * .45, 3.0 + 1.6 * r(), .085, c, m * (.7 + .6 * r()), c, 1);
    }
  }
  _bubbles(n, x, y, vx, vy, R, s, life, c) {
    const r = this.rng; n = this._n(n);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, v = R * (.6 + 2.6 * r()), sz = s * (.35 + r() * r() * 1.1);
      this._p(this._g, BUBBLE, x + Math.cos(a) * R * .2, y + Math.sin(a) * R * .2, .3, vx * .5 + Math.cos(a) * v, vy * .5 + Math.sin(a) * v + .8, r(), life * (.55 + .8 * r()), sz * .3, sz, 2.4, 0, c, .95, c, 1);
    }
  }
  _plankton(n, x, y, vx, vy, R, s, life, c, m) {
    const r = this.rng; n = this._n(n);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, v = R * (.4 + 3.6 * r());
      this._p(this._g, PLANKTON, x, y, .25, vx * .6 + Math.cos(a) * v, vy * .6 + Math.sin(a) * v, (r() - .3) * v * .4, life * (.6 + .8 * r()), s * (.6 + .9 * r()), s * .4, 2.6, 0, c, m, c, 1);
    }
  }
  _puffs(n, x, y, vx, vy, R, life, c, m, c2, m2, op, spread = 1) {
    const r = this.rng; n = Math.max(2, this._n(n)); const a0 = r() * TAU;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i + .5 * r()) / n * TAU, k = i === 0 ? 0 : spread, v = R * 2.5 * k * (.5 + r());
      this._p(this._s, PUFF, x + Math.cos(a) * R * .22 * k, y + Math.sin(a) * R * .22 * k, .1, vx * .5 + Math.cos(a) * v, vy * .5 + Math.sin(a) * v, 0, life * (.75 + .5 * r()), R * .5, R * (1.15 + .55 * r()), 3.2, op, c, m * (.8 + .4 * r()), c2, m2);
    }
  }
  _smoke(n, x, y, vx, vy, R, life, c, op, glow) {
    const r = this.rng; n = this._n(n);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, v = R * (.3 + 1.1 * r());
      this._p(this._s, SMOKE, x + Math.cos(a) * R * .3, y + Math.sin(a) * R * .3, 0, vx * .4 + Math.cos(a) * v, vy * .4 + Math.sin(a) * v, 0, life * (.7 + .6 * r()), R * .5, R * (1.1 + .6 * r()), 2, op, glow, 1, c, 1);
    }
  }
  _shards(n, x, y, vx, vy, sp, s, life, c, m, base, metal) {
    const r = this.rng; n = this._n(n);
    for (let i = 0; i < n; i++) {
      const a = (i + r()) / n * TAU, v = sp * (.3 + 1.0 * r()), q = s * (.45 + r() * r() * 1.25);
      this._p(this._d, 0, x + Math.cos(a) * s * .8, y + Math.sin(a) * s * .8, .4, vx * .6 + Math.cos(a) * v, vy * .6 + Math.sin(a) * v, sp * (r() * .8 - .15), life * (.65 + .7 * r()), q, metal, 1.7, (r() < .5 ? -1 : 1) * (5 + 12 * r()), c, m, base, .8 + .4 * r());
    }
  }
  _flash(x, y, s, life, c, m) { this._p(this._g, FLASH, x, y, .5, 0, 0, 0, life, s * .55, s, 0, this.rng() * TAU, c, m, c, 1); }
  _glow(x, y, s0, s1, life, c, m) { this._p(this._g, GLOW, x, y, .1, 0, 0, 0, life, s0, s1, 0, 0, c, m, c, 1); }
  _ring(x, y, s0, s1, life, c, m, c2, squash = 0, rot = 0) { this._p(this._g, RING, x, y, .1, squash, rot, 0, life, s0, s1, 0, .1 + .06 * Math.max(s0, s1), c, m, c2, 1); }

  _bio(x, y, s, vx, vy, c, c2) {
    const k = Math.sqrt(s);
    this._flash(x, y, 2.7 * s, .15, c, 1.9);
    this._glow(x, y, 2.2 * s, 3.4 * s, .42, c, .40);
    this._puffs(6, x, y, vx, vy, 1.05 * s, .62, c, 1.4, c2, 1.5, .50);
    this._ring(x, y, .3 * s, 2.8 * s, .34, c, 1.3, c2);
    this._sparks(18, x, y, vx * .4, vy * .4, 19 * k, .11 * k, .5, c, 3.0);
    this._shards(7, x, y, vx, vy, 8 * k, .29 * k, 1.1, c, 1.5, SHELL, 0);
    this._bubbles(6, x, y, vx, vy, s, .34 * k, 1.25, c);
    this._plankton(14, x, y, vx, vy, s, .30 * k, 1.5, c, 1.5);
  }
  _mech(x, y, s, vx, vy, c, c2) {
    const k = Math.sqrt(s);
    this._flash(x, y, 2.9 * s, .14, AMBER, 2.2);
    this._glow(x, y, 2.4 * s, 3.6 * s, .40, FIRE, .5);
    this._smoke(4, x, y, vx, vy, 1.0 * s, 1.1, SMOKE_C, .45, FIRE);
    this._puffs(6, x, y, vx, vy, 1.0 * s, .56, FIRE, 1.7, FIRE_DK, 1.3, .55);
    this._ring(x, y, .3 * s, 3.2 * s, .36, c, 2.4, c2, .34 + .4 * this.rng(), this.rng() * 3.1);
    this._sparks(24, x, y, vx * .4, vy * .4, 22 * k, .10 * k, .55, AMBER, 3.4);
    this._shards(9, x, y, vx, vy, 9 * k, .28 * k, 1.2, FIRE, 1.8, this.rng() < .5 ? STEEL : BRASS, 1);
    this._embers(14, x, y, vx, vy, s, .13 * k, 1.3);
  }
  // ---- third voyage: paper bursts and burns, ink splashes, clockwork flies apart
  _kagit(x, y, s, vx, vy, c, c2) {
    const k = Math.sqrt(s), r = this.rng, n = this._n(20), PAPER = [.80, .68, .50], RED = [.62, .10, .12];
    this._flash(x, y, 2.4 * s, .13, WHITE, 1.7); this._puffs(4, x, y, vx, vy, .8 * s, .42, FIRE, 1.5, FIRE_DK, 1.2, .5); this._ring(x, y, .3 * s, 3 * s, .34, c2, 1.3, c);
    for (let i = 0; i < n; i++) { const a = (i + r()) / n * TAU, v = (3 + 9 * r()) * k; this._p(this._d, 0, x + Math.cos(a) * s * .4, y + Math.sin(a) * s * .4, .4, vx * .5 + Math.cos(a) * v, vy * .5 + Math.sin(a) * v + 1.5, r() * 4 - 1, 1.1 + 1.1 * r(), (.20 + .24 * r()) * k, 0, 2.6, (r() < .5 ? -1 : 1) * (3 + 7 * r()), FIRE, 1.1, r() < .2 ? RED : PAPER, 1); }
    this._embers(16, x, y, vx, vy, s, .11 * k, 1.5);
  }
  _ink(x, y, s, vx, vy, c, c2) {
    const k = Math.sqrt(s), r = this.rng, INK = [.020, .016, .075];
    this._flash(x, y, 2.2 * s, .12, c2, 1.8); this._smoke(7, x, y, vx, vy, 1.25 * s, 1.5, INK, .95, c); this._ring(x, y, .3 * s, 3.4 * s, .5, c2, 1.5, c);
    const n = this._n(16); for (let i = 0; i < n; i++) { const a = (i + r()) / n * TAU, v = (4 + 11 * r()) * k; this._p(this._g, BUBBLE, x, y, .3, vx * .4 + Math.cos(a) * v, vy * .4 + Math.sin(a) * v, r(), .7 + .6 * r(), .14 * k, (.2 + .3 * r()) * k, 3.2, 0, c2, .9, c2, 1); } this._shards(8, x, y, vx, vy, 9 * k, .2 * k, .9, c2, .7, INK, 0);
  }
  _cark(x, y, s, vx, vy, c, c2) {
    const k = Math.sqrt(s), r = this.rng, a0 = r() * TAU;
    this._flash(x, y, 2.6 * s, .13, c, 2); this._glow(x, y, 2 * s, 3.2 * s, .36, c, .5); this._shards(14, x, y, vx, vy, 11 * k, .3 * k, 1.4, c, 1.3, r() < .5 ? BRASS : STEEL, 1); this._smoke(2, x, y, vx, vy, .8 * s, .8, SMOKE_C, .35, FIRE);
    for (let i = 0; i < 12; i++) { const a = a0 + i / 12 * TAU, v = 17 * k; this._p(this._g, STREAK, x, y, .3, Math.cos(a) * v, Math.sin(a) * v, 0, i % 3 ? .34 : .6, .13 * k, .06, 3.4, .085, i % 3 ? c : c2, 3, FIRE, 1.4); } // the hours fly off a dial
    this._ring(x, y, .4 * s, 2.6 * s, .3, c, 1.9, c2); this._ring(x, y, .2 * s, 1.7 * s, .5, c2, 1.3, c);
  }
  // ---- fourth voyage: engines burst and the pilot's parachute opens; fuel goes up in a black column
  _havai(x, y, s, vx, vy, c, c2) {
    const k = Math.sqrt(s), r = this.rng, a0 = r() * TAU, COL = [[1, .30, .12], [1, .78, .25], [1, .95, .8], [.45, .75, 1]];
    this._flash(x, y, 2.7 * s, .13, WHITE, 2); this._puffs(5, x, y, vx, vy, .9 * s, .45, FIRE, 1.8, FIRE_DK, 1.2, .6); this._smoke(3, x, y, vx, vy, .9 * s, 1, SMOKE_C, .5, FIRE); this._shards(9, x, y, vx, vy, 9 * k, .22 * k, 1.1, c, .8, ENAMEL, .3);
    const n = this._n(26); for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, w = i % 2, v = (w ? 13 : 8) * k, q = COL[(i + (a0 * 9 | 0)) % 4]; this._p(this._g, STREAK, x, y, .3, vx * .3 + Math.cos(a) * v, vy * .3 + Math.sin(a) * v, 0, .55 + .25 * r(), .12 * k, .04, 2.6, .07, q, 2.6, q, .9); }
    this._ring(x, y, .3 * s, 2.8 * s, .3, c2, 1.6, c);
    for (let i = 0; i < 5; i++) { const a = Math.PI * (.12 + .19 * i); this._p(this._d, 0, x + Math.cos(a) * .32, y + .5 + Math.sin(a) * .22, .6, Math.cos(a) * .7, -2.1 + Math.sin(a) * .3, 0, 2.1, .26, .22, .6, 0, ENAMEL, 1, i % 2 ? [.75, .10, .08] : ENAMEL, 1); } // canopy, drifting down
  }
  _yakit(x, y, s, vx, vy, c, c2) {
    const k = Math.sqrt(s), r = this.rng; this._flash(x, y, 3.4 * s, .16, WHITE, 2.4); this._glow(x, y, 2.4 * s, 4 * s, .5, FIRE, .7); this._puffs(9, x, y, vx, vy + 2, 1.25 * s, .7, FIRE, 2.2, FIRE_DK, 1.3, .8);
    const n = this._n(7); for (let i = 0; i < n; i++) this._smoke(1, x + (r() - .5) * s * .6, y + i * .45 * s, vx * .3, vy * .2 + 2 + i * .7, 1.1 * s, 1.5 + i * .12, [.014, .013, .016], .9, i < 2 ? FIRE : [.05, .042, .045]);
    this._shards(12, x, y, vx, vy, 12 * k, .28 * k, 1.3, FIRE, 1.4, STEEL, .8); this._embers(18, x, y, vx, vy, s * 1.2, .12 * k, 1.4); this._ring(x, y, .4 * s, 3.8 * s, .28, AMBER, 2, FIRE);
  }
  // ---- fifth voyage: darkness folds into a point, then rays break out; moths leave gold dust
  _golge(x, y, s, vx, vy, c, c2) {
    const k = Math.sqrt(s), r = this.rng, a0 = r() * TAU, n = this._n(16), NIGHT = [.018, .008, .045]; this._ring(x, y, 2.6 * s, .2 * s, .24, c, 1.6, c2);
    for (let i = 0; i < n; i++) { const a = (i + r()) / n * TAU, R = (1.5 + r()) * s, L = .22 + .08 * r(); this._p(this._g, STREAK, x + Math.cos(a) * R, y + Math.sin(a) * R, .3, -Math.cos(a) * R / L, -Math.sin(a) * R / L, 0, L, .10 * k, .05, 0, .09, c, 1.6, c2, 1.6); }
    this._smoke(5, x, y, vx, vy, 1.1 * s, 1.2, NIGHT, .92, c); this._flash(x, y, 2.2 * s, .3, c2, 1.8); for (let i = 0; i < 9; i++) { const a = a0 + i / 9 * TAU, v = (i % 3 ? 11 : 19) * k; this._p(this._g, STREAK, x, y, .4, Math.cos(a) * v, Math.sin(a) * v, 0, .5, .15 * k, .03, 2.2, .14, WHITE, 1.9, c2, 1.5); } this._ring(x, y, .2 * s, 3.2 * s, .5, c2, 1.2, c);
  }
  _toz(x, y, s, vx, vy, c, c2) {
    const k = Math.sqrt(s), r = this.rng, n = this._n(30), GOLD = [1, .68, .28]; this._flash(x, y, 2.2 * s, .16, GOLD, 1.7); this._glow(x, y, 1.6 * s, 3 * s, .6, GOLD, .5);
    for (let i = 0; i < n; i++) { const a = i * 2.39996, v = (1.5 + 7 * Math.sqrt(i / n)) * k; this._p(this._g, BUBBLE, x + Math.cos(a) * .3, y + Math.sin(a) * .3, .3, vx * .3 + Math.cos(a) * v, vy * .3 + Math.sin(a) * v + 1, 0, 1 + .8 * r(), .13 * k, .05, 2.4, 0, i % 3 ? GOLD : c2, 1.7, GOLD, .6); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .8; this._p(this._d, 0, x, y, .3, Math.cos(a) * 4 * k, Math.sin(a) * 4 * k, 1, 1.4, .30 * k, .1, 2, (i % 2 ? 1 : -1) * 4, GOLD, .7, [.62, .46, .26], 1); } this._ring(x, y, .3 * s, 2.4 * s, .45, GOLD, 1.3, c2);
  }
  _embers(n, x, y, vx, vy, R, s, life) {
    const r = this.rng; n = this._n(n);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, v = R * (1 + 6 * r());
      this._p(this._g, EMBER, x, y, .3, vx * .5 + Math.cos(a) * v, vy * .5 + Math.sin(a) * v, r() * 2, life * (.5 + .8 * r()), s * (.6 + .9 * r()), s * .3, 2.2, 0, AMBER, 2.6, EMBER_DK, 1.2);
    }
  }
  _big(x, y, s, vx, vy, c, c2, D) {
    // stage 0: contraction and first crack; stage 1: main blast; stage 2: secondaries; stage 3: afterglow
    const r = this.rng;
    this._delay = D;
    this._flash(x, y, 3.6 * s, .16, WHITE, 2.2);
    this._p(this._g, RING, x, y, .1, 0, 0, 0, .2, 3.4 * s, .6 * s, 0, .25 * s, c, 1.4, c2, 1);
    this._sparks(12, x, y, 0, 0, 12, .08, .35, c, 2.4);
    this._delay = D + .11;
    this._flash(x, y, 7.2 * s, .24, c, 3.0);
    this._glow(x, y, 5.5 * s, 8.5 * s, .85, c, .6);
    this._smoke(5, x, y, vx, vy, 2.0 * s, 1.9, SMOKE_C, .5, c);
    this._puffs(8, x, y, vx, vy, 2.1 * s, .95, c, 1.9, c2, 1.3, .7);
    this._puffs(5, x, y, vx, vy, 1.4 * s, .6, FIRE, 1.7, FIRE_DK, 1, .6, .7);
    this._ring(x, y, .6 * s, 7.4 * s, .62, c, 2.4, c2);
    this._sparks(44, x, y, 0, 0, 30 * Math.sqrt(s), .13, .62, c, 3.0);
    this._sparks(16, x, y, 0, 0, 22 * Math.sqrt(s), .10, .7, AMBER, 3.0);
    this._shards(20, x, y, vx, vy, 13 * Math.sqrt(s), .36, 1.7, c, 1.5, SHELL, 0);
    this._bubbles(12, x, y, vx, vy, 2 * s, .42, 1.8, c);
    this._plankton(30, x, y, vx, vy, 2.1 * s, .30, 2.2, c, 1.3);
    for (let i = 0; i < 5; i++) {
      this._delay = D + .2 + i * .085 + r() * .05;
      const a = i * 2.4 + r(), d = (.9 + r() * 1.3) * s, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d;
      this._flash(X, Y, 2.4 * s, .14, c2[0] + c2[1] + c2[2] > .5 ? c2 : c, 2.4);
      this._puffs(3, X, Y, 0, 0, .95 * s, .55, i & 1 ? FIRE : c, 1.7, i & 1 ? FIRE_DK : c2, 1.2, .6);
      this._sparks(7, X, Y, 0, 0, 15, .08, .4, i & 1 ? AMBER : c, 2.6);
    }
    this._delay = D + .3;
    this._ring(x, y, .8 * s, 8.5 * s, .8, c2, 2.6, c, .26, r() * 1.2 - .6);
    this._delay = 0;
  }
  _player(x, y, s, vx, vy, c, c2) {
    this._flash(x, y, 4.2 * s, .2, WHITE, 1.50);
    this._ring(x, y, .3 * s, 3.4 * s, .32, AMBER, 2.4, FIRE);
    this._sparks(20, x, y, 0, 0, 18, .085, .5, AMBER, 3.0);
    this._puffs(3, x, y, vx, vy, 1.0 * s, .5, AMBER, 1.8, FIRE_DK, 1.1, .6);
    this._shards(10, x, y, vx, vy, 9, .34, 1.7, AMBER, 1.2, ENAMEL, .25);
    this._shards(7, x, y, vx, vy, 11, .24, 1.6, AMBER, 1.6, BRASS, 1);
    this._delay = .17;
    this._flash(x, y, 5.6 * s, .20, c, 1.7);
    this._glow(x, y, 3.6 * s, 6 * s, .8, c, .38);
    this._puffs(6, x, y, vx, vy, 1.6 * s, .85, c, 1.6, c2, 1.2, .5);
    this._ring(x, y, .5 * s, 7.5 * s, .6, c, 2.2, c2);
    this._sparks(26, x, y, 0, 0, 24, .10, .6, c, 2.8);
    this._smoke(4, x, y, vx, vy, 1.3 * s, 1.7, SMOKE_C, .5, AMBER);
    this._bubbles(9, x, y, 0, 0, 1.6 * s, .32, 1.8, c);
    this._embers(18, x, y, 0, 0, 1.6 * s, .11, 1.9);
    this._plankton(22, x, y, 0, 0, 1.8 * s, .26, 2.3, c, 1.3);
    this._delay = 0;
  }
  _boss(x, y, s, vx, vy, c, c2) {
    const r = this.rng, R = 4.6 * s, T = 2.2;
    for (let i = 0; i < 15; i++) {                    // chain of ruptures that accelerates towards the end
      const u = i / 14, a = i * 2.39996 + r() * .6, d = R * Math.sqrt(.08 + .85 * r());
      const X = x + Math.cos(a) * d * 1.1, Y = y + Math.sin(a) * d * .8;
      this._delay = T * .94 * (1 - Math.pow(1 - u, 1.7)) * .98;
      const z = (.85 + .55 * r()) * Math.sqrt(s);
      if (i % 3 === 1) this._mech(X, Y, z, vx, vy, AMBER, FIRE); else this._bio(X, Y, z * 1.1, vx, vy, i & 1 ? c : c2, i & 1 ? c2 : c);
    }
    this._delay = .5;
    this._p(this._g, RAYS, x, y, .1, 0, 0, 0, 3.0, 11 * s, 14 * s, 0, 0, c, 1.6, c, 1);
    this._p(this._g, GLOW, x, y, .1, 0, 0, 0, 2.0, 3 * s, 6 * s, 0, 0, c, .5, c, 1);
    this._delay = T - .4;                              // everything is sucked in...
    for (let i = 0; i < 2; i++) this._p(this._g, RING, x, y, .1, 0, 0, 0, .42 - i * .08, (12 - 4 * i) * s, .4 * s, 0, .6 * s, c, 2, c2, 1);
    this._delay = T;                                   // ...and lets go
    this._flash(x, y, 17 * s, .4, WHITE, 3.6);
    this._flash(x, y, 13 * s, .55, c, 2.6);
    this._glow(x, y, 10 * s, 18 * s, 1.6, c, .75);
    this._ring(x, y, 1 * s, 17 * s, .95, c, 3.0, c2);
    this._smoke(9, x, y, 0, 0, 3.6 * s, 3.0, SMOKE_C, .45, c);
    this._puffs(11, x, y, 0, 0, 4.4 * s, 1.35, c, 2.0, c2, 1.3, .6);
    this._puffs(7, x, y, 0, 0, 3.0 * s, .95, AMBER, 1.9, FIRE_DK, 1.1, .6);
    this._sparks(110, x, y, 0, 0, 46 * Math.sqrt(s), .19, .95, c, 3.4);
    this._sparks(50, x, y, 0, 0, 34 * Math.sqrt(s), .15, 1.1, AMBER, 3.2);
    this._shards(46, x, y, 0, 0, 19 * Math.sqrt(s), .55 * Math.sqrt(s), 2.6, c, 1.6, SHELL, 0);
    this._shards(16, x, y, 0, 0, 16 * Math.sqrt(s), .4 * Math.sqrt(s), 2.4, FIRE, 1.8, BRASS, 1);
    this._bubbles(30, x, y, 0, 0, 5 * s, .62, 2.6, c);
    this._plankton(95, x, y, 0, 0, 5.2 * s, .38, 3.6, c, 1.5);
    this._plankton(30, x, y, 0, 0, 4.4 * s, .34, 3.2, c2, 1.7);
    this._delay = T + .06; this._ring(x, y, 1 * s, 24 * s, 1.25, c2, 4, c, .2, .32); this._delay = T + .14; this._ring(x, y, 1 * s, 19 * s, 1.3, c, 3.4, c2, .24, -.5);
    this._delay = T + .32; this._ring(x, y, 1 * s, 12 * s, 1.0, AMBER, 1.6, c);
    this._delay = 0;
  }

  /** kind 'bio'|'mech'|'player': size 1 fits a 1.7 unit enemy. 'big': size 1 = ~4 unit blast. 'boss': size 1 = ~10 unit boss; final burst comes 2.2 s after the call. */
  /** matte dust, no light of its own */
  dust(x, y, { size = 1, color = 0x9a6038 } = DEF) { toLin(C1, color); const c = [C1.r ?? C1[0], C1.g ?? C1[1], C1.b ?? C1[2]].map(v => v * .55); this._smoke(4, x, y, 0, 0, 1.5 * size, 1.1, c, .75, [0, 0, 0]); }
  explode(x, y, o = DEF) {
    const kind = o.kind || 'bio', s = o.size || 1, vx = o.vx || 0, vy = o.vy || 0;
    toLin(C1, o.color === undefined ? 0x66ffee : o.color);
    if (o.color2 === undefined || o.color2 === null) partner(C2, C1); else toLin(C2, o.color2);
    switch (kind) {
      case 'mech': this._mech(x, y, s, vx, vy, C1, C2); break;
      case 'havai': this._havai(x, y, s, vx, vy, C1, C2); break; case 'yakit': this._yakit(x, y, s, vx, vy, C1, C2); break; case 'golge': this._golge(x, y, s, vx, vy, C1, C2); break; case 'toz': this._toz(x, y, s, vx, vy, C1, C2); break;
      case 'kagit': this._kagit(x, y, s, vx, vy, C1, C2); break; case 'murekkep': this._ink(x, y, s, vx, vy, C1, C2); break; case 'cark': this._cark(x, y, s, vx, vy, C1, C2); break;
      case 'big': this._big(x, y, s, vx, vy, C1, C2, 0); break;
      case 'player': this._player(x, y, s, vx, vy, C1, C2); break;
      case 'boss': this._boss(x, y, s, vx, vy, C1, C2); break;
      default: this._bio(x, y, s, vx, vy, C1, C2);
    }
  }
  /** angle: direction the sparks fly to; spread in radians */
  spark(x, y, angle, { color = 0xffffff, count = 6, speed = 12, spread = 1.1 } = DEF) {
    toLin(K, color);
    this._p(this._g, FLASH, x, y, .4, 0, 0, 0, .1, .45, .75, 0, this.rng() * TAU, K, 2.0, K, 1);
    this._sparks(count, x, y, 0, 0, speed, .06, .26, K, 2.6, angle, spread, .3);
  }
  muzzle(x, y, angle, color = 0x9ffff0, size = 1) {
    toLin(K, color); const ca = Math.cos(angle), sa = Math.sin(angle), g = this._g;
    this._p(g, FLASH, x, y, .3, ca * 3, sa * 3, 0, .075, .42 * size, .62 * size, 0, this.rng() * TAU, K, 1.7, K, 1);
    this._p(g, STREAK, x + ca * .55 * size, y + sa * .55 * size, .3, ca * 14, sa * 14, 0, .07, .17 * size, .05, 2, .05, K, 2.2, K, 1);
    if (this.quality > 0) this._sparks(1.4, x, y, 0, 0, 9, .04, .16, K, 2, angle, 1.2, .3);
  }
  ring(x, y, { color = 0x66ffee, size = 3, duration = .5 } = DEF) {
    toLin(K, color); partner(K2, K); this._ring(x, y, size * .1, size, duration, K, 1.8, K2);
  }
  /** engine or bullet wake; call every frame or two */
  trail(x, y, vx, vy, color = 0x66ffee, size = .3, life = .35) {
    toLin(K, color);
    // bridge the gap to the previous puff of the same wake, so a fast ship leaves a ribbon and not a dotted line
    const W = this._wake || (this._wake = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, t: -9 }))); let b = null, bd = 2.4, old = W[0];
    for (const w of W) { if (w.t < old.t) old = w; const d = Math.hypot(x - w.x, y - w.y); if (this.time - w.t < .09 && w.t <= this.time && d < bd) { bd = d; b = w; } }
    if (b && bd > size * .5) { const n = Math.min(3, Math.floor(bd / (size * .5))); for (let i = 1; i <= n; i++) { const f = i / (n + 1); this._p(this._g, TRAIL, x + (b.x - x) * f, y + (b.y - y) * f + vy * f * (this.time - b.t), -.2, vx, vy, 0, life * (1 - .1 * f), size * (1 - .1 * f), size * .15, 1.5, .03, K, .55, K, 1); } }
    b = b || old; b.x = x; b.y = y; b.t = this.time;
    this._p(this._g, TRAIL, x, y, -.2, vx, vy, 0, life, size, size * .15, 1.5, .03, K, .7, K, 1);
  }
  /** one drifting speck of plankton light */
  mote(x, y, color = 0x66ffee) {
    const r = this.rng; toLin(K, color);
    this._p(this._g, PLANKTON, x, y, .1, (r() - .5) * 1.6, (r() - .5) * 1.6, 0, 1.1 + r() * 1.2, .16 + r() * .16, .08, 1, 0, K, 1.2, K, 1);
  }

  /** Call every frame while the beam lives, before update(). width: laser = visible beam, tractor = far end of the cone (x0,y0 is the source), warn = danger band. */
  beam(id, o) {
    let b = null, free = null;
    for (let i = 0; i < MAX_BEAMS; i++) { const q = this._beams[i]; if (q.on) { if (q.id === id) { b = q; break; } } else if (!free) free = q; }
    if (!b) { b = free; if (!b) return; b.on = true; b.id = id; b.born = this.time; }
    if (b.off > 0) { b.off = 0; b.born = this.time; }
    b.seen = this._frame;
    b.x0 = o.x0; b.y0 = o.y0; b.x1 = o.x1; b.y1 = o.y1; b.w = o.width === undefined ? 1 : o.width;
    b.k = BEAM_KIND[o.kind] || 0; b.a = o.alpha === undefined ? 1 : o.alpha;
    toLin(K, o.color === undefined ? (b.k === 1 ? 0xffb347 : 0x66ffee) : o.color); b.r = K[0]; b.g = K[1]; b.b = K[2];
  }

  update(t, dt) {
    this.time += dt; this._u.uTime.value = this.time; this._u.uFlow.value = this.flow;
    this._frame++;
    this._d.flush(this.time); this._s.flush(this.time); this._g.flush(this.time);
    const D = this._bdata; let n = 0;
    for (let i = 0; i < MAX_BEAMS; i++) {
      const b = this._beams[i]; if (!b.on) continue;
      let k = 1;
      if (b.seen < this._frame - 1) { b.off += dt / .09; k = 1 - b.off; if (k <= 0) { b.on = false; b.id = null; b.off = 0; continue; } }
      const o = n++ * 12;
      D[o] = b.x0; D[o + 1] = b.y0; D[o + 2] = b.x1; D[o + 3] = b.y1;
      D[o + 4] = b.w * (b.k === 0 ? .25 + .75 * k : 1); D[o + 5] = b.k; D[o + 6] = b.a * k; D[o + 7] = b.seed;
      D[o + 8] = b.r; D[o + 9] = b.g; D[o + 10] = b.b; D[o + 11] = this.time - b.born + 1 / 60;
    }
    this._bgeo.instanceCount = n; this._bmesh.visible = n > 0;
    if (n) this._bbuf.needsUpdate = true;
  }
  clear() {
    this._d.clear(); this._s.clear(); this._g.clear();
    for (const b of this._beams) { b.on = false; b.id = null; b.off = 0; b.seen = -9; }
    this._bmesh.visible = false; this._bgeo.instanceCount = 0;
    this.time = 0; this._frame = 0; this._delay = 0; this.rng = mulberry(1337); this._u.uTime.value = 0;
  }
  dispose() {
    this._d.dispose(); this._s.dispose(); this._g.dispose();
    this.scene.remove(this._bmesh); this._bgeo.dispose();
    this._mat.dispose(); this._dmat.dispose(); this._bmat.dispose(); releaseNoise();
  }
}

// ------------------------------------------------------------------ bullets
const BULLETS = { igne: 0, yelpaze: 1, mizrak: 2, gudum: 3, p2: 4, simsek: 5, hilal: 6, fisek: 7, inci: 10, damla: 11, halka: 12, dikende: 13, kor: 14, yildizcik: 15, buyuk: 16 };
const BULLET_VS = /* glsl */`
in vec4 iA; in vec4 iB;                         // x, y, angle, scale | kind, age, hue, seed
out vec2 vP, vN; out vec3 vR; out vec2 vI; flat out int vK;
vec3 hsv(vec3 c){ vec3 p = abs(fract(c.xxx + vec3(1.0, 2.0/3.0, 1.0/3.0))*6.0 - 3.0); return c.z*mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), c.y); }
void main(){
  int k = int(iB.x + 0.5); vK = k;
  vec4 b; vec2 h;                               // b: xmin, xmax, half height (local units incl. halo) | h: hue, saturation (display values, linearised below)
  if(k == 0){ b = vec4(-1.15, 0.78, 0.30, 0.0); h = vec2(0.475, 0.80); }
  else if(k == 1){ b = vec4(-0.62, 0.55, 0.45, 0.0); h = vec2(0.42, 0.66); }
  else if(k == 2){ b = vec4(-2.0, 1.55, 0.42, 0.0); h = vec2(0.52, 0.72); }
  else if(k == 3){ b = vec4(-0.85, 0.50, 0.50, 0.0); h = vec2(0.36, 0.72); }
  else if(k == 4){ b = vec4(-1.15, 0.78, 0.30, 0.0); h = vec2(0.585, 0.62); }
  else if(k == 5){ b = vec4(-1.20, 0.75, 0.42, 0.0); h = vec2(0.515, 0.62); }
  else if(k == 6){ b = vec4(-1.15, 1.15, 1.15, 0.0); h = vec2(0.44, 0.72); }
  else if(k == 7){ b = vec4(-1.30, 0.70, 0.45, 0.0); h = vec2(0.455, 0.66); }
  else if(k == 10){ b = vec4(-0.66, 0.66, 0.66, 0.0); h = vec2(0.90, 0.88); }
  else if(k == 11){ b = vec4(-0.98, 0.66, 0.60, 0.0); h = vec2(0.865, 0.78); }
  else if(k == 12){ b = vec4(-0.80, 0.80, 0.80, 0.0); h = vec2(0.985, 0.86); }
  else if(k == 13){ b = vec4(-1.05, 1.08, 0.50, 0.0); h = vec2(0.975, 0.92); }
  else if(k == 14){ b = vec4(-1.00, 0.68, 0.64, 0.0); h = vec2(0.012, 0.95); }
  else if(k == 15){ b = vec4(-0.76, 0.76, 0.76, 0.0); h = vec2(0.935, 0.80); }
  else { b = vec4(-1.35, 1.35, 1.35, 0.0); h = vec2(0.845, 0.86); }
  vec2 p = vec2(mix(b.x, b.y, position.x*0.5 + 0.5), position.y*b.z);
  vP = p; vN = position.xy; vI = vec2(iB.y, 0.0);
  vR = pow(hsv(vec3(h.x + iB.z, h.y*(1.0 - iB.w), 1.0)), vec3(2.2));
  float pop = 1.0 + (k >= 10 ? 0.75 : 0.0)*exp(-iB.y*16.0);
  float an = k == 10 || k == 12 || k == 16 ? 0.0 : iA.z;      // round kinds stay upright so their glint does too
  float c = cos(an), s = sin(an);
  p = mat2(c, s, -s, c)*p*iA.w*pop*(k >= 10 ? 1.34 : 1.18);
  gl_Position = projectionMatrix*viewMatrix*vec4(iA.xy + p, 0.0, 1.0);
}`;
const BULLET_FS = /* glsl */`
precision highp float; precision highp int;
in vec2 vP, vN; in vec3 vR; in vec2 vI; flat in int vK; out vec4 o;
uniform sampler2D tN; uniform float uTime;
float gs(float x){ return exp(-x*x); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
// round cone along x: circle ra at 0, circle rb at x = h
float cone(vec2 p, float ra, float rb, float h){
  vec2 q = vec2(abs(p.y), p.x); float b = (ra - rb)/h, a = sqrt(1.0 - b*b), k = dot(q, vec2(-b, a));
  if(k < 0.0) return length(q) - ra;
  if(k > a*h) return length(q - vec2(0.0, h)) - rb;
  return dot(q, vec2(a, b)) - ra;
}
float vesica(vec2 p, float L, float w){       // half length L, half width w, along x
  p = abs(p); float R = (L*L + w*w)/(2.0*w), d = R - w;
  return (p.x - L)*d > p.y*L ? length(p - vec2(L, 0.0)) : length(p + vec2(0.0, d)) - R;
}
float star5(vec2 p, float r, float rf){
  const vec2 k1 = vec2(0.809016994, -0.587785252); const vec2 k2 = vec2(-0.809016994, -0.587785252);
  p.x = abs(p.x); p -= 2.0*max(dot(k1, p), 0.0)*k1; p -= 2.0*max(dot(k2, p), 0.0)*k2; p.x = abs(p.x); p.y -= r;
  vec2 ba = rf*vec2(-k1.y, k1.x) - vec2(0.0, 1.0); float h = clamp(dot(p, ba)/dot(ba, ba), 0.0, r);
  return length(p - ba*h)*sign(p.y*ba.x - p.x*ba.y);
}
void main(){
  vec2 p = vP; float age = vI.x, seed = vI.y, t = uTime;
  vec3 rim = vR; float m = max(rim.r, max(rim.g, rim.b)); vec3 hot = mix(m*pow(rim/m + 1e-4, vec3(0.30)), vec3(m), vK < 10 ? 0.6 : 0.45);
  vec2 ed = 1.0 - smoothstep(0.45, 1.0, abs(vN)); float edge = ed.x*ed.y;   // halo window, hides the quad
  if(vK < 10){                                  // ---- player: slim, additive, no outline
    vec3 c = vec3(0.0); float a = 0.0;
    if(vK == 0 || vK == 4){
      float w = vK == 0 ? 0.070 : 0.082;
      float d = vesica(p - vec2(0.05, 0.0), 0.60, w), aa = fwidth(d);
      float body = 1.0 - smoothstep(-aa, aa, d);
      float core = 1.0 - smoothstep(-aa, aa, vesica(p - vec2(0.12, 0.0), 0.42, w*0.52));
      float x = clamp((p.x + 1.15)/1.2, 0.0, 1.0);
      float tail = exp(-abs(p.y)*(16.0 + 22.0*(1.0 - x)))*x*x*(1.0 - smoothstep(0.05, 0.6, p.x));
      if(vK == 4) tail = (gs((abs(p.y) - 0.085*(1.0 - x))*30.0))*x*x*0.9*(1.0 - smoothstep(0.0, 0.4, p.x));
      c = rim*(body*1.7 + tail*0.95 + exp(-max(d, 0.0)*15.0)*0.30) + hot*core*2.2;
      a = body*0.85;
    } else if(vK == 1){
      vec2 q = p; q.x += q.y*q.y*1.5;            // swept petal
      float d = vesica(q - vec2(0.02, 0.0), 0.36, 0.17), aa = fwidth(d);
      float body = 1.0 - smoothstep(-aa, aa, d);
      float vein = gs(p.y*34.0)*smoothstep(-0.3, 0.2, p.x);
      float g = smoothstep(-0.32, 0.36, p.x);
      c = rim*body*(0.55 + 1.5*g) + hot*body*(vein*1.5 + smoothstep(0.02, 0.10, -d)*g*g*1.7)
        + rim*exp(-max(d, 0.0)*11.0)*0.30 + rim*gs(p.y*9.0)*smoothstep(-0.62, -0.1, p.x)*(1.0 - body)*0.35*(1.0 - step(0.1, p.x));
      a = body*0.85;
    } else if(vK == 2){
      float head = vesica(p - vec2(0.95, 0.0), 0.50, 0.17);
      float barb = vesica(rot(0.0)*(p - vec2(0.62, 0.0)), 0.16, 0.26);
      float shaft = cone((p - vec2(0.7, 0.0))*vec2(-1.0, 1.0), 0.070, 0.012, 1.9);
      float d = min(min(head, shaft), max(barb, p.x - 0.70)), aa = fwidth(d);
      float body = 1.0 - smoothstep(-aa, aa, d);
      float core = 1.0 - smoothstep(-aa, aa, min(vesica(p - vec2(0.98, 0.0), 0.36, 0.085), shaft + 0.035));
      float ph = p.x*9.0 - t*30.0, en = smoothstep(-1.9, -0.6, p.x)*(1.0 - smoothstep(0.1, 0.7, p.x));
      float hx = gs((p.y - sin(ph)*0.15)*26.0)*(0.6 + 0.4*cos(ph)) + gs((p.y + sin(ph)*0.15)*26.0)*(0.6 - 0.4*cos(ph));
      c = rim*(body*1.7 + hx*en*1.2 + exp(-max(d, 0.0)*11.0)*0.34) + hot*core*2.6;
      a = body*0.9;
    } else if(vK == 5){                            // lightning: a jagged spark that redraws itself
      float x = clamp((p.x + 1.1)/1.6, 0.0, 1.0), q = floor(t*28.0)*3.1 + seed*17.0;
      float z = (abs(fract(p.x*2.1 + q) - 0.5)*4.0 - 1.0)*0.13*(1.0 - x*x) + (abs(fract(p.x*5.3 - q) - 0.5)*4.0 - 1.0)*0.05;
      float l = abs(p.y - z), on = x*(1.0 - smoothstep(0.45, 0.62, p.x));
      float tip = length((p - vec2(0.42, 0.0))*vec2(0.7, 1.0));
      c = hot*(gs(l*30.0)*2.4*on + gs(tip*8.5)*2.4) + rim*(exp(-l*13.0)*1.0*on + exp(-tip*7.0)*0.8);
      a = clamp(gs(l*22.0)*on + gs(tip*8.0), 0.0, 1.0)*0.85;
    } else if(vK == 6){                            // moon blade, spinning
      vec2 q = rot(t*17.0 + seed*6.28)*p; float r = length(q);
      float d = max(r - 0.72, 0.60 - length(q - vec2(0.30, 0.0))), aa = fwidth(d);
      float body = 1.0 - smoothstep(-aa, aa, d), ang = atan(p.y, p.x) + t*17.0;
      c = rim*(body*1.5 + exp(-max(d, 0.0)*12.0)*0.35 + gs((r - 0.66)*9.0)*0.10) + hot*body*smoothstep(0.02, 0.13, -d)*1.8 + hot*gs((r - 0.70)*28.0)*body*1.2;
      a = body*0.85;
    } else if(vK == 7){                            // firework rocket
      float d = cone((p - vec2(0.36, 0.0))*vec2(-1.0, 1.0), 0.13, 0.085, 0.42), aa = fwidth(d);
      float body = 1.0 - smoothstep(-aa, aa, d), band = smoothstep(0.35, 0.65, sin(p.x*24.0));
      float x = clamp((p.x + 1.25)/1.25, 0.0, 1.0), n = 0.75 + 0.25*sin(t*70.0 + seed*9.0 + p.x*14.0);
      float fl = exp(-abs(p.y)*(7.0 + 15.0*(1.0 - x)))*x*x*(1.0 - smoothstep(-0.12, 0.0, p.x))*n;
      c = rim*body*(1.0 + band) + hot*body*smoothstep(0.03, 0.10, -d)*1.5 + mix(rim, vec3(1.0, 0.85, 0.35), 0.65)*fl*2.6 + rim*exp(-max(d, 0.0)*11.0)*0.35;
      a = body*0.9;
    } else {
      float fl = 0.55 + 0.45*sin(t*62.0 + seed*20.0);
      float d = length(p*vec2(0.85, 1.0)) - 0.125, aa = fwidth(d);
      float body = 1.0 - smoothstep(-aa, aa, d);
      vec2 q = vec2(p.x + 0.06, abs(p.y) - 0.05); q = rot(0.95 + 0.4*fl)*q;
      float wing = vesica(q - vec2(-0.02, 0.0) - vec2(0.17, 0.0), 0.19, 0.075), wa = fwidth(wing);
      float wg = 1.0 - smoothstep(-wa, wa, wing), we = gs(wing*38.0);
      float x = clamp((p.x + 0.85)/0.85, 0.0, 1.0);
      float tail = gs((p.y - sin(p.x*9.0 + t*16.0)*0.05*(1.0 - x))*(11.0 + 16.0*(1.0 - x)))*x*x*(1.0 - step(0.0, p.x));
      c = hot*body*2.7 + rim*(exp(-max(d, 0.0)*8.5)*0.75 + tail*0.95 + body) + mix(rim, vec3(0.6, 1.0, 0.95), 0.6)*(wg*0.30 + we*0.65*step(d, 1.0));
      a = body*0.85 + wg*0.15;
    }
    c += rim*exp(-age*22.0)*a*1.6;
    float a2 = max(a, 0.60*smoothstep(0.04, 0.55, max(c.r, max(c.g, c.b))));   // a touch of cover keeps them visible on ice
    o = vec4(c, a2)*max(edge, a); return;
  }
  // ---- enemy: hot core, saturated rim, crisp dark outline, soft halo
  float soft = 0.085, d, coreD, out1 = 0.070, rimW = 0.11, extra = 0.0, dark = 0.0;
  if(vK == 10){
    d = length(p) - 0.27; coreD = length(p) - 0.125;
  } else if(vK == 11){
    vec2 q = (p - vec2(0.14, 0.0))*vec2(-1.0, 1.0);
    d = cone(q, 0.225, 0.015, 0.72); coreD = cone(q, 0.140, 0.010, 0.46);
   
  } else if(vK == 12){
    float r = length(p), an = atan(p.y, p.x) - t*3.4 - seed*6.28;
    float th = 0.075 + 0.030*cos(an*3.0);
    d = abs(r - 0.35) - th; coreD = abs(r - 0.35) - th*0.26;
  } else if(vK == 13){
    float a = vesica(p - vec2(0.10, 0.0), 0.68, 0.115);
    vec2 q = vec2(p.x + 0.34, abs(p.y)); q = rot(-2.62)*q;
    float b = vesica(q - vec2(0.13, 0.0), 0.20, 0.052);
    d = min(a, b); coreD = vesica(p - vec2(0.22, 0.0), 0.40, 0.036);
   
  } else if(vK == 14){
    vec2 np = vec2(p.x*0.20 + t*0.42, p.y*0.30 + seed);
    float n = textureLod(tN, np, 0.0).r - 0.5, n2 = textureLod(tN, np*2.1 + 0.37, 0.0).r - 0.5;
    vec2 q = (p - vec2(0.10, 0.0))*vec2(-1.0, 1.0); float k = smoothstep(-0.05, 0.6, q.x);
    q.y += (n*0.42 + n2*0.24)*k;
    d = cone(q, 0.235, 0.025, 0.66) + (n + n2*0.5)*0.10*(0.35 + k); coreD = length((p - vec2(0.12, 0.0))*vec2(0.8, 1.0)) - 0.10; soft = 0.15;
   
  } else if(vK == 15){
    vec2 q = rot(t*2.6 + seed*6.28)*p;
    d = star5(q, 0.36, 0.46) - 0.045; coreD = star5(q, 0.15, 0.50) - 0.012;
  } else {
    float r = length(p); vec2 q = rot(-t*0.8 + r*2.4)*p;
    vec4 n = textureLod(tN, q*0.33 + seed, 0.0);
    d = r - 0.72; coreD = r - 0.30 - (n.r - 0.5)*0.30; rimW = 0.17; out1 = 0.090;
    float an = atan(p.y, p.x);
    float sw = textureLod(tN, vec2(an*0.15915*2.0 + r*0.9 - t*0.16, r*0.35 - t*0.10 + seed), 0.0).a;   // whirlpool filaments
    dark = smoothstep(0.26, 0.50, r)*(1.0 - smoothstep(0.58, 0.67, r))*(0.92 - 1.1*smoothstep(0.45, 0.85, sw));
    float a3 = an*0.95493 + t*0.9; vec2 g = vec2((fract(a3) - 0.5)*1.0472*r, r - 0.53);
    extra = gs(length(g)*21.0)*1.7 + gs((r - 0.53)*16.0)*smoothstep(0.55, 0.0, fract(a3) - 0.5)*step(0.5, fract(a3))*0.35;
    coreD = r - 0.20 - (n.r - 0.5)*0.22; soft = 0.20;
  }
  float aa = max(fwidth(d), 1e-4);
  float body = 1.0 - smoothstep(-aa*0.5, aa, d);
  float ca = max(fwidth(coreD), 1e-4);
  float core = 1.0 - smoothstep(-0.02 - ca, ca + soft, coreD);
  float shell = smoothstep(-rimW*1.35, 0.0, d);                // 0 inside .. 1 at the edge
  float ring = 1.0 - smoothstep(out1 - aa, out1 + aa, d);      // dark outline
  if(vK == 11 || vK == 15) hot = mix(hot, vec3(m), 0.55);
  float od = max(d - out1, 0.0);
  float fade = edge;
  float puls = 0.90 + 0.10*sin(t*9.0 + seed*30.0);
  vec3 inside = rim*(0.55 + 0.95*shell)*(1.0 - dark) + (hot*core*core*2.3 + rim*core*0.8)*puls + hot*extra;
  if(vK == 10) inside += hot*smoothstep(0.065, 0.02, length(p - vec2(-0.095, 0.14)))*0.9;
  inside += hot*exp(-age*14.0)*1.2;
  float halo = exp(-od*8.5)*0.34*puls;
  float shadow = exp(-od*8.0)*0.50;
  vec3 c = inside*body + (1.0 - body)*(rim*halo*fade*(1.0 - ring) + vec3(0.004, 0.002, 0.014)*ring);
  float a = max(body, max(ring*0.94, shadow*fade));
  o = vec4(c, a);
}`;

class BulletLayer {
  constructor(scene, mat, cap, order) {
    this.cap = cap; this.n = 0; this.data = new Float32Array(cap * 8);
    this.buf = new THREE.InstancedInterleavedBuffer(this.data, 8, 1); this.buf.setUsage(THREE.DynamicDrawUsage);
    this.geo = quadGeo();
    this.geo.setAttribute('iA', new THREE.InterleavedBufferAttribute(this.buf, 4, 0));
    this.geo.setAttribute('iB', new THREE.InterleavedBufferAttribute(this.buf, 4, 4));
    this.mesh = new THREE.Mesh(this.geo, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; this.mesh.visible = false;
    this.range = { start: 0, count: 0 }; this.scene = scene; scene.add(this.mesh);
  }
  end() {
    this.geo.instanceCount = this.n; this.mesh.visible = this.n > 0;
    if (!this.n) return;
    this.range.start = 0; this.range.count = this.n * 8;
    const r = this.buf.updateRanges; r.length = 0; r.push(this.range); this.buf.needsUpdate = true;
  }
  dispose() { this.scene.remove(this.mesh); this.geo.dispose(); }
}

export class BulletRenderer {
  constructor(scene, { quality = 2 } = {}) {
    this.quality = quality;
    this._u = { uTime: { value: 0 }, tN: { value: acquireNoise() } };
    this._mat = new THREE.ShaderMaterial({ ...BLEND, uniforms: this._u, vertexShader: BULLET_VS, fragmentShader: BULLET_FS });
    this._pl = new BulletLayer(scene, this._mat, 400, 15);
    this._en = new BulletLayer(scene, this._mat, 1500, 30);      // above every explosion and beam
  }
  setQuality(q) { this.quality = q; }
  begin(t) { this._u.uTime.value = t % 3600; this._pl.n = 0; this._en.n = 0; }
  /** angle = atan2(vy, vx); age in seconds (drives the spawn pop); hue = colour shift in turns, 0 = the kind's own colour */
  draw(kind, x, y, angle = 0, scale = 1, age = 1, hue = 0, pale = 0) {
    const k = BULLETS[kind]; if (k === undefined) return;
    const L = k < 10 ? this._pl : this._en; if (L.n >= L.cap) return;
    const i = L.n++, o = i * 8, d = L.data;
    d[o] = x; d[o + 1] = y; d[o + 2] = angle; d[o + 3] = scale;
    d[o + 4] = k; d[o + 5] = age; d[o + 6] = hue; d[o + 7] = pale;
  }
  end() { this._pl.end(); this._en.end(); }
  dispose() { this._pl.dispose(); this._en.dispose(); this._mat.dispose(); releaseNoise(); }
}
