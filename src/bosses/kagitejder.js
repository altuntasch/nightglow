// Kâğıt Ejder: a dragon folded from one long sheet. Each wing is a fan of pleats; data.fold closes them and turns the body into a blade.
import * as THREE from 'three';
import { Geo, Rig, mat, mixM, clamp, lerp, sstep, damp, fbm, rng, TAU, coreDie, surface, coreMaterial, haloMaterial, quad } from './kit.js';
import { heart } from './sea.js';
export default function kagitejder(o) {
  const R = new Rig({ ...o, glow: 0xff5a6a, crack: 0xffb050, rim: 0xffb0a0, rimK: .28, detail: .3, radius: 6 }), n = k => R.n(k), U = R.U;
  const pa = mat(0xe8d2b0, { r: .8, d: 1 }), pb = mat(0xb08c68, { r: .85, d: 1 }), rd = mat(0xb01c2c, { r: .7, d: 1 }), nv = mat(0x24305e, { r: .75, d: 1 }), gd = mat(0xd89a40, { r: .3, m: .8, d: 2 }), G = mat(0xff6a50, { e: 2.6, r: .4, g: 1 });
  const tri = (g, a, b, c, M) => g.surf(2, 6, (u, v, q) => { for (let i = 0; i < 3; i++) q[i] = lerp(a[i], lerp(b[i], c[i], v), u); return q; }, (u, v) => { const l = Math.abs(((u * 6) % 1) - .5); return l < .08 ? mixM(M, nv, .35) : M; }, { up: [0, 0, 1] });
  const twin = (g, a, b, c, M, N = M) => { tri(g, a, b, c, M); tri(g, [-a[0], a[1], a[2]], [-b[0], b[1], b[2]], [-c[0], c[1], c[2]], N); };
  const body = R.node(R.root); const b = new Geo();
  // body: pleats running up the sky behind the head, narrowing into a tail
  for (let i = 0; i < 9; i++) { const y = -.9 + i * .72, w = 2.15 * Math.pow(1 - i / 10.5, .8), z = .55 - i * .12, y2 = y + .72, w2 = 2.15 * Math.pow(1 - (i + 1) / 10.5, .8), zz = z + (i % 2 ? -.35 : .3), M = i % 2 ? pb : pa; twin(b, [0, y, z + .35], [w, y + .1, z - .5], [w2, y2, zz - .6], M); twin(b, [0, y, z + .35], [w2, y2, zz - .6], [0, y2, zz + .3], i % 3 ? M : rd); twin(b, [w, y + .1, z - .5], [w + .7, y + .75, z - .2], [w2, y2, zz - .6], rd); }
  twin(b, [0, 5.4, -.5], [1.5, 7.0, -.3], [.2, 6.1, -.2], rd); const mB = surface(U, { quality: R.quality, side: THREE.DoubleSide, disR: 7 }); R.mesh(body, b, mB);
  // head: folded snout, jaw, horns, whiskers
  const hN = R.node(body, 0, -1.7, .7), h = new Geo(); twin(h, [0, 1.0, .9], [1.25, .55, .1], [.95, -.5, .35], pa); twin(h, [0, 1.0, .9], [.95, -.5, .35], [0, -.55, 1.0], pb); twin(h, [0, -.55, 1.0], [.95, -.5, .35], [.42, -2.1, .35], pa, pb); twin(h, [0, -.55, 1.0], [.42, -2.1, .35], [0, -2.25, .65], rd); twin(h, [.95, -.5, .3], [1.7, -.1, -.1], [1.25, .55, .1], rd); twin(h, [1.0, .6, .1], [1.75, 2.3, -.1], [.5, .95, .5], rd); twin(h, [1.25, .45, .1], [2.7, 1.5, -.3], [1.15, .1, .1], pb); twin(h, [.35, -1.6, .2], [.3, -2.6, .25], [0, -1.7, -.05], nv);
  for (const s of [-1, 1]) { h.do(g => g.tr(s * .56, -.10, .66).ry(s * .45).lathe([[.30, -.05, gd], [.30, .06], [.22, .10, G], [0, .14]], n(16), gd)); h.tube((t, q) => { q[0] = s * (.4 + 1.5 * t); q[1] = -1.9 - .5 * Math.sin(t * 2.6); q[2] = .5 + .2 * t; return q; }, t => .05 * (1 - t) + .008, n(14), 5, { ...gd, w: 1, ph: t => t }); }
  R.mesh(hN, h, surface(U, { quality: R.quality, side: THREE.DoubleSide, disR: 5 })); R.muzzle('mouth', hN, 0, -2.4, .4);
  // wings
  const P = new Geo(); tri(P, [0, 0, 0], [5.2, -.05, .1], [4.9, .62, .55], pa); tri(P, [0, 0, 0], [4.9, .62, .55], [4.4, 1.22, .1], pb); tri(P, [5.2, -.05, .1], [5.75, .25, .3], [4.9, .62, .55], rd); tri(P, [4.9, .62, .55], [5.3, 1.05, .3], [4.4, 1.22, .1], rd); P.tube((t, q) => { q[0] = t * 5.3; q[1] = -.03; q[2] = .1; return q; }, t => .07 * (1 - t * .7), n(8), 6, gd);
  const W = []; for (const s of [-1, 1]) { const k = s < 0 ? 'wingL' : 'wingR', own = R.uni(k), M = surface(U, { quality: R.quality, own, side: THREE.DoubleSide, disR: 5 }), piv = R.node(body, s * .9, .5, .1), pn = []; piv.scale.x = s; for (let i = 0; i < 7; i++) { const N = R.node(piv, 0, 0, i * .03); R.mesh(N, P, M); pn.push(N); } R.part(k, R.node(piv, 3.6, .2, .4), 1.6); W.push({ k, pn, piv }); }
  const H = heart(R, body, 1.05, 0xfff0d0, 0xff4a50, { y: -.2, z: .95 }); const c = new Geo(); for (let i = 0; i < 8; i++) c.do(g => { g.rz(i / 8 * TAU); tri(g, [.95, -.45, 0], [1.75, 0, .55], [.95, .45, 0], i % 2 ? rd : pa); }); const cN = R.node(body, 0, -.2, .75); R.mesh(cN, c, mB);
  R.finish({ strength: .7, glow: .8 }); let f = 0;
  return R.api({ update(t, dt, s) { const S = R.common(t, dt, s), D = s && s.data; f = damp(f, clamp((D && D.fold) || 0), 9, dt); const fl = Math.sin(t * 2.1) * (1 - f);
    for (const w of W) { const d = R.destroy(w.k, dt, .9); w.piv.visible = d < 1; w.pn.forEach((N, i) => { N.rotation.z = lerp(-.72 + i * .235 + fl * .05 * (i - 1), -1.44 + i * .025, f); N.rotation.x = lerp(.12 * Math.sin(t * 2.1 - i * .4), 0, f); }); w.piv.rotation.y = lerp(-.12 + fl * .22, .1, f); }
    cN.rotation.z = t * .3; cN.scale.setScalar(lerp(1, .55, f) + S.open * .18); hN.rotation.set(-.12 + S.charge * .2, clamp(S.vx * .03, -.35, .35), Math.sin(t * 1.3) * .06); body.rotation.set(-.12, clamp(S.vx * .02, -.4, .4), clamp(-S.vx * .012, -.5, .5)); body.position.y = fl * .12; body.scale.x = lerp(1, .62, f); H.set(t, S, lerp(1, .6, f)); } });
}
