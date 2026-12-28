// Third voyage: things from the map maker's drawers. turna (paper crane), cark (gear), mercek (lens), murekkep (ink blot),
// and pusulacik, the small body Pusula wears when it flies beside the player.
import { C, clamp, lerp, smooth, bump, mix3, TAU, rng } from './sculpt.js';
const set = (s, c) => { s.r = c[0]; s.g = c[1]; s.b = c[2]; }, glow = (s, c, k) => { s.er += c[0] * k; s.eg += c[1] * k; s.eb += c[2] * k; };
/** a folded sheet: flat triangle with thickness, printed with ruled lines */
const sheet = (S, a, b, c, o = {}) => { const h = o.h ?? .018; for (const g of [1, -1]) S.surf(1, 6, (u, v, p) => { const k = u; for (const [i, q] of [['x', 0], ['y', 1], ['z', 2]]) p[i] = lerp(a[q], lerp(b[q], c[q], v), k); p.z += g * h; }, { exact: true, rough: .82, irid: .05, flip: g < 0, ...o }); };

const turna = {
  rim: C('#ffd0c0', .7), rimK: .8, fill: 1.5, coat: .05, env: .7,
  anim: `if(A.x>.5&&A.x<1.5){float s=sign(p.x),w=sin(T*6.5)*.62+.18-CH*.45;float x=abs(p.x)-.07;p.x=s*(.07+x*cos(w));p.z+=x*sin(w);}else if(A.x>1.5){p.x+=sin(T*3.2)*.07*A.y;}`,
  mark: `if(pid==0){float l=abs(fract(vPat.z*7.)-.5);float w=fwidth(vPat.z*7.);alb=mix(alb,vec3(.20,.26,.55),(1.-smoothstep(.02,.02+w*1.5,l))*.55*vPat.x);}`,
  build(S, M) {
    const pa = C('#f0c8a0'), pb = C('#d88a78'), rd = C('#ff2a48'), ink = C('#2a2f55'); const P = (col, a = 1, an = [0, 0, 0, 0], k = 0) => ({ col, vs: 1, anim: an, paint: (s, u, v) => { s.pv = u; s.amt = a; glow(s, rd, k * smooth(.55, 1, u)); s.ao = .75 + .25 * u; } });
    for (const g of [1, -1]) { const W = [1, 0, 0, 0]; // wings: two folds each, tips dipped in red
      sheet(S, [g * .06, .26, .08], [g * .98, .30, .10], [g * .50, -.16, .12], P(pa, .9, W, .55)); sheet(S, [g * .06, .26, .08], [g * .50, -.16, .12], [g * .06, -.34, .08], P(pb, .9, W));
      sheet(S, [g * .98, .30, .10], [g * .72, .02, .11], [g * .80, .24, .16], P(rd, 0, W, .3));
      sheet(S, [0, .42, .16], [g * .20, .02, -.02], [0, -.46, .18], P(pa, .5)); sheet(S, [0, .42, -.10], [g * .20, .02, -.02], [0, -.46, -.10], P(pb, .4)); // body
      sheet(S, [g * .01, .36, .14], [g * .085, .74, .24], [0, .80, .32], P(pa, .3)); sheet(S, [g * .01, .36, .02], [g * .085, .74, .24], [0, .34, .16], P(pb, .2)); // neck
      sheet(S, [0, .82, .32], [g * .09, .76, .24], [g * .02, 1.10, .14], P(rd, 0, [0, 0, 0, 0], .6)); // beak
      sheet(S, [0, -.36, .14], [g * .10, -.62, .16], [0, -1.04, .34], P(pa, .3, [2, 1, 0, 0])); sheet(S, [0, -.36, -.02], [g * .10, -.62, .16], [0, -1.04, .34], P(pb, .3, [2, 1, 0, 0])); }
    S.eye([.055, .78, .30], [.6, .3, .8], .05, { mirror: true, emi: C('#ff5a6a', 3), pupil: .3 });
    M.halo([0, .1, .2], .55, C('#ff7a7a', .10));
  }
};

const gearR = (a, n, r0, r1) => { const k = Math.cos(a * n); return lerp(r0, r1, smooth(-.35, .35, k)); };
const cark = {
  rim: C('#ffc878', 1.0), fill: 1.1, env: 1.7,
  anim: `if(A.x>.5&&A.x<1.5){p.xy=r2(uT*(1.2+CH*5.)+PH)*p.xy;}else if(A.x>1.5&&A.x<2.5){vec2 c=vec2(A.y,A.z);p.xy=r2(-(uT*(1.2+CH*5.)+PH)*1.9)*(p.xy-c)+c;}`,
  build(S, M) {
    const br = C('#d8963c'), dk = C('#4a2a14'), st = C('#8fa0b0'), hot = C('#ff8a30'), bl = C('#7fe0ff');
    const gear = (cx, cy, z, R, n, th, col, an) => { S.surf(5, n * 10, (v, u, p) => { const a = u * TAU, r = gearR(a, n, R * .80, R), V = [[1, -.5], [1, .5], [.90, .62], [.56, .62], [.50, .30], [.42, .30]], i = clamp(Math.floor(v * 5), 0, 4), f = v * 5 - i, k = lerp(V[i][0], V[i + 1][0], f), Z = lerp(V[i][1], V[i + 1][1], f), rr = k > .85 ? r * k : R * .8 * k / .9; p.x = cx + Math.cos(a) * rr; p.y = cy + Math.sin(a) * rr; p.z = z + Z * th; }, { col, rough: .24, metal: .95, irid: .25, minU: 5, minV: n * 8, anim: an, paint: (s, v, u) => { const w = v * 5; if (w > 3.2) set(s, mix3(col, dk, .75)); if (w > 1.7 && w < 2.4) set(s, mix3(col, [1, .9, .7], .35)); } }); };
    gear(0, 0, 0, .92, 12, .22, br, [1, 0, 0, 0]);
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; S.tube([[Math.cos(a) * .14, Math.sin(a) * .14, .06], [Math.cos(a) * .46, Math.sin(a) * .46, .06]], [.075, .055], 3, 8, { col: br, metal: .9, rough: .25, cap: 0, anim: [1, 0, 0, 0] }); }
    gear(.66, .54, -.16, .42, 8, .16, st, [2, .66, .54, 0]); gear(-.70, -.44, -.18, .36, 7, .16, st, [2, -.70, -.44, 0]);
    S.ell([0, 0, .05], [.24, .24, .26], 20, 14, { col: dk, metal: .7, rough: .3, irid: .4 }); S.eye([0, .02, .17], [0, .25, 1], .185, { emi: C('#ff9a3a', 3), pupil: .36 });
    S.surf(24, 8, (u, v, p) => { const a = u * TAU, b = v * TAU, r = .235 + .035 * Math.cos(b); p.x = Math.cos(a) * r; p.y = Math.sin(a) * r; p.z = .17 + .035 * Math.sin(b); }, { col: br, metal: 1, rough: .16 });
    M.halo([0, 0, .3], .62, C('#ff9a40', .16));
  }
};

const mercek = {
  rim: C('#b0e0ff', 1.1), fill: 1.1, env: 2,
  anim: `float b=sin(T*2.1);if(A.x>.5&&A.x<1.5){float a=A.y+uT*.5;p.xy+=vec2(cos(a),sin(a))*(.05*b+CH*.10);p.xy=r2(uT*.5)*p.xy;}else if(A.x>1.5){float q=1.-CH*.45;p.xy*=q;}`,
  build(S, M) {
    const br = C('#c89a58'), dk = C('#2a2030'), gl = C('#8fe0ff'), pk = C('#ff70c0');
    const hoop = (R, r, z, col, o = {}) => S.surf(48, 9, (u, v, p) => { const a = u * TAU, b = v * TAU, q = R + r * Math.cos(b); p.x = Math.cos(a) * q; p.y = Math.sin(a) * q; p.z = z + r * .9 * Math.sin(b); }, { col, metal: .95, rough: .18, irid: .3, minU: 30, ...o });
    hoop(.74, .11, 0, br); hoop(.63, .05, .10, dk); hoop(.86, .035, 0, br, { paint: (s, u) => { if (Math.cos(u * TAU * 24) > .7) set(s, dk); } });
    for (let k = 0; k < 4; k++) { const a = (k + .5) / 4 * TAU, x = Math.cos(a), y = Math.sin(a); S.tube([[x * .78, y * .78, .02], [x * .98, y * .98, .05], [x * 1.14, y * 1.14, .0]], [.09, .065, .012], 6, 8, { col: br, metal: .9, rough: .2, anim: [1, a, 0, 0], paint: (s, u) => glow(s, pk, 2.4 * smooth(.6, 1, u)) }); }
    S.ell([0, 0, -.05], [.62, .62, .16], 30, 14, { col: C('#0c1830'), rough: .06, irid: 1, metal: .1, paint: (s, u, v, p) => { const r = Math.hypot(p.x, p.y); glow(s, gl, .10 + .5 * bump(r, .40, .05) + .25 * bump(r, .20, .03)); } });
    S.eye([0, 0, .08], [0, .1, 1], .27, { emi: C('#ff7ac8', 3.2), pupil: -.30, anim: [2, 0, 0, 0], ext: .55 });
    M.ell([0, 0, .16], [.62, .62, .24], 30, 14, { col: C('#a8dcff'), rough: .05, metal: 1.1, irid: 1, emi: C('#60b8ff', .10) }); M.halo([0, 0, .3], .8, C('#70c0ff', .13));
  }
};

const murekkep = {
  rim: C('#6a7cff', 1.5), fill: .9, env: 1.8, coat: 1,
  anim: `float r=length(p.xy);float w=sin(T*3.+atan(p.y,p.x)*3.)*.5+sin(T*4.3-atan(p.y,p.x)*5.)*.35;p*=1.+.06*w*smoothstep(.1,.6,r);p.y+=sin(T*2.)*.05;if(A.x>.5){float k=A.y;p.x+=sin(T*3.4-k*3.+A.z)*.13*k;p.y-=(.12+.08*sin(T*2.2+A.z))*k*(1.+CH);}`,
  build(S, M) {
    const nk = C('#0b0a26'), vi = C('#3a2a9a'), cy = C('#22d8f0'), R = rng(77);
    S.ell([0, .16, 0], [.62, .56, .42], 40, 26, { col: nk, rough: .05, irid: 1, metal: .2, minU: 24, minV: 16, def: p => { const a = Math.atan2(p.y, p.x), k = 1 + .10 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 9); p.x *= k; p.y *= k; }, paint: (s, u, v, p) => { set(s, mix3(nk, vi, smooth(.1, .5, p.z) * .5)); glow(s, cy, .55 * bump(Math.hypot(p.x, p.y - .1), .52, .05)); } });
    for (let k = 0; k < 7; k++) { const x = lerp(-.46, .46, k / 6), L = .45 + .45 * R() + .25 * (1 - Math.abs(x) * 2), r = .10 + .05 * R(), ph = R() * 6; S.tube([[x, .0, 0], [x * 1.05, -.3 * L, .02], [x * .95, -.75 * L, .03], [x, -1.02 * L, .02], [x, -1.22 * L, .02]], [r * 1.5, r * .8, r * .5, r * 1.15, .01], 16, 10, { col: nk, rough: .05, irid: 1, metal: .2, cap: .1, paint: (s, u) => { s.a0 = 1; s.a1 = u; s.a2 = ph; set(s, mix3(nk, vi, u * .6)); glow(s, cy, .9 * bump(u, .80, .10)); } }); }
    for (const [x, y, r] of [[.72, .52, .10], [-.76, .38, .13], [-.58, .72, .07], [.62, .80, .06]]) S.ell([x, y, 0], [r, r, r], 12, 9, { col: nk, rough: .05, irid: 1, emi: C('#22d8f0', .12) });
    S.eye([.21, .26, .32], [.25, .1, 1], .135, { mirror: true, emi: C('#40f0ff', 3), pupil: .28 }); M.halo([0, .1, .2], .95, C('#4038c0', .22));
  }
};

const pusulacik = { // Pusula itself: a palm-sized compass with a star spark inside, on two little fins
  rim: C('#ffe0a0', 1.0), fill: 1.4, env: 2, cap: 4,
  anim: `if(A.x>.5&&A.x<1.5){p.z+=sin(T*9.)*.10*A.y;}else if(A.x>1.5&&A.x<2.5){p.xy=r2(sin(T*1.7)*.5+sin(T*4.1)*.18)*p.xy;}`,
  build(S, M) {
    const br = C('#e0a850'), iv = C('#fff2d8'), rd = C('#ff5a4a'), nv = C('#1a2a58'), sp = C('#7dffe8');
    S.surf(44, 12, (u, v, p) => { const a = u * TAU, b = v * TAU, q = .56 + .10 * Math.cos(b); p.x = Math.cos(a) * q; p.y = Math.sin(a) * q; p.z = .13 * Math.sin(b); }, { col: br, metal: 1, rough: .16, irid: .3, minU: 28 });
    S.ell([0, 0, -.03], [.55, .55, .10], 32, 10, { col: iv, rough: .4, irid: .1, paint: (s, u, v, p) => { const r = Math.hypot(p.x, p.y), a = Math.atan2(p.y, p.x); if (r > .40 && Math.cos(a * 16) > .55) set(s, nv); else if (r < .36) set(s, mix3(nv, iv, .08)); glow(s, sp, .35 * bump(r, .37, .03)); } });
    for (const [g, c] of [[1, rd], [-1, iv]]) S.surf(1, 4, (u, v, p) => { const a = v * TAU + TAU / 8; p.x = Math.cos(a) * .10 * (1 - u); p.y = g * .46 * u; p.z = .12 + Math.sin(a) * .06 * (1 - u); }, { exact: true, facet: true, col: c, metal: .3, rough: .2, emi: g > 0 ? C('#ff5a4a', .8) : C('#c8fff4', .3), anim: [2, 0, 0, 0] });
    S.ell([0, 0, .13], [.085, .085, .07], 12, 8, { col: sp, emi: C('#a0fff0', 3.5), rough: .2 }); S.surf(22, 7, (u, v, p) => { const a = u * TAU, b = v * TAU, q = .13 + .035 * Math.cos(b); p.x = Math.cos(a) * q; p.y = .76 + Math.sin(a) * q; p.z = .035 * Math.sin(b); }, { col: br, metal: 1, rough: .16 });
    M.fin([[.56, .22, 0], [.62, 0, 0], [.54, -.24, 0]], [[.96, .10, .05], [1.12, -.16, .06], [.86, -.44, .04]], 12, 4, { mirror: true, ribs: 5, scallop: .2, col: C('#8ffff0'), rough: .3, metal: 1.2, irid: .6, emi: C('#5af0e0', .5), paint: (s, u, v) => { s.a0 = 1; s.a1 = v; } });
    M.halo([0, 0, .2], .9, C('#50e8d8', .20));
  }
};
export const CREATURES3 = { turna, cark, mercek, murekkep, pusulacik };
