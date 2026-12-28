// Cam Ada: the player's own ship, grown huge in crystal. It borrows the hull geometry of ship3d.js and lays its own glass over it.
import * as THREE from 'three';
import { Geo, Rig, mat, mixM, clamp, lerp, damp, rng, TAU, coreDie, surface, coreMaterial, haloMaterial, quad } from './kit.js';
import { createShip } from '../ship3d.js';

// flat facets: every polygon catches the light on its own, seams glow, cracks spread with damage
const FRAG = `{vec3 fN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(fN.z<0.)fN=-fN;normal=normalize(mix(normal,fN,.72));vec3 V=normalize(vViewPosition);float nv=clamp(dot(normal,V),0.,1.);vec4 N=tri(vO*1.3);vec4 M=tri(vO*3.1+.3);
 float fr=pow(1.-nv,2.2);float lum=dot(vC.rgb,vec3(.33));float sp=.5+.5*sin(N.r*16.+nv*9.+uTime*.5);vec3 spec=mix(vec3(.55,.72,1.),vec3(1.,.70,.92),sp);
 diffuseColor.rgb=mix(vec3(.10,.13,.24),vec3(.80,.86,1.),lum*.75)*(.45+.9*N.r);metalnessFactor=.25;roughnessFactor=.07+.1*M.a;
 float seam=smoothstep(.10,.0,M.g)*.35;totalEmissiveRadiance=spec*(fr*.85+seam*(.35+uCharge))+vec3(.75,.6,1.)*step(1.2,vS.z)*(.9+uCharge)+vec3(.20,.24,.40)*(1.-nv)*(.4+N.r);
 float d=clamp(uDmg+uDead,0.,1.4);float ck=smoothstep(.09+.05*d,.0,N.g)*smoothstep(1.-d*.85,1.25-d*.7,N.r+.35);totalEmissiveRadiance+=vec3(1.,.85,1.)*ck*2.4;if(uDead>0.&&N.r*.6+.4*clamp(length(vO)/1.6,0.,1.)<-.2+1.3*uDead)discard;gA=1.;}`;

export default function camada(o) {
  const R = new Rig({ ...o, glow: 0xc090ff, crack: 0xffe0ff, rim: 0xb0a0ff, rimK: .5, detail: 1, radius: 5.6 }), n = k => R.n(k), U = R.U, rnd = rng(60), K = 4.1;
  const body = R.node(R.root), hull = R.node(body); hull.rotation.z = Math.PI; hull.scale.setScalar(K); const ship = createShip({ quality: R.quality, livery: 0 }), src = ship.object3D.children[0], wings = [];
  const glass = own => surface(U, { quality: R.quality, own, frag: FRAG, env: 1.6, disR: 1.5 });
  const add = (mesh, parent, m) => { const g = mesh.geometry.clone(), q = new THREE.Mesh(g, m); q.frustumCulled = false; parent.add(q); return q; };
  add(src.children[0], hull, glass()); [src.children[1], src.children[2]].forEach((w, i) => { const k = i ? 'wingR' : 'wingL', nd = R.node(hull, w.position.x, w.position.y, w.position.z); add(w.children[0], nd, glass(R.uni(k))); wings.push({ k, nd, s: i ? -1 : 1 }); });
  // crystals breaking out of the hull
  const cry = (g, x, y, z, L, r, tx, ty) => g.do(h => { h.aim([x, y, z], [tx, ty, 1]); h.lathe([[r * .9, -.05], [r, 0], [r * 1.08, L * .62], [.0, L]], 6, mat(0xb8a0ff, { r: .06 })); });
  const cg = new Geo(); for (let i = 0; i < 16; i++) { const y = lerp(-.85, .85, rnd()), s = rnd() < .5 ? -1 : 1, x = s * (.10 + .2 * rnd()); cry(cg, x, y, .10, .16 + .26 * rnd(), .028 + .03 * rnd(), s * (.4 + rnd() * .9), (rnd() - .7) * 1.1); } R.mesh(hull, cg, glass());
  wings.forEach(w => { const g = new Geo(), m = w.nd.position.x > 0 ? 1 : -1; for (let i = 0; i < 7; i++) cry(g, m * (.03 + .48 * rnd()), lerp(-.42, .10, rnd()), .05, .14 + .22 * rnd(), .025 + .025 * rnd(), m * (.5 + rnd()), -.6 + rnd() * .4); R.mesh(w.nd, g, glass(R.uni(w.k))); R.part(w.k, R.node(w.nd, m * .26, -.1, .05), 1.5); });
  ship.dispose();
  // loose splinters orbiting it
  const sg = new Geo(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, L = .25 + .5 * rnd(); sg.do(h => { h.rz(a).tr(4.6 + 1.3 * rnd(), 0, (rnd() - .5) * 2).rx(rnd() * 6).ry(rnd() * 6); h.lathe([[0, -L], [L * .28, -L * .2], [L * .24, L * .3], [0, L]], 5, mat(0xc0a8ff, { r: .06 })); }); } const sN = R.node(body); R.mesh(sN, sg, surface(U, { quality: R.quality, frag: FRAG.replace('1.6,0.,1.)', '7.,0.,1.)'), env: 1.6 }));
  const cN = R.node(hull, 0, -.02, .26); R.parts.unshift({ name: 'core', node: cN, r: 1.6 }); const ck = { value: 1 }, cs = new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 18), coreMaterial(U, 0xffffff, 0xd060ff, { k: ck, freq: .9 })); cN.add(cs); const hm = haloMaterial(U, 0xc070ff, .4, 2.3), ha = new THREE.Mesh(quad(), hm); ha.scale.setScalar(.6); ha.renderOrder = 5; cN.add(ha);
  R.finish({ strength: .6, glow: .4 }); let bk = 0;
  return R.api({ update(t, dt, s) { const S = R.common(t, dt, s), D = S.dead; bk = damp(bk, clamp(S.vx * .05, -1, 1), 8, dt); hull.rotation.set(.10 + D * .4, 0, Math.PI - bk * .10); body.rotation.y = bk * .55; const fold = .10 + .28 * Math.abs(bk) + .05 * Math.sin(t * 1.7);
    wings.forEach(w => { const d = R.destroy(w.k, dt), m = w.nd.position.x > 0 ? 1 : -1; w.nd.rotation.y = m * fold; w.nd.visible = d < 1; }); sN.rotation.z = t * .22; sN.rotation.x = .25 * Math.sin(t * .4); sN.scale.setScalar(1 + S.charge * .08 + D * .8); cs.scale.setScalar((.85 + .06 * Math.sin(t * 5) + .35 * S.open) * coreDie(D)); ck.value = 1 + S.open * .5; hm.uniforms.uH.value = .35 + S.open * .5 + S.charge * .5 + D; } });
}
