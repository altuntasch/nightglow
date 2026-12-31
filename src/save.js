// Progress: kept in this browser, and mirrored to the viewer's private cloud document when the page offers one,
// so a game started on the phone continues on the PC. The further voyage always wins.
// second-voyage bosses got new bodies and names; the log and the kill counts move over
import { ALL_WEAPONS, UPGRADES } from './data.js'; import { valid } from './night.js';
const RENAMED = { kumana: 'kumakrebi', yosunkral: 'gececicegi', firtinagozu: 'firtinakusu', camikizler: 'camada', pasejderi: 'basusta', kulsarmali: 'ocaksirti', hayaletmuhafiz: 'incimana' };
const KEY = 'yakamoz.save.v1';
export const fresh = () => ({ v: 1, eco: 2, t: 0, started: false, difficulty: 'klasik', unlocked: 1, u2: 41, u3: 81, u4: 121, u5: 161, current: 1, stars: {}, best: {}, shards: 0, up: {}, perks: {}, choices: {}, seen: {}, kills: {}, done: {}, endings: [], endless: { wave: 0, score: 0 }, lives: [], wiped: 0, weapon: ['igne', 'igne'], wl: [1, 1], twin: [false, false], score: 0, ach: {}, tot: {}, log: {}, night: { day: 0, wave: 0, score: 0, boss: 0, last: 0, streak: 0, hist: [], run: null, drun: null }, yard: { own: {}, paint: '', trail: '', fire: '' }, gift: { day: 0, n: 0 } });
// night: the record of tonight's daily night (wave, score, bosses already paid), days in a row, the last ten days and the two nights that can be gone on with
export const KEEP = ['best', 'endings', 'seen', 'kills', 'endless', 'ach', 'tot', 'night', 'yard', 'gift']; // what a new game leaves alone
// each voyage opens on its own: k = the save field, a..b = its levels
export const VOY = [{ k: 'unlocked', a: 1, b: 40 }, { k: 'u2', a: 41, b: 80 }, { k: 'u3', a: 81, b: 120 }, { k: 'u4', a: 121, b: 160 }, { k: 'u5', a: 161, b: 200 }];
export const voyOf = n => VOY.find(v => n <= v.b) || VOY[VOY.length - 1], isOpen = (s, n) => n <= s[voyOf(n).k];
export function advance(s, n) { const v = voyOf(n), i = VOY.indexOf(v); s[v.k] = Math.max(s[v.k], Math.min(v.b, n + 1)); s.current = n === v.b && VOY[i + 1] ? s[VOY[i + 1].k] : s[v.k]; }
export const defaults = { music: .7, sfx: .8, lang: 'auto', quality: 'auto', shake: 1, autofire: null, haptics: true, fps: false };
export function clean(raw) { // any damaged or missing field falls back to a safe value
  const old = !(raw && raw.eco), f = fresh(), s = { ...f, ...(raw && typeof raw === 'object' ? raw : {}) }; for (const k in f) if (s[k] === null || typeof s[k] !== typeof f[k] || Array.isArray(s[k]) !== Array.isArray(f[k])) s[k] = f[k];
  s.unlocked = Math.min(40, Math.max(1, s.unlocked | 0)); s.u2 = Math.min(80, Math.max(41, s.u2 | 0)); s.u3 = Math.min(120, Math.max(81, s.u3 | 0)); s.u4 = Math.min(160, Math.max(121, s.u4 | 0)); s.u5 = Math.min(200, Math.max(161, s.u5 | 0)); s.current = Math.min(200, Math.max(1, s.current | 0)); // u2: how far the second voyage (41..80) is open
  for (const k in RENAMED) for (const m of ['seen', 'kills']) if (s[m][k] !== undefined) { s[m] = { ...s[m], [RENAMED[k]]: Math.max(s[m][RENAMED[k]] || 0, +s[m][k] || 0) }; delete s[m][k]; }
  s.shards = Math.max(0, Math.floor(s.shards) || 0); if (!['hikaye', 'klasik', 'usta'].includes(s.difficulty)) s.difficulty = 'klasik'; for (const i of [0, 1]) { if (!ALL_WEAPONS.includes(s.weapon[i])) s.weapon[i] = 'igne'; s.wl[i] = Math.min(4, Math.max(1, s.wl[i] | 0)); }
  if (s.scene !== undefined && !(Number.isInteger(s.scene) && s.scene >= 5 && s.scene <= 200 && s.scene % 5 === 0)) delete s.scene; s.lives = s.lives.slice(0, 2).map(v => Math.min(9, Math.max(0, v | 0))); s.endless = { wave: Math.max(0, s.endless.wave | 0), score: Math.max(0, +s.endless.score || 0) }; for (const k in s.up) { const u = UPGRADES.find(x => x.id === k); s.up[k] = Math.min(u ? u.max : 5, Math.max(0, (s.up[k] | 0) * (old && (k === 'ates' || k === 'pusu') ? 2 : 1))); } for (const m of ['ach', 'tot', 'log']) s[m] = Object.fromEntries(Object.entries(s[m]).filter(([, v]) => Number.isFinite(v) && v > 0)); 
  const n = s.night, N = f.night, int = v => Number.isFinite(+v) ? Math.max(0, Math.floor(+v)) : 0; s.night = { ...N, hist: (Array.isArray(n.hist) ? n.hist : []).filter(h => Array.isArray(h) && h.length === 3 && h.every(Number.isFinite)).slice(-10), run: valid(n.run) ? n.run : null, drun: valid(n.drun) ? n.drun : null }; for (const k of ['day', 'wave', 'score', 'boss', 'last', 'streak']) s.night[k] = int(n[k]);
  const y = s.yard; s.yard = { own: Object.fromEntries(Object.keys(y.own && typeof y.own === 'object' ? y.own : {}).map(k => [k, 1])), paint: String(y.paint || ''), trail: String(y.trail || ''), fire: String(y.fire || '') }; s.gift = { day: int(s.gift.day), n: int(s.gift.n) }; return s;
}
/** two devices: whichever voyage wins, nothing collected on the other one is lost */
export function fold(a, b) {
  a.yard.own = { ...b.yard.own, ...a.yard.own }; if (b.gift.n > a.gift.n) a.gift = { ...b.gift }; a.gift.day = Math.max(a.gift.day, b.gift.day); a.ach = { ...b.ach, ...a.ach }; for (const k of ['wave', 'score']) a.endless[k] = Math.max(a.endless[k], b.endless[k]);
  const p = a.night, q = b.night; if (q.day > p.day) for (const k of ['day', 'wave', 'score', 'boss']) p[k] = q[k]; else if (q.day === p.day) for (const k of ['wave', 'score', 'boss']) p[k] = Math.max(p[k], q[k]); if (q.last > p.last || q.last === p.last && q.streak > p.streak) { p.last = q.last; p.streak = q.streak; } const H = new Map(); for (const h of [...q.hist, ...p.hist]) { const o = H.get(h[0]); if (!o || h[1] > o[1]) H.set(h[0], h); } p.hist = [...H.values()].sort((x, y) => x[0] - y[0]).slice(-10); return a;
}
let cloud = null, timer = 0;
export function load() { try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r && r.save && r.save.v === 1) { const t = { ...defaults, lang: 'tr', ...r.settings }; if (t.quality !== 'auto' && ![0, 1, 2, 3].includes(t.quality)) t.quality = 'auto'; for (const k of ['music', 'sfx', 'shake']) if (!(t[k] >= 0 && t[k] <= 1)) t[k] = defaults[k]; return { save: clean(r.save), settings: t }; } } catch {} return { save: fresh(), settings: { ...defaults } }; }
export function store(save, settings, touch = true) { if (touch) save.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify({ save, settings })); } catch {} if (cloud && touch) { clearTimeout(timer); timer = setTimeout(push, 1500, save); } }
let busy = false, again = null;
async function push(save) { if (busy) { again = save; return; } busy = true; try { await cloud.set({ json: JSON.stringify(save), t: save.t }); } catch {} busy = false; if (again) { const s = again; again = null; push(s); } }
const rank = s => (s.unlocked + s.u2 - 41 + (s.u3 || 81) - 81 + (s.u4 || 121) - 121 + (s.u5 || 161) - 161) * 10 + s.endings.length * 1000;
export async function connect(local, offer) { // offer(save) returns true once the game could take the cloud copy; it is offered again until then
  try {
    if (!window.claude || !window.claude.use) return; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    const ref = db.collection('data/users/' + id).doc('yakamoz'), snap = await ref.get(); if (!snap.exists && snap.metadata && snap.metadata.fromCache) return; let far = null; if (snap.exists) { const d = snap.data(); try { const q = JSON.parse(d.json); if (q && q.v === 1) far = clean(q); } catch {} }
    const mine = local(), t0 = far ? far.t : 0; if (far) { fold(mine, far); fold(far, mine); } const ahead = m => m.wiped > t0 || rank(m) > rank(far) || rank(m) === rank(far) && m.t >= t0; if (!far || ahead(mine)) { cloud = ref; if (mine.t > t0 && mine.started) push(mine); return; }
    const tryIt = () => { const now = local(); fold(far, now); if (ahead(now)) { cloud = ref; push(now); return; } if (offer(far)) cloud = ref; else setTimeout(tryIt, 2000); }; tryIt();
  } catch {}
}
