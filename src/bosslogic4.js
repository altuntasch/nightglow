// Fourth and fifth voyages: the machines of the other shore, then the shapes the night takes. Same definition shape as bosslogic.js.
export default ({ TAU, D, lerp, clamp, go, home, tell, P, snd, fan, ring, spiral, wall, flower, pull, A }) => {
  const mag = (s, k) => { s.mods = { ...s.mods, mag: k }; }, stopTime = (s, len) => { s.mods = { ...s.mods, halt: { every: 99, len } }; s.haltT = 0; };
  const set = (s, o) => { s.mods = { ...s.mods, ...o }; }, gapAt = (s, x, w = 3.4) => clamp(x, -s.hw + w + .6, s.hw - w - .6), side = s => s.rand() < .5 ? -1 : 1, inX = (s, x, m = 1.4) => clamp(x, -s.hw + m, s.hw - m);
  const lane = (s, x, w = .9, warn = .8, life = .06, o) => s.beam({ x0: x, y0: s.top + 4, len: 60, w, warn, life, kind: 'lamp', ...o }), mark = (s, x, w, warn) => s.beam({ x0: x, y0: s.top + 4, len: 60, w, warn, life: .001, kind: 'lamp', quiet: true });
  /** a shell that hangs and then bursts: the place is known a second ahead */
  const shell = (s, x, y, t, n = 9, kind = 'kor', spd = 6) => { s.bullet('buyuk', x, y, D, .01, { life: t }); const o = s.rand() * TAU; s.after(t, () => { if (!s.boss || s.boss.dying) return; s.ring(x, y, kind, n, spd, o); snd(s, x, y); s.ev('dust', { x, y, s: .6, c: 0xff9a50 }); }); };
  /** torpedo: slow at first, then fast */
  const torp = (s, x, y, a, v = 13) => s.bullet('buyuk', x, y, a, 2, { acc: 9, max: v * s.diff.bspd });
  const gift = (b, s, q) => { const p = s.partPos(q); s.drop(q.x < 0 ? 'kalkan' : 'isik', p.x, p.y); };
  const live = b => b.parts.filter(q => !q.core && !q.destroyed), has = (b, n) => { const q = b.parts.find(q => q.name === n); return q && !q.destroyed; };
  const reach = (b, s, q, dt, up = 5, down = 1.5) => { q.k = clamp((q.k || 0) + (q.down ? up : -down) * dt, 0, 1); const e = q.k * q.k * (3 - 2 * q.k); q.x = lerp(q.rx, (q.tx ?? b.x) - b.x, Math.min(1, e * 1.25)); q.y = lerp(q.ry + Math.sin(b.t * 1.3 + q.rx) * .3, (q.ty ?? b.y) - b.y, e); };
  const limb = (name, x, y, r, hp) => ({ name, x, y, rx: x, ry: y, k: 0, r, hp, share: .5 }), pair = (n, x, y, r, hp) => [{ name: n + 'L', x: -x, y, r, hp, share: .5 }, { name: n + 'R', x, y, r, hp, share: .5 }];
  const core = (x, y, r) => ({ name: 'core', core: true, x, y, r });
  const calm = (b, s) => { set(s, { mag: 0, search: 0 }); s.halt = 0; s.haltT = 99; for (const q of b.parts) if (q.rx !== undefined) q.down = 0; };

  return {
    // ---------------------------------------------------------------- the other shore
    amiral: { name: 'Amiral Gemisi', sub: 'Limanın bekçisi', hp: 2050, phases: 3, w: 11, dist: 6, closed: .4,
      parts: [core(0, .6, 1.8), ...pair('taret', 3.6, -1.2, 1.35, 190)], muzzles: { core: [0, 0], taretL: [-3.6, -2.6], taretR: [3.6, -2.6], bow: [0, -4.2] }, onPart: gift, onPhase: calm,
      *script(b, s, ph) {
        b.openTo = .25; for (let i = 0; i < 5 + ph * 2; i++) { const q = i % 2 ? 'taretL' : 'taretR'; if (has(b, q)) { for (let k = 0; k < 3; k++) { fan(s, q, 'kor', 2, .10, 11.5); yield .11; } } else { fan(s, 'bow', 'dikende', 5, .9, 9); } yield .5; }
        yield .3; let g = side(s); const W = s.hw - 4; b.hover = 0; for (let r = 0; r < (ph > 1 ? 2 : 1); r++, g = -g) { // broadside: a row of shells along its course, and back again at the end
          if (!r) yield* go(b, g * W, b.anchor.y, 1); s.ev('sfx', { n: 'dive', x: b.x }); b.hover = 0; b.moving = { x0: b.x, y0: b.y, x1: -g * W, y1: b.anchor.y, t: 0, d: 2.6 };
          for (let i = 0; i < 7 + ph; i++) { const x = lerp(g * (s.hw - 1.5), -g * (s.hw - 1.5), i / (6 + ph)); shell(s, x, s.bot + 5 + (i % 2) * 5.5 + s.rand() * 1.5, 1.35, 8 + ph, 'kor', 5.8); if (ph && i % 3 === 1) fan(s, 'bow', 'dikende', 3, .5, 9); yield .36; } }
        home(b); b.openTo = 1; for (let r = 0; r < 2; r++) { yield .75; ring(s, 'core', 'halka', 12 + ph * 4, 5.2, r * .19); } yield .6; // the furnace is open, and it is not idle
        for (let r = 0; r < 1 + ph; r++) { const x0 = P(s).x, n = 3 + (ph > 1); for (let i = 0; i < n; i++) { const x = inX(s, x0 + (i - (n - 1) / 2) * 4.4); mark(s, x, .5, .8); s.after(.75, () => torp(s, x, s.top - 1, D, 15)); } snd(s, 0, s.top); yield 1.25; }
        s.minions('ucak', 2 + ph, 'arc', { both: true }); yield .9; b.openTo = .25; yield .2;
      } },
    zeplin: { name: 'Rüzgâr Zeplini', sub: 'Fırtınayla gelen dev balon', hp: 1600, first: .88, slow: .9, phases: 3, w: 12, dist: 6, closed: .4,
      parts: [core(0, -1.6, 1.8), ...pair('motor', 4.6, -.4, 1.4, 190)], muzzles: { core: [0, -2.4], motorL: [-4.6, -1.2], motorR: [4.6, -1.2] }, onPart: gift, onPhase: calm,
      *script(b, s, ph) {
        const g = side(s); b.openTo = .3; b.data.wind = g; yield* tell(b, .5); mag(s, g * (3.4 + ph * .6)); // it leans into a gale and lets bombs fall with it
        for (let i = 0; i < 9 + ph * 2; i++) { const x = lerp(-s.hw + 1, s.hw - 1, s.rand()); s.bullet('buyuk', x - g * 3, s.top + 1, D + g * .22, 6.2 + s.rand() * 2); if (i % 3 === 0) for (const m of ['motorL', 'motorR']) if (has(b, m)) fan(s, m, 'dikende', 3, .4, 9); snd(s, x, s.top); yield .34; } mag(s, 0); b.data.wind = 0; yield .7;
        for (let i = 0; i < 2 + ph; i++) { const c = P(s).x, a0 = s.rand() * TAU; for (let k = 0; k < 5; k++) shell(s, inX(s, c + Math.cos(a0 + k / 5 * TAU) * 4.6), clamp(P(s).y + 1 + Math.sin(a0 + k / 5 * TAU) * 4.6, s.bot + 1, s.top - 6), 1.2, 5 + ph, 'yildizcik', 5); yield 1.5; }
        b.openTo = 1; s.minions(ph > 1 ? 'drone' : 'balon', 3 + ph, 'tide', { both: true, spd: 7, gap: .5 }); const d = side(s); yield* spiral(s, 'core', 'halka', 3, .9, 26 + ph * 5, 5.8, { turn: .22 * d }, d); yield .8;
        if (ph) { yield* go(b, inX(s, P(s).x, 5), s.bot + 11, 1.1, 'in'); s.ev('shake', { p: .4 }); for (let k = 0; k < 2; k++) { ring(s, 'core', 'kor', 18 + ph * 3, 6, k * .17); yield .45; } yield .5; yield* go(b, 0, b.anchor.y, 1.4); home(b); } yield .8; b.openTo = .3; yield .2;
      } },
    // The track is drawn first. Be on another one when it comes.
    tren: { name: 'Gece Treni', sub: 'Durağı kaçıran', hp: 1140, first: .88, slow: .95, phases: 3, w: 8, dist: 5.6, closed: .5,
      parts: [core(0, -.4, 1.8), { name: 'vagon1', x: 0, y: 4.6, r: 1.7, hp: 210, share: .5 }, { name: 'vagon2', x: 0, y: 9.2, r: 1.7, hp: 210, share: .5 }], muzzles: { core: [0, -.6], nose: [0, -3], v1: [0, 4.6], v2: [0, 9.2] }, onPart: gift, onPhase: calm,
      *script(b, s, ph) {
        const T = s.visTop + 7, dive = function* (x, d) { s.beam({ x0: x, y0: s.top + 6, len: 70, w: 2.5, warn: 1.25, life: .001, kind: 'lamp', quiet: true }); s.ev('sfx', { n: 'laser_warn', x }); yield 1.2; s.ev('sfx', { n: 'dive', x }); s.ev('shake', { p: .45 }); b.x = x; b.y = T; b.hover = 0; b.moving = { x0: x, y0: T, x1: x, y1: s.visBot - 14, t: 0, d }; for (let i = 0; i < 6; i++) { yield d / 7; const p = s.from('v1'); if (p.y > s.visBot && p.y < s.visTop) for (const g of [-1, 1]) for (let k = 0; k < 2 + (ph > 1); k++) s.bullet('kor', p.x + g, p.y, g > 0 ? .25 - k * .35 : Math.PI - .25 + k * .35, 6.4); } yield d / 7; };
        b.openTo = .2; yield* go(b, b.x, T, .8, 'in'); let x = P(s).x; for (let i = 0; i < 3 + ph; i++) { yield* dive(inX(s, i % 2 ? P(s).x : x + side(s) * 3, 3), 1.25 - ph * .1); if (ph && i % 2) { const q = inX(s, P(s).x + side(s) * 5, 3); s.minions('zerre', 4, 'arc', { both: true }); shell(s, q, s.bot + 6, 1.1, 9); } }
        b.x = 0; b.y = T; yield* go(b, 0, b.anchor.y, 1.1); home(b); s.ev('sfx', { n: 'laser_warn', x: 0 }); b.openTo = 1; b.chargeTo = 1; yield .7; b.chargeTo = 0; // it stops and opens the furnace
        for (let i = 0; i < 16 + ph * 4; i++) { const p = s.from('nose'); s.bullet('kor', p.x, p.y, D + Math.sin(i * .7) * 1.1, 7.6); if (i % 2) s.bullet('halka', p.x, p.y, D - Math.sin(i * .7) * 1.1, 6); if (i % 3 === 0) snd(s, p.x, p.y); yield .13; } yield .6;
        for (let i = 0; i < 1 + ph; i++) { const w = P(s).x; for (let k = -2; k < 3; k++) if (k !== (i % 3) - 1) lane(s, inX(s, w + k * 3.6), .5, .85, .35); yield 1.6; } yield .5; b.openTo = .2; yield .2;
      } },
    // Another pilot, as good as you. Flies your moves back at you.
    deniz: { name: 'Deniz', sub: 'Öteki kıyının pilotu', hp: 2250, first: .88, slow: .95, phases: 3, w: 6, dist: 6, closed: .6,
      parts: [core(0, 0, 1.45), ...pair('kanat', 2.7, -.2, .95, 130)], muzzles: { core: [0, -1], kanatL: [-2.7, -.9], kanatR: [2.7, -.9] }, onPart: gift, onPhase(b, s) { calm(b, s); b.data.copy = 0; ring(s, 'core', 'halka', 20, 6); },
      tick(b, s, dt) { const d = b.data; if (d.copy) { b.hover = 0; b.moving = null; const p = P(s), k = 1 - Math.exp(-dt * 5); const tx = clamp(-p.x, -s.hw + 2, s.hw - 2), ty = clamp(s.top - (p.y - s.bot) * .8, s.bot + 11, s.top - 2.5); b.vx = (tx - b.x) * 5; b.x = lerp(b.x, tx, k); b.y = lerp(b.y, ty, k); } },
      *script(b, s, ph) {
        b.openTo = .4; b.data.copy = 1; for (let i = 0; i < 16 + ph * 5; i++) { for (const m of ['kanatL', 'kanatR']) if (has(b, m)) fan(s, m, 'dikende', 1, 0, 13, null, D); if (i % 4 === 3) fan(s, 'core', 'inci', 3 + ph, .5, 8.5); yield .24; } b.data.copy = 0; yield .3;
        for (let i = 0; i < 3 + ph; i++) { const x = inX(s, P(s).x + side(s) * (i % 2 ? 0 : 4), 2.5), y = i % 2 ? b.anchor.y : b.anchor.y - 5; b.data.dash = 1; yield* go(b, x, y, .32); b.data.dash = 0; s.ev('sfx', { n: 'dive', x }); fan(s, 'core', 'dikende', 7 + ph, 1.1, 10); yield .42; }
        yield* go(b, 0, b.anchor.y, .6); b.openTo = 1; yield* tell(b, .7); const g = side(s); for (const k of ph ? [-1, 1] : [g]) s.beam({ x0: b.x, y0: b.y, a: D + k * 1.25, spin: -k * .52, w: .6, warn: .9, life: 2.4, kind: 'laser', follow: () => b.dying ? null : s.from('core') }); yield 1.2; for (let i = 0; i < 4; i++) { ring(s, 'core', 'yildizcik', 9 + ph * 2, 6, i * .2); yield .55; }
        if (ph) { for (let i = 0; i < 2 + ph; i++) { const y = P(s).y, p = P(s); for (let k = 0; k < 6; k++) shell(s, inX(s, p.x + (k - 2.5) * 3.2), y + 3.5 + (k % 2) * 2, 1 + k * .06, 4, 'inci', 5); yield 1.35; } } home(b); yield 1.1; b.openTo = .4; yield .2;
      } },
    denizalti: { name: 'Demir Balık', sub: 'Dipten bakan tek göz', hp: 1580, phases: 3, w: 8, dist: 6, closed: .4,
      parts: [core(0, .2, 1.9), ...pair('tup', 2.6, -2.6, 1.15, 170)], muzzles: { core: [0, 0], tupL: [-2.6, -3.6], tupR: [2.6, -3.6] }, onPart: gift, onPhase(b, s) { calm(b, s); b.data.subTo = 0; },
      tick(b, s, dt) { const d = b.data; d.sub = lerp(d.sub || 0, d.subTo || 0, 1 - Math.exp(-dt * 3.5)); for (const q of b.parts) q.off = d.sub > .55; },
      *script(b, s, ph) {
        b.openTo = .3; for (let i = 0; i < 4 + ph; i++) { const m = i % 2 ? 'tupL' : 'tupR', q = s.from(m); if (has(b, m)) torp(s, q.x, q.y, s.aim(q.x, q.y), 13); snd(s, q.x, q.y); fan(s, 'core', 'inci', 4 + ph, 1.1, 7); yield .62; } yield .4;
        b.data.subTo = 1; s.ev('sfx', { n: 'dive', x: b.x }); yield .8; const k = 2 + ph; // under water: tracks from the edges, mines from below
        for (let i = 0; i < k; i++) { const g = side(s), y = clamp(P(s).y + (s.rand() - .5) * 3, s.bot + 1.5, s.top - 9); s.beam({ x0: g * (s.hw + 2), y0: y, a: g > 0 ? Math.PI : 0, len: 60, w: .55, warn: .85, life: .001, kind: 'lamp', quiet: true }); s.after(.8, () => torp(s, g * (s.hw + 1), y, g > 0 ? Math.PI : 0, 16)); for (let j = 0; j < 2 + ph; j++) shell(s, inX(s, (s.rand() * 2 - 1) * s.hw), s.bot + 3 + s.rand() * 12, 1.9 + j * .25, 7, 'kor', 5.4); yield 1.35; }
        const x = inX(s, P(s).x, 5); b.x = x; b.y = s.bot + 12; b.hover = 0; b.moving = null; s.ev('dust', { x, y: b.y, s: 1.6, c: 0x9ac8d8 }); mark(s, x, 1.8, .7); yield .8; b.data.subTo = 0; b.openTo = 1; yield .35; s.ev('shake', { p: .6 }); ring(s, 'core', 'halka', 20 + ph * 4, 6.2); yield .5; ring(s, 'core', 'inci', 16 + ph * 4, 5.2, .1); yield .7; yield* go(b, 0, b.anchor.y, 1.5); home(b);
        const d = side(s); for (let i = 0; i < 20 + ph * 5; i++) { const p = s.from('core'), a = D + Math.sin(i * .33) * 1.3 * d; s.bullet('inci', p.x, p.y, a, 7); if (ph > 1) s.bullet('halka', p.x, p.y, a + .5, 5.6); if (i % 3 === 0) snd(s, p.x, p.y); yield .1; } yield 1; b.openTo = .3; yield .2;
      } },
    kule: { name: 'Nöbetçi Kule', sub: 'Hiç uyumayan ışık', hp: 1850, first: .88, slow: .8, phases: 3, w: 9, dist: 5.6, closed: .4,
      parts: [core(0, 0, 1.9), ...pair('isildak', 3.9, .8, 1.3, 180)], muzzles: { core: [0, -.6], isildakL: [-3.9, 0], isildakR: [3.9, 0] }, onPart: gift, onPhase: calm,
      *script(b, s, ph) {
        const n = live(b).length; set(s, { search: { n: Math.min(3, 1 + ph), w: .12, spd: 1.15 } }); b.openTo = .3; // hide from the light, but the dark is not empty
        for (let i = 0; i < 6 + ph * 2; i++) { const p = P(s); for (let k = 0; k < 5; k++) s.bullet('inci', inX(s, p.x + (k - 2) * 3.4 + s.rand() * 1.5), s.top + 1, D, 6.6); snd(s, p.x, s.top); if (n && i % 2) for (const m of ['isildakL', 'isildakR']) if (has(b, m)) fan(s, m, 'kor', 2 + ph, .5, 8); yield .72; } set(s, { search: 0 }); yield .8;
        yield* tell(b, .7); b.openTo = 1; const g = side(s), arms = 3 + (ph > 1), a0 = s.rand() * TAU; for (let k = 0; k < arms; k++) s.beam({ x0: b.x, y0: b.y, a: a0 + k / arms * TAU, spin: g * (.42 + ph * .05), w: .6, warn: 1.3, life: 4.2, kind: 'lamp', follow: () => b.dying ? null : { x: b.x, y: b.y } }); yield 1.6; for (let i = 0; i < 5; i++) { ring(s, 'core', 'yildizcik', 6 + ph, 5.4, i * .25); yield .75; } yield .5;
        let x = P(s).x; for (let i = 0; i < 2 + ph; i++) { x = gapAt(s, x + side(s) * 5); s.spawnGate({ style: i % 2 ? 'slide' : 'gap', spd: 7 }, x, i); yield 1.5; } yield .7; s.minions('drone', 2 + ph, 'arc', { both: true }); yield 1; b.openTo = .3; yield .2;
      } },
    karatop: { name: 'Kara Top', sub: 'Korkudan yapılmış', hp: 2050, first: .88, slow: .92, phases: 3, w: 10, dist: 5.6, closed: .45,
      parts: [core(0, 1.2, 1.9), ...pair('palet', 4, .6, 1.5, 210)], muzzles: { core: [0, .6], muzzle: [0, -4], paletL: [-4, -.6], paletR: [4, -.6] }, onPart: gift, onPhase: calm,
      tick(b, s, dt) { const p = P(s); if (b.data.lock) return; b.data.aim = lerp(b.data.aim || 0, clamp(Math.atan2(p.x - b.x, b.y - p.y), -.8, .8), 1 - Math.exp(-dt * 3)); },
      *script(b, s, ph) {
        for (let r = 0; r < 2 + ph; r++) { b.openTo = .1; for (let i = 0; i < 2; i++) { for (const m of ['paletL', 'paletR']) if (has(b, m)) fan(s, m, 'kor', 3 + ph, .7, 8.6); yield .5; } // aim, lock, fire; it opens to cool down
          b.chargeTo = 1; yield .5; b.data.lock = 1; const a = D + b.data.aim, X = () => b.x + Math.cos(a) * 5, Y = () => b.y + 1 + Math.sin(a) * 5; s.beam({ x0: b.x, y0: b.y + 1, a, len: 60, w: 1.9, warn: 1, life: .4, kind: 'lamp' }); yield 1; b.chargeTo = 0; b.data.fire = b.t; s.ev('shake', { p: .9 }); s.ev('sfx', { n: 'dive', x: b.x });
          for (let k = 1; k < 5; k++) { const x = X() + Math.cos(a) * k * 5, y = Y() + Math.sin(a) * k * 5; if (Math.abs(x) < s.hw + 1 && y > s.visBot) { s.ring(x, y, 'kor', 6 + ph, 5.4, k); s.ev('dust', { x, y, s: .8, c: 0xffa050 }); } } yield .3; b.data.lock = 0; b.openTo = 1; for (let i = 0; i < 2 + ph; i++) { fan(s, 'core', 'halka', 6 + ph, 1.7, 5.8); yield .55; } yield .3; }
        let x = P(s).x; for (let i = 0; i < 2 + ph; i++) { x = gapAt(s, -Math.sign(x || 1) * (1 + s.rand() * 6), 5); s.spawnGate({ style: 'brick', spd: 7 }, x, i); yield 1.7; } yield .6;
        for (let i = 0; i < 3 + ph; i++) { for (let k = 0; k < 3; k++) shell(s, inX(s, P(s).x + (k - 1) * 4 + s.rand() * 2), clamp(P(s).y + 2 + s.rand() * 5, s.bot + 1, s.top - 7), 1.05 + k * .15, 6, 'inci', 5); yield .7; } yield 1.1;
      } },
    // The cage that holds the hidden stars. Its bars are light; the door comes round.
    karsifener: { name: 'Karşı Fener', sub: 'Yıldızları saklayan', hp: 2250, first: .88, slow: .85, phases: 4, w: 12, dist: 5.8, closed: .35,
      parts: [core(0, 0, 2), ...pair('kilit', 4.4, -1, 1.35, 210)], muzzles: { core: [0, 0], low: [0, -3], kilitL: [-4.4, -1.6], kilitR: [4.4, -1.6] }, onPart: gift, onPhase(b, s, n) { calm(b, s); s.drop(n > 2 ? 'can' : 'kalkan', b.x, b.y - 4); },
      *script(b, s, ph) {
        const W = s.hw, bars = function* (n, life, warn = 1.1) { const g = P(s).x, st = 2 * W / n; b.chargeTo = 1; for (let k = 0; k <= n; k++) lane(s, -W + k * st, .34, warn, life); yield warn + .1; b.chargeTo = 0; return g; };
        b.openTo = .3;
        if (ph === 0) { for (let i = 0; i < 4; i++) { ring(s, 'core', 'yildizcik', 14, 6, i * .22); fan(s, i % 2 ? 'kilitL' : 'kilitR', 'kor', 4, .7, 9); yield .8; } yield* bars(5, 2.4); for (let i = 0; i < 4; i++) { const x = P(s).x; s.bullet('halka', x, s.top, D, 6.4); s.bullet('halka', x, s.top + 1.6, D, 6.4); snd(s, x, s.top); yield .5; } yield .5; b.openTo = 1; flower(s, 'core', 'yildizcik', 5, 1, 6, b.t); yield 1.8; }
        else if (ph === 1) { const g = side(s); for (const k of [0, 1]) s.beam({ x0: b.x, y0: b.y, a: D + g * 1.3 + k * Math.PI, spin: -g * .62, w: .75, warn: 1.1, life: 4.4, kind: 'lamp', follow: () => b.dying ? null : { x: b.x, y: b.y } }); yield 1.4; b.openTo = 1; for (let i = 0; i < 6; i++) { fan(s, 'low', 'inci', 5, 1.5, 6.6); yield .68; } let x = P(s).x; b.openTo = .3; for (let i = 0; i < 3; i++) { x = gapAt(s, x + side(s) * 5); s.spawnGate({ style: i % 2 ? 'twogap' : 'door', spd: 7 }, x, i); yield 1.6; } yield .5; }
        else if (ph === 2) { set(s, { search: { n: 2, w: .12 } }); for (let i = 0; i < 26; i++) { const p = s.from('core'), a = i * 2.39996; s.bullet('yildizcik', p.x, p.y, a, 6); s.bullet('inci', p.x, p.y, a + 2, 5.2); if (i % 3 === 0) snd(s, p.x, p.y); yield .13; } set(s, { search: 0 }); yield .7; b.openTo = 1; yield* bars(6, 1.2); yield 1.3; yield* bars(4, 1.2, .95); s.minions('ucak', 4, 'arc', { both: true }); yield 1.6; }
        else { b.openTo = 1; for (let i = 0; i < 3; i++) { flower(s, 'core', 'yildizcik', 6, 1, 6, b.t + i * .5); yield .75; } for (let i = 0; i < 4; i++) { const p = P(s), a0 = s.rand() * TAU; for (let k = 0; k < 4; k++) shell(s, inX(s, p.x + Math.cos(a0 + k * TAU / 4) * 4.4), clamp(p.y + Math.sin(a0 + k * TAU / 4) * 4.4, s.bot + 1, s.top - 7), 1.1, 6, 'halka', 5.2); yield 1.05; } yield* bars(5, .8); yield 1; const g = side(s); yield* spiral(s, 'core', 'inci', 4, .8, 30, 6, { turn: .2 * g }, g); yield 1.2; }
        b.openTo = .3; yield .3;
      } },

    // ---------------------------------------------------------------- the night
    baykus: { name: 'Gece Baykuşu', sub: 'Akşamı ilk gören', hp: 2320, first: .88, slow: .75, phases: 3, w: 12, dist: 6, closed: .4,
      parts: [core(0, -.8, 1.8), ...pair('kanat', 4.4, .2, 1.6, 180)], muzzles: { core: [0, -1.2], gozL: [-1, 1.2], gozR: [1, 1.2], kanatL: [-4.4, -.6], kanatR: [4.4, -.6] }, onPart: gift, onPhase: calm,
      *script(b, s, ph) {
        b.openTo = .3; for (let i = 0; i < 4 + ph * 2; i++) { const g = i % 2 ? 'gozL' : 'gozR'; ring(s, g, 'halka', 13 + ph * 2, 5.4 + (i % 2) * .8, i * .3); b.data.look = i % 2 ? -1 : 1; yield .62; } yield .4;
        for (let i = 0; i < 26 + ph * 8; i++) { const x = -s.hw + s.rand() * s.hw * 2; s.bullet('dikende', x, s.top + 1, D + Math.sin(i * .5) * .35, 5.4, { turn: Math.sin(i * .5) * -.7 }); if (i % 4 === 0) snd(s, x, s.top); yield .09; } yield .4; // feathers
        for (let i = 0; i < 2 + ph; i++) { const g = b.x > 0 ? -1 : 1, x = P(s).x; mark(s, inX(s, x, 3), 1.6, .65); yield .62; s.ev('sfx', { n: 'dive', x }); b.data.swoop = 1; yield* go(b, inX(s, x, 3), s.bot + 6, .5, 'in'); s.ev('shake', { p: .35 }); fan(s, 'core', 'yildizcik', 9, 2.6, 6.2, null, Math.PI / 2); b.openTo = 1; yield .25; yield* go(b, g * (s.hw - 5), b.anchor.y + 1, .8); b.data.swoop = 0; yield .35; } home(b); yield 1;
        if (ph) s.minions('yarasa', 5 + ph * 2, 'arc', { both: true, spd: 11 }); if (ph > 1) { yield .6; for (const m of ['gozL', 'gozR']) { const q = s.from(m), a = s.aim(q.x, q.y); s.beam({ x0: q.x, y0: q.y, a, w: .5, warn: .9, life: .6, kind: 'laser', follow: () => b.dying ? null : s.from(m) }); yield .5; } } yield 1.2; b.openTo = .3; yield .2;
      } },
    // It learns from you: attacks where you stood, along the path you took.
    golgen: { name: 'Kendi Gölgen', sub: 'Aynı eller, aynı korku', hp: 1420, first: .88, slow: .95, phases: 3, w: 7, dist: 6, closed: .5,
      parts: [core(0, 0, 1.7), ...pair('kanat', 2.9, .2, 1.1, 150)], muzzles: { core: [0, -1.2], kanatL: [-2.9, -.6], kanatR: [2.9, -.6] }, onPart: gift, onPhase(b, s, n) { calm(b, s); b.data.split = 0; set(s, { shadow: { delay: n > 1 ? 1.7 : 2.3 } }); },
      *script(b, s, ph) {
        b.openTo = .4; for (let r = 0; r < 2 + ph; r++) { const T = []; for (let i = 0; i < 9; i++) { const p = P(s); T.push([p.x, p.y]); yield .13; } for (let i = 0; i < T.length; i++) shell(s, T[i][0], T[i][1], .55 + i * .10, i % 3 ? 3 : 6, 'inci', 5); snd(s, b.x, b.y); fan(s, 'core', 'dikende', 5 + ph, .9, 9.5); yield .9; } yield .4;
        for (let i = 0; i < 3 + ph; i++) { b.data.fade = 1; yield .38; b.x = inX(s, P(s).x * (i % 2 ? 1 : -1) + side(s) * 2, 3); b.y = b.anchor.y - (i % 2) * 4; b.moving = null; b.hover = 0; b.data.fade = 0; yield .22; for (const m of ['kanatL', 'kanatR']) if (has(b, m)) fan(s, m, 'kor', 3, .4, 9.5); ring(s, 'core', 'yildizcik', 9 + ph * 2, 6, i * .3); yield .6; } yield* go(b, 0, b.anchor.y, .7); home(b);
        b.openTo = 1; yield* tell(b, .6); const g = side(s); for (let i = 0; i < 24 + ph * 6; i++) { const p = s.from('core'); for (const k of [-1, 1]) s.bullet(k > 0 ? 'halka' : 'inci', p.x, p.y, D + k * (.2 + (i * .23) % 1.5), 6.4, { turn: k * -.24, turnFade: .5 }); if (i % 3 === 0) snd(s, p.x, p.y); yield .12; } if (ph) s.minions('golge', 2 + ph, 'weave', { both: true, spd: 8, flip: g > 0 }); yield 1.5; b.openTo = .4; yield .2;
      } },
    atlikarinca: { name: 'Atlıkarınca', sub: 'Durmayı unutan oyun', hp: 2250, first: .88, slow: .8, phases: 3, w: 12, dist: 6, closed: .4,
      parts: [core(0, 0, 1.8), ...pair('at', 4.4, 0, 1.2, 170)], muzzles: { core: [0, 0] }, onPart: gift, onPhase: calm,
      tick(b, s, dt) { const d = b.data; d.w = lerp(d.w ?? .8, d.wTo ?? .8, 1 - Math.exp(-dt * 2)); d.a = (d.a || 0) + d.w * dt; b.parts.forEach((q, i) => { if (!i) return; const a = d.a + (i - 1) * Math.PI; q.x = Math.cos(a) * 4.4; q.y = Math.sin(a) * 3.0; }); },
      *script(b, s, ph) {
        const horse = k => { const a = b.data.a + k / 6 * TAU; return { x: b.x + Math.cos(a) * 4.4, y: b.y + Math.sin(a) * 3, a }; }; b.openTo = .3; b.data.wTo = 1.1 + ph * .2;
        for (let i = 0; i < 20 + ph * 5; i++) { for (let k = i % 2; k < 6; k += 2) { const h = horse(k); s.bullet(k % 3 ? 'inci' : 'yildizcik', h.x, h.y, h.a, 6, { turn: .16 }); } if (i % 2) snd(s, b.x, b.y); yield .21; } yield .5; // the ride slows down, changes its mind, and turns the other way
        b.data.wTo = 0; yield* tell(b, 1); stopTime(s, .9); b.data.wTo = -1.6 - ph * .2; yield .9; for (let i = 0; i < 16 + ph * 4; i++) { for (let k = 0; k < 6; k += 3) { const h = horse(k + i % 3); s.bullet('halka', h.x, h.y, h.a - Math.PI / 2, 6.8, { turn: -.2 }); } if (i % 2) snd(s, b.x, b.y); yield .2; }
        b.openTo = 1; b.data.wTo = .5; for (let i = 0; i < 2 + ph; i++) { const h = horse(i * 2), x = inX(s, P(s).x); mark(s, x, 1, .75); yield .7; for (let k = 0; k < 6; k++) s.bullet('dikende', x + (k % 2 - .5), s.top + 1 + k * .8, D, 14); snd(s, x, s.top); fan(s, 'core', 'yildizcik', 7 + ph, 1.6, 6); yield .55; } if (ph) s.minions('turna', 4 + ph, 'arc', { both: true }); yield 1.3; b.openTo = .3; yield .2;
      } },
    ay: { name: 'Dolunay', sub: 'Denizi çeken yüz', hp: 2180, first: .88, slow: .78, phases: 3, w: 9, dist: 5.8, closed: .25,
      parts: [core(0, 0, 2.2), ...pair('uydu', 4.6, 0, 1.0, 160)], muzzles: { core: [0, 0] }, onPart: gift, onPhase: calm,
      tick(b, s, dt) { const d = b.data; d.a = (d.a || 0) + dt * .9; b.parts.forEach((q, i) => { if (!i) return; const a = d.a + (i - 1) * Math.PI; q.x = Math.cos(a) * 4.6; q.y = Math.sin(a) * 1.6 - .4; }); d.moon = lerp(d.moon ?? 0, b.openTo, 1 - Math.exp(-dt * 2)); },
      *script(b, s, ph) {
        const cres = (g, v) => { const p = s.from('core'), a0 = s.aim(p.x, p.y); for (let k = 0; k < 11 + ph * 2; k++) { const u = k / (10 + ph * 2) - .5; s.bullet('inci', p.x + g * Math.cos(u * 3) * 1.5, p.y - Math.sin(u * 3) * 3, a0 + u * .7, v + Math.cos(u * 3) * 1.6); } snd(s, p.x, p.y); }; // crescents
        b.openTo = .15; for (let i = 0; i < 4 + ph; i++) { cres(i % 2 ? 1 : -1, 6.6); b.openTo = Math.min(.9, .15 + i * .15); yield .74; } yield .3;
        const g = side(s); for (const k of [g, -g]) { yield* tell(b, .45); mag(s, k * (4 + ph * .6)); for (let i = 0; i < 6 + ph; i++) { const y = s.bot + 2 + s.rand() * 13; s.bullet(i % 2 ? 'halka' : 'kor', -k * (s.hw + 1), y, k > 0 ? 0 : Math.PI, 6.8, { turn: k * .06 }); snd(s, -k * s.hw, y); yield .3; } mag(s, 0); yield .45; } // the tide turns
        b.openTo = 1; for (let i = 0; i < 3 + ph * 2; i++) { const x = inX(s, P(s).x + (s.rand() - .5) * 8); s.after(i * .35, () => s.spawnRock({ min: 1, max: 1.9, spd: 7.5, x })); } for (let i = 0; i < 3 + ph; i++) { ring(s, 'core', i % 2 ? 'halka' : 'yildizcik', 16 + ph * 3, 5.6, i * .19); yield .72; }
        if (ph) { const x = inX(s, P(s).x, 4); mark(s, x, 2, .8); yield .8; yield* go(b, x, s.bot + 9, .7, 'in'); s.ev('shake', { p: .7 }); for (const k of [0, 1]) for (let j = 1; j < 8; j++) s.bullet('kor', x, s.bot + 1.5, k ? .1 + j * .06 : Math.PI - .1 - j * .06, 5 + j * .8); snd(s, x, s.bot); yield .7; yield* go(b, 0, b.anchor.y, 1.3); home(b); } yield 1; b.openTo = .15; yield .2;
      } },
    kurt: { name: 'Buz Kurdu', sub: 'Yalnızlığa uluyan', hp: 2020, first: .88, slow: .8, phases: 3, w: 10, dist: 5.8, closed: .4,
      parts: [core(0, 1.4, 1.8), ...pair('pence', 4, -1.6, 1.25, 180)].map(q => q.core ? q : { ...q, rx: q.x, ry: q.y, k: 0 }), muzzles: { core: [0, .8], mouth: [0, -2.6] }, onPart: gift, onPhase: calm, tick(b, s, dt) { for (const q of b.parts) if (!q.core) reach(b, s, q, dt, 5.4, 1.6); },
      *script(b, s, ph) {
        b.openTo = .2; b.data.howl = 1; yield* tell(b, .6); for (let i = 0; i < 3 + ph; i++) { ring(s, 'mouth', 'halka', 20 + ph * 3, 5.6 + i * .3, i * .16); s.ev('shake', { p: .2 }); if (i === 1) stopTime(s, 1); yield .7; } b.data.howl = 0; s.minions('golge', 2 + ph, 'arc', { both: true, spd: 10 }); yield .7;
        for (let i = 0; i < 2 + ph; i++) { const L = live(b), x = inX(s, P(s).x, 2); if (!L.length) { fan(s, 'mouth', 'dikende', 9, 1.4, 9); yield .7; continue; } const q = L[i % L.length]; for (const k of [-1, 0, 1]) s.beam({ x0: x + k * 1.7 - 2.4, y0: s.top, a: D + .16, len: 60, w: .35, warn: .8, life: .22, kind: 'laser' }); yield .72; q.tx = x; q.ty = s.bot + 4; q.down = 1; s.ev('sfx', { n: 'dive', x }); yield .3; s.ev('shake', { p: .45 }); s.ring(x, s.bot + 4, 'inci', 9 + ph, 5.8, s.rand()); yield .4; q.down = 0; yield .3; }
        b.openTo = 1; for (let i = 0; i < 1 + ph; i++) { const y = P(s).y, gy = clamp(y + (s.rand() - .5) * 7, s.bot + 3, s.top - 10); for (let k = 0; k < 13; k++) { const Y = s.bot + k * 1.7; if (Math.abs(Y - gy) < 2.4) continue; for (const g of [-1, 1]) s.bullet('dikende', g * (s.hw + 1), Y, g > 0 ? Math.PI : 0, .5, { acc: 6, max: 7 * s.diff.bspd }); } snd(s, 0, y); yield 1.5; } // jaws close from both sides, one gap
        if (ph > 1) { const d = side(s); yield* spiral(s, 'mouth', 'yildizcik', 3, .8, 24, 6, { turn: .2 * d }, d); } yield 1.1; b.openTo = .2; yield .2;
      } },
    anka: { name: 'Kül Anka', sub: 'Her yanışta yeniden', hp: 1850, first: .88, slow: .7, phases: 3, w: 13, dist: 6, closed: .45,
      parts: [core(0, 0, 1.8), ...pair('kanat', 4.8, .6, 1.6, 190)], muzzles: { core: [0, -.6], kanatL: [-4.8, 0], kanatR: [4.8, 0] }, onPart: gift, onPhase(b, s) { calm(b, s); b.data.ash = 1; s.ev('shake', { p: .6 }); ring(s, 'core', 'kor', 24, 6.4); s.after(1.2, () => { b.data.ash = 0; }); },
      *script(b, s, ph) {
        yield .6; b.openTo = .35; for (let i = 0; i < 5 + ph * 2; i++) { for (const m of ['kanatL', 'kanatR']) if (has(b, m)) { const q = s.from(m); for (let k = 0; k < 4 + ph; k++) s.bullet('kor', q.x, q.y, D + (m === 'kanatL' ? 1 : -1) * (k * .2 - .1), 6 + k * .7); snd(s, q.x, q.y); } yield .62; } yield .3;
        for (let i = 0; i < 2 + ph; i++) { const x = P(s).x, n = 4; for (let k = 0; k < n; k++) { const X = inX(s, x + (k - (n - 1) / 2) * 4.6 + (i % 2) * 2.3); s.beam({ x0: X, y0: s.visBot - 1, a: Math.PI / 2, len: 60, w: .8, warn: 1, life: .7, kind: 'lamp' }); } yield 1.75; } // columns of fire from below
        const g = b.x > 0 ? 1 : -1; yield* go(b, g * (s.hw - 4), b.anchor.y + 1, .8); mark(s, 0, .1, .1); s.ev('sfx', { n: 'dive', x: b.x }); b.data.dive = 1; b.hover = 0; const y0 = b.y, W = s.hw - 4; for (let i = 0; i <= 16; i++) { const u = i / 16; b.x = lerp(g * W, -g * W, u); b.y = y0 - Math.sin(u * Math.PI) * (y0 - s.bot - 8); b.vx = -g * 18; const p = s.from('core'); s.bullet('kor', p.x, p.y, D, .4, { life: 2.2 + ph * .3 }); if (i % 4 === 0) snd(s, p.x, p.y); yield .085; } b.data.dive = 0; yield* go(b, 0, b.anchor.y, .9); home(b);
        b.openTo = 1; for (let i = 0; i < 2 + ph; i++) { flower(s, 'core', i % 2 ? 'yildizcik' : 'kor', 6, 1, 6, b.t); yield .8; } if (ph) s.minions('pervane', 3 + ph, 'tide', { both: true, spd: 8, gap: .4 }); yield 1.1; b.openTo = .35; yield .2;
      } },
    balina: { name: 'Gece Balinası', sub: 'Eski bir şarkı taşıyan', hp: 3150, first: .88, slow: .7, phases: 3, w: 13, dist: 5.6, closed: .35,
      parts: [core(0, -.4, 2), ...pair('yuzgec', 5, -.4, 1.5, 200)], muzzles: { core: [0, -1.6], blow: [0, 1.6], yuzgecL: [-5, -1.2], yuzgecR: [5, -1.2] }, onPart: gift, onPhase: calm,
      *script(b, s, ph) {
        const g = side(s); b.openTo = .3; b.data.sing = 1; for (let i = 0; i < 34 + ph * 8; i++) { const p = s.from('core'); for (const k of [-1, 1]) s.bullet(k > 0 ? 'halka' : 'inci', p.x + k * 1.2, p.y, D + k * (.15 + .65 * Math.abs(Math.sin(i * .16))), 6.2); if (i % 4 === 0) snd(s, p.x, p.y); yield .11; } b.data.sing = 0; yield .6; // its song: two lines that part and meet
        b.openTo = 1; b.data.gulp = 1; yield* tell(b, .7); for (let i = 0; i < 22 + ph * 6; i++) { const a = s.rand() * Math.PI, R = s.hw + 8, x = b.x + Math.cos(a) * R * g, y = b.y - Math.sin(a) * R; if (y > s.visBot - 1) s.bullet(i % 4 ? 'inci' : 'yildizcik', clamp(x, -s.hw - 1, s.hw + 1), y, Math.atan2(b.y - y, b.x - x), 5.4, { life: 3.2 }); if (i % 3 === 0) snd(s, x, y); yield .14; } b.data.gulp = 0; yield .5; ring(s, 'core', 'kor', 22 + ph * 4, 7); s.ev('shake', { p: .5 }); yield .8;
        for (let i = 0; i < 2 + ph; i++) { const k = i % 2 ? 1 : -1, m = k < 0 ? 'yuzgecL' : 'yuzgecR'; b.data.slap = k; yield .45; const n = 7; for (let j = 0; j < n; j++) { const x = k * (s.hw - 1) - k * j * 2.1; if (j === 2 + (i % 3)) continue; s.bullet('buyuk', x, s.top + 1 + j * .5, D, 8.4); } if (has(b, m)) fan(s, m, 'dikende', 5, .8, 9); snd(s, k * 6, s.top); s.ev('shake', { p: .3 }); yield .55; b.data.slap = 0; yield .3; }
        if (ph) { for (let i = 0; i < 18 + ph * 6; i++) { const x = (s.rand() * 2 - 1) * s.hw; s.bullet(i % 3 ? 'halka' : 'inci', x, s.top + 1, D, 5.2 + s.rand() * 2.5); if (i % 4 === 0) snd(s, x, s.top); yield .11; } } yield 1.1; b.openTo = .3; yield .2;
      } },
    // The Night itself. Never angry, only frightened; in the last phase the sun in its chest shows.
    gece: { name: 'Gece', sub: 'Işıktan korkan ilk karanlık', hp: 3300, phases: 5, w: 13, dist: 5.6, closed: .35, calm: true,
      parts: [core(0, 0, 2.1), limb('elL', -5.4, -1.4, 1.5, 230), limb('elR', 5.4, -1.4, 1.5, 230)], muzzles: { core: [0, 0], low: [0, -2.4], gozL: [-1.1, 2.6], gozR: [1.1, 2.6] }, onPart: gift,
      onPhase(b, s, n) { calm(b, s); set(s, { shadow: 0, dark: 0 }); s.shade = null; s.drop(n === 2 || n === 4 ? 'can' : 'kalkan', b.x, b.y - 4); s.drop('nova', b.x + 2, b.y - 4); }, tick(b, s, dt) { for (const q of b.parts) if (!q.core) reach(b, s, q, dt, 5, 1.5); },
      *script(b, s, ph) {
        const palm = function* () { const L = live(b), x = inX(s, P(s).x, 1.8); if (!L.length) { fan(s, 'low', 'kor', 7, 1.2, 8); yield .6; return; } const q = L[s.rand() * L.length | 0]; lane(s, x, 1.3, .85, .06); yield .75; q.tx = x; q.ty = s.bot + 2.4; q.down = 1; s.ev('sfx', { n: 'dive', x }); yield .22; s.ev('shake', { p: .5 }); for (let k = 0; k < 9; k++) s.bullet('yildizcik', x, s.bot + 2.6, .2 + k / 8 * (Math.PI - .4), 6.2); snd(s, x, s.bot); yield .5; q.down = 0; yield .35; };
        b.openTo = .3;
        if (ph === 0) { for (let i = 0; i < 4; i++) { ring(s, i % 2 ? 'gozL' : 'gozR', 'halka', 18, 5.6, i * .2); yield .75; } yield* palm(); yield* palm(); b.openTo = 1; s.minions('yarasa', 8, 'arc', { both: true, spd: 11 }); yield* spiral(s, 'core', 'inci', 3, .8, 28, 6, { turn: .2 }, 1); yield 1.2; }
        else if (ph === 1) { set(s, { shadow: { delay: 2.2 } }); for (let r = 0; r < 3; r++) { const T = []; for (let i = 0; i < 8; i++) { const p = P(s); T.push([p.x, p.y]); yield .13; } T.forEach((q, i) => shell(s, q[0], q[1], .6 + i * .1, i % 3 ? 3 : 7, 'inci', 5)); yield 1; } set(s, { shadow: 0 }); s.shade = null; b.openTo = 1; let x = P(s).x; for (let i = 0; i < 3; i++) { x = gapAt(s, x + side(s) * 5); s.spawnGate({ style: ['gap', 'door', 'slide'][i], spd: 7 }, x, i); yield 1.6; } yield* palm(); yield .4; }
        else if (ph === 2) { set(s, { search: { n: 2, w: .11 } }); for (let i = 0; i < 22; i++) { const x = (s.rand() * 2 - 1) * s.hw; s.bullet(i % 2 ? 'halka' : 'yildizcik', x, s.top + 1, D, 5.6 + s.rand() * 2); if (i % 3 === 0) snd(s, x, s.top); yield .16; } set(s, { search: 0 }); yield .5; b.openTo = 1; const g = side(s); for (const k of [g, -g]) { mag(s, k * 4.4); for (let i = 0; i < 6; i++) { fan(s, 'core', 'inci', 6, 1.5, 6.6); yield .45; } mag(s, 0); yield .4; } yield* palm(); }
        else if (ph === 3) { stopTime(s, 1); for (let i = 0; i < 30; i++) { const p = s.from('core'), a = i * 2.39996; s.bullet('inci', p.x, p.y, a, 5.8); s.bullet('halka', p.x, p.y, -a, 5.4); if (i % 3 === 0) snd(s, p.x, p.y); if (i === 20) stopTime(s, 1.1); yield .1; } yield .6; b.openTo = 1; for (const k of [-1, 1]) s.beam({ x0: b.x, y0: b.y, a: D + k * 1.2, spin: -k * .3, w: .6, warn: 1.1, life: 2.8, kind: 'laser', follow: () => b.dying ? null : { x: b.x, y: b.y } }); yield 1.4; for (let i = 0; i < 4; i++) { flower(s, 'core', 'yildizcik', 5, 1, 5.8, b.t); yield .7; } yield* palm(); yield* palm(); }
        else { b.data.dawn = 1; b.openTo = 1; for (let i = 0; i < 5; i++) { ring(s, 'core', i % 2 ? 'halka' : 'yildizcik', 20, 5.2 + i * .15, i * .16); yield .8; } for (const k of [0, 1, 2]) { const n = 5; for (let j = 0; j < n; j++) s.beam({ x0: b.x, y0: b.y, a: D + (j - 2) * .5 + (k % 2) * .25, w: .5, warn: 1, life: .5, kind: 'lamp', follow: () => b.dying ? null : { x: b.x, y: b.y } }); yield 1.5; } const g = side(s); yield* spiral(s, 'core', 'yildizcik', 5, .6, 26, 5.4, { turn: .16 * g }, g); yield 1.3; }
        yield .3;
      } },
  };
};
