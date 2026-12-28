// The pages of the logbook as HTML. ui.js shows them and handles the keys; what is written on them comes from logbook.js.
import { T, fmt } from './i18n.js'; import { icon, EMBLEMS } from './ui-art.js'; import { CHARACTERS, loadPortrait } from './portraits.js';
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'], emb = (i, c = '') => `<svg class="emb ${c}" viewBox="0 0 100 100" aria-hidden="true">${EMBLEMS[i]}</svg>`;
const back = () => `<button type="button" class="btn ghost" data-e="back" data-id="bk">${icon('back')}<span>${T('Geri')}</span></button>`;
/** the head every section of the book shares */
export const head = (tab, note = '') => `<header class="lb-top">${back()}<h2>${T('Seyir defteri')}</h2><span class="lb-n">${note}</span><nav class="voy lb-tabs" role="tablist" aria-label="${T('Seyir defteri')}">${[['log', T('Hikâye')], ['codex', T('Yaratıklar')], ['arsenal', T('Silahlar')], ['awards', T('Başarımlar')]].map(([id, t]) => `<button type="button" role="tab" aria-selected="${id === tab}" data-e="${id === tab ? '#here' : id}" data-id="t${id}"><span>${t}</span></button>`).join('')}</nav></header>`;

/** the shelf: forty plates. A place not reached yet is only a pencil sketch, a visited one is inked, a finished one shines */
export function shelf(ch, voyages, themes, esc) {
  return voyages.map(([a, b], v) => { const C = ch.slice(v * 8, v * 8 + 8), n = C.filter(c => c.state === 2).length;
    return `<section class="lsh"><header><h3><small>${a}</small>${b}</h3><i class="ab" style="--v:${n / 8}"></i><span>${n} / 8</span></header><div class="lsh-g">${C.map(c => `<button type="button" class="lch st${c.state}" style="--g:${themes[c.i][0]};--g2:${themes[c.i][1]};--gl:${themes[c.i][2]}" data-e="${c.state ? 'chapter' : '#locked'}" data-p='{"i":${c.i}}' data-id="c${c.i}"${c.state ? '' : ' aria-disabled="true"'}>${emb(c.i)}<em>${ROMAN[c.i % 8]}</em>${c.fresh ? `<b class="new">${T('Yeni')}</b>` : ''}<strong>${esc(c.name)}</strong><span>${c.state ? esc(c.sub) : T('{0}. bölümü bitirince yazılır', c.first)}</span></button>`).join('')}</div></section>`; }).join('');
}

const say = (l, esc) => { const c = CHARACTERS[l.who]; return c ? `<div class="say ${c.side === 'left' ? 'me' : ''}" style="--tone:${c.tone};--b0:${c.back[0]};--b1:${c.back[1]}"><i class="face" data-who="${l.who}"></i><p><b>${esc(c.name)}</b>${esc(l.text)}</p></div>` : `<p class="nar">${esc(l.text)}</p>`; };
export function chapter(c, voyage, prev, next, esc) {
  const S = a => a.map(l => say(l, esc)).join('');
  const page = p => `<article class="pg"><h4><i></i><span><em>${p.n}</em>${esc(p.name)}</span><i></i></h4>${S(p.before)}
${p.boss ? `<div class="bo">${icon('boss')}<strong>${esc(p.boss.name)}</strong><span>${esc(p.boss.sub)}</span>${p.boss.note ? `<q>${esc(p.boss.note)}</q>` : ''}</div>` : ''}${S(p.fight)}${S(p.after)}
${p.choice ? `<div class="cho">${S([{ who: p.choice.who, text: p.choice.text }])}<ul>${p.choice.options.map(o => o.taken ? `<li class="on">${icon('check')}<strong>${esc(o.label)}</strong><span>${esc(o.hint)}</span></li>` : `<li>${icon('lock')}<strong>${T('Öteki yol')}</strong><span>${T('Bunu henüz seçmedin.')}</span></li>`).join('')}</ul>${p.choice.options.filter(o => o.taken).map(o => S(o.reply) + (o.end ? `<div class="fin"><small>${T('Son')}</small><h5>${esc(o.end.title)}</h5>${o.end.paragraphs.map(q => `<p>${esc(q)}</p>`).join('')}</div>` : '')).join('')}</div>` : ''}</article>`;
  return `<header class="lb-top lc-top">${back()}<h2>${voyage}</h2><span class="lb-n">${ROMAN[c.i % 8]} / VIII</span></header><i class="lc-veil"></i>
<div class="lc scroll" tabindex="0"><div class="lc-in"><div class="lc-hero">${emb(c.i)}<h1>${esc(c.name)}</h1><p>${esc(c.sub)}</p></div><div class="lc-pg">${c.pages.map(page).join('')}${c.state === 1 ? `<p class="more">${T('Bu sayfanın devamı henüz yazılmadı.')}</p>` : ''}
<footer><button type="button" class="btn ghost" data-e="${prev ? 'chapter' : '#locked'}" data-p='{"i":${c.i - 1}}' data-id="pv"${prev ? '' : ' aria-disabled="true"'}>${icon('next', 'flip')}<span>${prev ? esc(prev.name) : T('Başlangıç')}</span></button><button type="button" class="btn ${next && next.state ? 'primary' : 'ghost'}" data-e="${next && next.state ? 'chapter' : '#locked'}" data-p='{"i":${c.i + 1}}' data-id="nx"${next && next.state ? '' : ' aria-disabled="true"'}>${next && !next.state ? icon('lock') : ''}<span>${!next ? T('Defterin sonu') : next.state ? esc(next.name) : T('Henüz yazılmadı')}</span>${next && next.state ? icon('next') : ''}</button></footer></div></div></div>`;
}
/** the small round faces beside the lines */
export function faces(el) { el.querySelectorAll('.face').forEach(f => loadPortrait(f.dataset.who).then(u => { if (u) f.style.setProperty('--im', `url("${u}")`); })); }

export function awards({ groups, items }, esc) {
  return `<div class="acl scroll" tabindex="0">${groups.map((g, i) => `<section><h3>${esc(g)}</h3><div>${items.filter(a => a.g === i).map(a => `<article class="${a.got ? 'on' : ''}"><span class="am">${icon(a.icon)}</span><div><strong>${esc(a.name)}</strong><p>${esc(a.text)}</p>${!a.got && a.goal > 1 ? `<i class="ab" style="--v:${a.val / a.goal}"></i><small>${fmt(a.val)} / ${fmt(a.goal)}</small>` : ''}</div>${a.got ? icon('check', 'ok') : ''}</article>`).join('')}</div></section>`).join('')}</div>`;
}
