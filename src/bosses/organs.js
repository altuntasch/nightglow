// Reusable anatomy: eyes, fin fans, bead rows, barnacles, teeth.
import { mat, tint, lerp, TAU, noise } from './kit.js';
const nrm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
export { nrm };
// eye looking along dir
export function eye(g, p, dir, r, n, { iris, lid, dark = 0x05070a, e = 2.4, slit = 0 }) {
  const D = mat(dark, { r: .06, m: .2, d: 0 }), I = mat(iris, { e, r: .1 }), I2 = mat(iris, { e: e * .3, r: .1 });
  g.do(h => {
    h.aim(p, dir); h.ball(0, 0, 0, r, r, r * .92, (u, v, q) => { const w = slit ? Math.hypot(q[0] * 3.2, q[1]) / r : u * Math.PI * 1.0; return slit ? (u < .3 ? (w < .55 ? D : I) : D) : u < .1 ? D : u < .165 ? I : u < .22 ? I2 : D; }, n(18), n(20));
    if (lid) h.tr(0, 0, r * .12).torus(r * 1.04, s => r * (.24 + .07 * Math.sin(s * TAU * 5 + 1)), n(26), n(8), lid);
  });
}
// fan-shaped fin: origin o(v)->[x,y,z], dir(v)->unit vec, len(v), sag vector pushes the skin between rays
export function fan(rays, skin, { o, dir, len, count = 7, M, S, r = .06, n, bow = [0, 0, .2], scallop = .14, w = 1, ph = 0, inner = .0 }) {
  const f = (u, v, q) => { const a = o(v), d = dir(v), L = len(v), fr = v * (count - 1), k = Math.sin(Math.PI * (fr - Math.floor(fr))), l = L * lerp(inner, 1 - scallop * k, u), b = 4 * u * (1 - u) * .5 + u * u * .6; for (let i = 0; i < 3; i++) q[i] = a[i] + d[i] * l + bow[i] * b * L * .5; return q; };
  for (let i = 0; i < count; i++) { const v = i / (count - 1); rays.tube((s, q) => f(s, v, q), s => r * (1 - .8 * s) + .008, n(9), n(5), (s) => ({ ...M, w: w * s * s, ph: ph + v })); }
  if (skin) skin.surf(n(9), (count - 1) * (n(4)), f, (u, v) => { const k = u * u * u; return { ...S, e: S.e * (.15 + 1.6 * k), ir: S.ir * (1 - .45 * u), w: w * u * u, ph: ph + v }; }, { up: bow });
}
export function beads(g, f, count, r, M, n, z = .5) { for (let i = 0; i < count; i++) { const s = (i + .5) / count, p = f(s), k = typeof r === 'function' ? r(s) : r; g.ball(p[0], p[1], p[2], k, k, k * (p[3] || 1), typeof M === 'function' ? M(s) : tint(M, { ph: s }), n(5), n(7)); } }
export function barnacle(g, p, d, r, M, G, n, seed = 1) { g.do(h => { h.aim(p, d); h.lathe([[r * 1.15, -r * .3], [r * .95, r * .25], [r * .62, r * .85], [r * .5, r * .9], [r * .42, r * .7, G], [0, r * .35]], n(9), M, { rf: (q, v) => q * (1 + .1 * Math.sin(v * TAU * 5 + seed)) }); }); }
