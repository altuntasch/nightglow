// WebAudio side of the score: mixer (buses, reverb, dynamics), live monophonic lead voices and the per-track player.
import { renderImpulse, renderNoise, renderSample, gridOf, isPad, isSampled, mtof, SR } from './dsp.js';
import { renderSfx } from './sfx.js';
import { compile } from './theory.js';

/** Computes samples in a worker (or in main-thread slices) and hands out AudioBuffers. */
export class Bank {
  constructor({ worker = true, sync = false } = {}) {
    this.raw = new Map(); this.bufs = new Map(); this.busy = new Set(); this.q = []; this.w = null; this.ready = false; this.sync = sync; this.stamp = 0; this.inflight = 0; this.dead = false;
    if (worker && !sync && typeof Worker !== 'undefined') try {
      const w = this.w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      w.onmessage = e => { const d = e.data; if (d.ready) this.ready = true; else { this.inflight--; this.busy.delete(d.key); if (!d.error) this.raw.set(d.key, d); } this.pump(); };
      w.onerror = e => { e.preventDefault && e.preventDefault(); this.fail(); };
      this.guard = setTimeout(() => { if (!this.ready) this.fail(); }, 4000);
    } catch { this.w = null; }
  }
  fail() { if (!this.w) return; try { this.w.terminate(); } catch { /* gone */ } this.w = null; for (const k of this.busy) if (!this.raw.has(k)) this.q.unshift(k); this.q = [...new Set(this.q)]; this.inflight = 0; this.pump(); }
  has(k) { return this.raw.has(k) || this.bufs.has(k); }
  static render(k) { const [t, a, b] = k.split('/'); return t === 'sfx' ? renderSfx(a, +b) : renderSample(k); }
  want(keys, front) { const n = []; for (const k of keys) if (!this.has(k)) { if (this.busy.has(k)) { if (front) { const i = this.q.indexOf(k); if (i > 0) { this.q.splice(i, 1); n.push(k); } } } else { this.busy.add(k); n.push(k); } } if (n.length) { if (front) this.q.unshift(...n); else this.q.push(...n); this.pump(); } }
  pump() {
    if (this.dead) return;
    if (this.w) { if (this.ready) while (this.q.length && this.inflight < 2) { this.inflight++; this.w.postMessage(this.q.shift()); } }
    else if (this.q.length && !this.timer) this.timer = setTimeout(() => { this.timer = 0; const k = this.q.shift(); if (k) { try { this.raw.set(k, Bank.render(k)); } catch { /* skip */ } this.busy.delete(k); } this.pump(); }, 12);
  }
  get(ctx, k) {
    let b = this.bufs.get(k); if (b) { b.stamp = this.stamp; return b.buf; }
    let r = this.raw.get(k); if (!r) { if (!this.sync) return null; r = Bank.render(k); }
    const buf = ctx.createBuffer(r.ch.length, r.ch[0].length, r.sr); r.ch.forEach((c, i) => buf.copyToChannel(c, i)); this.raw.delete(k); this.bufs.set(k, { buf, stamp: this.stamp, bytes: r.ch.length * r.ch[0].length * 4 }); return buf;
  }
  /** Forget instrument samples no recent track used, once memory grows past the budget. */
  trim(budget = 60e6) { let n = 0; for (const b of this.bufs.values()) n += b.bytes; if (n < budget) return; for (const [k, b] of [...this.bufs].filter(([k]) => k[0] === 'i').sort((a, b) => a[1].stamp - b[1].stamp)) { if (b.stamp >= this.stamp - 1 || n < budget) break; this.bufs.delete(k); n -= b.bytes; } }
  dispose() { this.dead = true; clearTimeout(this.timer); clearTimeout(this.guard); if (this.w) this.w.terminate(); this.w = null; this.raw.clear(); this.bufs.clear(); this.q.length = 0; }
}

const G = (ctx, v = 1) => { const g = ctx.createGain(); g.gain.value = v; return g; };
export class Mixer {
  constructor(ctx, { lite = false } = {}) {
    this.ctx = ctx; const c = this;
    c.musicIn = G(ctx, .84); c.musicRev = G(ctx, .84); c.sfxIn = G(ctx); c.sfxRev = G(ctx);
    c.muf = ctx.createBiquadFilter(); c.muf.type = 'lowpass'; c.muf.frequency.value = 20000; c.muf.Q.value = .5;
    c.duckG = G(ctx); c.duckR = G(ctx); c.musicVol = G(ctx); c.musicVolR = G(ctx); c.sfxVol = G(ctx); c.sfxVolR = G(ctx); c.pre = G(ctx, .8);
    const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 3600; air.gain.value = 3.5; // a little air on the score
    const low = ctx.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 95; low.gain.value = -2.5;
    c.musicIn.connect(low).connect(air).connect(c.muf).connect(c.duckG).connect(c.musicVol).connect(c.pre); c.musicRev.connect(c.duckR).connect(c.musicVolR); c.sfxIn.connect(c.sfxVol).connect(c.pre); c.sfxRev.connect(c.sfxVolR);
    const cv = ctx.createConvolver(), sec = lite ? 1.6 : 2.4, ir = renderImpulse(ctx.sampleRate, sec), ib = ctx.createBuffer(2, ir[0].length, ctx.sampleRate); ib.copyToChannel(ir[0], 0); ib.copyToChannel(ir[1], 1); cv.buffer = ib;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 170; c.musicVolR.connect(hp); c.sfxVolR.connect(hp); hp.connect(cv); c.wet = G(ctx, 1.5); cv.connect(c.wet).connect(c.pre);
    const comp = c.comp = ctx.createDynamicsCompressor(); comp.threshold.value = -15; comp.knee.value = 14; comp.ratio.value = 2.2; comp.attack.value = .012; comp.release.value = .22;
    const trim = G(ctx, .62), lim = c.lim = ctx.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 1; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .09;
    const post = G(ctx, .84), clip = ctx.createWaveShaper(), N = 2049, cur = new Float32Array(N); for (let i = 0; i < N; i++) { const x = (i / (N - 1)) * 2 - 1, a = Math.abs(x), k = .78; cur[i] = Math.sign(x) * (a < k ? a : k + (.965 - k) * Math.tanh((a - k) / (.965 - k))); } clip.curve = cur;
    c.pre.connect(comp).connect(trim).connect(lim).connect(post).connect(clip); c.master = G(ctx); clip.connect(c.master).connect(ctx.destination);
    const nr = renderNoise(); c.noise = ctx.createBuffer(1, nr.length, SR); c.noise.copyToChannel(nr, 0);
    const wave = a => { const n = a.length + 1, re = new Float32Array(n), im = new Float32Array(n); a.forEach((v, i) => im[i + 1] = v); return ctx.createPeriodicWave(re, im); };
    c.waves = { ney: wave([1, .42, .3, .1, .07, .03, .02]), clar: wave([1, .06, .55, .05, .32, .05, .2, .04, .1, .02, .05]), reed: wave([.6, .8, 1, .9, .75, .7, .5, .42, .3, .22, .2, .12, .1, .07, .05]) };
  }
}

// ---------- live lead voices ----------
const LIVE = {
  ney: { wave: 'ney', g: .8, a: .055, r: .16, vib: 17, vr: 4.9, vd: .32, breath: .55, lp: 4200, scoop: -55 },
  clar: { wave: 'clar', g: .62, a: .022, r: .07, vib: 9, vr: 5.4, vd: .25, breath: .05, lp: 5200, scoop: -30 },
  reed: { wave: 'reed', g: .42, a: .018, r: .07, vib: 21, vr: 5.8, vd: .16, breath: .04, lp: 5000, bp: 1250, scoop: -70 },
  lead: { wave: 'saw', g: .42, a: .015, r: .14, vib: 9, vr: 5.2, vd: .3, breath: 0, lp: 4800, det: 9, scoop: 0 },
};
function live(mx, dst, e, t, dur) {
  const ctx = mx.ctx, L = LIVE[e.i], f = mtof(e.n), end = t + dur, g = G(ctx, 0), o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), os = [o];
  lp.type = 'lowpass'; lp.Q.value = .8; const v = L.g * (.55 + .45 * e.v), bright = Math.min(12000, L.lp * (.6 + .5 * e.v) + f);
  lp.frequency.setValueAtTime(bright * .45, t); lp.frequency.setTargetAtTime(bright, t, .05); if (dur > .4) lp.frequency.setTargetAtTime(bright * .7, t + dur * .5, dur * .3);
  if (L.det) { const o2 = ctx.createOscillator(); o2.detune.value = L.det; o.detune.value = -L.det; os.push(o2); }
  for (const x of os) { if (L.wave === 'saw') x.type = 'sawtooth'; else x.setPeriodicWave(mx.waves[L.wave]); }
  const F = x => { for (const q of os) x(q.frequency); };
  const slide = e.from && (e.o.includes('/') || Math.abs(e.from - e.n) <= 2);
  if (slide) F(p => { p.setValueAtTime(mtof(e.from), t); p.setTargetAtTime(f, t + .004, e.o.includes('/') ? .05 : .018); });
  else if (e.o && e.o.includes('~')) { const s = Math.min(.075, dur / 5), u = mtof(e.up); F(p => { p.setValueAtTime(f, t); p.setValueAtTime(f, t + s); p.linearRampToValueAtTime(u, t + s * 1.25); p.setValueAtTime(u, t + s * 2); p.linearRampToValueAtTime(f, t + s * 2.3); }); }
  else if (L.scoop) F(p => { p.setValueAtTime(f * Math.pow(2, L.scoop / 1200), t); p.setTargetAtTime(f, t, .028); }); else F(p => p.setValueAtTime(f, t));
  const mixN = G(ctx, L.det ? .6 : 1); for (const x of os) x.connect(mixN);
  if (dur > L.vd + .15) { const lfo = ctx.createOscillator(), lg = G(ctx, 0); lfo.frequency.value = L.vr * (.96 + .08 * ((e.s * 7 % 11) / 11)); lg.gain.setValueAtTime(0, t + L.vd); lg.gain.linearRampToValueAtTime(L.vib, t + L.vd + .45); lfo.connect(lg); for (const x of os) lg.connect(x.detune); lfo.start(t); lfo.stop(end + L.r * 4); }
  mixN.connect(lp);
  if (L.bp) { const b = ctx.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = L.bp; b.Q.value = 1.3; b.gain.value = 9; lp.connect(b).connect(g); } else lp.connect(g);
  if (L.breath) { const n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), ng = G(ctx, 0); n.buffer = mx.noise; n.loop = true; b.type = 'bandpass'; b.frequency.value = Math.min(9000, f * 2.02); b.Q.value = 1.6; ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(L.breath * (e.from ? .5 : 1), t + .02); ng.gain.setTargetAtTime(L.breath * .24, t + .04, .07); n.connect(b).connect(ng).connect(g); n.start(t, (e.s * .137) % 1.5); n.stop(end + L.r * 4); }
  const at = e.from ? L.a * .6 : L.a; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); if (dur > .5) g.gain.setTargetAtTime(v * .8, t + at, dur * .5); g.gain.setTargetAtTime(0, Math.max(t + at, end - .02), L.r / 2.5); g.connect(dst);
  for (const x of os) { x.start(t); x.stop(end + L.r * 4); } o.onended = () => { g.disconnect(); };
}

/** Sample keys a song needs. */
export function songKeys(song) { const c = compile(song), s = new Set(); for (const e of c.ev) { if (e.n === null) s.add('drum/' + e.i + '/0'); else if (isSampled(e.i)) { s.add('inst/' + e.i + '/' + gridOf(e.i, e.n)); if (e.o && e.o.includes('~')) s.add('inst/' + e.i + '/' + gridOf(e.i, e.up)); } } return [...s]; }

export class Player {
  constructor(mx, bank, song, { t0, fade = 1.5, intensity = .6, cap = 56, solo = null, loop = true, from = 0 }) {
    const ctx = mx.ctx; Object.assign(this, { mx, ctx, bank, song, t0, cap, loopOn: loop, v: intensity, idx: 0, off: 0, ends: [], skipped: 0 }); const c = this.c = compile(song);
    if (from) { this.idx = c.ev.findIndex(e => e.s >= from); this.off = -from; }
    this.out = G(ctx, 0); this.send = G(ctx, 0); this.out.connect(mx.musicIn); this.send.connect(mx.musicRev); for (const g of [this.out.gain, this.send.gain]) { g.setValueAtTime(0, Math.max(0, t0 - .01)); g.linearRampToValueAtTime(song.gain || 1, t0 + Math.max(.02, fade)); }
    this.pump = G(ctx); this.pump.connect(this.out);
    const dt = Math.min(1.2, c.step * song.delay), dl = ctx.createDelay(1.3), dr = ctx.createDelay(1.3), fb = G(ctx, .36), f = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(), mg = ctx.createChannelMerger(2); f.type = 'lowpass'; f.frequency.value = 3200; hp.type = 'highpass'; hp.frequency.value = 260;
    dl.delayTime.value = dt; dr.delayTime.value = dt; this.dIn = G(ctx, .8); this.dIn.connect(hp).connect(f).connect(dl); dl.connect(dr).connect(fb).connect(f); dl.connect(mg, 0, 0); dr.connect(mg, 0, 1); mg.connect(this.pump); mg.connect(this.send); this.fb = fb;
    this.ch = {};
    for (const k in song.ch) {
      const C = song.ch[k], g = G(ctx, 0); let n = g, lp = null; if (C.lp) { lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.1; n.connect(lp); n = lp; }
      if (C.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = C.pan; n.connect(p); n = p; }
      n.connect(C.pump ? this.pump : this.out); if (C.rev) { const r = G(ctx, C.rev); n.connect(r).connect(this.send); } if (C.del) { const d = G(ctx, C.del); n.connect(d).connect(this.dIn); }
      this.ch[k] = { C, in: g, lp, mute: solo && !solo.includes(k), lv: 0 };
    }
    this.setIntensity(intensity, true);
  }
  layer(C) { if (!C.lay) return 1; const x = Math.min(1, Math.max(0, (this.v - C.lay[0]) / (C.lay[1] - C.lay[0]))); return x * x * (3 - 2 * x); }
  setIntensity(v, now) { this.v = v; const t = this.ctx.currentTime; for (const k in this.ch) { const h = this.ch[k], l = h.mute ? 0 : this.layer(h.C) * h.C.g; if (now || Math.abs(l - h.lv) > .002) { h.lv = l; if (now) h.in.gain.setValueAtTime(l, 0); else h.in.gain.setTargetAtTime(l, t, .45); } if (h.lp) { const f = h.C.lp[0] * Math.pow(h.C.lp[1] / h.C.lp[0], .25 + .75 * v); if (now) h.lp.frequency.setValueAtTime(f, 0); else h.lp.frequency.setTargetAtTime(f, t, .6); } } }
  time(s) { const c = this.c, sw = this.song.swing && s % 2 ? this.song.swing * c.step : 0; return this.t0 + (this.off + s) * c.step + sw; }
  /** Queue every event up to absolute time `until`. */
  schedule(until, now = 0) {
    const c = this.c, ev = c.ev; for (let guard = 0; guard < 20000; guard++) {
      if (this.idx >= ev.length) { if (!this.loopOn) return; this.off += c.len - c.loop; this.idx = ev.findIndex(e => e.s >= c.loop); }
      const e = ev[this.idx], t = this.time(e.s); if (t > until) return; this.idx++; this.play(e, t, now);
    }
  }
  play(e, t, now) {
    const h = this.ch[e.c]; if (h.mute || h.lv < .004) return; const C = h.C; let dur = e.d * this.c.step;
    if (t < now) { const late = now - t; if (late > .04) { if (C.k !== 'chord' || dur - late < .4) return; dur -= late; } t = now + .003; }
    while (this.ends.length && this.ends[0] < t) this.ends.shift(); if (this.ends.length > this.cap && (C.k === 'arp' || (C.k === 'drum' && e.v < .85))) { this.skipped++; return; }
    if (e.lead && LIVE[e.i]) { this.count(t + dur + .3); live(this.mx, h.in, e, t, dur * (e.d >= 8 ? .97 : .94)); return; }
    if (e.n === null) { const j = ((e.s * 7919 + e.i.length * 31) % 17) / 17; this.hit('drum/' + e.i + '/0', e.r * (.985 + .03 * j), t + (C.kick ? 0 : j * .005), e.v * (C.kick ? 1 : .88 + .12 * j), h.in, 0, .001, 0);
      if (C.kick) { const p = this.pump.gain, d = .42 * Math.min(1, h.lv / C.g); p.setTargetAtTime(1 - d, t, .008); p.setTargetAtTime(1, t + .055, .085); } return; }
    if (isPad(e.i)) { const a = Math.min(.45, dur * .3); this.note(e.i, e.n, t, e.v * .5, h.in, dur, a, .34, (e.n * .37 + e.s * .11) % 2.5); return; }
    if (C.k === 'bass') { this.note(e.i, e.n, t, e.v, h.in, dur * .94, .004, .035); return; }
    const ring = /qanun|oud|harp|bell|kalimba/.test(e.i), len = ring ? Math.max(dur, .3) : dur * .95, rel = ring ? .22 : .07;
    if (e.o && e.o.includes('*')) { const st = this.c.step * (this.c.step > .15 ? .5 : 1), n = Math.floor(dur / st); for (let k = 0; k < n; k++) this.note(e.i, e.n, t + k * st, e.v * (k ? .34 + .36 * Math.sin(Math.PI * k / n) : 1), h.in, st * 1.6, .001, .1); return; }
    if (e.o && e.o.includes('~')) { this.note(e.i, e.n, t, e.v * .8, h.in, .07, .001, .03); this.note(e.i, e.up, t + .07, e.v * .6, h.in, .07, .001, .03); this.note(e.i, e.n, t + .14, e.v * .9, h.in, len, .001, rel); return; }
    this.note(e.i, e.n, t, e.v, h.in, len, .001, rel);
  }
  count(t) { const a = this.ends; let i = a.length; while (i && a[i - 1] > t) i--; a.splice(i, 0, t); }
  note(inst, n, t, v, dst, dur, a, r, off = 0) { const g = gridOf(inst, n); this.hit('inst/' + inst + '/' + g, Math.pow(2, (n - g) / 12), t, v, dst, dur, a, r, off); }
  hit(key, rate, t, v, dst, dur, a, r, off = 0) {
    const b = this.bank.get(this.ctx, key); if (!b) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; let end = t + b.duration / rate;
    if (dur) { if (isPad(key.split('/')[1])) { s.loop = true; end = t + dur + r * 5; } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); if (end > t + dur) { g.gain.setTargetAtTime(0, Math.max(t + a, t + dur), r); end = Math.min(end, t + dur + r * 6); } } else g.gain.value = v;
    s.connect(g).connect(dst); s.start(t, off); s.stop(end); s.onended = () => g.disconnect(); this.count(end);
  }
  stop(fade) { const t = this.ctx.currentTime; for (const g of [this.out.gain, this.send.gain]) { if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); } g.linearRampToValueAtTime(0, t + Math.max(.03, fade)); } this.stopped = t + fade + .1; }
  dispose() { try { this.out.disconnect(); this.send.disconnect(); this.pump.disconnect(); this.fb.disconnect(); for (const k in this.ch) this.ch[k].in.disconnect(); } catch { /* already gone */ } }
  beat(now) { const c = this.c; let s = (now - this.t0) / c.step; if (s < 0) return 0; if (s >= this.off + c.len) s -= c.len - c.loop; const L = this.song.steps, p = ((s % L) + L) % L; let a = 0, i = 0; for (const b of this.song.beats) { if (p < a + b) break; a += b; i++; } return Math.exp(-(p - a) * c.step / .14) * (i === 0 ? 1 : .8); }
}

/** One effect voice into the mixer; returns the source. */
export function playSfx(mx, buf, t, { gain, rate, pan, rev }) {
  const ctx = mx.ctx, s = ctx.createBufferSource(), g = G(ctx, gain); s.buffer = buf; s.playbackRate.value = rate; let n = s.connect(g); if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)) * .75; n = n.connect(p); }
  n.connect(mx.sfxIn); if (rev) { const r = G(ctx, rev); n.connect(r).connect(mx.sfxRev); } s.start(t); s.g = g; return s;
}
