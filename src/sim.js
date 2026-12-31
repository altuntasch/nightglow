// The whole game world as plain numbers: no DOM, no three.js. The renderer reads it, bots can play it in node.
import { polyline, worldLine, sample, ENTRY, BONUS, EEL } from './paths.js';
import { POWER, HUNT, TYPES, BULLET_R, DIFF, LETTER, WEAPONS, ALL_WEAPONS, BUFFS, TREASURES } from './data.js';
import { isLate, anyWeapon, lateDrop, anyBuff, openWave, fillQuiet, dressWave, dressEnemy, stepThief, hitShell, lateKill, bossLoss, stepRoom, boom, shootNew, chain, stepBlade, buffTime, slowed, stepBuffs } from './arsenal.js';
import { BOSSES } from './bosslogic.js'; import * as NIGHT from './night.js';

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const hyp = (a, b) => Math.sqrt(a * a + b * b);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const DASH_TIME = .2, SPEED = 17;

export class Sim {
  constructor({ seed = 1, players = 1, difficulty = 'klasik', upgrades = {}, perks = {} } = {}) {
    this.rand = rng(seed); this.diffId = difficulty; this.diff = DIFF[difficulty]; this.night = null; this.up = upgrades; this.perks = perks;
    this.hw = 17; this.top = 14; this.bot = -14; this.visBot = -14; this.visTop = 14; this.es = 1;
    this.nPlayers = players; this.players = []; this.score = 0; this.shards = 0; this.events = [];
    for (let i = 0; i < players; i++) this.players.push(this.newPlayer(i));
    this.reset();
  }
  u(k) { return this.up[k] || 0; }
  // field size can change at any time (window resize, phone rotation)
  setField(hw, top, bot, visBot, visTop = top) { this.hw = hw; this.top = top; this.bot = bot; this.visBot = visBot; this.visTop = visTop; this.es = clamp(hw / 13, .88, 1.17); if (this.boss) this.boss.anchor.y = top - (this.boss.def.dist || 6.5); }
  newPlayer(i) {
    return { i, x: 0, y: -11, vx: 0, vy: 0, alive: true, lives: this.diff.lives + this.u('yedek'), shield: 0, invuln: 0, weapon: 'igne', wl: 1, fire: 0, dash: 0, dashCd: 0, dx: 1, dy: 0,
      energy: 0, novas: 1, over: 0, twin: false, bank: 0, respawn: 0, captured: 0, hits: 0, deaths: 0, thrust: 0, flash: 0, joined: true, buff: {} };
  }
  reset() {
    this.t = 0; this.enemies = []; this.eb = []; this.pb = []; this.picks = []; this.rocks = []; this.beams = []; this.gates = []; this.lights = []; this.trail = []; this.shade = null; this.zaps = []; this.fillW = -1; this.bag = null; this.halt = 0; this.haltT = undefined; this.rescue = null; this.boss = null; this.eels = [];
    this.combo = 0; this.comboT = 0; this.maxCombo = 0; this.state = 'idle'; this.stateT = 0; this.wave = -1; this.stats = { kills: 0, spawned: 0, shots: 0, hits: 0, damage: 0, deaths: 0, graze: 0, time: 0, shards: 0, rescued: 0 };
    this.timers = []; this.slowmo = 0; this.freeze = 0; this.formT = 0; this.diveT = 0; this.wind = 0; this.tracWave = -1; this.songT = undefined; this.allies = null; this.holdW = -1; this.allT = 0;
  }
  ev(e, o) { o = o || {}; o.e = e; this.events.push(o); }
  after(t, f) { this.timers.push({ t, f }); }

  // ---------- level flow ----------
  startLevel(def) {
    this.reset(); this.night = null; if (def.night) def = NIGHT.open(this, def); this.def = def; this.mods = def.mods || {}; this.state = 'intro'; this.stateT = 0; this.levelScore0 = this.score;
    const maxNova = 2 + this.u('nova'); if (!this.night) this.allies = null; if (this.perks.ally && (def.sector === 7 || def.sector === 15)) this.allies = [0, 1].map(i => ({ x: i ? 9 : -9, y: this.visBot - 4, t: i, bank: 0, fire: 1 + i * .4 }));
    if (this.perks.pusula && def.sector > 19) this.allies = [{ pus: 1, x: -6, y: this.visBot - 4, t: 0, bank: 0, fire: 1 }];
    if (this.perks.deniz) (this.allies || (this.allies = [])).push({ den: 1, x: 6, y: this.visBot - 4, t: 1.3, bank: 0, fire: 1.4 });
    this.players.forEach((p, i) => {
      if (p.lives <= 0) { p.lives = 1; }
      Object.assign(p, { alive: true, x: (this.nPlayers > 1 ? (i ? 4 : -4) : 0), y: this.bot + 3, vx: 0, vy: 0, invuln: 1.5, dash: 0, respawn: 0, captured: 0, over: 0, hits: 0, deaths: 0, buff: {}, rays: null, calm: 0 });
      p.shield = Math.max(p.shield, Math.min(4, this.night && this.night.i ? 0 : this.u('kalkan') + this.diff.levelShield + (this.perks.shield || 0))); if (NIGHT.bare(this)) p.shield = 0; p.novas = clamp(p.novas, 1, maxNova); if (this.u('cift') || def.mira) p.twin = true;
    });
  }
  waveDef() { return this.def.waves && this.def.waves[this.wave]; }
  startWave(i) {
    this.wave = i; const w = this.def.waves[i]; this.formT = 0; this.waveT = 0; this.diveT = 2.2; this.squads = []; this.slots = []; if (w.boss) { this.pending = 0; this.startBoss(); return; } if (isLate(this)) openWave(this, i);
    if (w.eel) for (const e of [].concat(w.eel)) this.after(e.t || .5, () => this.spawnEel(e));
    if (w.carrier !== undefined) this.after(w.carrier, () => this.spawnCarrier(w.carrierKind));
    if (w.bonus) { let n = 0; for (const b0 of w.bonus) { const b = { ...b0, killed: 0 }; this.after(b.t, () => this.spawnBonus(b)); n += b.n * (b.both ? 2 : 1); } this.bonusTotal = (this.bonusTotal || 0) + n; this.pending = n; return; }
    if (w.giant) this.after(w.giantAt || 1.2, () => this.spawnGiant(w.giant));
    if (w.run) { this.startRun(w.run); return; }
    if (w.rush) { let n = 0; for (const q of w.rush) { n += q.lanes.length * q.n; this.after(q.t, () => this.startRush(q)); } this.pending = n; return; }
    if (!w.grid) { this.pending = 0; return; }
    const rows = w.grid, cols = Math.max(...rows.map(r => r.length)); this.cols = cols; this.rowsN = rows.length;
    const pool = {}; let elite = this.night ? !!w.elite : this.def.sector > 0 && (i === this.def.waves.length - 1 || i === this.def.waves.length - 2 && !!this.def.waves[i + 1].rush);
    rows.forEach((r, ri) => { for (let c = 0; c < r.length; c++) { const ty = LETTER[r[c]]; if (!ty) continue; const s = { c: c - (cols - 1) / 2, r: ri, type: ty, L: r[c] }; this.slots.push(s); (pool[r[c]] = pool[r[c]] || []).push(s); } });
    if (elite) { const top = this.slots.filter(s => s.r === 0 && s.type !== 'yengec' && s.type !== 'balon'); if (top.length) top[Math.floor(this.rand() * top.length)].elite = true; }
    if (isLate(this)) dressWave(this, i);
    // centre-out order so mirrored streams fill the formation symmetrically
    for (const k in pool) pool[k].sort((a, b) => a.r - b.r || Math.abs(a.c) - Math.abs(b.c) || a.c - b.c);
    this.pending = this.slots.length; let t = .4;
    const order = w.entries || this.autoEntries(pool);
    for (const en of order) {
      const list = []; for (const L of en.pick) { const pl = pool[L] || []; list.push(...pl.splice(0, (en.n || 8) - list.length)); } if (!list.length) continue;
      const both = en.both !== false, gap = en.gap || .155, t0 = en.t !== undefined ? en.t : t;
      list.forEach((s, k) => { const flip = both ? (s.c > 0 || (s.c === 0 && k % 2)) : !!en.flip; const ord = both ? k >> 1 : k; this.after(t0 + ord * gap * 1.05, () => this.spawnSquadMember(s, en.path, flip, ord)); });
      t = t0 + list.length * gap * (both ? .55 : 1) + (en.rest ?? .2);
    }
    for (const k in pool) pool[k].forEach((s, i) => this.after(t + i * .12, () => this.spawnSquadMember(s, 'loop', s.c > 0, i)));
  }
  autoEntries(pool) { const paths = this.waveDef().paths || ['loop', 'side', 'wave', 'cross']; const out = []; let i = 0; const L = Object.keys(pool); let left = Object.fromEntries(L.map(k => [k, pool[k].length])); let any = true; while (any) { any = false; for (const k of L) if (left[k] > 0) { const n = Math.min(8, left[k]); out.push({ pick: k, n, path: paths[i++ % paths.length] }); left[k] -= n; any = true; } } return out; }

  spawnEnemy(type, x, y, o) {
    const T = TYPES[type], scale = T.scale * this.es * (o && o.scale || 1);
    const e = Object.assign({ type, x, y, rot: Math.PI, bank: 0, hp: 0, r: T.r * this.es * (o && o.scale || 1), scale, phase: this.rand() * 10, flash: 0, charge: 0, tint: this.mods.tint || 0, fade: 1, state: 'free', t: 0, fireT: 0, shots: 0, dead: false, z: 0, part: null, spd: T.spd, escortOf: null, shielded: false, fx: 0 }, o);
    e.maxhp = e.hp = Math.max(1, Math.round((o && o.hp || T.hp) * (this.def.hp || 1) * this.diff.hp)); if (o && o.scale) { e.scale = scale; }
    this.enemies.push(e); this.stats.spawned++; return e;
  }
  spawnSquadMember(slot, path, flip, k) {
    this.pending--; const line = polyline(ENTRY[path] || ENTRY.loop, flip, this.hw, this.bot, this.top); const p = sample(line, 0);
    const e = this.spawnEnemy(slot.type, p.x, p.y, { ...(slot.elite ? { scale: 1.45, hp: TYPES[slot.type].hp * 3.5 } : this.night && this.night.rule && this.night.rule.big ? { scale: this.night.rule.big } : null), state: 'enter', slot, line, d: 0, spd: TYPES[slot.type].spd * 1.7 * (this.def.pace || 1), shotAt: this.rand() < (this.def.entryFire || 0) * this.diff.fire ? line.total * (.35 + this.rand() * .3) : 1e9 }); if (isLate(this)) dressEnemy(this, e, slot);
  }
  spawnBonus(b) {
    const both = b.both; for (let k = 0; k < b.n; k++) for (let m = 0; m < (both ? 2 : 1); m++) this.after(k * (b.gap || .16), () => {
      this.pending--; const line = polyline(BONUS[b.path], m ? !b.flip : !!b.flip, this.hw * (b.w || .95), this.bot + (b.dy || 0), this.top); const p = sample(line, 0);
      this.spawnEnemy(b.type, p.x, p.y, { state: 'bonus', line, d: 0, spd: b.spd || 15, hp: b.hp || 1, group: b });
    });
  }
  // a stampede down marked lanes: thin warning lines first, then a column of divers in each
  startRush(q) {
    for (const u of q.lanes) { const x = u * (this.hw - 1.4); this.beams.push({ t: 0, x0: x, y0: this.visTop + 2, a: -Math.PI / 2, len: 60, w: .5, warn: .85, life: .001, spin: 0, on: false, quiet: true, kind: 'lamp', follow: null });
      for (let k = 0; k < q.n; k++) this.after(.85 + k * (q.gap || .13), () => { this.pending--; const e = this.spawnEnemy(q.type, x, this.visTop + 2, { state: 'rush', x0: x, rot: Math.PI, spd: (q.spd || 21) * (.85 + .15 * this.diff.bspd) }); e.phase = k * .5; }); }
    this.ev('sfx', { n: 'laser_warn', x: 0 });
  }
  // a flight through walls: every wall leaves a way (or bricks that break); enemies come down through the openings
  startRun(q) {
    if (q.style === 'canyon') return this.startCanyon(q);
    const every = q.every || 1.75, W = this.hw, sh = Math.min(q.shift || 6, W * .75); let x = 0; this.pending = 0;
    for (let i = 0; i < q.n; i++) {
      let d = (this.rand() * 2 - 1) * sh; if (Math.abs(d) < sh * .35) d = Math.sign(d || 1) * sh * .5; if (Math.abs(x + d) > W - 4) d = -d; x = clamp(x + d, -W + 3.6, W - 3.6); const gx = x; this.pending++;
      this.after(1 + i * every, () => { this.pending--; this.spawnGate(q, gx, i); });
      if (i % 2) { const type = q.types[(i >> 1) % q.types.length], heavy = TYPES[type].hp > 6, c = heavy ? 2 : 4; this.pending += c; for (let k = 0; k < c; k++) this.after(1 + (i + .5) * every + k * (heavy ? .4 : .2), () => { this.pending--; const e = this.spawnEnemy(type, gx, this.visTop + 2, { state: 'rush', x0: gx, rot: Math.PI, spd: 11.5 }); e.phase = k * .5; if (k === 0 && i % 6 === 3) e.gift = anyBuff(this); e.shots = this.rand() < .3 * this.diff.fire ? 1 : 0; e.fireT = .25; e.aimed = true; }); }
      if (i % 4 === 2) for (let k = 0; k < 6; k++) { this.pending++; this.after(1 + i * every + k * .22, () => { this.pending--; const line = polyline(BONUS[k % 2 ? 'arc' : 'dive'], !(k % 2), this.hw * .92, this.bot + 3, this.top), p = sample(line, 0), e = this.spawnEnemy(q.types[1], p.x, p.y, { state: 'minion', line, d: 0, spd: 11 }); e.fireT = 1.2 + this.rand() * 2; }); }
    }
  }
  // rock on both sides: rows follow each other closely and the way between them winds
  startCanyon(q) {
    const spd = (q.spd || 7.2) * (.8 + .2 * this.diff.bspd), every = 1.5 / spd, W = this.hw, A = Math.max(1.5, W - 5.4), p1 = this.rand() * TAU, p2 = this.rand() * TAU; this.pending = 0; let cx = 0, cv = 0;
    for (let i = 0; i < q.n; i++) { this.pending++; const k = clamp(i / 6, 0, 1), aim = A * k * (.72 * Math.sin(i * .27 + p1) + .28 * Math.sin(i * .61 + p2)); cv += clamp(clamp(aim - cx, -1.05, 1.05) - cv, -.4, .4); cx += cv; const gx = cx, gw = lerp(W * .8, 3.5 + .5 * Math.sin(i * .4), k);
      this.after(1 + i * every, () => { this.pending--; this.gates.push({ y: this.visTop + 2, spd, style: 'canyon', gx, g0: gx, gw, th: .76, t: 0, ph: 0, dir: 1, open: 1, bricks: null, flash: 0 }); if (i > 5 && i % 6 === 3) { const e = this.spawnEnemy(q.types[(i / 6 | 0) % 2], gx, this.visTop + 3, { state: 'rush', x0: gx, rot: Math.PI, spd: spd + 3.2 }); e.phase = i; if (i % 18 === 9) e.gift = anyBuff(this); } if (i > 5 && i % 9 === 5) this.shardFrom(gx, this.visTop + 1, 1.6); }); }
  }
  // searchlights sweep from above; staying in one calls a burst of fire down the beam
  stepLights(dt) {
    const Q = this.mods.search, n = Q ? Q.n : 0; while (this.lights.length < n) { const i = this.lights.length; this.lights.push({ i, x: 0, a: -Math.PI / 2, w: Q.w || .13, heat: 0, cool: 1, ph: i * 2.3 + this.rand() * 3, on: 0 }); } if (this.lights.length > n) this.lights.length = n;
    for (const l of this.lights) {
      const sp = Q.spd || 1; l.on = clamp(l.on + dt * (this.state === 'play' ? 1.2 : -2), 0, 1); l.x = n < 2 ? 0 : ((l.i + .5) / n - .5) * this.hw * 1.7; l.y = this.visTop + 3; l.cool -= dt; const T = this.t * sp; if (l.heat < .25) l.a = -Math.PI / 2 + (.44 * Math.sin(T * .47 + l.ph) + .16 * Math.sin(T * 1.05 + l.ph * 2));
      let seen = null; if (l.on > .8) for (const p of this.players) { if (!p.alive || p.captured || p.dash > 0) continue; const d = Math.atan2(p.y - l.y, p.x - l.x) - l.a; if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < l.w) seen = p; }
      if (seen && l.cool <= 0) { if (l.heat === 0) this.ev('sfx', { n: 'laser_warn', x: seen.x }); l.heat += dt / .7; if (l.heat >= 1) { l.heat = 0; l.cool = 1.9; const A = Math.atan2(seen.y - l.y, seen.x - l.x); for (let k = 0; k < 3; k++) this.after(k * .13, () => { for (const q of [-.09, 0, .09]) this.bullet('dikende', l.x + Math.cos(A) * 4, l.y + Math.sin(A) * 4, A + q, 15); this.ev('eshot', { x: l.x, y: this.top }); }); } } else l.heat = Math.max(0, l.heat - dt * 1.6);
    }
  }
  // the shadow flies where you flew a moment ago
  stepShade(dt) {
    const Q = this.mods.shadow, p = this.players.find(q => q.alive && !q.captured); if (!Q || this.state !== 'play' || !p) { if (this.shade && this.state !== 'play') { this.shade = null; this.trail.length = 0; } return; }
    this.trail.push({ t: this.t, x: p.x, y: p.y, b: p.bank }); if (this.trail.length > 600) this.trail.shift(); const T = this.t - Q.delay; while (this.trail.length > 2 && this.trail[1].t <= T) this.trail.shift(); const q = this.trail[0]; if (q.t > T) return;
    const s = this.shade || (this.shade = { x: q.x, y: q.y, k: 0, t: 0, b: 0 }); s.x = q.x; s.y = q.y; s.b = q.b; s.t += dt; s.k = clamp(s.k + dt * .8, 0, 1); if (s.k < 1) return;
    for (const o of this.players) if (o.alive && !o.captured && o.dash <= 0 && o.invuln <= 0 && hyp(o.x - s.x, o.y - s.y) < .95) { this.hurt(o); s.k = 0; }
  }
  spawnGate(q, gx, i) {
    const st = q.style, gw = st === 'twogap' ? 2.15 : st === 'gap' ? 2.6 : 2.75, G = { y: this.visTop + 2, spd: (q.spd || 7) * (.8 + .2 * this.diff.bspd), style: st, gx, g0: gx, gw, th: .75, t: 0, ph: this.rand() * TAU, dir: i % 2 ? 1 : -1, open: 1, bricks: null, flash: 0 };
    if (st === 'twogap') G.gx2 = gx > 0 ? gx - this.hw * .95 : gx + this.hw * .95; if (st === 'brick') { G.gw = 4.5; G.bricks = Array.from({ length: 5 }, (_, k) => ({ x: (k - 2) * 1.8, hp: 5 * (this.def.hp || 1) * this.diff.hp, max: 5 * (this.def.hp || 1) * this.diff.hp, flash: 0 })); } this.gates.push(G);
  }
  /** solid pieces of a wall as [x0, x1]; bricks come separately */
  gateSolid(G) { const W = this.hw + 2, w = G.gw * G.open; if (G.gx2 === undefined) return [[-W, G.gx - w], [G.gx + w, W]]; const a = Math.min(G.gx, G.gx2), b = Math.max(G.gx, G.gx2); return [[-W, a - w], [a + w, b - w], [b + w, W]]; }
  stepGates(dt) {
    for (const G of this.gates) {
      G.t += dt; G.y -= G.spd * dt; G.flash = Math.max(0, G.flash - dt * 6); if (G.style === 'slide') G.gx = clamp(G.g0 + Math.sin(G.t * 1.25 + G.ph) * 2.6, -this.hw + 2.9, this.hw - 2.9); if (G.style === 'door') G.open = clamp(.62 + .75 * Math.sin(G.t * 2.6 + G.dir), .16, 1);
      if (G.y < this.visBot - 2) { G.dead = true; continue; } const S = this.gateSolid(G); if (G.bricks) for (const q of G.bricks) { q.flash = Math.max(0, q.flash - dt * 7); if (q.hp > 0) S.push([G.gx + q.x - .9, G.gx + q.x + .9]); }
      for (const p of this.players) if (p.alive && !p.captured && Math.abs(p.y - G.y) < G.th + .28 && S.some(s => p.x > s[0] - .22 && p.x < s[1] + .22)) { if (p.over > 0) { if (!G.hit) { G.hit = 1; this.ev('rock', { x: p.x, y: G.y, r: 1.2, kind: this.def.sector }); } } else this.hurt(p); }
      for (const b of this.pb) if (!b.dead && b.y > G.y - G.th - .3 && b.y - b.vy * dt < G.y + G.th) {
        const q = G.bricks && G.bricks.find(q => q.hp > 0 && Math.abs(G.gx + q.x - b.x) < .95); if (q) { b.dead = true; q.hp -= b.dmg; q.flash = 1; if (q.hp <= 0) { this.ev('rock', { x: G.gx + q.x, y: G.y, r: 1, kind: this.def.sector }); this.addScore(40, G.gx + q.x, G.y); this.shardFrom(G.gx + q.x, G.y, .6); } else this.ev('hitRock', { x: b.x, y: G.y - G.th }); }
        else if (S.some(s => b.x > s[0] && b.x < s[1])) { b.dead = true; if (this.rand() < .3) this.ev('block', { x: b.x, y: G.y - G.th }); }
      }
    }
    compact(this.gates);
  }
  spawnGiant(type) { const e = this.spawnEnemy(type, 0, this.visTop + 5, { state: 'giant', scale: 2.9, hp: 62, rot: Math.PI, step: 0 }); e.r *= .82; e.fireT = 2.2; e.giant = true; this.ev('giant', { type }); }
  stepGiant(e, dt) {
    const home = this.top - 8.2, sec = Math.min(7, this.def.sector || 0), k = 1 - Math.exp(-dt * 1.7); if (e.slam) { const m = e.slam; m.t += dt; const u = clamp(m.t / m.d, 0, 1); if (m.up) { e.x = lerp(m.x0, m.x1, u * u * (3 - 2 * u)); e.y = lerp(m.y0, m.y1, u * u * (3 - 2 * u)); } else { e.x = lerp(m.x0, m.x1, u * u * u); e.y = lerp(m.y0, m.y1, u * u * u); } if (u >= 1) { if (!m.up) { this.ring(e.x, e.y, 'yildizcik', 12 + sec, 6.4, this.rand() * 6); this.ev('shake', { p: .45 }); this.ev('eshot', { x: e.x, y: e.y }); e.slam = { t: -.35, d: 1.1, up: 1, x0: e.x, y0: e.y, x1: e.x * .5, y1: home }; } else e.slam = null; } return; }
    e.x = lerp(e.x, Math.sin(e.t * .7) * this.hw * .45, k); e.y = lerp(e.y, home + Math.sin(e.t * 1.3) * .5, k); e.rot = Math.PI + Math.sin(e.t * .9) * .12; e.bank = Math.sin(e.t * .7) * .25; if (this.state !== 'play') return;
    e.fireT -= dt; e.charge = clamp(1 - e.fireT / .7, 0, 1); if (e.fireT > 0) return; const s = e.step++ % 4, f = 1 / Math.sqrt(this.diff.fire), g = o => { if (!e.dead) o(); };
    if (s === 0) { for (let i = 0; i < 3; i++) this.after(i * .45, () => g(() => { this.ring(e.x, e.y, 'halka', 11 + (sec >> 1), 5.6, i * .27); this.ev('eshot', { x: e.x, y: e.y }); })); e.fireT = 2.6 * f; }
    else if (s === 1) { for (let i = 0; i < 4; i++) this.after(i * .3, () => g(() => this.fireAt(e, 'kor', 9.5, 3 + (sec > 3 ? 2 : 0), .2))); e.fireT = 2.4 * f; }
    else if (s === 2) { const a0 = this.rand() * TAU; for (let i = 0; i < 22; i++) this.after(i * .06, () => g(() => { for (let q = 0; q < 2; q++) this.bullet('inci', e.x, e.y, a0 + i * .42 + q * Math.PI, 6.4); if (i % 4 === 0) this.ev('eshot', { x: e.x, y: e.y }); })); e.fireT = 2.9 * f; }
    else { const p = this.nearest(e.x, e.y); if (p) { e.slam = { t: 0, d: .7, x0: e.x, y0: e.y, x1: clamp(p.x, -this.hw + 3, this.hw - 3), y1: this.bot + 8 }; this.ev('dive', { x: e.x, y: e.y }); } e.fireT = 2.4 * f; }
  }
  spawnCarrier(kind) { const s = this.rand() < .5 ? -1 : 1, y = lerp(this.bot, this.top, .62); this.spawnEnemy('sandik', s * (this.hw + 3), y, { state: 'carrier', dir: -s, y0: y, kind, rot: s > 0 ? Math.PI / 2 : -Math.PI / 2 }); this.stats.spawned--; }
  spawnEel(e) {
    const line = polyline(EEL[e.path || 'sweep'], !!e.flip, this.hw, this.bot, this.top), n = e.n || 10, eel = { line, d: 0, spd: (e.spd || 9) * (this.def.pace || 1), segs: [], loops: 0, fireT: 1.5, flip: !!e.flip, path: e.path || 'sweep' };
    for (let i = 0; i < n; i++) { const s = this.spawnEnemy('muren', -999, 0, { state: 'eel', part: i === 0 ? 'head' : i === n - 1 ? 'tail' : 'body', hp: i === 0 ? 14 : 3, idx: i, eel, scale: i === 0 ? 1.25 : 1.1 - i / n * .35 }); s.phase = -i * .55; eel.segs.push(s); }
    this.eels.push(eel); this.ev('sfx', { n: 'dive', x: 0 });
  }

  slotPos(s, o) {
    const w = this.waveDef(), t = this.formT, settle = this.pending <= 0 ? 1 : 0; this.breath = lerp(this.breath || 0, settle, .002);
    const sp = Math.min(2.3 * this.es, (2 * this.hw - 3.4) / Math.max(1, this.cols - .2)), br = 1 + .09 * Math.sin(t * 1.35) * (this.breathOn || 0);
    const swayA = Math.max(0, this.hw - (this.cols * sp) / 2 - .6), sway = Math.sin(t * (.62 + (w.sway || 0))) * Math.min(swayA, 3.2) * (1 - .55 * (this.breathOn || 0));
    let x = s.c * sp * br + sway, y = this.top - (this.headroom || 3.6) - s.r * 2.02 * this.es * (1 + (br - 1) * .8);
    const f = w.motion; if (f === 'pages') { x += (s.r % 2 ? 1 : -1) * Math.sin(t * 1.3) * 1.9; } else if (f === 'pendulum') { const a = Math.sin(t * 1.15) * .30, cy = this.top + 6, px = x, py = y - cy; x = clamp(px * Math.cos(a) - py * Math.sin(a), .9 - this.hw, this.hw - .9); y = cy + px * Math.sin(a) * .55 + py * Math.cos(a); } else if (f === 'tick') { const n = Math.floor(t * 1.1), u = clamp((t * 1.1 - n) * 6, 0, 1), q = n => (n & 1 ? 1 : -1) * (n & 2 ? 1.5 : .8); x += lerp(q(n - 1), q(n), u); y -= n % 4 === 3 ? .8 * Math.sin(u * Math.PI) : 0; } else if (f === 'web') { const k = .82 + .24 * Math.sin(t * 1.2), cy = this.top - 7; x = sway + (x - sway) * k; y = cy + (y - cy) * (1.64 - k); }
    if (f === 'wave') y += Math.sin(t * 2 + s.c * .7) * .55; else if (f === 'orbit') { const a = t * .5, cx = sway, cy = this.top - 7.2; const px = x - sway, py = y - cy, k = 1; x = cx + (px * Math.cos(a) - py * 1.2 * Math.sin(a)) * k; y = cy + (px * Math.sin(a) / 1.2 + py * Math.cos(a)) * k; } else if (f === 'shear') x += Math.sin(t * 1.1 + s.r * .9) * 1.3; else if (f === 'twin') { const q = s.c < 0 ? -1 : 1; x = clamp(x + q * (1.7 + 1.5 * Math.sin(t * .9)), .8 - this.hw, this.hw - .8); y += Math.sin(t * .9 + (q > 0 ? Math.PI : 0)) * .9; }
    else if (f === 'clock') { const n = Math.floor(t * .7), u = clamp((t * .7 - n) * 4, 0, 1), a = (n + u * u * (3 - 2 * u)) * Math.PI / 6, cy = this.top - 7.4, px = x - sway, py = y - cy; x = sway + px * Math.cos(a) - py * 1.15 * Math.sin(a); y = cy + px * Math.sin(a) / 1.15 + py * Math.cos(a); }
    else if (f === 'march') { y -= 1.6 * (.5 + .5 * Math.sin(t * .45)); }
    o.x = x; o.y = y; return o;
  }

  // ---------- main step ----------
  step(dt, inputs) {
    if (this.freeze > 0) { this.freeze -= dt; for (const p of this.players) { const q = inputs[p.i]; if (q) { p.qd = p.qd || q.dash; p.qn = p.qn || q.nova; } } return; }
    if (this.slowmo > 0) { this.slowmo -= dt; dt *= .3; }
    this.t += dt; this.stateT += dt; const s = this.state;
    if (s === 'idle' || s === 'offer') return;
    for (let i = this.timers.length - 1; i >= 0; i--) { const k = this.timers[i]; if ((k.t -= dt) <= 0) { this.timers.splice(i, 1); k.f(); } }
    if (s === 'intro' && this.stateT > 2.1) { this.state = 'play'; this.stateT = 0; if (this.night) NIGHT.next(this); else if (this.def.boss) this.startBoss(); else this.startWave(0); }
    if (this.state === 'play' || this.state === 'clear') this.stats.time += dt;
    this.formT += dt; this.waveT += dt; this.breathOn = lerp(this.breathOn || 0, this.pending <= 0 ? 1 : 0, 1 - Math.exp(-dt * 1.2));
    this.stepPlayers(dt, inputs); if (this.allies) this.stepAllies(dt); this.stepEnemies(slowed(this) ? dt * .5 : dt); stepBuffs(this, dt); if (isLate(this)) fillQuiet(this, dt); if (this.boss) this.stepBoss(dt);
    if (this.gates.length) this.stepGates(dt); if (this.mods.search || this.lights.length) this.stepLights(dt); if (this.mods.shadow || this.shade) this.stepShade(dt); this.stepBullets(dt); this.stepRocks(dt); this.stepBeams(dt); this.stepPickups(dt);
    if (this.comboT > 0 && this.state === 'play' && this.enemies.length > 0) { this.comboT -= dt; if (this.comboT <= 0) { this.combo = 0; } }
    if (this.state === 'play') this.checkFlow(dt); else if (this.state === 'lull') NIGHT.lull(this);
  }
  living() { return this.players.filter(p => p.alive); }
  checkFlow(dt) {
    if (this.boss) { if (this.boss.gone) this.night ? NIGHT.done(this) : this.clear(); return; }
    if (this.pending <= 0 && this.timers.length === 0 && !this.gates.length && !this.enemies.some(e => !(e.type === 'sandik' && e.state === 'carrier')) && !this.rescue) {
      if (this.night) { NIGHT.done(this); return; }
      if (this.wave + 1 < this.def.waves.length) { if (!this.nextT) this.nextT = .35; this.nextT -= dt; if (this.nextT <= 0) { this.nextT = 0; this.startWave(this.wave + 1); this.ev('wave', { i: this.wave, n: this.def.waves.length }); } }
      else this.clear();
    }
    if (this.waveT > 75 && !this.def.boss) this.rage = Math.min(1, (this.waveT - 75) / 30); else this.rage = 0;
  }
  clear() { if (this.state !== 'play') return; this.state = 'clear'; this.stateT = 0; for (const b of this.eb) this.shardFrom(b.x, b.y, .5); this.eb.length = 0; this.beams.length = 0; this.gates.length = 0; this.enemies.forEach(e => e.type === 'sandik' && (e.dead = true)); this.rocks.length = 0; this.ev('clear'); }
  get done() { return this.state === 'clear' && this.stateT > 2.6; }

  // ---------- players ----------
  nearest(x, y) { let b = null, bd = 1e9; for (const p of this.players) if (p.alive && !p.captured) { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; b = p; } } return b; }
  aim(x, y) { const p = this.nearest(x, y); return p ? Math.atan2(p.y - y, p.x - x) : -Math.PI / 2; }
  stepPlayers(dt, inputs) {
    const sp = SPEED * (1 + .1 * this.u('hiz'));
    for (const p of this.players) {
      p.flash = Math.max(0, p.flash - dt * 4);
      if (!p.alive) { if (p.lives > 0 && this.state !== 'over') { p.respawn -= dt; if (p.respawn <= 0) { Object.assign(p, { alive: true, x: p.i ? 3 : this.nPlayers > 1 ? -3 : 0, y: this.bot - 2, vx: 0, vy: 0, invuln: 2.6, captured: 0, entering: .7 }); this.ev('respawn', { p: p.i }); } } continue; }
      const inp = inputs[p.i] || {}; if (p.qd) { inp.dash = true; p.qd = false; } if (p.qn) { inp.nova = true; p.qn = false; } let ix = inp.x || 0, iy = inp.y || 0;
      p.invuln = Math.max(0, p.invuln - dt); p.dashCd = Math.max(0, p.dashCd - dt); p.over = Math.max(0, p.over - dt);
      if (p.captured) { const c = p.captured; c.t += dt; const o = c.owner; if (!o || o.dead) { p.captured = 0; p.invuln = 1; } else { p.x = lerp(p.x, o.x, 1 - Math.exp(-dt * 3)); p.y += dt * 7; p.spin = (p.spin || 0) + dt * 9; if (p.y > o.y - 2.2) this.finishCapture(p, o); } continue; }
      p.spin = 0; const ylo = this.bot + 1.6, yhi = lerp(this.bot, this.top, .36);
      if (p.entering > 0) { p.entering -= dt; p.y = lerp(p.y, this.bot + 3, 1 - Math.exp(-dt * 7)); }
      let l = hyp(ix, iy); if (l > 1) { ix /= l; iy /= l; l = 1; }
      if (l > .1) { p.dx = ix; p.dy = iy; }
      if (inp.dash && p.dashCd <= 0 && p.dash <= 0) { p.dash = DASH_TIME; p.dashN = (p.dashN || 0) + 1; p.dashCd = 1.15 - .18 * this.u('hiz'); p.invuln = Math.max(p.invuln, DASH_TIME + .1); if (NIGHT.has(this, 'iz')) { for (const b of this.eb) if (hyp(b.x - p.x, b.y - p.y) < 4) { b.dead = true; this.shardFrom(b.x, b.y, .1); } this.ev('wake', { x: p.x, y: p.y }); } if (Math.abs(ix) < .15 && Math.abs(iy) < .15) { p.dx = p.dx >= 0 ? 1 : -1; p.dy = 0; } const k = hyp(p.dx, p.dy) || 1; p.dx /= k; p.dy /= k; this.ev('dash', { x: p.x, y: p.y, dx: p.dx, dy: p.dy, p: p.i }); }
      let tx, ty;
      if (p.dash > 0) { p.dash -= dt; tx = p.dx * 34; ty = p.dy * 26; p.vx = tx; p.vy = ty; }
      else if (inp.tx !== undefined) { // direct (touch or mouse) target: move towards it, capped
        const mx = sp * 2.1; tx = clamp((inp.tx - p.x) / Math.max(dt, .008) * .55, -mx, mx); ty = clamp((inp.ty - p.y) / Math.max(dt, .008) * .55, -mx, mx); p.vx = tx; p.vy = ty; if (Math.abs(tx) > 1) p.dx = Math.sign(tx), p.dy = 0;
      } else { const slow = inp.slow ? .48 : 1; const k = 1 - Math.exp(-dt * 16); p.vx = lerp(p.vx, ix * sp * slow, k); p.vy = lerp(p.vy, iy * sp * .85 * slow, k); }
      p.x = clamp(p.x + (p.vx + (this.wind - (this.mods.pull && this.state === 'play' ? this.mods.pull * clamp(p.x / 5, -1, 1) : 0)) * (p.dash > 0 ? 0 : 1)) * dt, -this.hw + .9, this.hw - .9); if (!(p.entering > 0)) p.y = clamp(p.y + p.vy * dt, ylo, yhi);
      p.bank = lerp(p.bank, clamp(p.vx / sp, -1, 1), 1 - Math.exp(-dt * 10)); p.thrust = lerp(p.thrust, clamp(.45 + p.vy / sp * .5 + (p.dash > 0 ? .6 : 0), 0, 1), 1 - Math.exp(-dt * 8));
      // fire
      p.fire -= dt; p.firing = !!inp.fire; const canFire = this.state === 'play' || this.state === 'intro' && this.stateT > 1.2;
      if (inp.fire && canFire && p.fire <= 0) this.shoot(p);
      if (inp.nova && this.state === 'play') this.useNova(p);
      // body contact and enemy bullets
      const hr = .36, grz = 1.05;
      for (const b of this.eb) { if (b.dead) continue; const d = hyp(b.x - p.x, b.y - p.y); if (b.delay > 0) continue; if (d < hr + b.r) { if (p.dash > 0 || p.over > 0) { b.dead = true; this.shardFrom(b.x, b.y, .3); this.gain(p, .01); } else if (this.hurt(p)) { b.dead = true; } } else if (!b.grazed && d < grz + b.r) { b.grazed = true; this.stats.graze++; this.gain(p, .012); this.score += 10; this.ev('graze', { x: (b.x + p.x) / 2, y: (b.y + p.y) / 2 }); const kp = NIGHT.has(this, 'kilpayi'); if (kp) this.pb.push({ x: p.x, y: p.y + .6, a: 0, vx: 0, vy: 30, spd: 30, dmg: 2.4 * kp * NIGHT.might(this, p), kind: 'gudum', r: .36, age: 0, p, dead: false, pierce: 0, scale: 1, hits: null, homing: 9 }); }
        if (p.twin && !b.dead && hyp(b.x - p.x - 1.75, b.y - p.y + .1) < .34 + b.r && p.invuln <= 0) { b.dead = true; this.loseTwin(p); } }
      for (const e of this.enemies) { if (e.dead || e.fade < .5) continue; const d = hyp(e.x - p.x, e.y - p.y); if (d < e.r * .72 + hr) { if (p.over > 0) this.damage(e, 6 * dt * 10, p, e.x, e.y); else if (this.hurt(p)) this.damage(e, 6, p, e.x, e.y, true); } else if (p.twin && p.invuln <= 0 && hyp(e.x - p.x - 1.75, e.y - p.y) < e.r * .7 + .34) { this.loseTwin(p); this.damage(e, 4, p, e.x, e.y, true); } }
    }
  }
  gain(p, v) { const max = 2 + this.u('nova'); if (p.novas >= max) { p.energy = 0; return; } if (p.over > 0) return; p.energy += v * .5 * (1 + .4 * this.u('nova')) * (this.perks.energy || 1) * (this.night && this.night.rule && this.night.rule.energy || 1); if (p.energy >= 1) { p.energy = p.novas + 1 >= max ? 0 : p.energy - 1; p.novas++; this.ev('novaReady', { p: p.i }); } }
  useNova(p) {
    if (p.novas <= 0 || p.over > 0) return; p.novas--; p.over = 4.2; p.invuln = Math.max(p.invuln, 1); this.ev('nova', { x: p.x, y: p.y, p: p.i });
    for (const b of this.eb) { b.dead = true; this.shardFrom(b.x, b.y, .35); } for (const b of this.beams) if (!b.friendly) b.life = Math.min(b.life, .05);
    for (const e of this.enemies) if (e.x > -900) { const d = hyp(e.x - p.x, e.y - p.y); this.after(d / 60, () => { if (!e.dead) this.damage(e, 5, p, e.x, e.y, true); }); }
    if (this.boss && !this.boss.dying) this.damageBoss(14 * (1 + .75 * POWER[this.u('ates')]), 'core', p, this.boss.x, this.boss.y);
  }
  loseTwin(p) { p.twin = false; p.invuln = 1.2; this.ev('twinLost', { x: p.x + 1.75, y: p.y }); }
  hurt(p) {
    if (p.invuln > 0 || p.dash > 0 || p.captured || this.state !== 'play' || !p.alive) return false;
    this.stats.damage++; p.hits++; p.calm = 0; this.combo = Math.floor(this.combo / 2);
    if (p.shield > 0) { p.shield--; p.invuln = 1.5; p.flash = 1; this.ev('shieldHit', { x: p.x, y: p.y, p: p.i }); this.freeze = .05; return true; }
    if (p.twin) { this.loseTwin(p); return true; }
    this.kill(p); return true;
  }
  kill(p) {
    p.alive = false; p.buff = {}; p.rays = null; p.lives--; p.deaths++; this.stats.deaths++; p.respawn = 1.5; if (!NIGHT.has(this, 'usta')) p.wl = Math.max(1, p.wl - 1); p.novas = Math.max(p.novas, 1); this.slowmo = .5; this.ev('playerDie', { x: p.x, y: p.y, p: p.i, lives: p.lives });
    for (const b of this.eb) if (hyp(b.x - p.x, b.y - p.y) < 7) b.dead = true; this.checkOver();
  }
  checkOver() { for (const p of this.players) if (p.lives <= 0 && !p.alive && NIGHT.rise(this, p)) return; if (this.players.every(q => q.lives <= 0 && !q.alive)) { this.state = 'over'; this.stateT = 0; this.ev('over'); } }
  mult() { return 1 + Math.min(7, Math.floor(this.combo / 8)); }

  // ---------- player weapons ----------
  shoot(p) {
    const L = p.wl, over = p.over > 0, dmg = (1 + POWER[this.u('ates')]) * (this.perks.damage || 1) * (p.buff.guc > 0 ? 2 : 1) * NIGHT.might(this, p), rate = (over ? .62 : 1) * NIGHT.haste(this); let cd = .15; const W = p.weapon, x = p.x, y = p.y + 1.1;
    const add = (ox, a, spd, d, o) => { this.pb.push(Object.assign({ x: x + ox, y, a, vx: Math.sin(a) * spd, vy: Math.cos(a) * spd, spd, dmg: d * dmg, kind: p.i && W === 'igne' ? 'p2' : W, r: .3, age: 0, p, dead: false, pierce: 0, scale: 1, hits: null, big: p.buff.guc > 0 }, o)); if (this.night) NIGHT.shot(this, this.pb[this.pb.length - 1]); this.stats.shots++; };
    const fire = off => {
      if (W === 'igne') { const n = L < 2 ? 2 : L < 3 ? 3 : L < 4 ? 4 : 5; for (let i = 0; i < n; i++) { const c = i - (n - 1) / 2; add(off + c * .42, c * .016, 40, L >= 4 ? 1 : .95); } cd = .145; }
      else if (W === 'yelpaze') { const n = 3 + L; for (let i = 0; i < n; i++) { const c = i - (n - 1) / 2; add(off + c * .12, c * (.13 - L * .006), 31, .95, { r: .36 }); } cd = .215; }
      else if (W === 'mizrak') { add(off, 0, 52, 2.3 + L * .95, { pierce: 3 + L, r: .42 + L * .05, scale: [.85, 1.25, 1.25, 1.6][L - 1] }); if (L >= 3) { const sc = L > 3 ? .95 : .6; add(off - .8, -.02, 48, 1.2, { pierce: 2, scale: sc }); add(off + .8, .02, 48, 1.2, { pierce: 2, scale: sc }); } cd = .34; }
      else if (W !== 'gudum') cd = shootNew(this, p, W, L, add, off, dmg);
      else { const n = 1 + L; for (let i = 0; i < n; i++) { const c = i - (n - 1) / 2; add(off + c * .5, c * .5, 24, 1.05, { homing: 7 + L, r: .4 }); } cd = .27; }
    };
    fire(0); if (p.twin) fire(1.75); p.fire = cd * rate; this.ev('shot', { x, y, w: p.weapon, p: p.i, twin: p.twin });
  }
  target(x, y) { let best = null, bd = 1e9; for (const e of this.enemies) { if (e.dead || e.fade < .6 || e.x < -900 || e.y > this.top + 1) continue; const d = (e.x - x) ** 2 + (e.y - y) ** 2 * .7 + (e.shielded ? 60 : 0); if (d < bd) { bd = d; best = e; } } if (this.boss && !this.boss.dying) for (const q of this.boss.parts) { if (q.destroyed || q.off) continue; const P = this.partPos(q), d = (P.x - x) ** 2 + (P.y - y) ** 2 - (q.name === 'core' ? 30 : 0); if (d < bd) { bd = d; best = { x: P.x, y: P.y }; } } return best; }

  // ---------- bullets ----------
  bullet(kind, x, y, a, spd, o) {
    if (this.eb.length > 1400) return null; const k = this.diff.bspd * (this.def.bspd || 1) * (1 - .08 * NIGHT.has(this, 'agir')); spd *= k;
    const b = { kind, x, y, a, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: BULLET_R[kind], scale: 1, age: 0, hue: 0, dead: false, grazed: false, acc: 0, turn: 0, delay: 0, homing: 0, life: 14, spd };
    if (o) { Object.assign(b, o); b.r = BULLET_R[kind] * b.scale * .92; if (o.acc) b.acc = o.acc * k; } this.eb.push(b); return b;
  }
  fireAt(e, kind, spd, n = 1, spread = .22, o) { const a = this.aim(e.x, e.y); for (let i = 0; i < n; i++) this.bullet(kind, e.x, e.y - .3, a + (i - (n - 1) / 2) * spread, spd, o); this.ev('eshot', { x: e.x, y: e.y }); }
  ring(x, y, kind, n, spd, off = 0, o) { for (let i = 0; i < n; i++) this.bullet(kind, x, y, off + i / n * TAU, spd, o); }
  stepBullets(dt) {
    const hw = this.hw + 2, T = this.visTop + 3, B = this.visBot - 1.5, Z = this.mods.halt;
    if (Z && this.state === 'play') { this.haltT = (this.haltT ?? Z.every * .8) - dt; if (this.haltT <= 0) { if (this.halt) { this.halt = 0; this.haltT = Z.every; this.ev('halt', { on: 0 }); } else { this.halt = 1; this.haltT = Z.len; this.ev('halt', { on: 1 }); } } } else this.halt = 0; const bend = this.mods.bend ? this.wind * this.mods.bend * 1.3 : 0;
    const dtP = dt; if (slowed(this)) dt *= .42;
    for (const b of this.eb) {
      if (this.halt && b.age > .3) continue; b.age += dt; if (b.delay > 0) { b.delay -= dt; if (b.delay <= 0 && b.onGo) b.onGo(b); continue; }
      if (b.acc) { const s = hyp(b.vx, b.vy) || 1, ns = Math.max(b.min || 1.5, Math.min(b.max || 26, s + b.acc * dt)); b.vx *= ns / s; b.vy *= ns / s; }
      if (b.turn) { const c = Math.cos(b.turn * dt), s = Math.sin(b.turn * dt), vx = b.vx; b.vx = vx * c - b.vy * s; b.vy = vx * s + b.vy * c; if (b.turnFade) b.turn *= Math.exp(-dt * b.turnFade); }
      if (b.homing > 0 && b.age < (b.homeT || 2)) { const a = Math.atan2(b.vy, b.vx), d = angDiff(a, this.aim(b.x, b.y)), na = a + clamp(d, -b.homing * dt, b.homing * dt), s = hyp(b.vx, b.vy); b.vx = Math.cos(na) * s; b.vy = Math.sin(na) * s; }
      if (this.mods.mirror && !b.bounced && (b.x < -this.hw && b.vx < 0 || b.x > this.hw && b.vx > 0)) { b.bounced = true; b.vx *= -1; }
      b.x += (b.vx + this.wind * .35) * dt; b.y += b.vy * dt; b.a = Math.atan2(b.vy, b.vx);
      if (b.x < -hw || b.x > hw || b.y > T + 8 || b.y < B || b.age > b.life) b.dead = true;
    }
    dt = dtP;
    for (const b of this.pb) {
      b.age += dt; if (b.back) stepBlade(this, b, dt); if (b.homing && b.age > .08) { if (!b.tgt || b.tgt.dead || b.tgtT < b.age) { b.tgt = this.target(b.x, b.y); b.tgtT = b.age + .15; } if (b.tgt) { const a = Math.atan2(b.vx, b.vy), d = angDiff(a, Math.atan2(b.tgt.x - b.x, b.tgt.y - b.y)), na = a + clamp(d, -b.homing * dt, b.homing * dt); b.vx = Math.sin(na) * b.spd; b.vy = Math.cos(na) * b.spd; b.a = na; } }
      b.x += (b.vx + bend * Math.min(1, b.age * 2.5)) * dt; b.y += b.vy * dt; if (b.y > this.visTop + 1.5 || b.x < -hw || b.x > hw || b.y < B || b.age > 3) { b.dead = true; continue; }
      const seg = Math.abs(b.vy) * dt * .5;
      for (const e of this.enemies) {
        if (e.dead || e.fade < .4 || b.hits && b.hits.includes(e)) continue; const dx = e.x - b.x, dy = e.y - b.y; const W = e.giant ? 4 : 2.4; if (dx > W || dx < -W || dy > W + .6 || dy < -W - .6) continue;
        const cy = clamp(dy, -seg, seg), rr = e.r + b.r; if (dx * dx + (dy - cy) ** 2 < rr * rr) {
          this.stats.hits++; if (e.shielded && b.kind !== 'mizrak') { b.dead = true; this.ev('block', { x: b.x, y: b.y }); break; }
          this.damage(e, b.dmg, b.p, b.x, b.y); if (b.chain) chain(this, b, e); if (b.boom) boom(this, b.x, b.y, b.boom, b.splash, b.p); if (b.pierce > 0) { b.pierce--; (b.hits = b.hits || []).push(e); } else { b.dead = true; break; }
        }
      }
      if (b.dead) continue;
      for (const r of this.rocks) { if (r.dead || b.hits && b.hits.includes(r)) continue; if (hyp(r.x - b.x, r.y - b.y) < r.r + b.r) { r.hp -= b.dmg; r.flash = 1; this.ev('hitRock', { x: b.x, y: b.y }); if (r.hp <= 0) this.breakRock(r, b.p); if (b.pierce > 0) { b.pierce--; (b.hits = b.hits || []).push(r); } else { b.dead = true; break; } } }
      if (b.dead || !this.boss || this.boss.dying) continue;
      for (const q of this.boss.parts) { if (q.destroyed || q.off || b.hits && b.hits.includes(q)) continue; const P = this.partPos(q), dx = P.x - b.x, dy = P.y - b.y, cy = clamp(dy, -seg, seg), rr = q.r + b.r; if (dx * dx + (dy - cy) ** 2 < rr * rr) { this.stats.hits++; this.damageBoss(b.dmg + (b.splash || 0), q.name, b.p, b.x, b.y); if (b.boom) this.ev('boom', { x: b.x, y: b.y, r: b.boom * .8 }); if (b.chain) this.zaps.push({ x0: b.x, y0: b.y, x1: b.x + (this.rand() - .5) * 5, y1: b.y + this.rand() * 3, t: .1 }); if (b.pierce > 1) { b.pierce -= 2; (b.hits = b.hits || []).push(q); } else { b.dead = true; break; } } }
    }
    compact(this.eb); compact(this.pb);
  }

  // ---------- damage, kills, drops ----------
  damage(e, d, p, x, y, force) {
    if (e.dead) return; if (e.shielded && !force) return; if (e.shell > 0) { hitShell(this, e, d, p, x, y, force); return; } if (e.closed && !force) d *= e.type === 'nautilus' ? .35 : .3;
    if (e.state === 'eel' && e.part !== 'head' && false) d *= .5;
    if (e.state === 'enter') d *= .6; // squads are tougher while they fly in, so the formation gets to exist
    if (e.giant) d *= 1 + HUNT[this.u('pusu')] + .25 * NIGHT.has(this, 'avci');
    e.hp -= d; e.flash = 1; if (e.hp > 0) { this.ev('hit', { x, y, type: e.type, armor: e.closed }); return; }
    this.killEnemy(e, p);
  }
  addScore(v, x, y, big) { v = Math.round(v * this.mult() * this.diff.score * (this.night && this.night.rule && this.night.rule.score || 1) / 10) * 10; this.score += v; this.ev('score', { v, x, y, big }); return v; }
  killEnemy(e, p, chain) {
    e.dead = true; const T = TYPES[e.type], diving = e.state === 'dive' || e.state === 'enter'; this.stats.kills++; this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo); this.comboT = 2.6 + .7 * this.u('kombo');
    if (this.combo % 8 === 0 && this.combo <= 56) this.ev('combo', { m: this.mult(), x: e.x, y: e.y });
    this.addScore(T.score * (diving ? 2 : 1), e.x, e.y, T.score >= 150); if (p) this.gain(p, .011 + T.hp * .0035);
    this.ev('kill', { x: e.x, y: e.y, type: e.type, size: e.r, tint: e.tint, part: e.part, bonus: e.state === 'bonus' });
    const n = e.state === 'bonus' ? 1 : 1 + (T.hp >= 3 ? 1 : 0) + (T.hp >= 8 ? 1 : 0); for (let i = 0; i < n; i++) this.drop('isik', e.x + (this.rand() - .5) * e.r, e.y, 1);
    if (e.type === 'sandik' || e.slot && e.slot.elite) this.drop(e.kind || (isLate(this) ? anyWeapon(this) : WEAPONS[Math.floor(this.rand() * 4)]), e.x, e.y);
    else if (isLate(this)) { if (e.state !== 'bonus' && !e.gift && !e.thief && this.rand() < .026 * this.diff.drop * (1 + .35 * this.u('sans')) * (this.perks.drop || 1)) this.drop(lateDrop(this), e.x, e.y); }
    else if (e.state !== 'bonus' && this.rand() < .018 * this.diff.drop * (1 + .35 * this.u('sans')) * (this.perks.drop || 1)) this.drop(this.rand() < .45 ? 'kalkan' : this.rand() < .5 ? 'nova' : WEAPONS[Math.floor(this.rand() * 4)], e.x, e.y);
    if (isLate(this)) lateKill(this, e, p); if (this.night) { const all = this.night.rule && this.night.rule.barut, n = NIGHT.has(this, 'barut'); if ((all || n && this.rand() < .13 * n) && !chain && !e.giant) { const x = e.x, y = e.y; this.after(.1, () => boom(this, x, y, 2.9, 4 * (this.def.hp || 1), p)); } }
    if (e.type === 'balon' && e.state !== 'bonus') { this.ring(e.x, e.y, 'dikende', 8, 7.5, this.rand() * 6, { hue: 0 }); this.ev('sfx', { n: 'explode_mine', x: e.x }); const x = e.x, y = e.y; this.after(.09, () => { for (const q of this.enemies) if (!q.dead && q !== e && !q.giant && hyp(q.x - x, q.y - y) < 3.1 * this.es + q.r * .5) this.damage(q, 5, p, q.x, q.y, true); }); }
    if (e.type === 'yildiz' && !e.small && e.state !== 'bonus') for (const s of [-1, 1]) { const c = this.spawnEnemy('yildiz', e.x + s * .5, e.y, { small: true, scale: .62, hp: 1, state: 'free', vx: s * 6, vy: 3 }); c.fireT = 99; }
    if (e.giant) { this.ev('partDie', { x: e.x, y: e.y }); this.addScore(3000, e.x, e.y, true); for (let i = 0; i < 14; i++) this.drop('isik', e.x + (this.rand() - .5) * 4, e.y + (this.rand() - .5) * 2); this.drop(isLate(this) ? anyWeapon(this) : WEAPONS[Math.floor(this.rand() * 4)], e.x - 1, e.y); this.drop('kalkan', e.x + 1, e.y); this.slowmo = .3; }
    if (e.captive !== undefined) { this.rescue = { x: e.x, y: e.y + 1, p: e.captive, vy: 0, t: 0 }; e.captive = undefined; this.ev('rescueStart', { x: e.x, y: e.y }); }
    if (e.state === 'eel' && e.part === 'head') { e.eel.segs.forEach((s, i) => { if (!s.dead) this.after(i * .06, () => { if (!s.dead) this.killEnemy(s, p, true); }); }); }
    if (e.group) { e.group.killed = (e.group.killed || 0) + 1; const tot = e.group.n * (e.group.both ? 2 : 1); if (e.group.killed === tot) { this.addScore(800, e.x, e.y, true); this.ev('bonusGroup', { x: e.x, y: e.y }); for (let i = 0; i < 6; i++) this.drop('isik', e.x + (this.rand() - .5) * 3, e.y, 1); } }
    if (T.hp >= 8 && !chain) this.freeze = Math.max(this.freeze, .028);
  }
  shardFrom(x, y, ch) { if (this.rand() < ch) this.drop('isik', x, y, 1); }
  drop(kind, x, y) { const a = this.rand() * TAU; if (this.picks.length > 220) return; this.picks.push({ kind, x: clamp(x, -this.hw + 1, this.hw - 1), y, vx: Math.cos(a) * (kind === 'isik' ? 5 : 1.5), vy: Math.sin(a) * 3 + (kind === 'isik' ? 5.5 : 3), t: 0, phase: this.rand() * 6, dead: false }); }
  stepPickups(dt) {
    const mag = (2.6 + 1.5 * this.u('miknatis')) * (this.state === 'clear' || this.state === 'lull' ? 30 : 1), gold = this.players.some(p => p.buff.altin > 0);
    for (const k of this.picks) {
      k.t += dt; const small = k.kind === 'isik'; k.vx *= Math.exp(-dt * 2); k.vy = lerp(k.vy, small ? -6 : -4.2, 1 - Math.exp(-dt * 1.8));
      const p = this.nearest(k.x, k.y); if (p && k.t > .25) { const dx = p.x - k.x, dy = p.y - k.y, d = hyp(dx, dy) || 1; if (d < mag * (small ? gold ? 9 : 1 : .8) || k.pull || small && k.t > .8) { const end = this.state === 'clear' || this.state === 'lull'; k.pull = small || end; const s = end ? 26 : small ? Math.min(24, 5 + Math.max(0, k.t - .6) * 26) : 26; k.vx = lerp(k.vx, dx / d * s, 1 - Math.exp(-dt * 9)); k.vy = lerp(k.vy, dy / d * s, 1 - Math.exp(-dt * 9)); } if (d < 1.15) { k.dead = true; this.take(p, k); } }
      k.x += k.vx * dt; k.y += k.vy * dt; if (k.y < this.visBot - 2) k.dead = true;
    }
    compact(this.picks);
    const r = this.rescue; if (r) { r.t += dt; r.vy = lerp(r.vy, -5, 1 - Math.exp(-dt * 2)); const p = this.players[r.p].alive ? this.players[r.p] : this.nearest(r.x, r.y); if (p) { r.x = lerp(r.x, p.x + 1.75, 1 - Math.exp(-dt * 1.6)); if (r.y < p.y + .6) { p.twin = true; this.rescue = null; this.stats.rescued++; this.addScore(1000, r.x, r.y, true); this.ev('rescued', { x: r.x, y: p.y }); } } r.y += r.vy * dt; if (r.y < this.visBot) this.rescue = null; }
  }
  take(p, k) {
    const gold = NIGHT.goldOf(this); if (k.kind === 'isik') { this.frac = (this.frac || 0) + gold; const v = Math.floor(this.frac); this.frac -= v; this.shards += v; this.stats.shards += v; this.score += 10; this.gain(p, .006); this.ev('shard', { x: k.x, y: k.y }); return; }
    if (TREASURES.includes(k.kind)) { this.shards += Math.round(5 * gold); this.stats.shards += Math.round(5 * gold); this.addScore(200, k.x, k.y); this.gain(p, .03); this.ev('treasure', { x: k.x, y: k.y }); return; }
    let top = false; if (BUFFS.some(b => b.id === k.kind)) p.buff[k.kind] = p['max_' + k.kind] = buffTime(this, k.kind);
    else if (ALL_WEAPONS.includes(k.kind)) { if (p.weapon === k.kind) { if (p.wl < 4) p.wl++; else { top = true; this.addScore(1000, p.x, p.y, true); if (isLate(this)) p.buff.guc = p.max_guc = Math.max(p.buff.guc || 0, 6); } } else { p.weapon = k.kind; p.wl = Math.max(1, Math.min(4, p.wl)); } }
    else if (k.kind === 'kalkan' && NIGHT.bare(this)) this.addScore(500, p.x, p.y, true); else if (k.kind === 'kalkan') p.shield = Math.max(p.shield, Math.min(3 + (this.u('kalkan') ? 1 : 0), p.shield + 1)); else if (k.kind === 'can') p.lives++; else if (k.kind === 'nova') p.novas = Math.min(2 + this.u('nova'), p.novas + 1);
    this.ev('pickup', { kind: k.kind, x: p.x, y: p.y, wl: p.wl, p: p.i, top });
  }

  // ---------- enemies ----------
  stepEnemies(dt) {
    const inSlots = [], divers = []; let regular = 0; const w = this.waveDef();
    for (const e of this.enemies) { e.shielded = false; if (e.slot) { regular++; if (e.state === 'slot') inSlots.push(e); else if (e.state === 'dive' || e.state === 'tractor') divers.push(e); } }
    for (const c of inSlots) if (c.type === 'yengec') { let a = null, b = null, ad = 7, bd = 7; for (const e of inSlots) if (e !== c && e.type !== 'yengec' && !e.shielded) { const d = hyp(e.x - c.x, e.y - c.y); if (d < ad) { b = a; bd = ad; a = e; ad = d; } else if (d < bd) { b = e; bd = d; } } c.link1 = a; c.link2 = b; if (a) a.shielded = true; if (b) b.shielded = true; } else c.link1 = null;
    // the director: who dives next
    const frenzy = this.pending <= 0 && regular > 0 && regular <= (this.def.frenzy ?? 4), D = this.def, R = this.rage || 0;
    if (this.state === 'play' && !this.boss && w && this.holdOK(inSlots, regular, dt) && this.players.some(p => p.alive && !p.captured)) {
      this.diveT -= dt * this.diff.dive * (1 + R * 2); const max = Math.round(((D.maxDive || 3) + 1) * (this.diff.dive > 1 ? 1.3 : 1) + (this.nPlayers > 1 ? 1 : 0) + R * 4);
      if (this.diveT <= 0 && inSlots.length && divers.length < max) { this.diveT = (D.diveEvery || 1.6) * .78 * (.7 + this.rand() * .6) * (frenzy ? .35 : 1); this.launch(inSlots, frenzy); }
    }
    if (this.state === 'play' && w && !this.boss) this.forceTractor(inSlots);
    if (this.mods.chorus && this.state === 'play' && this.pending <= 0) this.sing(inSlots, dt);
    const tmp = this._tmp || (this._tmp = { x: 0, y: 0 });
    for (const e of this.enemies) {
      e.t += dt; e.flash = Math.max(0, e.flash - dt * 7); const px = e.x, py = e.y; const T = TYPES[e.type];
      switch (e.state) {
        case 'enter': case 'dive': case 'bonus': {
          let sp = e.spd; if (e.type === 'kalamar' && e.state === 'dive') sp *= .35 + 1.5 * Math.max(0, Math.sin(e.t * 5)) ; if (e.state === 'dive') sp *= (D.diveSpeed || 1) * (.85 + .15 * this.diff.dive) * (1 + R * .5);
          e.d += sp * dt; const o = sample(e.line, e.d); let ox = o.x, oy = o.y, or = o.rot;
          if (e.off) { const k = 1 - Math.exp(-dt * 4); e.off[0] = lerp(e.off[0], e.offT[0], k); e.off[1] = lerp(e.off[1], e.offT[1], k); ox += e.off[0]; oy += e.off[1]; } if (e.type === 'medusa' && e.state === 'dive') ox += Math.sin(e.t * 2.4) * 1.1;
          e.x = ox; e.y = oy; e.rot += angDiff(e.rot, e.type === 'medusa' || e.type === 'yengec' ? Math.PI + angDiff(Math.PI, or) * .3 : or) * (1 - Math.exp(-dt * 14));
          e.bank = lerp(e.bank, clamp((e.x - px) / Math.max(dt, .001) / 14, -1, 1) * .7, 1 - Math.exp(-dt * 6));
          if (e.state === 'enter' && e.d > e.shotAt && e.y > this.bot + 9) { e.shotAt = 1e9; this.fireAt(e, 'inci', 9.5); }
          if (e.state === 'dive') this.diveFire(e, dt);
          if (e.d >= e.line.total) {
            if (e.state === 'bonus') { e.dead = true; e.escaped = true; if (e.group) e.group.missed = true; }
            else if (e.state === 'enter') e.state = 'seek';
            else if (e.tractor) { e.state = 'tractor'; e.t = 0; this.tracWave = this.wave; this.ev('tractor', { x: e.x, y: e.y }); }
            else if (e.y < this.visBot) { e.y = this.visTop + 2.5; e.state = 'seek'; e.x = clamp(e.x, -this.hw, this.hw); }
            else e.state = 'seek';
          } break; }
        case 'seek': { this.slotPos(e.slot, tmp); const dx = tmp.x - e.x, dy = tmp.y - e.y, d = hyp(dx, dy), v = Math.min(d / Math.max(dt, .001), e.spd * (1.05 + this.waveT * .002)); if (d > .01) { e.x += dx / d * v * dt; e.y += dy / d * v * dt; } e.rot += angDiff(e.rot, d > 1.6 ? Math.atan2(dy, dx) - Math.PI / 2 : Math.PI) * (1 - Math.exp(-dt * 9)); e.bank = lerp(e.bank, 0, 1 - Math.exp(-dt * 5)); if (d < .22) { e.state = 'slot'; e.t = 0; e.fireT = 1.5 + this.rand() * 3; } break; }
        case 'slot': { this.slotPos(e.slot, tmp); const k = 1 - Math.exp(-dt * 14); e.x = lerp(e.x, tmp.x, k); e.y = lerp(e.y, tmp.y, k); e.rot += angDiff(e.rot, Math.PI) * (1 - Math.exp(-dt * 9)); e.bank = lerp(e.bank, 0, k); if (e.sing > 0) { e.sing -= dt; e.charge = 1 - Math.max(0, e.sing) / .75; if (e.sing <= 0) e.charge = 0; } else if (this.pending <= (this.def.early || 0)) this.slotFire(e, dt); break; }
        case 'windup': { e.charge = Math.min(1, e.t / .42); e.y += dt * 1.2; if (e.t > .42) { e.state = 'dive'; e.t = 0; e.charge = 0; this.ev('dive', { x: e.x, y: e.y }); } break; }
        case 'tractor': this.stepTractor(e, dt); break;
        case 'carrier': { e.x += e.dir * e.spd * dt; e.y = e.y0 + Math.sin(e.t * 2) * .9; if (Math.abs(e.x) > this.hw + 4 && e.t > 2) { if (!e.back) { e.back = 1; e.dir *= -1; e.rot *= -1; e.t = 0; } else { e.dead = true; e.escaped = true; } } break; }
        case 'free': { e.vx = (e.vx || 0) * Math.exp(-dt * .6); e.vy = lerp(e.vy || 0, -11, 1 - Math.exp(-dt * 1.1)); const p = this.nearest(e.x, e.y); if (p) e.vx += clamp(p.x - e.x, -1, 1) * dt * 9; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += dt * 7; if (e.y < this.visBot - 2) { e.dead = true; e.escaped = true; } break; }
        case 'minion': { e.d += e.spd * dt; const o = sample(e.line, e.d); e.x = o.x; e.y = o.y; e.rot += angDiff(e.rot, o.rot) * (1 - Math.exp(-dt * 12)); e.fireT -= dt; if (e.fireT <= 0 && e.y > this.bot + 8) { e.fireT = 1.6 + this.rand() * 1.5; if (this.rand() < this.diff.fire) this.fireAt(e, 'inci', 9); } if (e.d >= e.line.total) { e.dead = true; e.escaped = true; } break; }
        case 'eel': break;
        case 'thief': stepThief(this, e, dt); break;
        case 'giant': this.stepGiant(e, dt); break;
        case 'rush': { if (e.aimed) this.diveFire(e, dt); e.y -= e.spd * dt; e.x = e.x0 + Math.sin(e.t * 9 + e.phase) * .3; e.bank = Math.cos(e.t * 9 + e.phase) * .4; if (e.y < this.visBot - 2) { e.dead = true; e.escaped = true; } break; }
      }
      if (e.type === 'yildiz' && e.state !== 'slot' && e.state !== 'giant') e.rot += dt * 8;
      if (e.state !== 'slot') { if (e.type === 'golge') e.fade = Math.min(1, e.fade + dt * 3); else if (e.type === 'zirh' || e.type === 'goz') e.closed = false; }
      if (e.type === 'nautilus') e.closed = e.state === 'slot' && Math.sin(e.t * 1.1 + e.phase) > -.2;
      if (e.captive !== undefined) { e.capX = lerp(e.capX ?? e.x, e.x, 1 - Math.exp(-dt * 10)); e.capY = e.y + 1.9; }
    }
    for (const L of this.eels) {
      L.d += L.spd * dt; const head = L.segs[0]; for (const s of L.segs) { if (s.dead) continue; const o = sample(L.line, L.d - s.idx * 1.28 * this.es); if (L.d - s.idx * 1.28 * this.es < 0) { s.x = -999; continue; } s.x = o.x; s.y = o.y; s.rot = o.rot; }
      L.fireT -= dt; if (!head.dead && L.fireT <= 0 && L.d > 6 && this.state === 'play') { L.fireT = (D.eelFire || 1.7) / this.diff.fire; head.charge = 1; this.fireAt(head, 'damla', 10, 3, .2); } head.charge = Math.max(0, head.charge - dt * 2);
      if (L.d - L.segs.length * 1.28 > L.line.total) { L.d = 0; L.loops++; L.flip = !L.flip; L.line = polyline(EEL[L.path], L.flip, this.hw, this.bot, this.top); }
    }
    this.eels = this.eels.filter(L => L.segs.some(s => !s.dead)); compact(this.enemies);
  }
  holdOK(a, n, dt) { // dives wait until most of the wave has settled, or a moment has passed
    if (this.pending > 0) return false; this.allT = (this.holdW === this.wave ? this.allT : 0) + dt; this.holdW = this.wave; return a.length >= n * .8 || this.allT > 1.2;
  }
  forceTractor(a) { // at least one tractor beam in every later wave that has a lantern guard
    const w = this.wave, D = this.def; if (!D.tractor || this.pending > 0 || this.tracWave === w || w < 1) return; const e = a.find(q => q.type === 'fener'), p = this.players.find(q => q.alive && !q.captured && q.lives > 1 && !q.twin);
    if (!e || !p || this.allT < .8 || this.enemies.some(q => q.tractor || q.captive !== undefined)) return; this.beginDive(e, p, true);
  }
  sing(a, dt) { // the front row holds its breath, then fires one curtain with a gap
    this.songT = (this.songT ?? 3) - dt; if (this.songT > 0 || a.length < 4) return; this.songT = this.mods.chorus * (.85 + this.rand() * .3) / Math.sqrt(this.diff.fire); const col = {}; for (const e of a) { const c = e.slot.c; if (!col[c] || e.y < col[c].y) col[c] = e; }
    const row = Object.values(col).sort((p, q) => p.x - q.x), gap = 1 + Math.floor(this.rand() * Math.max(1, row.length - 3)); this.ev('sfx', { n: 'laser_warn', x: 0 });
    row.forEach((e, i) => { if (i === gap || i === gap + 1) return; e.fireT = Math.max(e.fireT, 2); e.sing = .75; this.after(.75, () => { if (!e.dead && e.state === 'slot') for (const v of [7.4, 8.8]) this.bullet('damla', e.x, e.y - .5, -Math.PI / 2, v); }); }); this.after(.75, () => this.ev('eshot', { x: 0, y: this.top }));
  }
  stepAllies(dt) { // the Deep Ones you spared fly with you in the last waters
    const p = this.players.find(q => q.alive); this.allies.forEach((a, i) => { a.t += dt; const s = a.den || i ? 1 : -1, tx = clamp((p ? p.x : 0) + s * 4.6, -this.hw + 1, this.hw - 1), ty = this.bot + 2.6 + Math.sin(a.t * 1.6 + i * 2) * .7, k = 1 - Math.exp(-dt * 2.4), ox = a.x; a.x = lerp(a.x, tx, k); a.y = lerp(a.y, ty, k); a.bank = lerp(a.bank, clamp((a.x - ox) / Math.max(dt, .001) / 9, -1, 1), k * 2); a.fire -= dt; if (a.fire <= 0 && this.state === 'play' && p) { a.fire = a.pus && this.perks.pusula > 1 || a.den ? .5 : .85; this.pb.push({ x: a.x, y: a.y + 1, a: 0, vx: 0, vy: 24, spd: 24, dmg: 1.6 + .2 * this.u('ates'), kind: 'gudum', r: .4, age: 0, p, dead: false, pierce: 0, scale: 1, hits: null, homing: 9 }); } });
  }
  launch(inSlots, frenzy) {
    const D = this.def, prefer = inSlots.filter(e => e.type !== 'yengec' && e.type !== 'denizati' && !(e.captive !== undefined && this.rand() < .3)); if (!prefer.length) { if (!frenzy) return; prefer.push(...inSlots); }
    const e = prefer[Math.floor(this.rand() * prefer.length)], p = this.players.filter(q => q.alive && !q.captured); if (!p.length) return; const tgt = p[Math.floor(this.rand() * p.length)];
    if (e.type === 'fener' && !frenzy) {
      const anyCap = this.enemies.some(q => q.captive !== undefined) || this.rescue || this.players.some(q => q.twin || q.captured);
      if (!anyCap && D.tractor && tgt.lives > 1 && this.rand() < D.tractor && !this.enemies.some(q => q.state === 'tractor' || q.tractor)) { this.beginDive(e, tgt, true); return; }
      this.beginDive(e, tgt); const esc = inSlots.filter(q => q !== e && (q.type === 'vatoz' || q.type === 'zerre')).sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y)).slice(0, 2);
      esc.forEach((q, i) => { this.beginDive(q, tgt); q.line = e.line; q.off0 = [q.x - e.x, q.y - e.y]; q.offT = [(i ? 1 : -1) * 1.9, 1.2]; q.off = q.off0.slice(); q.spd = e.spd; }); return;
    }
    const n = frenzy ? 1 : 1 + (this.rand() < (D.pack || .25) ? 1 : 0) + (this.rand() < (D.pack || .25) * .6 ? 1 : 0); this.beginDive(e, tgt);
    if (n > 1) prefer.filter(q => q !== e && q.type === e.type && q.state === 'slot').sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x)).slice(0, n - 1).forEach((q, i) => this.after(.18 * (i + 1), () => { if (!q.dead && q.state === 'slot') this.beginDive(q, tgt); }));
  }
  beginDive(e, p, tractor) {
    const hw = this.hw - 1, s = p.x > e.x ? 1 : -1, x = e.x, y = e.y + .5, B = this.bot, c = v => clamp(v, -hw, hw), H = this.top - this.bot; e.off = null; e.tractor = !!tractor; let P;
    if (tractor) P = [[x, y], [c(x - s * 1.6), y + 1.3], [c(x - s * 3), y - .8], [c(lerp(x, p.x, .6)), lerp(y, B + 10, .6)], [c(p.x), B + 10.5]];
    else {
      const k = e.type === 'yildiz' ? 'boomer' : e.type === 'turna' || e.type === 'yarasa' ? 'zig' : e.type === 'pervane' ? 'loop' : e.type === 'murekkep' ? 'loop' : e.type === 'balon' ? 'sink' : e.type === 'vatoz' ? 'sweep' : e.type === 'medusa' ? 'sink' : ['swoop', 'loop', 'sweep', 'swoop'][Math.floor(this.rand() * 4)], out = this.visBot - 3, j = (this.rand() - .5) * 3;
      const start = [[x, y], [c(x - s * 1.5), y + 1.3], [c(x - s * 3), y - .6]];
      if (k === 'swoop') P = [...start, [c(x - s * 1.5), y - H * .2], [c(p.x + j), B + H * .3], [c(p.x + s * 2.5), B + 3], [c(p.x + s * 4), out]];
      else if (k === 'loop') P = [...start, [c(p.x - s * 5), B + H * .42], [c(p.x - s * 1), B + H * .24], [c(p.x + s * 3), B + H * .32], [c(p.x + s * 1), B + H * .46], [c(p.x - s * 1.5), B + H * .3], [c(p.x), out]];
      else if (k === 'zig') P = [...start, [c(p.x + 5), B + H * .56], [c(p.x - 5), B + H * .40], [c(p.x + 3.5), B + H * .25], [c(p.x - 2), B + H * .1], [c(p.x - 3), out]];
      else if (k === 'sweep') P = [...start, [c(s * hw * .8), y - H * .25], [c(-s * hw * .5), B + H * .3], [c(p.x + j), B + H * .13], [c(p.x + j + s * 3), out]];
      else if (k === 'boomer') P = [...start, [c(p.x - s * 6), B + H * .35], [c(p.x + j), B + H * .14], [c(p.x + s * 6), B + H * .35], [c(x + s * 2), y - 2], [x, y]];
      else P = [[x, y], [x, y - 1.5], [c(lerp(x, p.x, .5)), B + H * .4], [c(p.x + j), out]];
    }
    e.line = worldLine(P); e.d = 0; e.state = 'windup'; e.t = 0; e.spd = TYPES[e.type].spd * (.95 + this.rand() * .15); e.shots = this.shotsFor(e); e.fireT = .35 + this.rand() * .4;
  }
  shotsFor(e) { const f = this.diff.fire * (this.def.fire || 1), base = { zerre: 1, vatoz: 2, fener: 2, medusa: 2, kalamar: 2, nautilus: 2, denizati: 1, balon: 0, yildiz: 1, yengec: 2, turna: 1, cark: 2, mercek: 1, murekkep: 5, ucak: 2, drone: 1, torpil: 1, zirh: 2, yarasa: 1, golge: 1, goz: 1, pervane: 4 }[e.type] || 1; let n = 0; for (let i = 0; i < base; i++) if (this.rand() < .8 * f) n++; return n; }
  diveFire(e, dt) {
    const q = this.nearest(e.x, e.y); if (e.shots <= 0 || e.y < Math.max(this.bot + 6.5, q ? q.y + 6 : -99)) return; e.fireT -= dt; e.charge = e.fireT < .25 ? 1 - Math.max(0, e.fireT) / .25 : 0; if (e.fireT > 0) return; e.shots--; e.fireT = .55; e.charge = 0; const h = this.def.sector || 0;
    switch (e.type) {
      case 'ucak': for (let k = 0; k < 3; k++) this.after(k * .09, () => { if (!e.dead) for (const g of [-.42, .42]) this.bullet('dikende', e.x + g, e.y - .6, -Math.PI / 2, 12.5); }); this.ev('eshot', { x: e.x, y: e.y }); break;
      case 'drone': for (const g of [-.55, .55]) this.bullet('kor', e.x, e.y, -Math.PI / 2 + g, 8.5); this.ev('eshot', { x: e.x, y: e.y }); break; case 'torpil': this.torpedo(e); break; case 'zirh': this.fireAt(e, 'kor', 8.6, 5, .24); break;
      case 'yarasa': this.fireAt(e, 'yildizcik', 9.5); break; case 'golge': this.ring(e.x, e.y, 'inci', 8, 6.6, this.rand() * 6); this.ev('eshot', { x: e.x, y: e.y }); break; case 'goz': this.fireAt(e, 'inci', 9, 3, .2); break; case 'pervane': e.fireT = .3; this.bullet('yildizcik', e.x, e.y, this.rand() * TAU, .8, { life: 2.6 }); break;
      case 'turna': for (const q of [-1, 1]) this.bullet('dikende', e.x, e.y, -Math.PI / 2 + q * .42, 10); this.ev('eshot', { x: e.x, y: e.y }); break; case 'cark': for (let i = 0; i < 4; i++) this.bullet('kor', e.x, e.y, Math.PI / 4 + i * Math.PI / 2, 8); this.ev('eshot', { x: e.x, y: e.y }); break; case 'murekkep': e.fireT = .26; this.bullet('halka', e.x, e.y, -Math.PI / 2, .7, { life: 3.4 }); break; case 'vatoz': this.fireAt(e, 'damla', 10.5, 2, .16); break; case 'fener': this.fireAt(e, 'kor', 9.5, h > 2 ? 3 : 2, .24); break; case 'medusa': this.ring(e.x, e.y, 'halka', 6 + (h > 3 ? 2 : 0), 6.2, this.rand() * 6); this.ev('eshot', { x: e.x, y: e.y }); break; case 'kalamar': this.fireAt(e, 'damla', 9.5, 3, .26); break; case 'nautilus': this.fireAt(e, 'inci', 8.5, 5, .22); break; case 'yildiz': this.ring(e.x, e.y, 'yildizcik', 5, 7, this.rand() * 6); this.ev('eshot', { x: e.x, y: e.y }); break; default: this.fireAt(e, 'inci', 10.5); }
  }
  // starts slow, so the way out is visible, then runs
  torpedo(e) { const a = this.aim(e.x, e.y); this.bullet('buyuk', e.x, e.y - .7, a, 2.2, { acc: 9, max: 13.5 * this.diff.bspd }); this.ev('eshot', { x: e.x, y: e.y, big: 1 }); }
  slotFire(e, dt) {
    const f = this.diff.fire * (this.def.fire || 1); e.fireT -= dt; const soon = e.fireT < .55; if (e.type === 'denizati') {
      if (e.aimT > 0) { e.aimT -= dt; e.charge = 1 - Math.max(0, e.aimT) / .85; if (e.aimT > .3) e.aimA = this.aim(e.x, e.y); if (e.aimT <= 0) { e.charge = 0; for (let i = 0; i < 3; i++) this.after(i * .07, () => { if (!e.dead) this.bullet('dikende', e.x, e.y - .6, e.aimA, 19, { hue: 0 }); }); this.ev('eshot', { x: e.x, y: e.y, big: 1 }); } return; }
      if (e.fireT <= 0) { e.fireT = (4.5 + this.rand() * 3) / f; if (this.enemies.filter(q => q.aimT > 0).length < 2) { e.aimT = .85; e.aimA = this.aim(e.x, e.y); this.ev('sfx', { n: 'laser_warn', x: e.x }); } } return; }
    if (e.type === 'torpil') { e.charge = soon ? 1 - Math.max(0, e.fireT) / .55 : 0; if (e.fireT <= 0) { e.fireT = (6 + this.rand() * 5) / f; this.torpedo(e); } return; }
    if (e.type === 'drone') { e.charge = soon ? 1 - Math.max(0, e.fireT) / .55 : 0; if (e.fireT <= 0) { e.fireT = (5.5 + this.rand() * 5) / f; for (let k = 0; k < 4; k++) this.after(k * .16, () => { if (!e.dead) this.bullet('kor', e.x, e.y - .5, -Math.PI / 2, 8.6); }); this.ev('eshot', { x: e.x, y: e.y }); } return; }
    if (e.type === 'zirh') { e.closed = e.fireT > .8 && e.fireT < e.lid; e.charge = soon ? 1 - Math.max(0, e.fireT) / .55 : 0; if (e.fireT <= 0) { e.fireT = (5 + this.rand() * 3) / f; e.lid = e.fireT - 1.4; this.fireAt(e, 'kor', 8.2, 5, .26); } return; }
    if (e.type === 'golge') { const u = e.fireT; e.fade = u > 2.2 && u < e.lid ? Math.max(.12, e.fade - dt * 1.6) : Math.min(1, e.fade + dt * 1.8); e.ghost = e.fade < .5; e.charge = soon ? 1 - Math.max(0, u) / .55 : 0; if (u <= 0) { e.fireT = (6 + this.rand() * 3) / f; e.lid = e.fireT - 1.2; this.fireAt(e, 'inci', 8.8, 3, .3); } return; }
    if (e.type === 'goz') { e.closed = e.fireT > 1.3 && e.fireT < e.lid; e.charge = clamp(1.3 - e.fireT, 0, 1); if (e.fireT <= 0) { e.fireT = (6 + this.rand() * 4) / f; e.lid = e.fireT - 1.1; const a = this.aim(e.x, e.y); for (let k = 0; k < 6; k++) this.after(k * .11, () => { if (!e.dead) this.bullet('inci', e.x, e.y, a + Math.sin(k * 1.2) * .10, 8.4); }); this.ev('eshot', { x: e.x, y: e.y }); } return; }
    if (e.type === 'mercek') { if (e.fireT <= 0) { e.fireT = (5.5 + this.rand() * 4) / f; if (this.beams.filter(b => b.by === 'mercek').length < 2) { const a = this.aim(e.x, e.y); e.lens = 1.5; this.beam({ by: 'mercek', x0: e.x, y0: e.y - .7, a, w: .42, warn: 1.05, life: .42, len: 60, follow: () => e.dead || e.state !== 'slot' ? null : { x: e.x, y: e.y - .7 } }); } } e.lens = Math.max(0, (e.lens || 0) - dt); e.charge = e.lens > 0 ? 1 : 0; return; }
    if (e.type === 'cark') { e.charge = soon ? 1 - Math.max(0, e.fireT) / .55 : 0; if (e.fireT <= 0) { e.fireT = (5 + this.rand() * 4) / f; const a0 = this.rand() * 1.5; for (let i = 0; i < 4; i++) this.after(i * .14, () => { if (!e.dead) for (let k = 0; k < 4; k++) this.bullet('inci', e.x, e.y, a0 + i * .2 + k * Math.PI / 2, 6.6); }); this.ev('eshot', { x: e.x, y: e.y }); } return; }
    const shooter = e.type === 'nautilus' || e.type === 'medusa' && (this.def.sector || 0) > 1; e.charge = shooter && soon ? 1 - Math.max(0, e.fireT) / .55 : 0;
    if (e.fireT <= 0) { e.fireT = (4.5 + this.rand() * 4.5) / f; if (e.type === 'nautilus') { for (let i = 0; i < 9; i++) this.after(i * .07, () => { if (!e.dead) this.bullet('inci', e.x, e.y, -Math.PI / 2 + Math.sin(i * .75) * .75, 7.6); }); this.ev('eshot', { x: e.x, y: e.y }); } else if (shooter) { this.ring(e.x, e.y, 'halka', 7, 5.2, this.rand() * 6); this.ev('eshot', { x: e.x, y: e.y }); } else if (this.rand() < (this.def.slotFire || 0) * f) this.fireAt(e, 'inci', 8.8); }
  }
  tractorHalf(e, y) { const t = clamp((e.y - y) / 11, 0, 1); return (.7 + 2.5 * t) * clamp(e.t / .6, 0, 1); }
  stepTractor(e, dt) {
    e.rot += angDiff(e.rot, Math.PI) * (1 - Math.exp(-dt * 9)); e.charge = 1; e.x += Math.sin(e.t * 1.7) * dt * 1.3; const held = this.players.some(p => p.captured && p.captured.owner === e);
    if (!held && e.t > .5) for (const p of this.players) if (p.alive && p.lives > 1 && !p.captured && p.invuln <= 0 && p.dash <= 0 && p.over <= 0 && p.y < e.y && Math.abs(p.x - e.x) < this.tractorHalf(e, p.y) - .2) { p.captured = { owner: e, t: 0 }; this.ev('capture', { x: p.x, y: p.y, p: p.i }); break; }
    if (!held && e.t > 3.6) { e.state = 'seek'; e.tractor = false; e.charge = 0; }
  }
  finishCapture(p, o) { p.captured = 0; p.alive = false; p.lives--; p.respawn = 1.2; p.deaths++; this.stats.deaths++; o.captive = p.i; o.state = 'seek'; o.tractor = false; o.charge = 0; this.ev('captured', { x: p.x, y: p.y, p: p.i, lives: p.lives }); this.checkOver(); }

  // ---------- hazards ----------
  stepRocks(dt) {
    const m = this.mods.rocks; if (m && this.state === 'play') { this.rockT = (this.rockT ?? 2) - dt; if (this.rockT <= 0) { this.rockT = m.every * (.6 + this.rand() * .8); this.spawnRock(m); } }
    const W = this.mods.wind; this.wind = W && this.state === 'play' ? Math.sin(this.t * (W.freq || .5)) * W.force * clamp(this.stateT / 3, 0, 1) : 0; if (this.mods.mag && this.state === 'play') this.wind += this.mods.mag;
    const Lz = this.mods.lasers; if (Lz && this.state === 'play') { this.lzT = (this.lzT ?? 4) - dt; if (this.lzT <= 0) { this.lzT = Lz.every * (.8 + this.rand() * .4) / Math.sqrt(this.diff.fire); this.lightColumn(Lz); } }
    for (const r of this.rocks) {
      r.x += (r.vx + this.wind * .4) * dt; r.y += r.vy * dt; r.rot += r.spin * dt; r.flash = Math.max(0, r.flash - dt * 6); if (r.y < this.visBot - r.r - 1 || Math.abs(r.x) > this.hw + 5) r.dead = true;
      if (r.dead) continue; for (const p of this.players) if (p.alive && !p.captured && hyp(p.x - r.x, p.y - r.y) < r.r * .86 + .36) { if (p.over > 0) this.breakRock(r, p); else if (this.hurt(p)) this.breakRock(r, p); }
    }
    compact(this.rocks);
  }
  spawnRock(m, o) { const r = (m.min || .7) + this.rand() * ((m.max || 1.7) - (m.min || .7)); this.rocks.push(Object.assign({ x: (this.rand() * 2 - 1) * (this.hw - 1), y: this.visTop + r + 1, vx: (this.rand() - .5) * 3, vy: -(m.spd || 5.5) * (.8 + this.rand() * .5), r, hp: Math.round((3 + r * 5) * (this.def.hp || 1)), rot: this.rand() * 6, spin: (this.rand() - .5) * 2.4, seed: Math.floor(this.rand() * 4), flash: 0, dead: false, kind: this.def.sector }, o)); }
  breakRock(r, p) { r.dead = true; this.ev('rock', { x: r.x, y: r.y, r: r.r, kind: r.kind }); this.addScore(40, r.x, r.y); if (p) this.gain(p, .01); this.shardFrom(r.x, r.y, .7); if (r.r > 1.15) for (const s of [-1, 1]) this.spawnRock({}, { x: r.x + s * r.r * .5, y: r.y, vx: s * (2.5 + this.rand() * 2), vy: r.vy * .9, r: r.r * .55, hp: 3, kind: r.kind }); }
  lightColumn(L) { const p = this.nearest(0, this.bot); const n = L.n || 1; for (let i = 0; i < n; i++) { const x = i === 0 && p ? clamp(p.x + (this.rand() - .5) * 3, -this.hw + 1, this.hw - 1) : (this.rand() * 2 - 1) * (this.hw - 1.5); this.beam({ x0: x, y0: this.top + 6, a: -Math.PI / 2 + (L.tilt ? (this.rand() - .5) * L.tilt : 0), len: 60, w: L.w || .75, warn: 1.15, life: .7, kind: 'lamp' }); } }
  beam(o) { const b = Object.assign({ t: 0, w: .6, warn: 1, life: 1, len: 50, a: -Math.PI / 2, spin: 0, on: false, follow: null, kind: 'laser' }, o); this.beams.push(b); this.ev('sfx', { n: 'laser_warn', x: b.x0 }); return b; }
  stepBeams(dt) {
    for (const b of this.beams) {
      b.t += dt; if (b.follow) { const f = b.follow(); if (!f) { b.dead = true; continue; } b.x0 = f.x; b.y0 = f.y; if (f.a !== undefined) b.a = f.a; } if (b.on) b.a += b.spin * dt;
      if (!b.on && b.t >= b.warn) { b.on = true; b.t0 = b.t; if (!b.quiet) this.ev('laser', { x: b.x0, y: b.y0 }); } if (b.on) { b.life -= dt; if (b.life <= 0) { b.dead = true; continue; } const c = Math.cos(b.a), s = Math.sin(b.a); for (const p of this.players) { if (!p.alive || p.captured) continue; const dx = p.x - b.x0, dy = p.y - b.y0, al = dx * c + dy * s, pe = Math.abs(-dx * s + dy * c); if (al > 0 && al < b.len && pe < b.w * .8 + .3) this.hurt(p); } }
    } compact(this.beams);
  }

  // ---------- bosses ----------
  startBoss() {
    const N = this.def.bossAim ? this.def.bossAim / this.def.bossRef : 1, d = BOSSES[this.def.boss], b = this.boss = { id: this.def.boss, x: 0, y: this.visTop + 9, rot: 0, vx: 0, vy: 0, t: 0, phase: 0, phases: d.phases, charge: 0, flash: 0, open: 0, openTo: 0, dead: 0, dying: false, gone: false, parts: d.parts.map(q => ({ ...q, flash: 0, destroyed: false, max: (q.hp || 0) * this.diff.hp * N, hp: (q.hp || 0) * this.diff.hp * N })), def: d, wait: 0, anchor: { x: 0, y: this.top - (d.dist || 6.5) }, hover: 1, entering: 2.6, data: {} };
    const k = (this.nPlayers > 1 ? 1.45 : 1) * this.diff.hp * N; b.max = b.hp = d.hp * k; b.room = b.max * .05; b.twins = d.twins ? [{ x: -5, y: 0, rot: 0 }, { x: 5, y: 0, rot: 0 }] : null; b.segs = d.segs ? Array.from({ length: d.segs + 1 }, () => ({ x: 0, y: this.top + 20, rot: 0 })) : null;
    this.enemies.length = 0; this.pending = 0; if (d.init) d.init(b, this); this.ev('bossIn', { id: b.id }); b.run = null;
  }
  partPos(q) { // override from the renderer (this.partHook) gives the animated position
    const b = this.boss, o = this._pp || (this._pp = { x: 0, y: 0 }); if (this.partHook) { const r = this.partHook(q, o); if (r) return r; }
    if (b.def.partPos) { const r = b.def.partPos(b, q, o); if (r) return r; } const c = Math.cos(b.rot), s = Math.sin(b.rot), k = b.scale || 1; o.x = b.x + (q.x * c - q.y * s) * k; o.y = b.y + (q.x * s + q.y * c) * k; return o;
  }
  from(name) { const m = this.boss.def.muzzles && this.boss.def.muzzles[name]; const b = this.boss; if (this.muzzleHook) { const r = this.muzzleHook(name); if (r) return { x: r.x, y: r.y }; } if (!m) return { x: b.x, y: b.y }; const c = Math.cos(b.rot), s = Math.sin(b.rot); return { x: b.x + m[0] * c - m[1] * s, y: b.y + m[0] * s + m[1] * c }; }
  damageBoss(d, name, p, x, y) {
    const b = this.boss, q = b.parts.find(v => v.name === name); if (!q || b.dying || b.entering > 0) { this.ev('block', { x, y }); return; }
    if (q.max > 0 && !q.core) { q.hp -= d; q.flash = 1; bossLoss(this, b, d * (q.share || 0)); if (q.hp <= 0) { q.destroyed = true; const P = this.partPos(q); this.ev('partDie', { x: P.x, y: P.y, name }); this.addScore(1500, P.x, P.y, true); for (let i = 0; i < 10; i++) this.drop('isik', P.x + (this.rand() - .5) * 3, P.y); this.slowmo = .35; if (b.def.onPart) b.def.onPart(b, this, q); } }
    else { const k = (q.armor ?? 1) * lerp(b.def.closed ?? .4, 1, b.open) * (1 + HUNT[this.u('pusu')] + .25 * NIGHT.has(this, 'avci')); bossLoss(this, b, d * k); q.flash = 1; b.flash = 1; if (k < .3) this.ev('block', { x, y }); }
    this.ev('bossHit', { x, y, weak: b.open > .5 }); if (p) this.gain(p, .0011 * d); this.comboT = Math.max(this.comboT, 1.5);
    const np = Math.min(b.phases - 1, Math.floor((1 - b.hp / b.max) * b.phases + 1e-6)); if (np > b.phase && b.hp > 0) this.bossPhase(np);
    if (b.hp <= 0) this.bossDie();
  }
  bossPhase(n) { const b = this.boss; b.phase = n; b.run = null; b.wait = 1.6; b.charge = 0; b.chargeTo = 0; b.openTo = 0; b.moving = null; b.hover = 1; b.data.mode = null; b.rotTo = 0; for (const e of this.eb) this.shardFrom(e.x, e.y, .5); this.eb.length = 0; this.beams.length = 0; this.slowmo = .5; this.ev('bossPhase', { n, x: b.x, y: b.y }); this.drop('kalkan', b.x - 1.5, b.y - 3); if (isLate(this)) this.drop(anyBuff(this), b.x + 1.5, b.y - 3); if (n > 1) this.drop(this.rand() < .5 ? 'nova' : isLate(this) ? this.players[0].weapon : WEAPONS[Math.floor(this.rand() * 4)], b.x + (isLate(this) ? 0 : 1.5), b.y - 3); if (b.def.onPhase) b.def.onPhase(b, this, n); }
  bossDie() { const b = this.boss; this.gates.length = 0; this.mods = { ...this.mods, mag: 0, halt: 0, pull: 0 }; b.hp = 0; b.dying = true; b.t = 0; b.run = null; for (const e of this.eb) this.shardFrom(e.x, e.y, .5); this.eb.length = 0; this.beams.length = 0; this.enemies.forEach(e => { if (!e.dead) this.killEnemy(e, null, true); }); this.slowmo = 1.2; this.ev('bossDie', { x: b.x, y: b.y, id: b.id, calm: b.def.calm }); for (const p of this.players) p.invuln = 9; }
  stepBoss(dt) {
    const b = this.boss; stepRoom(this, b, dt); b.t += dt; b.flash = Math.max(0, b.flash - dt * 9); for (const q of b.parts) q.flash = Math.max(0, q.flash - dt * 9); const ox = b.x, oy = b.y;
    if (b.dying) { b.dead = Math.min(1, b.t / 3.4); b.y -= dt * .5; if (!b.def.calm && this.rand() < dt * 16) this.ev('bossBoom', { x: b.x + (this.rand() - .5) * b.def.w, y: b.y + (this.rand() - .5) * b.def.w * .7 }); if (b.t > 1.2 && !b.burst && !b.def.calm) { b.burst = true; this.ev('bossBurst', { x: b.x, y: b.y }); } if (b.t > 3.4 && !b.gone) { b.gone = true; this.ev('bossGone', { x: b.x, y: b.y, calm: b.def.calm }); this.addScore(10000 + 2500 * (this.def.sector || 0), b.x, b.y, true); for (let i = 0; i < 40; i++) this.drop('isik', b.x + (this.rand() - .5) * 8, b.y + (this.rand() - .5) * 5); this.drop('can', b.x, b.y); for (const p of this.players) p.invuln = 3; } if (b.segs) stepSegs(b, dt, this); return; }
    if (b.entering > 0) { b.entering -= dt; b.y = lerp(b.y, b.anchor.y, 1 - Math.exp(-dt * 1.9)); if (b.twins) for (const t of b.twins) t.y = b.y; if (b.entering <= 0) this.ev('bossReady', { id: b.id }); }
    else {
      b.charge = lerp(b.charge, b.chargeTo || 0, 1 - Math.exp(-dt * 5)); b.open = lerp(b.open, b.openTo, 1 - Math.exp(-dt * 6)); b.rot += angDiff(b.rot, b.rotTo || 0) * (1 - Math.exp(-dt * 4)); if (b.wait > 0) b.wait -= dt; let g = 0; while (b.wait <= 0 && g++ < 50) { if (!b.run) b.run = b.def.script(b, this, b.phase); const r = b.run.next(); if (r.done) { b.run = null; b.wait += .05; } else b.wait += (r.value || 0) / (r.value > .3 ? Math.sqrt(this.diff.fire * .5 + .5) : 1); }
      if (b.moving) { const m = b.moving; m.t += dt; const k = clamp(m.t / m.d, 0, 1), s = m.ease === 'in' ? k * k * k : k * k * (3 - 2 * k); b.x = lerp(m.x0, m.x1, s); b.y = lerp(m.y0, m.y1, s); if (k >= 1) b.moving = null; }
      else if (b.hover) { const hx = Math.sin(b.t * .55) * Math.max(0, this.hw - b.def.w * .5) * .75 * b.hover, hy = b.anchor.y + Math.sin(b.t * 1.1) * .5; const k = 1 - Math.exp(-dt * 1.4); b.x = lerp(b.x, hx, k); b.y = lerp(b.y, hy, k); }
      if (b.def.tick) b.def.tick(b, this, dt);
      // contact
      for (const p of this.players) if (p.alive && p.invuln <= 0 && p.dash <= 0 && !p.captured) for (const q of b.parts) if (!q.destroyed && !q.off) { const P = this.partPos(q); if (hyp(P.x - p.x, P.y - p.y) < q.r * .85 + .36) { this.hurt(p); break; } }
    }
    b.vx = (b.x - ox) / Math.max(dt, .001); b.vy = (b.y - oy) / Math.max(dt, .001); if (b.segs) stepSegs(b, dt, this);
  }
  minions(type, n, path, o = {}) { for (let i = 0; i < n; i++) this.after(i * (o.gap || .2), () => { if (!this.boss || this.boss.dying) return; const line = polyline(BONUS[path], o.both ? i % 2 : !!o.flip, this.hw * .92, this.bot, this.top), p = sample(line, 0); const e = this.spawnEnemy(type, p.x, p.y, { state: 'minion', line, d: 0, spd: o.spd || 9 }); e.fireT = 1 + this.rand() * 2; }); }
}
function stepSegs(b, dt, s) { // head leads, the others follow at a fixed distance
  const S = b.segs, gap = b.def.gap; S[0].x = b.x; S[0].y = b.y; S[0].rot = b.headRot ?? Math.PI; for (let i = 1; i < S.length; i++) { const a = S[i - 1], c = S[i]; const dx = c.x - a.x, dy = c.y - a.y, d = hyp(dx, dy) || 1; c.x = a.x + dx / d * gap; c.y = a.y + dy / d * gap; c.rot = Math.atan2(a.y - c.y, a.x - c.x) - Math.PI / 2; }
}
function compact(a) { let j = 0; for (let i = 0; i < a.length; i++) if (!a[i].dead) a[j++] = a[i]; a.length = j; }
