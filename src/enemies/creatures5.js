// kabuk: the ice-white crystal shell around a tougher enemy. Drawn over the creature; the charge value lights its cracks as it weakens.
import { C, TAU } from './sculpt.js';
export const CREATURES5 = { kabuk: { rim: C('#e6ecff', 1.5), fill: 1.1, cap: 60, anim: `p.xy=r2(T*.35+aPat.w*0.)*p.xy;p*=1.+.02*sin(T*3.);`,
  build(S, M) {
    const w = C('#c8d4ff');
    M.surf(7, 12, (v, u, p) => { const a = u * TAU, b = v * Math.PI, r = 1.16; p.x = Math.sin(b) * Math.cos(a) * r; p.z = Math.cos(b) * r * .8; p.y = Math.sin(b) * Math.sin(a) * r; }, { facet: true, exact: true, pat: 8, us: 12, col: w.map(x => x * .5), rough: .16, metal: 1.6, irid: 1, emi: C('#9ab0ff', .28) });
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, c = Math.cos(a), s = Math.sin(a); S.spike([c * 1.04, s * 1.04, .1], [c, s, .15], .34, .13, { sides: 5, rows: 2, facet: true, prof: u => .13 * (1 - u), col: w, emi: C('#b8c8ff', .7), rough: .08, irid: .8 }); }
  } } };
