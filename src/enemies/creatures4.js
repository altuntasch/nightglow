// Fourth voyage: the other shore's machines. ucak (patchwork fighter), drone (four rotors), torpil (torpedo boat), zirh (armoured shell), denizucak (Deniz as wingman).
// Fifth voyage: the night's own. yarasa (bat), golge (shade), goz (sleepless eye), pervane (lamp moth), golgegemi (the player's own shadow).
import { C, clamp, lerp, smooth, bump, mix3, TAU, rng } from './sculpt.js';
const set = (s, c) => { s.r = c[0]; s.g = c[1]; s.b = c[2]; }, glow = (s, c, k) => { s.er += c[0] * k; s.eg += c[1] * k; s.eb += c[2] * k; };
/** a flat wing: root and tip lines [x, yFront, yBack, z], with thickness and an airfoil bulge */
const wing = (S, a, b, th, o) => { for (const g of [1, -1]) for (const f of [1, -1]) S.surf(6, 8, (u, v, p) => { const k = u; p.x = g * lerp(a[0], b[0], k); p.y = lerp(lerp(a[1], a[2], v), lerp(b[1], b[2], v), k); p.z = lerp(a[3], b[3], k) + f * th * (1 - .55 * k) * Math.sqrt(Math.max(0, Math.sin(Math.PI * clamp(v * .9 + .05)))); }, { minU: 4, minV: 6, ...o }); };
const hoop = (S, x, y, z, R, r, o) => S.surf(22, 7, (u, v, p) => { const a = u * TAU, b = v * TAU, q = R + r * Math.cos(b); p.x = x + Math.cos(a) * q; p.y = y + Math.sin(a) * q; p.z = z + r * Math.sin(b); }, o);
const blades = (S, x, y, z, R, col, n = 2) => { for (let k = 0; k < n; k++) for (const f of [1, -1]) S.surf(1, 1, (u, v, p) => { const a = k / n * TAU + (v - .5) * .5, l = lerp(.06, R, u); p.x = x + Math.cos(a) * l; p.y = y + Math.sin(a) * l; p.z = z; }, { exact: true, col, rough: .4, metal: .3, flip: f < 0, anim: [3, x, y, 0] }); };
const SPIN = `if(A.x>2.5&&A.x<3.5){vec2 c=vec2(A.y,A.z);p.xy=r2(T*24.)*(p.xy-c)+c;}`;

const plane = (cream, red, em, o = {}) => ({
  rim: C(o.rim || '#ffd0b0', .9), fill: 1.3, env: 1.5, anim: SPIN + `if(A.x>.5&&A.x<1.5){p.z+=sin(T*3.+p.x)*.02;}`,
  build(S, M) {
    const a = C(cream), r = C(red), dk = C('#20283a'), st = C('#9aa6b4'), G = C(em), br = C('#c8924a');
    S.ell([0, .02, 0], [.21, .86, .22], 20, 26, { col: a, rough: .35, metal: .2, irid: .15, paint: (s, u, v, p) => { if (p.y > .52) set(s, r); if (Math.abs(p.y + .30) < .05) set(s, r); if (Math.abs(Math.sin(p.y * 17)) < .07) { s.r *= .6; s.g *= .6; s.b *= .6; } } });
    wing(S, [.12, .34, -.18, .02], [1.12, .12, -.18, .06], .055, { col: a, rough: .4, metal: .15, irid: .1, paint: (s, u, v) => { if (u > .72 && u < .92) set(s, r); if (Math.abs(v - .74) < .03) { s.r *= .5; s.g *= .5; s.b *= .5; } if (u > .35 && u < .52 && v > .2 && v < .62) set(s, mix3(a, st, .7)); } });
    wing(S, [.08, -.52, -.82, .02], [.46, -.64, -.84, .04], .035, { col: r, rough: .4, metal: .15 });
    for (const f of [1, -1]) S.surf(1, 1, (u, v, p) => { p.x = f * .012; p.y = lerp(-.50, -.86, u) ; p.z = lerp(.05, .42 - .16 * (1 - u), v); }, { exact: true, col: r, flip: f < 0, rough: .4 });
    S.ell([0, .16, .15], [.115, .26, .14], 14, 14, { col: C('#0f2438'), rough: .05, irid: 1, metal: .4 }); S.ell([0, .88, 0], [.10, .13, .10], 12, 10, { col: br, metal: 1, rough: .2 }); blades(S, 0, .97, .02, .40, dk, 3);
    for (const g of [1, -1]) { S.tube([[g * .52, .20, .05], [g * .52, .52, .05]], [.05, .035], 4, 8, { col: dk, metal: .7, rough: .3, cap: 0, paint: (s, u) => glow(s, G, 2.2 * smooth(.8, 1, u)) }); S.ell([g * 1.12, -.02, .06], [.05, .12, .05], 8, 8, { col: G, emi: C(em, 2) }); }
    M.halo([0, -.9, 0], .34, C(em, .35));
  }
});
const ucak = plane('#efe0c4', '#c8402c', '#ff7a3a'), denizucak = plane('#bfeee6', '#1f7f8c', '#5af0e0', { rim: '#90ffe8' });

const drone = {
  rim: C('#b8d8f0', .9), fill: 1.1, env: 1.7, anim: SPIN + `if(A.x>.5&&A.x<1.5){p.z+=sin(T*2.4)*.05;}if(A.x>1.5&&A.x<2.5){p.xy+=vec2(sin(T*1.3)*.05,sin(T*1.9)*.04);}`,
  build(S, M) {
    const st = C('#7f93a6'), dk = C('#1c2434'), am = C('#ffab3a'), wh = C('#d8dfe4');
    S.ell([0, 0, 0], [.42, .42, .28], 24, 16, { col: wh, rough: .3, metal: .3, irid: .2, paint: (s, u, v, p) => { const a = Math.atan2(p.y, p.x); if (Math.abs(Math.sin(a * 2)) < .16) set(s, dk); if (p.z < -.02) set(s, dk); } });
    for (const x of [-1, 1]) for (const y of [-1, 1]) { S.tube([[x * .28, y * .28, 0], [x * .68, y * .62, .04]], [.075, .05], 4, 8, { col: st, metal: .8, rough: .25, cap: 0 }); hoop(S, x * .74, y * .66, .04, .33, .035, { col: dk, metal: .5, rough: .35, minU: 14 }); blades(S, x * .74, y * .66, .06, .30, wh, 2); S.ell([x * .74, y * .66, .06], [.07, .07, .07], 8, 6, { col: am, emi: C('#ffab3a', 1.2) }); }
    S.eye([0, .04, .17], [0, .3, 1], .20, { emi: C('#ff8a2a', 3.2), pupil: .34, anim: [2, 0, 0, 0] }); hoop(S, 0, .04, .20, .22, .035, { col: dk, metal: .9, rough: .2 }); M.halo([0, .05, .3], .55, C('#ff9a3a', .16));
  }
};

const torpil = {
  rim: C('#c8e0a0', .9), fill: 1.1, env: 1.6, anim: SPIN + `if(A.x>.5&&A.x<1.5){p.y+=CH*.10;}`,
  build(S, M) {
    const ol = C('#6f8450'), dk = C('#1e2618'), rd = C('#e04a2a'), br = C('#c89a50'), hot = C('#ff7a2a');
    S.ell([0, -.05, 0], [.34, .92, .28], 20, 26, { col: ol, rough: .45, metal: .35, irid: .1, paint: (s, u, v, p) => { if (Math.abs(p.y - .22) < .03 || Math.abs(p.y + .38) < .03) set(s, dk); const c = Math.sin(p.y * 9 + p.x * 14) * Math.sin(p.x * 11 - p.y * 6); if (c > .45) set(s, mix3(ol, dk, .55)); } });
    for (const g of [1, -1]) { S.ell([g * .52, .06, -.02], [.17, .70, .17], 14, 22, { col: br, metal: .8, rough: .25, anim: [1, 0, 0, 0], paint: (s, u, v, p) => { if (p.y > .46) { set(s, rd); glow(s, hot, .7); } if (Math.abs(p.y - .40) < .035) set(s, dk); } }); S.tube([[g * .26, .1, 0], [g * .44, .1, 0]], [.09, .09], 2, 8, { col: dk, metal: .7, rough: .3, cap: 0 }); blades(S, g * .52, -.70, 0, .18, br, 3); }
    wing(S, [.22, -.5, -.86, 0], [.62, -.74, -.98, .02], .04, { col: dk, metal: .4, rough: .4 }); S.ell([0, .06, .20], [.17, .28, .15], 14, 14, { col: C('#241208'), rough: .06, irid: 1, metal: .3, emi: C('#ff7a2a', .25) });
    S.eye([.10, .60, .15], [.3, .7, .6], .07, { mirror: true, emi: C('#ffb050', 3), pupil: .3 }); M.halo([0, -.95, 0], .4, C('#ff8a3a', .4));
  }
};

const zirh = {
  rim: C('#c0ccdc', .9), fill: 1.0, env: 1.9,
  anim: `if(A.x>.5&&A.x<1.5){float k=smoothstep(.0,.5,CH);p.x+=A.y*k*.26;p.y+=A.z*k*.10;p.z+=k*.05;}else if(A.x>1.5){p.xy*=.72+.42*smoothstep(0.,.6,CH);}`,
  build(S, M) {
    const st = C('#66728a'), lt = C('#a2aebf'), dk = C('#161c2a'), hot = C('#ff8a3a'), br = C('#c08a44');
    S.ell([0, 0, -.06], [.72, .78, .30], 26, 18, { col: dk, metal: .7, rough: .3 }); S.ell([0, 0, .16], [.34, .34, .20], 18, 14, { col: hot, emi: C('#ff7a2a', 2.6), rough: .3, anim: [2, 0, 0, 0] });
    for (const g of [1, -1]) { // two halves of a shell
      S.surf(14, 16, (u, v, p) => { const a = lerp(-1.45, 1.45, v), q = lerp(.10, 1, u), R = .98 * q; p.x = g * (Math.cos(a) * R * .92 + .02); p.y = Math.sin(a) * R * 1.02; p.z = .42 * Math.sqrt(Math.max(0, 1 - q * q * .92)) - .04; }, { col: st, metal: .75, rough: .28, irid: .2, anim: [1, g, 0, 0], paint: (s, u, v) => { if (Math.abs(((v * 4) % 1) - .5) > .46) set(s, dk); if (u > .86) set(s, br); if (u < .12) { set(s, br); glow(s, hot, .5); } if (Math.abs(u - .5) < .025) set(s, lt); } });
      for (let i = 0; i < 4; i++) { const a = -1.1 + i * .73; S.ell([g * Math.cos(a) * .76, Math.sin(a) * .84, .20], [.05, .05, .05], 6, 5, { col: lt, metal: 1, rough: .2, anim: [1, g, 0, 0] }); } S.spike([g * .72, .62, .05], [g * .55, .9, .2], .34, .12, { col: br, metal: .9, rough: .2, anim: [1, g, 0, 0] }); }
    M.halo([0, 0, .35], .6, C('#ff8a3a', .14));
  }
};

const yarasa = {
  rim: C('#9a7cff', 1.4), fill: 1.0, env: 1.2,
  anim: `if(A.x>.5&&A.x<1.5){float s=sign(p.x),w=sin(T*13.)*.75+.15;float x=abs(p.x)-.08;float b=A.y;p.x=s*(.08+x*cos(w*(.6+.6*b)));p.z+=x*sin(w*(.6+.6*b));}`,
  build(S, M) {
    const bk = C('#1c1238'), vi = C('#4a2f9a'), pk = C('#ff4f8f');
    S.ell([0, .02, 0], [.17, .36, .17], 14, 16, { col: bk, rough: .7, irid: .3, paint: (s, u, v, p) => glow(s, vi, .35 * smooth(.05, .2, p.z)) }); S.ell([0, .40, .04], [.16, .17, .15], 12, 12, { col: bk, rough: .7, irid: .3 });
    S.spike([.09, .48, .06], [.3, 1, .1], .30, .075, { mirror: true, col: vi, rough: .6, emi: C('#ff4f8f', .12) }); S.eye([.065, .45, .16], [.2, .4, .9], .055, { mirror: true, emi: C('#ff5a8a', 4), pupil: .3 });
    for (const g of [1, -1]) for (const f of [1, -1]) S.surf(16, 5, (u, v, p) => { const top = .20 + .34 * Math.sin(u * 2.4) - .12 * u * u, sc = .17 * Math.abs(Math.sin(u * Math.PI * 3)), low = -.34 + .10 * u + sc; p.x = g * (.08 + u * 1.12); p.y = lerp(top, low + .32 * smooth(.75, 1, u), v); p.z = f * .012 + .05 * Math.sin(v * 3); }, { minU: 14, minV: 4, flip: (g < 0) !== (f < 0), col: bk, rough: .5, irid: .7, paint: (s, u, v) => { s.a0 = 1; s.a1 = u; set(s, mix3(bk, vi, .25 + .5 * v)); const rib = Math.abs(((u * 3) % 1) - .5) > .45 || v < .08; if (rib) glow(s, pk, .55); } });
    M.halo([0, .2, .2], .5, C('#8a50ff', .16));
  }
};

const golge = {
  rim: C('#b49aff', 1.7), rimK: 1.3, fill: .7, env: .8,
  anim: `float w=sin(T*2.6-p.y*4.+p.x*2.);p.x+=w*.10*smoothstep(.3,-.9,p.y);p.z+=cos(T*2.-p.y*3.)*.08;if(A.x>.5){p.x+=sin(T*3.+A.y*5.)*.12*A.z;p.y-=A.z*(.12+.10*sin(T*2.+A.y));}`,
  build(S, M) {
    const bk = C('#120c26'), vi = C('#3a2a80'), pk = C('#ff6ab0'), R = rng(9);
    S.surf(26, 28, (u, v, p) => { const a = v * TAU, y = lerp(.86, -.62, u), r = .64 * Math.sqrt(Math.max(0, Math.sin(Math.PI * clamp(u * .80)))) * (1 + .05 * Math.sin(a * 5 + u * 6)); p.x = Math.cos(a) * r; p.y = y; p.z = Math.sin(a) * r * .5; }, { minU: 16, minV: 16, col: bk, rough: .8, irid: .5, paint: (s, u, v, p) => { set(s, mix3(bk, vi, smooth(.4, 1, u) * .7)); glow(s, vi, .5 * smooth(.6, 1, u)); } });
    for (let i = 0; i < 7; i++) { const x = lerp(-.52, .52, i / 6), L = .35 + .4 * R(); S.tube([[x, -.40, 0], [x * 1.1, -.7, .03], [x * 1.15, -.7 - L, .02]], [.15, .10, .01], 10, 8, { col: vi, rough: .8, irid: .4, paint: (s, u) => { s.a0 = 1; s.a1 = i; s.a2 = u; glow(s, vi, .5 + .6 * u); } }); }
    for (const g of [1, -1]) S.tube([[g * .44, .22, .1], [g * .86, .34, .2], [g * 1.04, .70, .25]], [.13, .09, .02], 10, 8, { col: bk, rough: .8, irid: .4, paint: (s, u) => { s.a0 = 1; s.a1 = 3 + g; s.a2 = u * .5; glow(s, pk, .6 * u * u); } });
    S.eye([.19, .46, .27], [.15, .3, 1], .125, { mirror: true, emi: C('#ff7ac0', 4), pupil: -.24 }); M.halo([0, .2, .2], 1.0, C('#6a48e0', .18));
  }
};

const goz = {
  rim: C('#ffc0a8', 1.1), fill: 1.1, env: 1.6, coat: .8,
  anim: `if(A.x>.5&&A.x<1.5){float k=smoothstep(.02,.4,CH);float a=A.y*k*1.25;p.yz=r2(a)*p.yz;}else if(A.x>1.5){float an=A.y+T*.35;float l=A.z;p.xy+=vec2(-sin(A.y),cos(A.y))*sin(T*2.6+A.y*3.+l*3.)*.10*l;}`,
  build(S, M) {
    const lid = C('#3a2048'), l2 = C('#7a3a6a'), iv = C('#f0dcc8'), ir = C('#ff6a3a'), dk = C('#160a18');
    S.ell([0, 0, 0], [.60, .60, .52], 30, 22, { col: iv, rough: .12, irid: .3, paint: (s, u, v, p) => { const r = Math.hypot(p.x, p.y); if (p.z > 0) { if (r < .13) set(s, dk); else if (r < .33) { set(s, mix3(ir, C('#ffd060'), .5 + .5 * Math.sin(Math.atan2(p.y, p.x) * 14))); glow(s, ir, 1.5); } else if (r > .42) { const a = Math.atan2(p.y, p.x); if (Math.sin(a * 11 + Math.sin(r * 22) * 1.4) > .86) set(s, C('#d02a3a')); } } } });
    for (const g of [1, -1]) S.surf(12, 24, (u, v, p) => { const a = lerp(0, Math.PI, v), b = lerp(0, Math.PI * .5, u); const R = .68; p.x = Math.cos(a) * R; p.y = g * Math.sin(a) * Math.sin(b) * R; p.z = Math.sin(a) * Math.cos(b) * R * .92; }, { col: lid, rough: .45, irid: .6, minU: 8, minV: 16, anim: [1, g, 0, 0], paint: (s, u) => { set(s, mix3(l2, lid, smooth(0, .5, u))); if (u < .08) glow(s, ir, .8); } });
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, x = Math.cos(a), y = Math.sin(a); S.tube([[x * .56, y * .56, -.12], [x * .84, y * .84, -.10], [x * 1.10, y * 1.10, -.04]], [.085, .055, .012], 8, 7, { col: lid, rough: .5, irid: .6, paint: (s, u) => { s.a0 = 2; s.a1 = a; s.a2 = u; glow(s, ir, .9 * u * u); } }); }
    M.halo([0, 0, .4], .7, C('#ff6a4a', .13));
  }
};

const pervane = {
  rim: C('#ffc890', .6), fill: .75, env: .9,
  anim: `if(A.x>.5&&A.x<1.5){float s=sign(p.x),w=sin(T*9.+A.y*.6)*.8+.1;float x=abs(p.x)-.06;p.x=s*(.06+x*cos(w));p.z+=x*sin(w);}else if(A.x>1.5){p.x+=sin(T*4.+A.y)*.06*A.z;}`,
  build(S, M) {
    const cr = C('#c99a62'), br = C('#8a5530'), or = C('#ff9a4a'), dk = C('#3a2218');
    S.ell([0, -.10, .02], [.12, .46, .13], 12, 20, { col: br, rough: .9, paint: (s, u, v, p) => { if (Math.sin(p.y * 24) > .1) set(s, cr); } }); S.ell([0, .34, .05], [.17, .18, .16], 12, 12, { col: cr, rough: .95 }); S.eye([.09, .46, .10], [.4, .5, .7], .07, { mirror: true, emi: C('#ffb060', 3), pupil: .3 });
    for (const g of [1, -1]) { S.tube([[g * .05, .48, .08], [g * .20, .78, .12], [g * .42, .98, .10]], [.022, .03, .012], 12, 5, { col: cr, rough: .8, paint: (s, u) => { s.a0 = 2; s.a1 = g; s.a2 = u; } });
      for (const f of [1, -1]) for (const [y0, y1, w, h, q] of [[.42, .02, 1.05, .52, 0], [.05, -.42, .72, -.50, 1]]) S.surf(12, 8, (u, v, p) => { const k = Math.sin(u * Math.PI * .92 + .12), c = lerp(y0, y1, .5) + h * u * .62, r = .10 + .34 * k; p.x = g * (.06 + w * u); p.y = c + (v - .5) * 2 * r; p.z = f * .010 + q * -.02 + .04 + .07 * Math.sin(v * Math.PI) * Math.sin(u * 2.8); }, { minU: 9, minV: 6, flip: f < 0, col: cr, rough: .85, irid: .25, paint: (s, u, v) => { s.a0 = 1; s.a1 = q; const d = Math.hypot((u - .58) * 1.6, (v - .5) * 1.1); set(s, mix3(cr, br, smooth(.6, 1, u) * .8)); if (d < .30 && d > .20) set(s, dk); if (d < .20) { set(s, or); glow(s, or, .7); } if (Math.abs(Math.sin(v * 16)) < .10) set(s, mix3(cr, br, .5)); glow(s, or, .05); } }); }
    M.halo([0, .1, .2], .7, C('#ffb870', .10));
  }
};

const golgegemi = { // a ship made of nothing: same outline as the player's, edges lit in warning pink
  rim: C('#ff5a9a', 2.2), rimK: 1.6, fill: .5, env: .5, cap: 4, anim: `p.x+=sin(T*7.+p.y*6.)*.03;if(A.x>.5){p.y-=A.y*(.18+.16*sin(T*8.+A.z));p.x+=sin(T*6.+A.z)*.10*A.y;}`,
  build(S, M) {
    const bk = C('#0c0818'), pk = C('#ff4a90'), vi = C('#5a3ac0'); const E = { col: bk, rough: .9, irid: .4 };
    S.ell([0, .05, 0], [.26, 1.0, .22], 18, 24, { ...E, paint: (s, u, v, p) => glow(s, vi, .25 * smooth(.4, -1, p.y)) }); wing(S, [.14, .30, -.45, 0], [1.02, -.45, -.80, .02], .06, { ...E, paint: (s, u, v) => { if (v < .10) glow(s, pk, 1.2); } });
    for (let i = 0; i < 5; i++) { const x = (i - 2) * .22; S.tube([[x, -.62, 0], [x * 1.1, -1.0, 0], [x * 1.2, -1.45, 0]], [.12, .07, .005], 8, 7, { ...E, paint: (s, u) => { s.a0 = 1; s.a1 = u; s.a2 = i * 1.7; glow(s, vi, .4 + .8 * u); } }); }
    S.eye([.10, .42, .17], [.2, .3, 1], .08, { mirror: true, emi: C('#ff6aa8', 4), pupil: .2 }); M.halo([0, 0, .1], 1.1, C('#ff3a80', .22));
  }
};
export const CREATURES4 = { ucak, drone, torpil, zirh, denizucak, yarasa, golge, goz, pervane, golgegemi };
