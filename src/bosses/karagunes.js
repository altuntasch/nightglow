// Karagunes: Çoban, the first star ever burnt. Not a machine but a living star under a dead black crust.
// phase 0 a total eclipse, phase 1 the crust cracks and two broken pieces guard it, phase 2 the crust is gone and a small warm star is left.
import * as THREE from 'three';
import { Geo, Rig, mat, mixM, clamp, lerp, sstep, damp, fbm, rng, TAU, coreDie, surface, coreMaterial, quad } from './kit.js';

const RAD = 3.05, SITES = 34;
// direction <-> two numbers in 0..1, so every shard vertex can carry the direction of its own centre in aUv
const oct = ([x, y, z]) => { const l = Math.abs(x) + Math.abs(y) + Math.abs(z); let u = x / l, v = y / l; if (z < 0) { const a = u; u = (1 - Math.abs(v)) * (a < 0 ? -1 : 1); v = (1 - Math.abs(a)) * (v < 0 ? -1 : 1); } return [u * .5 + .5, v * .5 + .5]; };
const HEAD = `vec3 octD(vec2 e){e=e*2.-1.;vec3 c=vec3(e,1.-abs(e.x)-abs(e.y));if(c.z<0.)c.xy=(1.-abs(c.yx))*vec2(c.x<0.?-1.:1.,c.y<0.?-1.:1.);return normalize(c);}`;
// uAnim: x gap between the shards, y crust blown off into a belt, z flame loops, w slow turn of the crust
const ANIM = `if(w>=3.){vec3 c=octD(aUv);vec3 b=c*2.55;float k=uAnim.z*(.8+.2*sin(uTime*1.3+ph*20.));p=(b+(p-b)*max(k,.001))*uAnim.w;p+=c*.10*sin(uTime*2.+ph*9.);}
else if(w>=2.){vec3 c=octD(aUv);vec3 o=c*${RAD.toFixed(2)};vec3 q=(p-o)*(1.+.045*(1.-min(1.,uAnim.x*3.)));float g=uAnim.x*(.55+.45*sin(ph*43.))+uCharge*.10;float y=uAnim.y;
 float a=y*(ph*40.+uTime*(.5+ph));q.xz=rot2(a)*q.xz;n.xz=rot2(a)*n.xz;q.xy=rot2(a*.7)*q.xy;n.xy=rot2(a*.7)*n.xy;
 float t=ph*6.2832*7.+uTime*(.16+.10*fract(ph*5.3));float r=4.3+2.1*fract(ph*7.31);vec3 belt=vec3(cos(t)*r,sin(t)*r*.80,-1.2+1.1*sin(t*2.+ph*9.));
 p=mix(o*(1.+g*.22),belt,y)+q*mix(1.,.10+.26*fract(ph*3.7),y);}`;

// fine cracks in the crust, and hot walls that only light up once the shards part
const FRAG = `if(vF.y>1.5&&vF.y<2.5){float g=clamp(uAnim.x*1.5,.03,1.)*(1.-.8*min(1.,uAnim.y));if(vS.z>1.){totalEmissiveRadiance*=g;diffuseColor.rgb*=g;}else{vec4 K=tri(vO*.30+.2);totalEmissiveRadiance+=uGlowCol*smoothstep(.13,.0,K.g)*smoothstep(.40,.62,K.r+.1*sin(uTime*.7+vO.x))*2.6*g;}}`;

export default function karagunes(o) {
  const R = new Rig({ ...o, glow: 0xffa040, crack: 0xffd890, rim: 0xffdca8, rimK: .22, irA: 0x08060e, irB: 0x2a2036, irC: 0x8a6a50, detail: .30, radius: 5.5 }), n = k => R.n(k), U = R.U, rnd = rng(80);
  const body = R.node(R.root), spin = R.node(body);
  const crust = mat(0x0b0a10, { r: .55, d: 4, w: 2 }), rock = mat(0x17131c, { r: .42, d: 4, w: 2 }), hot = mat(0xffa63c, { e: 1.5, r: .4, w: 2, g: 3 });
  // ---------- crust: spherical Voronoi cells, each a thick slab with hot walls
  const S = []; for (let i = 0; i < SITES; i++) { const z = 1 - 2 * (i + .5) / SITES, r = Math.sqrt(1 - z * z), a = i * 2.39996 + (rnd() - .5) * .7, d = [Math.cos(a) * r, Math.sin(a) * r, z + (rnd() - .5) * .16], l = Math.hypot(...d); S.push(d.map(v => v / l)); }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], shell = new Geo();
  S.forEach((c, i) => {
    const up = Math.abs(c[2]) < .9 ? [0, 0, 1] : [1, 0, 0], tl = [up[1] * c[2] - up[2] * c[1], up[2] * c[0] - up[0] * c[2], up[0] * c[1] - up[1] * c[0]], l = Math.hypot(...tl), T = tl.map(v => v / l), B = [c[1] * T[2] - c[2] * T[1], c[2] * T[0] - c[0] * T[2], c[0] * T[1] - c[1] * T[0]];
    const reach = v => { const a = v * TAU, t = [0, 1, 2].map(k => T[k] * Math.cos(a) + B[k] * Math.sin(a)); let m = 1.2; S.forEach((q, j) => { if (j === i) return; const den = dot(t, q); if (den > 1e-4) m = Math.min(m, Math.atan2(1 - dot(c, q), den)); }); return [m, t]; };
    const ph = i / SITES, M = { ...mixM(crust, rock, rnd()), d: 4, w: 2, ph }, H = { ...hot, ph }, lift = (rnd() - .4) * .16, base = shell.nv;
    const prof = [[0, 0], [.30, 0], [.62, 0], [.86, 0], [.955, -.05], [.965, -.20], [.93, -.55]], nv = n(34), rch = Array.from({ length: nv + 1 }, (_, k) => reach(k / nv));
    shell.surf(prof.length - 1, nv, (u, v, q) => { const p = prof[Math.round(u * (prof.length - 1))], [m, t] = rch[Math.round(v * nv)], th = m * p[0], cs = Math.cos(th), sn = Math.sin(th); let x = c[0] * cs + t[0] * sn, y = c[1] * cs + t[1] * sn, z = c[2] * cs + t[2] * sn; const k = RAD + p[1] + (p[1] > -.1 ? lift + .22 * fbm(x * 2.2 + 3, y * 2.2, z * 2.2, 3) : 0); q[0] = x * k; q[1] = y * k; q[2] = z * k; }, (u, v, q, a) => a >= 5 ? H : M, { cv: 1, up: c });
    const e = oct(c); for (let k = base; k < shell.nv; k++) { shell.t[k * 2] = e[0]; shell.t[k * 2 + 1] = e[1]; }
  });
  // ---------- flame loops standing on the limb
  const loops = new Geo(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + (rnd() - .5) * .4, z = (rnd() - .5) * .5, r = Math.sqrt(1 - z * z), c = [Math.cos(a) * r, Math.sin(a) * r, z], sd = [-Math.sin(a), Math.cos(a), 0], w = .45 + rnd() * .5, h = .9 + rnd() * 1.1, ph = i / 9, base = loops.nv, sk = (rnd() - .5) * .8;
    for (const [k, rr] of [[1, .085], [.68, .05]]) loops.tube((s, q) => { const f = (s * 2 - 1), y = Math.sqrt(Math.max(0, 1 - f * f)); for (let j = 0; j < 3; j++) q[j] = c[j] * (2.75 + y * h * k) + sd[j] * (f * w * k + y * sk); return q; }, s => rr * (1.25 - .6 * Math.sin(s * Math.PI)), n(22), n(7), mat(k === 1 ? 0xffb050 : 0xffe0a0, { e: 2.6, r: .4, w: 3, ph }), {});
    const e = oct(c); for (let k = base; k < loops.nv; k++) { loops.t[k * 2] = e[0]; loops.t[k * 2 + 1] = e[1]; } }
  const mb = surface(U, { quality: R.quality, head: HEAD, anim: ANIM, frag: FRAG, disR: 7, env: .55, coat: .5 }); R.mesh(spin, shell, mb); R.mesh(body, loops, mb);
  // ---------- the two pieces that broke off and stand guard
  const chunk = seed => { const g = new Geo(), q = rng(seed), k = q() * 9; g.ball(0, 0, 0, 1.35, 1.0, .85, (u, v, p) => p[1] < -.42 + .3 * fbm(p[0] * 2, k, p[2] * 2, 2) ? mat(0xffa63c, { e: 1.7, r: .4 }) : mat(0x1a1620, { r: .5, d: 5 }), n(20), n(30), (x, y, z) => { const f = .84 + .5 * fbm(x * 1.6 + k, y * 1.6, z * 1.6, 3), cut = y < -.35 ? .55 + .45 * (1 + (y + .35)) : 1; return f * cut; }); for (let i = 0; i < 5; i++) { const a = -.2 + i * .75 + q() * .3; g.spike([Math.cos(a) * .8, Math.sin(a) * .6 + .1, 0], [Math.cos(a) * (1.6 + q() * .5), Math.sin(a) * (1.25 + q() * .4) + .1, (q() - .5) * .8], .30, mat(0x201a26, { r: .45, d: 5 }), { n: n(5), nv: n(6) }); } return g; };
  const guards = ['shardA', 'shardB'].map((k, i) => { const own = R.uni(k), nd = R.node(body), sp = R.node(nd); R.mesh(sp, chunk(11 + i * 7), surface(U, { quality: R.quality, own, disR: 3 })); R.part(k, nd, 1.3); R.muzzle(k, nd, 0, 0, .4); return { k, nd, sp }; });
  // ---------- the star itself and its light
  const coreN = R.node(body); R.parts.unshift({ name: 'core', node: coreN, r: 2.6 }); R.muzzle('core', coreN, 0, 0, .6); R.muzzle('low', body, 0, -2.2, .6);
  const sk = { value: 1 }, star = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), coreMaterial({ ...U, uDead: { value: 0 } }, 0xfff4dc, 0xff9a30, { k: sk, freq: 1.3 })); coreN.add(star);
  const cu = { uP: { value: 0 }, uK: { value: 1 }, uR: { value: RAD }, uS: { value: 9 }, uDim: { value: 1 } }, cor = new THREE.Mesh(quad(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, ...cu },
    vertexShader: 'varying vec2 q;uniform float uS;void main(){q=position.xy;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*uS*length(modelMatrix[0].xyz);m.z-=.4;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec2 q;uniform float uTime,uP,uK,uR,uS,uDim,uCharge,uFlash;uniform sampler2D uNoise;void main(){float l=length(q);if(l>1.)discard;float r=l*uS;vec2 d=q/max(l,1e-4);float o=max(0.,r-uR*.97);
float n1=texture2D(uNoise,d*.31+vec2(uTime*.006,-r*.018)).r,n2=texture2D(uNoise,d*.83+vec2(-uTime*.010,r*.012)).a,n3=texture2D(uNoise,d*1.7+r*.03-uTime*.02).r;
float eq=.65+.55*d.x*d.x;float len=mix(1.5*eq,2.1,uP*.5)*(.55+1.1*n1);float stream=exp(-o/len)*(.30+1.5*pow(n2,2.)+.5*n3*n3);
float rim=exp(-o*7.)*(2.6-1.2*step(1.5,uP));float a=uTime*.12;float gem=pow(max(0.,dot(d,vec2(cos(a),sin(a)))),260.)*exp(-o*1.6)*7.*(1.-min(uP,1.));
vec3 c0=mix(vec3(1.,.90,.78),vec3(.62,.60,.86),smoothstep(0.,3.6,o)),c1=mix(vec3(1.,.78,.42),vec3(.95,.34,.10),smoothstep(0.,3.,o)),c2=mix(vec3(1.,.86,.52),vec3(1.,.50,.16),smoothstep(0.,4.,o));vec3 c=uP<1.?mix(c0,c1,uP):mix(c1,c2,uP-1.);
float f=(stream*.75+rim+gem)*(1.-smoothstep(.62,1.,l));gl_FragColor=vec4(c*f*uK*uDim*(1.+uCharge*.8)+c*uFlash*rim*.3,1.);}` })); cor.frustumCulled = false; cor.renderOrder = 5; body.add(cor);
  R.finish({ strength: .8, glow: .5, res: 64, emitters: 90 }); const glow = U.uGlowCol.value.clone(); let gap = 0, blow = 0, fl = 0, aw = 0, sz = 2.5, op = 0, P = 0, sp = 0;
  return R.api({ update(t, dt, s) { const S = R.common(t, dt, s), ph = S.phase, dead = S.dead; op = damp(op, S.open, 5, dt); P = damp(P, ph, 1.8, dt); aw = damp(aw, ph === 1 ? 1 : 0, 2.4, dt);
    gap = damp(gap, ph === 0 ? op * .55 : ph === 1 ? .75 + op * .9 : 2.4, 3, dt); blow = damp(blow, ph >= 2 ? 1 : 0, 1.5, dt); fl = damp(fl, (ph === 0 ? 0 : ph === 1 ? .75 : .55) * (1 - dead), 2, dt); U.uAnim.value.set(gap, blow, fl, lerp(1, star.scale.x / 2.5, blow)); U.uDead.value = dead * .85; U.uGlowCol.value.copy(glow).multiplyScalar(ph === 0 ? .10 + op * .5 : ph === 1 ? .75 : .4);
    sp += dt * (.10 + P * .05 + S.charge * .5); spin.rotation.set(Math.sin(sp * .7) * .18, sp * (1 - blow), 0); body.rotation.set(0, clamp(S.vx * .012, -.12, .12), 0);
    guards.forEach((q, i) => { const d = R.destroy(q.k, dt, .9), a = t * .8 + i * Math.PI; q.nd.position.set(Math.cos(a) * 5.0, Math.sin(a) * 3.0, .9 + .6 * Math.sin(a + 1)); q.sp.rotation.set(t * .5 + i, t * .33, a); q.sp.scale.setScalar(Math.max(.001, aw * 1.35)); q.sp.visible = d < 1 && aw > .02; });
    const beat = 1 + .035 * Math.sin(t * 3.1) + (ph >= 2 ? .03 * Math.sin(t * 17) * Math.sin(t * 5.3) : 0); sz = damp(sz, ph >= 2 ? 1.75 : 2.45, 1.6, dt); star.scale.setScalar(Math.max(.02, sz * beat * (1 + S.charge * .08) * lerp(1, .13, sstep(0, .85, dead)))); sk.value = (ph === 0 ? .16 + op * .9 : ph === 1 ? .95 : 1.15) * (1 - .35 * dead);
    if (ph >= 2) coreN.position.set(Math.sin(t * 9.1) * .05, Math.sin(t * 7.7) * .05, 0); cu.uP.value = P; cu.uR.value = damp(cu.uR.value, ph >= 2 ? star.scale.x : RAD * (1 + gap * .03), 6, dt); cu.uK.value = .85 + .25 * P + op * .35; cu.uDim.value = (1 - sstep(.05, .9, dead)) * .94 + .06; } });
}
