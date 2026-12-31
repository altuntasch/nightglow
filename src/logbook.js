// Ada's logbook, without any DOM: which pages are written, the weapons section, and the little firing range behind it.
import * as story from './story.js'; import { LEVELS, SECTORS } from './levels.js'; import { BOSSES } from './bosslogic.js'; import { CODEX } from './codex.js'; import { WEAPONS, NEW_WEAPONS, BUFFS, PICKUP_NAMES, PICKUP_HINTS } from './data.js'; import { Sim } from './sim.js';

const TOLD = LEVELS.filter(l => story.before[l.n] || story.after[l.n] || story.choices[l.n] || l.boss);
/** save.log: level -> 1 written, 2 read; 'c' + choice -> 1. It survives a new game, so nothing that was once written is lost. */
export function chronicle(s) {
  const g = s.log; for (const l of TOLD) if (s.stars[l.n] && !g[l.n]) g[l.n] = 1;
  for (const k in s.choices) if (typeof s.choices[k] === 'string') g['c' + s.choices[k]] = 1; for (const e of s.endings) g['c' + e] = 1; return s;
}
export const unread = s => TOLD.filter(l => s.log[l.n] === 1).length;

/** the forty chapters, one for every place on the chart. state: 0 not written, 1 begun, 2 the boss is behind you */
export function chapters(s) {
  const g = s.log;
  return SECTORS.map((S, i) => {
    const all = TOLD.filter(l => l.sector === i), got = all.filter(l => g[l.n]), boss = all.find(l => l.boss);
    return {
      i, name: S.name, sub: S.sub, first: all[0].n, last: boss.n, state: !got.length ? 0 : g[boss.n] ? 2 : 1, fresh: got.some(l => g[l.n] === 1), boss: boss.boss,
      pages: got.map(l => {
        const c = story.choices[l.n], b = l.boss && BOSSES[l.boss];
        return { n: l.n, name: l.name, before: story.before[l.n] || [], boss: b && { name: b.name, sub: b.sub, note: (CODEX.find(e => e.id === l.boss) || {}).text }, fight: ((l.boss && story.bossLines[l.boss]) || []).filter(Boolean).flat(), after: story.after[l.n] || [],
          choice: c && { who: c.speaker, text: c.text, options: c.options.map(o => ({ taken: !!g['c' + o.id], label: o.label, hint: o.hint, reply: (c.reply && c.reply[o.id]) || [], end: story.endings[o.id] })) } };
      }),
    };
  });
}
export function readChapter(s, i) { for (const l of TOLD) if (l.sector === i && s.log[l.n]) s.log[l.n] = 2; }

const NOTES = {
  igne: 'Yola bununla çıktık. Hiçbir özelliği yok, hiç de yarı yolda bırakmadı.', yelpaze: 'Nişan almayı sevmeyenler için. Pusula bunu bana özellikle önerdi.', mizrak: 'Birini vurur, arkasındakine de uğrar.', gudum: 'Hedefi kendileri buluyor. Bana yalnız yön göstermek kalıyor, o da gerekmiyor.',
  simsek: 'Birine değiyor, yanındakine haber veriyor.', hilal: 'Attığım tek şey ki geri geliyor.', fisek: 'Bayramdan kalmış. Düşman için pek bayram sayılmaz.', isin: 'Güneşi geri alana kadar ödünç kullanıyoruz.',
  guc: 'Bütün lambalar aynı anda yanıyor. Dokuz saniyelik cesaret.', kure: 'Etrafımda dönen üç arkadaş. Mermileri benden önce karşılıyorlar.', yavas: 'Herkes yavaşlıyor, ben hariç. Pusula hariç de olabilirdi.', altin: 'Bir süre her şeyden yıldız yağıyor. Nedenini sormadım.', zincir: 'Biri patlayınca yanındaki de dayanamıyor.', ayna: 'Bana atılanı kibarca geri veriyorum.',
};
export function arsenalEntries(s) {
  const t = s.tot || {}, from = id => (NEW_WEAPONS.find(w => w.id === id) || BUFFS.find(b => b.id === id) || { from: 1 }).from;
  const it = (id, kind) => ({ id, kind, name: PICKUP_NAMES[id], sub: PICKUP_HINTS[id] || BASIC[id], text: NOTES[id], from: from(id), seen: id === 'igne' || !!t[(kind === 'buff' ? 'b_' : 'w_') + id] || s.weapon.includes(id), stats: [{ label: 'İlk çıktığı bölüm', value: from(id) }, ...(id === 'igne' ? [] : [{ label: 'Kaç kez topladın', value: t[(kind === 'buff' ? 'b_' : 'w_') + id] || 0 }])] });
  return [...WEAPONS.map(id => it(id, 'weapon')), ...NEW_WEAPONS.map(w => it(w.id, 'weapon')), ...BUFFS.map(b => it(b.id, 'buff'))];
}
export const BASIC = { igne: 'Düz ve hızlı', yelpaze: 'Geniş bir alana saçılır', mizrak: 'Delip geçer', gudum: 'Hedefini kendi bulur' };

/** a quiet stretch of sky with a few targets: the weapon on the open page keeps firing there */
export class Range {
  constructor(id, kind) {
    const s = this.sim = new Sim({ seed: 5 }); this.kind = kind; this.id = id; this.t = 0; s.startLevel({ n: 1, kind: 'normal', sector: 0, waves: [], mods: {} }); s.state = 'play'; s.pending = 1; s.events.length = 0;
    const p = s.players[0]; p.weapon = kind === 'weapon' ? id : 'igne'; p.wl = 1; p.shield = 0; p.twin = false; this.gone = Array(6).fill(0); this.shot = 0;
  }
  get level() { return this.sim.players[0].wl; }
  /** x, y: where the ship flies; up: how far above it the targets hang */
  step(dt, view, x, y, up) {
    const s = this.sim, p = s.players[0], put = () => { p.x = x + Math.sin(this.t * .9) * 2.2; p.y = y; }; this.t += dt; s.setField(view.hw, view.top, view.bot, view.visBot, view.visTop); s.pending = 1; s.waveT = 0; s.combo = 0;
    if (this.kind === 'weapon') p.wl = 1 + Math.floor(this.t / 3.2) % 4; else { p.wl = 2; p.buff[this.id] = 5; }
    for (let i = 0; i < 6; i++) { let e = s.enemies.find(q => q.spot === i); if (!e && (this.gone[i] -= dt) <= 0) { e = s.spawnEnemy(i % 3 === 1 ? 'vatoz' : 'zerre', 0, 0, { state: 'range', hp: 9, spot: i }); this.gone[i] = .9; } if (!e) continue; e.t += 0; e.x = x + (i % 3 - 1) * 3.3 + Math.sin(this.t * .7 + (i > 2 ? 1 : 0)) * .8; e.y = y + up + (i > 2 ? 2.9 : 0) + Math.sin(this.t * 1.6 + i) * .25; e.rot = Math.PI; e.fade = Math.min(1, (e.born = (e.born || 0) + dt) * 3); e.fireT = 9; }
    if ((this.id === 'ayna' || this.id === 'kure' || this.id === 'yavas') && (this.shot -= dt) <= 0) { this.shot = .5; const e = s.enemies[Math.floor(this.t * 2) % Math.max(1, s.enemies.length)]; if (e) s.bullet('inci', e.x, e.y - .6, Math.atan2(y - e.y, p.x - e.x), 9); }
    put(); p.vx = Math.cos(this.t * .9) * 2; p.invuln = 1; s.step(dt, [{ fire: true }]); put(); p.invuln = 0; p.flash = 0; p.novas = 0; const ev = s.events.slice(); s.events.length = 0; return ev;
  }
}
