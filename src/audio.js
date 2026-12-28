// YAKAMOZ audio engine: original synthesised score + effects. Nothing is loaded; everything is rendered in code (see src/audio/*).
// Safe everywhere: without WebAudio, or while the browser still blocks it, every method is a quiet no-op.
import { SONGS } from './audio/songs.js';
import { SCALES } from './audio/theory.js';
import { SFX, SFX_NAMES } from './audio/sfx.js';
import { Bank, Mixer, Player, playSfx, songKeys } from './audio/player.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, curve = v => Math.pow(clamp(+v || 0, 0, 1), 1.5), LOOKAHEAD = .6;
/** Fold a key into -5..+6 semitones from D, the key tonal effects are written in. */
const keyShift = root => { const k = ((root - 2) % 12 + 12) % 12; return k > 6 ? k - 12 : k; };

export class AudioEngine {
  constructor() {
    this.ctx = null; this.mx = null; this.cur = null; this.old = []; this.want = 'silence'; this.fade = 1.5; this.v = .6; this.vol = { master: 1, music: 1, sfx: 1 }; this.paused = false; this.voices = []; this.last = {}; this.serial = {}; this.key = 0; this.sc = SCALES.nihavent; this.beatT = 0; this.off = false;
    try {
      const nav = typeof navigator !== 'undefined' ? navigator : {}; this.lite = (nav.hardwareConcurrency || 8) <= 4 || /Mobi|Android|iPhone|iPad/i.test(nav.userAgent || '');
      this.bank = new Bank(); const ui = ['ui_move', 'ui_ok', 'ui_back', 'type'], prio = [...ui, ...SFX_NAMES.filter(n => !ui.includes(n)).sort((a, b) => SFX[b].v - SFX[a].v)];
      this.bank.want(ui.map(n => `sfx/${n}/0`)); this.bank.want(songKeys(SONGS.menu)); for (let v = 0; v < 6; v++) this.bank.want(prio.filter(n => v < SFX[n].v).map(n => `sfx/${n}/${v}`));
      this.onVis = () => { const c = this.ctx; if (!c) return; if (document.hidden) { c.suspend().catch(() => {}); if (this.hum) this.hum.pause(); } else { this.tuned = false; c.resume().catch(() => {}); } };
      if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this.onVis);
      this.timer = setInterval(() => this.tick(), 60);
    } catch { this.off = true; }
  }
  get running() { return !!this.ctx && this.ctx.state === 'running'; }
  /** iPhones mute WebAudio while the ring switch is on silent. A game is media, so ask for the playback category; older systems get it from a silent looping <audio>. */
  session() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* not allowed here */ }
    if (this.hum || !/iPhone|iPad|iPod/i.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) { if (this.hum && this.hum.paused && !document.hidden) { const p = this.hum.play(); p && p.catch && p.catch(() => {}); } return; }
    const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); }; w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
    let s = ''; for (const c of b) s += String.fromCharCode(c); const a = this.hum = document.createElement('audio'); a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.loop = true; a.preload = 'auto'; a.src = 'data:audio/wav;base64,' + btoa(s); const p = a.play(); if (p && p.catch) p.catch(() => { this.hum = null; });
  }
  /** Call from every tap or key press; cheap once sound is running. */
  unlock() {
    if (this.off || this.running && this.tuned) return; try {
      this.session(); if (this.running) this.tuned = true;
      // a context first made outside a real tap can stay stuck: after two silent seconds build a fresh one inside this tap
      if (this.ctx && !this.running && performance.now() - this.madeAt > 2000 && (this.rebuilt || 0) < 3) { this.rebuilt = (this.rebuilt || 0) + 1; if (this.cur) { try { this.cur.dispose(); } catch { /* gone */ } this.cur = null; } this.old = []; this.voices = []; this.last = {}; try { this.ctx.close().catch(() => {}); } catch { /* gone */ } this.ctx = null; this.mx = null; }
      if (!this.ctx) this.madeAt = performance.now();
      if (!this.ctx) { const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) { this.off = true; return; } this.ctx = new AC({ latencyHint: 'interactive' }); this.mx = new Mixer(this.ctx, { lite: this.lite }); this.applyVol(0); const s = this.ctx.createBufferSource(); s.buffer = this.ctx.createBuffer(1, 1, 22050); s.connect(this.ctx.destination); s.start(0); }
      if (this.ctx.state !== 'running' && this.ctx.state !== 'closed' && !(typeof document !== 'undefined' && document.hidden)) { const p = this.ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    } catch { this.off = !this.ctx; }
  }
  applyVol(tc = .06) { const m = this.mx; if (!m) return; const t = this.ctx.currentTime, k = this.paused ? .45 : 1, set = (p, v) => tc ? p.setTargetAtTime(v, t, tc) : (p.value = v); const mu = curve(this.vol.music) * k, sf = curve(this.vol.sfx); set(m.master.gain, curve(this.vol.master)); set(m.musicVol.gain, mu); set(m.musicVolR.gain, mu * (this.paused ? .5 : 1)); set(m.sfxVol.gain, sf); set(m.sfxVolR.gain, sf); set(m.muf.frequency, this.paused ? 620 : 20000); }
  /** Sliders 0..1. The mix is balanced for music and sfx at the same setting. */
  setVolumes(v = {}) { for (const k of ['master', 'music', 'sfx']) if (v[k] !== undefined && isFinite(v[k])) this.vol[k] = clamp(+v[k], 0, 1); try { this.applyVol(); } catch { /* context gone */ } }
  /** The score sinks under water while paused; interface sounds stay clear. */
  setPaused(b) { if (this.paused === !!b) return; this.paused = !!b; try { this.applyVol(.12); } catch { /* context gone */ } }
  music(track, { fade = 1.5 } = {}) {
    if (track !== 'silence' && !SONGS[track]) return; if (this.want === track) return; this.want = track; this.fade = fade; if (this.off) return;
    try { if (track !== 'silence') { const S = SONGS[track]; this.bank.want(songKeys(S), true); this.asked = performance.now(); } this.tick(); } catch { /* keep playing whatever plays */ }
  }
  /** Prepare a track in the background so a later music() starts at once. */
  preload(track) { try { if (!this.off && SONGS[track]) this.bank.want(songKeys(SONGS[track])); } catch { /* optional */ } }
  tick() {
    if (this.off) return; try {
      if (!this.running) return; const now = this.ctx.currentTime;
      if ((this.cur ? this.cur.song.id : 'silence') !== this.want) {
        const S = SONGS[this.want], keys = S && songKeys(S);
        if (!S || keys.every(k => this.bank.has(k)) || performance.now() - this.asked > 6000) {
          if (this.cur) { this.cur.stop(this.fade); this.old.push(this.cur); this.cur = null; }
          if (S) { this.bank.stamp++; for (const k of keys) this.bank.get(this.ctx, k); this.cur = new Player(this.mx, this.bank, S, { t0: now + .08, fade: Math.min(this.fade, this.old.length ? this.fade * .6 : .5), intensity: this.v, cap: this.lite ? 36 : 60 }); this.key = keyShift(S.root); this.sc = SCALES[S.scale]; this.bank.trim(this.lite ? 45e6 : 90e6); const nx = /^sector\d$/.test(S.id) ? (S.id === 'sector7' ? 'finalboss' : 'boss') : S.id === 'menu' ? 'story' : null; if (nx) setTimeout(() => this.preload(nx), 4000); }
        }
      }
      if (this.cur) this.cur.schedule(now + LOOKAHEAD, now); for (let i = this.old.length - 1; i >= 0; i--) { const p = this.old[i]; if (now > p.stopped) { p.dispose(); this.old.splice(i, 1); } else p.schedule(Math.min(p.stopped, now + .25), now); }
    } catch (e) { if (!this.warned) { this.warned = true; console.warn('audio', e); } }
  }
  intensity(v) { v = clamp(+v || 0, 0, 1); if (Math.abs(v - this.v) < .01 && v !== 0 && v !== 1) return; if (v === this.v) return; this.v = v; if (this.cur) try { this.cur.setIntensity(v); } catch { /* context gone */ } }
  sfx(name, { x = 0, pitch = 1, vol = 1 } = {}) {
    const d = SFX[name]; if (!d || !this.running) return; try {
      const now = this.ctx.currentTime, since = now - (this.last[name] ?? -9); if (since < d.gap) return;
      const V = this.voices; let same = 0, first = -1, low = -1; for (let i = V.length - 1; i >= 0; i--) { const q = V[i]; if (q.end < now) { V.splice(i, 1); continue; } } for (let i = 0; i < V.length; i++) { const q = V[i]; if (q.name === name) { same++; if (first < 0) first = i; } if (low < 0 || q.pri < V[low].pri) low = i; }
      const kill = i => { const q = V[i]; q.s.g.gain.setTargetAtTime(0, now, .012); q.s.stop(now + .08); V.splice(i, 1); };
      if (same >= d.max) kill(first); else if (V.length >= (this.lite ? 18 : 28)) { if (V[low].pri > d.pri) return; kill(low); }
      const n = this.serial[name] = (this.serial[name] || 0) + 1; let v = d.v > 1 ? (n * 2 + (Math.random() < .5 ? 1 : 0)) % d.v : 0, b = this.bank.get(this.ctx, `sfx/${name}/${v}`);
      if (!b && !(b = this.bank.get(this.ctx, `sfx/${name}/${v = 0}`))) { this.bank.want([`sfx/${name}/0`], true); return; }
      let rate = clamp(+pitch || 1, .25, 4); if (d.tonal) { if (d.tonal === 2) rate = this.snap(rate); rate *= Math.pow(2, this.key / 12); } if (d.rnd) rate *= 1 + (Math.random() * 2 - 1) * d.rnd;
      const crowd = since < d.gap * 3 ? .72 : 1, s = playSfx(this.mx, b, now, { gain: d.vol * clamp(+vol || 0, 0, 2) * crowd * (.94 + .12 * Math.random()), rate, pan: x, rev: d.rev });
      this.last[name] = now; V.push({ name, s, pri: d.pri, end: now + b.duration / rate }); if (d.duck) this.duck(d.duck[0] * Math.min(1, vol), d.duck[1]);
    } catch { /* never let a sound break the game */ }
  }
  /** Nearest scale tone of the running track, so chained pickups climb its mode. */
  snap(rate) { const s = 12 * Math.log2(rate), o = Math.floor(s / 12), r = s - o * 12; let best = 12; for (const d of this.sc) if (Math.abs(d - r) < Math.abs(best - r)) best = d; return Math.pow(2, (o * 12 + best) / 12); }
  beat() { try { if (this.cur && this.running) return this.cur.beat(this.ctx.currentTime - (this.ctx.outputLatency || this.ctx.baseLatency || 0)); return .55 * Math.exp(-((performance.now() / 600) % 1) * 4.3); } catch { return 0; } }
  duck(amount, seconds = .5) { const m = this.mx; if (!m) return; try { const t = this.ctx.currentTime, lv = 1 - clamp(amount, 0, 1); if (this.duckEnd > t && lv > this.duckLv) return; this.duckLv = lv; this.duckEnd = t + seconds; for (const p of [m.duckG.gain, m.duckR.gain]) { p.cancelScheduledValues(t); p.setTargetAtTime(lv, t, .02); p.setTargetAtTime(1, t + seconds * .6, Math.max(.05, seconds * .25)); } } catch { /* context gone */ } }
  dispose() { this.off = true; clearInterval(this.timer); if (typeof document !== 'undefined' && this.onVis) document.removeEventListener('visibilitychange', this.onVis); if (this.bank) this.bank.dispose(); if (this.cur) this.cur.dispose(); for (const p of this.old) p.dispose(); this.cur = null; this.old = []; if (this.ctx) this.ctx.close().catch(() => {}); this.ctx = null; this.mx = null; }
}
