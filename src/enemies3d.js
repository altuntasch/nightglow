// The Deep Ones: twelve instanced, shader-animated creatures, and the pickups.
import * as THREE from 'three';
import { Sculpt } from './enemies/sculpt.js';
import { shellMaterial, membraneMaterial } from './enemies/material.js';
import { CREATURES } from './enemies/creatures.js';
import { PICKUPS as OLD } from './enemies/pickups.js'; import { PICKUPS2 } from './enemies/pickups2.js';
const PICKUPS = { ...OLD, ...PICKUPS2 };

export const ENEMY_TYPES = ['zerre', 'vatoz', 'fener', 'medusa', 'kalamar', 'nautilus', 'denizati', 'balon', 'muren', 'yengec', 'yildiz', 'sandik', 'turna', 'cark', 'mercek', 'murekkep', 'pusulacik', 'ucak', 'drone', 'torpil', 'zirh', 'yarasa', 'golge', 'goz', 'pervane', 'denizucak', 'golgegemi'];
export const PICKUP_KINDS = ['isik', 'igne', 'yelpaze', 'mizrak', 'gudum', 'kalkan', 'can', 'nova', ...Object.keys(PICKUPS2)];
/** distance between eel segments (times scale) that makes drawPart('muren', ...) pieces overlap seamlessly */
export const MUREN_SPACING = 0.5;

const STRIDE = 12, DETAIL = [0.48, 0.66, 1, 1.15];

class Batch {
  constructor(scene, key, spec, cap, shared) {
    this.scene = scene; this.key = key; this.spec = spec; this.cap = cap; this.shared = shared; this.n = 0;
    this.data = new Float32Array(cap * STRIDE);
    this.buf = new THREE.InstancedInterleavedBuffer(this.data, STRIDE); this.buf.setUsage(THREE.DynamicDrawUsage);
    this.range = { start: 0, count: 0 }; this.meshes = []; this.tris = 0;
  }
  build(q) {
    this.clear();
    const d = q < 2 && this.key.startsWith('muren') ? DETAIL[q] * 1.2 : DETAIL[q], S = new Sculpt(d), M = new Sculpt(d); // the eel is painted per vertex, its spots need the rows
    this.spec.build(S, M); this.tris = S.tris + M.tris;
    if (S.tris) this._mesh(S, shellMaterial({ ...this.spec, key: this.key }, this.shared, q), 0);
    if (M.tris) this._mesh(M, membraneMaterial(this.spec, this.shared), 3);
  }
  _mesh(sc, mat, order) {
    const g = sc.build();
    g.setAttribute('iA', new THREE.InterleavedBufferAttribute(this.buf, 4, 0));
    g.setAttribute('iB', new THREE.InterleavedBufferAttribute(this.buf, 4, 4));
    g.setAttribute('iC', new THREE.InterleavedBufferAttribute(this.buf, 4, 8));
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; m.visible = false; m.matrixAutoUpdate = false; m.name = 'deep-' + this.key;
    this.scene.add(m); this.meshes.push(m);
  }
  push(x, y, z, s, rz, bank, ph, tint, flash, charge, fade) {
    if (this.n >= this.cap || fade <= 0.002) return;
    const d = this.data; let o = this.n++ * STRIDE;
    d[o++] = x; d[o++] = y; d[o++] = z; d[o++] = s; d[o++] = rz; d[o++] = bank; d[o++] = ph; d[o++] = tint; d[o++] = flash; d[o++] = charge; d[o++] = fade; d[o] = 0;
  }
  flush() {
    const n = this.n; if (n) { const r = this.buf.updateRanges; this.range.count = n * STRIDE; r.length = 0; r.push(this.range); this.buf.needsUpdate = true; } // upload live instances only
    for (let i = 0; i < this.meshes.length; i++) { const m = this.meshes[i]; m.visible = n > 0; m.geometry.instanceCount = n; }
  }
  clear() { for (const m of this.meshes) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } this.meshes.length = 0; }
}

export class EnemyRenderer {
  constructor(scene, { quality = 2 } = {}) {
    this.scene = scene; this.quality = quality; this.shared = { uT: { value: 0 } }; this.t = 0;
    this.b = {}; this.list = [];
    for (const k in CREATURES) { const c = CREATURES[k], b = new Batch(scene, k, c, c.cap || 80, this.shared); this.b[k] = b; this.list.push(b); b.build(quality); }
    this.murenParts = { head: this.b.murenHead, body: this.b.murenBody, tail: this.b.murenTail };
  }
  setQuality(q) { if (q === this.quality) return; this.quality = q; for (const b of this.list) b.build(q); }
  begin(t) { this.t = t; this.shared.uT.value = t; for (let i = 0; i < this.list.length; i++) this.list[i].n = 0; }
  draw(type, x, y, z, rotZ, bank, scale, phase, flash = 0, charge = 0, tint = 0, fade = 1) {
    if (type === 'muren') { this._eel(x, y, z, rotZ, bank, scale, phase, flash, charge, tint, fade); return; }
    this.b[type].push(x, y, z, scale, rotZ, bank, phase, tint, flash, charge, fade);
  }
  drawPart(type, part, x, y, z, rotZ, bank, scale, phase, flash = 0, charge = 0, tint = 0, fade = 1) {
    this.murenParts[part].push(x, y, z, scale, rotZ, bank, phase, tint, flash, charge, fade);
  }
  /** complete small eel: head, five segments and tail riding a travelling wave */
  _eel(x, y, z, rotZ, bank, scale, phase, flash, charge, tint, fade) {
    const s = scale * 0.68, c = Math.cos(rotZ), n = Math.sin(rotZ), w = this.t * 4.2 + phase, st = MUREN_SPACING * s;
    for (let i = 6; i >= 0; i--) {
      const amp = (0.1 + i * 0.035) * scale, a = w - i * 0.95, lx = Math.sin(a) * amp, ly = (2.6 - i) * st, slope = Math.cos(a) * amp * 0.95 / st;
      const b = i === 0 ? this.murenParts.head : i === 6 ? this.murenParts.tail : this.murenParts.body;
      b.push(x + lx * c - ly * n, y + lx * n + ly * c, z - i * 0.012 * scale, s * (i === 0 ? 1.08 : 1.02 - i * 0.045), rotZ - Math.atan(slope), bank, phase - i * 0.5, tint, flash, charge, fade);
    }
  }
  end() { for (let i = 0; i < this.list.length; i++) this.list[i].flush(); }
  /** triangles per creature at the current quality */
  stats() { const o = {}; for (const b of this.list) o[b.key] = b.tris; return o; }
  dispose() { for (const b of this.list) b.clear(); this.list.length = 0; }
}

export class PickupRenderer {
  constructor(scene, { quality = 2 } = {}) {
    this.quality = quality; this.shared = { uT: { value: 0 } }; this.b = {}; this.list = [];
    for (const k in PICKUPS) { const b = new Batch(scene, 'pk-' + k, PICKUPS[k], PICKUPS[k].cap || 40, this.shared); this.b[k] = b; this.list.push(b); b.build(quality); }
  }
  setQuality(q) { if (q === this.quality) return; this.quality = q; for (const b of this.list) b.build(q); }
  begin(t) { this.shared.uT.value = t; for (let i = 0; i < this.list.length; i++) this.list[i].n = 0; }
  draw(kind, x, y, scale = 1, phase = 0, fade = 1) { this.b[kind].push(x, y, 0.2, scale, 0, 0, phase, 0, 0, 0, fade); }
  end() { for (let i = 0; i < this.list.length; i++) this.list[i].flush(); }
  stats() { const o = {}; for (const b of this.list) o[b.key] = b.tris; return o; }
  dispose() { for (const b of this.list) b.clear(); this.list.length = 0; }
}
