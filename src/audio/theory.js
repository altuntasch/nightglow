// Modes, a small melody/chord notation and the song compiler. No WebAudio in here.
// Melody:  "1:4 5:8 6:2 5 | ..."  = scale degree : length in 16ths (length sticks until changed). 8 = octave, "5," down, "5'" up,
//          "." rest, "#7"/"b2" inflection, "~" mordent, "/" slide from the previous note, "*" tremolo, "!" accent, "?" soft.
//          A leading "@" makes the phrase relative to the root of the current chord (diatonic transposition).
// Chords:  "1 | 6 | 7 | 5M"       = diatonic triads by degree; M/m/p(ower)/s(us4)/t(wo) override, 7/9 add colour, "/3" bass degree. Two in a bar split it.
// Drums:   one letter per 16th (see KIT), Bass: r root, 5 fifth, o octave, 3 third, u scale step above, l step below, "-" hold.  "x*3|y" repeats bars.
export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], nihavent: [0, 2, 3, 5, 7, 8, 10], kurdi: [0, 1, 3, 5, 7, 8, 10],
  hicaz: [0, 1, 4, 5, 7, 8, 10], hicazkar: [0, 1, 4, 5, 7, 8, 11], nikriz: [0, 2, 3, 6, 7, 9, 10],
};
export const KIT = { K: 'kick', q: 'kicksoft', S: 'snare', n: 'snaresoft', C: 'clap', h: 'hat', H: 'hato', y: 'shaker', r: 'riq', z: 'zil', D: 'dum', t: 'tek', k: 'ka', s: 'slap', B: 'bdum', b: 'btek', V: 'davul', m: 'tom', X: 'crash', c: 'tick', L: 'clank', A: 'anvil', O: 'boom', R: 'riser', W: 'whale', N: 'horn' };
const PITCHED = { m: [1, 1, 1.26, 1.5] };

export const degree = (scale, d) => { const o = Math.floor((d - 1) / 7), i = ((d - 1) % 7 + 7) % 7; return scale[i] + 12 * o; };
export function expandBars(str) { const out = []; for (let b of str.split('|')) { b = b.trim(); const m = b.match(/^(.*?)\s*\*(\d+)$/); if (m) for (let i = 0; i < +m[2]; i++) out.push(m[1].trim()); else out.push(b); } return out; }

export function parseChord(tok, scale) {
  const m = tok.match(/^(#|b)?(\d)([Mmpst])?([79])?(?:\/(\d))?$/); if (!m) throw new Error('chord ' + tok);
  const deg = +m[2], root = degree(scale, deg) + (m[1] === '#' ? 1 : m[1] === 'b' ? -1 : 0), rel = n => degree(scale, deg + n) - degree(scale, deg);
  let iv = { M: [0, 4, 7], m: [0, 3, 7], p: [0, 7], s: [0, 5, 7], t: [0, 2, 7] }[m[3]] || [0, rel(2), rel(4)];
  if (m[4] === '7') iv = [...iv, rel(6)]; if (m[4] === '9') iv = [...iv, rel(8)];
  return { deg, root, iv, bass: m[5] ? degree(scale, +m[5]) : root, tok };
}
function chordLane(sec, song) {
  const bars = expandBars(sec.chords), out = [];
  for (let b = 0; b < sec.bars; b++) { const t = bars[b % bars.length].split(/\s+/), n = t.length, L = song.steps; let at = 0; t.forEach((c, i) => { let d = Math.floor(L / n); if (n === 2 && L % 4) d = i ? L - 8 : 8; if (i === n - 1) d = L - at; out.push({ ...parseChord(c, song.sc), at: b * L + at, d }); at += d; }); }
  return out;
}
export function parseMelody(str, song, bars, chordAt) {
  const rel = str[0] === '@'; if (rel) str = str.slice(1);
  const bs = expandBars(str), out = []; let len = 4;
  for (let b = 0; b < bars; b++) {
    let at = 0;
    for (const tok of bs[b % bs.length].split(/\s+/)) {
      if (!tok) continue; const m = tok.match(/^([~\/*]*)(#|b)?(\d+|\.)([,']*)(?::(\d+))?([!?])?$/); if (!m) throw new Error(`${song.id}: melody token "${tok}"`);
      if (m[5]) len = +m[5];
      if (m[3] !== '.') {
        let d = +m[3]; const s = b * song.steps + at;
        if (rel) { const c = chordAt(s).deg; d += c - 1 - (c > 4 ? 7 : 0); }
        let n = song.root + degree(song.sc, d) + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); for (const q of m[4]) n += q === ',' ? -12 : 12;
        out.push({ s, d: len, n, v: m[6] === '!' ? 1 : m[6] === '?' ? .55 : .8, o: m[1], deg: d, up: song.root + degree(song.sc, d + 1) + (n - song.root - degree(song.sc, d)) });
      }
      at += len;
    }
    if (at !== song.steps) throw new Error(`${song.id}: bar ${b % bs.length + 1} of "${str.slice(0, 40)}" has ${at}/${song.steps} steps`);
  }
  return out;
}
/** Smooth voice leading: of all voicings in range pick the one that moves the voices least. */
export function voice(ch, root, prev, lo, hi, count) {
  const pcs = [...new Set(ch.iv.map(i => (root + ch.root + i) % 12))], pool = []; for (let n = lo; n <= hi; n++) if (pcs.includes(((n % 12) + 12) % 12)) pool.push(n);
  let best = null, bc = 1e9; const need = Math.min(pcs.length, count);
  const rec = (i, cur) => {
    if (cur.length === count) {
      if (new Set(cur.map(n => n % 12)).size < need) return; let c = 0;
      if (prev) for (let k = 0; k < count; k++) { const m = Math.abs(cur[k] - prev[k]); c += m + (m > 5 ? 4 : 0); }
      c += Math.abs((cur[0] + cur[count - 1]) / 2 - (lo + hi) / 2) * 0.6; for (let k = 1; k < count; k++) { const g = cur[k] - cur[k - 1]; if (g < 3) c += 3; if (g > 9) c += 2; }
      if (cur[0] % 12 !== (root + ch.root) % 12) c += .5; if (c < bc) { bc = c; best = cur.slice(); } return;
    }
    for (let k = i; k < pool.length; k++) { cur.push(pool[k]); rec(k + 1, cur); cur.pop(); }
  };
  rec(0, []); return best || pool.slice(0, count);
}

/** Compile a song into one flat, sorted event list: {s step, c channel, i instrument, n midi|null, d steps, v velocity, r rate, o ornament} */
export function compile(song) {
  if (song.compiled) return song.compiled; song.sc = SCALES[song.scale];
  const ev = [], marks = [], L = song.steps, accent = []; { let p = 0; for (const [i, g] of song.beats.entries()) { for (let k = 0; k < g; k++) accent.push(k === 0 ? (i === 0 ? 1 : .92) : k % 2 === 0 ? .78 : .58); p += g; } }
  let base = 0, loop = 0; const prevV = {}, lastMel = {};
  song.form.forEach((f, fi) => {
    if (fi === (song.loopFrom || 0)) loop = base;
    const [name, over] = Array.isArray(f) ? f : [f, {}], sec = { ...song.sections[name], ...over }; marks.push({ s: base, name, bars: sec.bars });
    const lane = chordLane(sec, song), chordAt = s => { let c = lane[0]; for (const x of lane) if (x.at <= s) c = x; return c; };
    for (const c in song.ch) {
      const C = song.ch[c], P = sec[c]; if (!P) continue;
      if (C.k === 'drum') for (const line of Array.isArray(P) ? P : [P]) { const bs = expandBars(line); for (let b = 0; b < sec.bars; b++) { const p = bs[b % bs.length].replace(/ /g, ''); if (p.length !== L) throw new Error(`${song.id}.${name}.${c}: "${p}" is ${p.length}/${L}`); for (let i = 0; i < L; i++) { const q = p[i]; if (q === '.') continue; if (!KIT[q]) throw new Error('kit ' + q); ev.push({ s: base + b * L + i, c, i: KIT[q], n: null, d: 1, v: 'KSCVBOXRWN'.includes(q) ? .9 + .1 * accent[i] : accent[i], r: PITCHED[q] ? PITCHED[q][(L - i) % 4] : 1 }); } } }
      else if (C.k === 'mel') { let last = lastMel[c]; for (const m of parseMelody(P, song, sec.bars, chordAt)) { const s = base + m.s, n = m.n + 12 * (C.oct || 0), leg = last && last.s + last.d === s; ev.push(last = { s, c, i: C.i, n, d: m.d, v: m.v, r: 1, o: m.o, up: m.up + 12 * (C.oct || 0), from: leg ? last.n : 0, lead: true, chord: chordAt(m.s) }); } lastMel[c] = last; }
      else if (C.k === 'bass') { const bs = expandBars(P); for (let b = 0; b < sec.bars; b++) { const p = bs[b % bs.length].replace(/ /g, ''); if (p.length !== L) throw new Error(`${song.id}.${name}.bass "${p}" ${p.length}`); for (let i = 0; i < L; i++) { const q = p[i]; if (q === '.' || q === '-') continue; let d = 1; while (i + d < L && p[i + d] === '-') d++; const ch = chordAt(b * L + i); let n = song.root + ch.bass + ({ r: 0, 5: ch.iv.find(x => x >= 6 && x <= 8) || 7, o: 12, 3: ch.iv[1], u: degree(song.sc, ch.deg + 1) - degree(song.sc, ch.deg), l: degree(song.sc, ch.deg - 1) - degree(song.sc, ch.deg) }[q] || 0); const r0 = song.root + ch.bass; let sh = 0; while (r0 + sh > (C.hi || 40)) sh -= 12; ev.push({ s: base + b * L + i, c, i: C.i, n: n + sh, d, v: accent[i] * .4 + .55, r: 1 }); } } }
      else if (C.k === 'arp') { const bs = expandBars(P); for (let b = 0; b < sec.bars; b++) { const p = bs[b % bs.length].replace(/ /g, ''); if (p.length !== L) throw new Error(`${song.id}.${name}.${c} "${p}" ${p.length}`); for (let i = 0; i < L; i++) { if (p[i] === '.') continue; const ch = chordAt(b * L + i), pcs = ch.iv.map(x => (song.root + ch.root + x) % 12), st = []; for (let n = C.base || 60; st.length < 10; n++) if (pcs.includes(n % 12)) st.push(n); ev.push({ s: base + b * L + i, c, i: C.i, n: st[+p[i]], d: C.len || 2, v: accent[i] * .5 + .45, r: 1 }); } } }
      else if (C.k === 'chord') {
        const lo = C.lo || 53, hi = C.hi || 72, cnt = C.n || 4, bs = typeof P === 'string' ? expandBars(P) : null; let last = null;
        for (const ch of lane) {
          const v = last && last.tok === ch.tok ? prevV[c] : voice(ch, song.root, prevV[c], lo, hi, cnt); prevV[c] = v;
          if (!bs) { if (last && last.tok === ch.tok && last.at + last.d === ch.at && last.d < L * 2) { last.d += ch.d; for (const e of last.ev) e.d += ch.d; continue; } last = { tok: ch.tok, at: ch.at, d: ch.d, ev: v.map(n => ({ s: base + ch.at, c, i: C.i, n, d: ch.d, v: .8, r: 1 })) }; ev.push(...last.ev); }
          else { last = { tok: ch.tok }; for (let i = 0; i < ch.d; i++) { const st = ch.at + i, p = bs[Math.floor(st / L) % bs.length].replace(/ /g, ''); if (p.length !== L) throw new Error(`${song.id}.${name}.${c} "${p}" ${p.length}`); const q = p[st % L]; if (q === '.' || q === '-') continue; let d = 1; while (st % L + d < L && p[st % L + d] === '-') d++; for (const n of v) ev.push({ s: base + st, c, i: C.i, n, d, v: q === 'X' ? 1 : .75, r: 1 }); } }
        }
      }
    }
    base += sec.bars * L;
  });
  ev.sort((a, b) => a.s - b.s || (a.c < b.c ? -1 : 1));
  return song.compiled = { ev, len: base, loop, marks, step: 60 / song.bpm / 4, secs: base * 15 / song.bpm };
}
