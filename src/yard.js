// The shipyard: paint, wake and fire looks. Only for the eye, nothing here changes how the ship flies. Also the daily gift, which can hold
// one of them. No DOM, no three.js. cost = star shards; ach = comes with that achievement; gift = only out of the seventh gift.
const P = (id, name, white, trim, metal, glow, lamp, plume, o) => ({ id, name, look: { white, trim, metal, glow, lamp, lampHot: 0xffe6a8, wood: 0x8a4f28, dark: 0x11202c, plume }, ...o });
export const PAINTS = [
  P('', 'Son Fener', 0xeae6dc, 0x0f7f92, 0xcf9048, 0x27ffe0, 0xff8f1c, 0x38e8ff, { cost: 0 }),
  P('kumsal', 'Kumsal', 0xf3e2c2, 0xb8763a, 0xd9b070, 0x5ff0d8, 0xffa040, 0x6af0e0, { cost: 400 }),
  P('yosun', 'Yosun', 0xdfe6d0, 0x2c6b3c, 0xb89a50, 0x6cffa0, 0xffb040, 0x70ffb0, { cost: 500 }),
  P('nar', 'Nar', 0xf0ddd6, 0x9c1f38, 0xd9a05f, 0x4ff0e0, 0xff8a2c, 0x60e8ff, { cost: 700 }),
  P('menekse', 'Menekşe', 0xe9e2f2, 0x6638b8, 0xc9a4d8, 0xb48cff, 0xffa85a, 0xb090ff, { cost: 900 }),
  P('buz', 'Buz', 0xf6fbff, 0x7cc4ec, 0xc4d4e4, 0x9ae8ff, 0xffe0b0, 0xa8ecff, { cost: 1100 }),
  P('lacivert', 'Gece mavisi', 0x1d2c50, 0x3f74e8, 0xe0b860, 0x62b4ff, 0xffb040, 0x70b8ff, { cost: 1500 }),
  P('kor', 'Kömür', 0x23272d, 0xe0641e, 0x9a9ea6, 0x58f0dc, 0xff7a20, 0xffa060, { cost: 2000 }),
  P('sedef', 'Sedef', 0xffffff, 0xf0a8cc, 0xf0d8c0, 0xffc4ec, 0xffd0a0, 0xffc8f0, { cost: 2600 }),
  P('ormanci', 'Zeytin', 0x59633c, 0xd8cfa8, 0xb07a3c, 0xc8f07a, 0xffa830, 0xb8f090, { ach: 'boss10' }),
  P('golge', 'Uykusuz', 0x17131f, 0x5a3f9a, 0x8a7ab8, 0xa890ff, 0xd8b0ff, 0xa088ff, { ach: 'gece30' }),
  P('varak', 'Altın varak', 0xe8b850, 0xfff2cc, 0xffd98a, 0xfff0b0, 0xffa030, 0xffe0a0, { ach: 'boss40' }),
  P('safak', 'Şafak', 0xffd9c4, 0xe8648a, 0xffc890, 0xffc0a0, 0xffb060, 0xffb8a0, { gift: 1 }),
  P('zumrut', 'Zümrüt', 0x0f5a48, 0x9af0cc, 0xe0c070, 0x50ffb8, 0xffc060, 0x60ffc0, { gift: 1 }),
];
// c: colours, taken in turn; dust: how often a spark falls behind; long: how far the wake reaches
const W = (id, name, c, o) => ({ id, name, c, ...o });
export const TRAILS = [
  W('', 'Turkuaz iz', [0x59ffe0], { cost: 0 }), W('kopuk', 'Köpük', [0xe8fbff], { cost: 300, dust: .25 }), W('mor', 'Mor duman', [0xa070ff, 0x7a50e0], { cost: 500, long: 1.4 }), W('yesil', 'Ateş böceği', [0x9aff6a], { cost: 600, dust: .5 }),
  W('koz', 'Köz', [0xff9a4a, 0xff7030], { cost: 900, dust: .3 }), W('gul', 'Gül suyu', [0xff9ad8, 0xffc4e8], { cost: 1200, long: 1.3 }), W('toz', 'Yıldız tozu', [0xffe8a8], { cost: 1800, dust: .9 }), W('kuyruk', 'Kuyrukluyıldız', [0xffffff, 0x8ae0ff, 0x4a90ff], { cost: 2400, long: 2.3 }),
  W('gokkusagi', 'Gökkuşağı', [0xff6a6a, 0xffb050, 0xfff06a, 0x70ff90, 0x60d0ff, 0xb080ff], { cost: 3200, long: 1.6, turn: 1 }), W('yolcu', 'Yolcu', [0x6affc0, 0x60a0ff], { ach: 'gun7', long: 1.7, turn: 1 }), W('bayram', 'Bayram', [0xff70b0, 0x70ffe0, 0xffe070], { gift: 1, dust: 1, turn: 1 }),
];
// h, s: hue and saturation; the player's fire always stays between green and blue, so it can never be mistaken for the enemy's
const F = (id, name, col, hue, o) => ({ id, name, col, hue, ...o });
export const FIRES = [
  F('', 'Turkuaz ışık', 0x7dffe8, null, { cost: 0 }), F('zumrut', 'Zümrüt ateş', 0x70ffa0, () => [.39, .8], { cost: 600 }), F('derin', 'Derin mavi', 0x70b0ff, () => [.6, .72], { cost: 800 }), F('buz', 'Buz kıymığı', 0xd0f4ff, () => [.52, .3], { cost: 1100 }),
  F('fosfor', 'Fosfor', 0xb0ff70, () => [.29, .82], { cost: 1500 }), F('nabiz', 'Nabız', 0x80f0ff, (t, n) => [.47, .45 + .45 * Math.sin(t * 7 + n * .4)], { cost: 1900 }), F('cift', 'Çift renk', 0x80e0ff, (t, n) => [n & 1 ? .4 : .58, .75], { cost: 2300 }),
  F('kutup', 'Kutup ışığı', 0x70ffc8, (t, n) => [.46 + .13 * Math.sin(t * 1.8 + n * .13), .75], { cost: 3000, dust: .1 }), F('elmas', 'Elmas', 0xf0ffff, () => [.5, .12], { ach: 'av20000', dust: .14 }), F('dalga', 'Gece dalgası', 0x60c8ff, (t, n) => [.52 + .1 * Math.sin(n * .5), .85], { ach: 'gecebos5' }), F('yildizli', 'Yıldızlı', 0x90ffe0, (t, n) => [.44 + (n % 5) * .035, .55], { gift: 1, dust: .22 }),
];
export const RACKS = [{ id: 'paint', name: 'Boya', list: PAINTS }, { id: 'trail', name: 'Motor izi', list: TRAILS }, { id: 'fire', name: 'Ateş', list: FIRES }];
const find = (k, id) => { const L = RACKS.find(r => r.id === k).list; return L.find(x => x.id === id) || L[0]; };
export const owns = (s, k, x) => x.cost === 0 || !!s.yard.own[k + '.' + x.id] || !!(x.ach && (s.ach || {})[x.ach]);
export const worn = (s, k) => { const x = find(k, s.yard[k]); return owns(s, k, x) ? x : find(k, ''); };
export function wear(s, k, id) { const x = find(k, id); if (!owns(s, k, x)) return false; s.yard[k] = x.id; return true; }
export function buy(s, k, id) { const x = find(k, id); if (owns(s, k, x) || !x.cost || s.shards < x.cost) return false; s.shards -= x.cost; s.yard.own[k + '.' + x.id] = 1; s.yard[k] = x.id; return true; }
export const owned = s => RACKS.reduce((n, r) => n + r.list.filter(x => x.cost !== 0 && owns(s, r.id, x)).length, 0);
const HUES = { igne: .475, yelpaze: .42, mizrak: .52, gudum: .36, simsek: .515, hilal: .44, fisek: .455 }, SAT = { igne: .8, yelpaze: .66, mizrak: .72, gudum: .72, simsek: .62, hilal: .72, fisek: .66 };
/** writes the shift the bullet shader wants: [turns of hue, share of saturation taken away] */
export function tone(f, b, t, o) { if (!f.hue || HUES[b.kind] === undefined) { o[0] = b.big ? -.1 : 0; o[1] = 0; return o; } const n = b.lookN || (b.lookN = tone.n = (tone.n || 0) % 9999 + 1), q = f.hue(t, n); o[0] = Math.max(.28, q[0] - (b.big ? .06 : 0)) - HUES[b.kind]; o[1] = 1 - q[1] / SAT[b.kind]; return o; }

// ---------- the daily gift ----------
export const GIFTS = [60, 90, 120, 160, 200, 260, 400];
const PRIZES = RACKS.flatMap(r => r.list.filter(x => x.gift).map(x => ({ k: r.id, x })));
/** the seven boxes: a missed day costs nothing, the row simply waits. Every full row makes the next one a little richer */
export function gifts(s, day) { const g = s.gift, wk = Math.floor(g.n / 7), k = 1 + Math.min(1, wk * .15), at = g.n % 7, ready = day > g.day, next = PRIZES.find(p => !s.yard.own[p.k + '.' + p.x.id]); return { at, ready, week: wk + 1, boxes: GIFTS.map((v, i) => ({ v: Math.round(v * k / 10) * 10, got: i < at, now: i === at && ready, item: i === 6 && next ? next.x.name : '' })) }; }
export function openGift(s, day) { const G = gifts(s, day); if (!G.ready) return null; const b = G.boxes[G.at]; s.shards += b.v; let item = null; if (G.at === 6) { const p = PRIZES.find(p => !s.yard.own[p.k + '.' + p.x.id]); if (p) { s.yard.own[p.k + '.' + p.x.id] = 1; item = p.x.name; } } s.gift = { day, n: s.gift.n + 1 }; return { v: b.v, item }; }
