// What the paid voyages (81..200) add: weapons, timed bonuses, shelled enemies, gift carriers and treasure thieves.
// Everything here is keyed on the level number, so levels 1..80 never see it. Pure simulation: no DOM, no three.js.
import { POWER, TYPES, WEAPONS, NEW_WEAPONS, BUFFS } from './data.js';
import { polyline, sample, BONUS } from './paths.js'; import { might, has } from './night.js';
const TAU = Math.PI * 2, hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const weaponsAt = n => NEW_WEAPONS.filter(w => n >= w.from).map(w => w.id), buffsAt = n => BUFFS.filter(b => n >= b.from).map(b => b.id);
const lv = s => s.def.late || s.def.n; // a night says for itself how late it is
export const isLate = s => s.def && lv(s) > 80, voyage = s => Math.min(2, Math.floor((lv(s) - 81) / 40)), treasure = s => ['anahtar', 'deniz', 'tac'][voyage(s)];
const one = (s, a) => a[Math.floor(s.rand() * a.length)];
export const anyWeapon = s => { if (s.night && s.night.rule && s.night.rule.weapon) return s.night.rule.weapon; const N = weaponsAt(lv(s)); return s.rand() < .65 ? one(s, N) : one(s, WEAPONS); };
/** bonuses come in shuffled rounds, so the same one never falls twice in a row */
export function anyBuff(s) { if (!s.bag || !s.bag.length) { s.bag = buffsAt(lv(s)); for (let i = s.bag.length - 1; i > 0; i--) { const j = Math.floor(s.rand() * (i + 1)); [s.bag[i], s.bag[j]] = [s.bag[j], s.bag[i]]; } if (s.bag.length > 1 && s.bag[s.bag.length - 1] === s.lastBuff) s.bag.unshift(s.bag.pop()); } return s.lastBuff = s.bag.pop(); }
export const lateDrop = s => { const r = s.rand(); return r < .3 ? 'kalkan' : r < .42 ? 'nova' : r < .68 ? anyWeapon(s) : anyBuff(s); };

// ---------- waves ----------
/** first taste of a new weapon, and one thief a level */
export function openWave(s, i) {
  if (s.night) { if (s.night.i % 3 === 2 && D0(s).grid) s.after(8, () => spawnThief(s)); return; } const D = s.def, F = NEW_WEAPONS.filter(w => w.from === D.n || w.from === D.n - 1).find(w => (w.id === 'hilal') === (D.n === 82)); if (i === 0 && F) s.after(5, () => s.spawnCarrier(F.id));
  if (D.kind === 'normal') { const G = D.waves.map((w, k) => w.grid ? k : -1).filter(k => k >= 0); if (G.length && i === G[Math.min(1, G.length - 1)]) s.after(7, () => spawnThief(s)); }
}
/** marks one gift carrier and a few shelled guards in a formation */
export function dressWave(s, i) {
  const v = voyage(s);
  const S = s.slots.filter(q => !q.elite && q.type !== 'yengec' && q.type !== 'balon'); if (S.length < 6) return;
  const g = one(s, S.filter(q => q.r > 0).length ? S.filter(q => q.r > 0) : S); g.gift = anyBuff(s);
  const rest = S.filter(q => q !== g).sort((a, b) => TYPES[b.type].hp - TYPES[a.type].hp || a.r - b.r), n = Math.min(Math.floor(S.length / 5), 2 + v + (i > 1 ? 1 : 0)); for (let k = 0; k < n; k++) { const q = rest[Math.floor((k + s.rand()) * Math.min(rest.length, n * 2) / n)]; if (q) q.shell = 1; }
}
export function dressEnemy(s, e, slot) { e.maxhp = e.hp = Math.round(e.hp * (voyage(s) ? 1.06 : 1.15)); if (slot.gift) e.gift = slot.gift; if (slot.shell) e.shell = e.shellMax = Math.max(14, Math.min(34, e.maxhp * .8)); }
const D0 = s => s.def.waves[s.wave] || {};
function spawnThief(s) {
  if (s.state !== 'play') return; const type = ['turna', 'ucak', 'pervane'][voyage(s)], flip = s.rand() < .5, line = polyline(BONUS.weave || BONUS.arc, flip, s.hw * .9, s.bot + 5, s.top), p = sample(line, 0);
  const e = s.spawnEnemy(type, p.x, p.y, { state: 'thief', scale: 1.7, hp: 8, line, d: 0, spd: 10.5, laps: 0, flip }); e.thief = true; s.stats.spawned--; s.ev('thief', { x: e.x, y: e.y });
}
/** nobody left to fight but the wave is not over: a fast flock with gold comes through, once a wave */
export function fillQuiet(s, dt) {
  let n = 0; for (const e of s.enemies) if (e.x > -900) n++;
  if (s.state !== 'play' || s.boss || n > 2 || n < 1 || s.gates.length || s.pending > 0 || s.fillW === s.wave || s.def.kind === 'bonus') { s.quietT = 0; return; }
  if ((s.quietT = (s.quietT || 0) + dt) < .9) return; s.quietT = 0; s.fillW = s.wave; const type = ['vatoz', 'drone', 'yarasa'][voyage(s)], path = one(s, ['arc', 'dive']);
  for (let k = 0; k < 10; k++) { s.pending++; s.after(k * .16, () => { s.pending--; const line = polyline(BONUS[path], k % 2 > 0, s.hw * .92, s.bot + 3, s.top), p = sample(line, 0), e = s.spawnEnemy(type, p.x, p.y, { state: 'minion', line, d: 0, spd: 14, hp: 1 }); e.fireT = .8 + s.rand() * 1.6; if (k === 9) e.gift = anyBuff(s); }); }
}
export function stepThief(s, e, dt) {
  e.d += e.spd * dt; const o = sample(e.line, e.d), px = e.x; e.x = o.x; e.y = o.y; e.rot += Math.atan2(Math.sin(o.rot - e.rot), Math.cos(o.rot - e.rot)) * (1 - Math.exp(-dt * 10)); e.bank = clamp((e.x - px) / Math.max(dt, .001) / 14, -1, 1) * .7;
  if (s.rand() < dt * 1.2) s.drop('isik', e.x, e.y); if ((e.fireT -= dt) <= 0) { e.fireT = 1.5; if (e.t > 1 && e.y > s.bot + 8) s.fireAt(e, 'inci', 9, 3, .25); } if (e.d >= e.line.total) { if (++e.laps < 2) { e.flip = !e.flip; e.line = polyline(BONUS.arc, e.flip, s.hw * .9, s.bot + 5, s.top); e.d = 0; } else { e.dead = true; e.escaped = true; } }
}

// ---------- damage ----------
/** returns true while the shell still takes the hit: plain fire barely scratches it, strong hits crack it */
export function hitShell(s, e, d, p, x, y, force) {
  e.shell -= d * (force || p && p.buff.guc > 0 ? 3 : .7); e.flash = .7;
  if (e.shell > 0) { s.ev('hit', { x, y, type: e.type, armor: true }); return; }
  e.shell = 0; s.ev('shell', { x: e.x, y: e.y, r: e.r }); s.drop(treasure(s), e.x, e.y); s.gain && p && s.gain(p, .04);
}
export function lateKill(s, e, p) {
  if (e.gift) s.drop(e.gift, e.x, e.y);
  if (e.thief) { for (let i = 0; i < 4; i++) s.drop(treasure(s), e.x + i - 1.5, e.y); s.drop(anyBuff(s), e.x, e.y); s.addScore(2000, e.x, e.y, true); s.ev('thiefDown', { x: e.x, y: e.y }); }
  if (s.players.some(q => q.buff.altin > 0) && e.state !== 'bonus') for (let i = 0; i < 3; i++) s.drop('isik', e.x + (s.rand() - .5) * 2, e.y);
  if (s.players.some(q => q.buff.zincir > 0) && !e.giant) { const x = e.x, y = e.y; s.after(.1, () => boom(s, x, y, 3.2, 5 * (s.def.hp || 1) * .55, p)); }
}
/** a player-side explosion: breaks shells, slips past the crab's link */
export function boom(s, x, y, R, d, p, skip) { s.ev('boom', { x, y, r: R }); for (const e of s.enemies.slice()) if (!e.dead && e !== skip && e.x > -900 && hyp(e.x - x, e.y - y) < R + e.r * .6) s.damage(e, d, p, e.x, e.y, true); }

/** Bosses of 81..200: stacked bonuses may not melt the bar. A quick burst goes through, a longer one is dampened, most of all in the last stretch. */
export function bossLoss(s, b, d) {
  if (!b.phase) d *= b.def.first || 1; if (!isLate(s)) { b.hp -= d; return; } // first: the opening act may not fly by before its patterns are seen
  d *= b.def.slow || 1;
  const free = Math.min(d, Math.max(0, b.room)); b.room -= free; b.hp -= free + (d - free) * .2;
}
export function stepRoom(s, b, dt) {
  if (!isLate(s) || b.dying) return; const end = b.hp < b.max / b.phases / 2; const nt = s.night ? 1.6 : 1; b.room = Math.min(b.max * (end ? .02 : .05), b.room + nt * b.max * (end ? .014 : .022) * (b.def.slow || 1) * (b.phase ? 1 : b.def.first || 1) * dt);
  const half = Math.floor((1 - b.hp / b.max) * b.phases * 2 + 1e-6); if (half > (b.half || 0)) { b.half = half; if (half % 2) s.drop('kalkan', b.x, b.y - 3); } // halfway through a phase: a shield for the longer fight
}

// ---------- weapons ----------
// One rule for all: every level adds a shot you can see (the ray grows wider), double power makes every shot bigger and greener.
export function shootNew(s, p, W, L, add, off, dmg) {
  if (W === 'simsek') { for (let i = 0; i < L; i++) { const c = i - (L - 1) / 2; add(off + c * .62, c * .02, 46, (1.5 + .85 * L) / L, { r: .4, chain: i === L >> 1 ? 1 + L : 0, zap: L }); } return .17; }
  if (W === 'hilal') { const n = L, T = Math.max(.25, (s.top - p.y) * .92 / 42); for (let i = 0; i < n; i++) { const c = i - (n - 1) / 2; add(off + c * 1.15, c * [0, .2, .11, .075][L - 1], 42, [2.6, 1, 1.9, 1.6][L - 1], { r: .8, pierce: 99, back: T, cuts: 3, scale: 1.05 }); } return L < 2 ? .4 : .36; }
  if (W === 'fisek') { const n = L, c = [6.7, 8.4, 12.6, 14.7][L - 1] / n; for (let i = 0; i < n; i++) add(off + (i - (n - 1) / 2) * 1.05, (i - (n - 1) / 2) * .13, 27, c * .58, { r: .45, homing: 2.2, boom: 2.3 + .2 * L, splash: c * .42 * dmg }); return .48; }
  ray(s, p, off, L, dmg); return .08;
}
/** the sun ray burns everything in a narrow column at once; walls and rocks stop it */
function ray(s, p, off, L, dmg) {
  const x = p.x + off, w = .2 + L * .13, d = (14 + 4.5 * L) * .08 * dmg; let end = s.visTop + 1; for (const G of s.gates) if (G.y > p.y && G.y < end) { const q = G.bricks && G.bricks.find(q => q.hp > 0 && Math.abs(G.gx + q.x - x) < .95); if (q) { end = G.y; s.pb.push({ x, y: G.y - G.th - .2, a: 0, vx: 0, vy: 30, spd: 30, dmg: d, kind: 'igne', r: .3, age: 0, p, dead: false, pierce: 0, scale: .4, hits: null }); } else if (s.gateSolid(G).some(a => x > a[0] && x < a[1])) end = G.y - G.th; }
  for (const r of s.rocks) if (!r.dead && r.y > p.y && r.y < end && Math.abs(r.x - x) < r.r + w) end = r.y;
  for (const r of s.rocks) if (!r.dead && r.y === end) { r.hp -= d; r.flash = 1; s.ev('hitRock', { x, y: r.y - r.r }); if (r.hp <= 0) s.breakRock(r, p); break; }
  for (const e of s.enemies.slice()) if (!e.dead && e.fade > .4 && e.y > p.y && e.y < end && Math.abs(e.x - x) < e.r + w) { s.stats.hits++; if (e.shielded) { end = e.y; s.ev('block', { x, y: e.y - e.r }); } else s.damage(e, d, p, x, e.y - e.r * .6); }
  const B = s.boss; if (B && !B.dying) { let b = null, by = 1e9; for (const q of B.parts) { if (q.destroyed || q.off) continue; const P = s.partPos(q), y = P.y; if (y > p.y && y < end && Math.abs(P.x - x) < q.r + w && y < by) { by = y; b = q; } } if (b) { s.stats.hits++; end = by; s.damageBoss(d, b.name, p, x, by - b.r * .6); } }
  (p.rays || (p.rays = []))[off ? 1 : 0] = { t: .11, off, w, y: end };
}
/** lightning jumps on from the first enemy it strikes */
export function chain(s, b, e) {
  let x = e.x, y = e.y; const hit = [e]; for (let k = 0; k < b.chain; k++) { let q = null, bd = 49; for (const o of s.enemies) { if (o.dead || o.fade < .4 || o.x < -900 || hit.includes(o)) continue; const d = (o.x - x) ** 2 + (o.y - y) ** 2; if (d < bd) { bd = d; q = o; } } if (!q) break; s.zaps.push({ x0: x, y0: y, x1: q.x, y1: q.y, t: .16 }); hit.push(q); s.damage(q, b.dmg * (b.zap || 1) * .6, b.p, q.x, q.y); x = q.x; y = q.y; }
  if (hit.length > 1) s.ev('zap', { x: e.x });
}
export function stepBlade(s, b, dt) { // flies out, turns, comes home; cuts a few bullets on its way
  if (b.age > b.back) { if (!b.home) { b.home = 1; b.hits = null; } const p = b.p, dx = p.x - b.x, dy = p.y - b.y, d = hyp(dx, dy) || 1, k = 1 - Math.exp(-dt * 7); b.vx += (dx / d * 46 - b.vx) * k; b.vy += (dy / d * 46 - b.vy) * k; if (d < 1.3 && b.age > b.back + .15) b.dead = true; }
  if (b.cuts > 0) for (const q of s.eb) if (!q.dead && q.r < .5 && hyp(q.x - b.x, q.y - b.y) < b.r + q.r) { q.dead = true; s.shardFrom(q.x, q.y, .1); if (--b.cuts <= 0) break; }
}

// ---------- bonuses and ship parts ----------
export const buffTime = (s, id) => BUFFS.find(b => b.id === id).t * (1 + .25 * s.u('sure'));
export const slowed = s => s.players.some(p => p.buff.yavas > 0);
export function stepBuffs(s, dt) {
  for (const z of s.zaps) z.t -= dt; if (s.zaps.length && s.zaps[0].t <= 0) s.zaps = s.zaps.filter(z => z.t > 0);
  for (const p of s.players) {
    if (p.rays) for (const r of p.rays) if (r) r.t -= dt; const B = p.buff; for (const k in B) if (B[k] > 0) { B[k] -= dt; if (B[k] <= 0) { B[k] = 0; s.ev('buffEnd', { kind: k, x: p.x, y: p.y }); } }
    if (!p.alive || p.captured) continue; p.orb = (p.orb || 0) + dt * 3.4;
    const K = B.kure > 0 ? 3 : has(s, 'yoldas'); if (K) for (let i = 0; i < K; i++) { const a = p.orb + i * TAU / K, x = p.x + Math.cos(a) * 2.3, y = p.y + Math.sin(a) * 2.3; for (const b of s.eb) if (!b.dead && !(b.delay > 0) && hyp(b.x - x, b.y - y) < .75 + b.r) { b.dead = true; s.shardFrom(b.x, b.y, .15); s.ev('orb', { x: b.x, y: b.y }); } for (const e of s.enemies) if (!e.dead && e.x > -900 && hyp(e.x - x, e.y - y) < e.r + .6) s.damage(e, 22 * dt, p, x, y, true); }
    if (B.ayna > 0) for (const b of s.eb) if (!b.dead && !(b.delay > 0) && hyp(b.x - p.x, b.y - p.y) < 2.7 + b.r) { b.dead = true; const a = Math.atan2(-b.vx, Math.abs(b.vy)); s.pb.push({ x: b.x, y: b.y, a, vx: Math.sin(a) * 30, vy: Math.cos(a) * 30, spd: 30, dmg: 4 + 7.5 * POWER[s.u('ates')], kind: 'igne', r: .36, age: 0, p, dead: false, pierce: 0, scale: 1.2, hits: null, homing: 7 }); s.ev('mirror', { x: b.x, y: b.y }); }
    const k = s.u('kanat'); if (k && p.firing && s.state === 'play') { p.wing = (p.wing || 0) - dt; if (p.wing <= 0) { p.wing = .42; for (const m of [-1, 1]) { const a = m * .2; s.pb.push({ x: p.x + m * 1.15, y: p.y + .3, a, vx: Math.sin(a) * 30, vy: Math.cos(a) * 30, spd: 30, dmg: (1.1 + 1.1 * k) * might(s, p), kind: 'gudum', r: .36, age: 0, p, dead: false, pierce: 0, scale: .8, hits: null, homing: 4 }); } } }
    const o = s.u('onarim'); if (o && s.state === 'play') { p.calm = (p.calm || 0) + dt; if (p.calm > 34 - 7 * o && p.shield < Math.min(4, 1 + s.u('kalkan'))) { p.calm = 0; p.shield++; s.ev('mend', { x: p.x, y: p.y, p: p.i }); } }
    const d = s.u('darbe'); if (d && p.dash > 0) for (const e of s.enemies) if (!e.dead && e.x > -900 && e.ram !== p.dashN && hyp(e.x - p.x, e.y - p.y) < e.r + 1.2) { e.ram = p.dashN; s.damage(e, (9 + 9 * d) * might(s, p), p, e.x, e.y, true); s.ev('orb', { x: e.x, y: e.y }); }
  }
}
