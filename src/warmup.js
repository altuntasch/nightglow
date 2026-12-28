// Shader and buffer warm-up: compiles every material before the player can see it, so nothing stalls on first use.
//   boot:  await warmup(game, f => bar(f))          after `new Game()`, before begin(); again after a quality change
//   boss:  scene.add(boss.object3D); boss.object3D.visible = false; warmBoss(game, boss)   behind the dialog or banner
// Programs are first requested for all materials (the driver links them in parallel), then polled, and only then drawn
// once into a tiny target with the same format and sample count as the real one, a few milliseconds per slice.
import * as THREE from 'three';
import { createShip } from './ship3d.js';
import { RockRenderer } from './rocks.js';

const now = () => performance.now(), BUDGET = 10;
// a hidden tab gets no animation frames, so a timer always backs it up
const breathe = () => new Promise(r => { let done = 0; const f = () => { if (!done) { done = 1; r(); } }; requestAnimationFrame(f); setTimeout(f, 40); });

/** hands the thread back once the current slice is used up; remembers the longest block */
class Slicer {
  constructor() { this.t = now(); this.longest = 0; }
  async next(force) { const d = now() - this.t; if (d > this.longest) this.longest = d; if (!force && d < BUDGET) return; await breathe(); this.t = now(); }
}

const meshesOf = root => { const L = []; root.traverse(o => { if (o.isMesh && o.material && o.geometry) L.push(o); }); return L; };

function target(game) {
  const p = game.post._rt, samples = p ? p.samples : 0;
  const t = new THREE.WebGLRenderTarget(32, 32, { type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: false, generateMipmaps: false, samples }); t.resolveDepthBuffer = false; return t;
}

function compileOne(game, rt, mesh) {
  const r = game.r, old = r.getRenderTarget(); r.setRenderTarget(rt);        // the target's colour space is part of the program key
  try { r.compile(mesh, game.cam, game.scene); } finally { r.setRenderTarget(old); }  // game.scene supplies lights and environment, also part of the key
}

/** draws only the given meshes, whatever their parents' visibility, with the real lights and at least one instance each */
function drawOnly(game, rt, list) {
  const r = game.r, s = game.scene, kids = s.children, auto = s.matrixWorldAutoUpdate, old = r.getRenderTarget(), ac = r.autoClear;
  const save = list.map(m => [m, m.visible, m.frustumCulled, m.count, m.geometry.instanceCount]);
  for (const m of list) { m.visible = true; m.frustumCulled = false; if (m.isInstancedMesh && !m.count) m.count = 1; if (m.geometry.isInstancedBufferGeometry && !m.geometry.instanceCount) m.geometry.instanceCount = 1; }
  s.children = [game.env.lights, ...list]; s.matrixWorldAutoUpdate = false; r.autoClear = true;
  try { r.setRenderTarget(rt); r.render(s, game.cam); }
  finally { s.children = kids; s.matrixWorldAutoUpdate = auto; r.autoClear = ac; r.setRenderTarget(old); for (const [m, v, f, c, n] of save) { m.visible = v; m.frustumCulled = f; if (m.isInstancedMesh) m.count = c; if (m.geometry.isInstancedBufferGeometry) m.geometry.instanceCount = n; } }
}

/** compile, wait for the driver, draw once. `alive` stops the job when its objects were disposed meanwhile */
async function warm(game, rt, list, sl, alive = () => true, tick) {
  const props = game.r.properties, step = () => tick && tick(.5 / list.length);
  if (!game.r.extensions.has('KHR_parallel_shader_compile')) {               // no way to poll: one at a time, or the first draw would wait for all of them
    for (const m of list) { if (!alive()) return false; compileOne(game, rt, m); drawOnly(game, rt, [m]); step(); step(); await sl.next(); }
    return true;
  }
  for (const m of list) { if (!alive()) return false; compileOne(game, rt, m); step(); await sl.next(); }
  const t0 = now(), ready = m => { const p = props.get(m.material).currentProgram; return !p || p.isReady(); };
  for (const m of list) while (alive() && !ready(m) && now() - t0 < 15000) await sl.next(true);
  for (const m of list) { if (!alive()) return false; drawOnly(game, rt, [m]); step(); await sl.next(); }
  return true;
}

/**
 * Everything that can appear outside boss fights and other sectors (env.preload and setSector prepare those themselves).
 * Keeps a few hidden "keeper" objects: three.js deletes a program when its last material is disposed, and wings, captured
 * ships and rocks are disposed between levels.
 */
export async function warmup(game, onProgress = () => {}, { post = true } = {}) {   // post: false when the canvas is visible (quality change in play)
  if (game._warm && game._warm.busy) return game._warm.busy;
  const W = game._warm = game._warm || { keep: [] }, run = async () => {
    const sl = new Slicer(), t0 = now(), rt = target(game), q = game.q, old = W.keep; W.keep = []; let done = 0; const say = d => { done = Math.min(1, done + d); onProgress(done); };
    try {
      // the post chain at its real size; the picture is an empty scene, so this comes first, while the boot screen is certainly up
      if (post) { const kids = game.scene.children; game.scene.children = [game.env.lights]; try { game.post.render(game.scene, game.cam, 0, 0, game.env.look); } finally { game.scene.children = kids; } }
      // ships: every livery is built once (ship3d keeps the geometry), one ship per quality in use stays as a keeper
      const made = new Set(), kq = new Set(), jobs = [[q, 0], [q, 1], [Math.min(q, 2), 0], [Math.min(q, 2), 1], [Math.min(q, 2), 2], [Math.min(q, 1), 0]].filter(([a, b]) => { const k = a + '/' + b; return !made.has(k) && made.add(k); });
      const ships = game.ships.map(s => s.object3D);
      for (const [a, b] of jobs) { const s = createShip({ quality: a, livery: b }); if (kq.has(a)) s.dispose(); else { kq.add(a); W.keep.push(s); ships.push(s.object3D); } say(.25 / jobs.length); await sl.next(true); }
      const rk = new RockRenderer(new THREE.Group()); rk.use(Math.max(0, game.env.index)); W.keep.push(rk); await sl.next();
      const list = [...ships.flatMap(meshesOf), ...rk.m, ...meshesOf(game.env.root)], seen = new Set(list);
      for (const o of game.scene.children) if (o !== game.env.root) for (const m of meshesOf(o)) if (!seen.has(m)) { seen.add(m); list.push(m); }  // enemies, pickups, bullets, effects, beams, darkness
      await warm(game, rt, list, sl, undefined, d => say(d * .7));
      await sl.next(true); onProgress(1);
    } finally { rt.dispose(); for (const o of old) o.dispose(); }
    return { ms: Math.round(now() - t0), longest: Math.round(sl.longest), programs: game.r.info.programs.length };
  };
  W.busy = run(); try { return await W.busy; } finally { W.busy = null; }
}

/** Prepares a freshly created boss while a dialog or the level banner is up. Resolves to false if the boss was disposed first. */
export async function warmBoss(game, boss) {
  const root = boss.object3D, had = !!root.parent, rt = target(game), sl = new Slicer(); root.updateMatrixWorld(true);
  try { return await warm(game, rt, meshesOf(root), sl, () => !had || !!root.parent); } finally { rt.dispose(); boss.warmLongest = Math.round(sl.longest); }
}
