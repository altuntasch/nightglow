// Boss definitions: hit parts, muzzles and attack scripts. A script is a generator: `yield seconds` waits.
import voyage3 from './bosslogic3.js'; import voyage4 from './bosslogic4.js';
const TAU = Math.PI * 2, D = -Math.PI / 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const go = function* (b, x, y, d, ease) { b.hover = 0; b.moving = { x0: b.x, y0: b.y, x1: x, y1: y, t: 0, d, ease }; yield d; };
const home = b => { b.hover = 1; b.moving = null; };
const tell = function* (b, d) { b.chargeTo = 1; yield d; b.chargeTo = 0; };
const P = s => s.nearest(0, s.bot) || { x: 0, y: s.bot + 3 };
const snd = (s, x, y) => s.ev('eshot', { x, y });
const fan = (s, m, kind, n, spread, spd, o, a) => { const p = s.from(m); const A = a ?? s.aim(p.x, p.y); for (let i = 0; i < n; i++) s.bullet(kind, p.x, p.y, A + (n > 1 ? (i / (n - 1) - .5) * spread : 0), spd, o); snd(s, p.x, p.y); };
const ring = (s, m, kind, n, spd, off = 0, o) => { const p = s.from(m); s.ring(p.x, p.y, kind, n, spd, off, o); snd(s, p.x, p.y); };
const spiral = function* (s, m, kind, arms, turns, steps, spd, o, dir = 1) { const a0 = s.rand() * TAU; for (let i = 0; i < steps; i++) { const p = s.from(m), a = a0 + dir * i / steps * turns * TAU; for (let k = 0; k < arms; k++) s.bullet(kind, p.x, p.y, a + k / arms * TAU, spd, o); if (i % 3 === 0) snd(s, p.x, p.y); yield .075; } };
const wall = (s, y, kind, spd, gapX, gapW, step = 1.35) => { for (let x = -s.hw; x <= s.hw; x += step) if (Math.abs(x - gapX) > gapW) s.bullet(kind, x, y, D, spd, { delay: 0 }); snd(s, 0, y); };
const flower = (s, m, kind, petals, layers, spd, off) => { const p = s.from(m); for (let l = 0; l < layers; l++) for (let i = 0; i < petals * 3; i++) { const a = off + i / (petals * 3) * TAU; s.bullet(kind, p.x, p.y, a, spd * (.62 + .38 * Math.abs(Math.cos(a * petals / 2 - off * petals / 2))) + l * 1.1); } snd(s, p.x, p.y); };

export const BOSSES = {
  fenerana: { name: 'Fener Ana', sub: 'Işığı yutan', hp: 275, phases: 3, w: 10, dist: 6.4, closed: .5,
    parts: [{ name: 'core', core: true, x: 0, y: -1.8, r: 1.9 }, { name: 'body', x: 0, y: 1.2, r: 2.9, armor: .55 }],
    muzzles: { mouth: [0, -2.4], lure: [0, -4], finL: [-3.6, 0], finR: [3.6, 0] },
    *script(b, s, ph) {
      for (let i = 0; i < 2 + ph; i++) { fan(s, 'lure', 'inci', 4 + ph * 2, .8, 8); yield .62 - ph * .06; }
      yield .5; b.openTo = 1; yield* tell(b, .6); ring(s, 'lure', 'halka', 11 + ph * 4, 5.6); if (true) { yield .5; ring(s, 'lure', 'halka', 11 + ph * 4, 5.6, .16); } yield 1.2;
      if (ph > 0) { s.minions('zerre', 6, 'arc', { both: true }); yield 1; }
      b.openTo = 0; const t = P(s); yield* tell(b, .75); s.ev('sfx', { n: 'dive', x: b.x }); yield* go(b, clamp(t.x, -s.hw + 4, s.hw - 4), s.bot + 7, .75, 'in'); s.ev('shake', { p: .5 }); b.openTo = 1; ring(s, 'mouth', 'damla', 10 + ph * 4, 6.4, .2); yield .8; yield* go(b, b.x * .4, b.anchor.y, 1.1); if (ph > 0) { const q = P(s); yield* tell(b, .55); s.ev('sfx', { n: 'dive', x: b.x }); yield* go(b, clamp(q.x, -s.hw + 4, s.hw - 4), s.bot + 8, .7, 'in'); s.ev('shake', { p: .5 }); ring(s, 'mouth', 'damla', 10, 6, .1); yield .8; yield* go(b, b.x * .4, b.anchor.y, 1.1); } home(b); yield .5;
      if (ph > 1) { for (let i = 0; i < 16; i++) { const p = s.from('lure'); s.bullet('kor', p.x, p.y, D + Math.sin(i * .55) * 1.15, 8.5); if (i % 2 === 0) snd(s, p.x, p.y); yield .09; } yield .8; } b.openTo = 0; yield .5;
    } },
  kiskac: { name: 'Kıskaç Kral', sub: 'Mercan tahtının bekçisi', hp: 720, phases: 3, w: 13, dist: 6, closed: .3,
    parts: [{ name: 'core', core: true, x: 0, y: -.4, r: 1.9 }, { name: 'clawL', x: -4.6, y: -2.2, r: 1.7, hp: 75, share: .5 }, { name: 'clawR', x: 4.6, y: -2.2, r: 1.7, hp: 75, share: .5 }],
    muzzles: { eye: [0, -1.4], clawL: [-4.6, -3.4], clawR: [4.6, -3.4] },
    onPart(b, s, q) { const P = s.partPos(q); s.drop('kalkan', P.x, P.y); }, onPhase(b, s) { s.drop('kalkan', b.x, b.y - 3); }, // long fight: extra shields
    *script(b, s, ph) {
      const L = !b.parts[1].destroyed, R = !b.parts[2].destroyed, claw = ph > 1 ? 5 : 3, spr = claw > 3 ? .62 : .35;
      b.openTo = L || R ? 0 : .8;
      for (let i = 0; i < 3 + ph; i++) { if (L) fan(s, 'clawL', 'dikende', claw, spr, 11); yield .28; if (R) fan(s, 'clawR', 'dikende', claw, spr, 11); yield .34; if (!L && !R) { fan(s, 'eye', 'yildizcik', 7, 1.2, 8.5); yield .2; } }
      yield .4; const t = P(s); yield* tell(b, .7); s.ev('sfx', { n: 'dive', x: b.x }); yield* go(b, clamp(t.x + (L ? 4 : R ? -4 : 0), -s.hw + 5, s.hw - 5), s.bot + 8.2, .6, 'in'); s.ev('shake', { p: .8 }); b.openTo = 1; ring(s, 'eye', 'yildizcik', 12 + 4 * ph, 6.2); if (ph > 1) { yield .35; ring(s, 'eye', 'yildizcik', 20, 5.5, .1); } yield 1.1; yield* go(b, 0, b.anchor.y, 1.2);
      if (ph > 0) { const q = P(s); yield* tell(b, .6); s.ev('sfx', { n: 'dive', x: b.x }); yield* go(b, clamp(q.x, -s.hw + 5, s.hw - 5), s.bot + 8.2, .6, 'in'); s.ev('shake', { p: .6 }); ring(s, 'eye', 'yildizcik', 12, 6, .13); yield .8; yield* go(b, 0, b.anchor.y, 1.1); }
      home(b); yield 1.1; b.openTo = 0;
      yield .5; const g = P(s).x; for (let i = 0; i < 1 + ph; i++) { wall(s, s.top + 1, 'inci', 5.8, clamp(g + Math.sin(i * 1.4 + b.t) * 5, -s.hw + 3, s.hw - 3), 3.1); if (ph > 1) { yield .55; fan(s, 'eye', 'yildizcik', 3, .5, 7.5); yield .55; } else yield 1.1; } yield 1.6;
      if (ph > 0) { s.minions('yildiz', 2 + ph, 'weave', { both: true, spd: 7 }); for (let i = 0; i < 3; i++) s.after(i * .45, () => s.spawnRock({ min: .8, max: 1.3, spd: 6 })); yield 1.6; }
    } },
  binkollu: { name: 'Bin Kollu', sub: 'Bulutsunun kalbi', hp: 680, first: .7, phases: 3, w: 11, dist: 6, closed: .45,
    parts: [{ name: 'core', core: true, x: 0, y: .4, r: 2 }, { name: 'bell', x: 0, y: 1.6, r: 3, armor: .4 }],
    muzzles: { core: [0, -.6] },
    *script(b, s, ph) {
      yield* spiral(s, 'core', 'halka', 2 + ph, .8, 26, 6, { turn: .25 }, 1); yield .5; yield* spiral(s, 'core', 'halka', 2 + ph, .8, 26, 6, { turn: -.25 }, -1); b.openTo = 1; yield 1.3;
      const n = 3 + ph, off = (s.rand() - .5) * 4; b.chargeTo = 1; for (let i = 0; i < n; i++) { const x = lerp(-s.hw + 2, s.hw - 2, (i + .5) / n) + off; s.beam({ x0: x, y0: s.top + 4, len: 60, w: .7, warn: 1.15, life: .9, kind: 'laser' }); } yield 1.9; b.chargeTo = 0; if (ph > 0) { const p = P(s); s.beam({ x0: p.x, y0: s.top + 4, len: 60, w: .8, warn: .95, life: .7, kind: 'laser' }); yield 1.4; } b.openTo = 0;
      for (let i = 0; i < 2 + ph; i++) { ring(s, 'core', 'inci', 14, 9, i * .17, { acc: -5, min: 4.6 }); yield .55; } yield .5; s.minions('medusa', 2 + ph, 'tide', { both: true, spd: 7, gap: .5 }); b.openTo = 1; yield 1.5; b.openTo = 0;
      if (ph > 1) { for (let i = 0; i < 3; i++) { flower(s, 'core', 'halka', 5, 1, 6.6, i * .3 + b.t); yield .8; } }
    } },
  vatozlar: { name: 'İkiz Vatozlar', sub: 'Gelgit ve Mehtap', hp: 1250, first: .8, phases: 3, w: 15, dist: 6.5, closed: .8, twins: true,
    parts: [{ name: 'core', core: true, x: -5, y: 0, r: 2.1 }, { name: 'core2', core: true, x: 5, y: 0, r: 2.1 }],
    muzzles: {},
    partPos(b, q, o) { const t = b.twins[q.name === 'core' ? 0 : 1]; o.x = t.x; o.y = t.y; return o; },
    tick(b, s, dt) {
      const m = b.data.mode || 'float', w = s.hw - 3.4, k = 1 - Math.exp(-dt * (m === 'float' ? 2 : 3.4)); b.data.a = (b.data.a || 0) + dt * (b.phase + 2.2) * .38; const a = b.data.a;
      b.twins.forEach((t, i) => { const sg = i ? 1 : -1; let x, y, vx = t.x, vy = t.y; if (t.dash) { t.dash.t += dt; const u = clamp(t.dash.t / t.dash.d, 0, 1); const q = 1 - u; x = q * q * t.dash.p[0][0] + 2 * q * u * t.dash.p[1][0] + u * u * t.dash.p[2][0]; y = q * q * t.dash.p[0][1] + 2 * q * u * t.dash.p[1][1] + u * u * t.dash.p[2][1]; t.x = x; t.y = y; if (u >= 1) t.dash = null; } else { if (m === 'eight') { x = Math.sin(a + i * Math.PI) * w * .8; y = s.top - 7 + Math.sin(2 * a + i * TAU / 2) * 2.4; } else if (m === 'sides') { x = sg * (w - .5); y = s.top - 9 + Math.sin(a * 1.4) * 5 * sg; } else { x = sg * w * .45 + Math.sin(a) * 2.5; y = s.top - 6.2 + Math.cos(a * 1.3 + i * 2) * 1.2; } t.x = lerp(t.x, x, k); t.y = lerp(t.y, y, k); } t.vx = (t.x - vx) / Math.max(dt, .001); t.vy = (t.y - vy) / Math.max(dt, .001); });
      b.x = 0; b.y = b.anchor.y; },
    *script(b, s, ph) {
      const T = b.twins, shot = (i, kind, n, spr, spd, o) => { const a = s.aim(T[i].x, T[i].y); for (let k = 0; k < n; k++) s.bullet(kind, T[i].x, T[i].y - .8, a + (n > 1 ? (k / (n - 1) - .5) * spr : 0), spd, o); snd(s, T[i].x, T[i].y); };
      b.openTo = 1; b.data.mode = 'float'; for (let i = 0; i < 4 + ph; i++) { shot(i % 2, 'damla', 5, .8, 9.5); yield .5; } yield .4;
      b.data.mode = 'eight'; for (let i = 0; i < 18 + ph * 6; i++) { const t = T[i % 2]; s.bullet('inci', t.x, t.y, D + Math.sin(i * .6) * .5, 7.5); if (i % 3 === 0) snd(s, t.x, t.y); yield .13; } yield .6;
      b.data.mode = 'sides'; yield 1.1; s.beam({ x0: 0, y0: 0, w: .6, warn: 1, life: 1.6 + ph * .5, kind: 'link', follow: () => b.dying ? null : ({ x: T[0].x, y: T[0].y, a: Math.atan2(T[1].y - T[0].y, T[1].x - T[0].x) }) }); yield 1; for (let i = 0; i < 4 + ph; i++) { s.ring(T[0].x, T[0].y, 'inci', 9, 6, i * .2); s.ring(T[1].x, T[1].y, 'inci', 9, 6, i * .2 + .1); snd(s, 0, 0); yield .55; } yield .4;
      for (let r = 0; r < 1 + ph; r++) for (const i of [0, 1]) { const t = T[i], p = P(s); b.chargeTo = 1; yield .45; b.chargeTo = 0; s.ev('sfx', { n: 'dive', x: t.x }); t.dash = { t: 0, d: 1.25, p: [[t.x, t.y], [p.x * 2 - t.x * .3, s.bot - 6], [-t.x, s.top - 6]] }; for (let k = 0; k < 4; k++) { yield .24; s.ring(t.x, t.y, 'yildizcik', 6, 5.5, k * .3); snd(s, t.x, t.y); } yield .35; } yield .5;
    } },
  leviathan: { name: 'Leviathan', sub: 'Kaynar Akıntı\'nın ejderi', hp: 860, first: .8, phases: 3, w: 6, dist: 6, closed: .6, segs: 14, gap: 1.35,
    parts: [{ name: 'core', core: true, x: 0, y: 0, r: 1.7 }, ...[2, 4, 6, 8, 10, 12].map(i => ({ name: 'seg' + i, seg: i, x: 0, y: 0, r: 1.15, armor: .55 }))],
    muzzles: {},
    partPos(b, q, o) { const t = b.segs[q.seg || 0]; o.x = t.x; o.y = t.y; return o; },
    tick(b, s, dt) { const d = b.data, sp = d.slow ? .45 : 1; d.a = (d.a || 0) + dt * sp * (.72 + b.phase * .14); const a = d.a, w = s.hw - 2.6, H = s.top - s.bot; let x, y;
      if (d.mode === 'low') { x = Math.sin(a * 1.15) * w; y = s.bot + H * .4 + Math.cos(a * 2.3) * H * .13; } else if (d.mode === 'coil') { x = Math.cos(a * 2.2) * w * .5; y = s.top - H * .3 + Math.sin(a * 2.2) * 4.2; } else { x = Math.sin(a) * w; y = s.top - H * .25 + Math.sin(a * 2.7) * 3.6; }
      const px = b.x, py = b.y, k = 1 - Math.exp(-dt * 3.2); b.moving = null; b.hover = 0; b.x = lerp(b.x, x, k); b.y = lerp(b.y, y, k); const vx = b.x - px, vy = b.y - py; if (Math.hypot(vx, vy) > .004) { const r = Math.atan2(vy, vx) - Math.PI / 2; let e = (r - (b.headRot ?? Math.PI)) % TAU; if (e > Math.PI) e -= TAU; if (e < -Math.PI) e += TAU; b.headRot = (b.headRot ?? Math.PI) + e * (1 - Math.exp(-dt * 7)); } },
    *script(b, s, ph) {
      b.data.mode = 'high'; b.openTo = 0; for (let i = 0; i < 4 + ph; i++) { const a = s.aim(b.x, b.y); for (let k = -2; k <= 2; k++) s.bullet('kor', b.x, b.y, a + k * .17, 9); snd(s, b.x, b.y); yield .75 - ph * .1; }
      for (let r = 0; r < 2 + ph; r++) { for (let i = 3; i < 14; i += 2) { const g = b.segs[i]; s.bullet('damla', g.x, g.y, g.rot, 6.5); s.bullet('damla', g.x, g.y, g.rot + Math.PI, 6.5); if (ph > 1) s.bullet('damla', g.x, g.y, D, 6.5); if (i % 4 === 3) snd(s, g.x, g.y); yield .09; } yield .7; }
      b.data.mode = 'coil'; b.data.slow = false; yield 1; b.openTo = 1; b.chargeTo = 1; yield .6; for (let i = 0; i < 26 + ph * 8; i++) { const a = s.aim(b.x, b.y) + Math.sin(i * .7) * .3; s.bullet('kor', b.x, b.y, a, 10.5); if (i % 2) snd(s, b.x, b.y); yield .08; } b.chargeTo = 0; yield 1.2; b.openTo = 0;
      if (ph > 0) { b.data.mode = 'low'; b.openTo = 1; yield 4.2; b.openTo = 0; for (let i = 0; i < 4; i++) s.after(i * .4, () => s.spawnRock({ min: .9, max: 1.5, spd: 7 })); }
    } },
  sarmal: { name: 'Sarmal', sub: 'Bin yıllık kabuk', hp: 690, first: .8, phases: 3, w: 10, dist: 6.6, closed: .35,
    parts: [{ name: 'core', core: true, x: 0, y: 0, r: 1.75 }, ...[0, 1, 2, 3, 4, 5].map(i => ({ name: 'plate' + i, plate: i, x: 0, y: 0, r: 1.35, hp: 46, share: .35 }))],
    muzzles: { core: [0, 0] },
    init(b) { b.data.spin = 0; }, tick(b, s, dt) { b.data.spin = (b.data.spin || 0) + dt * (b.data.w ?? .7) * (1 + b.phase * .25); },
    partPos(b, q, o) { if (q.plate === undefined) return null; const a = (b.data.spin || 0) + q.plate / 6 * TAU, R = 3.5 + b.open * 1.1; o.x = b.x + Math.cos(a) * R; o.y = b.y + Math.sin(a) * R; return o; },
    onPhase(b) { b.parts.forEach((q, i) => { if (q.plate !== undefined && i % 2 === b.phase % 2 && b.phase < 2) { q.destroyed = false; q.hp = q.max * .7; } }); },
    *script(b, s, ph) {
      b.openTo = 0; b.data.w = .7; yield* spiral(s, 'core', 'inci', 2 + ph, 1.4, 34, 6.6, null, 1); yield .5; for (let i = 0; i < 3; i++) { for (const q of b.parts) if (q.plate !== undefined && !q.destroyed) { const p = s.partPos(q); s.bullet('buyuk', p.x, p.y, Math.atan2(p.y - b.y, p.x - b.x), 5.5); } snd(s, b.x, b.y); yield .55; }
      b.openTo = 1; b.data.w = 1.9; yield* tell(b, .7); for (let i = 0; i < 3 + ph; i++) { fan(s, 'core', 'dikende', 9, 1.7, 10.5); yield .42; } yield 1.5; b.data.w = .7;
      if (ph > 0) { b.openTo = 0; const dir = s.rand() < .5 ? -1 : 1; yield* go(b, dir * (s.hw - 5), s.bot + 11, 1.1); b.data.w = 3; s.ev('sfx', { n: 'dive', x: b.x }); for (let i = 0; i < 1; i++) { b.moving = { x0: b.x, y0: b.y, x1: -dir * (s.hw - 5), y1: s.bot + 11, t: 0, d: 2 }; for (let k = 0; k < 9; k++) { const p = s.from('core'); s.bullet('inci', p.x, p.y, D - .4, 7); s.bullet('inci', p.x, p.y, D + .4, 7); snd(s, p.x, p.y); yield .22; } } b.openTo = 1; home(b); yield 1.6; }
      if (ph > 1) { flower(s, 'core', 'halka', 6, 2, 5.6, b.t); yield 1; flower(s, 'core', 'halka', 6, 2, 5.6, b.t + .3); yield 1.2; }
    } },
  muhafiz: { name: 'Muhafız', sub: 'Fener yolunun zırhlı gemisi', hp: 980, first: .7, phases: 3, w: 13, dist: 5.8, closed: .4,
    parts: [{ name: 'core', core: true, x: 0, y: -.5, r: 1.8 }, { name: 'turretL', x: -4.4, y: -.8, r: 1.35, hp: 95, share: .5 }, { name: 'turretR', x: 4.4, y: -.8, r: 1.35, hp: 95, share: .5 }],
    muzzles: { lamp: [0, -1.2], turretL: [-4.4, -2.2], turretR: [4.4, -2.2] },
    *script(b, s, ph) {
      const L = !b.parts[1].destroyed, R = !b.parts[2].destroyed; b.openTo = L || R ? 0 : .7;
      for (let i = 0; i < 5 + ph; i++) { for (const [ok, m] of [[L, 'turretL'], [R, 'turretR']]) if (ok) { const p = s.from(m), a = s.aim(p.x, p.y); s.bullet('kor', p.x, p.y, a, 10.5); s.bullet('kor', p.x, p.y, a, 9); if (ph) s.bullet('kor', p.x, p.y, a, 7.5); snd(s, p.x, p.y); } if (!L && !R) fan(s, 'lamp', 'inci', 5 + ph, 1.2, 7.4); yield .55; }
      b.openTo = 1; b.chargeTo = 1; const dir = s.rand() < .5 ? -1 : 1; const a0 = D - dir * 1.15; let bm = s.beam({ x0: 0, y0: 0, a: a0, w: .95, warn: 1.1, life: 2.3 + ph * .4, spin: dir * .78, kind: 'lamp', follow: () => b.dying ? null : s.from('lamp') }); yield 1.2; for (let i = 0; i < 5; i++) { ring(s, 'lamp', 'yildizcik', 7 + ph * 2, 4.8, i * .21); yield .62; } b.chargeTo = 0; yield .7; b.openTo = 0;
      const g = P(s).x; for (let i = 0; i < 2 + ph; i++) { const gx = clamp(g + (i % 2 ? 5 : -5) * (s.hw / 17), -s.hw + 3, s.hw - 3); wall(s, s.top + 1, 'kor', 6.6, gx, 3); yield 1.05; }
      for (let i = 0; i < 3 + ph; i++) { const p = s.from(i % 2 ? 'turretL' : 'turretR'); s.bullet('buyuk', p.x, p.y, D + (i % 2 ? -.8 : .8), 6.5, { homing: 1.5, homeT: 2.6 }); snd(s, p.x, p.y); yield .3; } yield 1.2;
      if (ph > 0) { s.minions('zerre', 6, 'dive', { both: true, spd: 9 }); if (ph > 1) s.minions('vatoz', 3, 'arc', { both: true, spd: 9, gap: .5 }); yield 1.4; }
    } },
  buyukfener: { name: 'Büyük Fener', sub: 'Yıldız yakan', hp: 1300, first: .85, phases: 3, w: 14, dist: 6.6, closed: .4,
    parts: [{ name: 'core', core: true, x: 0, y: 0, r: 2 }, { name: 'ringA', x: -4.3, y: 0, r: 1.5, hp: 120, share: .5, off: true }, { name: 'ringB', x: 4.3, y: 0, r: 1.5, hp: 120, share: .5, off: true }],
    muzzles: { core: [0, 0], low: [0, -2.4] },
    onPhase(b, s, n) { for (const q of b.parts) if (!q.core) { q.off = n !== 1; } if (n === 2) s.ev('finalPhase'); s.drop('can', b.x, b.y - 4); },
    tick(b, s, dt) { b.data.r = (b.data.r || 0) + dt; for (const q of b.parts) if (!q.core) { const a = b.data.r * .8 + (q.name === 'ringA' ? Math.PI : 0); q.x = Math.cos(a) * 4.5; q.y = Math.sin(a) * 2.6; } },
    *script(b, s, ph) {
      const arms = (n, dir, life, spin, w = .85) => { const a0 = s.rand() * TAU; for (let i = 0; i < n; i++) s.beam({ x0: 0, y0: 0, a: a0 + i / n * TAU, w, warn: 1.3, life, spin: dir * spin, kind: 'lamp', follow: () => b.dying ? null : s.from('core') }); };
      if (ph === 0) {
        for (let i = 0; i < 4; i++) { ring(s, 'core', 'yildizcik', 14, 6, i * .1); yield .6; } yield .4; b.openTo = 1; b.chargeTo = 1; arms(3, s.rand() < .5 ? 1 : -1, 3.4, .5); yield 1.4; for (let i = 0; i < 6; i++) { fan(s, 'low', 'inci', 3, .4, 8); yield .55; } b.chargeTo = 0; yield .6; b.openTo = 0;
        const g = P(s).x; for (let i = 0; i < 4; i++) { wall(s, s.top + 1, 'kor', 6.6, clamp(g + Math.sin(i * 1.7) * 6, -s.hw + 3, s.hw - 3), 3); yield 1.05; } yield .5; s.minions('zerre', 8, 'heart', { both: true, spd: 10 }); yield 1.2;
      } else if (ph === 1) {
        b.openTo = b.parts[1].destroyed && b.parts[2].destroyed ? 1 : .2; yield* spiral(s, 'core', 'inci', 4, 1.1, 32, 6.6, { turn: .18 }, 1); yield .4; for (let i = 0; i < 3; i++) { for (const q of b.parts) if (!q.core && !q.destroyed) { const p = s.partPos(q); const a = s.aim(p.x, p.y); for (let k = -2; k <= 2; k++) s.bullet('dikende', p.x, p.y, a + k * .14, 11); } snd(s, b.x, b.y); yield .6; }
        yield* spiral(s, 'core', 'inci', 4, 1.1, 32, 6.6, { turn: -.18 }, -1); b.openTo = 1; b.chargeTo = 1; for (let i = 0; i < 3; i++) { const p = P(s); s.beam({ x0: p.x, y0: s.top + 5, len: 60, w: .85, warn: .95, life: .55, kind: 'lamp' }); yield .75; } b.chargeTo = 0; yield 1.3; s.minions('kalamar', 4, 'star', { both: true, spd: 9, gap: .5 }); yield .8;
      } else {
        b.openTo = 1; flower(s, 'core', 'yildizcik', 5, 2, 6, b.t); yield .9; flower(s, 'core', 'yildizcik', 5, 2, 6, b.t + .4); yield 1; b.chargeTo = 1; arms(3, s.rand() < .5 ? 1 : -1, 4.2, .4, .7); yield 1.4; for (let i = 0; i < 8; i++) { ring(s, 'core', 'halka', 8, 4.8, i * .27); yield .62; } b.chargeTo = 0; yield .8;
        for (let i = 0; i < 40; i++) { const p = s.from('core'); const a = i * 2.39996; s.bullet('inci', p.x, p.y, a, 6.2 + (i % 3)); s.bullet('inci', p.x, p.y, a + Math.PI, 6.2 + (i % 3)); if (i % 3 === 0) snd(s, p.x, p.y); yield .06; } yield 1.1; const g = P(s).x; for (let i = 0; i < 3; i++) { wall(s, s.top + 1, 'yildizcik', 6.8, clamp(g + (i % 2 ? 5 : -5), -s.hw + 3, s.hw - 3), 2.9); yield 1; } yield .6;
      }
    } },
};

const pull = (s, k) => { s.mods = { ...s.mods, pull: k }; }; // drags the ships towards the middle
// ---- second voyage: eight planet bosses with bodies and fights of their own. A holds attacks several of them share.
const A = {
  *sand(b, s, ph) { const dir = s.rand() < .5 ? -1 : 1; for (let i = 0; i < 16 + ph * 5; i++) { for (let k = 0; k < 2; k++) s.bullet('damla', -dir * (s.hw + 1), s.bot + 4 + s.rand() * (s.top - s.bot - 8), dir > 0 ? -.12 : Math.PI + .12, 7 + s.rand() * 2); if (i % 3 === 0) snd(s, -dir * s.hw, 0); yield .13; } yield .7; },
  *spores(b, s, ph) { for (let i = 0; i < 4 + ph; i++) { const x = (s.rand() * 2 - 1) * (s.hw - 3), y = s.top - 3 - s.rand() * 5; s.bullet('buyuk', x, y, D, 3.2, { life: 1.5, delay: 0 }); s.after(1.45, () => { if (s.boss && !s.boss.dying) { s.ring(x, y - 4.6 * s.diff.bspd, 'halka', 9 + ph * 2, 5, s.rand() * 6); snd(s, x, y); } }); yield .42; } yield 1.2; },
  *lightning(b, s, ph) { for (let r = 0; r < 2 + ph; r++) { const p = P(s), n = 3; for (let i = 0; i < n; i++) { const x = clamp(p.x + (i - 1) * 6.5 + (s.rand() - .5) * 2, -s.hw + 1, s.hw - 1); s.beam({ x0: x, y0: s.top + 5, a: D + (s.rand() - .5) * .35, len: 60, w: .6, warn: .95, life: .35, kind: 'laser' }); } yield 1.35; } yield .4; },
  *mirror(b, s, ph) { s.mods = { ...s.mods, mirror: 1 }; const T = b.twins || [b]; for (let i = 0; i < 9 + ph * 3; i++) { const t = T[i % T.length]; for (const g of [-1, 1]) s.bullet('yildizcik', t.x, t.y, D + g * (.55 + (i % 4) * .2), 9); if (i % 2) snd(s, t.x, t.y); yield .2; } yield .9; },
  *gears(b, s, ph) { for (let r = 0; r < 2 + (ph > 1 ? 1 : 0); r++) { const p = b.segs ? b.segs[0] : b, x = p.x, y = p.y, dir = r % 2 ? -1 : 1; for (let k = 0; k < 14; k++) s.bullet('kor', x, y, k / 14 * TAU, 6.2, { turn: dir * .7, turnFade: .5 }); for (let k = 0; k < 14; k++) s.bullet('inci', x, y, k / 14 * TAU + .2, 4.6, { turn: -dir * .5, turnFade: .5 }); snd(s, x, y); yield .95; } yield .5; },
  *meteors(b, s, ph) { for (let i = 0; i < 7 + ph * 3; i++) { s.spawnRock({ min: .8, max: 1.6, spd: 8.5 }); if (i % 3 === 2) { const p = P(s); s.spawnRock({ min: 1, max: 1.3, spd: 9 }, { x: p.x, vx: 0 }); } yield .3; } yield .9; },
  *broadside(b, s, ph) { for (let i = 0; i < 3 + ph; i++) { const g = clamp(P(s).x + (s.rand() - .5) * 7, -s.hw + 3, s.hw - 3); wall(s, s.top + 1, 'inci', 7.2, g, 2.9); yield .55; wall(s, s.top + 1, 'damla', 7.2, clamp(g + (i % 2 ? 4 : -4), -s.hw + 3, s.hw - 3), 2.9); yield .95; } yield .4; },
  *eclipse(b, s, ph) { for (let r = 0; r < 2 + ph; r++) { const p = P(s), x = p.x, y = p.y, n = 16, gap = Math.floor(s.rand() * n); for (let k = 0; k < n; k++) { if ((k - gap + n) % n < 4) continue; const a = k / n * TAU; s.bullet('inci', x + Math.cos(a) * 9, y + Math.sin(a) * 9, a + Math.PI, 3.4, { acc: 2.2, max: 8, life: 3.2, delay: .7 }); } snd(s, x, y); yield 1.45; } yield .5; },
};
Object.assign(BOSSES, {
  // Digs under the sand and comes up somewhere else; data.dive 0..1 is read by the model. Only hittable above ground.
  kumakrebi: { name: 'Kum Akrebi', sub: 'Çölün altında bekleyen', hp: 1180, first: .8, phases: 3, w: 11, dist: 7.2, closed: .4,
    parts: [{ name: 'core', core: true, x: 0, y: 1.1, r: 1.9 }, { name: 'clawL', x: -3.5, y: -4.7, r: 1.4, hp: 90, share: .5 }, { name: 'clawR', x: 3.5, y: -4.7, r: 1.4, hp: 90, share: .5 }, { name: 'sting', x: 0, y: 2.4, r: 1.15, hp: 110, share: .5 }],
    muzzles: { core: [0, 1.1], mouth: [0, -3.6] },
    onPart(b, s, q) { const P = s.partPos(q); s.drop('kalkan', P.x, P.y); }, onPhase(b) { b.data.to = 0; },
    tick(b, s, dt) { const d = b.data, o = d.dive || 0; d.dive = clamp(o + (d.to ? 1.5 : -2.4) * dt, 0, 1); for (const q of b.parts) q.off = d.dive > .45; if (d.dive > .2 && (d.dt = (d.dt || 0) - dt) <= 0) { d.dt = .13; s.ev('dust', { x: b.x + (s.rand() - .5) * 3, y: b.y + (s.rand() - .5) * 2, s: .8 }); } },
    *script(b, s, ph) {
      const T = b.parts[3], C = [b.parts[1], b.parts[2]], bite = n => { for (const q of C) if (!q.destroyed) { const p = s.partPos(q), a = s.aim(p.x, p.y); for (let k = 0; k < n; k++) s.bullet('dikende', p.x, p.y, a + (k - (n - 1) / 2) * .17, 9.5); snd(s, p.x, p.y); } };
      const venom = function* (n) { b.chargeTo = 1; yield .55; for (let i = 0; i < n; i++) { const p = T.destroyed ? s.from('mouth') : s.partPos(T), a = s.aim(p.x, p.y), g = i % 2 ? 1 : -1; for (let k = 0; k < (T.destroyed ? 3 : 5); k++) s.bullet('damla', p.x, p.y, a + g * (.95 + k * .16), 8.4 - k * .3, { turn: -g * 1.05, turnFade: .9 }); snd(s, p.x, p.y); yield .34; } b.chargeTo = 0; yield .4; };
      const dig = function* (x, y) { b.openTo = 0; b.chargeTo = 0; s.ev('sfx', { n: 'dive', x: b.x }); b.data.to = 1; yield .75; yield* go(b, x, y, 1.05); s.ev('shake', { p: .35 }); for (let i = 0; i < 5; i++) s.ev('dust', { x: b.x + (s.rand() - .5) * 5, y: b.y + (s.rand() - .5) * 4, s: 1.2 }); yield .5; b.data.to = 0; yield .3; ring(s, 'core', 'damla', 14 + ph * 4, 6, s.rand()); s.ev('shake', { p: .5 }); };
      for (let i = 0; i < 2 + ph; i++) { bite(3); yield .6; } yield* venom(4 + ph * 2);
      if (ph > 0) yield* A.sand(b, s, ph - 1);
      for (let i = 0; i < (ph > 1 ? 2 : 1); i++) { const t = P(s); yield* dig(clamp(t.x, -s.hw + 5, s.hw - 5), s.bot + (s.top - s.bot) * .52); b.openTo = 1; yield .5; ring(s, 'core', 'damla', 14 + ph * 4, 5.2, s.rand()); yield 1.3 + .4 * (2 - ph); }
      if (ph > 0) { yield* venom(4); b.openTo = 1; }
      yield* dig((s.rand() < .5 ? -1 : 1) * Math.max(0, s.hw - 7) * .6, b.anchor.y); b.openTo = 1; for (let i = 0; i < 3 + ph; i++) { fan(s, 'mouth', 'kor', 5 + ph, .9, 8); yield .6; } home(b); if (ph > 1) s.minions('yildiz', 5, 'arc', { both: true }); yield .9; b.openTo = 0; yield .3;
    } },
  // Rooted: never moves. Shut petals stop almost everything, so the fight is about its open moments.
  gececicegi: { name: 'Gece Çiçeği', sub: 'Yalnız gece açar', hp: 1040, first: .75, phases: 3, w: 11, dist: 7.6, closed: .06,
    parts: [{ name: 'core', core: true, x: 0, y: 0, r: 2 }, { name: 'budL', x: -4.75, y: -1.85, r: 1.45, hp: 100, share: .6 }, { name: 'budR', x: 4.75, y: -1.85, r: 1.45, hp: 100, share: .6 }],
    muzzles: { core: [0, 0] },
    onPart(b, s, q) { const P = s.partPos(q); s.drop('kalkan', P.x, P.y); },
    *script(b, s, ph) {
      b.hover = 0; if (Math.abs(b.x) > .3) yield* go(b, 0, b.anchor.y, .8);
      const T = [b.parts[1], b.parts[2]], spit = n => { for (const q of T) if (!q.destroyed) { const p = s.partPos(q), a = s.aim(p.x, p.y); for (let k = 0; k < n; k++) s.bullet('damla', p.x, p.y, a + (k - (n - 1) / 2) * .2, 8); snd(s, p.x, p.y); } };
      b.openTo = 0; for (let i = 0; i < 2 + ph; i++) { spit(3); yield .55; } yield* A.spores(b, s, Math.max(0, ph - 1));
      if (ph > 0) for (let r = 0; r < 2; r++) { const g = r % 2 ? 1 : -1, y0 = s.bot + 3 + s.rand() * 4; for (let i = 0; i < 6; i++) s.bullet('dikende', g * (s.hw + 1), y0 + i * 2.6, g > 0 ? Math.PI : 0, 7.5); snd(s, g * s.hw, y0); yield .8; }
      yield* tell(b, .6); b.openTo = 1; yield .5; for (let i = 0; i < 3 + ph; i++) { flower(s, 'core', 'yildizcik', 5 + (i % 2) * 2, 1 + (ph > 1 ? 1 : 0), 5.8, b.t + i * .3); yield .95; }
      if (ph > 0) { yield* spiral(s, 'core', 'inci', 3 + (ph > 1 ? 1 : 0), 1.1, 30, 6.2, { turn: .2 }, s.rand() < .5 ? -1 : 1); yield .6; } if (ph > 1) { ring(s, 'core', 'halka', 18, 5); yield .5; ring(s, 'core', 'halka', 18, 5, .17); yield .8; spit(5); } yield 1.1; b.openTo = 0; if (ph < 2) s.minions(ph ? 'medusa' : 'zerre', 4 + ph, 'heart', { both: true, spd: 9 }); yield .7;
    } },
  // Flies from edge to edge; each feather it drops marks where lightning lands.
  firtinakusu: { name: 'Fırtına Kuşu', sub: 'Kanadında şimşek taşıyan', hp: 860, first: .7, phases: 3, w: 12, dist: 6.6, closed: .5,
    parts: [{ name: 'core', core: true, x: 0, y: -.1, r: 1.9 }, { name: 'wingL', x: -3.7, y: -1.5, r: 1.35, hp: 110, share: .5 }, { name: 'wingR', x: 3.7, y: -1.5, r: 1.35, hp: 110, share: .5 }],
    muzzles: { core: [0, 0], beak: [0, -4.8] },
    onPart(b, s, q) { const P = s.partPos(q); s.drop('kalkan', P.x, P.y); },
    *script(b, s, ph) {
      const N = [b.parts[1], b.parts[2]], out = s.hw + 9;
      const feather = (x, y) => { s.bullet('dikende', x, y, D, 3.2, { life: 1 }); s.after(.85, () => { if (s.boss && !s.boss.dying) s.beam({ x0: x, y0: s.top + 5, len: 60, w: .5, warn: .75, life: .3, kind: 'laser' }); }); };
      const sweep = function* (dir, y, T, step) { b.hover = 0; yield* go(b, -dir * out, y, .9, 'in'); yield .35; s.ev('sfx', { n: 'dive', x: -dir * s.hw }); b.moving = { x0: b.x, y0: y, x1: dir * out, y1: y, t: 0, d: T }; const n = Math.floor(T / step); for (let i = 0; i < n; i++) { if (Math.abs(b.x) < s.hw - .5) feather(b.x, b.y - 1); yield step; } yield .3; };
      for (let i = 0; i < 3 + ph; i++) { fan(s, 'beak', 'dikende', 5 + ph, .85, 9.5); yield .36; for (const q of N) if (!q.destroyed) { const p = s.partPos(q); s.ring(p.x, p.y, 'yildizcik', 7, 5.5, s.rand()); snd(s, p.x, p.y); } yield .42; }
      const dir = s.rand() < .5 ? -1 : 1, lo = s.bot + (s.top - s.bot) * .62; yield* sweep(dir, lo, 2, .27); if (ph > 0) { yield .5; yield* sweep(-dir, lo - 1, 1.8, .25); } if (ph > 1) { yield .4; yield* sweep(dir, lo + 1, 1.6, .24); }
      b.x = -b.x; yield* go(b, 0, b.anchor.y, 1.2); home(b); b.openTo = 1; yield .4; yield* tell(b, .5); if (ph > 0) yield* A.lightning(b, s, ph - 1);
      yield* spiral(s, 'core', 'inci', 3 + (ph > 1 ? 1 : 0), 1, 28, 6.4, { turn: .16 }, dir); yield .8; if (ph > 0) { ring(s, 'core', 'halka', 16, 5.2); yield .5; ring(s, 'core', 'halka', 16, 5.2, .2); } yield 1; b.openTo = 0; if (ph < 2) s.minions('vatoz', 4, 'arc', { both: true }); yield .4;
    } },
  // Ada's own ship in glass: it goes where the player was a moment ago and fires a copy of the player's weapon.
  camada: { name: 'Cam Ada', sub: 'Camdan yapılmış yansıman', hp: 1380, phases: 3, w: 9, dist: 7.4, closed: .55,
    parts: [{ name: 'core', core: true, x: 0, y: .1, r: 1.7 }, { name: 'wingL', x: -3.4, y: .6, r: 1.5, hp: 100, share: .5 }, { name: 'wingR', x: 3.4, y: .6, r: 1.5, hp: 100, share: .5 }],
    muzzles: { core: [0, 0], nose: [0, -5.4], gunL: [-1.4, -3], gunR: [1.4, -3] },
    onPart(b, s, q) { const P = s.partPos(q); s.drop('kalkan', P.x, P.y); for (let i = 0; i < 10; i++) s.bullet('dikende', P.x, P.y, i / 10 * TAU, 5.5); }, onPhase(b) { b.data.free = 0; },
    tick(b, s, dt) { const d = b.data, H = d.h || (d.h = []), p = P(s); H.push([b.t, p.x]); const lag = b.phase > 1 ? .4 : .75; while (H.length > 2 && H[1][0] < b.t - lag) H.shift(); if (b.moving || d.free) return; b.hover = 0; const x = clamp(H[0][1] * (d.flip ? -1 : 1), -s.hw + 3, s.hw - 3), m = 13 * dt; b.x += clamp((x - b.x) * (1 - Math.exp(-dt * 7)), -m, m); b.y = lerp(b.y, b.anchor.y + Math.sin(b.t * 1.1) * .4, 1 - Math.exp(-dt * 2)); },
    *script(b, s, ph) {
      const p = P(s), copy = i => { const w = p.weapon || 'igne'; if (w === 'yelpaze') fan(s, 'nose', 'damla', 7, 1.15, 9, null, D); else if (w === 'mizrak') for (const m of ['gunL', 'nose', 'gunR']) fan(s, m, 'dikende', 1, 0, 14, null, D); else if (w === 'gudum') fan(s, 'nose', 'inci', 4, 1.6, 7.5, { homing: 1, homeT: 1.3 }, D); else for (const m of ['gunL', 'nose', 'gunR']) fan(s, m, 'dikende', 1, 0, 11, null, D + (i % 2 ? .05 : -.05) * (m === 'nose' ? 0 : m === 'gunL' ? -1 : 1)); };
      b.openTo = 0; for (let i = 0; i < 9 + ph * 3; i++) { copy(i); if (ph > 0 && i % 4 === 3) ring(s, 'core', 'yildizcik', 10, 5, i * .2); yield .4 - ph * .04; }
      yield* tell(b, .5); b.openTo = 1; yield* A.mirror(b, s, ph); if (ph > 0) { b.data.flip = !b.data.flip; yield* A.eclipse(b, s, 0); }
      if (ph > 0) { for (let r = 0; r < ph; r++) { const t = P(s); b.data.free = 1; yield* tell(b, .6); s.ev('sfx', { n: 'dive', x: b.x }); yield* go(b, clamp(t.x, -s.hw + 4, s.hw - 4), s.bot + 8, .6, 'in'); s.ev('shake', { p: .5 }); ring(s, 'core', 'halka', 14, 5.6, .1); yield .8; yield* go(b, b.x * .5, b.anchor.y, 1); b.data.free = 0; } }
      for (let i = 0; i < 2 + ph; i++) { ring(s, 'core', 'dikende', 16 + ph * 2, 6, i * .13); yield .55; } yield 1; b.openTo = 0; yield .3;
    } },
  // Four presses: parts 1..4 carry tx, ty, k (0 rest, 1 down). tick moves the hit parts, the model draws the arms to them.
  basusta: { name: 'Başusta', sub: 'Mesaisi hiç bitmedi', hp: 1500, phases: 3, w: 12, dist: 6, closed: .35,
    parts: [{ name: 'core', core: true, x: 0, y: -.2, r: 1.9 }, ...[[-4.7, -2.6], [4.7, -2.6], [-5.6, .6], [5.6, .6]].map(([x, y], i) => ({ name: 'arm' + (i + 1), x, y, rx: x, ry: y, k: 0, r: 1.45, hp: 85, share: .5 }))],
    muzzles: { core: [0, -.2], mouth: [0, -3.4] },
    onPart(b, s, q) { const P = s.partPos(q); s.drop(q.name === 'arm1' || q.name === 'arm4' ? 'kalkan' : 'isik', P.x, P.y); }, onPhase(b) { for (const q of b.parts) if (!q.core) { q.down = 0; } },
    tick(b, s, dt) { for (const q of b.parts) if (!q.core) { q.k = clamp((q.k || 0) + (q.down ? 5.5 : -1.5) * dt, 0, 1); const e = q.k * q.k * (3 - 2 * q.k), tx = (q.tx ?? b.x) - b.x, ty = (q.ty ?? b.y) - b.y; q.x = lerp(q.rx, tx, Math.min(1, e * 1.25)); q.y = lerp(q.ry + Math.sin(b.t * 1.3 + q.rx) * .3, ty, e); } },
    *script(b, s, ph) {
      const live = () => b.parts.filter(q => !q.core && !q.destroyed);
      const press = function* (xs) { const L = live().sort((p, q) => p.x - q.x), n = Math.min(L.length, xs.length); if (!n) return false; const X = xs.slice(0, n).map(x => clamp(x, -s.hw + 1.6, s.hw - 1.6)).sort((p, q) => p - q), use = n < L.length ? L.filter((q, i) => n > 1 ? i < n / 2 || i >= L.length - n / 2 : (X[0] < b.x ? i === 0 : i === L.length - 1)) : L; b.hover = 0; X.forEach(x => s.beam({ x0: x, y0: b.y - 1, len: 60, w: 1.1, warn: .85, life: .1, kind: 'lamp' })); yield .82; use.slice(0, n).forEach((q, i) => { q.tx = X[i]; q.ty = s.bot + 2.4; q.down = 1; }); s.ev('sfx', { n: 'dive', x: X[0] }); yield .2; s.ev('shake', { p: .55 }); for (const x of X) { for (let k = 0; k < 7; k++) s.bullet('kor', x, s.bot + 2.6, .35 + k / 6 * (Math.PI - .7), 6.5 + (k % 2)); snd(s, x, s.bot); s.ev('dust', { x, y: s.bot + 1.5, s: .8, c: 0x6a5a50 }); } yield .5; for (const q of use) q.down = 0; yield .35; b.hover = 1; return true; };
      b.openTo = live().length ? 0 : 1; for (let i = 0; i < 2 + ph; i++) { const x = P(s).x, two = ph > 0 ? [x, x + (x > 0 ? -7 : 7)] : [x]; if (!(yield* press(ph > 1 ? [...two, x + (x > 0 ? -14 : 14)] : two))) { fan(s, 'mouth', 'kor', 9, 1.3, 8.5); yield .6; } fan(s, 'mouth', 'inci', 3 + ph, .5, 8); yield .35; }
      yield* tell(b, .5); b.openTo = 1; yield* A.gears(b, s, ph); for (let i = 0; i < 12 + ph * 4; i++) { const p = s.from('core'); s.bullet('kor', p.x, p.y, D + Math.sin(i * .6) * 1.2, 8.5); s.bullet('kor', p.x, p.y, D - Math.sin(i * .6) * 1.2, 8.5); if (i % 2 === 0) snd(s, p.x, p.y); yield .11; } yield .6;
      if (ph > 0) yield* A.broadside(b, s, ph - 1); else s.minions('yengec', 3, 'arc', { both: true }); if (ph > 1) yield* spiral(s, 'core', 'halka', 3, .9, 24, 5.6, null, 1); yield 1; b.openTo = 0; yield .3;
    } },
  // Pulls into its shell (data.hide) while the volcano rains rocks, then comes out to breathe fire with the crater wide open.
  ocaksirti: { name: 'Ocak Sırtı', sub: 'Sırtında yanardağ taşıyan', hp: 800, phases: 3, w: 11, dist: 6.6, closed: .3,
    parts: [{ name: 'core', core: true, x: 0, y: .5, r: 2 }, { name: 'head', x: 0, y: -5, r: 1.35, hp: 160, share: .5 }],
    muzzles: { core: [0, .5], head: [0, -6] },
    onPart(b, s, q) { const P = s.partPos(q); s.drop('kalkan', P.x, P.y); s.drop('can', P.x, P.y); }, onPhase(b) { b.data.hide = 0; },
    tick(b) { b.parts[1].off = !!b.data.hide; },
    *script(b, s, ph) {
      const H = b.parts[1], breathe = function* (n, dir) { for (let i = 0; i < n; i++) { const p = s.from(H.destroyed ? 'core' : 'head'), a = D + dir * (i / n * 2 - 1) * 1.05; s.bullet('kor', p.x, p.y, a, 8.5); s.bullet('kor', p.x, p.y, a + .12 * dir, 7.2); if (i % 2) snd(s, p.x, p.y); yield .07; } };
      const dir = s.rand() < .5 ? -1 : 1; b.openTo = .5; yield* breathe(16 + ph * 4, dir); yield .3; yield* breathe(16 + ph * 4, -dir); yield .4; fan(s, 'core', 'inci', 7 + ph * 2, 1.4, 7.5); yield .5;
      b.openTo = 0; b.data.hide = 1; s.ev('shake', { p: .3 }); yield .6; b.chargeTo = 1; yield* A.meteors(b, s, ph); if (ph > 0) yield* A.spores(b, s, ph - 1); for (let i = 0; i < 2 + ph; i++) { ring(s, 'core', 'halka', 14 + ph * 2, 5.4, i * .2); s.ev('shake', { p: .25 }); yield .6; }
      b.chargeTo = 0; b.data.hide = 0; b.openTo = 1; yield .5; if (ph > 0) { const t = P(s); b.hover = 0; yield* go(b, clamp(t.x, -s.hw + 5, s.hw - 5), b.anchor.y - 4, .9); s.ev('shake', { p: .6 }); ring(s, 'core', 'kor', 20 + ph * 4, 6.4); yield .5; }
      yield* spiral(s, 'core', 'kor', 3 + (ph > 1 ? 1 : 0), .9, 26, 6.6, { turn: .15 * dir }, dir); yield .6; if (ph > 1) { flower(s, 'core', 'yildizcik', 6, 2, 6, b.t); yield .9; } home(b); yield 1.2; b.openTo = 0; yield .2;
    } },
  // Shut it is armour; pearls bounce off the walls. Open, the great pearl is bare.
  incimana: { name: 'İnci Ana', sub: 'İncisini bekleyen', hp: 960, first: .75, phases: 3, w: 12, dist: 5.6, closed: .06,
    parts: [{ name: 'core', core: true, x: 0, y: -1.2, r: 2.1 }],
    muzzles: { core: [0, -1.4], lipL: [-3.4, -2.6], lipR: [3.4, -2.6], low: [0, -4] },
    onPhase(b, s) { pull(s, 0); },
    *script(b, s, ph) {
      s.mods = { ...s.mods, mirror: 1 }; b.openTo = 0; const pearl = (g, a, v) => { const p = s.from(g > 0 ? 'lipR' : 'lipL'); s.bullet('buyuk', p.x, p.y, D + g * a, v); snd(s, p.x, p.y); };
      for (let i = 0; i < 5 + ph * 2; i++) { pearl(i % 2 ? 1 : -1, .75 + (i % 3) * .2, 7.5); if (ph > 0) pearl(i % 2 ? -1 : 1, .5 + (i % 3) * .15, 6.8); if (i % 2) fan(s, 'low', 'inci', 3 + ph, .5, 8.5); yield .48; } yield .4;
      yield* tell(b, .7); b.openTo = 1; s.ev('shake', { p: .3 }); yield .6; if (ph > 1) pull(s, 3); for (let i = 0; i < 3 + ph; i++) { ring(s, 'core', 'inci', 16 + ph * 2, 5.6, i * .12); yield .42; for (const g of [-1, 1]) pearl(g, 1.05, 7); yield .42; }
      if (ph > 0) { const a0 = s.rand() * TAU, d = s.rand() < .5 ? -1 : 1; b.chargeTo = 1; for (let i = 0; i < 3; i++) s.beam({ x0: 0, y0: 0, a: a0 + i / 3 * TAU, w: .8, warn: 1.3, life: 2.8, spin: d * .4, kind: 'lamp', follow: () => b.dying ? null : s.from('core') }); yield 1.4; for (let i = 0; i < 5; i++) { fan(s, 'core', 'yildizcik', 5, .9, 7); yield .55; } b.chargeTo = 0; }
      yield* spiral(s, 'core', 'halka', 3, .9, 24, 5.8, { turn: .18 }, 1); yield 1.3; pull(s, 0); b.openTo = 0; if (ph < 2) s.minions('medusa', 3 + ph, 'heart', { both: true, spd: 9 }); yield .6;
    } },
  // Çoban: an eclipse that pulls, a cracking crust, then the bare star. calm: it does not explode, it goes out.
  karagunes: { name: 'Kara Güneş', sub: 'İlk yanan yıldız', hp: 1480, phases: 3, w: 11, dist: 6.6, closed: .4, calm: 1,
    parts: [{ name: 'core', core: true, x: 0, y: 0, r: 2.7 }, { name: 'shardA', x: 5, y: 0, r: 1.5, hp: 120, share: .5, off: true }, { name: 'shardB', x: -5, y: 0, r: 1.5, hp: 120, share: .5, off: true }],
    muzzles: { core: [0, 0], low: [0, -2.2] },
    onPhase(b, s, n) { pull(s, 0); for (const q of b.parts) if (!q.core) q.off = n !== 1; else if (n === 2) q.r = 1.9; s.drop('can', b.x, b.y - 4); },
    tick(b, s, dt) { b.data.r = (b.data.r || 0) + dt; for (const q of b.parts) if (!q.core) { const a = b.data.r * .8 + (q.name === 'shardB' ? Math.PI : 0); q.x = Math.cos(a) * 5; q.y = Math.sin(a) * 3; } },
    *script(b, s, ph) {
      const gapRing = (kind, n, spd, at, w) => { const p = s.from('core'); for (let k = 0; k < n; k++) { const a = k / n * TAU; if (Math.abs(Math.atan2(Math.sin(a - at), Math.cos(a - at))) < w) continue; s.bullet(kind, p.x, p.y, a, spd); } snd(s, p.x, p.y); };
      if (ph === 0) {
        pull(s, 3); let g = D + (s.rand() - .5) * .8; const dir = s.rand() < .5 ? -1 : 1; for (let i = 0; i < 7; i++) { gapRing('inci', 36, 6.4, g, .27); g = D + Math.sin(i * .9) * dir * .55; yield .72; }
        yield* A.eclipse(b, s, 0); b.openTo = 1; yield* tell(b, .7); yield* spiral(s, 'core', 'halka', 3, .9, 26, 6, { turn: .2 * dir }, dir); yield .5; pull(s, 0); yield 1; b.openTo = 0; s.minions('zerre', 8, 'ring', { both: true, spd: 10 }); yield 1.2;
      } else if (ph === 1) {
        const G = b.parts.filter(q => !q.core); b.openTo = G.every(q => q.destroyed) ? 1 : .25;
        for (let i = 0; i < 4; i++) { for (const q of G) if (!q.destroyed) { const p = s.partPos(q), a = s.aim(p.x, p.y); for (let k = -2; k <= 2; k++) s.bullet('dikende', p.x, p.y, a + k * .15, 10.5); snd(s, p.x, p.y); } if (G.every(q => q.destroyed)) fan(s, 'low', 'kor', 7, 1.1, 9); yield .65; }
        b.chargeTo = 1; const dir = s.rand() < .5 ? -1 : 1, a0 = s.rand() * TAU; for (let i = 0; i < 4; i++) s.beam({ x0: 0, y0: 0, a: a0 + i / 4 * TAU, w: .8, warn: 1.3, life: 3, spin: dir * .42, kind: 'lamp', follow: () => b.dying ? null : s.from('core') }); yield 1.5; for (let i = 0; i < 5; i++) { ring(s, 'core', 'yildizcik', 9, 5, i * .23); yield .6; } b.chargeTo = 0; b.openTo = 1; yield .6;
        for (let i = 0; i < 6; i++) { s.spawnRock({ min: .8, max: 1.5, spd: 7.5 }); yield .28; } yield* A.eclipse(b, s, 0); yield .6;
      } else {
        b.openTo = 1; flower(s, 'core', 'yildizcik', 5, 2, 6.2, b.t); yield .8; flower(s, 'core', 'yildizcik', 5, 2, 6.2, b.t + .4); yield .9;
        for (let i = 0; i < 44; i++) { const p = s.from('core'), a = i * 2.39996; s.bullet('inci', p.x, p.y, a, 6 + (i % 3)); s.bullet('inci', p.x, p.y, a + Math.PI, 6 + (i % 3)); if (i % 3 === 0) snd(s, p.x, p.y); yield .055; } yield .8;
        for (const g of [-1, 1]) { yield* tell(b, .4); s.ev('sfx', { n: 'dive', x: b.x }); b.moving = { x0: b.x, y0: b.y, x1: g * (s.hw - 4), y1: b.anchor.y - 3, t: 0, d: .9 }; b.hover = 0; for (let k = 0; k < 4; k++) { ring(s, 'core', 'halka', 9, 5.2, k * .3); yield .26; } } yield* go(b, 0, b.anchor.y, .8); home(b); yield* A.lightning(b, s, 1); yield .5;
      }
    } },
});
for (const v of [voyage3, voyage4]) Object.assign(BOSSES, v({ TAU, D, lerp, clamp, go, home, tell, P, snd, fan, ring, spiral, wall, flower, pull, A }));
