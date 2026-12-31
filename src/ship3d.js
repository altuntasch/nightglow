// The lantern-ship. Nose +Y, top +Z, about 2 units wide. Built once per livery from src/bosses/kit.js.
import * as THREE from 'three';
import { Geo, mat, tint, mixM, curve1, clamp, lerp, sstep, damp, TAU, bake, makeUniforms, surface, coreMaterial, haloMaterial, quad, releaseNoise } from './bosses/kit.js';

const LIVERY = [
  { white: 0xeae6dc, trim: 0x0f7f92, metal: 0xcf9048, glow: 0x27ffe0, lamp: 0xff8f1c, lampHot: 0xffe6a8, wood: 0x8a4f28, dark: 0x11202c, plume: 0x38e8ff },
  { white: 0xeae2dc, trim: 0xe0352c, metal: 0xd9805f, glow: 0xff5a48, lamp: 0xff6a3a, lampHot: 0xffd9b0, wood: 0x7a3428, dark: 0x2a1218, plume: 0xff7a50 },
  { white: 0xb4b9b6, trim: 0x4d9fe0, metal: 0xa8895c, glow: 0x5ab4ff, lamp: 0xffc870, lampHot: 0xfff0cc, wood: 0x6b5a48, dark: 0x18222c, plume: 0x70b8ff },
];

// Finished hull geometry per livery and detail level. Wings and captured ships are created in the middle of play, so only the
// first ship of a kind pays for modelling and baking; the buffers are shared and stay alive.
const HULLS = new Map();

/** paint: {id, look} from yard.js replaces the livery's colours */
export function createShip({ quality = 2, livery = 0, paint = null } = {}) {
  const L = paint && paint.id ? paint.look : LIVERY[livery] || LIVERY[0], worn = livery === 2, lod = quality >= 2 ? 1 : quality === 1 ? .8 : .6, N = k => Math.max(3, Math.round(k * lod));
  const W = mat(L.white, { r: worn ? .55 : .3, d: 1 }), T = mat(L.trim, { r: .3, m: .15, d: 1 }), B = mat(L.metal, { m: 1, r: .26, d: 2 }), Bd = mat(L.metal, { m: 1, r: .42, d: 2 }), K = mat(L.dark, { r: .45, m: .5, d: 1 }), G = mat(L.glow, { e: 2.6, r: .3 }), G2 = mat(L.glow, { e: 1.5, r: .4, g: 1 }), Wd = mat(L.wood, { r: .45, d: 8 }), Hot = mat(L.plume, { e: 5, r: .4 });
  const Hl = mat(L.lamp, { e: 1.15, r: .35, m: .3 }); const WE = mixM(W, B, .32), edge = tint(WE, { r: .3, d: 1 });

  // ---------------- hull form
  const hw = curve1([[-.98, .16], [-.8, .235], [-.4, .3], [0, .315], [.4, .265], [.8, .145], [1.1, .045], [1.22, .008]]);
  const top = curve1([[-.98, .1], [-.5, .15], [0, .165], [.6, .15], [1.22, .13]]), keel = curve1([[-.98, .1], [-.5, .2], [0, .25], [.6, .2], [1.22, .01]]);
  const sgp = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);
  const hull = (y, a, q, k = 1) => { const s = Math.sin(a), c = Math.cos(a), w = hw(y) * k; q[0] = w * sgp(s, .8); q[1] = y; q[2] = c > 0 ? top(y) * k * Math.pow(c, .72) : -keel(y) * k * Math.pow(-c, 1.15); return q; };
  const key = Math.min(quality, 2) + '/' + (paint && paint.id || livery); let H = HULLS.get(key); if (!H) {
  const body = new Geo();
  body.surf(N(18), N(20), (u, v, q) => hull(lerp(-.98, 1.22, u), v * TAU, q, .975), K, { cv: 1 });
  body.do(g => { g.tr(0, -.98, .0).rx(Math.PI / 2); g.lathe([[.0, .03, Bd], [.13, .03], [.15, .0], [.17, -.03]], N(16), Bd); }); // transom
  // enamel strakes, port and starboard
  const mk = body.mark(), rows = [[.60, 1.02], [1.08, 1.58], [1.64, 2.2]], cuts = [[-.93, -.52], [-.49, -.06], [-.03, .42], [.45, .84], [.87, 1.19]];
  cuts.forEach(([a, b], i) => rows.forEach(([c, d], j) => { const M = j === 1 && i !== 2 ? (i === 4 ? T : W) : j === 1 ? T : W; body.patch((s, t, q) => hull(s, t, q), a, b, c, d, { lite: 1, nu: 2, nv: 1, h: .017, b: .07, bv: .1, M, E: edge }); }));
  // brass sheer rail following the gunwale
  body.tube((s, q) => { hull(lerp(-.9, 1.2, s), .54, q, 1.02); q[2] += .012; return q; }, s => .0125 * (1 - .4 * s), N(26), 5, B);
  // glowing waterline
  body.tube((s, q) => hull(lerp(-.88, 1.05, s), 1.61, q, 1.01), .0095, N(20), 4, (s) => tint(G2, { ph: s }));
  // forward cannon in the shoulder of the hull
  body.do(g => { g.tr(.335, .3, -.015).rx(-Math.PI / 2); g.lathe([[.0, -.16, K], [.045, -.13], [.052, 0], [.052, .1], [.04, .12, B], [.044, .135], [.044, .16], [.03, .175], [.026, .33], [.038, .345], [.038, .39], [.024, .39], [.02, .33, G], [.0, .33]], N(10), B); });
  // ---------------- engine nacelles
  body.do(g => {
    g.tr(.285, -.52, .02).rx(Math.PI / 2); const n = N(14); // local +Z points to -Y (aft)
    g.lathe([[.0, -.5, B], [.022, -.46], [.05, -.38, W], [.085, -.25], [.107, -.08], [.112, .04], [.112, .05, Bd], [.12, .055], [.12, .085], [.108, .09], [.106, .095, T], [.112, .1], [.112, .2], [.108, .205, B], [.12, .21], [.12, .24], [.1, .25, K], [.092, .28], [.09, .3, B], [.1, .32], [.118, .4], [.128, .47], [.122, .475], [.108, .42, Bd], [.085, .35], [.07, .31, Hot], [.0, .3]], n, B);
    for (let i = 0; i < 9; i++) g.do(h => { h.rz(i / 9 * TAU); h.tr(.106, 0, .33).ry(.21).box(.012, .02, .12, .004, B); }); // nozzle vanes
    g.do(h => h.tr(0, .115, -.12).box(.035, .02, .2, .006, G2)); // intake slit on top (local +Y is up)
  });
  const FV = [0, .15, .3, .45, .54, .56, .7, .79, .81, .84, .86, 1].map(x => x);
  // canted sail fins on the nacelles
  body.do(g => { g.tr(.31, -.62, .1).ry(.42).rx(0); const f = (c, h, q) => { const x = Math.pow(h, .9); q[1] = lerp(.24 - .44 * x, -.2 - .3 * x + .1 * Math.sin(Math.PI * h), c); q[2] = h * .33; q[0] = .02 * Math.sin(Math.PI * clamp(c)) * (1 - h * .7) + h * h * .05; return q; }; g.surf(N(8), N(6), (u, v, q) => f(u, v, q), (u, v) => v > .8 && v < .85 ? B : v > .55 && v < .8 ? T : W, { up: [1, 0, 0], vs: FV }); g.surf(N(8), N(6), (u, v, q) => { f(u, v, q); q[0] = -q[0] + 2 * v * v * .05; }, (u, v) => v > .8 && v < .85 ? B : v > .55 && v < .8 ? T : W, { up: [-1, 0, 0], vs: FV }); g.tube((s, q) => f(0, s, q), s => .011 * (1 - .4 * s), N(8), 5, B); g.tube((s, q) => f(1, .1 + s * .9, q), .006, N(6), 4, G2); });
  body.mirror(mk);
  // ---------------- deck: teak planks, brass coaming, hatches
  body.patch((s, t, q) => { hull(s, t, q); q[2] += .002; }, .3, 1.0, -.5, .5, { nu: 5, nv: 5, h: .012, b: .05, M: Wd, E: B });
  for (let i = -2; i <= 2; i++) body.tube((s, q) => { hull(lerp(.33, .97 - Math.abs(i) * .04, s), i * .17, q); q[2] += .013; return q; }, .003, N(8), 3, tint(K, { c: 0x241208 }));
  body.patch((s, t, q) => hull(s, t, q), -.9, -.36, -.52, .52, { nu: 4, nv: 4, h: .02, b: .07, M: W, E: edge });
  for (let i = 0; i < 4; i++) body.patch((s, t, q) => { hull(s, t, q); q[2] += .02; }, -.82 + i * .1, -.76 + i * .1, -.3, .3, { lite: 1, nu: 1, nv: 1, h: .012, b: .2, M: i === 3 ? T : K, E: i === 3 ? T : B });
  body.tube((s, q) => { q[0] = 0; q[1] = lerp(.95, 1.52, s); q[2] = .115 + s * .02; return q; }, s => .024 * (1 - s * .75), N(8), 6, B); // bowsprit
  body.ball(0, 1.535, .136, .022, .03, .022, G, 5, 7);
  for (const y of [1.08, 1.26]) body.do(g => g.tr(0, y, .122).rx(Math.PI / 2).torus(.028, .008, N(10), 4, Bd));
  // ---------------- the lantern at the heart
  body.do(g => {
    g.tr(0, -.02, .14); const n = N(24);
    g.lathe([[.3, -.05, Bd], [.285, .0], [.265, .02], [.255, .02, W], [.245, .045], [.225, .05], [.222, .05, B], [.215, .075], [.19, .08], [.185, .06, tint(Hl, { e: .5 })], [.12, .02, Hl], [.0, .01]], n, B);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.ball(Math.cos(a) * .275, Math.sin(a) * .275, .014, .011, .011, .009, B, 3, 6); }
    for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU; g.tube((s, q) => { const e = s * Math.PI * .5, r = .197 * Math.cos(e) + .02; q[0] = r * Math.cos(a); q[1] = r * Math.sin(a); q[2] = .06 + .215 * Math.sin(e); return q; }, .0105, N(9), 5, B); }
    g.tr(0, 0, .13).torus(.187, .008, N(24), 4, B); g.tr(0, 0, .14); g.lathe([[.05, -.02, B], [.055, .0], [.045, .015], [.02, .022], [.014, .04], [.022, .052], [.014, .066], [.0, .07]], N(10), B);
  });
  // ---------------- wings: x span s 0..1, chord c 0 (leading) .. 1 (trailing)
  const LE = s => .44 - .30 * s - .72 * s * s * s, TE = s => -.6 + .3 * Math.sin(Math.PI * Math.pow(s, .8)) * (1 - .3 * s) - .24 * s * s;
  const wing = (s, c, side, q) => { const l = LE(s), t = TE(s), th = (.062 * Math.pow(1 - s, .75) + .011) * Math.pow(Math.sin(Math.PI * Math.pow(clamp(c, 0, 1), .62)), .7); q[0] = .24 + .84 * s - .06 * s * s * c; q[1] = lerp(l, t, c); q[2] = -.01 + .13 * s - .24 * s * s + side * th; return q; };
  const buildWing = (g, a, b, rowsS, tip) => {
    g.surf(N(8), N(10), (u, v, q) => wing(lerp(a, b, u), v, .8, q), K, { up: [0, 0, 1] }); g.surf(N(8), N(8), (u, v, q) => wing(lerp(a, b, u), v, -1, q), (u, v) => v < .3 ? W : K, { up: [0, 0, -1] });
    const ch = [[.05, .4], [.43, .69], [.72, .95]]; for (const [c, d, ty] of rowsS) ch.forEach(([e, f], j) => { if (ty === 2 && j === 2) return; g.patch((s, t, q) => wing(s, t, 1, q), c, d, e, f, { lite: 1, nu: 2, nv: 1, h: .014, b: .06, bv: .09, k: 0, M: j === 2 ? T : ty === 1 && j === 0 ? W : ty === 2 ? T : W, E: j === 2 ? B : edge, up: [0, 0, 1] }); });
    g.tube((s, q) => { wing(lerp(a, b, s), 0, 0, q); q[1] += .004; return q; }, s => .019 * (1 - lerp(a, b, s) * .55), N(12), 6, B); // brass leading edge
    g.tube((s, q) => { wing(lerp(a + .02, b - .01, s), 1, 0, q); return q; }, .0085, N(12), 4, s => tint(G2, { ph: 0, e: 2.2 })); // sea-glow trailing edge
    if (tip) { g.do(h => { const p = wing(1, .3, 0, []); h.tr(p[0] - .005, p[1] - .03, p[2]).rx(-Math.PI / 2); h.lathe([[.0, -.2, B], [.022, -.17], [.03, -.05], [.03, .08], [.02, .1, G], [.018, .16], [.0, .19]], N(9), B); }); }
  };
  const inner = new Geo(), outer = new Geo(); buildWing(inner, 0, .5, [[.05, .26, 0], [.285, .485, 1]], 0);
  const hx = wing(.5, .5, 0, [])[0], hz = wing(.5, .5, 0, [])[2]; outer.tr(-hx, 0, -hz); buildWing(outer, .535, 1, [[.55, .74, 1], [.765, .93, 2]], 1);
  // hinge barrels
  outer.push(); for (const c of [.12, .5, .84]) outer.do(g => { const p = wing(.517, c, 0, []); g.tr(p[0], p[1] - .05, p[2] + .012).rx(-Math.PI / 2); g.lathe([[.0, 0, B], [.02, .004], [.026, .015], [.026, .085], [.02, .096], [.0, .1]], N(8), B); }); outer.pop();
  body.add(inner); const im = new Geo().sc(-1, 1, 1); im.add(inner); body.add(im);
  const outerL = new Geo().sc(-1, 1, 1); outerL.add(outer);
  // ---------------- bake
  const mR = new THREE.Matrix4().makeTranslation(hx, 0, hz), mL = new THREE.Matrix4().makeTranslation(-hx, 0, hz), lampG = new Geo(); lampG.ball(0, -.02, .24, .1, .1, .1, mat(L.lamp, { e: 2 }), 5, 8);
  bake([{ g: body }, { g: outer, m: mR }, { g: outerL, m: mL }, { g: lampG }], { res: quality >= 2 ? 64 : 44, strength: .9, glow: .55, emitters: 70 });
  HULLS.set(key, H = { body: body.build(), outer: outer.build(), outerL: outerL.build(), hx, hz }); }
  // ---------------- assemble
  const { body, outer, outerL, hx, hz } = H;
  const U = makeUniforms({ quality, glow: L.glow, rim: L.glow, rimK: .32, detail: 1.1 }), coat = quality > 1 ? 1 : 0, base = surface(U, { quality, disR: 1.5, env: 1.05, coat });
  const root = new THREE.Group(), hullN = new THREE.Group(); root.add(hullN); const geos = [], mats = [base]; let tris = 0;
  const M = (g, m, p = hullN, order = 0) => { const own = g !== body && g !== outer && g !== outerL, b = g.isBufferGeometry ? g : g.build(); if (own) geos.push(b); if (!mats.includes(m)) mats.push(m); const o = new THREE.Mesh(b, m); o.renderOrder = order; o.frustumCulled = false; p.add(o); tris += (b.index ? b.index.count : b.attributes.position.count) / 3; return o; };
  M(body, base); const wR = new THREE.Group(), wL = new THREE.Group(); wR.position.set(hx, 0, hz); wL.position.set(-hx, 0, hz); hullN.add(wR, wL); M(outer, base, wR); M(outerL, base, wL);
  const lampK = { value: 1 }, flame = M(new THREE.SphereGeometry(.105, 18, 14), coreMaterial(U, L.lampHot, L.lamp, { k: lampK, freq: .8 })); flame.position.set(0, -.02, .25);
  // lantern glass
  const glass = new Geo(); glass.tr(0, -.02, .2).surf(N(9), N(24), (u, v, q) => { const a = u * Math.PI * .5, r = .186 * Math.cos(a); q[0] = r * Math.cos(v * TAU); q[1] = r * Math.sin(v * TAU); q[2] = .2 * Math.sin(a); }, mat(L.lamp, { e: .32, r: .05, ir: .2 }), { cv: 1, up: [0, 0, 1] });
  const gm = surface(U, { quality, memb: .16, env: 1.4, side: THREE.FrontSide, coat }); const glassMesh = M(glass, gm, hullN, 3);
  // plumes: two quads in the XY plane, plus lantern halo
  const pg = new THREE.BufferGeometry(), pp = [], pu = [], pi = []; for (const s of [-1, 1]) { const b = pp.length / 3; pp.push(s * .285 - .2, -.93, .02, s * .285 + .2, -.93, .02, s * .285 - .2, -2.6, .02, s * .285 + .2, -2.6, .02); pu.push(-1, 0, 1, 0, -1, 1, 1, 1); pi.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(pu, 2)); pg.setIndex(pi);
  const thr = { value: .5 }, od = { value: 0 }, pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...U, uT: thr, uO: od, uC: { value: new THREE.Color(L.plume) }, uL: { value: new THREE.Color(L.lamp) } }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;uniform float uTime,uT,uO,uFade,uCapt;uniform vec3 uC,uL;uniform sampler2D uNoise;void main(){float l=.16+.5*uT+.34*uO;l*=.94+.06*sin(uTime*47.)+.05*sin(uTime*31.);float y=max(0.,q.y)/l;if(y>=1.)discard;float n=texture2D(uNoise,vec2(q.x*.12,q.y*.5-uTime*1.7)).r-.5;float w=mix(.62,.05,pow(y,.75))*(1.+n*.5);float d=abs(q.x+n*.35*y)/w;float a=exp(-d*d*2.6)*pow(1.-y,1.3);float core=exp(-d*d*13.)*pow(1.-y,2.2);float dia=.75+.4*cos(y*21.-1.)*(1.-y);vec3 c=mix(uC,uL,uO*.75)*a*1.7*dia+vec3(1.,.97,.9)*core*3.4*dia;gl_FragColor=vec4(c*uFade*(1.-uCapt)*(.55+.6*uT+uO*.7),1.);}` }); M(pg, pm, hullN, 4);
  const hm = haloMaterial(U, L.lamp, .5, 2.6), halo = M(quad(), hm, hullN, 5); halo.position.set(0, -.02, .3); halo.scale.setScalar(.75);
  // ---------------- overdrive aura and shield bubble
  const am = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uO: od, uC: { value: new THREE.Color(L.glow) }, uL: { value: new THREE.Color(L.lamp) } }, vertexShader: 'varying vec2 q;void main(){q=position.xy;vec4 m=modelViewMatrix*vec4(position*2.1,1.);m.z-=.9;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec2 q;uniform float uTime,uO,uFade;uniform vec3 uC,uL;uniform sampler2D uNoise;void main(){float r=length(q),a=atan(q.y,q.x)*.1592;float n=texture2D(uNoise,vec2(a*2.,r*.35-uTime*.35)).r*.6+texture2D(uNoise,vec2(a*5.+.3,r*.5-uTime*.6)).a*.5;float f=smoothstep(1.,.28,r+n*.42-.1);float g=exp(-r*r*7.);vec3 c=mix(uC,uL,smoothstep(.75,.2,r))*(f*f*.95*n+g*.55);gl_FragColor=vec4(c*uO*uFade*1.5,1.);}` }); const aura = M(quad(), am, root, -1); aura.visible = false;
  const sh = { value: 0 }, sg = new THREE.SphereGeometry(1, quality ? 48 : 28, quality ? 32 : 18), sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uS: sh, uC: { value: new THREE.Color(L.glow) } }, vertexShader: 'varying vec3 n,v,p;void main(){p=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 n,v,p;uniform float uTime,uS,uFlash;uniform vec3 uC;uniform sampler2D uNoise;float hex(vec2 q){q*=vec2(1.,1.1547);vec2 a=mod(q,vec2(1.,2.*1.1547*.866))-vec2(.5,.866*1.1547),b=mod(q-vec2(.5,1.),vec2(1.,2.))-vec2(.5,1.);a=mod(q,vec2(1.,2.))-vec2(.5,1.);vec2 g=dot(a,a)<dot(b,b)?a:b;g=abs(g);return max(g.x,g.x*.5+g.y*.75);}
void main(){float d=clamp(dot(normalize(n),v),0.,1.);float fr=pow(1.-d,2.6);vec2 q=p.xy/(.55+.45*p.z);float h=smoothstep(.40,.5,hex(q*3.6));float w=texture2D(uNoise,p.xy*.3+uTime*.05).r;float sweep=smoothstep(.18,.0,abs(fract(p.y*.42-uTime*.28)-.5)-.02);float rise=smoothstep(0.,.25,uS*2.4-1.2-p.y+.1);
vec3 c=uC*(fr*1.1+h*(.06+.45*sweep*w+.4*fr)+.012)+vec3(.8,1.,1.)*pow(1.-d,9.)*1.1;c+=vec3(1.)*smoothstep(.97,1.,dot(normalize(n),normalize(vec3(-.45,.6,.66))))*.55;gl_FragColor=vec4(c*rise*min(1.,uS*1.5)*(1.+uFlash*2.),1.);}` }), bub = M(sg, sm, root, 6); bub.visible = false;
  // ---------------- animation
  let bk = 0, th = .5, o = 0, s = 0, cp = 0, fold = 0;
  return {
    object3D: root, radius: 1.05, tris, muzzles: [new THREE.Vector3(0, 1.5, .1), new THREE.Vector3(-.335, .72, 0), new THREE.Vector3(.335, .72, 0), new THREE.Vector3(-1.07, -.1, 0), new THREE.Vector3(1.07, -.1, 0)],
    update(t, dt, { bank = 0, thrust = .5, invuln = 0, shield = 0, overdrive = 0, captured = 0, fade = 1 } = {}) {
      bk = damp(bk, bank, 12, dt); th = damp(th, thrust, 9, dt); o = damp(o, overdrive, 6, dt); s = damp(s, shield, 9, dt); cp = damp(cp, captured, 4, dt);
      U.uTime.value = t; thr.value = th; od.value = o; sh.value = s; U.uCapt.value = cp; U.uCharge.value = o * .9; U.uGlow.value = 1 - cp * .4; lampK.value = 1.35 * (1 - cp * .75) * (1 + o * .7);
      const bl = invuln > 0 ? .5 + .5 * Math.sin(t * 24) : 0; U.uFlash.value = bl * invuln * .3; U.uFade.value = fade * (1 - invuln * bl * .45); hm.uniforms.uH.value = (.6 + .06 * Math.sin(t * 7.3) + .8 * o) * (1 - cp * .8);
      hullN.rotation.set(Math.sin(t * 1.3) * .02 - (th - .5) * .08, bk * .62, -bk * .05); hullN.position.z = Math.sin(t * 1.7) * .02;
      fold = damp(fold, .10 + .34 * Math.abs(bk) - o * .22 + .05 * Math.sin(t * 2.1) + cp * .5, 9, dt); wR.rotation.y = fold + bk * .22; wL.rotation.y = -fold + bk * .22;
      aura.visible = o > .01; bub.visible = s > .01; bub.scale.set(1.42, 1.62, 1.1).multiplyScalar(.9 + .1 * s); glassFade();
    },
    dispose() { geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose()); root.removeFromParent(); releaseNoise(); },
  };
  function glassFade() { glassMesh.visible = U.uFade.value > .4; }
}
