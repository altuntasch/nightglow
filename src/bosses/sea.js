// Bits the third voyage's bosses share: a living heart and limbs that follow the hit parts of the simulation.
import * as THREE from 'three';
import { Geo, Rig, mat, mixM, clamp, lerp, sstep, damp, fbm, rng, TAU, coreDie, surface, coreMaterial, haloMaterial, quad } from './kit.js';
export const heart = (R, parent, r, a, b, o = {}) => { const N = R.node(parent, o.x || 0, o.y || 0, o.z || 0); R.parts.unshift({ name: 'core', node: N, r: o.pr || r }); const s = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), coreMaterial(R.U, a, b)); N.add(s); const hm = haloMaterial(R.U, b, 0, 2.2), h = new THREE.Mesh(quad(), hm); h.scale.setScalar(r * 2); h.renderOrder = 5; N.add(h);
  return { N, set(t, S, k = 1) { s.scale.setScalar(r * k * (1 + .04 * Math.sin(t * 5)) * coreDie(S.dead)); hm.uniforms.uH.value = S.open * .55 + S.charge * .35 + S.dead; } }; };
/** an eyelid-like iris of n blades that opens with uOpen */
export const iris = (n, r, M, k = 1.1) => { const g = new Geo(); for (let i = 0; i < n; i++) { const a = i / n * TAU, B = (i + 1.12) / n * TAU; g.surf(4, 6, (u, v, q) => { const c = lerp(a, B, v); q[0] = Math.cos(c) * lerp(.04, r, u); q[1] = Math.sin(c) * lerp(.04, r, u); q[2] = .02 + v * .08; return q; }, { ...M, w: 1, ph: (a + .5) / TAU }, { up: [0, 0, 1] }); } return [g, R => surface(R.U, { quality: R.quality, side: THREE.DoubleSide, anim: `if(w>=1.){float a=ph*6.28318;p.xy+=vec2(cos(a),sin(a))*uOpen*${k.toFixed(2)};p.z-=uOpen*.12;}` })]; };
/** position of a part in model space, with a rest position when no simulation is attached */
export const at = (Q, name, k, rest) => { const q = Q && Q.find(p => p.name === name); return q ? [q.x / k, q.y / k] : rest; };
export const sc = R => R.root.scale.x > .5 ? R.root.scale.x : 1;
