// Third voyage: the eight guardians of Pusula's sea. Same definition shape as bosslogic.js; the shared helpers come in as arguments.
export default ({ TAU, D, lerp, clamp, go, home, tell, P, snd, fan, ring, spiral, wall, flower, pull, A }) => {
  const mag = (s, k) => { s.mods = { ...s.mods, mag: k }; }; // a steady pull to one side
  const stopTime = (s, len) => { s.mods = { ...s.mods, halt: { every: 99, len } }; s.haltT = 0; };
  const gapAt = (s, x, w = 3.4) => clamp(x, -s.hw + w + .6, s.hw - w - .6);
  /** draws a line: a thin preview, then dots that hang for a moment and slide away. gap = [x, half width] left free */
  const stroke = function* (s, b, p, q, o = {}) {
    const n = Math.max(3, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / (o.step || 1.15))), a = Math.atan2(q[1] - p[1], q[0] - p[0]); s.beam({ x0: p[0], y0: p[1], a, len: Math.hypot(q[0] - p[0], q[1] - p[1]), w: .4, warn: .7, life: .001, kind: 'lamp', quiet: true }); yield .5; b.data.tx = q[0]; b.data.ty = q[1];
    for (let i = 0; i <= n; i++) { const x = lerp(p[0], q[0], i / n), y = lerp(p[1], q[1], i / n); if (o.gap && Math.abs(x - o.gap[0]) < o.gap[1]) continue; s.bullet(o.kind || 'inci', x, y, o.dir ?? D, .5, { acc: o.acc || 5.5, max: (o.max || 7) * s.diff.bspd }); if (i % 4 === 0) { snd(s, x, y); yield .03; } }
  };
  /** a star sign: stars appear, light runs between them, then every star bursts */
  const sign = function* (b, s, pts, burst = 7) {
    const X = pts.map(q => [q[0] * (s.hw - 2), lerp(s.bot + 6, s.top - 2, q[1])]); for (const q of X) { s.bullet('buyuk', q[0], q[1], D, .01, { life: 2.3 }); snd(s, q[0], q[1]); yield .1; }
    for (let i = 0; i < X.length - 1; i++) { const p = X[i], q = X[i + 1]; s.beam({ x0: p[0], y0: p[1], a: Math.atan2(q[1] - p[1], q[0] - p[0]), len: Math.hypot(q[0] - p[0], q[1] - p[1]), w: .32, warn: .9, life: .7, kind: 'link' }); } yield 1.7;
    for (const q of X) { s.ring(q[0], q[1], 'yildizcik', burst, 5.2, s.rand() * TAU); snd(s, q[0], q[1]); yield .12; }
  };
  const SIGNS = [[[-.8, .8], [-.35, .55], [.05, .75], [.4, .5], [.85, .7]], [[-.7, .45], [-.45, .85], [0, .6], [.45, .85], [.7, .45]], [[-.85, .6], [-.4, .8], [-.3, .45], [.3, .45], [.4, .8], [.85, .6]]];
  const reach = (b, s, q, dt, up = 5, down = 1.5) => { q.k = clamp((q.k || 0) + (q.down ? up : -down) * dt, 0, 1); const e = q.k * q.k * (3 - 2 * q.k); q.x = lerp(q.rx, (q.tx ?? b.x) - b.x, Math.min(1, e * 1.25)); q.y = lerp(q.ry + Math.sin(b.t * 1.3 + q.rx) * .3, (q.ty ?? b.y) - b.y, e); };
  const limb = (name, x, y, r, hp) => ({ name, x, y, rx: x, ry: y, k: 0, r, hp, share: .5 });
  const gift = (b, s, q) => { const p = s.partPos(q); s.drop(q.x < 0 ? 'kalkan' : 'isik', p.x, p.y); };

  return {
    // Folded it is a blade that crosses the sky; unfolded, all of its paper is bare.
    kagitejder: { name: 'Kâğıt Ejder', sub: 'Katlanıp açılan', hp: 1080, phases: 3, w: 11, dist: 6, closed: .45,
      parts: [{ name: 'core', core: true, x: 0, y: -.3, r: 1.8 }, { name: 'wingL', x: -4.3, y: .5, r: 1.6, hp: 150, share: .5 }, { name: 'wingR', x: 4.3, y: .5, r: 1.6, hp: 150, share: .5 }],
      muzzles: { core: [0, -1], mouth: [0, -4.2], wL: [-4.4, -.6], wR: [4.4, -.6] }, onPart: gift, onPhase(b) { b.data.foldTo = 0; },
      tick(b, s, dt) { b.data.fold = lerp(b.data.fold || 0, b.data.foldTo || 0, 1 - Math.exp(-dt * 6)); for (const q of b.parts) if (!q.core) q.off = b.data.fold > .5; },
      *script(b, s, ph) {
        b.openTo = .3; for (let i = 0; i < 5 + ph * 2; i++) { const g = i % 2 ? 'wL' : 'wR'; fan(s, g, 'dikende', 4 + ph, .75, 9.5); if (i % 3 === 2) fan(s, 'mouth', 'inci', 5, 1.3, 7); yield .42; } yield .5;
        let x = P(s).x; for (let i = 0; i < 2 + ph; i++) { x = gapAt(s, x + (s.rand() < .5 ? -1 : 1) * (3 + s.rand() * 2.5)); s.spawnGate({ style: 'gap', spd: 6.6 }, x, i); yield 1.55; } yield .9;
        b.data.foldTo = 1; b.openTo = 0; yield* tell(b, .7); const W = s.hw - 3, dir = P(s).x > 0 ? 1 : -1;
        for (let i = 0; i < 3 + ph; i++) { const tx = dir * (i % 2 ? -W : W), ty = lerp(b.anchor.y - 1, s.bot + 7, Math.min(1, (i + 1) / 3)); s.beam({ x0: b.x, y0: b.y, a: Math.atan2(ty - b.y, tx - b.x), len: Math.hypot(tx - b.x, ty - b.y), w: 1, warn: .5, life: .001, kind: 'lamp', quiet: true }); yield .42; s.ev('sfx', { n: 'dive', x: b.x }); yield* go(b, tx, ty, .55); fan(s, 'core', 'dikende', 5, .8, 8); yield .1; }
        yield* go(b, 0, b.anchor.y, .9); b.data.foldTo = 0; b.openTo = 1; home(b); s.ev('shake', { p: .3 }); if (ph) s.minions('turna', 3 + ph, 'arc', { both: true }); yield .5; flower(s, 'core', 'yildizcik', 5, 1 + (ph > 1), 5.6, b.t); yield 2.4; b.openTo = .3; yield .2;
      } },
    // Whatever it draws becomes real a moment later.
    karakalem: { name: 'Kara Kalem', sub: 'Çizdiği gerçek olan', hp: 1230, first: .88, slow: .78, phases: 3, w: 7, dist: 6.4, closed: .4,
      parts: [{ name: 'core', core: true, x: 0, y: 1.3, r: 1.8 }, { name: 'tip', x: 0, y: -3.4, r: 1.15, hp: 210, share: .5 }],
      muzzles: { core: [0, 1.2], tip: [0, -4.4] }, onPart(b, s, q) { const p = s.partPos(q); s.drop('kalkan', p.x, p.y); s.drop('nova', p.x, p.y); }, onPhase(b, s) { s.mods = { ...s.mods, dark: 0 }; },
      *script(b, s, ph) {
        const W = s.hw, T = s.top; b.openTo = .2; const slow = b.parts[1].destroyed ? 1.25 : 1;
        for (let i = 0; i < 3 + ph; i++) { const g = [gapAt(s, P(s).x + (s.rand() - .5) * 9), 3], y = T - 1 - s.rand() * 3, k = (s.rand() - .5) * 4; b.rotTo = (i % 2 ? 1 : -1) * .3; yield* stroke(s, b, [i % 2 ? W : -W, y - k], [i % 2 ? -W : W, y + k], { gap: g }); fan(s, 'tip', 'dikende', 3, .3, 10); yield (.75 - ph * .06) * slow; }
        b.rotTo = 0; yield* tell(b, .5); // scribble: a spring of ink that uncurls
        for (let i = 0; i < 30 + ph * 8; i++) { const p = s.from('tip'); s.bullet('halka', p.x, p.y, D + Math.sin(i * .42) * 1.15, 6.4); if (ph && i % 5 === 0) s.bullet('inci', p.x, p.y, s.aim(p.x, p.y), 9); if (i % 3 === 0) snd(s, p.x, p.y); yield .075; } yield .5;
        if (ph) { const p = P(s), r = 8.5, g = s.rand() * TAU; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; if (Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < .55) continue; s.bullet('inci', p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, a + Math.PI, .3, { acc: 2.6, max: 5 * s.diff.bspd, life: 3.4 }); } yield 1.7; }
        b.openTo = 1; if (ph > 1) s.mods = { ...s.mods, dark: .45 }; for (const g of [-1, 1]) { yield* stroke(s, b, [-g * W, T], [g * W, s.bot + 9], { dir: D, gap: [gapAt(s, P(s).x), 2.8], max: 6 }); yield .8; } if (ph) s.minions('murekkep', 1 + ph, 'arc', { both: true }); yield 1.6; s.mods = { ...s.mods, dark: 0 }; b.openTo = 0; yield .3;
      } },
    // Two stone hands and a stone stare.
    heykel: { name: 'Taş Bekçi', sub: 'Nöbeti bırakmayan heykel', hp: 2020, phases: 3, w: 12, dist: 5.6, closed: .4,
      parts: [{ name: 'core', core: true, x: 0, y: -1.6, r: 1.9 }, limb('handL', -5.2, -1.4, 1.5, 180), limb('handR', 5.2, -1.4, 1.5, 180)],
      muzzles: { core: [0, -1.6], eyeL: [-.75, 1.3], eyeR: [.75, 1.3], mouth: [0, .2] }, onPart: gift, onPhase(b) { for (const q of b.parts) q.down = 0; },
      tick(b, s, dt) { for (const q of b.parts) if (!q.core) reach(b, s, q, dt, 5.2, 1.4); },
      *script(b, s, ph) {
        const live = () => b.parts.filter(q => !q.core && !q.destroyed); b.openTo = live().length ? .15 : .7;
        for (let i = 0; i < 2 + ph; i++) { const L = live(); if (!L.length) { fan(s, 'mouth', 'buyuk', 3, .7, 7); yield .7; fan(s, 'mouth', 'kor', 6, 1.2, 8); yield .6; continue; }
          const both = ph > 0 && L.length > 1, x = P(s).x, hit = both ? [[L[0], Math.min(x, s.hw - 9)], [L[1], Math.min(x, s.hw - 9) + 7.5]] : [[x < b.x && L.length > 1 ? L[0] : L[L.length - 1], x]]; b.hover = 0;
          for (const [, X] of hit) s.beam({ x0: clamp(X, -s.hw + 1.6, s.hw - 1.6), y0: b.y - 2, len: 60, w: 1.35, warn: .95, life: .08, kind: 'lamp' }); yield .8; for (const [q, X] of hit) { q.tx = clamp(X, -s.hw + 1.6, s.hw - 1.6); q.ty = s.bot + 2.2; q.down = 1; } s.ev('sfx', { n: 'dive', x }); yield .22; s.ev('shake', { p: .6 });
          for (const [q] of hit) { for (let k = 0; k < 8; k++) s.bullet('kor', q.tx, s.bot + 2.6, .3 + k / 7 * (Math.PI - .6), 6.2 + (k % 2) * 1.2); snd(s, q.tx, s.bot); s.ev('dust', { x: q.tx, y: s.bot + 1.4, s: .9, c: 0x7a8a80 }); } yield .55; for (const [q] of hit) q.down = 0; yield .55; }
        home(b); yield* tell(b, .6); b.openTo = 1; for (const g of [-1, 1]) s.beam({ x0: b.x, y0: b.y, a: D + g * 1.15, spin: -g * .30, w: .65, warn: 1.1, life: 3.1, kind: 'lamp', follow: () => b.dying ? null : s.from(g < 0 ? 'eyeL' : 'eyeR') }); yield 1.4; for (let i = 0; i < 4 + ph; i++) { fan(s, 'core', 'inci', 5 + ph, .7, 6.4, null, D + Math.sin(i * 1.7) * .25); yield .62; } yield .7;
        if (ph) { let x = P(s).x; for (let i = 0; i < 1 + ph; i++) { x = gapAt(s, -Math.sign(x || 1) * (2 + s.rand() * 5), 5); s.spawnGate({ style: 'brick', spd: 6 }, x, i); yield 2; } yield .8; } yield* A.meteors(b, s, ph - 1); b.openTo = 0; yield .2;
      } },
    // Strikes twelve, swings both hands, and stops time in between.
    geceyarisi: { name: 'Gece Yarısı', sub: 'On ikide takılı kalan', hp: 2100, first: .88, slow: .8, phases: 3, w: 9, dist: 5.8, closed: .4,
      parts: [{ name: 'core', core: true, x: 0, y: 0, r: 1.9 }, { name: 'bellL', x: -2.7, y: 3.5, r: 1.25, hp: 150, share: .5 }, { name: 'bellR', x: 2.7, y: 3.5, r: 1.25, hp: 150, share: .5 }],
      muzzles: { core: [0, 0], low: [0, -3.4] }, onPart: gift, onPhase(b, s) { b.data.swing = 0; s.halt = 0; s.haltT = 99; },
      tick(b, s, dt) { const d = b.data; if (d.swing) { d.sw += dt; const a = Math.sin(d.sw * .62) * .62 * d.dir; d.h0 = D + a - .36; d.h1 = D + a + .36; } else { const T = b.t; d.h0 = lerp(d.h0 ?? D, D - Math.floor(T) * TAU / 12, .15); d.h1 = lerp(d.h1 ?? D, D - Math.floor(T) * TAU / 60, .15); if (d.h0 < -20) { d.h0 += TAU * 3; b.t = 0; } } },
      *script(b, s, ph) {
        s.haltT = 99; const n = ph > 1 ? 12 : 8 + ph; b.openTo = .3; let g = D; for (let i = 0; i < n; i++) { const p = s.from('core'); g = D + Math.sin(i * 1.1) * .6; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; if (Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < .34) continue; s.bullet(k % 2 ? 'inci' : 'yildizcik', p.x + Math.cos(a) * 3, p.y + Math.sin(a) * 3, a, 5.8); } snd(s, p.x, p.y); s.ev('shake', { p: .12 }); if (i === (n >> 1)) stopTime(s, 1.2); yield .72; } s.haltT = Math.min(s.haltT, 99); yield .8;
        b.hover = 0; yield* go(b, 0, b.anchor.y, .6); b.data.swing = 1; b.data.sw = 0; b.data.dir = s.rand() < .5 ? -1 : 1; b.chargeTo = 1; for (const k of ['h0', 'h1']) s.beam({ x0: b.x, y0: b.y, a: b.data[k], w: .7, warn: 1.4, life: 5 + ph, kind: 'lamp', follow: () => b.dying || !b.data.swing ? null : { x: b.x, y: b.y, a: b.data[k] } }); yield 1.8; b.openTo = 1;
        for (let i = 0; i < 5 + ph; i++) { const m = (b.data.h0 + b.data.h1) / 2; fan(s, 'core', 'halka', 2 + (i % 2) + (ph > 1 ? 1 : 0), .5, 6, null, m); for (const q of b.parts) if (!q.core && !q.destroyed) { const p = s.partPos(q); s.ring(p.x, p.y, 'dikende', 6, 6, i * .3); } yield .85; } b.data.swing = 0; b.chargeTo = 0; home(b); yield 1;
        if (ph) { for (let i = 0; i < 26 + ph * 6; i++) { const p = s.from('core'), a = i * 2.39996; s.bullet('inci', p.x, p.y, a, 5.6); s.bullet('kor', p.x, p.y, -a, 6.6); if (i % 3 === 0) snd(s, p.x, p.y); if (i === 18) stopTime(s, 1); yield .08; } } s.minions('turna', 3 + ph, 'arc', { both: true }); yield 1.4; b.openTo = .3; yield .2;
      } },
    // The glowing pole pulls ships and bends shots.
    ikizkutup: { name: 'İkiz Kutup', sub: 'Birbirini çekip iten iki yarım', hp: 2100, first: .88, slow: .88, phases: 3, w: 11, dist: 5.6, closed: .35,
      parts: [{ name: 'core', core: true, x: 0, y: 0, r: 1.6 }, { name: 'poleN', x: -4, y: 0, r: 1.7, hp: 210, share: .5 }, { name: 'poleS', x: 4, y: 0, r: 1.7, hp: 210, share: .5 }],
      muzzles: { core: [0, 0], poleN: [-4, -1.6], poleS: [4, -1.6] }, onPart: gift, onPhase(b, s) { mag(s, 0); b.data.pole = 0; b.data.apTo = 0; },
      tick(b, s, dt) { const d = b.data; d.ap = lerp(d.ap || 0, d.apTo || 0, 1 - Math.exp(-dt * 5)); b.parts[1].x = -4 - d.ap * 2.4; b.parts[2].x = 4 + d.ap * 2.4; },
      *script(b, s, ph) {
        const alive = g => !b.parts[g < 0 ? 1 : 2].destroyed; b.openTo = .3;
        for (let r = 0; r < 2 + (ph > 0 ? 1 : 0); r++) { const g = (r % 2 ? 1 : -1), m = g < 0 ? 'poleN' : 'poleS', o = g < 0 ? 'poleS' : 'poleN'; b.data.pole = g; yield* tell(b, .55); mag(s, g * (alive(g) ? 4.2 + ph * .7 : 2.4));
          for (let i = 0; i < 12 + ph * 3; i++) { const p = s.from(o), k = i % 4; s.bullet('halka', p.x, p.y, D - g * (.9 - k * .5), 7.5, { turn: g * (.55 + k * .12), turnFade: .6 }); if (alive(g) && i % 4 === 0) fan(s, m, 'kor', 3 + ph, .55, 7.8); if (i % 2) snd(s, p.x, p.y); yield .2; } yield .4; mag(s, 0); b.data.pole = 0; yield .5; }
        b.data.apTo = 1; yield .7; b.openTo = 1; b.data.pole = 2; const dir = s.rand() < .5 ? -1 : 1; for (let i = 0; i < 18 + ph * 6; i++) { const p = s.from('core'); for (const g of [-1, 1]) s.bullet(g < 0 ? 'inci' : 'yildizcik', p.x, p.y, D + g * (.25 + (i * .19) % 1.3) + dir * .1, 7, { turn: -g * .22, turnFade: .4 }); if (i % 2) snd(s, p.x, p.y); yield .15; } yield .5; if (ph) yield* A.gears(b, s, ph - 1);
        b.data.apTo = -.55; s.ev('sfx', { n: 'dive', x: b.x }); yield .35; s.ev('shake', { p: .6 }); ring(s, 'core', 'kor', 20 + ph * 4, 6.4); yield .5; ring(s, 'core', 'halka', 16 + ph * 4, 5.2, .1); b.data.apTo = 0; b.data.pole = 0; yield 1.5; b.openTo = .3; yield .2;
      } },
    // Weaves threads across the sky, then drops down on one.
    dokumaci: { name: 'Dokumacı', sub: 'Yıldızların yerini ören', hp: 2180, first: .88, slow: .9, phases: 3, w: 11, dist: 5.6, closed: .4,
      parts: [{ name: 'core', core: true, x: 0, y: 1.1, r: 2 }, { name: 'legL', x: -4.4, y: -2.2, r: 1.15, hp: 170, share: .5 }, { name: 'legR', x: 4.4, y: -2.2, r: 1.15, hp: 170, share: .5 }],
      muzzles: { core: [0, .8], mouth: [0, -2.4], legL: [-4.6, -3.2], legR: [4.6, -3.2] }, onPart: gift,
      *script(b, s, ph) {
        const web = (n, v, gap) => { const p = s.from('core'), S = 8; for (let k = 0; k < n; k++) { const a = k / n * TAU, m = ((a % (TAU / S)) + TAU / S) % (TAU / S) - TAU / S / 2; if (Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < .32) continue; s.bullet('inci', p.x, p.y, a, v * Math.cos(Math.PI / S) / Math.cos(m)); } snd(s, p.x, p.y); };
        b.openTo = .25; for (let i = 0; i < 3 + ph; i++) { web(40, 5.6, s.aim(b.x, b.y) + (s.rand() - .5) * .7); for (const g of ['legL', 'legR']) if (!b.parts.find(q => q.name === g).destroyed) fan(s, g, 'dikende', 2 + ph, .3, 9); yield .95; } yield .4;
        b.chargeTo = 1; for (let r = 0; r < 2 + ph; r++) { const n = 5 + (ph > 1 ? 1 : 0), off = s.rand(), tilt = (r % 2 ? 1 : -1) * .32; for (let i = 0; i < n; i++) { const x = -s.hw + (i + off) / n * s.hw * 2; s.beam({ x0: x - Math.tan(tilt) * 12, y0: s.top + 3, a: D + tilt, len: 60, w: .3, warn: 1.05, life: .55, kind: 'link' }); } yield 1.75; } b.chargeTo = 0;
        s.minions('zerre', 5 + ph * 2, 'arc', { both: true }); b.openTo = 1; const t = clamp(P(s).x, -s.hw + 5, s.hw - 5); b.hover = 0; yield* go(b, t, b.anchor.y, .7); s.beam({ x0: t, y0: b.y, len: 60, w: 1.6, warn: .7, life: .001, kind: 'lamp', quiet: true }); yield .65; s.ev('sfx', { n: 'dive', x: t }); yield* go(b, t, s.bot + 9.5, .6, 'in'); s.ev('shake', { p: .45 }); ring(s, 'core', 'halka', 14 + ph * 4, 5.6); yield .8; yield* go(b, t * .5, b.anchor.y, 1.5); home(b);
        if (ph) { const dir = s.rand() < .5 ? -1 : 1; yield* spiral(s, 'mouth', 'yildizcik', 3, .8, 24 + ph * 4, 6, { turn: .18 * dir }, dir); } yield 1.1; b.openTo = .25; yield .2;
      } },
    // Shut, it bounces around. Sprung, the jester hangs out over you.
    kutucu: { name: 'Kutudan Çıkan', sub: 'Kolunu kim çevirdi?', hp: 1650, first: .88, slow: .9, phases: 3, w: 9, dist: 5.4, closed: .3,
      parts: [{ name: 'core', core: true, x: 0, y: -.4, r: 1.8 }, limb('gloveL', -3.4, -1.6, 1.2, 170), limb('gloveR', 3.4, -1.6, 1.2, 170)],
      muzzles: { core: [0, -1.4], low: [0, -2.6] }, onPart: gift, onPhase(b, s) { b.data.popTo = 0; for (const q of b.parts) q.down = 0; s.mods = { ...s.mods, mirror: 1 }; },
      tick(b, s, dt) { const d = b.data; d.v = ((d.v || 0) + ((d.popTo || 0) - (d.pop || 0)) * 160 * dt) * Math.exp(-dt * 7); d.pop = clamp((d.pop || 0) + d.v * dt, -.1, 1.25); b.parts[0].y = -.4 - 3.4 * d.pop; for (const q of b.parts) if (!q.core) { q.off = d.pop < .5; reach(b, s, q, dt, 5.6, 2); if (d.pop < .5) { q.x *= .3; q.y *= .3; } } },
      *script(b, s, ph) {
        s.mods = { ...s.mods, mirror: 1 }; b.openTo = 0; b.data.popTo = 0; b.hover = 0; const W = s.hw - 5; let g = s.rand() < .5 ? -1 : 1;
        for (let i = 0; i < 3 + ph; i++) { const x = i % 3 === 2 ? clamp(P(s).x, -W, W) : g * W * (.5 + s.rand() * .5); g = -g; yield* go(b, x, b.anchor.y + 2.5, .34); yield* go(b, x, b.anchor.y - 2, .24, 'in'); s.ev('shake', { p: .35 }); s.ev('dust', { x, y: b.y - 2.6, s: .7, c: 0xc89a50 }); ring(s, 'low', i % 2 ? 'yildizcik' : 'kor', 10 + ph * 2, 6, i * .25); for (const q of [-1, 1]) s.bullet('buyuk', b.x, b.y, D + q * .85, 7.5); yield .4; }
        yield* go(b, clamp(P(s).x * .5, -W, W), b.anchor.y, .6); b.chargeTo = 1; for (let i = 0; i < 5; i++) { s.ev('sfx', { n: 'ui_move', x: b.x }); yield .2; } b.chargeTo = 0; if (ph > 1 && s.rand() < .5) { yield .7; } b.data.popTo = 1; b.openTo = 1; s.ev('shake', { p: .4 }); s.ev('sfx', { n: 'dive', x: b.x });
        for (let i = 0; i < 26; i++) { const p = s.from('core'); s.bullet(['inci', 'yildizcik', 'halka'][i % 3], p.x, p.y - 3, D + (s.rand() - .5) * 2.6, 4.5 + s.rand() * 4.5, { turn: (s.rand() - .5) * .7, turnFade: 1 }); if (i % 6 === 0) snd(s, p.x, p.y); } yield 1;
        for (let i = 0; i < 2 + ph; i++) { const L = b.parts.filter(q => !q.core && !q.destroyed), q = L[i % (L.length || 1)], x = clamp(P(s).x, -s.hw + 1.4, s.hw - 1.4); if (q) { s.beam({ x0: x, y0: b.y - 2, len: 60, w: 1.05, warn: .75, life: .06, kind: 'lamp' }); yield .66; q.tx = x; q.ty = s.bot + 2.2; q.down = 1; s.ev('sfx', { n: 'dive', x }); yield .2; s.ev('shake', { p: .4 }); for (let k = 0; k < 6; k++) s.bullet('kor', x, s.bot + 2.6, .5 + k / 5 * (Math.PI - 1), 6.6); yield .4; q.down = 0; } else { fan(s, 'low', 'buyuk', 2, .7, 7.6); yield .6; } fan(s, 'low', 'inci', 4 + ph, .9, 7); yield .3; }
        home(b); if (ph) yield* spiral(s, 'low', 'halka', 3, .8, 22 + ph * 4, 6, null, g); yield 1.1; b.data.popTo = 0; b.openTo = 0; yield .5;
      } },
    // The maker of maps. His rings shut out everything except through one gap; each phase takes a trick from this voyage.
    haritaci: { name: 'Haritacı', sub: 'Pusula\'yı yapan usta', hp: 2020, phases: 4, w: 12, dist: 5.8, closed: .35,
      parts: [{ name: 'core', core: true, x: 0, y: 0, r: 2 }, limb('armL', -5.2, -1.2, 1.3, 200), limb('armR', 5.2, -1.2, 1.3, 200)],
      muzzles: { core: [0, 0], low: [0, -3.6] }, onPart: gift,
      onPhase(b, s, n) { mag(s, 0); s.halt = 0; s.haltT = 99; for (const q of b.parts) q.down = 0; s.drop(n > 2 ? 'can' : 'kalkan', b.x, b.y - 4); },
      tick(b, s, dt) { const d = b.data; d.r = (d.r ?? 0) + dt * (.75 + b.phase * .1); const p = P(s), a = Math.atan2(p.y - b.y, p.x - b.x), g = D + Math.sin(d.r) * 1.5; d.gap = g; if (!d.force) b.openTo = Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < .55 ? 1 : 0; else b.openTo = 1; for (const q of b.parts) if (!q.core) reach(b, s, q, dt, 5, 1.6); },
      *script(b, s, ph) {
        const W = s.hw, T = s.top, arms = () => b.parts.filter(q => !q.core && !q.destroyed); b.data.force = 0; s.haltT = 99;
        const stab = function* () { const q = arms()[s.rand() * arms().length | 0]; if (!q) { fan(s, 'low', 'kor', 6, 1, 8); yield .5; return; } const x = clamp(P(s).x, -W + 1.4, W - 1.4); s.beam({ x0: x, y0: b.y - 2, len: 60, w: .8, warn: .8, life: .06, kind: 'lamp' }); yield .7; q.tx = x; q.ty = s.bot + 2.2; q.down = 1; s.ev('sfx', { n: 'dive', x }); yield .2; s.ev('shake', { p: .45 }); const n = 14, g = s.rand() * n | 0; for (let k = 0; k < n; k++) { const a = k / n * Math.PI; if (Math.abs(k - g) < 2) continue; s.bullet('yildizcik', x + Math.cos(a) * 1.6, s.bot + 2.4 + Math.sin(a) * 1.6, a, 5.8); } snd(s, x, s.bot + 3); yield .45; q.down = 0; yield .3; };
        if (ph === 0) {
          for (let i = 0; i < 3; i++) { const y = T - 1 - s.rand() * 2; yield* stroke(s, b, [i % 2 ? W : -W, y], [i % 2 ? -W : W, y - 2], { gap: [gapAt(s, P(s).x + (s.rand() - .5) * 10), 3] }); yield .85; } yield* stab(); yield* sign(b, s, SIGNS[s.rand() * 3 | 0]); yield .6; yield* stab(); yield .6;
        } else if (ph === 1) {
          yield* sign(b, s, SIGNS[s.rand() * 3 | 0], 9); for (let i = 0; i < 28; i++) { const p = s.from('core'), a = i * 2.39996; s.bullet('inci', p.x, p.y, a, 5.8); s.bullet('halka', p.x, p.y, a + Math.PI, 5.8); if (i % 3 === 0) snd(s, p.x, p.y); if (i === 17) stopTime(s, 1.2); yield .085; } yield .8;
          let x = P(s).x; for (let i = 0; i < 3; i++) { x = gapAt(s, x + (s.rand() < .5 ? -1 : 1) * 4.5); s.spawnGate({ style: i % 2 ? 'gap' : 'door', spd: 6.4 }, x, i); yield 1.8; } yield .6; yield* stab();
        } else if (ph === 2) { // he pulls at Pusula: the whole sky leans
          const g = s.rand() < .5 ? -1 : 1; for (const k of [g, -g]) { yield* tell(b, .5); mag(s, k * 4.6); for (let i = 0; i < 7; i++) { fan(s, 'core', i % 2 ? 'kor' : 'inci', 6, 1.5, 6.8); yield .42; } mag(s, 0); yield .5; } yield* stab(); b.data.force = 1; s.minions('turna', 4, 'arc', { both: true }); yield* spiral(s, 'core', 'yildizcik', 4, .7, 26, 5.8, { turn: .2 * g }, g); yield 1.6; b.data.force = 0;
        } else {
          b.data.force = 1; for (let i = 0; i < 3; i++) { flower(s, 'core', 'yildizcik', 5, 1, 6, b.t + i * .4); yield .7; } yield .4; b.data.force = 0; yield* sign(b, s, SIGNS[2], 8); yield* A.eclipse(b, s, 0); stopTime(s, .9); yield* stab(); yield* stab(); const y = T - 1; yield* stroke(s, b, [-W, y], [W, y], { gap: [gapAt(s, P(s).x), 2.9], kind: 'kor', max: 8 }); yield 1.1;
        }
      } },
  };
};
