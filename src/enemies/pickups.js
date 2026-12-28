// Eight pickups in one family: brass-ringed glass capsules with a sculpted emblem, plus the bare light shard.
import { C, clamp, lerp, smooth, bump, mix3, TAU, cr } from './sculpt.js';
const glow = (s, c, k) => { s.er += c[0] * k; s.eg += c[1] * k; s.eb += c[2] * k; };
const brass = C('#e39a3c');
// A.x: 0 emblem (spins about Y), 1 frame (tilting gyro ring), 2 static
const SPIN = `float bob=sin(T*2.6)*.05;
 if(A.x<.5){float a=T*1.5;float c=cos(a),s=sin(a);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
 else if(A.x<1.5){float a=sin(T*1.3)*.45;float c=cos(a),s=sin(a);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);p.xy=r2(T*.5)*p.xy;}
 else if(A.x>2.5&&A.x<3.5){float a=.35*sin(T*1.6);float c=cos(a),s=sin(a);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
 p.y+=bob;`;

function capsule(S, M, col, gl) {
  const R = .62;
  // gyro ring with four lugs
  S.surf(56, 9, (u, v, p) => { const a = u * TAU, b = v * TAU, lug = Math.pow(.5 + .5 * Math.cos(a * 4), 24), r = .048 + .03 * lug; p.x = Math.cos(a) * (R + r * Math.cos(b) + .012 * lug); p.y = Math.sin(a) * (R + r * Math.cos(b) + .012 * lug); p.z = Math.sin(b) * r * 1.1; }, { col: brass, metal: .95, rough: .2, irid: .15, minU: 32, minV: 6, anim: [1, 0, 0, 0], paint: (s, u, v) => { const e = bump(v, .5, .10); glow(s, gl, 1.1 * e); } });
  // glass bubble
  M.surf(28, 14, (v, u, p) => { const a = u * TAU, b = v * Math.PI, r = .57; p.x = Math.sin(b) * Math.cos(a) * r; p.y = Math.cos(b) * r; p.z = Math.sin(b) * Math.sin(a) * r; }, { col: col.map(x => x * .22), rough: .5, metal: .55, irid: .28, anim: [2, 0, 0, 0] });
  M.halo([0, 0, 0], 1.15, gl.map(x => x * .2), [2, 0, 0, 0]);
}
const facetLathe = (S, prof, n, o, at = [0, 0, 0], rot = 0) => S.surf(prof.length - 1, n, (u, v, p) => { const a = v * TAU, x = clamp(u) * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(x)), f = x - i, r = lerp(prof[i][0], prof[i + 1][0], f), y = lerp(prof[i][1], prof[i + 1][1], f), c = Math.cos(rot), s = Math.sin(rot), X = Math.cos(a) * r; p.x = at[0] + X * c - y * s; p.y = at[1] + X * s + y * c; p.z = at[2] + Math.sin(a) * r; }, { exact: true, facet: true, ...o });

export const PICKUPS = {
  // a piece of a broken star: gold always means "yours, collect it"
  isik: { rim: C('#fff0b0', 1.2), cap: 320, anim: `float a=T*2.6;float c=cos(a),s=sin(a);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);p.xy=r2(.30)*p.xy;p.y+=sin(T*3.)*.06;`, build(S, M) {
    const o = { pat: 6, col: C('#ffc53a'), emi: C('#ff9a1a', .34), rough: .08, irid: .5, metal: .25 };
    // two arms of a broken star and a splinter
    facetLathe(S, [[0, .92], [.30, -.04], [.24, -.30], [0, -.46]], 5, o); facetLathe(S, [[0, .74], [.24, -.02], [.16, -.20], [0, -.30]], 5, o, [.16, -.24, .04], -TAU / 5); facetLathe(S, [[0, .22], [.12, 0], [0, -.16]], 4, o, [-.44, -.30, 0], .6);
    S.ell([.02, -.14, .16], [.10, .10, .10], 8, 6, { col: C('#fffbe6'), emi: C('#fff0c0', 1.5), rough: .1 });
    M.halo([0, 0, 0], 1.05, C('#ffb23a', .17));
  } },
  igne: {
    rim: C('#8ffff0', 1.2), anim: SPIN, build(S, M) {
      const g = C('#35ffe0'); capsule(S, M, C('#0d6f78'), g);
      for (let i = -1; i <= 1; i++) facetLathe(S, [[0, .44 - Math.abs(i) * .12], [.065, .12 - Math.abs(i) * .08], [.045, -.20], [.075, -.24], [.03, -.34], [0, -.36]], 8, { pat: 6, col: C('#d8fffa'), emi: C('#2cffdc', i ? .9 : 1.5), rough: .06, irid: .6 }, [i * .185, 0, 0]);
    }
  },
  yelpaze: {
    rim: C('#ffd28a', 1.2), anim: SPIN.replace('A.x<.5', 'A.x<-.5'), build(S, M) {
      const g = C('#ffa02e'); capsule(S, M, C('#8a4a0c'), g);
      for (let i = -2; i <= 2; i++) { const a = -i * .46, c = Math.cos(a), s = Math.sin(a); S.surf(12, 10, (u, v, p) => { const b = v * TAU, w = .105 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), .72)), .9), L = .04 + u * .60, x = Math.cos(b) * w, z = Math.sin(b) * w * .42 + .06 * Math.sin(u * 3); p.x = x * c - L * s; p.y = -.27 + x * s + L * c; p.z = z + .02 * Math.abs(i); }, { pat: 6, col: C('#ffb347'), emi: C('#ff8a10', 1.5 - .3 * Math.abs(i)), rough: .08, irid: .5, anim: [3, 0, 0, 0] }); }
      S.ell([0, -.29, .02], [.10, .085, .085], 12, 7, { col: brass, metal: .95, rough: .18, irid: .1, anim: [3, 0, 0, 0] });
    }
  },
  mizrak: {
    rim: C('#b3b0ff', 1.3), anim: SPIN, build(S, M) {
      const g = C('#7d78ff'); capsule(S, M, C('#2a2590'), g);
      facetLathe(S, [[0, .78], [.115, .40], [.13, .30], [.05, .20], [.035, .18]], 4, { pat: 6, col: C('#dcd9ff'), emi: C('#9a96ff', 1.65), rough: .05, irid: .8 });
      S.tube([[0, .22, 0], [0, -.2, 0], [0, -.66, 0]], [.04, .034, .03], 6, 8, { col: brass, metal: .95, rough: .2, irid: .1, paint: (s, u) => glow(s, g, 1.2 * Math.pow(.5 + .5 * Math.cos(u * 26), 8)) });
      for (let i = -1; i <= 1; i += 2) S.tube([[0, .16, 0], [i * .14, .10, 0], [i * .20, .24, 0]], [.035, .032, .006], 7, 7, { col: brass, metal: .95, rough: .18, irid: .1 });
      facetLathe(S, [[0, -.60], [.07, -.68], [0, -.80]], 6, { pat: 6, col: C('#dcd9ff'), emi: C('#9a96ff', 1.43), rough: .05 });
    }
  },
  gudum: {
    rim: C('#d2ff8a', 1.2), anim: SPIN.replace('A.x<.5', 'A.x<-.5') + `if(A.x>3.5){p.z+=abs(p.x)*(.25+.55*sin(T*24.));}`, build(S, M) {
      const g = C('#a8ff3a'); capsule(S, M, C('#2f6a10'), g);
      // firefly: lantern abdomen, thorax, head, wings
      S.ell([0, -.15, 0], [.135, .22, .12], 16, 10, { pat: 6, col: C('#5a8a10'), emi: C('#b8ff40', 1.76), rough: .08, anim: [3, 0, 0, 0] });
      S.ell([0, .11, .02], [.12, .11, .10], 14, 8, { col: C('#5b2f12'), rough: .18, irid: 1, anim: [3, 0, 0, 0] });
      S.ell([0, .245, .03], [.085, .07, .07], 12, 7, { col: C('#2a160c'), rough: .15, irid: 1, anim: [3, 0, 0, 0] });
      S.eye([.05, .27, .06], [.6, .5, .6], .042, { mirror: true, emi: C('#ffe070', 1.32), pupil: .2, anim: [3, 0, 0, 0] });
      S.tube([[.03, .29, .05], [.09, .39, .08], [.18, .43, .06]], [.012, .010, .014], 6, 5, { mirror: true, col: brass, anim: [3, 0, 0, 0] });
      for (const [a, L, w] of [[.35, .50, .12], [-.12, .42, .10]]) M.surf(14, 5, (u, v, p) => { const x = .06 + u * L, h = (v * 2 - 1) * w * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u), .6)), .7); p.x = x * Math.cos(a) - h * Math.sin(a); p.y = .12 + x * Math.sin(a) + h * Math.cos(a); p.z = .08; }, { mirror: true, pat: 8, us: 5, rough: .3, metal: 1.5, irid: 1, col: C('#c8ffb0'), emi: C('#b8ff70', .5), anim: [4, 0, 0, 0] });
      M.halo([0, -.17, .1], .42, C('#b0ff40', .6), [3, 0, 0, 0]);
    }
  },
  kalkan: {
    rim: C('#9fdcff', 1.3), anim: SPIN.replace('A.x<.5', 'A.x<-.5'), build(S, M) {
      const g = C('#3fb8ff'); capsule(S, M, C('#0e4a86'), g);
      const out = t => cr([[0, .40], [.17, .37], [.33, .31], [.33, .06], [.25, -.16], [.11, -.33], [0, -.42]], t, 0), oy = t => cr([[0, .40], [.17, .37], [.33, .31], [.33, .06], [.25, -.16], [.11, -.33], [0, -.42]], t, 1);
      const X = u => { const q = u * 2; return q < 1 ? [out(q), oy(q)] : [-out(2 - q), oy(2 - q)]; };
      S.surf(5, 44, (v, u, p) => { const e = X(u), k = clamp(v); p.x = e[0] * k * .88; p.y = e[1] * k * .88; p.z = .15 - .13 * k * k + .035 * (1 - smooth(0, .07, Math.abs(p.x))); }, { pat: 6, col: C('#1a6ab8'), emi: C('#38b4ff', 1.04), rough: .07, irid: .8, anim: [3, 0, 0, 0] });
      S.surf(56, 8, (u, v, p) => { const e = X(clamp(u)), b = v * TAU, l = Math.hypot(e[0], e[1]) || 1; p.x = e[0] + e[0] / l * .036 * Math.cos(b); p.y = e[1] + e[1] / l * .036 * Math.cos(b); p.z = .01 + .05 * Math.sin(b); }, { col: brass, metal: .95, rough: .16, irid: .1, minU: 40, anim: [3, 0, 0, 0] });
    }
  },
  can: {
    rim: C('#ffb0a0', 1.2), anim: `float hb=pow(.5+.5*sin(T*5.),6.)*.09;if(A.x<.5||A.x>2.5&&A.x<3.5)p*=1.+hb;` + SPIN.replace('A.x<.5', 'A.x<-.5'), build(S, M) {
      const g = C('#ff4a52'); capsule(S, M, C('#8a1420'), g);
      S.surf(22, 36, (v, u, p) => { const t = u * TAU, b = clamp(v) * Math.PI, k = Math.sin(b), hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), z = Math.cos(b); p.x = hx * .0205 * Math.pow(k, .85); p.y = .03 + (hy + 2) * .0205 * Math.pow(k, .85) - .02; p.z = z * .19; }, { pat: 6, col: C('#a0101c'), emi: C('#ff3b48', 1.38), rough: .06, irid: .4, minU: 14, minV: 24, anim: [3, 0, 0, 0] });
      S.tube([[0, .22, 0], [0, .32, 0], [0, .42, 0]], [.075, .05, .055], 5, 10, { col: brass, metal: .95, rough: .18, irid: .1, cap: .2, anim: [3, 0, 0, 0] });
      S.surf(40, 7, (u, v, p) => { const a = u * TAU, b = v * TAU; p.x = Math.cos(a) * (.315 + .022 * Math.cos(b)); p.z = Math.sin(a) * (.20 + .022 * Math.cos(b)); p.y = .10 + .028 * Math.sin(b); }, { col: brass, metal: .95, rough: .18, irid: .1, anim: [3, 0, 0, 0] });
    }
  },
  nova: {
    rim: C('#f3c2ff', 1.3), anim: SPIN, build(S, M) {
      const g = C('#c85aff'); capsule(S, M, C('#4a1480'), g);
      S.ell([0, 0, 0], [.20, .20, .20], 20, 14, { pat: 6, col: C('#f8e8ff'), emi: C('#e6b0ff', 1.76), rough: .06, irid: 1 });
      const D = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [.6, .6, .5], [-.6, .6, .5], [.6, -.6, .5], [-.6, -.6, .5], [.6, .6, -.5], [-.6, .6, -.5], [.6, -.6, -.5], [-.6, -.6, -.5]];
      D.forEach((d, i) => { const l = Math.hypot(...d), q = d.map(x => x / l), big = i < 6; S.spike(q.map(x => x * .15), q, big ? .34 : .20, big ? .095 : .065, { sides: 4, rows: 2, facet: true, prof: u => (big ? .095 : .065) * (1 - u), col: C('#e8c8ff'), rough: .06, irid: 1, paint: (s, u) => glow(s, g, .6 + 1.8 * u) }); });
    }
  }
};
