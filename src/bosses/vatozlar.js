// Vatozlar: two giant mantas, pearl and obsidian. One node each so the game can fly them separately.
import * as THREE from 'three';
import { Geo, Rig, mat, tint, mixM, curve1, clamp, lerp, sstep, damp, TAU, noise, fbm, rng, spline, coreDie, makeUniforms, surface, coreMaterial, haloMaterial, quad } from './kit.js';
import { eye, fan, beads, barnacle, nrm } from './organs.js';

export default function vatozlar(o) {
  const R = new Rig({ ...o, glow: 0xffc860, crack: 0xffd080, rim: 0xffe0b0, rimK: .45, irA: 0xb0a48c, irB: 0xd09aa8, irC: 0x70b4c4, detail: .2, radius: 7 }), n = k => R.n(k);
  const U2 = makeUniforms({ quality: R.quality, glow: 0x38f0ff, crack: 0xc080ff, rim: 0x4a70ff, rimK: .7, irA: 0x0a0c18, irB: 0x241458, irC: 0x1880a0, detail: .2 });
  const TW = [
    { U: R.U, skin: mat(0xb8ac98, { r: .36, m: .15, ir: .6, d: 4 }), deep: mat(0x8a7668, { r: .3, m: .3, ir: .4, d: 4 }), plate: mat(0xcfc0a4, { r: .3, m: .1, ir: .5, d: 4 }), trim: mat(0xe0a850, { r: .24, m: 1, d: 2 }), G: mat(0xffb840, { e: 2.6, r: .3, g: 1 }), S: mat(0xf0d0a0, { e: .22, r: .2, ir: .55 }), core: [0xfff4d0, 0xffa030], eye: 0xffb030, halo: 0xffb850 },
    { U: U2, skin: mat(0x10121e, { r: .2, m: .5, ir: .8, d: 4 }), deep: mat(0x06070e, { r: .3, m: .4, ir: .5, d: 4 }), plate: mat(0x1c1a34, { r: .14, m: .55, ir: .9, d: 4 }), trim: mat(0x6a62a8, { r: .22, m: .9, ir: .4, d: 2 }), G: mat(0x38f0ff, { e: 2.6, r: .3, g: 1 }), S: mat(0x5a40e0, { e: .30, r: .2, ir: .5 }), core: [0xe8fbff, 0x7a40ff], eye: 0x50f4ff, halo: 0x6a60ff }];
  const twins = [], upd = [];
  // planform: s in -1..1 across the span, c 0 leading .. 1 trailing
  const SP = 4.45, LE = a => -2.0 + .25 * a + 2.55 * Math.pow(a, 2.3), TE = a => lerp(2.35 - 1.15 * Math.pow(Math.sin(Math.min(1, a * 1.5) * Math.PI * .5), .9) + .9 * a * a, 1.15, Math.pow(a, 7)) + .22 * Math.sin(a * 11) * (1 - a) * a;
  const W = (s, c, side, q) => { const a = Math.abs(s), l = LE(a), t = Math.max(TE(a), l + .02), body = Math.exp(-(a * a) / .030), th = (.95 * body + .30 * Math.pow(1 - a, 1.1) + .015) * Math.pow(Math.sin(Math.PI * Math.pow(clamp(c), .62)), .75); q[0] = Math.sign(s) * SP * (a - .05 * a * a * c); q[1] = lerp(l, t, c); q[2] = side > 0 ? th : -th * .62; return q; };
  TW.forEach((K, ti) => {
    const node = R.node(R.root, ti ? 3.1 : -3.1, ti ? -.7 : .7, 0), roll = R.node(node), U = K.U, g = new Geo(), fin = new Geo(), rnd = rng(31 + ti), wf = (x) => Math.min(.999, Math.abs(x) / SP); roll.rotation.x = -.12;
    const Mw = (m, x) => ({ ...m, w: wf(x) }), dress = (from) => { for (let i = from; i < g.nv; i++) if (g.f[i * 4 + 1] === 0) g.f[i * 4 + 1] = wf(g.p[i * 3]); };
    g.surf(n(22), n(76), (u, v, q) => { const s = v * 2 - 1; W(s, u, 1, q); const a = Math.abs(s); q[2] += .035 * Math.sin(a * 60) * sstep(.12, .3, a) * Math.sin(Math.PI * u) * (1 - a) + .05 * fbm(q[0] * 1.2, q[1] * 1.2, 2); }, (u, v) => mixM(K.skin, K.deep, sstep(.55, 1, u) * .7 + .3 * Math.pow(Math.abs(v * 2 - 1), 3)), { up: [0, 0, 1], uvs: [1, 1] });
    g.surf(n(12), n(48), (u, v, q) => W(v * 2 - 1, u, -1, q), K.deep, { up: [0, 0, -1] });
    // armoured leading edge: overlapping plates from the shoulder to the wing tip, both sides
    const mk = g.mark();
    for (let i = 0; i < 9; i++) { const s0 = .10 + i * .098, s1 = s0 + .092; g.patch((s, c, q) => W(s, c, 1, q), s0, s1, .035, .40 - .018 * i, { nu: n(3), nv: n(6), h: (x, y) => .07 + .10 * x * (1 - .5 * y), b: .10, k: .35, M: (x, y) => mixM(K.plate, K.trim, y > .9 ? .8 : 0), E: K.trim, up: [0, 0, 1] }); if (i > 2) { const p = W(s1 - .01, .03, 0, []); g.spike([p[0], p[1] + .05, .05], [p[0] + .30, p[1] - .22 + i * .02, .05], .10, K.trim, { n: 4, nv: n(6) }); } }
    for (let i = 0; i < 6; i++) { const s0 = .13 + i * .10; g.patch((s, c, q) => W(s, c, 1, q), s0, s0 + .085, .47 - .012 * i, .70 - .02 * i, { nu: n(2), nv: n(4), h: .06, b: .14, k: .5, M: mixM(K.plate, K.skin, .5), E: K.trim, up: [0, 0, 1] }); }
    // luminous veins sweeping to the tips
    for (let j = 0; j < 5; j++) g.tube((s, q) => { const a = lerp(.12 + .03 * j, .985 - j * .10, s), c = lerp(.44 + j * .10, .30 + j * .13, s) + .03 * Math.sin(s * 9 + j); W(a, clamp(c, 0, .97), 1, q); q[2] += .035; return q; }, s => .042 * (1 - .75 * s) + .006, n(26), 5, (s, v, p) => ({ ...K.G, ph: 1 - s + j * .1 }));
    beads(g, s => { const p = W(.18 + .72 * s, .93, 1, []); return p; }, 12, s => .07 * (1 - .5 * s), s => tint(K.G, { ph: s }), n);
    // cephalic fins: rolled horns framing the mouth
    g.tube((s, q) => { q[0] = .82 + .30 * Math.sin(s * 2.4) - .42 * s * s; q[1] = -1.6 - 1.85 * s; q[2] = .02 + .42 * Math.sin(s * 2.2); return q; }, s => .34 * Math.pow(1 - s, .45) * (.75 + .5 * Math.sin(s * 2.8)) + .02, n(18), n(12), s => mixM(K.plate, K.trim, sstep(.6, 1, s)), { flat: [1.35, .55] }); g.tube((s, q) => { q[0] = .82 + .30 * Math.sin(s * 2.4) - .42 * s * s; q[1] = -1.65 - 1.65 * s; q[2] = .28 + .52 * Math.sin(s * 2.2) * (1 - .15 * s); return q; }, s => .035, n(12), 4, s => tint(K.G, { ph: s }));
    eye(g, [1.12, -1.62, .42], nrm([.55, -.5, .72]), .25, n, { iris: K.eye, lid: K.plate, e: 3 }); eye(g, [1.46, -1.32, .36], nrm([.7, -.3, .72]), .13, n, { iris: K.eye, lid: K.plate, e: 3 });
    for (let i = 0; i < 5; i++) g.tube((s, q) => { W(.115 + .11 * s, .33 + i * .075 + .03 * Math.sin(s * 3), 1, q); q[2] += .02; return q; }, s => .05 * Math.sin(Math.PI * clamp(s, .06, .94)), n(8), 5, tint(K.G, { ph: i * .15, g: 2, e: 3 })); // gill slits wake with the charge
    g.mirror(mk);
    // mouth: wide lamprey slot between the horns
    g.surf(n(8), n(20), (u, v, q) => { const a = (v - .5) * 2, e = u * Math.PI; q[0] = a * .80; q[1] = -1.88 - .12 * (1 - a * a) - .16 * Math.sin(e); q[2] = .12 + .30 * Math.cos(e) * Math.sqrt(1 - a * a * .85) + .02; }, u => u > .3 && u < .7 ? tint(K.G, { e: .8, g: 2 }) : K.trim, { up: [0, -1, 0] });
    // dorsal keel plates in front of and behind the heart
    for (let i = 0; i < 4; i++) { const c0 = .05 + i * .055; g.patch((s, c, q) => { W(s, c, 1, q); }, -.085 - i * .008, .085 + i * .008, c0, c0 + .05, { nu: n(5), nv: n(2), h: .08, b: .16, k: .5, M: K.plate, E: K.trim, up: [0, 0, 1] }); }
    for (let i = 0; i < 5; i++) { const c0 = .63 + i * .062; g.patch((s, c, q) => W(s, c, 1, q), -.10 + i * .012, .10 - i * .012, c0, c0 + .056, { nu: n(5), nv: n(2), h: .09, b: .16, k: .6, M: K.plate, E: K.trim, up: [0, 0, 1] }); const p = W(0.001, c0 + .03, 1, []); g.spike([0, p[1], p[2]], [0, p[1] + .45, p[2] + .55 - i * .07], .11, u => mixM(K.trim, K.G, u * 1.8 - .8), { n: 4, nv: n(6) }); }
    // tail whip (w 1..2)
    g.tube((s, q) => { q[0] = 0; q[1] = 2.1 + 4.0 * s; q[2] = .12 * (1 - s); return q; }, s => .24 * Math.pow(1 - s, 1.2) * (1 + .13 * Math.sin(s * 95)) + .025, n(60), n(8), s => ({ ...mixM(K.skin, K.trim, s), w: 1 + .999 * s })); g.do(h => { h.tr(0, 6.1, 0); for (let i = 0; i < 4; i++) h.do(k => k.ry(i / 4 * TAU).spike([0, -.1, 0], [.32, -.55, 0], .06, { ...K.trim, w: 1.999 }, { n: 4, nv: 5, bow: [.1, .1, 0] })); h.ball(0, .1, 0, .11, .3, .11, { ...K.G, w: 1.999 }, n(8), n(8)); });
    for (let i = 0; i < 6; i++) { const s = .1 + i * .1; g.spike([0, 2.1 + 4.0 * s, .16], [0, 2.1 + 4.0 * s + .3, .48], .06, { ...K.trim, w: 1 + s }, { n: 3, nv: 5 }); }
    // heart socket with eyelid petals (w 2..3, ph azimuth)
    const cz = W(0.001, .5, 1, [])[2]; g.do(h => { h.tr(0, .12, cz - .12); h.lathe([[1.12, -.1, K.trim], [1.08, .14], [.98, .2], [.9, .14], [.86, .0, K.deep], [.6, -.2], [.0, -.3]], n(36), K.trim); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; h.ball(Math.cos(a) * 1.02, Math.sin(a) * 1.02, .2, .05, .05, .04, K.G, 4, 6); }
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; h.surf(n(9), n(8), (u, v, q) => { const f = (v - .5) * 1.12 * (1 - u * .92), r = .93 * (1 - u); q[0] = Math.cos(a + f + u * .5) * r; q[1] = Math.sin(a + f + u * .5) * r; q[2] = .16 + .58 * Math.sqrt(1 - r * r / 1.0) + .05 * Math.sin(v * Math.PI); }, (u, v) => { const m = mixM(K.plate, K.trim, Math.pow(Math.abs(v - .5) * 2, 6)); m.w = 2 + .99 * u; m.ph = i / 7; return m; }, { up: [0, 0, 1] }); } });
    // translucent trailing skirt
    fin.surf(n(8), n(110), (u, v, q) => { const s = v * 2 - 1, a = Math.abs(s); W(s * .985, .955, 0, q); const L = (.75 + .5 * a) * (1 - .8 * Math.exp(-a * a / .008)) * (1 - Math.pow(a, 3)) * (1 + .09 * Math.sin(a * 34)); q[1] += u * L; q[0] += s * u * .30; q[2] += .10 * Math.sin(a * 34 + u * 2) * u; }, (u, v) => { const m = mixM(K.S, tint(K.G, { e: .9, ir: .75 }), u * u * u); m.w = wf((v * 2 - 1) * SP) * .999; m.ph = u; return m; }, { up: [0, 0, 1] });
    dress(0);
    const hx = `.12`, an = `if(w>=2.){float a=ph*6.28318;vec2 ax=vec2(cos(a),sin(a));vec2 c=vec2(0.,${hx});vec2 d=p.xy-c;float h=dot(d,ax)-.93;float z=p.z-${(cz + .02).toFixed(3)};float g=uOpen*2.0;float cs=cos(g),sn=sin(g);vec2 tn=d-ax*dot(d,ax);p.xy=c+ax*(.93+h*cs+z*sn)+tn;p.z=${(cz + .02).toFixed(3)}+z*cs-h*sn;float nh=dot(n.xy,ax);vec2 nt=n.xy-ax*nh;float nz=n.z;n.xy=ax*(nh*cs+nz*sn)+nt;n.z=nz*cs-nh*sn;}
else if(w>=1.){float s=w-1.;p.x+=(sin(uTime*2.1-s*4.5)*1.1+uSway.x)*s*(.25+.75*s);p.z+=cos(uTime*1.6-s*3.)*.35*s;}
else{float s=w;float f=uTime*1.75-s*1.5;float A=.95+uCharge*.35;float d=sin(f)*A*s*s;p.z+=d+.22*s*s;p.x-=sign(p.x)*abs(d)*.22*s;float sl=(cos(f)*(-1.5)*s*s+2.*s*sin(f))*A*.247;n=normalize(n+vec3(-sign(p.x)*sl*n.z,0.,0.));if(ph>0.&&p.y>1.)p.z+=sin(uTime*3.+p.x*2.4)*.08;}`;
    const mb = surface(U, { quality: R.quality, anim: an, disR: 5 }), mf = surface(U, { quality: R.quality, anim: an, memb: .3, disR: 5 }); R.mesh(roll, g, mb); R.mesh(roll, fin, mf, { order: 2 });
    const cn = R.node(roll, 0, .12, cz + .1); R.part(ti ? 'core2' : 'core', cn, 1.25); const cs = new THREE.Mesh(new THREE.SphereGeometry(.70, 26, 18), coreMaterial(U, K.core[0], K.core[1], { freq: 1 })); cn.add(cs); const hm = haloMaterial(U, K.halo, 0, 2.2), hb = new THREE.Mesh(quad(), hm); hb.scale.setScalar(2.6); hb.renderOrder = 5; cn.add(hb);
    const sfx = ti ? 'B' : 'A'; R.muzzle('mouth' + sfx, roll, 0, -1.9, .1); R.muzzle('wingL' + sfx, roll, -3.2, -.3, .1); R.muzzle('wingR' + sfx, roll, 3.2, -.3, .1); R.muzzle('tail' + sfx, roll, 0, 6, 0);
    const own = R.uni(ti ? 'core2' : 'core'); mb.userData.u.uFlash = mf.userData.u.uFlash = own.uFlash; mb.userData.u.uDmg = own.uDmg; const px = { x: node.position.x, r: 0, op: 0, sw: 0 };
    twins.push(node); upd.push((t, dt, S) => { if (ti) { for (const k of ['uTime', 'uCharge', 'uDead', 'uDmg', 'uGlow']) U.uniforms, U[k].value = R.U[k].value; } const vx = dt > 0 ? (node.position.x - px.x) / dt : 0; px.x = node.position.x; px.r = damp(px.r, clamp(vx * .05, -.6, .6), 4, dt); px.sw = damp(px.sw, clamp(-vx * .12, -1.2, 1.2), 2, dt); U.uSway.value.x = px.sw; px.op = damp(px.op, Math.max(S.open, S.dead), 6, dt); U.uOpen.value = px.op; const dies = R.destroy(ti ? 'core2' : 'core', dt, .8); U.uDead.value = Math.max(S.dead, dies); node.visible = !(dies >= 1); own.uFlash.value = Math.max(S.flash, own._pf || 0); own.uDmg.value = Math.max(R.U.uDmg.value, (own._pdm || 0) * .9);
      roll.rotation.set(-.12 + Math.sin(t * .8 + ti * 2) * .05 + S.dead * .3, px.r + Math.sin(t * .6 + ti) * .07, S.dead * (ti ? -.5 : .5)); roll.position.z = Math.sin(t * 1.75 + ti) * .12; cs.scale.setScalar((.88 + .06 * Math.sin(t * 5) + .22 * px.op) * coreDie(U.uDead.value)); hm.uniforms.uH.value = px.op * .55 + S.charge * .15 + U.uDead.value * .8; hb.scale.setScalar(2.3 + U.uDead.value * 2.5); });
  });
  R.finish({ strength: .9, glow: .8 });
  return R.api({ twins, update(t, dt, s) { const S = R.common(t, dt, s); for (const f of upd) f(t + 0, dt, S); } });
}
