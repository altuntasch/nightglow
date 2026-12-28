// Pure-JS synthesis (no WebAudio): runs in a worker, on the main thread or in node.
// Every sampled instrument, drum and the reverb impulse is computed here once and then only played back.
export const SR = 44100;
const TAU = Math.PI * 2;
export const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

// ---------- building blocks (all of them ADD into `o`) ----------
const pblep = (p, dt) => p < dt ? (p /= dt, p + p - p * p - 1) : p > 1 - dt ? (p = (p - 1) / dt, p * p + p + p + 1) : 0;
const WAVES = {
  sin: p => Math.sin(TAU * p),
  tri: p => 1 - 4 * Math.abs(p - 0.5),
  saw: (p, dt) => 2 * p - 1 - pblep(p, dt),
  sq: (p, dt) => (p < 0.5 ? 1 : -1) + pblep(p, dt) - pblep((p + 0.5) % 1, dt),
};
/** Oscillator layer: exponential glide f0->f1 (time constant ft), attack a, decay d (time constants), optional FM and vibrato. */
export function osc(o, { at = 0, dur, f0, f1 = f0, ft = 0.05, wave = 'sin', amp = 1, a = 0.002, d = 0.1, hold = 0, fm = 0, fr = 2, fd = d, vib = 0, vr = 6, ph = 0, am = 0, ar = 20 }) {
  const w = WAVES[wave], s = Math.floor(at * SR), n = Math.min(o.length - s, Math.floor((dur || a + hold + d * 7) * SR)), rel = Math.min(n, 0.006 * SR);
  let p = ph, m = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; let f = f1 + (f0 - f1) * Math.exp(-t / ft); if (vib) f *= 1 + vib * Math.sin(TAU * vr * t);
    const dt = f / SR; p += dt; p -= Math.floor(p);
    let x; if (fm) { m += dt * fr; x = Math.sin(TAU * p + fm * Math.exp(-t / fd) * Math.sin(TAU * m)); } else x = w(p, dt);
    let e = t < a ? t / a : t < a + hold ? 1 : Math.exp(-(t - a - hold) / d); if (i > n - rel) e *= (n - i) / rel;
    if (am) e *= 1 - am * (0.5 + 0.5 * Math.sin(TAU * ar * t));
    o[s + i] += x * e * amp;
  }
  return o;
}
/** Filtered-noise layer (state-variable filter with an exponential cutoff glide). */
export function nz(o, r, { at = 0, dur, type = 'bp', f0 = 2000, f1 = f0, ft = 0.1, q = 1, amp = 1, a = 0.001, d = 0.1, hold = 0, rough = 0 }) {
  const s = Math.floor(at * SR), n = Math.min(o.length - s, Math.floor((dur || a + hold + d * 7) * SR)), k = 1 / q, rel = Math.min(n, 0.006 * SR);
  let z1 = 0, z2 = 0, g = 0, a1 = 0, h = 1;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    if ((i & 7) === 0) { g = Math.tan(Math.PI * Math.min(0.46, Math.max(15, f1 + (f0 - f1) * Math.exp(-t / ft)) / SR)); a1 = 1 / (1 + g * (g + k)); if (rough) h = 1 - rough * r(); }
    const x = r() * 2 - 1, v3 = x - z2, v1 = a1 * (z1 + g * v3), v2 = z2 + g * v1; z1 = 2 * v1 - z1; z2 = 2 * v2 - z2;
    let e = t < a ? t / a : t < a + hold ? 1 : Math.exp(-(t - a - hold) / d); if (i > n - rel) e *= (n - i) / rel;
    o[s + i] += (type === 'lp' ? v2 : type === 'hp' ? x - k * v1 - v2 : v1 * k) * e * amp * h;
  }
  return o;
}
/** Static or gliding filter over a whole buffer. */
export function filt(o, type, f0, q = 0.707, f1 = f0, ft = 0.1) {
  let z1 = 0, z2 = 0, g = 0, a1 = 0; const k = 1 / q;
  for (let i = 0; i < o.length; i++) {
    if ((i & 7) === 0) { g = Math.tan(Math.PI * Math.min(0.46, (f1 + (f0 - f1) * Math.exp(-i / SR / ft)) / SR)); a1 = 1 / (1 + g * (g + k)); }
    const x = o[i], v3 = x - z2, v1 = a1 * (z1 + g * v3), v2 = z2 + g * v1; z1 = 2 * v1 - z1; z2 = 2 * v2 - z2;
    o[i] = type === 'lp' ? v2 : type === 'hp' ? x - k * v1 - v2 : v1 * k;
  }
  return o;
}
export const sat = (o, drive = 1.5) => { const m = 1 / Math.tanh(drive); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * drive) * m; return o; };
export function norm(o, peak = 0.9) { let m = 0; const c = Array.isArray(o) ? o : [o]; for (const b of c) for (let i = 0; i < b.length; i++) { const v = Math.abs(b[i]); if (v > m) m = v; } if (m > 0) for (const b of c) for (let i = 0; i < b.length; i++) b[i] *= peak / m; return o; }
export function normRms(o, rms) { const c = Array.isArray(o) ? o : [o]; let s = 0, n = 0; for (const b of c) { for (let i = 0; i < b.length; i++) s += b[i] * b[i]; n += b.length; } const g = rms / Math.sqrt(s / n || 1); for (const b of c) for (let i = 0; i < b.length; i++) b[i] *= g; return o; }
export function echo(o, time, fb, mix = 1, lp = 0.5) { const d = Math.floor(time * SR); let y = 0; for (let i = d; i < o.length; i++) { y += (o[i - d] - y) * (1 - lp); o[i] += y * fb * mix; } return o; }
/** Fade the last ms so no buffer ever ends on a step; also removes DC. */
export function tidy(o, ms = 8) { const n = Math.min(o.length, Math.floor(ms * SR / 1000)); let x1 = 0, y1 = 0; for (let i = 0; i < o.length; i++) { const x = o[i]; y1 = x - x1 + 0.9985 * y1; x1 = x; o[i] = y1; } for (let i = 0; i < n; i++) o[o.length - 1 - i] *= i / n; return o; }
export const buf = s => new Float32Array(Math.ceil(s * SR));
/** Underwater bubble (Minnaert-like rising blip): the sonic signature of the Deep. */
export const bubble = (o, at, f, amp, d = 0.035, rise = 1.7) => osc(o, { at, f0: f, f1: f * rise, ft: d * 2.2, amp, a: 0.003, d });
/** Decaying inharmonic modes: shells, metal, glass, drum skins. */
export function modes(o, at, f, list, amp, d) { for (const [r, a, k] of list) if (f * r < 19000) osc(o, { at, f0: f * r, amp: amp * a, a: 0.0008, d: d * k, ph: (r * 7.3) % 1 }); return o; }
export const SHELL = [[1, 1, 1], [1.53, .7, .7], [2.31, .6, .55], [3.17, .5, .4], [4.41, .35, .3], [5.93, .25, .2]];
export const GLASS = [[1, 1, 1], [2.76, .5, .6], [5.4, .3, .35], [8.93, .15, .2]];
export const METAL = [[1, 1, 1], [1.483, .8, .9], [2.01, .5, .8], [2.67, .6, .7], [3.59, .45, .5], [5.12, .35, .4], [6.83, .2, .3]];

// ---------- strings ----------
/** Karplus-Strong string with allpass tuning, pick-position comb and controllable t60. */
function string(o, f, r, { bright = 0.5, t60 = 2, pick = 0.17, amp = 1, damp = 0.3, at = 0 }) {
  const P = SR / f, b = damp, D = P - b, N = Math.floor(D - 0.3), fr = D - N, c = (1 - fr) / (1 + fr), g = Math.pow(10, -3 * P / (SR * t60)), line = new Float32Array(N), s = Math.floor(at * SR);
  let y = 0; for (let i = 0; i < N; i++) { y += ((r() * 2 - 1) - y) * bright; line[i] = y; }
  const pk = Math.max(1, Math.floor(N * pick)), ex = line.slice(); for (let i = 0; i < N; i++) line[i] = ex[i] - ex[(i - pk + N) % N];
  let m = 0; for (let i = 0; i < N; i++) m += line[i]; m /= N; let pw = 0; for (let i = 0; i < N; i++) { line[i] -= m; pw += line[i] * line[i]; } pw = 0.3 / Math.sqrt(pw / N || 1); for (let i = 0; i < N; i++) line[i] *= pw;
  let p = 0, x1 = 0, ax = 0, ay = 0;
  for (let i = s; i < o.length; i++) { const x = line[p], l = ((1 - b) * x + b * x1) * g; x1 = x; const ap = c * l + ax - c * ay; ax = l; ay = ap; line[p] = ap; if (++p === N) p = 0; o[i] += x * amp; }
  return o;
}
function qanun(m, sr, r) {
  const f = mtof(m), o = buf(1.9), t = Math.max(0.9, 2.6 - (m - 50) * 0.035);
  string(o, f * 0.9988, r, { bright: 0.75, t60: t, pick: 0.13, amp: 0.8, damp: 0.16 }); string(o, f * 1.0014, r, { bright: 0.7, t60: t * 0.9, pick: 0.13, amp: 0.7, damp: 0.16, at: 0.003 });
  nz(o, r, { type: 'hp', f0: 4200, amp: 0.10, d: 0.005 }); osc(o, { f0: f, amp: 0.22, d: 0.45 });
  filt(o, 'hp', 130); return fadeEnd(norm(tidy(o), 0.8), 0.5);
}
function oud(m, sr, r) {
  const f = mtof(m), o = buf(1.5);
  string(o, f * 0.9992, r, { bright: 0.36, t60: 1.5, pick: 0.22, amp: 0.9, damp: 0.42 }); string(o, f * 1.0011, r, { bright: 0.32, t60: 1.3, pick: 0.2, amp: 0.7, damp: 0.42, at: 0.004 });
  const b = o.slice(); filt(b, 'bp', 190, 2.2); const c = o.slice(); filt(c, 'bp', 520, 1.6); for (let i = 0; i < o.length; i++) o[i] = o[i] * 0.75 + b[i] * 0.45 + c[i] * 0.5;
  nz(o, r, { f0: 1500, q: 1.2, amp: 0.22, d: 0.007 }); return fadeEnd(norm(tidy(sat(o, 1.2)), 0.8), 0.45);
}
function fadeEnd(o, part) { const n = Math.floor(o.length * part), s = o.length - n; for (let i = 0; i < n; i++) { const k = 1 - i / n; o[s + i] *= k * k; } return o; }

// ---------- synth one-shots ----------
function detuned(o, f, r, { n = 3, cents = 9, wave = 'saw', amp = 1 }) { for (let i = 0; i < n; i++) osc(o, { f0: f * Math.pow(2, (n > 1 ? (i / (n - 1) * 2 - 1) : 0) * cents / 1200), wave, amp: amp / Math.sqrt(n), a: 0.002, d: 99, dur: o.length / SR, ph: r() }); return o; }
const envl = (o, a, d, s = 0) => { for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] *= (t < a ? t / a : s + (1 - s) * Math.exp(-(t - a) / d)); } return o; };
const INST = {
  qanun: { grid: 2, f: qanun }, oud: { grid: 2, f: oud },
  arp: { grid: 3, f: (m, s, r) => { const o = detuned(buf(0.7), mtof(m), r, { n: 3, cents: 8 }); osc(o, { f0: mtof(m - 12), wave: 'sq', amp: 0.25, d: 9, dur: 0.7 }); filt(o, 'lp', Math.min(9000, mtof(m) * 11), 1.6, mtof(m) * 1.6, 0.09); return fadeEnd(norm(tidy(envl(o, 0.002, 0.19)), 0.7), 0.4); } },
  soft: { grid: 3, f: (m, s, r) => { const o = buf(1.1); osc(o, { f0: mtof(m), wave: 'tri', d: 0.32, amp: 0.8, a: 0.004 }); osc(o, { f0: mtof(m) * 1.004, wave: 'saw', d: 0.12, amp: 0.25, a: 0.004 }); filt(o, 'lp', mtof(m) * 6, 0.9, mtof(m) * 2, 0.12); return fadeEnd(norm(tidy(o), 0.7), 0.4); } },
  bell: { grid: 4, f: (m) => { const f = mtof(m), o = buf(2.2); osc(o, { f0: f, fm: 1.6, fr: 3.5, fd: 0.18, d: 0.7, amp: 0.7 }); osc(o, { f0: f * 2.003, fm: 0.7, fr: 1.41, fd: 0.3, d: 0.38, amp: 0.22 }); osc(o, { f0: f * 5.42, d: 0.09, amp: 0.1 }); return fadeEnd(norm(tidy(o), 0.7), 0.4); } },
  kalimba: { grid: 3, f: (m, s, r) => { const f = mtof(m), o = buf(1); osc(o, { f0: f, d: 0.28, amp: 0.9 }); osc(o, { f0: f * 5.95, d: 0.035, amp: 0.3 }); osc(o, { f0: f * 2.01, d: 0.1, amp: 0.15 }); nz(o, r, { f0: 1800, amp: 0.25, d: 0.006 }); return fadeEnd(norm(tidy(o), 0.75), 0.4); } },
  harp: { grid: 3, f: (m, s, r) => { const o = buf(2), f = mtof(m); string(o, f, r, { bright: 0.42, t60: 2.4, pick: 0.4, damp: 0.3 }); osc(o, { f0: f, d: 0.5, amp: 0.35 }); return fadeEnd(norm(tidy(o), 0.75), 0.5); } },
  // basses: long enough for a bar, gated by the player
  warm: { grid: 3, f: (m, s, r) => { const f = mtof(m), o = detuned(buf(2.6), f, r, { n: 2, cents: 5, amp: 0.7 }); filt(o, 'lp', 1500, 1.0, 330, 0.16); const p = buf(2.6); osc(p, { f0: f, amp: 0.85, d: 99, dur: 2.6 }); for (let i = 0; i < o.length; i++) o[i] = Math.tanh((o[i] + p[i]) * 1.3); return norm(tidy(envl(o, 0.004, 0.7, 0.55), 40), 0.8); } },
  pulse: { grid: 3, f: (m, s, r) => { const f = mtof(m), o = detuned(buf(1.2), f, r, { n: 3, cents: 11, amp: 0.8 }); osc(o, { f0: f, wave: 'sq', amp: 0.35, d: 99, dur: 1.2 }); filt(o, 'lp', 3400, 1.9, 420, 0.075); osc(o, { f0: f, amp: 0.6, d: 99, dur: 1.2 }); sat(o, 1.6); return norm(tidy(envl(o, 0.002, 0.35, 0.35), 40), 0.8); } },
  reese: { grid: 3, f: (m, s, r) => { const f = mtof(m), o = detuned(buf(3), f, r, { n: 4, cents: 17, amp: 0.9 }); filt(o, 'lp', 260, 1.3, 900, 1.2); osc(o, { f0: f, amp: 0.55, d: 99, dur: 3 }); sat(o, 1.8); return norm(tidy(envl(o, 0.02, 2, 0.6), 60), 0.8); } },
  sub: { grid: 4, f: (m) => { const f = mtof(m), o = buf(3); osc(o, { f0: f, amp: 1, d: 99, dur: 3 }); osc(o, { f0: f * 2, amp: 0.18, d: 0.8 }); osc(o, { f0: f * 3, amp: 0.1, d: 0.3 }); return norm(tidy(envl(sat(o, 1.4), 0.012, 1.6, 0.6), 60), 0.8); } },
  // orchestra
  stac: { grid: 3, st: 1, f: (m, s, r) => [0, 1].map(() => { const o = detuned(buf(0.55), mtof(m), r, { n: 5, cents: 16 }); nz(o, r, { f0: 3000, amp: 0.3, d: 0.02 }); filt(o, 'lp', Math.min(8000, mtof(m) * 9), 0.8, mtof(m) * 3.2, 0.1); return fadeEnd(tidy(envl(o, 0.012, 0.13)), 0.35); }) },
  brass: { grid: 4, st: 1, f: (m, s, r) => [0, 1].map(() => { const o = detuned(buf(2.4), mtof(m), r, { n: 4, cents: 10 }), f = mtof(m); osc(o, { f0: f * 0.97, f1: f, ft: 0.03, wave: 'saw', amp: 0.5, d: 99, dur: 2.4 }); const b = o.slice(); filt(o, 'lp', f * 1.2, 0.8, Math.min(6500, f * 7), 0.09); filt(b, 'bp', 1100, 1.4); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * 1.2 + b[i] * 0.3); return tidy(envl(o, 0.045, 1.0, 0.45), 200); }) },
};

// ---------- PADsynth: perfectly looping, wide ensemble pads ----------
function ifft(re, im) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, cw = new Float64Array(h), sw = new Float64Array(h); for (let k = 0; k < h; k++) { cw[k] = Math.cos(TAU * k / len); sw[k] = Math.sin(TAU * k / len); }
    for (let i = 0; i < n; i += len) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, xr = re[b] * cw[k] - im[b] * sw[k], xi = re[b] * sw[k] + im[b] * cw[k]; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; }
  }
}
const form = (f, list) => { let g = 0.04; for (const [c, w, a] of list) g += a * Math.exp(-Math.pow((f - c) / w, 2)); return g; };
const PADS = {
  padwarm: { bw: 28, h: (n, f) => Math.pow(n, -1.35) * (n % 2 ? 1 : 0.7) / (1 + Math.pow(f / 1500, 2.4)) },
  paddark: { bw: 38, h: (n, f) => Math.pow(n, -1.2) / (1 + Math.pow(f / 520, 2.6)) },
  choir: { bw: 34, h: (n, f) => Math.pow(n, -0.55) * form(f, [[620, 190, 1], [1080, 230, .55], [2750, 420, .22], [250, 170, .5]]) },
  strings: { bw: 24, h: (n, f) => Math.pow(n, -0.95) * form(f, [[420, 380, 1], [1300, 700, .8], [3000, 1300, .5]]) / (1 + Math.pow(f / 5200, 4)) },
  glass: { bw: 14, h: (n, f) => ([0, 1, .55, .12, .32, 0, .05, .13, .2, 0, 0, .05, .1, 0, 0, 0, .07][n] || 0) / (1 + Math.pow(f / 6500, 4)) },
  organ: { bw: 9, h: (n, f) => ([0, 1, .75, .45, .5, .1, .3, 0, .32, 0, .05, 0, .12, 0, 0, 0, .14][n] || 0) / (1 + Math.pow(f / 5200, 4)) },
};
const PSR = 22050, PN = 1 << 16;
function pad(type, m, r) {
  const P = PADS[type], f0 = mtof(m), re = new Float64Array(PN), im = new Float64Array(PN), half = PN / 2, amp = new Float64Array(half);
  for (let n = 1; n * f0 < PSR * 0.46; n++) {
    const a = P.h(n, n * f0); if (a < 1e-4) continue; const c = n * f0 * PN / PSR, w = Math.max(0.8, (Math.pow(2, P.bw / 1200) - 1) * f0 * Math.pow(n, 0.9) * PN / PSR), lo = Math.max(1, Math.floor(c - 3 * w)), hi = Math.min(half - 1, Math.ceil(c + 3 * w));
    for (let k = lo; k <= hi; k++) amp[k] += a * Math.exp(-Math.pow((k - c) / w, 2)) / Math.sqrt(w);
  }
  for (let k = 1; k < half; k++) { const A = amp[k]; if (A < 1e-7) continue; const p = r() * TAU, q = p + (r() - 0.5) * 5, lr = A * Math.cos(p), li = A * Math.sin(p), rr = A * Math.cos(q), ri = A * Math.sin(q); re[k] = lr - ri; im[k] = li + rr; re[PN - k] = lr + ri; im[PN - k] = rr - li; }
  ifft(re, im); return normRms([Float32Array.from(re), Float32Array.from(im)], 0.17);
}

// ---------- drums ----------
const DRUM = {
  kick: r => { const o = buf(0.42); osc(o, { f0: 190, f1: 47, ft: 0.024, d: 0.115, hold: 0.03, a: 0.0008 }); osc(o, { f0: 900, f1: 120, ft: 0.005, d: 0.006, amp: 0.5 }); nz(o, r, { type: 'hp', f0: 2500, amp: 0.16, d: 0.004 }); return sat(o, 1.9); },
  kicksoft: r => { const o = buf(0.5); osc(o, { f0: 120, f1: 44, ft: 0.03, d: 0.14, a: 0.002 }); nz(o, r, { type: 'lp', f0: 900, amp: 0.2, d: 0.006 }); return sat(o, 1.2); },
  snare: r => { const o = buf(0.4); osc(o, { f0: 330, f1: 186, ft: 0.012, d: 0.055, amp: 0.8 }); osc(o, { f0: 520, f1: 331, ft: 0.01, d: 0.03, amp: 0.4 }); nz(o, r, { f0: 5200, f1: 2600, ft: 0.07, q: 0.6, amp: 1.0, d: 0.075 }); nz(o, r, { type: 'hp', f0: 6000, amp: 0.3, d: 0.05 }); return sat(o, 1.6); },
  snaresoft: r => { const o = buf(0.35); osc(o, { f0: 260, f1: 190, ft: 0.01, d: 0.04, amp: 0.5 }); nz(o, r, { f0: 3300, q: 0.7, amp: 0.9, d: 0.06 }); return o; },
  clap: r => { const o = buf(0.42); for (const [t, a] of [[0, .6], [.011, .7], [.023, .8], [.034, 1]]) nz(o, r, { at: t, f0: 1700, q: 1.3, amp: a * 1.5, d: t === .034 ? 0.075 : 0.006 }); nz(o, r, { at: 0.03, type: 'hp', f0: 4500, amp: 0.2, d: 0.06 }); return sat(o, 1.3); },
  hat: r => { const o = buf(0.09); for (const f of [5230, 6870, 7790, 8410, 9970, 11310]) osc(o, { f0: f, wave: 'sq', amp: 0.13, d: 0.018, ph: r(), a: 0.0005 }); nz(o, r, { type: 'hp', f0: 8200, amp: 0.6, d: 0.018 }); return filt(o, 'hp', 7200); },
  hato: r => { const o = buf(0.5); for (const f of [5230, 6870, 7790, 8410, 9970, 11310]) osc(o, { f0: f, wave: 'sq', amp: 0.12, d: 0.1, ph: r(), a: 0.0005 }); nz(o, r, { type: 'hp', f0: 7600, amp: 0.55, d: 0.1 }); return filt(o, 'hp', 6800); },
  shaker: r => { const o = buf(0.16); nz(o, r, { f0: 7200, q: 0.9, amp: 1, a: 0.022, d: 0.022, rough: 0.5 }); return o; },
  riq: r => { const o = buf(0.4); modes(o, 0, 5900, [[1, 1, 1], [1.21, .8, .8], [1.37, .7, .9], [1.83, .5, .5]], 0.3, 0.07); modes(o, 0.013, 6300, [[1, 1, 1], [1.27, .7, .8]], 0.2, 0.09); nz(o, r, { type: 'hp', f0: 6500, amp: 0.4, d: 0.035 }); osc(o, { f0: 420, f1: 330, d: 0.02, amp: 0.4 }); return o; },
  zil: r => { const o = buf(1.4); modes(o, 0, 2140, [[1, .7, 1], [1.004, .6, .9], [2.39, 1, .6], [2.41, .7, .6], [3.87, .6, .35], [5.2, .3, .2]], 0.35, 0.33); nz(o, r, { type: 'hp', f0: 7000, amp: 0.2, d: 0.01 }); return o; },
  dum: r => { const o = buf(0.5); osc(o, { f0: 175, f1: 88, ft: 0.014, d: 0.12, amp: 1 }); osc(o, { f0: 250, f1: 141, ft: 0.02, d: 0.045, amp: 0.35 }); nz(o, r, { f0: 700, q: 1.2, amp: 0.5, d: 0.012 }); return sat(o, 1.3); },
  tek: r => { const o = buf(0.25); modes(o, 0, 640 * (0.99 + 0.02 * r()), [[1, .8, 1], [1.59, 1, .8], [2.14, .8, .6], [2.65, .6, .5], [3.6, .4, .3]], 0.5, 0.034); nz(o, r, { f0: 3800, q: 0.8, amp: 0.8, d: 0.012 }); return sat(o, 1.4); },
  ka: r => { const o = buf(0.2); modes(o, 0, 520 * (0.98 + 0.04 * r()), [[1, .8, 1], [1.59, .9, .7], [2.14, .5, .5]], 0.45, 0.022); nz(o, r, { f0: 2600, q: 0.9, amp: 0.6, d: 0.01 }); return o; },
  slap: r => { const o = buf(0.25); nz(o, r, { f0: 1900, q: 0.8, amp: 1.4, d: 0.028 }); modes(o, 0, 780, [[1, .8, 1], [1.7, .6, .7]], 0.5, 0.03); return sat(o, 1.5); },
  bdum: r => { const o = buf(0.9); osc(o, { f0: 105, f1: 66, ft: 0.03, d: 0.2 }); osc(o, { f0: 170, f1: 128, ft: 0.03, d: 0.08, amp: 0.3 }); nz(o, r, { f0: 1500, q: 0.8, amp: 0.3, a: 0.004, d: 0.1, rough: 0.8 }); nz(o, r, { f0: 380, q: 1, amp: 0.5, d: 0.015 }); return sat(o, 1.2); },
  btek: r => { const o = buf(0.4); modes(o, 0, 330, [[1, .8, 1], [1.59, .8, .8], [2.3, .7, .6]], 0.4, 0.05); nz(o, r, { f0: 2400, q: 0.7, amp: 0.5, d: 0.05, rough: 0.7 }); return o; },
  davul: r => { const o = buf(1.1); osc(o, { f0: 140, f1: 51, ft: 0.03, d: 0.24, hold: 0.02 }); osc(o, { f0: 230, f1: 97, ft: 0.03, d: 0.09, amp: 0.4 }); nz(o, r, { f0: 900, q: 0.8, amp: 0.8, d: 0.02 }); return sat(o, 2); },
  tom: r => { const o = buf(0.6); osc(o, { f0: 210, f1: 118, ft: 0.03, d: 0.13 }); nz(o, r, { f0: 1100, q: 0.7, amp: 0.45, d: 0.02 }); return sat(o, 1.4); },
  crash: r => { const o = buf(2.6); modes(o, 0, 3170, [[1, .5, .5], [1.34, .5, .6], [1.71, .5, .7], [2.13, .5, .6], [2.77, .4, .4]], 0.12, 0.5); nz(o, r, { type: 'hp', f0: 9000, f1: 4200, ft: 0.4, amp: 0.8, a: 0.002, d: 0.42 }); return filt(o, 'hp', 2600); },
  tick: r => { const o = buf(0.08); modes(o, 0, 2650, [[1, 1, 1], [1.62, .6, .6]], 0.6, 0.008); nz(o, r, { f0: 5200, q: 1.4, amp: 0.4, d: 0.004 }); return o; },
  clank: r => { const o = buf(1.6); modes(o, 0, 287, METAL, 0.35, 0.28); nz(o, r, { f0: 1700, amp: 0.5, d: 0.012 }); return echo(o, 0.013, 0.5); },
  anvil: r => { const o = buf(0.8); modes(o, 0, 1130, METAL, 0.3, 0.12); nz(o, r, { type: 'hp', f0: 3000, amp: 0.5, d: 0.012 }); return o; },
  boom: r => { const o = buf(3); osc(o, { f0: 92, f1: 34, ft: 0.18, d: 0.62, a: 0.004 }); nz(o, r, { type: 'lp', f0: 900, f1: 90, ft: 0.2, amp: 1.1, d: 0.35 }); return sat(o, 1.6); },
  riser: r => { const o = buf(3.4); nz(o, r, { f0: 260, f1: 7000, ft: 3.2, q: 1.8, amp: 1, a: 3.1, d: 0.05, dur: 3.4 }); for (let i = 0; i < o.length; i++) { const k = Math.min(1, i / (3.1 * SR)); o[i] *= k; } return o; },
  whale: r => { const o = buf(4.2); osc(o, { f0: 96, f1: 171, ft: 0.9, wave: 'tri', a: 0.7, hold: 0.9, d: 0.5, amp: 0.8, vib: 0.02, vr: 3.1 }); osc(o, { f0: 193, f1: 340, ft: 0.9, a: 0.9, hold: 0.6, d: 0.45, amp: 0.35, vib: 0.02, vr: 3.1 }); osc(o, { at: 1.7, f0: 310, f1: 150, ft: 0.5, a: 0.3, hold: 0.2, d: 0.4, amp: 0.4, vib: 0.015, vr: 4 }); return echo(o, 0.31, 0.45); },
  horn: r => { const o = buf(3.6); for (const [f, a] of [[1, .6], [1.004, .5], [1.5, .3], [2.003, .25]]) osc(o, { f0: 64 * f, f1: 65.4 * f, ft: 0.2, wave: 'saw', a: 0.25, hold: 1.5, d: 0.35, amp: a }); filt(o, 'lp', 160, 1.1, 620, 0.35); return sat(o, 1.6); },
};
export const DRUMS = Object.keys(DRUM);
const PEAK = 0.85;

// Grid note for an instrument (samples exist every few semitones; the player repitches the rest).
export const gridOf = (inst, m) => { const g = PADS[inst] ? 4 : INST[inst] ? INST[inst].grid : 1; return Math.round(m / g) * g; };
export const isPad = i => !!PADS[i];
export const isSampled = i => !!(PADS[i] || INST[i]);

/** key: 'drum/kick/0' or 'inst/qanun/62' -> {ch:[Float32Array], sr, loop} */
export function renderSample(key) {
  const [k, name, x] = key.split('/'), r = rng(hash(key));
  if (k === 'drum') { const o = DRUM[name](r); return { ch: [norm(tidy(o), PEAK)], sr: SR, loop: false }; }
  if (PADS[name]) return { ch: pad(name, +x, r), sr: PSR, loop: true };
  const I = INST[name], o = I.f(+x, SR, r); return { ch: I.st ? norm(o, 0.8) : [o], sr: SR, loop: false };
}
/** Stereo reverb impulse: predelay, sparse early reflections, then a tail whose highs die first (a big wet cave). */
export function renderImpulse(sr, seconds = 2.4) {
  const r = rng(90210), n = Math.floor(sr * seconds), out = [];
  for (let c = 0; c < 2; c++) {
    const o = new Float32Array(n), pre = Math.floor(sr * 0.016); let y = 0, z = 0;
    for (let i = pre; i < n; i++) { const t = (i - pre) / sr, cut = 0.08 + 0.62 * Math.exp(-t / 0.35), e = Math.exp(-t * 6.0 / seconds) * Math.min(1, t / 0.03); y += ((r() * 2 - 1) - y) * cut; z += (y - z) * 0.012; o[i] = (y - z) * e; }
    for (let k = 0; k < 9; k++) o[Math.floor(sr * (0.011 + 0.0085 * k + 0.006 * r()))] += (r() < 0.5 ? -1 : 1) * 0.55 * Math.exp(-k * 0.28);
    const f = Math.floor(sr * 0.1); for (let i = 0; i < f; i++) o[n - 1 - i] *= i / f; out.push(o);
  }
  return out;
}
export function renderNoise() { const r = rng(777), o = buf(2), x = Math.floor(0.05 * SR); for (let i = 0; i < o.length; i++) o[i] = r() * 2 - 1; for (let i = 0; i < x; i++) { const k = i / x; o[i] = o[i] * Math.sqrt(k) + o[o.length - x + i] * Math.sqrt(1 - k); } return o.subarray(0, o.length - x).slice(); }
