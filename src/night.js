// The endless night, a run that is never the same twice. Everything comes from one number, the seed: places, waves, bosses, the
// powers on offer. The same seed always gives the same night, so the calendar day can be a seed ("Günün Gecesi"): a new night every
// day, for everyone alike, without an update. Pure simulation: no DOM, no three.js. sim.js calls the functions at the bottom.
import { LEVELS } from './levels.js'; import { WEAPONS, NEW_WEAPONS, BUFFS } from './data.js';
const mul = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/** a generator of its own for every (seed, place, purpose), so nothing depends on what was drawn before */
const at = (seed, i, salt) => { let h = seed >>> 0; for (const v of [i, salt]) { h = Math.imul(h ^ v + 0x9E3779B9, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16; } const r = mul(h); r(); return r; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, one = (r, a) => a[Math.floor(r() * a.length)];

// ---------- what a run is made of ----------
// Waves are borrowed from the 200 levels, so every place keeps its own cast; order, movement and flight paths are dealt anew.
const FORM = [], SPEC = [], MODS = [], BOSSES = LEVELS.filter(l => l.boss).map(l => ({ id: l.boss, sector: l.sector, mods: l.mods || {}, final: l.n % 40 === 0, mira: l.mira }));
for (const l of LEVELS) if (l.kind === 'normal') { const c = l.sector; (MODS[c] = MODS[c] || []).push(l.mods || {}); for (const w of l.waves) (w.grid && !w.giant && !w.run && !w.rush ? (FORM[c] = FORM[c] || []) : (SPEC[c] = SPEC[c] || [])).push(w); }
const size = w => w.grid.join('').replace(/\./g, '').length, BONUS_PATHS = ['arc', 'heart', 'weave', 'ring', 'star', 'tide', 'shell', 'dive'];
const PATHS = ['loop', 'side', 'wave', 'spiral', 'cross', 'eight', 'hook', 'fountain', 'screw', 'drop'], MOTION = [null, null, 'wave', 'shear', 'orbit', 'march', 'twin', 'clock', 'pages', 'pendulum', 'tick'];

/** the mood of a stretch of the night; k = 0..1 how deep */
export const TWISTS = [
  { id: 'taslar', name: 'Taş yağmuru', mods: k => ({ rocks: { every: 3 - k * 1.3, min: .7, max: 1.6, spd: 5 + k * 2 } }) }, { id: 'ruzgar', name: 'Sert rüzgâr', mods: k => ({ wind: { force: 3.4 + k * 2, freq: .5 } }) },
  { id: 'sis', name: 'Sis bastı', mods: k => ({ dark: .5 + k * .3 }) }, { id: 'sutun', name: 'Işık sütunları', mods: k => ({ lasers: { every: 5.8 - k * 1.6, n: 1 + (k > .5 ? 1 : 0) } }) }, { id: 'koro', name: 'Koro', mods: k => ({ chorus: 7.5 - k * 2 }) },
  { id: 'ayna', name: 'Aynalı kıyı', mods: () => ({ mirror: 1 }) }, { id: 'isildak', name: 'Işıldaklar', mods: k => ({ search: { n: k > .5 ? 2 : 1 } }) }, { id: 'golge', name: 'Gölgen peşinde', mods: () => ({ shadow: { delay: 3 } }) },
  { id: 'dur', name: 'Zaman takılıyor', mods: k => ({ halt: { every: 7.5 - k, len: 1.2 } }) }, { id: 'altin', name: 'Altın saat', gold: 2, mods: () => ({}) }, { id: 'sakin', name: 'Sakin su', mods: () => ({}) },
];

/** the rule of the day: one thing that is different tonight, in both directions */
export const RULES = [
  { id: 'cam', icon: 'firtina', name: 'Camdan gemi', text: 'Tek gemin var, ateşin iki kat güçlü.', lives: 1, dmg: 2 },
  { id: 'iri', icon: 'boss', name: 'İriler gecesi', text: 'Düşmanlar iri ve dayanıklı, bıraktıkları da bol.', big: 1.4, hp: 1.55, gold: 1.8 },
  { id: 'hizli', icon: 'hiz', name: 'Hızlı gece', text: 'Mermiler de düşmanlar da hızlı. Puan bir buçuk kat.', bspd: 1.2, pace: 1.25, score: 1.5 },
  { id: 'simsek', icon: 'simsek', name: 'Şimşek gecesi', text: 'Bu gece yalnız Şimşek var, ikinci kademeden başlar.', weapon: 'simsek', wl: 2 },
  { id: 'hilal', icon: 'hilal', name: 'Hilal gecesi', text: 'Bu gece yalnız Hilal var, ikinci kademeden başlar.', weapon: 'hilal', wl: 2 },
  { id: 'fisek', icon: 'fisek', name: 'Bayram gecesi', text: 'Bu gece yalnız Havai fişek var, ikinci kademeden başlar.', weapon: 'fisek', wl: 2 },
  { id: 'isin', icon: 'isin', name: 'Güneşi ödünç aldık', text: 'Bu gece yalnız Güneş ışını var, ikinci kademeden başlar.', weapon: 'isin', wl: 2 },
  { id: 'bereket', icon: 'altin', name: 'Bereketli gece', text: 'Yıldız kırıkları iki kat, düşmanlar biraz dayanıklı.', gold: 2, hp: 1.15 },
  { id: 'patlama', icon: 'nova', name: 'Işık gecesi', text: 'Işık patlaması üç kat hızlı dolar.', energy: 3 },
  { id: 'kor', icon: 'sakin', name: 'Kör gece', text: 'Yalnız fenerinin aydınlattığı yeri görürsün.', mods: { dark: .8 }, hp: .85 },
  { id: 'firtina', icon: 'dalga', name: 'Fırtınalı gece', text: 'Rüzgâr hiç dinmez, sen de fazladan iki kalkanla başlarsın.', mods: { wind: { force: 5, freq: .6 } }, shield: 2 },
  { id: 'ikiz', icon: 'cift', name: 'İki fener', text: 'İkiz gemin her dalgada geri gelir.', twin: 1, hp: 1.2 },
  { id: 'dostlar', icon: 'kanat', name: 'Yalnız değilsin', text: 'İki küçük dost bütün gece yanında uçar.', allies: 2 },
  { id: 'kalkansiz', icon: 'kalkan', name: 'Kalkansız gece', text: 'Kalkan yok ama bir gemin fazla. Ateşin yarı yarıya daha güçlü.', lives: 4, noShield: 1, dmg: 1.5 },
  { id: 'comert', icon: 'sans', name: 'Cömert gece', text: 'Her dalgadan sonra bir güç seçersin. Düşmanlar da boş durmaz.', every: 1, hp: 1.25 },
  { id: 'barut', icon: 'zincir', name: 'Barut gecesi', text: 'Vurduğun her düşman patlar.', barut: 1, hp: 1.15 },
  { id: 'agir', icon: 'yavas', name: 'Ağır gece', text: 'Düşman mermileri çok yavaş ama çok fazla.', bspd: .66, fire: 1.9 },
  { id: 'ayna', icon: 'ayna', name: 'Aynalı gece', text: 'Mermiler kenarlardan geri döner. Puan bir buçuk kat.', mods: { mirror: 1 }, score: 1.5 },
  { id: 'golge', icon: 'dash', name: 'Gölgeli gece', text: 'Gölgen peşinde, durma. Üç kalkanla başlarsın, yıldız kırıkları bir buçuk kat.', shield: 3, dmg: 1.3, mods: { shadow: { delay: 4.2 } }, gold: 1.5 },
  { id: 'bosslar', icon: 'boss', name: 'Devler geçidi', text: 'Her üç dalgada bir boss.', steps: ['form', 'spec', 'boss'], offers: [0, 1, 2] },
];
export const ruleOf = id => RULES.find(r => r.id === id) || null;

/** powers to pick from. r: 0 common, 1 rare, 2 precious. g: a = fire, d = hull, l = light. up = one more step of a workshop part */
export const PICKS = [
  { id: 'keskin', icon: 'ates', r: 0, g: 'a', max: 6, name: 'Keskin ışık', text: 'Ateşin %20 güçlenir.' }, { id: 'tetik', icon: 'guc', r: 0, g: 'a', max: 4, name: 'Hızlı tetik', text: '%12 daha sık ateş edersin.' },
  { id: 'vurus', icon: 'star', r: 0, g: 'a', max: 3, name: 'Şanslı vuruş', text: 'Her on atıştan biri üç kat vurur.' }, { id: 'delici', icon: 'mizrak', r: 1, g: 'a', max: 2, name: 'Delici uç', text: 'Mermilerin bir düşman daha deler.' },
  { id: 'kanat', icon: 'kanat', r: 0, g: 'a', max: 3, up: 'kanat', name: 'Kanat topları', text: 'İki yandan kendiliğinden hedef bulan ateş.' }, { id: 'barut', icon: 'zincir', r: 0, g: 'a', max: 3, name: 'Barut', text: 'Vurduğun düşman bazen patlar, yanındakini de yakar.' },
  { id: 'kivilcim', icon: 'simsek', r: 0, g: 'a', max: 3, name: 'Kıvılcım', text: 'Vuruşların bazen yandaki düşmana sıçrar.' }, { id: 'kilpayi', icon: 'ayna', r: 0, g: 'a', max: 2, name: 'Kıl payı', text: 'Sıyırdığın her mermi, hedefini bulan bir ateşe döner.' },
  { id: 'nefes', icon: 'can', r: 0, g: 'a', max: 1, name: 'Son nefes', text: 'Son gemindeyken ateşin %60 güçlenir.' }, { id: 'saglam', icon: 'kalkan', r: 0, g: 'a', max: 2, name: 'Sağlam kabuk', text: 'Kalkanın varken ateşin %25 güçlenir.' },
  { id: 'kizisma', icon: 'kombo', r: 1, g: 'a', max: 2, name: 'Kızışma', text: 'Serin uzadıkça ateşin de güçlenir.' }, { id: 'namlu', icon: 'isik', r: 1, g: 'a', max: 1, name: 'Zengin namlu', text: 'Bu gece topladığın her 100 yıldız kırığı ateşini %4 güçlendirir.' },
  { id: 'koca', icon: 'fisek', r: 0, g: 'a', max: 2, name: 'Koca mermi', text: 'Mermilerin büyür, vuruşu %10 artar.' }, { id: 'avci', icon: 'boss', r: 0, g: 'a', max: 3, name: 'Dev avcısı', text: 'Dev düşmanlara ve bosslara %25 fazla vurursun.' },
  { id: 'dost', icon: 'gudum', r: 1, g: 'a', max: 2, name: 'Küçük dost', text: 'Yanında uçan biri ateşiyle yardım eder.' }, { id: 'erken', icon: 'sure', r: 2, g: 'a', max: 1, name: 'Erken ışık', text: 'Her dalgaya süreli bir bonusla başlarsın.' },
  { id: 'usta', icon: 'igne', r: 2, g: 'a', max: 1, name: 'Usta eli', text: 'Silahın son kademeye çıkar, gemi kaybedince düşmez.' }, { id: 'cam', icon: 'firtina', r: 2, g: 'a', max: 1, name: 'Camdan gövde', text: 'Ateşin %80 güçlenir ama bir daha kalkan takamazsın.' },
  { id: 'cift2', icon: 'kalkan', r: 0, g: 'd', max: 9, name: 'Çift kalkan', text: 'Hemen iki kalkan kazanırsın.' }, { id: 'gemi', icon: 'can', r: 1, g: 'd', max: 9, name: 'Yedek gemi', text: 'Bir gemi daha.' },
  { id: 'onarim', icon: 'onarim', r: 1, g: 'd', max: 3, up: 'onarim', name: 'Onarım', text: 'Bir süre darbe almazsan kalkanın yenilenir.' }, { id: 'ikiz', icon: 'cift', r: 1, g: 'd', max: 1, name: 'İkiz gemi', text: 'İkiz gemin gelir. Kaybedersen her bosstan sonra döner.' },
  { id: 'anka', icon: 'nova', r: 2, g: 'd', max: 1, name: 'Küllerinden', text: 'Son gemini kaybedince bir kez geri dönersin.' }, { id: 'agir', icon: 'yavas', r: 1, g: 'd', max: 3, name: 'Ağır hava', text: 'Düşman mermileri %8 yavaşlar.' },
  { id: 'iz', icon: 'dash', r: 1, g: 'd', max: 1, name: 'Kaçış izi', text: 'Hızlı kaçış, çevrendeki mermileri siler.' }, { id: 'yoldas', icon: 'kure', r: 1, g: 'd', max: 3, name: 'Yoldaş yıldız', text: 'Çevrende dönen bir küre mermileri durdurur.' },
  { id: 'darbe', icon: 'darbe', r: 0, g: 'd', max: 3, up: 'darbe', name: 'Kaçış darbesi', text: 'Hızlı kaçışla içinden geçtiğin düşman ezilir.' }, { id: 'motor', icon: 'hiz', r: 0, g: 'd', max: 3, up: 'hiz', name: 'Motor', text: 'Gemi hızlanır, kaçış daha çabuk dolar.' },
  { id: 'nova', icon: 'nova', r: 1, g: 'l', max: 3, up: 'nova', name: 'Işık patlaması', text: 'Hemen bir patlama kazanırsın, enerjisi de çabuk dolar.' }, { id: 'miknatis', icon: 'miknatis', r: 0, g: 'l', max: 3, up: 'miknatis', name: 'Mıknatıs', text: 'Yıldız kırıkları sana daha uzaktan gelir.' },
  { id: 'comert', icon: 'altin', r: 0, g: 'l', max: 2, name: 'Bol kırık', text: 'Topladığın yıldız kırıkları %50 artar.' }, { id: 'sans', icon: 'sans', r: 0, g: 'l', max: 3, up: 'sans', name: 'Şans', text: 'Daha çok silah ve kalkan düşer.' },
  { id: 'acgoz', icon: 'altin', r: 1, g: 'l', max: 1, name: 'Aç gözlü', text: 'Kırıklar iki kat olur, düşmanlar %25 dayanıklı.' },
];
export const pickOf = id => PICKS.find(p => p.id === id);

// ---------- the plan: which place, boss and mood each stretch gets ----------
const STEPS = ['form', 'spec', 'form', 'form2', 'elite', 'boss'], OFFERS = [1, 3, 5]; // six waves to a stretch, a choice after the 2nd, 4th and the boss
const steps = R => (R && R.steps) || STEPS, offers = R => (R && R.offers) || OFFERS;
export const where = (i, R) => { const n = steps(R).length; return { act: Math.floor(i / n), step: i % n, len: n, kind: steps(R)[i % n] }; };
/** draws without repeating: nothing comes back within `gap` turns */
function deal(r, n, count, gap, ok = () => true) { const out = []; for (let k = 0; k < count; k++) { let v, g = 0; do v = Math.floor(r() * n); while ((out.slice(-gap).includes(v) || !ok(v, k)) && g++ < 400); out.push(v); } return out; }
const plans = new Map();
function plan(seed, day) {
  const key = seed + '/' + (day || 0); let P = plans.get(key); if (P) return P; if (plans.size > 20) plans.clear(); const N = 40, D = day ? today(day) : null;
  P = { sectors: deal(at(seed, 1, 11), 40, N, 12, (v, k) => k > 0 || v < 24), bosses: deal(at(seed, 2, 12), 40, N, 14, (v, k) => { const b = BOSSES[v]; return k > 3 || !b.final && (k > 1 || b.sector < (k ? 26 : 13)); }), twists: deal(at(seed, 3, 13), TWISTS.length, N, 3) };
  if (D) for (const [L, v] of [[P.sectors, D.sector], [P.bosses, D.boss]]) { const j = L.indexOf(v, 1); if (j > 0 && j < 13) L[j] = L[0]; L[0] = v; } plans.set(key, P); return P;
}
export function act(seed, a, day) { const P = plan(seed, day), k = a % 40; return { sector: P.sectors[k], boss: BOSSES[P.bosses[k]], twist: a ? TWISTS[P.twists[k]] : TWISTS[TWISTS.length - 1] }; }

const flip = g => g.map(r => [...r].reverse().join(''));
/** wave i of the night, and how hard it is */
export function nightWave(seed, i, R, day) {
  const W = where(i, R), A = act(seed, W.act, day), r = at(seed, i, 21), k = Math.min(1, i / 36), c = A.sector, own = one(at(seed, W.act, 22), MODS[c]) || {}, HP = Math.pow(1.07, Math.min(i, 12)) * Math.pow(1.115, Math.max(0, i - 12));
  const mods = { ...(W.act ? own : { tint: own.tint }), ...A.twist.mods(k), ...((R && R.mods) || {}) }; if (R && R.mods && R.mods.dark) mods.dark = R.mods.dark; if (W.kind === 'boss') for (const q of Object.keys(mods)) if (q !== 'tint') delete mods[q];
  const def = { sector: c, late: [82, 124, 166][Math.min(2, W.act)], hp: .8 * HP * ((R && R.hp) || 1), bspd: Math.min(1.5, .8 + i * .016) * ((R && R.bspd) || 1), fire: Math.min(2.4, .6 + i * .04) * ((R && R.fire) || 1), diveEvery: 1.9 - k * 1.1, maxDive: 2 + Math.round(k * 7), entryFire: .05 + k * .13, pack: .3 + k * .3, slotFire: .25 + k * .15, eelFire: 1.8 - k * .6, tractor: .3, early: 10 + Math.min(18, i), pace: (R && R.pace) || 1, diveSpeed: (R && R.pace) || 1, boss: null, mira: 0, mods, bossK: 1 };
  if (W.kind === 'boss') { const b = A.boss, ref = Math.min(2000, 600 + 80 * b.sector); def.boss = b.id; def.mira = b.mira ? 1 : 0; def.mods = { tint: mods.tint, ...b.mods, ...((R && R.mods) || {}) }; def.bossAim = 430 * Math.pow(1.75, Math.min(i, 29) / 6 - .83) * Math.pow(1.2, Math.max(0, i - 29) / 6) * ((R && R.hp) || 1); def.bossRef = ref * (b.id === 'kumakrebi' ? 1.35 : 1); return { def, wave: { boss: b.id } }; }
  const forms = FORM[c].filter(w => size(w) <= 18 + i * 1.6), pool = forms.length > 2 ? forms : FORM[c].slice().sort((a, b) => size(a) - size(b)).slice(0, 4), dealForm = () => {
    const w0 = one(r, pool), w = { ...w0, grid: r() < .5 ? flip(w0.grid) : w0.grid }; delete w.entries; w.paths = []; while (w.paths.length < 4) { const q = one(r, PATHS); if (!w.paths.includes(q)) w.paths.push(q); }
    if (r() < .6) w.motion = one(r, MOTION); if (!w.motion) delete w.motion; if (w.eel && i < 6) delete w.eel; if (w.carrier === undefined && r() < .35) w.carrier = 7; delete w.carrierKind; return w; };
  if (W.kind === 'spec' || W.kind === 'form2' && r() < .45) {
    const S = SPEC[c] || []; if (r() < .22 || !S.length) { const T = [...new Set(FORM[c].flatMap(w => [...w.grid.join('')]))].filter(x => 'ZVSKMTPA'.includes(x)), L = { Z: 'zerre', V: 'vatoz', S: 'yildiz', K: 'kalamar', M: 'medusa', T: 'turna', P: 'ucak', A: 'yarasa' }, ty = () => L[one(r, T.length ? T : ['Z'])]; return { def, wave: { bonus: [{ t: .3, type: ty(), path: one(r, BONUS_PATHS), n: 9, both: true, spd: 16 + k * 4 }, { t: 5, type: ty(), path: one(r, BONUS_PATHS), n: 7, both: true, spd: 15 + k * 4, gap: .22 }] } }; }
    return { def, wave: { ...one(r, S) } };
  }
  const wave = dealForm(); if (W.kind !== 'form') wave.elite = true; return { def, wave };
}

/** three powers to choose from; the first is always about fire, so a run never starves. n: how often it was dealt again */
export function offer(s, n = 0) {
  const N = s.night, R = N.rule, r = at(N.seed, N.i * 8 + n, 31), a = Math.floor(N.i / 6), out = [], free = p => (N.pw[p.id] || 0) < p.max && !(p.up && s.u(p.up) >= 3) && !(['cift2', 'onarim', 'saglam'].includes(p.id) && (N.pw.cam || R && R.noShield)) && !(p.id === 'cam' && R && (R.noShield || R.id === 'cam')) && !(p.id === 'ikiz' && (R && R.twin || s.u('cift'))) && !(p.id === 'gemi' && s.players[0].lives >= 9) && !(p.id === 'barut' && R && R.barut) && !(p.id === 'usta' && R && R.weapon && false);
  const weight = p => [10, 4 + a * .8, 1 + a * .5][p.r] * (N.pw[p.id] ? 1.25 : 1) * (N.wasBoss && p.r ? 2.2 : 1);
  for (let k = 0; k < 3; k++) { const L = PICKS.filter(p => free(p) && !out.includes(p) && (k ? k === 1 ? p.g !== 'a' : true : p.g === 'a')), pool = L.length ? L : PICKS.filter(p => free(p) && !out.includes(p)); if (!pool.length) break; let w = r() * pool.reduce((q, p) => q + weight(p), 0), v = pool[0]; for (const p of pool) { w -= weight(p); v = p; if (w <= 0) break; } out.push(v); }
  return out.sort((p, q) => PICKS.indexOf(p) * 7 % 11 - PICKS.indexOf(q) * 7 % 11).map(p => p.id);
}
/** the night opens with a choice of three weapons */
export function arms(s, n = 0) { const N = s.night, r = at(N.seed, n, 41), L = [...WEAPONS, 'simsek', 'hilal'], out = []; while (out.length < 3) { const w = one(r, L); if (!out.includes(w)) out.push(w); } return out; }

// ---------- the day ----------
const EPOCH = 20780; // counted from here so that the no-repeat rule gives the same answer on every device
export const dayOf = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const runs = {}; // what each day got, dealt once from the first day on
function series(name, n, gap, salt, day, ok) { const q = runs[name] || (runs[name] = { r: mul(salt), a: [] }); day = Math.max(0, Math.min(20000, day - EPOCH)); while (q.a.length <= day) { let v; do v = Math.floor(q.r() * n); while (q.a.slice(-gap).includes(v) || ok && !ok(v, q.a.length)); q.a.push(v); } return q.a[day]; }
const ruleAt = d => series('rule', RULES.length, 10, 7717, d), placeAt = d => series('sector', 40, 12, 9311, d);
function met(v, k) { const B = runs.boss.a, r = ruleAt(EPOCH + k), s = placeAt(EPOCH + k); for (let j = Math.max(0, k - 366); j < k; j++) if (B[j] === v && ruleAt(EPOCH + j) === r && placeAt(EPOCH + j) === s) return true; return false; }
/** the night of a calendar day: its rule, its first place and its first boss have not been seen in the last ten days,
    and the three do not meet again within a year */
export function today(day) {
  return { day, seed: Math.imul(day, 0x9E3779B1) >>> 0, rule: RULES[ruleAt(day)], sector: placeAt(day), boss: series('boss', 40, 12, 4409, day, (v, k) => !BOSSES[v].final && BOSSES[v].sector < 26 && !met(v, k)) };
}
/** light for the first, second and third boss of the day, paid once */
export const GOALS = [100, 200, 350];

// ---------- hooks for the simulation ----------
export const ENDLESS = { n: 0, endless: true, night: true, kind: 'normal', name: 'Sonsuz Gece', sector: 0, waves: [], mods: {}, hp: 1, bspd: .9, late: 82 };
export const has = (s, k) => s.night ? s.night.pw[k] || 0 : 0;
/** o: {seed, day, rule}, or a snapshot of an earlier moment */
export function open(s, def) {
  const o = def.run || {}, R = ruleOf(o.rule); s.night = { seed: o.seed >>> 0, day: o.day || 0, rule: R, i: 0, pw: {}, list: [], bosses: 0, again: 1, armed: false, anka: 0, wasBoss: false, dealt: 0 };
  if (R) for (const p of s.players) { if (R.lives) p.lives = R.lives; if (R.shield) p.shield += R.shield; if (R.weapon) { p.weapon = R.weapon; p.wl = R.wl || 1; } if (R.twin) p.twin = true; }
  if (R && R.weapon) s.night.armed = true; def = { ...def, waves: [] }; if (o.snap) restore(s, o.snap); lay(s, def); def.name = R ? R.name : def.name; if (R && R.allies) befriend(s, R.allies); return def;
}
function lay(s, def) { const N = s.night, q = nightWave(N.seed, N.i, N.rule, N.day); Object.assign(def, q.def); def.waves.length = N.i; def.waves[N.i] = q.wave; if (has(s, 'acgoz')) def.hp *= 1.25; s.mods = def.mods; }
function befriend(s, n) { for (let i = 0; i < n; i++) (s.allies || (s.allies = [])).push({ [s.allies.length % 2 ? 'den' : 'pus']: 1, x: s.allies.length % 2 ? 6 : -6, y: s.visBot - 4, t: i * 1.3, bank: 0, fire: 1 + i * .4 }); }
/** the way is clear: either a choice or the next wave */
export function next(s) {
  const N = s.night, W = where(N.i, N.rule);
  if (!N.armed) { deal3(s, 'arms'); return; } if (N.due) { deal3(s, 'power'); return; }
  lay(s, s.def); s.state = 'play'; s.stateT = 0; if (N.rule && N.rule.twin) for (const p of s.players) if (p.alive) p.twin = true;
  if (W.step === 0 || N.fresh === undefined) { N.fresh = 0; const A = act(N.seed, W.act, N.day); s.ev('act', { act: W.act, sector: A.sector, twist: W.act ? A.twist.name : '', boss: A.boss.id }); }
  if (s.def.boss && !bare(s)) for (const p of s.players) p.shield = Math.max(p.shield, 1); s.startWave(N.i); s.ev('wave', { i: N.i, n: N.i + 1 }); if (has(s, 'erken')) for (const p of s.players) if (p.alive) { const b = BUFFS.filter(q => s.def.late >= q.from); const v = b[Math.floor(s.rand() * b.length)]; p.buff[v.id] = p['max_' + v.id] = v.t * .8; }
}
function deal3(s, kind) { const N = s.night; N.kind = kind; s.state = 'offer'; s.stateT = 0; s.ev('offer', { kind, list: kind === 'arms' ? arms(s, N.dealt) : offer(s, N.dealt), again: N.again }); }
export function again(s) { const N = s.night; if (!N || N.again <= 0 || s.state !== 'offer') return; N.again--; N.dealt++; deal3(s, N.kind); }
/** a wave (or its boss) is over */
export function done(s) {
  const N = s.night, R = N.rule, W = where(N.i, R), boss = !!s.boss; s.state = 'lull'; s.stateT = 0; for (const b of s.eb) s.shardFrom(b.x, b.y, .5); s.eb.length = 0; s.beams.length = 0; s.gates.length = 0; s.rocks.length = 0; s.lights.length = 0; s.shade = null; s.enemies.forEach(e => e.type === 'sandik' && (e.dead = true));
  if (boss) { s.boss = null; s.def.boss = null; s.partHook = s.muzzleHook = null; N.bosses++; if (has(s, 'ikiz')) for (const p of s.players) p.twin = true; s.ev('bossOver', { n: N.bosses }); }
  N.wasBoss = boss; N.i++; N.due = !!(R && R.every) || offers(R).includes(W.step); if (boss && !bare(s)) for (const p of s.players) p.shield = Math.min(4, p.shield + 1); N.lull = boss ? 1.9 : N.due ? 1.1 : .5; s.ev('waveOver', { i: N.i });
}
export function lull(s) { if (s.stateT > s.night.lull && s.players.some(p => p.alive)) next(s); }

export function choose(s, id) {
  const N = s.night; if (s.state !== 'offer') return; N.dealt = 0;
  if (N.kind === 'arms') { for (const p of s.players) { p.weapon = id; p.wl = Math.max(1, p.wl); } N.armed = true; } else { N.due = false; take(s, id, true); }
  s.state = 'play'; s.stateT = 0; for (const p of s.players) p.invuln = Math.max(p.invuln, 1.2); next(s);
}
function take(s, id, now) {
  const N = s.night, q = pickOf(id); if (!q) return; N.pw[id] = (N.pw[id] || 0) + 1; N.list.push(id); if (q.up) s.up = { ...s.up, [q.up]: Math.min(3, s.u(q.up) + 1) }; if (id === 'dost') befriend(s, 1);
  if (!now) return; for (const p of s.players) { if (id === 'cift2') p.shield = Math.min(6, p.shield + 2); if (id === 'gemi') p.lives = Math.min(9, p.lives + 1); if (id === 'ikiz') p.twin = true; if (id === 'nova') p.novas = Math.min(2 + s.u('nova'), p.novas + 1); if (id === 'usta') p.wl = 4; if (id === 'cam') p.shield = 0; }
}
/** everything needed to go on later from a moment of choice */
export function snapshot(s) { const N = s.night; return { v: 1, seed: N.seed, day: N.day, rule: N.rule ? N.rule.id : '', i: N.i, list: N.list.slice(), bosses: N.bosses, again: N.again, dealt: N.dealt, armed: N.armed, anka: N.anka, wasBoss: N.wasBoss, due: !!N.due, score: s.score, shards: s.shards, combo: s.maxCombo, stats: { ...s.stats }, diff: s.diffId, p: s.players.map(p => ({ lives: p.lives, shield: p.shield, weapon: p.weapon, wl: p.wl, novas: p.novas, energy: p.energy, twin: p.twin })) }; }
export function valid(q) { return !!q && q.v === 1 && Number.isInteger(q.i) && q.i >= 0 && q.i < 5000 && Number.isFinite(q.seed) && Array.isArray(q.list) && q.list.every(pickOf) && Array.isArray(q.p) && q.p.length === 1 && !!q.stats && q.p[0].lives > 0 && [...WEAPONS, ...NEW_WEAPONS.map(w => w.id)].includes(q.p[0].weapon); }
function restore(s, q) { const N = s.night; for (const id of q.list) take(s, id); Object.assign(N, { i: q.i, bosses: q.bosses, again: q.again, dealt: q.dealt || 0, armed: q.armed, anka: q.anka, wasBoss: q.wasBoss, due: q.due }); s.score = q.score; s.shards = q.shards; s.maxCombo = q.combo || 0; Object.assign(s.stats, q.stats); s.players.forEach((p, i) => Object.assign(p, q.p[i])); }

// ---------- what the powers do ----------
/** how much stronger the fire is right now */
export function might(s, p) {
  const N = s.night; if (!N) return 1; const w = N.pw, R = N.rule; let m = (1 + .2 * (w.keskin || 0)) * (1 + .1 * (w.koca || 0)) * (R && R.dmg || 1); if (w.nefes && p.lives <= 1) m *= 1.6; if (w.saglam && p.shield > 0) m *= 1 + .25 * w.saglam; if (w.kizisma) m *= 1 + .045 * w.kizisma * (s.mult() - 1); if (w.namlu) m *= 1 + Math.min(.6, .04 * Math.floor(s.shards / 100)); if (w.cam) m *= 1.8; if (w.vurus && p.weapon === 'isin') m *= 1 + .2 * w.vurus; return m;
}
export const haste = s => 1 / (1 + .12 * has(s, 'tetik'));
export function shot(s, b) { const w = s.night.pw; if (w.vurus && s.rand() < .1 * w.vurus) { b.dmg *= 3; b.big = true; } if (w.koca) { b.scale *= 1 + .22 * w.koca; b.r *= 1 + .22 * w.koca; } if (w.delici && !b.back && !b.boom) b.pierce += w.delici; if (w.kivilcim && !b.chain && s.rand() < .09 * w.kivilcim) { b.chain = 2; b.zap = 1.4; } }
export const goldOf = s => { const N = s.night; if (!N) return 1; const T = act(N.seed, where(N.i, N.rule).act, N.day).twist; return .7 * (1 + .5 * (N.pw.comert || 0)) * (N.pw.acgoz ? 2 : 1) * (N.rule && N.rule.gold || 1) * (T.gold || 1); };
/** no shield tonight */
export const bare = s => !!s.night && !!(s.night.pw.cam || s.night.rule && s.night.rule.noShield);
/** a last chance: true when the night goes on */
export function rise(s, p) { const N = s.night; if (!N || !N.pw.anka || N.anka) return false; N.anka = 1; p.lives = 1; p.shield = N.pw.cam || N.rule && N.rule.noShield ? 0 : 2; p.respawn = 1.2; s.ev('anka', { x: p.x, y: p.y }); return true; }
