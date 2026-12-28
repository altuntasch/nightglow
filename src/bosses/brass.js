// Lighthouse craft: shared ornament for the two human-made bosses.
import * as THREE from 'three';
import { mat, tint, mixM, lerp, clamp, sstep, TAU } from './kit.js';
export const PAL = {
  ivory: mat(0xc2b598, { r: .3, d: 1 }), ivoryD: mat(0xa89a80, { r: .42, d: 1 }), brass: mat(0xcf9048, { m: 1, r: .25, d: 2 }), brassD: mat(0x9a6430, { m: 1, r: .4, d: 2 }), copper: mat(0xc06a48, { m: 1, r: .3, d: 2 }), indigo: mat(0x141a44, { r: .28, m: .3, d: 1 }), iron: mat(0x1a1c2c, { r: .45, m: .7, d: 2 }), lampG: mat(0xffb040, { e: 1.9, r: .3 }), win: mat(0xffc060, { e: 1.7, r: .4 }), glass: mat(0xffd890, { e: .22, r: .04, ir: .26 }), wood: mat(0x7a4828, { r: .4, d: 8 }), hot: mat(0xffe0a0, { e: 5, r: .4 })
};
// Ionic scroll in the XY plane, starting at p heading outward
export function volute(g, p, r, dir, M, n, o = {}) { const T = (o.turns || 2) * TAU, a0 = o.a0 || 0, w = o.w || r * .16; g.tube((s, q) => { const k = r * Math.pow(1 - s * .94, 1.15), a = a0 + dir * s * T; q[0] = p[0] + Math.cos(a) * k; q[1] = p[1] + Math.sin(a) * k; q[2] = p[2] + .35 * w * s; return q; }, s => w * (1 - .55 * s), n(44), n(6), M, { fix: 1 }); g.ball(p[0], p[1], p[2] + w * .4, r * .15, r * .15, r * .13, o.eye || M, n(6), n(9)); }
// a small storm lantern standing along local +Z at p
export function lantern(g, p, d, s, n, C = PAL) { g.do(h => { h.aim(p, d); h.sc(s); h.lathe([[.0, -.3, C.brass], [.16, -.28], [.2, -.1], [.42, .0], [.46, .08], [.46, .16], [.36, .2], [.34, .22, C.glass], [.36, .5], [.3, .82], [.28, .84, C.brass], [.4, .86], [.42, .94], [.26, 1.08], [.1, 1.2], [.07, 1.32], [.12, 1.4], [.05, 1.5], [.0, 1.62]], n(12), C.brass); h.ball(0, 0, .5, .2, .2, .27, C.hot, n(6), n(8)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; h.tube((t, q) => { q[0] = Math.cos(a) * (.37 + .03 * Math.sin(t * 3)); q[1] = Math.sin(a) * (.37 + .03 * Math.sin(t * 3)); q[2] = .18 + .7 * t; return q; }, .028, n(4), 4, C.brass); } }); }
// Fresnel lens: concentric prisms on a dome of radius r, apex +Z. w carries the ring index 0..1 for exploding. glass and frame go to separate Geos
export function fresnel(glass, frame, r, h, rings, n, C = PAL, o = {}) {
  const z = x => h * Math.sqrt(Math.max(0, 1 - (x / r) ** 2 * .92)), b0 = .24; const gl = o.glass || C.glass, dz = r * .055;
  const wm = (M, k) => ({ ...M, w: k });
  glass.lathe([[0, z(0) + dz * 1.8], [r * b0 * .5, z(0) + dz * 1.5], [r * b0 * .85, z(0) + dz * .6], [r * b0, z(r * b0) - dz * .2]].reverse(), n(40), wm(gl, 0));
  for (let i = 0; i < rings; i++) { const a = lerp(b0 + .02, 1, i / rings) * r, b = lerp(b0 + .02, 1, (i + .82) / rings) * r, k = (i + 1) / rings; glass.lathe([[b, z(b) - dz], [b, z(b) + dz * .4], [lerp(a, b, .65), z(a) + dz * 1.0], [a, z(a) + dz * 1.5], [a, z(a) - dz * .4]], n(56), wm(gl, k)); if (i % 2 === 1 || i === rings - 1) frame.do(g => { const R = lerp(b0 + .02, 1, (i + .92) / rings) * r; g.tr(0, 0, z(R) + dz * .2).torus(R, r * .012, n(56), 5, wm(C.brass, k)); }); }
  frame.do(g => { g.tr(0, 0, z(r * b0)).torus(r * b0 * 1.05, r * .018, n(30), 6, wm(C.brass, 0)); }); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; for (let j = 0; j < 4; j++) { const s0 = lerp(b0 * 1.05, 1, j / 4) * r, s1 = lerp(b0 * 1.05, 1, (j + 1) / 4) * r; frame.tube((s, q) => { const x = lerp(s0, s1, s); q[0] = Math.cos(a) * x; q[1] = Math.sin(a) * x; q[2] = z(x) + dz * 1.0; return q; }, r * .014, 4, 5, wm(C.brass, (j + .7) / 4)); } }
}
// gear outline
export function gear(R, r, teeth, w = .5) { const P = []; for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU, s = TAU / teeth; P.push([Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + s * w * .75) * r, Math.sin(a + s * w * .75) * r], [Math.cos(a + s * w) * R, Math.sin(a + s * w) * R], [Math.cos(a + s * .82) * R, Math.sin(a + s * .82) * R]); } return P; }
export const circle = (r, k) => Array.from({ length: k }, (_, i) => [Math.cos(i / k * TAU) * r, Math.sin(i / k * TAU) * r]);
// GLSL: rotate a leaf outward about its base; leaf azimuth ph (0..1), hinge radius R, hinge height z0, angle g, centre c
export const PETAL = `void petalZ(inout vec3 p,inout vec3 n,float ph,vec2 c,float R,float z0,float g){float a=ph*6.28318530718;vec2 ax=vec2(cos(a),sin(a));vec2 d=p.xy-c;float h=dot(d,ax)-R;float z=p.z-z0;float cs=cos(g),sn=sin(g);vec2 tn=d-ax*dot(d,ax);p.xy=c+ax*(R+h*cs+z*sn)+tn;p.z=z0+z*cs-h*sn;float nh=dot(n.xy,ax);vec2 nt=n.xy-ax*nh;float nz=n.z;n.xy=ax*(nh*cs+nz*sn)+nt;n.z=nz*cs-nh*sn;}`;
// light shafts: additive quads fanning out from the centre
export function beamMesh(U, count, len, w0, w1, color, k) {
  const P = [], T = [], I = []; for (let i = 0; i < count; i++) { const a = i / count * TAU, c = Math.cos(a), s = Math.sin(a), b = P.length / 3; for (const [x, y, u, v] of [[0, -w0, 0, 0], [0, w0, 0, 1], [len, -w1, 1, 0], [len, w1, 1, 1]]) { P.push(c * x - s * y, s * x + c * y, 0); T.push(u, v); } I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...U, uC: { value: new THREE.Color(color) }, uK: k }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform float uTime,uK,uDead;uniform vec3 uC;uniform sampler2D uNoise;void main(){float d=abs(q.y-.5)*2.;float x=clamp(q.x,0.,1.);float a=exp(-d*d*4.5)*(1.-smoothstep(.75,1.,d));float n=texture2D(uNoise,vec2(q.x*.5-uTime*.03,q.y*.35)).r;a*=pow(1.-x,1.5)*(.55+.8*n)*smoothstep(0.,.05,x);gl_FragColor=vec4(uC*a*uK*(1.-smoothstep(.8,1.,uDead)),1.);}` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 4; return mesh;
}
