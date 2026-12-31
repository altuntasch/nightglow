// The night, the choice of powers, the shipyard and the daily gift as HTML. ui.js shows them and handles the keys.
import { T, fmt } from './i18n.js'; import { icon } from './ui-art.js';
const B = (label, e, { p, cls = '', ico, id } = {}) => `<button type="button" class="btn ${cls}" data-e="${e}"${p ? ` data-p='${JSON.stringify(p)}'` : ''}${id ? ` data-id="${id}"` : ''}>${ico ? icon(ico) : ''}<span>${label}</span></button>`;
const back = () => `<button type="button" class="btn ghost" data-e="back" data-id="bk">${icon('back')}<span>${T('Geri')}</span></button>`;
const purse = n => `<div class="purse">${icon('isik')}<b>${fmt(n)}</b></div>`, hex = c => '#' + c.toString(16).padStart(6, '0');
export const chips = (a, esc) => a && a.length ? `<ul class="pw">${a.map(p => `<li class="r${p.r}" title="${esc(p.name)}">${icon(p.icon)}<span>${esc(p.name)}</span>${p.n > 1 ? `<b>${p.n}</b>` : ''}</li>`).join('')}</ul>` : '';

export function night(d, esc) {
  const g = d.goals.filter(q => q.got).length, H = Math.max(8, ...d.hist.map(h => h.w));
  return `<header class="lb-top">${back()}<h2>${T('Sonsuz gece')}</h2></header><div class="nt scroll">
<section class="plate nc day"><header><span class="nc-i">${icon(d.rule.icon)}</span><div><small>${T('Günün gecesi')}</small><h3>${esc(d.rule.name)}</h3></div></header><p class="nc-t">${esc(d.rule.text)}</p>
<p class="nc-w">${esc(d.place)}<i></i>${T('İlk boss: {0}', esc(d.boss))}</p>
<ol class="nc-g">${d.goals.map((q, i) => `<li class="${q.got ? 'on' : ''}">${icon(q.got ? 'check' : 'boss')}<span>${T('{0}. boss', i + 1)}</span><b>${icon('isik')}${fmt(q.v)}</b></li>`).join('')}</ol>
<p class="nc-b">${d.best ? T('Bugünkü en iyin: {0} dalga, {1} puan', fmt(d.best.wave), fmt(d.best.score)) : T('Herkes aynı gemiyle, aynı geceye çıkar.')}</p>
<footer>${d.going ? B(`${T('Geceye dön')}<small>${T('{0}. dalga', d.going)}</small>`, 'nightGo', { p: { day: 1, go: 1 }, cls: d.run ? '' : 'primary', id: 'day' }) + B(T('Baştan'), 'nightGo', { p: { day: 1 }, cls: 'ghost' }) : B(d.best ? T('Yeniden dene') : T('Geceye çık'), 'nightGo', { p: { day: 1 }, cls: d.run ? '' : 'primary', id: 'day' })}<span class="nc-l">${esc(d.left)}</span></footer></section>
<section class="plate nc"><header><span class="nc-i">${icon('sakin')}</span><div><small>${T('Kendi geminle')}</small><h3>${T('Sonsuz gece')}</h3></div></header><p class="nc-t">${T('Her seferinde başka yerler, başka bosslar. İki dalgada bir üç güçten birini seçersin. Gemiler bitince gece biter.')}</p>
<dl class="nc-r"><div><dt>${T('En uzun gece')}</dt><dd>${d.top.wave ? T('{0} dalga', fmt(d.top.wave)) : '–'}</dd></div><div><dt>${T('En çok puan')}</dt><dd>${d.top.score ? fmt(d.top.score) : '–'}</dd></div><div><dt>${T('Bir gecede boss')}</dt><dd>${d.bosses ? fmt(d.bosses) : '–'}</dd></div></dl>
<footer>${d.run ? B(`${T('Geceye dön')}<small>${T('{0}. dalga', d.run.wave)}</small>`, 'nightGo', { p: { go: 1 }, cls: 'primary', id: 'run' }) + B(T('Yeni gece'), 'nightGo', { cls: 'ghost' }) : B(T('Geceye çık'), 'nightGo', { cls: d.best && !d.going ? 'primary' : '', id: 'run' })}</footer></section>
<section class="nw"><h3>${T('Son yedi gece')}${d.streak > 1 ? `<span>${icon('kombo')}${T('{0} gün üst üste', d.streak)}</span>` : ''}</h3><ol>${d.hist.map(h => `<li class="${h.now ? 'now' : ''}${h.w ? ' on' : ''}"><b>${h.w || ''}</b><i style="--v:${(h.w / H).toFixed(3)}"></i><span>${esc(h.d)}</span></li>`).join('')}</ol></section></div>`;
}

const RARE = () => ['', T('Nadir'), T('Çok nadir')];
export function offer(d, esc) {
  const R = RARE(); return `<div class="of"><header class="top"><h2>${d.kind === 'arms' ? T('Silahını seç') : T('Bir güç seç')}</h2><p>${d.kind === 'arms' ? T('Gece bununla başlar. Yolda başkası da düşer.') : T('{0} dalga geride. Seçtiğin bu gece boyunca seninle.', d.wave)}</p></header>
<div class="ofs">${d.list.map((o, i) => `<button type="button" class="plate ofc r${o.r}" style="--i:${i}" data-e="pick" data-p='${JSON.stringify({ id: o.id })}' data-id="o${i}"><span class="of-i">${icon(o.icon)}</span><span class="of-t">${o.r ? `<small>${R[o.r]}</small>` : ''}<strong>${esc(o.name)}</strong><span>${esc(o.text)}</span>${o.max ? `<i class="of-n" aria-label="${o.n} / ${o.max}">${Array.from({ length: o.max }, (_, k) => `<b class="${k < o.n ? 'on' : k === o.n ? 'nx' : ''}"></b>`).join('')}</i>` : ''}</span></button>`).join('')}</div>
<footer class="foot">${B(T('Ara ver'), 'quit', { cls: 'ghost' })}${d.again ? B(T('Başka üç göster'), 'again', { cls: 'ghost' }) : ''}</footer></div>`;
}

export const yard = d => `<div class="cx-free"></div><header class="lb-top yd-h">${back()}<h2>${T('Tersane')}</h2>${purse(d.shards)}<nav class="voy lb-tabs" role="tablist" aria-label="${T('Tersane')}">${d.tabs.map(t => `<button type="button" role="tab" aria-selected="${t.id === d.tab}" data-e="${t.id === d.tab ? '#here' : 'yardTab'}" data-p='{"k":"${t.id}"}' data-id="t${t.id}"><span>${T(t.name)}</span></button>`).join('')}</nav></header><div class="yd"><div class="yd-l"></div><div class="yd-c" aria-live="polite"></div></div>`;
export const yardItems = (rows, at, esc) => rows.map(r => `<button type="button" class="yi${r.i === at ? ' sel' : ''}${r.own ? ' own' : ''}${r.on ? ' on' : ''}" data-e="yardSee" data-p='{"i":${r.i}}' data-id="y${r.i}"><span class="ysw" style="--sw:${swatch(r.cols)}">${r.own ? r.on ? icon('check') : '' : r.how ? icon('lock') : ''}</span><strong>${esc(r.name)}</strong></button>`).join('');
const swatch = c => { const h = c.map(hex); return h.length === 1 ? h[0] : `conic-gradient(from 200deg,${h.map((x, i) => `${x} ${i / h.length * 100}% ${(i + 1) / h.length * 100}%`).join(',')})`; };
export const yardCap = (r, esc) => `<div><h3>${esc(r.name)}</h3><p>${r.on ? T('Şu an üstünde.') : r.own ? T('Senin. İstediğin zaman takabilirsin.') : r.how ? esc(r.how) : r.poor ? T('Yıldız kırığın yetmiyor. Biraz daha topla.') : T('Yalnız görünüşü değiştirir.')}</p></div>${r.on ? '' : r.own ? B(T('Tak'), 'yardWear', { cls: 'primary', id: 'go' }) : r.how ? '' : B(`${icon('isik')}${fmt(r.cost)}`, r.poor ? '#poor' : 'yardWear', { cls: r.poor ? 'ghost' : 'primary', id: 'go' })}`;

export function gift(g, shards, got, esc) {
  return `<div class="gf"><header class="top"><h2>${got ? T('Afiyet olsun') : g.ready ? T('Bugünün hediyesi') : T('Yarın yine gel')}</h2><p>${got ? (got.item ? T('{0} yıldız kırığı ve {1}', fmt(got.v), esc(got.item)) : T('{0} yıldız kırığı', fmt(got.v))) : g.ready ? T('Gün kaçırırsan sıran bozulmaz.') : T('Bir sonraki kutu yarın açılır.')}</p></header>
<ol class="gfs">${g.boxes.map((b, i) => `<li class="${b.got ? 'got' : b.now ? 'now' : ''}${i === 6 ? ' big' : ''}"><small>${T('{0}. gün', i + 1)}</small>${b.got ? icon('check') : icon('isik')}<b>${fmt(b.v)}</b>${b.item ? `<span>+ ${esc(b.item)}</span>` : ''}</li>`).join('')}</ol>
<footer class="foot">${g.ready ? B(T('Hediyeni al'), 'giftTake', { cls: 'primary', id: 'go' }) : ''}${B(g.ready ? T('Sonra') : T('Tamam'), 'back', { cls: g.ready ? 'ghost' : 'primary' })}</footer><div class="gf-p">${purse(shards)}</div></div>`;
}
/** the lower half of the screen that closes a night */
export const nightEnd = (d, esc) => `<dl class="nc-r"><div><dt>${T('Yenilen boss')}</dt><dd>${fmt(d.bosses)}</dd></div><div><dt>${T('Yıldız kırığı')}</dt><dd>${icon('isik')}${fmt(d.shards)}</dd></div>${d.prize ? `<div class="pr"><dt>${T('Günün ödülü')}</dt><dd>${icon('isik')}+${fmt(d.prize)}</dd></div>` : ''}</dl>${chips(d.picks, esc)}`;
