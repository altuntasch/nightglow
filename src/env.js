// YAKAMOZ environments: eight painted, layered backdrops with their light rigs. See docs/CONTRACT.md.
// Extras beyond the contract: setSector(i,{instant,level:0..4}) gives every level of a sector its own stretch of scenery
// (calling it again with another level flies on to it), preload(i) prepares a
// sector in the background, `ready` tells whether the last requested sector is fully on screen.
import * as THREE from 'three';
import { Baker, bakeDetail, clamp, lerp } from './env/core.js';
import { skyMaterial, bakeWisps, skyMesh, airMesh } from './env/sky.js';
import { pointsMesh } from './env/stars.js';
import { SECTORS } from './env/sectors.js';

const SKY = [1024, 1280, 2048, 2560], DET = [256, 512, 512, 1024], WSP = [384, 512, 768, 1024], STRIPS = [8, 12, 24, 32], FADE = 2;
const v3 = a => ({ value: new THREE.Vector3(...a) }), nrm = a => ({ value: new THREE.Vector3(...a).normalize() }), mul = (a, k) => a.map(x => x * k);
const lerpA = (o, a, b, k) => { for (let i = 0; i < o.length; i++) o[i] = lerp(a[i], b[i], k); };

class Environment {
  constructor(scene, renderer, { quality = 2 } = {}) {
    this.scene = scene; this.r = renderer; this.quality = quality; this.root = new THREE.Group(); this.root.name = 'env'; this.root.matrixAutoUpdate = false; scene.add(this.root);
    this.key = new THREE.DirectionalLight(); this.rim = new THREE.DirectionalLight(); this.hemi = new THREE.HemisphereLight(); this.lights = new THREE.Group(); this.lights.add(this.key, this.key.target, this.rim, this.rim.target, this.hemi); scene.add(this.lights);
    this.look = { exposure: 1, bloom: 1, saturation: 1, contrast: 1, tint: [1, 1, 1], lift: [0, 0, 0], vignette: .3, haze: .3 };
    this.keyMul = this.rimMul = 1; this.scroll = 0; this.skyV = 0; this.airV = 0; this.warp = 0; this.mix = 1; this.jump = 0; this.level = 0; this.cur = null; this.next = null; this.pre = null; this.pose = null; this.index = -1;
    this.pmrem = new THREE.PMREMGenerator(renderer); this.envRT = null; this.dummy = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); this._px = new THREE.Vector2(); this._f = new THREE.Vector3();
    this._from = null; this._base();
  }
  _base() { // resources that depend on the quality level only
    this.baker = new Baker(this.r); this.det = bakeDetail(this.baker, DET[this.quality]); this.wsp = bakeWisps(this.baker, WSP[this.quality]);
    this.U = { uTime: { value: 0 }, uScroll: { value: 0 }, uView: { value: new THREE.Vector4(52, .268, 1.78, 1) }, uBeat: { value: 0 }, uPropK: { value: .55 }, uDanger: { value: 0 }, uWarp: { value: 0 }, uCam: { value: new THREE.Vector2() }, uSkyV: { value: 0 }, uAirV: { value: 0 }, uPx: { value: new THREE.Vector2(1920, 1080) }, uFadeAll: { value: 1 }, tDet: { value: this.det.texture } };
    this.starU = null; this.pts = pointsMesh(this, false); this.bok = pointsMesh(this, true); this.root.add(this.pts, this.bok);
  }
  get ready() { return !this.next; }
  // A sector is assembled step by step so that loading never blocks a frame for long
  _create(i, instant) {
    const d = SECTORS[i], q = this.quality, S = SKY[q], g = new THREE.Group(); g.matrixAutoUpdate = false; g.visible = false; this.root.add(g);
    const k = mul(d.key.col, d.key.int * .42), sec = {
      i, def: d, group: g, props: [], done: false, U: {
        uFade: { value: 0 }, uFadeP: { value: 0 }, uKeyDir: nrm(d.key.dir), uKeyCol: v3(k), uRimCol: v3(mul(d.rim.col, d.rim.int * .36)), uRimDir: nrm([d.rim.dir[0], d.rim.dir[1], d.rim.dir[2] * .35]), uAmbUp: v3(mul(d.hemi.sky, d.hemi.int * .62)), uAmbDn: v3(mul(d.hemi.ground, d.hemi.int * .62)), uHaze: v3(d.haze), uFogD: { value: d.fog },
        uTop: v3(d.top), uBot: v3(d.bot), uMulT: v3(d.mulT), uMulB: v3(d.mulB), uCalm: { value: new THREE.Vector4(...d.calm) }, uFlow: { value: d.flow }, uSat: { value: d.sat }, uNar: { value: d.narrow ?? .42 }, uCorr: v3(d.corr || [1, 1, 1]), uW0: v3(d.wisp[0]), uW1: v3(d.wisp[1]), uWk: { value: new THREE.Vector4(...d.wk) }, uSh: { value: new THREE.Vector4(...(d.sh || [0, 0, 1, 0])) }, uShC: v3(d.shC || [0, 0, 0])
      }
    };
    sec.sky = new THREE.WebGLRenderTarget(S, S, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    sec.job = this._load(sec, instant); if (instant) { while (!sec.job.next().done); } return sec;
  }
  * _load(sec, instant) {
    const { def, group: g } = sec, add = (m, prop) => { m.matrixAutoUpdate = false; g.add(m); if (prop) sec.props.push(m); return m; };
    const pu = { ...sec, U: { ...sec.U, uFade: sec.U.uFadeP } };
    const m = skyMaterial(this.baker, sec.i); m.uniforms.uRes.value.set(sec.sky.width, sec.sky.height);
    if (!instant) { this.baker.mesh.material = m; yield* this._compile(this.baker.scene, this.baker.cam); }
    const n = STRIPS[this.quality]; for (let i = 0; i < n; i++) { this.baker.run(m, sec.sky, i / n, (i + 1) / n); yield; } m.dispose();
    sec.skyM = add(skyMesh(this, sec, sec.sky.texture)); sec.skyM.renderOrder = -1000;
    for (const o of def.build(this, pu)) { add(o, true); yield; }
    sec.air = add(airMesh(this, sec, this.wsp.texture, -30)); yield;
    if (!instant) { g.visible = true; for (const o of g.children) yield* this._compile(o, this.camera || this.baker.cam, this.scene); g.visible = false; }
    sec.done = true;
  }
  * _compile(obj, cam, target = null) { // compile against a float target, off the main thread where the driver allows it; target = the scene whose lights it will be drawn with (part of the program key)
    if (!this.r.compileAsync) return; const old = this.r.getRenderTarget(); this.r.setRenderTarget(this.dummy); let ok = false; const n = performance.now();
    try { (this._cp = this.r.compileAsync(obj, cam, target)).then(() => { ok = true; }, () => { ok = true; }); } catch { ok = true; } this.r.setRenderTarget(old);
    while (!ok && performance.now() - n < 4000) yield 'wait';
  }
  _free(s) { if (!s) return; this.root.remove(s.group); const kill = () => { s.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); s.sky.dispose(); }; if (this._cp) this._cp.then(kill, kill); else kill(); }
  _env(i) { // image based light: a gradient dome with a few very bright softboxes
    const d = SECTORS[i].env, s = new THREE.Scene(), C = a => new THREE.Color().setRGB(...a, THREE.LinearSRGBColorSpace), tmp = [];
    const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: C(d.top) }, b: { value: C(d.mid) }, c: { value: C(d.bot) } }, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform vec3 a,b,c;void main(){float y=normalize(v).y;gl_FragColor=vec4(y>0.?mix(b,a,pow(y,.8)):mix(b,c,pow(-y,.6)),1.);}' })); s.add(dome); tmp.push(dome);
    const box = (col, k, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(mul(col, k)), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); tmp.push(m); };
    const kx = Math.sign(SECTORS[i].key.dir[0]) || -1;
    box(d.soft, 2.4, 9, 5, [kx * 6, 12, 9]); box(d.soft, 1.1, 16, 1.6, [-kx * 2, 7, 14]); box(d.soft, 1.8, 2, 14, [kx * 15, 2, 4]); box(d.side, 1.5, 2.2, 12, [-kx * 15, 1, 5]); box(d.strip, 2.6, 22, 2.6, [0, -13, -5]); box(d.strip, 1.7, 3, 10, [-kx * 13, -6, -9]); box(d.strip, .55, 12, 1.2, [kx * 3, -11, 10]);
    const rt = this.pmrem.fromScene(s, .015, .1, 100); for (const m of tmp) { m.geometry.dispose(); m.material.dispose(); }
    if (this.envRT) this.envRT.dispose(); this.envRT = rt; this.scene.environment = rt.texture; this.envI = i;
  }
  preload(i) { if (this.pre?.i === i || this.cur?.i === i || this.next?.i === i) return; this._free(this.pre); this.pre = this._create(i, false); }
  setSector(i, { instant = false, level = 0 } = {}) {
    i = clamp(i | 0, 0, SECTORS.length - 1); this.index = i; const off = level * 97.3;
    if (this.cur && this.cur.i === i && !this.next) { if (instant) { this.scroll = off; this.jump = 0; } else if (level !== this.level) this.jump = 97.3; this.level = level; return; }
    if (this.next) { if (this.next.i === i && !instant) return; this._free(this.next); this.next = null; }
    this.level = level; this.jump = 0; let s; if (this.pre?.i === i) { s = this.pre; this.pre = null; if (instant && !s.done) { this._free(s); s = null; } }
    s = s || this._create(i, instant || !this.cur); s.off = off;
    if (instant || !this.cur) { this._free(this.cur); this.cur = s; this.scroll = off; this.skyV = (level * .37) % 1; this.mix = 1; this._env(i); this._apply(SECTORS[i], null, 1); s.group.visible = true; s.U.uFade.value = s.U.uFadeP.value = 1; }
    else { this.next = s; this.mix = 0; }
  }
  _apply(b, a, k) { // blend light rig, star colours and grading from sector a to b
    a = a || b; const L = (l, x, y) => { l.color.setRGB(lerp(x.col[0], y.col[0], k), lerp(x.col[1], y.col[1], k), lerp(x.col[2], y.col[2], k)); l.position.set(lerp(x.dir[0], y.dir[0], k), lerp(x.dir[1], y.dir[1], k), lerp(x.dir[2], y.dir[2], k)).multiplyScalar(60); l.userData.i = lerp(x.int, y.int, k); };
    L(this.key, a.key, b.key); L(this.rim, a.rim, b.rim);
    this.hemi.color.setRGB(lerp(a.hemi.sky[0], b.hemi.sky[0], k), lerp(a.hemi.sky[1], b.hemi.sky[1], k), lerp(a.hemi.sky[2], b.hemi.sky[2], k)); this.hemi.groundColor.setRGB(lerp(a.hemi.ground[0], b.hemi.ground[0], k), lerp(a.hemi.ground[1], b.hemi.ground[1], k), lerp(a.hemi.ground[2], b.hemi.ground[2], k)); this.hemi.intensity = lerp(a.hemi.int, b.hemi.int, k);
    const u = this.starU, s = a.stars, t = b.stars; for (let i = 0; i < 3; i++) u['uC' + i].value.setRGB(lerp(s.c[i][0], t.c[i][0], k), lerp(s.c[i][1], t.c[i][1], k), lerp(s.c[i][2], t.c[i][2], k), THREE.LinearSRGBColorSpace);
    u.uP.value.set(lerp(s.p[0], t.p[0], k), lerp(s.p[1], t.p[1], k), lerp(s.p[2], t.p[2], k), lerp(s.p[3], t.p[3], k)); u.uP2.value.set(lerp(s.p2[0], t.p2[0], k), lerp(s.p2[1], t.p2[1], k), lerp(s.p2[2], t.p2[2], k), lerp(s.p2[3], t.p2[3], k));
    const o = this.look, x = a.look, y = b.look; for (const n of ['exposure', 'bloom', 'saturation', 'contrast', 'vignette', 'haze']) o[n] = lerp(x[n], y[n], k); lerpA(o.tint, x.tint, y.tint, k); lerpA(o.lift, x.lift, y.lift, k);
  }
  _step(s, budget) { const t0 = performance.now(); while (!s.done) { const r = s.job.next(); if (r.done || r.value === 'wait' || performance.now() - t0 > budget) break; } }
  update(t, dt, { speed = 1, playerX = 0, camera = null, beat = 0, danger = 0 } = {}) {
    if (!this.cur) return; dt = Math.min(dt, .1); const U = this.U;
    // the backdrop hangs on a slow copy of the camera, so shakes and moves show real parallax against it
    if (camera) {
      this.camera = camera; const asp = camera.aspect, tan = Math.tan((camera.fov || 30) * Math.PI / 360) / (camera.zoom || 1); let p = this.pose;
      if (!p || Math.abs(p.asp - asp) > .001 || Math.abs(p.tan - tan) > .02) { if (!p) p = this.pose = { pos: new THREE.Vector3(), q: new THREE.Quaternion() }; p.asp = asp; p.pos.copy(camera.position); p.q.copy(camera.quaternion); }
      else { const k = 1 - Math.exp(-dt * 1.3); p.pos.lerp(camera.position, k); p.q.slerp(camera.quaternion, k); }
      p.tan = tan; const f = this._f.set(0, 0, -1).applyQuaternion(p.q), d = p.pos.z / Math.max(-f.z, .2);
      this.root.position.copy(p.pos).addScaledVector(f, d); this.root.position.x -= playerX * .07; this.root.quaternion.copy(p.q); this.root.updateMatrix(); this.root.matrixWorldNeedsUpdate = true;
      U.uView.value.set(d, tan, asp, lerp(.56, 1, clamp((asp - .5) / 1.0, 0, 1))); U.uCam.value.set((p.pos.x - camera.position.x) * -.0006 + playerX * .0007, (p.pos.y - camera.position.y) * -.0006);
    }
    this.r.getDrawingBufferSize(this._px); U.uPx.value.copy(this._px);
    const w = Math.max(speed - 1, 0) / 5, v = 2.4 * speed * (1 + w * 1.2); this.warp += (w - this.warp) * (1 - Math.exp(-dt * 6));
    if (this.jump > 0) { const j = Math.min(this.jump, dt * 60 * Math.min(1, .15 + this.jump / 40)); this.jump -= j; this.scroll += j; if (this.jump < .05) this.jump = 0; } // fly on to the next stretch of the same sector
    this.scroll += v * dt; this.skyV = (this.skyV + dt * .0042 * speed * (this.cur.def.rate || 1)) % 1; this.airV = (this.airV + dt * .012 * speed * (1 + w)) % 1;
    U.uTime.value = t; U.uScroll.value = this.scroll; U.uSkyV.value = this.skyV; U.uAirV.value = this.airV; U.uWarp.value = this.warp; U.uBeat.value = beat; U.uDanger.value += (danger - U.uDanger.value) * (1 - Math.exp(-dt * 2));
    if (this.pre && !this.next) this._step(this.pre, 3);
    if (this.next) {
      const n = this.next, c = this.cur; if (!n.done) this._step(n, 7);
      else {
        this.mix = Math.min(1, this.mix + dt / FADE); const k = this.mix * this.mix * (3 - 2 * this.mix); n.group.visible = true;
        n.U.uFade.value = k; n.U.uFadeP.value = clamp(k * 2 - 1, 0, 1); c.U.uFadeP.value = clamp(1 - k * 2, 0, 1); for (const m of c.props) m.visible = k < .5; for (const m of n.props) m.visible = k >= .5; c.air.visible = k < .98; n.skyM.renderOrder = -999;
        c.U.uFade.value = 1; if (k > .5 && this.envI !== n.i) this._env(n.i); this._apply(n.def, c.def, k);
        if (this.mix >= 1) { this._free(c); this.cur = n; this.next = null; n.skyM.renderOrder = -1000; }
      }
    }
    this.keyMul = this.rimMul = 1; const d = this.cur.def; if (d.tick) d.tick(this, t);
    const dip = this.next ? 1 - .45 * Math.exp(-Math.pow((this.mix - .5) * 7, 2)) : 1; this.key.intensity = this.key.userData.i * this.keyMul * dip; this.rim.intensity = this.rim.userData.i * this.rimMul * (1 + .25 * U.uDanger.value); this.scene.environmentIntensity = dip;
  }
  setQuality(q) { if (q === this.quality) return; const i = this.index; this._drop(); this.quality = q; this._base(); if (i >= 0) { this.cur = null; this.setSector(i, { instant: true }); } }
  _drop() { this._free(this.cur); this._free(this.next); this._free(this.pre); this.cur = this.next = this.pre = null; for (const m of [this.pts, this.bok]) { this.root.remove(m); m.geometry.dispose(); m.material.dispose(); } this.det.dispose(); this.wsp.dispose(); this.baker.dispose(); }
  dispose() { this._drop(); this.scene.remove(this.root, this.lights); this.key.dispose(); this.rim.dispose(); this.hemi.dispose(); if (this.envRT) this.envRT.dispose(); this.scene.environment = null; this.pmrem.dispose(); this.dummy.dispose(); }
}
export function createEnvironment(scene, renderer, opts) { return new Environment(scene, renderer, opts); }
export const SECTOR_COUNT = SECTORS.length;
