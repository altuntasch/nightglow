// YAKAMOZ interface: every screen, the in-game instruments and the dialogue stage. Plain DOM over the canvas.
// Keyboard and gamepad never act here directly: the game translates them into nav(dir). Containers ignore pointers,
// real controls do not, so drags on empty water reach the game.
import { T, fmt, lang, LANGS } from './i18n.js';
import { wordmark, lensAt, reflectionURL, sonFener, icon, EMBLEMS, FRAME, FRAME_THIN } from './ui-art.js';
import { CHARACTERS, createPortrait, preloadPortraits } from './portraits.js'; import * as LB from './ui-log.js'; import * as NT from './ui-night.js';

const THEMES = [ // glow, second, glass rgb, deep rgb
  ['#66f0e2', '#5fb4ff', '9 46 62', '3 20 32'], ['#ffa38c', '#5fe6d6', '52 28 46', '22 10 22'],
  ['#d3a6ff', '#ff9be0', '38 22 68', '14 7 32'], ['#9ce8b0', '#e8d79a', '16 46 40', '5 20 18'],
  ['#ffab6a', '#ff6a4d', '54 24 22', '22 8 8'], ['#b9f0ff', '#d7c8ff', '20 58 82', '6 26 42'],
  ['#ffd98a', '#a9b4ff', '30 28 72', '10 9 32'], ['#ffe9c4', '#e3c6ff', '30 24 44', '8 6 16'],
  // the second voyage, on planets
  ['#ff9d66', '#ffd9a0', '60 26 18', '26 9 8'], ['#a4ee7c', '#5fe6b8', '18 50 26', '6 20 12'], ['#f2cf9c', '#7fb8ff', '46 38 50', '15 14 28'], ['#d79bff', '#8fd8ff', '42 20 66', '16 7 32'],
  ['#f0a262', '#7fd0c4', '48 32 24', '19 12 10'], ['#ff8460', '#ffc46a', '46 24 24', '16 8 9'], ['#7df3ea', '#ffe3ef', '8 58 74', '2 24 38'], ['#ffce6b', '#ff8a4d', '32 24 16', '8 6 5'],
  // the third voyage, Pusula's sea
  ['#ffe3c0', '#ff9aa8', '58 40 44', '24 15 20'], ['#a99cff', '#46dbe8', '26 20 66', '8 6 26'], ['#8fe8c8', '#e8cf9a', '16 50 48', '5 20 22'], ['#ffd07a', '#8fd0ff', '40 34 30', '14 12 14'],
  ['#7dffc8', '#ff7ab0', '14 40 60', '4 14 28'], ['#ffc4ea', '#b0e8ff', '50 24 54', '19 8 24'], ['#ffcf5a', '#ff7a6a', '54 30 26', '21 10 12'], ['#ffe0a0', '#7fd8ff', '34 28 50', '11 9 22'],
  // the fourth voyage, the other shore
  ['#ffc27a', '#8fc0ff', '30 38 54', '10 14 24'], ['#ffe08a', '#a8d08a', '48 42 24', '18 16 12'], ['#ffb070', '#ff7a5a', '40 32 38', '15 12 18'], ['#a8ccff', '#c8b0ff', '18 30 64', '6 10 30'],
  ['#8cf0d2', '#ff8a70', '10 44 46', '3 17 20'], ['#fff0a8', '#7fd8a8', '18 38 34', '6 14 14'], ['#ffb59a', '#d8d0c8', '48 36 34', '18 13 14'], ['#b8dcff', '#ffd08a', '22 32 62', '8 12 28'],
  // the fifth voyage, the long evening and the night
  ['#ffb27e', '#e08ab8', '58 28 40', '24 11 20'], ['#f59ad8', '#9a90ff', '32 22 62', '11 7 28'], ['#ffcdf0', '#ffe0a0', '58 32 60', '24 12 28'], ['#e4ecff', '#d8b880', '34 38 56', '12 14 24'],
  ['#aeeeff', '#7fa8ff', '16 46 62', '5 18 28'], ['#ff9a5a', '#ffd08a', '48 24 18', '18 9 8'], ['#c4acff', '#ff9ac8', '26 18 62', '9 6 28'], ['#ffc68e', '#ff9aa0', '62 34 42', '25 13 22'],
];
const num = n => typeof n === 'number' ? fmt(Math.round(n)) : n ?? '';
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = s => T(String(s ?? '')).replace(/[&<>"']/g, c => ESC[c]);
const h = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const act = (e, p) => `data-e="${e}"${p ? ` data-p='${JSON.stringify(p).replace(/'/g, '&#39;')}'` : ''}`;
const btn = (label, e, { cls = '', p, ico, id } = {}) => `<button type="button" class="btn ${cls}" ${act(e, p)}${id ? ` data-id="${id}"` : ''}>${ico ? icon(ico) : ''}<span>${label}</span></button>`;
const line = (label, e, { p, hint, cls, id } = {}) => `<button type="button" class="ml ${cls || ''}"${id ? ` data-id="${id}"` : ''} ${act(e, p)}${e === '#locked' ? ' aria-disabled="true"' : ''}><span class="ml-t">${label}</span>${hint ? `<span class="ml-h">${hint}</span>` : ''}</button>`;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
let KIND, GOALS, HELP, VOYAGES; // the words of this file, set again whenever the language changes
function words() {
KIND = { normal: T('Nöbet'), bonus: T('Işık avı: kimse ateş etmez'), boss: T('Büyük karşılaşma') };
GOALS = { normal: [T('Bölümü bitir'), T('Hiç gemi kaybetme'), T('Hiç darbe alma')], bonus: [T('Turu bitir'), T('Onda yedisini vur'), T('Hepsini vur')] }; GOALS.boss = GOALS.normal;
VOYAGES = [[T('Birinci yolculuk'), T('Derin')], [T('İkinci yolculuk'), T('Gezegenler')], [T('Üçüncü yolculuk'), T('Pusula')], [T('Dördüncü yolculuk'), T('Kıyı')], [T('Beşinci yolculuk'), T('Şafak')]];
HELP = [
  { id: 'klavye', t: T('Klavye'), rows: [[T('Uç'), `<span class="nw">${kc('←', '↑', '↓', '→')}</span><em>${T('ya da')}</em> <span class="nw">${kc('W', 'A', 'S', 'D')}</span>`], [T('Ateş'), kc(T('Boşluk')), T('Basılı tut.')], [T('Hızlı kaçış'), kc('Shift'), T('Kaçarken sana hiçbir şey dokunamaz.')], [T('Işık patlaması'), kc('E'), T('Bütün mermileri ışığa çevirir.')], [T('Yavaş uçuş'), kc('C'), T('Dar aralıklar için basılı tut.')], [T('Duraklat'), kc('Esc', 'P')], [T('Tam ekran'), kc('F')], [T('Fare'), T('<em>sol tuş</em>'), T('Basılı tut: gemi imleci izler ve ateş eder. Sağ tuş ışık patlaması.')]] },
  { id: 'iki', t: T('İki pilot'), head: ['', T('1. pilot'), T('2. pilot')], rows: [[T('Uç'), kc('W', 'A', 'S', 'D'), kc('←', '↑', '↓', '→')], [T('Ateş'), kc(T('Boşluk')), kc('Enter')], [T('Hızlı kaçış'), kc(T('Sol Shift')), kc(T('Sağ Shift'))], [T('Işık patlaması'), kc('E'), kc(T('⌫ Geri sil'))]], note: T('Tek oyun kolu takılıysa ikinci pilotundur. İki kol varsa herkes kendi kolunu alır. Dokunmatik ekranda birinci pilot parmağıyla uçar, ikinci pilota klavye ya da kol gerekir.') },
  { id: 'kol', t: T('Oyun kolu'), rows: [[T('Uç'), T('<em>sol çubuk</em>'), T('Yön tuşları da olur.')], [T('Ateş'), kc('RT', 'A'), T('Basılı tut.')], [T('Hızlı kaçış'), kc('B', 'LT'), T('Kaçarken sana hiçbir şey dokunamaz.')], [T('Işık patlaması'), kc('Y', 'X'), T('Bütün mermileri ışığa çevirir.')], [T('Duraklat'), kc('Start')]], note: T('PlayStation kolunda A çarpı, B yuvarlak, X kare, Y üçgendir. Kol görünmüyorsa bir tuşuna bas.') },
  { id: 'dokun', t: T('Dokunmatik'), rows: [[T('Uç'), T('<em>sürükle</em>'), T('Parmağın nerede olursa olsun gemi hareketini izler, ateş kendiliğinden sürer.')], [T('Hızlı kaçış'), `<span class="kb">${icon('dash')}</span>`, T('Çift dokunmak ya da ikinci parmak da olur.')], [T('Işık patlaması'), `<span class="kb">${icon('nova')}</span>`, T('Bütün mermileri ışığa çevirir. Sayı, kaç tane kaldığını gösterir.')], [T('Duraklat'), `<span class="kb">${icon('pause')}</span>`, T('Sağ üst köşede.')]] },
  { id: 'bonus', t: T('Bonuslar'), icons: [['guc', T('Süreli bonuslar'), T('81. bölümden sonra çıkar. Üstünde simge taşıyan düşmanı vur, düşeni al.')], ['zincir', T('Kristal kabuk'), T('Düz ateşe dayanır. Çift güç, ışık patlaması ve havai fişek onu çabuk kırar.')], ['altin', T('Hazine kaçıran'), T('Yıldız kırığı saçarak uçar. Kaçmadan vurursan hazine ve bonus bırakır.')], ['simsek', T('Yeni silahlar'), T('Şimşek ve Hilal 81\'de, Havai fişek 121\'de, Güneş ışını 161\'de çıkar.')]] },
  { id: 'isaret', t: T('İşaretler'), icons: [['can', T('Gemi'), T('Kaç gemin kaldığı. Hepsi giderse bölüm baştan başlar.')], ['kalkan', T('Kalkan'), T('Mavi kutular. Her biri bir darbeyi karşılar.')], ['nova', T('Işık patlaması'), T('Düşman vurdukça ve mermi sıyırdıkça düğme dolar. Altın gibi parlayınca hazırdır.')], ['isik', T('Yıldız kırığı'), T('Kırılan yıldızların parçaları. Vurduğun düşmandan dökülür, atölyede gemini güçlendirir.')], ['boss', T('Kırmızı ve pembe mermi'), T('Düşman ateşi. Kaç. Turkuaz ve yeşil olanlar senin.')], ['kombo', T('Seri'), T('×2, ×3… Puanını katlar. Altındaki çizgi bitmeden yenisini vur.')], ['star', T('Yıldız'), T('Üç yıldız için gemi kaybetme, hiç darbe alma.')], ['igne', T('İğne'), T('Düz ve hızlı ateş. Aynı silahı topladıkça seviyesi artar.')], ['yelpaze', T('Yelpaze'), T('Geniş bir alana saçılır.')], ['mizrak', T('Mızrak'), T('Düşmanları ve kalkanları delip geçer.')], ['gudum', T('Ateş böceği'), T('Hedefini kendi bulur.')], ['cift', T('İkiz gemi'), T('Kaçırılan gemini kurtar, yan yana ateş edin.')]] },
];
}
const kc = (...k) => k.map(x => `<kbd class="kc">${x}</kbd>`).join('');
const pads = () => { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean).length; } catch { return 0; } };
const touchOnly = () => matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches && !pads();
// the guide: one tab per way to play, then what every instrument and find means
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const starsHTML = (n, c = '') => `<span class="stars ${c}" role="img" aria-label="${T('3 yıldızdan {0}', n)}">${[0, 1, 2].map(i => icon('star', i < n ? 'on' : '')).join('')}</span>`;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const VOYAGE = 8; // sectors on one page of the chart

export class UI {
  constructor(root, emit) {
    this.root = root; this._emit = emit || (() => {}); this.name = null; this.screen = null; this._t0 = 0; this._H = {}; this._toastN = 0;
    root.classList.add('ui'); root.innerHTML = '';
    root.style.setProperty('--frame', `url("${FRAME}")`); root.style.setProperty('--frame-thin', `url("${FRAME_THIN}")`);
    this.elHud = h('hud'); this.elFloats = h('floats'); this.elBanner = h('banners'); this.elTouch = h('touch'); this.elScreens = h('screens'); this.elDialog = h('stage'); this.elToasts = h('toasts');
    this.elToasts.setAttribute('role', 'status');
    root.append(this.elHud, this.elFloats, this.elBanner, this.elTouch, this.elScreens, this.elDialog, this.elToasts);
    this.#buildHud(); this.#buildFloats(); this.#buildTouch(); this.relabel(); this.setTheme(0);
    root.addEventListener('click', e => this.#click(e));
    root.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = e.target.closest?.('[data-e],[role=slider],.node'); if (b && b !== this._foc && this.screen?.contains(b) && !b.matches('.node, .cx')) this.#focus(b, true); });
    root.addEventListener('focusin', e => { const b = e.target.closest('[data-e],[role=slider],.node'); if (b && b !== this._foc) this.#mark(b); });
    // The browser must not also "click" a focused button when the game already forwards the key through nav().
    this._rep = false; this._holdKey = 0;
    this._kd = e => {
      this._rep = e.repeat;
      const k = e.code, ours = k === 'Enter' || k === 'Space' || k.startsWith('Arrow');
      if (ours && this.isBlocking()) { if (e.cancelable) e.preventDefault(); if ((k === 'Enter' || k === 'Space') && this._dlg?.full && !e.repeat) this.#holdStart(); }
    };
    this._ku = e => { if (e.code === 'Enter' || e.code === 'Space') { this.#holdEnd(); if (this.isBlocking() && e.cancelable) e.preventDefault(); } this._rep = false; };
    addEventListener('keydown', this._kd, true); addEventListener('keyup', this._ku, true);
    this._rs = () => { clearTimeout(this._rt); this._rt = setTimeout(() => { if (this.name === 'map') this.#mapLayout(); if (this.name === 'codex') this.#cxPaint(true); }, 120); };
    addEventListener('resize', this._rs);
    preloadPortraits();
  }
  #out(e, p) { this._emit(e, p); }
  #snd(name, who) { this._emit('uiSound', { name, who }); }

  setTheme(i) {
    const t = THEMES[clamp(i | 0, 0, THEMES.length - 1)], s = this.root.style; if (this._th === i) return; this._th = i;
    s.setProperty('--glow', t[0]); s.setProperty('--glow2', t[1]); s.setProperty('--glass', t[2]); s.setProperty('--deep', t[3]);
  }
  setLite(on) { this.root.classList.toggle('lite', !!on); } // no backdrop blur, for weak GPUs

  /* ================================================================ screens */
  #show(name, cls, html, { focus, keep } = {}) {
    const again = this.name === name && this.screen && keep, prev = this.screen;
    if (again) {
      const id = this._foc?.dataset.id, sc = prev.querySelector('.scroll')?.scrollTop;
      prev.innerHTML = html; prev.className = `screen s-${name} ${cls || ''} still`;
      if (sc) prev.querySelector('.scroll').scrollTop = sc;
      const f = id && prev.querySelector(`[data-id="${id}"]`); this.#focus(f || this.#items()[0], true); return prev;
    }
    if (prev) { prev.classList.add('out'); prev.inert = true; setTimeout(() => prev.remove(), 260); }
    const el = h(`screen s-${name} ${cls || ''}`, html); this.elScreens.append(el);
    this.screen = el; this.name = name; this._t0 = performance.now(); this._foc = null; this.root.classList.add('blocked'); this.root.dataset.screen = name;
    const f = focus && el.querySelector(focus) || this.#items()[0]; if (f) this.#focus(f, true);
    return el;
  }
  /** after a change of language: the words of this file, the labels that are built once, and the screen that is open */
  relabel() { words(); this._H.level = null; this._B = null; this.root.querySelectorAll('[data-al]').forEach(e => e.setAttribute('aria-label', T(e.dataset.al))); }
  hideScreen() {
    this._stop?.(); this._stop = null; const p = this.screen; this.screen = this.name = this._foc = null; this.root.classList.remove('blocked'); delete this.root.dataset.screen;
    if (p) { p.classList.add('out'); p.inert = true; setTimeout(() => p.remove(), 260); if (document.activeElement && this.root.contains(document.activeElement)) document.activeElement.blur(); }
  }

  title(o = {}) {
    this._boss = false; const { hasSave, continueLabel, version, log, pages, night, nightHint, yard, gift } = this._ti = o; this._hasSave = !!hasSave;
    // first the ways to play, then the things to look at; the wide menu sets them as two columns
    const items = [hasSave && line(T('Devam et'), 'continue', { hint: esc(continueLabel) }), line(hasSave ? T('Yeni oyun') : T('Oyuna başla'), 'new'), line(T('İki kişilik'), 'coop'), line(T('Bosslar'), 'bosses'), hasSave && (night ? line(T('Sonsuz gece'), 'night', { hint: nightHint }) : line(T('Sonsuz gece'), '#locked', { hint: T('10 bölüm bitirince açılır'), cls: 'lk' })),
      hasSave && line(T('Seyir haritası'), 'select', { cls: 'c2' }), log && line(T('Seyir defteri'), 'log', { cls: 'c2', hint: pages ? T('{0} yeni sayfa', pages) : '' }), yard && line(T('Tersane'), 'yard', { cls: 'c2' }), !hasSave && line(T('Nasıl oynanır'), '#help', { cls: 'c2' }), line(T('Ayarlar'), 'settings', { cls: 'c2' }), line(T('Emeği geçenler'), 'credits', { cls: 'c2' })].filter(Boolean);
    const el = this.#show('title', '', `
<div class="wm" role="img" style="--ox:${lensAt()}%" aria-label="${T('Yakamoz: Son Yıldız Bekçisi')}"><div class="wm-halo"></div><div class="wm-beam"></div>${wordmark()}<div class="wm-sea">${Array.from({ length: 9 }, (_, i) => `<i style="--k:${i}"></i>`).join('')}</div>${sonFener()}</div>
<nav class="menu${hasSave ? ' wide' : ''}">${items.join('')}</nav>${gift ? `<button type="button" class="gchip" data-e="gift" data-id="gift">${icon('bonus')}<span>${T('Hediyen hazır')}</span></button>` : ''}
${version ? `<p class="ver">${/^\d/.test(version) ? T('Sürüm {0}', version) : esc(version)}</p>` : ''}`);
    el.querySelector('.wm-sea').style.setProperty('--refl', `url("${reflectionURL()}")`);
  }

  night(d) { this.#show('night', 'dim deep', NT.night(d, esc), { focus: d.run && !d.going ? '[data-id=run]' : '[data-id=day]' }); }
  offer(d) { this.elToasts.replaceChildren(); this.#show('offer', 'dim', NT.offer(d, esc), { focus: '[data-id=o0]' }); this._t0 += 250; }
  gift(g, shards, got) { this.#show('gift', 'dim deep', NT.gift(g, shards, got, esc), { focus: '[data-id=go]' }); }
  yard(d) { const el = this.#show('yard', '', NT.yard(d), { focus: `[data-id=t${d.tab}]` }), free = el.querySelector('.cx-free'); let x = null; free.addEventListener('pointerdown', e => { x = e.clientX; free.setPointerCapture(e.pointerId); }); free.addEventListener('pointermove', e => { if (x === null) return; const dx = e.clientX - x; x = e.clientX; if (dx) this.#out('codexSpin', { dx }); }); const end = () => { x = null; }; free.addEventListener('pointerup', end); free.addEventListener('pointercancel', end); this._yn = 0; }
  yardList(rows, at, shards, got) {
    const el = this.screen, L = el.querySelector('.yd-l'), key = this._foc?.dataset.id, was = L.scrollLeft, top = L.scrollTop, first = !this._yn++; L.innerHTML = NT.yardItems(rows, at, esc); L.scrollLeft = was; L.scrollTop = top; el.querySelector('.yd-c').innerHTML = NT.yardCap(rows[at], esc); el.querySelector('.purse b').textContent = num(shards);
    const b = el.querySelector(first ? `[data-id=y${at}]` : `[data-id="${key === 'go' ? 'go' : 'y' + at}"]`) || el.querySelector(`[data-id=y${at}]`); this.#focus(b, true); const s = el.querySelector(`[data-id=y${at}]`), r = s.getBoundingClientRect(), q = L.getBoundingClientRect(); L.scrollBy({ left: r.left + r.width / 2 - q.left - q.width / 2, top: r.top + r.height / 2 - q.top - q.height / 2, behavior: first || reduced.matches ? 'instant' : 'smooth' });
    if (got && !reduced.matches) s.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], 420);
  }

  bosses({ list, last }) { // temporary: every boss, open from the start
    this._boss = true; const col = (t, a) => `<section><h3>${t}</h3><div class="bl">${a.map(b => `<button type="button" class="plate" ${act('bossPlay', { n: b.n })} data-id="b${b.n}"><em>${b.n}</em><strong>${esc(b.name)}</strong></button>`).join('')}</div></section>`;
    this.#show('bosses', 'dim', `<header class="top"><h2>${T('Bosslar')}</h2><p>${T('Hepsi açık. Yolculuktaki ilerlemen değişmez.')}</p></header>
<div class="bls scroll">${VOYAGES.map((v, i) => col(v[0], list.filter(b => Math.ceil(b.n / 40) === i + 1))).join('')}</div>
<footer class="foot">${btn(T('Geri'), 'back', { cls: 'ghost', ico: 'back' })}</footer>`, { focus: `[data-id=b${last || list[0].n}]` });
  }

  /* ---------------------------------------------------------------- the logbook: shelf of chapters, one chapter, awards; creatures and weapons use codex() */
  log(ch, at) {
    this._lg = ch; const n = ch.filter(c => c.state === 2).length, cur = at ?? (ch.find(c => c.fresh) || [...ch].reverse().find(c => c.state) || ch[0]).i;
    const el = this.#show('log', 'dim deep', `${LB.head('log', `${n} / ${ch.length}`)}<div class="shelf scroll">${LB.shelf(ch, VOYAGES, THEMES, esc)}</div>`, { focus: `[data-id=c${cur}]` });
    const box = el.querySelector('.shelf'), b = el.querySelector(`[data-id=c${cur}]`); box.scrollTop += b.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight * .3;
  }
  chapter(c, prev, next) { const el = this.#show('chapter', '', LB.chapter(c, VOYAGES[Math.floor(c.i / VOYAGE)][1], prev, next, esc), { focus: '[data-id=bk]' }); LB.faces(el); }
  awards(d) { const n = d.items.filter(a => a.got).length; this.#show('awards', 'dim deep', `${LB.head('awards', `${n} / ${d.items.length}`)}${LB.awards(d, esc)}`, { focus: '[data-id=tawards]' }); }
  codexLevel(n) { const e = this.screen?.querySelector('.cx-lv'); if (e) [...e.children].forEach((b, i) => b.classList.toggle('on', i < n)); }

  difficulty({ coop } = {}) {
    const o = [['hikaye', 'sakin', T('Hikâye'), T('Beş gemi, yavaş mermiler. Her bölüme bir kalkanla başlarsın.')], ['klasik', 'dalga', T('Klasik'), T('Üç gemi. İlk yolculuk için önerilen denge.')], ['usta', 'firtina', T('Usta'), T('İki gemi, dayanıklı düşmanlar, hızlı mermiler. Puanlar 1,6 kat.')]];
    this.#show('difficulty', 'dim', `<header class="top"><h2>${T('Deniz nasıl olsun?')}</h2><p>${!coop ? T('Sonra değiştirmek istersen yeni oyun başlatman gerekir.') : T('İki pilot aynı denizde uçar.') + (this._hasSave ? ' ' + T('Kaldığın bölümden sürer.') : '')}</p>${coop ? `<p class="need${touchOnly() ? ' must' : ''}">${touchOnly() ? T('İkinci pilot için bu cihaza klavye ya da oyun kolu bağlaman gerekir. Birinci pilot dokunarak uçar.') : pads() > 1 ? T('Herkes kendi oyun koluyla uçar.') : pads() ? T('Birinci pilot klavyede: WASD, Boşluk, sol Shift, E. İkinci pilot oyun kolunda.') : T('Birinci pilot {0} ikinci pilot {1} ile uçar.', kc('W', 'A', 'S', 'D'), kc('←', '↑', '↓', '→'))}</p>` : ''}</header>
<div class="tri">${o.map(([id, ic, t, d]) => `<button type="button" class="plate opt" ${act('difficulty', { id })} data-id="${id}">${icon(ic)}<strong>${t}</strong><span>${d}</span></button>`).join('')}</div>
<footer class="foot">${btn(T('Geri'), 'back', { cls: 'ghost', ico: 'back' })}</footer>`, { focus: '[data-id=klasik]' });
  }

  /* ---------------------------------------------------------------- sea chart */
  map({ sectors, current }) {
    this._map = { sectors, levels: sectors.flatMap((s, i) => s.levels.map(l => ({ ...l, s: i }))) }; const L = this._map.levels;
    const total = L.reduce((a, l) => a + (l.stars || 0), 0);
    this._map.sel = clamp((current || 1), 1, L.length); const two = sectors.length > VOYAGE; this._map.page = Math.floor(L[this._map.sel - 1].s / VOYAGE);
    this.#show('map', 'dim', `<header class="map-top">${btn(T('Geri'), 'back', { cls: 'ghost', ico: 'back' })}<h2>${T('Seyir haritası')}</h2>${two ? `<div class="voy" role="tablist" aria-label="${T('Yolculuk')}">${VOYAGES.map(([a, b], i) => `<button type="button" role="tab" data-e="#page" data-v="${i}"><small>${a}</small><span>${b}</span></button>`).join('')}</div>` : ''}<span class="tot">${icon('star', 'on')}${total}<small>/ ${L.length * 3}</small></span></header>
<div class="chart"><div class="chart-in"></div></div><aside class="log"></aside>`);
    this.#mapLayout();
    const c = this.screen.querySelector('.chart'); let drag = null; // mouse drag pans the chart; touch scrolls natively
    c.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.target.closest('button')) drag = [e.clientX, e.clientY, c.scrollLeft, c.scrollTop]; });
    c.addEventListener('pointermove', e => { if (drag && e.buttons) { c.scrollLeft = drag[2] - e.clientX + drag[0]; c.scrollTop = drag[3] - e.clientY + drag[1]; } else drag = null; });
  }
  #mapLayout() {
    const M = this._map, scr = this.screen, box = scr.querySelector('.chart'), inn = box.querySelector('.chart-in'), R = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const W0 = innerWidth, H0 = scr.clientHeight || innerHeight, mode = H0 < 30 * R && W0 > H0 ? 'row' : W0 < 52 * R || W0 < H0 ? 'col' : 'sheet'; scr.dataset.mode = mode;
    const bw = box.clientWidth, bh = box.clientHeight, S0 = M.page * VOYAGE, S = Math.min(VOYAGE, M.sectors.length - S0), L0 = M.levels.findIndex(l => l.s === S0), LV = M.levels.filter(l => l.s >= S0 && l.s < S0 + S), open = s => LV.some(l => l.s === s && l.unlocked), pos = [], cells = [];
    let W = bw, H = bh; const pad = mode === 'sheet' ? 2.2 * R : 1.4 * R, colH = Math.max(14.5 * R, bh / 3.4);
    if (mode === 'row') W = S * 21 * R + pad * 2; if (mode === 'col') H = S * colH + pad * 2;
    const per = Math.ceil(S / 2);
    for (let s = 0; s < S; s++) {
      let x, y, w, hh, dir = 1;
      if (mode === 'sheet') { const r = s < per ? 0 : 1; w = (W - pad * 2) / per; hh = (H - pad * 2) / 2; dir = r ? -1 : 1; x = pad + (r ? 2 * per - 1 - s : s) * w; y = pad + r * hh; }
      else if (mode === 'row') { w = 21 * R; hh = H - pad * 2; x = pad + s * w; y = pad; }
      else { w = W - pad * 2; hh = colH; x = pad; y = pad + s * hh; dir = s % 2 ? -1 : 1; }
      cells.push({ x, y, w, h: hh, dir });
      const n = M.sectors[S0 + s].levels.length, wave = [[.10, -.10, .10, -.10, .04], [-.06, .11, -.07, .10, -.04], [.08, .0, -.11, .06, .0], [-.05, -.11, .10, -.04, .08]][s % 4];
      for (let i = 0; i < n; i++) { const u = (i + .5) / n, base = mode === 'sheet' ? .70 : mode === 'row' ? .66 : .68; pos.push([x + (dir > 0 ? u : 1 - u) * w, y + hh * (base + wave[i % 5] * (mode === 'row' ? 1.25 : 1.05))]); }
    }
    M.pos = []; pos.forEach((p, i) => { M.pos[L0 + i] = p; }); M.first = L0; M.end = L0 + LV.length; scr.querySelectorAll('.voy button').forEach(b => { b.setAttribute('aria-selected', +b.dataset.v === M.page); }); const route = [], edge = mode === 'sheet' ? .95 * R : .85 * R; // the course swings out to the margin where it changes rows, clear of the names
    pos.forEach((p, i) => { route.push(p); const a = cells[LV[i].s - S0], b = LV[i + 1] && cells[LV[i + 1].s - S0]; if (b && b.y > a.y + 4) { const x = p[0] > W / 2 ? W - edge : edge; route.push([x, p[1] + (pos[i + 1][1] - p[1]) * .3], [x, p[1] + (pos[i + 1][1] - p[1]) * .7]); } }); const upTo = i => route.slice(0, route.indexOf(pos[i]) + 1); inn.style.width = W + 'px'; inn.style.height = H + 'px';
    const path = pts => { let d = `M${pts[0].map(v => v.toFixed(1)).join(' ')}`; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c, k = .18; d += `C${[b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k, c[0], c[1]].map(v => v.toFixed(1)).join(' ')}`; } return d; };
    const top = M.levels.reduce((a, l, i) => l.unlocked ? i : a, 0), last = Math.min(top - L0, LV.length - 1), rnd = rng(77 + M.page * 31), g = 4.6 * R; let svg = '';
    for (let x = pad; x < W - pad * .5; x += g) svg += `<path class="gr" d="M${x} 0V${H}"/>`; for (let y = pad; y < H - pad * .5; y += g) svg += `<path class="gr" d="M0 ${y}H${W}"/>`;
    // rhumb lines radiating from the chart's rose
    const rose = mode === 'sheet' ? [W / 2, H / 2 - .2 * R] : mode === 'row' ? [pad + 21 * R, pad + 2 * R] : [W / 2, H / 2];
    for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, l = W + H; svg += `<path class="rh" d="M${rose[0]} ${rose[1]}l${(Math.cos(a) * l).toFixed(0)} ${(Math.sin(a) * l).toFixed(0)}"/>`; }
    cells.forEach((c, s) => { // depth contours, one family of closed lines per sector
      const cx = c.x + c.w / 2, cy = c.y + c.h * .62, ph = [rnd() * 6, rnd() * 6, rnd() * 6];
      let rings = '';
      for (let k = 0; k < 4; k++) { const f = 1.12 - k * .2, pts = []; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = f * (1 + .13 * Math.sin(a * 2 + ph[0] + k * .3) + .09 * Math.sin(a * 3 + ph[1]) + .06 * Math.sin(a * 5 + ph[2] + k)); pts.push([cx + Math.cos(a) * r * c.w * .5, cy + Math.sin(a) * r * c.h * .36]); } pts.push(pts[0]); rings += `<path d="${path(pts)}Z"/>`; }
      svg += `<g class="depth${open(S0 + s) ? '' : ' far'}" style="--c:${THEMES[(S0 + s) % THEMES.length][0]}">${rings}</g>`;
      for (let i = 0; i < 9; i++) svg += `<text class="snd" x="${(c.x + rnd() * c.w).toFixed(0)}" y="${(c.y + c.h * (.3 + rnd() * .66)).toFixed(0)}">${Math.round((S0 + s + 1) * (12 + rnd() * 30))}</text>`;
    });
    const er = Math.min(4.2 * R, cells[0].h * .3);
    cells.forEach((c, s) => { svg += `<g class="emb${open(S0 + s) ? '' : ' far'}" style="--c:${THEMES[(S0 + s) % THEMES.length][0]}" transform="translate(${(c.x + .8 * R).toFixed(1)} ${(c.y + .5 * R).toFixed(1)}) scale(${(er / 100).toFixed(3)})">${EMBLEMS[S0 + s] || EMBLEMS[7]}</g>`; });
    svg += `<path class="rt" d="${path(route)}"/>${last > 0 ? `<path class="rt-glow" d="${path(upTo(last))}"/><path class="rt-done" d="${path(upTo(last))}"/>` : ''}`;
    if (mode === 'sheet') svg += `<g class="rose" transform="translate(${rose[0]} ${rose[1]}) scale(${(R / 16).toFixed(3)})"><circle r="25"/><circle r="21"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path transform="rotate(${a})" d="M0 ${a % 90 ? -17 : -33}L${a % 90 ? 2.6 : 4.6} -5 0 0Z"/><path class="f" transform="rotate(${a})" d="M0 ${a % 90 ? -17 : -33}L${a % 90 ? -2.6 : -4.6} -5 0 0Z"/>`).join('')}</g>`;
    inn.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${svg}</svg>
${cells.map((c, s) => `<div class="sec${open(S0 + s) ? '' : ' far'}" style="left:${c.x + er + 1.3 * R}px;top:${c.y + .7 * R}px;width:${c.w - er - 1.6 * R}px;--c:${THEMES[(S0 + s) % THEMES.length][0]}"><b>${esc(M.sectors[S0 + s].name)}</b><i>${esc(M.sectors[S0 + s].sub)}</i></div>`).join('')}
${LV.map((l, i) => `<button type="button" class="node k-${l.kind}${l.unlocked ? '' : ' locked'}${L0 + i === top ? ' now' : ''}" data-n="${l.n}" style="left:${pos[i][0].toFixed(1)}px;top:${pos[i][1].toFixed(1)}px;--c:${THEMES[l.s % THEMES.length][0]}" aria-label="${T('{0}. bölüm', l.n)}, ${esc(l.name)}${l.unlocked ? '' : ', ' + T('kilitli')}"><span class="disc">${l.kind === 'boss' ? icon('boss') : l.kind === 'bonus' ? icon('bonus') : l.n}</span>${l.unlocked && l.stars ? `<span class="ns">${[0, 1, 2].map(k => `<u${k < l.stars ? ' class="on"' : ''}></u>`).join('')}</span>` : ''}</button>`).join('')}`;
    inn.onclick = e => { const n = e.target.closest('.node'); if (!n) return; const v = +n.dataset.n; if (M.sel === v && M.levels[v - 1].unlocked && this._armed) { this.#snd('ok'); this.#out('play', { n: v }); } else { this.#snd('move'); this.#mapSelect(v); this._armed = true; } };
    this._armed = false; this.#mapSelect(M.sel, true);
  }
  #mapPage(p, n) { // turn the chart over; lands on the furthest open level of that voyage unless told where
    const M = this._map; if (p === M.page) return; M.page = p; const on = M.levels.filter(l => Math.floor(l.s / VOYAGE) === p), far = on.filter(l => l.unlocked).pop() || on[0]; M.sel = n || far.n; this.screen.querySelector('.chart').scrollTo(0, 0); this.#mapLayout();
    if (!reduced.matches) this.screen.querySelector('.chart-in').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
  }
  #mapSelect(n, jump) {
    const M = this._map, l = M.levels[n - 1], s = M.sectors[l.s], scr = this.screen; M.sel = n;
    const node = scr.querySelector(`.node[data-n="${n}"]`); scr.querySelector('.node.sel')?.classList.remove('sel'); node.classList.add('sel'); this.#focus(node, true); this.setTheme(l.s);
    const box = scr.querySelector('.chart'), [x, y] = M.pos[n - 1]; box.scrollTo({ left: x - box.clientWidth / 2, top: y - box.clientHeight / 2, behavior: jump || reduced.matches ? 'instant' : 'smooth' });
    scr.querySelector('.log').innerHTML = `<div class="log-in"><svg class="emb big" viewBox="0 0 100 100" aria-hidden="true">${EMBLEMS[l.s]}</svg><p class="lg-s">${esc(s.name)}</p><h3><em>${n}</em>${esc(l.name)}</h3><p class="lg-k">${KIND[l.kind]}</p>
${l.unlocked ? `<div class="lg-st">${starsHTML(l.stars || 0)}</div><p class="lg-b">${l.best ? T('En iyi puan {0}', `<b>${num(l.best)}</b>`) : T('Henüz geçilmedi')}</p>` : `<p class="lg-b">${T('Önce {0}. bölümü bitir.', n - 1)}</p>`}<ul class="lg-g">${GOALS[l.kind].map((g, i) => `<li class="${i < (l.stars || 0) ? 'on' : ''}">${icon('star')}${g}</li>`).join('')}</ul></div>
${l.unlocked ? btn(T('Oyna'), 'play', { cls: 'primary', p: { n } }) : `<span class="btn primary off">${icon('lock')}<span>${T('Kilitli')}</span></span>`}`;
  }

  /* ---------------------------------------------------------------- settings */
  settings(d) {
    this._set = { ...d, lang };
    const sl = (k, t, s) => `<div class="row"><span id="l-${k}">${t}${s ? `<small>${s}</small>` : ''}</span><div class="slider" role="slider" tabindex="0" aria-labelledby="l-${k}" aria-valuemin="0" aria-valuemax="100" data-k="${k}"><div class="tk"><i></i></div><b></b></div></div>`;
    const tg = (k, t, s) => `<button type="button" class="row tgl" role="switch" data-k="${k}" data-e="#toggle" data-id="${k}"><span>${t}${s ? `<small>${s}</small>` : ''}</span><i class="sw"></i></button>`;
    const has = k => k in d && d[k] !== undefined, q = [['auto', T('Otomatik')], [0, T('Düşük')], [1, T('Orta')], [2, T('Yüksek')], [3, 'Ultra']];
    this.#show('settings', 'dim', `<div class="plate sheet"><header><h2>${T('Ayarlar')}</h2></header><div class="scroll">
<section><div class="row col" data-k="lang"><span>${T('Dil')}${lang === 'en' ? '' : '<small>Language</small>'}</span><div class="seg" role="radiogroup" aria-label="${T('Dil')}">${LANGS.map(([v, t]) => `<button type="button" role="radio" lang="${v}" data-e="#lang" data-v="${v}" data-id="l${v}">${t}</button>`).join('')}</div></div></section>
<section>${sl('music', T('Müzik'))}${sl('sfx', T('Efekt sesleri'))}</section>
<section><div class="row col" data-k="quality"><span>${T('Görüntü kalitesi')}<small>${T('Takılırsa düşür.')}</small></span><div class="seg" role="radiogroup" aria-label="${T('Görüntü kalitesi')}">${q.map(([v, t]) => `<button type="button" role="radio" data-e="#seg" data-v="${v}" data-id="q${v}">${t}</button>`).join('')}</div></div>
${typeof d.shake === 'number' ? sl('shake', T('Sarsıntı'), T('Patlamalarda ekran titrer.')) : has('shake') ? tg('shake', T('Sarsıntı')) : ''}${has('fps') ? tg('fps', T('Kare hızını göster')) : ''}</section>
<section>${has('autofire') ? tg('autofire', T('Otomatik ateş'), T('Tuşa basmadan ateş eder.')) : ''}${has('haptics') ? tg('haptics', T('Titreşim'), T('Telefonda ve oyun kolunda.')) : ''}${has('invert') ? tg('invert', T('Dikey ekseni ters çevir')) : ''}</section>
<section><button type="button" class="row tgl" data-e="#help" data-id="help"><span>${T('Kontroller ve işaretler')}</span>${icon('next')}</button></section>
<section><button type="button" class="row danger" data-e="#reset" data-id="reset"><span>${T('Kayıtlı ilerlemeyi sil')}</span></button></section></div>
<footer>${btn(T('Tamam'), 'back', { cls: 'primary', id: 'ok' })}</footer></div>`);
    this.screen.querySelectorAll('.slider').forEach(s => {
      const set = e => { const r = s.querySelector('.tk').getBoundingClientRect(); this.#setVal(s.dataset.k, Math.round(clamp((e.clientX - r.left) / r.width, 0, 1) * 20) / 20); };
      s.onpointerdown = e => { s.setPointerCapture(e.pointerId); this.#focus(s, true); set(e); }; s.onpointermove = e => { if (s.hasPointerCapture(e.pointerId)) set(e); };
    });
    this.#setPaint();
  }
  #setVal(k, v) { if (this._set[k] === v) return; this._set[k] = v; this.#setPaint(); this.#out('setting', { key: k, value: v }); }
  #setPaint() {
    const d = this._set; if (!this.screen) return;
    this.screen.querySelectorAll('[data-k]').forEach(e => {
      const v = d[e.dataset.k];
      if (e.classList.contains('slider')) { const p = Math.round((+v || 0) * 100); e.style.setProperty('--v', p / 100); e.setAttribute('aria-valuenow', p); e.querySelector('b').textContent = p; }
      else if (e.classList.contains('tgl')) e.setAttribute('aria-checked', !!v);
      else e.querySelectorAll('[role=radio]').forEach(b => b.setAttribute('aria-checked', b.dataset.v === String(v)));
    });
  }

  /* ---------------------------------------------------------------- the guide. It lives inside the UI: it opens over the title, pause or settings and returns there by itself */
  #help() {
    const from = this.name; if (from === 'title' && !this._ti) return; this._from = from; const mouse = matchMedia('(pointer:coarse)').matches;
    this._tab = pads() ? 2 : mouse ? 3 : this.root.classList.contains('coop') && from !== 'title' ? 1 : 0;
    this.#show('help', 'dim', `<div class="plate sheet hp"><header><h2>${T('Nasıl oynanır')}</h2></header><div class="seg tabs" role="tablist">${HELP.map((g, i) => `<button type="button" role="tab" data-e="#tab" data-v="${i}" data-id="t${i}">${g.t}</button>`).join('')}</div><div class="scroll hp-b" role="tabpanel"></div><footer>${btn(T('Tamam'), '#helpend', { cls: 'primary', id: 'ok' })}</footer></div>`, { focus: `[data-v="${this._tab}"]` });
    this.#helpTab(this._tab);
  }
  #helpTab(i) {
    this._tab = clamp(i, 0, HELP.length - 1); const g = HELP[this._tab], el = this.screen, box = el.querySelector('.hp-b');
    el.querySelectorAll('[role=tab]').forEach((b, k) => { b.setAttribute('aria-selected', k === this._tab); if (k === this._tab) { this.#focus(b, true); b.scrollIntoView({ block: 'nearest', inline: 'center' }); } });
    box.innerHTML = g.icons ? `<ul class="hp-i">${g.icons.map(([ic, t, d]) => `<li>${icon(ic)}<div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul>`
      : `<table class="hp-k${g.head ? ' two' : ''}">${g.head ? `<tr>${g.head.map(x => `<th>${x}</th>`).join('')}</tr>` : ''}${g.rows.map(([t, k, d]) => `<tr><th>${t}</th>${d ? `<td>${k}</td><td>${d}</td>` : `<td class="wd" colspan="2">${k}</td>`}</tr>`).join('')}</table>${g.note ? `<p class="hp-n">${g.note}</p>` : ''}`;
    box.scrollTop = 0;
  }
  #helpEnd() { const f = this._from; if (f === 'settings') { this.settings(this._set); const b = this.screen.querySelector('[data-id=help]'); this.#focus(b, true); } else if (f === 'pause') { this.pause(this._pz); this.#focus(this.screen.querySelector('[data-id=help]'), true); } else this.title(this._ti); }

  pause(o = {}) {
    const { level, name, night, wave, picks } = this._pz = o;
    this.#show('pause', 'dim', `<div class="pz"><h2>${T('Demir attın')}</h2><p>${level ? T('{0}. bölüm', level) : ''}${name ? `${level ? ', ' : ''}${esc(name)}` : ''}${night ? ', ' + T('{0}. dalga', wave) : ''}</p>${night ? NT.chips(picks, esc) : ''}<nav class="menu">${line(T('Devam et'), 'resume')}${line(night ? T('Geceyi baştan başlat') : T('Bölümü baştan başlat'), 'restart')}${line(T('Kontroller'), '#help', { id: 'help' })}${line(T('Ayarlar'), 'settings')}${line(T('Ana menüye dön'), 'quit', { hint: night ? T('Son seçimden sürer') : '' })}</nav></div>`);
  }

  /* ---------------------------------------------------------------- hangar */
  hangar({ shards, items = [], next, coop }) {
    const prev = this.name === 'hangar' ? this._hang : null; this._hang = Object.fromEntries(items.map(i => [i.id, i.level])); this._shards = shards;
    const it = i => {
      const full = i.level >= i.max, poor = !full && i.cost > shards, seg = 270 / i.max, A = d => { const a = (d - 225) * Math.PI / 180; return `${(50 + Math.cos(a) * 44).toFixed(1)} ${(50 + Math.sin(a) * 44).toFixed(1)}`; };
      const arcs = Array.from({ length: i.max }, (_, k) => `<path class="${k < i.level ? 'on' : ''}" d="M${A(k * seg + (i.max > 1 ? Math.min(5, 26 / i.max) : 0))}A44 44 0 ${seg > 190 ? 1 : 0} 1 ${A((k + 1) * seg - (i.max > 1 ? Math.min(5, 26 / i.max) : 0))}"/>`).join('');
      return `<button type="button" class="up${full ? ' maxed' : ''}${poor ? ' poor' : ''}${prev && i.level > prev[i.id] ? ' got' : ''}" data-e="${full ? '#full' : poor ? '#poor' : 'buy'}" data-p='{"id":"${esc(i.id)}"}' data-id="${esc(i.id)}"><span class="dial"><svg viewBox="0 0 100 100" aria-hidden="true">${arcs}</svg>${icon(i.icon && i.icon in ICONS ? i.icon : i.id)}</span><span class="up-t"><strong>${esc(i.name)}</strong><span>${esc(i.desc)}</span><small class="sr">${T('Seviye {0}, en çok {1}', i.level, i.max)}</small></span><span class="cost">${full ? T('En üst') : `${icon('isik')}${num(i.cost)}`}</span></button>`;
    };
    this.#show('hangar', 'dim', `<header class="hg-top"><div><h2>${T('Atölye')}</h2><p>${coop ? T('Donanım iki gemiye de takılır.') : T('Topladığın yıldız kırıkları burada donanıma dönüşür.')}</p></div><div class="purse">${icon('isik')}<b>${num(shards)}</b></div></header>
<div class="ups scroll">${items.map(it).join('')}</div>
<footer class="foot"><i></i>${btn(T('Denize açıl') + (next ? `<small>${T('{0}. bölüm: {1}', next.n, esc(next.name))}</small>` : ''), 'next', { cls: 'primary', ico: 'can', id: 'next' })}</footer>`, { keep: true, focus: '[data-id=next]' });
  }

  choice({ speaker, text, options = [] }) {
    const c = CHARACTERS[speaker];
    this.#show('choice', 'dim deep', `<div class="ch-top"><div class="ch-pt"></div><div class="ch-tx">${c ? `<h3 style="--tone:${c.tone}">${esc(c.name)}</h3>` : ''}<p>${esc(text)}</p></div></div>
<div class="ch-op n${options.length}">${options.map(o => `<button type="button" class="plate opt" ${act('choice', { id: o.id })} data-id="${esc(o.id)}"><strong>${esc(o.label)}</strong>${o.hint ? `<span>${esc(o.hint)}</span>` : ''}</button>`).join('')}</div>`);
    if (c) this.screen.querySelector('.ch-pt').append(createPortrait(speaker)); this._t0 += 500;
  }

  results({ n, name, kind = 'normal', stats = [], stars = 0, score = 0, best, isRecord, shards, perfect }) {
    const el = this.#show('results', 'dim', `<div class="plate res"><header><p>${T('{0}. bölüm', n)}</p><h2>${esc(name)}</h2></header>
<div class="medals">${[0, 1, 2].map(i => `<span class="md${i < stars ? ' on' : ''}" style="--i:${i}">${icon('star')}</span>`).join('')}</div>
<p class="goal">${stars >= 3 ? (kind === 'bonus' ? T('Hepsini vurdun') : T('Hiç darbe almadın')) : T('{0}. yıldız için: {1}', stars + 1, (GOALS[kind] || GOALS.normal)[stars].toLocaleLowerCase(lang))}</p>
<p class="sc" data-v="${score}">${num(reduced.matches ? score : 0)}</p>
<p class="rec">${isRecord ? `${icon('record')}<span>${T('Yeni rekor')}</span>` : best ? T('En iyi puan {0}', num(best)) : ''}${perfect && kind === 'bonus' ? `<span class="pf">${T('+{0} puan', num(10000))}</span>` : ''}</p>
<dl>${stats.map(s => `<div><dt>${esc(s.label)}</dt><i></i><dd>${typeof s.value === 'number' ? num(s.value) : esc(s.value)}</dd></div>`).join('')}${shards != null ? `<div><dt>${T('Yıldız kırığı')}</dt><i></i><dd>${icon('isik')}${num(shards)}</dd></div>` : ''}</dl>
<footer>${btn(this._boss ? T('Bosslar') : T('Harita'), 'map', { cls: 'ghost' })}${btn(T('Tekrar'), 'retry', { cls: 'ghost' })}${btn(T('Devam'), 'next', { cls: 'primary', id: 'next' })}</footer></div>`, { focus: '[data-id=next]' });
    if (!reduced.matches) { const sc = el.querySelector('.sc'), t0 = performance.now() + 250; const step = t => { const k = clamp((t - t0) / 1100, 0, 1), e = 1 - (1 - k) ** 4; sc.textContent = num(score * e); if (k < 1 && this.screen === el) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  }

  gameover(o) {
    const { n, name, score, continues, tip, endless, wave, bestWave, isRecord } = o;
    const go = l => btn(l, 'retry', { cls: 'primary' });
    this.#show('gameover', 'dim deep', `<div class="go${endless ? ' night' : ''}"><svg class="lamp" viewBox="0 0 100 100" aria-hidden="true">${EMBLEMS[endless ? 7 : 6]}</svg><h2>${endless ? T('Gece bitti') : T('Fener söndü')}</h2>
${endless ? `<p class="wv"><b>${num(wave)}</b><span>${T('dalga dayandın')}</span></p><p class="rec">${isRecord ? `${icon('record')}<span>${o.recScore ? T('Yeni puan rekoru') : T('Yeni rekor')}</span>` : bestWave ? o.day ? T('Bugünkü en iyin {0} dalga', num(bestWave)) : T('En uzun gecen {0} dalga', num(bestWave)) : ''}</p><p class="sc">${num(score)}</p>${NT.nightEnd(o, esc)}` : `<p class="go-l">${T('{0}. bölüm', n)}, ${esc(name)}</p><p class="sc">${num(score)}</p>`}${tip ? `<p class="tip">${esc(tip)}</p>` : ''}
<footer>${endless ? go(T('Yeniden dene')) + btn(T('Sonsuz gece'), 'night', { cls: 'ghost' }) : (continues === 0 ? '' : go(T('Yeniden dene') + (typeof continues === 'number' && isFinite(continues) ? ` (${continues})` : ''))) + btn(this._boss ? T('Bosslar') : T('Harita'), 'map', { cls: 'ghost' })}${btn(T('Ana menü'), 'quit', { cls: 'ghost' })}</footer></div>`); this._t0 += 500;
  }

  /* ---------------------------------------------------------------- the log of creatures: the game turns the model in the free water */
  codex({ entries = [], index = 0, tab = 'codex' }) {
    this._cx = { entries, i: clamp(index | 0, 0, Math.max(0, entries.length - 1)) }; const G = { enemy: T('Derinliler'), boss: T('Büyükler'), ship: T('Gemiler'), weapon: T('Silahlar'), buff: T('Bonuslar') }; let k = null;
    const rows = entries.map((e, i) => `${e.kind !== k ? `<h3>${G[k = e.kind] || ''}</h3>` : ''}<button type="button" class="cx${e.seen ? '' : ' un'}" data-e="#cx" data-i="${i}">${e.seen ? esc(e.name) : T('Bilinmeyen')}</button>`).join('');
    const el = this.#show('codex', '', `<div class="cx-free"></div>${LB.head(tab, `${entries.filter(e => e.seen).length} / ${entries.length}`)}<div class="cx-col">
<div class="cx-list">${rows}</div><article class="cx-cap" aria-live="polite"></article>
<div class="cx-step"><button type="button" class="rb" data-e="#prev" aria-label="${T('Önceki')}">${icon('next', 'flip')}</button><span></span><button type="button" class="rb" data-e="#next" aria-label="${T('Sonraki')}">${icon('next')}</button></div></div>`);
    const free = el.querySelector('.cx-free'); let x = null; // drag on open water spins the model
    free.addEventListener('pointerdown', e => { x = e.clientX; free.setPointerCapture(e.pointerId); free.classList.add('grab'); });
    free.addEventListener('pointermove', e => { if (x === null) return; const dx = e.clientX - x; if (dx) { x = e.clientX; this.#out('codexSpin', { dx }); } });
    const end = () => { x = null; free.classList.remove('grab'); }; free.addEventListener('pointerup', end); free.addEventListener('pointercancel', end);
    const cap = el.querySelector('.cx-cap'); let sx = null, sy = 0; // swipe on the page turns it
    cap.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; cap.setPointerCapture(e.pointerId); });
    cap.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) this.#cxGo(this._cx.i + (dx < 0 ? 1 : -1)); }); cap.addEventListener('pointercancel', () => { sx = null; });
    this.#cxPaint(true);
  }
  #cxGo(i) { const C = this._cx, n = C.entries.length; if (!n) return; i = (i + n) % n; if (i === C.i) return; C.i = i; this.#snd('move'); this.#cxPaint(); this.#out('codexSelect', { index: i }); }
  #cxPaint(jump) {
    const C = this._cx, e = C.entries[C.i], el = this.screen, list = el.querySelector('.cx-list'); if (!e) return;
    list.querySelector('.sel')?.classList.remove('sel'); const b = list.querySelector(`[data-i="${C.i}"]`); b.classList.add('sel'); this.#focus(b, true);
    const L = list.getBoundingClientRect(), r = b.getBoundingClientRect(); list.scrollBy({ left: r.left + r.width / 2 - L.left - L.width / 2, top: r.top + r.height / 2 - L.top - L.height / 2, behavior: jump || reduced.matches ? 'instant' : 'smooth' });
    el.querySelector('.cx-step span').textContent = `${C.i + 1} / ${C.entries.length}`;
    const cap = el.querySelector('.cx-cap'); cap.scrollTop = 0; cap.classList.toggle('un', !e.seen);
    cap.innerHTML = e.seen ? `<h2>${esc(e.name)}</h2>${e.sub ? `<p class="cx-sub">${esc(e.sub)}</p>` : ''}<p class="cx-t">${esc(e.text)}</p>${e.kind === 'weapon' ? `<p class="cx-lv" aria-label="${T('Silah kademeleri')}"><b>I</b><b>II</b><b>III</b><b>IV</b></p>` : ''}${e.stats?.length ? `<dl class="cx-st">${e.stats.map(s => `<div><dt>${esc(s.label)}</dt><dd>${typeof s.value === 'number' ? num(s.value) : esc(s.value)}</dd></div>`).join('')}</dl>` : ''}` : `<h2>${T('Bilinmeyen')}</h2><p class="cx-t">${e.from ? T('Onu ilk kez topladığında bu sayfa dolacak.') : T('Onu ilk kez yendiğinde bu sayfa dolacak.')}</p>`;
    if (!jump && !reduced.matches) cap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  }

  ending({ title, paragraphs = [], stats = [] }) {
    const el = this.#show('ending', 'deep', `<div class="en-p" aria-live="polite"></div>`), host = el.firstElementChild; let i = -1, tm = 0, fin = false;
    const next = () => {
      clearTimeout(tm); i++;
      const old = host.querySelector('p:not(.gone)'); if (old) { old.classList.add('gone'); setTimeout(() => old.remove(), 1200); }
      if (i < paragraphs.length) { const p = h('', esc(paragraphs[i]), 'p'); host.append(p); tm = setTimeout(next, 3200 + T(paragraphs[i]).length * 58); }
      else { fin = true; el.insertAdjacentHTML('beforeend', `<div class="en-f"><h2>${esc(title)}</h2><dl>${stats.map(s => `<div><dt>${esc(s.label)}</dt><i></i><dd>${typeof s.value === 'number' ? num(s.value) : esc(s.value)}</dd></div>`).join('')}</dl><footer>${btn(T('Emeği geçenler'), 'credits', { cls: 'primary' })}${btn(T('Ana menü'), 'quit', { cls: 'ghost' })}</footer></div>`); this._t0 = performance.now() + 700; this.#focus(this.#items()[0], true); }
    };
    this._adv = () => { if (!fin && performance.now() - this._t0 > 700) { this._t0 = performance.now(); next(); } };
    el.addEventListener('click', e => { if (!e.target.closest('button')) this._adv(); }); this._stop = () => { clearTimeout(tm); this._adv = null; };
    tm = setTimeout(next, 700); this._endJump = () => { i = paragraphs.length - 1; next(); };
  }

  credits({ lines = [] }) { // plain strings, '# Heading', '' for a pause, or {role, name}
    const r = l => l && typeof l === 'object' ? `<p class="cr"><span>${esc(l.role)}</span><b>${esc(l.name)}</b></p>` : !l ? '<br>' : /^#/.test(l) ? `<h3>${esc(l.replace(/^#+\s*/, ''))}</h3>` : `<p>${esc(l)}</p>`;
    const el = this.#show('credits', 'dim deep', `<div class="roll"><div class="roll-in">${wordmark()}${lines.map(r).join('')}</div></div><footer class="foot">${btn(T('Geri'), 'back', { cls: 'ghost', ico: 'back' })}</footer>`), inn = el.querySelector('.roll-in');
    if (reduced.matches) { el.querySelector('.roll').classList.add('scroll'); return; }
    const H0 = el.clientHeight, H1 = inn.offsetHeight; const a = inn.animate([{ transform: `translateY(${H0 * .62}px)` }, { transform: `translateY(${-H1}px)` }], { duration: (H0 * .62 + H1) / (H0 / 13) * 1000, iterations: Infinity }); this._roll = a;
  }

  /* ================================================================ focus, clicks, nav */
  #items() { return this.screen ? [...this.screen.querySelectorAll('button[data-e],[role=slider],.node')].filter(e => e.offsetParent !== null) : []; }
  #mark(b) { this._foc?.classList.remove('f'); this._foc = b; b.classList.add('f'); }
  #focus(b, silent) { if (!b) return; if (!silent && b !== this._foc) this.#snd('move'); this.#mark(b); b.focus({ preventScroll: true }); if (!b.classList.contains('node') && b.closest('.scroll')) b.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth' }); }
  #click(e) {
    const b = e.target.closest('[data-e]'); if (!b || b.closest('[inert]')) return; const ev = b.dataset.e;
    if (ev === '#here') return;
    if (ev === '#page') { this.#snd('move'); return this.#mapPage(+b.dataset.v); }
    if (ev === '#locked') return this.#snd('no');
    if (ev === '#cx') return this.#cxGo(+b.dataset.i);
    if (ev === '#prev' || ev === '#next') return this.#cxGo(this._cx.i + (ev === '#next' ? 1 : -1));
    if (ev === '#help') { this.#snd('ok'); return this.#help(); } if (ev === '#helpend') { this.#snd('back'); return this.#helpEnd(); } if (ev === '#tab') { this.#snd('move'); return this.#helpTab(+b.dataset.v); }
    
    if (ev === '#toggle') { this.#snd('ok'); return this.#setVal(b.dataset.k, !this._set[b.dataset.k]); }
    if (ev === '#lang') { this.#snd('ok'); if (b.dataset.v !== lang) { this.#out('setting', { key: 'lang', value: b.dataset.v }); this.settings({ ...this._set }); this.#focus(this.screen.querySelector(`[data-id=l${lang}]`), true); } return; }
    if (ev === '#seg') { this.#snd('ok'); const v = b.dataset.v; return this.#setVal('quality', v === 'auto' ? v : +v); }
    if (ev === '#poor' || ev === '#full') { this.#snd('no'); if (!reduced.matches) b.animate([{ transform: 'translateX(-.25rem)' }, { transform: 'translateX(.2rem)' }, { transform: 'none' }], 160); if (ev === '#poor') this.toast(T('Yıldız kırığın yetmiyor. Biraz daha topla.'), { icon: 'isik' }); return; }
    if (ev === '#reset') { if (!b.dataset.arm) { b.dataset.arm = 1; b.firstElementChild.textContent = T('Emin misin? Silmek için bir kez daha seç'); clearTimeout(this._arm); this._arm = setTimeout(() => { delete b.dataset.arm; b.firstElementChild.textContent = T('Kayıtlı ilerlemeyi sil'); }, 4000); } else { clearTimeout(this._arm); this._arm = 0; b.firstElementChild.textContent = T('İlerleme silindi'); b.disabled = true; this.#out('reset'); } return; }
    this.#snd(ev === 'back' ? 'back' : 'ok'); this.#out(ev, b.dataset.p ? JSON.parse(b.dataset.p) : undefined);
  }
  nav(dir) {
    const now = performance.now();
    if (this._dlg?.full) { if (dir === 'ok') { if (!this._rep && now - this._dlgT > 160) { this._dlgT = now; this.#dlgAdvance(); } } else if (dir === 'back') this.#dlgSkip(); return true; }
    if (!this.screen) return false;
    if (dir === 'ok') {
      if (this._rep || now - this._t0 < 320) return true; // a held fire button must not click through a fresh screen
      if (this._adv && this.name === 'ending' && !this.#items().length) { this._adv(); return true; }
      if (this.name === 'chapter') { const bx = this.screen.querySelector('.lc'); if (bx.scrollTop + bx.clientHeight < bx.scrollHeight - 8) this.nav('down'); else this.screen.querySelector('[data-id=nx]').click(); return true; }
      const f = this._foc; if (f?.classList.contains('node')) { const l = this._map.levels[this._map.sel - 1]; if (l.unlocked) { this.#snd('ok'); this.#out('play', { n: l.n }); } else this.#snd('no'); } else if (f?.getAttribute('role') !== 'slider') f?.click(); return true;
    }
    if (dir === 'back' && this.name === 'help') { this.#snd('back'); this.#helpEnd(); return true; }
    if (dir === 'back') { const m = { pause: 'resume', settings: 'back', map: 'back', difficulty: 'back', credits: 'back', codex: 'back', bosses: 'back', log: 'back', chapter: 'back', awards: 'back', night: 'back', yard: 'back', gift: 'back' }[this.name]; if (m) { this.#snd('back'); this.#out(m); } else if (this.name === 'ending' && !this.#items().length) this._endJump?.(); return true; }
    const f = this._foc, dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
    if (f?.getAttribute('role') === 'slider' && dx) { const k = f.dataset.k; this.#setVal(k, Math.round(clamp((+this._set[k] || 0) + dx * .05, 0, 1) * 20) / 20); return true; }
    if (this.name === 'chapter') { // up and down reads, sideways turns to the next chapter
      const bx = this.screen.querySelector('.lc'); if (dy) bx.scrollBy({ top: dy * bx.clientHeight * .45, behavior: reduced.matches ? 'instant' : 'smooth' }); else this.screen.querySelector(`[data-id=${dx > 0 ? 'nx' : 'pv'}]`).click(); return true;
    }
    if (dx && (this.name === 'awards' || this.name === 'codex' && !this._cxRow())) { const t = [...this.screen.querySelectorAll('.lb-tabs button')], i = t.findIndex(b => b.getAttribute('aria-selected') === 'true'); t[i + dx]?.click(); return true; }
    if (this.name === 'awards') { this.screen.querySelector('.acl').scrollBy({ top: dy * innerHeight * .4, behavior: 'smooth' }); return true; }
    if (this.name === 'help') { // sideways turns the page, up and down reads it first and then reaches the button
      const bx = this.screen.querySelector('.hp-b'), ok = this.screen.querySelector('[data-id=ok]');
      if (dx) { const i = this._tab + dx; if (i >= 0 && i < HELP.length) { this.#snd('move'); this.#helpTab(i); } }
      else if (dy > 0 ? bx.scrollTop + bx.clientHeight < bx.scrollHeight - 4 : f === ok ? false : bx.scrollTop > 2) bx.scrollBy({ top: dy * bx.clientHeight * .6, behavior: reduced.matches ? 'instant' : 'smooth' });
      else this.#focus(dy > 0 ? ok : this.screen.querySelector(`[data-v="${this._tab}"]`)); return true;
    }
    if (this.name === 'map') { this.#mapNav(dx, dy); return true; }
    if (this.name === 'codex') { this.#cxGo(this._cx.i + (dx + dy > 0 ? 1 : -1)); return true; }
    const it = this.#items(); if (!f || !it.includes(f)) { this.#focus(it[0]); return true; }
    const a = f.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9;
    for (const e of it) { if (e === f) continue; const r = e.getBoundingClientRect(), gx = dx ? (dx > 0 ? r.left - a.right : a.left - r.right) : 0, gy = dy ? (dy > 0 ? r.top - a.bottom : a.top - r.bottom) : 0;
      if ((dx && gx < -4) || (dy && gy < -4)) continue; const over = dx ? Math.max(0, Math.max(a.top, r.top) - Math.min(a.bottom, r.bottom)) : Math.max(0, Math.max(a.left, r.left) - Math.min(a.right, r.right)), side = dx ? Math.abs(r.top + r.height / 2 - ay) : Math.abs(r.left + r.width / 2 - ax);
      if (dx && over > a.height) continue; const s = (dx ? gx : gy) + over * 3 + side * .3; if (s < bs) { bs = s; best = e; } }
    if (!best && dy) { const i = it.indexOf(f); if (['title', 'pause'].includes(this.name)) best = it[(i + dy + it.length) % it.length]; }
    if (best) this.#focus(best); return true;
  }
  _cxRow() { return innerHeight > innerWidth; } // on an upright screen the list of the codex lies on its side
  #mapNav(dx, dy) {
    const M = this._map, i = M.sel - 1, p = M.pos[i]; let best = -1, bs = .3;
    for (const j of [i - 1, i + 1]) { const q = M.pos[j]; if (!q) continue; const vx = q[0] - p[0], vy = q[1] - p[1], d = (vx * dx + vy * dy) / Math.hypot(vx, vy); if (d > (dy ? .8 : bs)) { bs = d; best = j; } }
    if (best < 0) { let m = 1e9; M.pos.forEach((q, j) => { const vx = q[0] - p[0], vy = q[1] - p[1], al = vx * dx + vy * dy, sd = Math.abs(vx * dy) + Math.abs(vy * dx); if (j !== i && al > 8 && al > sd * .7 && al + sd * 1.6 < m) { m = al + sd * 1.6; best = j; } }); }
    if (best >= 0) { this.#snd('move'); this.#mapSelect(best + 1); this._armed = true; }
    else if (i === M.end - 1 && M.levels[i + 1]) { this.#snd('move'); this.#mapPage(M.page + 1, i + 2); this._armed = true; }
    else if (i === M.first && i > 0) { this.#snd('move'); this.#mapPage(M.page - 1, i); this._armed = true; }
  }
  isBlocking() { return !!(this.screen || this._dlg?.full); }

  /* ================================================================ dialogue */
  dialog(lines, { auto = false } = {}) {
    lines = (lines || []).filter(Boolean); if (!lines.length) return Promise.resolve();
    if (auto) { return new Promise(res => { (this._cq ||= []).push({ lines, res }); if (!this._comm) this.#commNext(); }); }
    if (this._dlg) this.#dlgEnd(true);
    return new Promise(res => {
      const el = h('dlg', `<div class="dl-sh"></div><div class="dl-bx plate"><div class="dl-pt l"></div><div class="dl-pt r"></div><h3></h3><p><span></span><span class="rest"></span></p><i class="dl-go">${icon('next')}</i></div><button type="button" class="dl-sk" tabindex="-1"><span>${T('Geç')}</span><i></i></button>`);
      this.elDialog.append(el); this.root.classList.add('talking'); this._dlg = { full: true, el, lines, i: -1, res, slots: { l: null, r: null }, h3: el.querySelector('h3'), a: el.querySelector('p span'), b: el.querySelector('p .rest') }; this._dlgT = performance.now();
      const sk = el.querySelector('.dl-sk'); sk.addEventListener('click', e => { e.stopPropagation(); this.#dlgSkip(); });
      el.addEventListener('pointerdown', e => { if (!e.target.closest('.dl-sk')) { this._pd = performance.now(); this.#holdStart(); } });
      const up = e => { const t = this._pd; this._pd = 0; this.#holdEnd(); if (e.type === 'pointerup' && t && performance.now() - t < 420 && this._dlg?.el === el) this.#dlgAdvance(); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      this.#dlgAdvance(true);
    });
  }
  #holdStart() { this.#holdEnd(); const el = this._dlg?.el; if (!el) return; el.classList.add('hold'); this._hold = setTimeout(() => { this.#dlgSkip(); }, 850); }
  #holdEnd() { clearTimeout(this._hold); this._dlg?.el?.classList.remove('hold'); }
  #dlgAdvance(first) {
    const D = this._dlg; if (!D) return;
    if (D.typing && !first) { D.typing = false; cancelAnimationFrame(D.raf); D.a.textContent = T(D.lines[D.i].text); D.b.textContent = ''; D.el.classList.add('ready'); return; }
    if (++D.i >= D.lines.length) return this.#dlgEnd();
    const { who } = D.lines[D.i], text = T(D.lines[D.i].text), c = CHARACTERS[who], side = c?.side === 'left' ? 'l' : 'r'; if (!first) this.#snd('move');
    D.el.classList.remove('ready'); D.el.classList.toggle('nar', !c); 
    D.h3.textContent = c ? T(c.name) : ''; D.el.style.setProperty('--tone', c ? c.tone : '#f5ecd8');
    if (c && D.slots[side] !== who) { D.slots[side] = who; const s = D.el.querySelector('.dl-pt.' + side), o = s.firstChild; if (o) { o.classList.add('bye'); setTimeout(() => o.remove(), 240); } s.append(createPortrait(who)); }
    D.el.querySelector('.dl-pt.l').classList.toggle('lit', !!c && side === 'l'); D.el.querySelector('.dl-pt.r').classList.toggle('lit', !!c && side === 'r');
    if (reduced.matches) { D.a.textContent = text; D.b.textContent = ''; D.typing = false; D.el.classList.add('ready'); return; }
    D.typing = true; let n = 0, last = performance.now(), acc = first ? -8 : 0, wait = 0; D.a.textContent = ''; D.b.textContent = text;
    const step = t => {
      if (this._dlg !== D || !D.typing) return; const dt = t - last; last = t; if (wait > 0) wait -= dt; else acc += dt * .052;
      let ch = 0; while (acc >= 1 && n < text.length) { acc--; n++; ch++; if (/[.?!…]/.test(text[n - 1]) && n < text.length) { wait = 170; acc = 0; break; } if (text[n - 1] === ',') { wait = 70; acc = 0; break; } }
      if (ch) { D.a.textContent = text.slice(0, n); D.b.textContent = text.slice(n); if ((D.bl = (D.bl || 0) + 1) % 2) this.#snd('type', who); }
      if (n >= text.length) { D.typing = false; D.el.classList.add('ready'); } else D.raf = requestAnimationFrame(step);
    }; D.raf = requestAnimationFrame(step);
  }
  #dlgSkip() { if (this._dlg) { this.#snd('back'); this.#dlgEnd(); } }
  #dlgEnd(now) { const D = this._dlg; if (!D) return; this.#holdEnd(); this._dlg = null; cancelAnimationFrame(D.raf); this._t0 = performance.now(); this.root.classList.remove('talking'); D.el.classList.add('out'); setTimeout(() => D.el.remove(), now ? 0 : 300); D.res(); }
  #commNext() {
    const q = this._cq?.shift(); if (!q) { this._comm = null; return; } const C = this._comm = { q, i: -1 }, el = this.elComm;
    const next = () => {
      if (this._comm !== C) return; if (++C.i >= q.lines.length) { el.classList.remove('on'); C.t = setTimeout(() => { q.res(); if (this._comm === C) this.#commNext(); }, 260); return; }
      const { who } = q.lines[C.i], text = T(q.lines[C.i].text), c = CHARACTERS[who]; el.style.setProperty('--tone', c ? c.tone : '#f5ecd8'); el.classList.toggle('nar', !c); el.dataset.who = who;
      if (this._cw !== who) { this._cw = who; const s = el.firstElementChild; s.innerHTML = ''; if (c) { s.style.setProperty('--b0', c.back[0]); s.style.setProperty('--b1', c.back[1]); s.append(createPortrait(who)); } }
      this.elCommN.textContent = c ? T(c.name) : ''; this.elCommT.textContent = text; el.classList.add('on'); this.#snd('comm', who); C.t = setTimeout(next, 1700 + text.length * 52);
    }; next();
  }
  clearDialog() { if (this._dlg) this.#dlgEnd(true); const C = this._comm; clearTimeout(C?.t); C?.q.res(); this._cq?.forEach(q => q.res()); this._cq = []; this._comm = null; this.elComm.classList.remove('on'); }

  /* ================================================================ HUD */
  #buildHud() {
    const pl = p => `<div class="pl p${p}"><div class="vit"><div class="lv">${icon('can').repeat(4)}<b></b></div><div class="sh">${icon('kalkan')}${'<i><u></u></i>'.repeat(4)}</div><div class="wp"><span class="wi"></span>${'<i></i>'.repeat(4)}</div><div class="bfs"></div></div></div><div class="acts a${p}">${['nova', 'dash'].map(k => `<div class="act ${k}">${dial(k)}<kbd></kbd></div>`).join('')}</div>`;
    this.elHud.innerHTML = `<div class="h-tl"><div class="score">0</div><div class="cmb"><b></b><i></i></div></div>
<div class="h-tc"><div class="boss" role="progressbar" data-al="Düşmanın canı"><div class="bs-n"><b></b><span></span></div><div class="bs-b"><i class="lag"></i><i class="cur"></i><u></u></div></div></div>
<div class="h-tr"><div class="lvl"></div><div class="shd">${icon('isik')}<b>0</b></div><button type="button" class="rb ps" data-al="Duraklat" tabindex="-1">${icon('pause')}</button></div>
<div class="comm"><div class="cm-p"></div><div class="cm-t"><b></b><p></p></div></div>${pl(1)}${pl(2)}`;
    const q = s => this.elHud.querySelector(s); this.elComm = q('.comm'); this.elCommN = q('.cm-t b'); this.elCommT = q('.cm-t p');
    this._E = { score: q('.score'), cmb: q('.cmb'), cb: q('.cmb b'), ct: q('.cmb i'), lvl: q('.lvl'), shd: q('.shd b'), boss: q('.boss'), bn: q('.bs-n b'), bs: q('.bs-n span'), bc: q('.bs-b .cur'), bl: q('.bs-b .lag'), bt: q('.bs-b u'),
      p: [1, 2].map(p => { const r = q('.p' + p), all = s => [...r.querySelectorAll(s)], a = q('.a' + p); return { r, wi: r.querySelector('.wi'), wp: all('.wp i'), lv: all('.lv svg'), ln: r.querySelector('.lv b'), sh: all('.sh i'), bf: r.querySelector('.bfs'), nova: a.querySelector('.nova'), dash: a.querySelector('.dash') }; }) };
    q('.ps').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); this.#out('pause'); });
  }
  hud(v) { this.elHud.classList.toggle('on', !!v); this.elTouch.classList.toggle('live', !!v); if (!v) this.elFloats.classList.add('off'); else this.elFloats.classList.remove('off'); }
  setHud(d) { // runs every frame: numbers are compared first, nothing is built unless one changed
    const H = this._H, E = this._E;
    if (d.score !== H.score) { H.score = d.score; E.score.textContent = fmt(d.score | 0); }
    if (d.combo !== H.combo) { const up = d.combo > (H.combo || 0); H.combo = d.combo; const on = d.combo > 1; if (on) E.cb.textContent = '×' + d.combo; if (on !== H.con) { H.con = on; E.cmb.classList.toggle('on', on); } if (up && on && d.combo % 10 === 0 && !reduced.matches) (this._pop ||= E.cb.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' })).play(); }
    const ct = d.combo > 1 ? Math.round((d.comboT || 0) * 60) : 0; if (ct !== H.ct) { H.ct = ct; E.ct.style.transform = `scaleX(${ct / 60})`; }
    if (d.shards !== H.shards) { H.shards = d.shards; E.shd.textContent = fmt(d.shards | 0); }
    if (d.level !== H.level) { H.level = d.level; E.lvl.textContent = typeof d.level === 'number' ? T('{0}. bölüm', d.level) : d.level ?? ''; }
    const co = !!d.coop; if (co !== H.co) { H.co = co; this.root.classList.toggle('coop', co); }
    for (let p = 0; p < (co ? 2 : 1); p++) {
      const P = E.p[p], h = H[p] ||= {}, L = d.lives?.[p], S = d.shield?.[p] ?? 0, W = d.weapon?.[p], LM = Math.max(d.livesMax || 3, L || 0), SM = Math.max(d.shieldMax || 3, S), M = Math.round(clamp(d.mend?.[p] || 0, 0, 1) * 20);
      if (L !== h.L || LM !== h.LM) { if (L < h.L) this.#hurt(P.r); h.L = L; h.LM = LM; const n = L ?? 0, many = LM > 4; P.lv.forEach((e, i) => { e.classList.toggle('slot', many ? i === 0 : i < LM); e.classList.toggle('on', i < n); }); P.ln.textContent = many ? '×' + n : ''; P.r.classList.toggle('gone', L == null || L <= 0 && co); P.r.classList.toggle('low', n === 1); }
      if (S !== h.S || SM !== h.SM || M !== h.M) { if (S > h.S) this.#gain(P.sh[S - 1]); h.S = S; h.SM = SM; h.M = M; P.sh.forEach((e, i) => { e.classList.toggle('slot', i < SM); e.classList.toggle('on', i < S); e.firstChild.style.transform = `scaleX(${i < S ? 1 : i === S ? M / 20 : 0})`; }); }
      this.#nova(P.nova, d.energy?.[p] ?? 0, d.novas?.[p] ?? 0, d.novaMax || 2); this.#dash(P.dash, d.dash?.[p] ?? 1);
      const bl = d.buffs?.[p] || []; let key = ''; for (let i = 0; i < bl.length; i += 2) key += bl[i] + ' '; if (key !== h.bk) { h.bk = key; P.bf.innerHTML = key.trim().split(' ').filter(Boolean).map(k => `<span class="bf">${icon(k)}<i></i></span>`).join(''); }
      for (let i = 0; i < bl.length; i += 2) { const e = P.bf.children[i / 2], v = Math.round(bl[i + 1] * 50); if (e && e._v !== v) { e._v = v; e.lastChild.style.transform = `scaleX(${v / 50})`; e.classList.toggle('low', v < 12); } }
      const wi = W?.id, wl = W?.level; if (wi !== h.wi) { h.wi = wi; P.wi.innerHTML = wi ? icon(wi) : ''; } if (wl !== h.wl) { h.wl = wl; P.wp.forEach((e, i) => e.classList.toggle('on', i < wl)); }
    }
  }
  #gain(e) { if (e && !reduced.matches) e.animate([{ filter: 'brightness(2.6)' }, { filter: 'none' }], 500); }
  /** the burst: the liquid and the ring show the charge on its way, the pips the bursts in hand */
  #nova(el, energy, n, max) {
    const s = el._s ||= {}, v = n >= max ? 50 : Math.round(clamp(energy, 0, 1) * 50); if (v !== s.v) { s.v = v; el.style.setProperty('--v', 100 - v * 2); el.style.setProperty('--f', 1 - v / 50); }
    if (n !== s.n || max !== s.max) { const pips = el.querySelector('.pips'); if (max !== s.max) pips.innerHTML = '<b></b>'.repeat(max); if (n > s.n) this.#gain(el.querySelector('.in')); s.n = n; s.max = max; [...pips.children].forEach((b, i) => b.classList.toggle('on', i < n)); el.classList.toggle('ready', n > 0); }
  }
  #dash(el, q) { const s = el._s ||= {}, v = Math.round(clamp(q, 0, 1) * 24); if (v === s.v) return; if (v === 24 && s.v < 24) this.#gain(el.querySelector('.in')); s.v = v; el.style.setProperty('--v', 100 - v / 24 * 100); el.classList.toggle('ready', v === 24); el.querySelectorAll('.chv path').forEach((p, i) => p.classList.toggle('on', v >= (i + 1) * 8)); }
  /** key names under the dials; none on a touch screen or with two players */
  keys(nova = '', dash = '') { const k = nova + dash; if (k === this._keys) return; this._keys = k; const P = this._E.p[0]; P.nova.lastChild.textContent = nova; P.dash.lastChild.textContent = dash; }
  #hurt(r) { if (!reduced.matches) r.animate([{ filter: 'brightness(3) saturate(.3)' }, { filter: 'none' }], 420); }
  bossBar(b) {
    const E = this._E, H = this._B ||= {}; if (!b) { if (H.on) { H.on = false; E.boss.classList.remove('on'); } return; }
    if (!H.on) { H.on = true; H.hp = H.name = H.ph = H.sub = null; E.boss.classList.add('on'); this.elHud.offsetWidth; }
    if (b.name !== H.name) { H.name = b.name; E.bn.textContent = T(b.name); } if (b.sub !== H.sub) { H.sub = b.sub; E.bs.textContent = T(b.sub || ''); }
    const hp = Math.round(clamp(b.hp, 0, 1) * 500); if (hp !== H.hp) { H.hp = hp; const t = `scaleX(${hp / 500})`; E.bc.style.transform = t; E.bl.style.transform = t; if (hp % 5 === 0) E.boss.setAttribute('aria-valuenow', hp / 5); }
    const n = b.phases || 1; if (n !== H.n) { H.n = n; E.bt.innerHTML = Array.from({ length: n - 1 }, (_, i) => `<s style="left:${(i + 1) / n * 100}%"></s>`).join(''); }
    if (b.phase !== H.ph) { H.ph = b.phase; E.boss.dataset.ph = b.phase; if (!reduced.matches && b.phase) E.boss.animate([{ filter: 'brightness(2.4)' }, { filter: 'none' }], 600); }
  }

  banner(title, sub, { kind = 'level', ms = 2600 } = {}) {
    this.elBanner.querySelectorAll('.bn').forEach(e => e.classList.add('out'));
    const el = h('bn k-' + kind, `<i class="bm"></i><b>${esc(title)}</b>${sub ? `<p>${esc(sub)}</p>` : ''}`); this.elBanner.append(el);
    setTimeout(() => el.classList.add('out'), Math.max(300, ms - 420)); setTimeout(() => el.remove(), ms);
  }
  toast(text, { icon: ic } = {}) {
    const t = h('toast', `${ic ? icon(ic) : ''}<span>${esc(text)}</span>`); while (this.elToasts.children.length > 2) this.elToasts.firstChild.remove();
    this.elToasts.append(t); setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 2950);
  }
  #buildFloats() {
    this._F = Array.from({ length: 28 }, () => { const e = h('fl', '', 'b'); this.elFloats.append(e); const mk = (big) => { const a = e.animate(big ? [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-60%) scale(1.12)', opacity: 1, offset: .16 }, { transform: 'translate(-50%,-75%) scale(1)', opacity: 1, offset: .6 }, { transform: 'translate(-50%,-150%) scale(1)', opacity: 0 }] : [{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: 'translate(-50%,-90%)', opacity: 1, offset: .5 }, { transform: 'translate(-50%,-150%)', opacity: 0 }], { duration: big ? 1300 : 720, easing: 'ease-out' }); a.cancel(); return a; }; return { e, s: mk(false), b: mk(true) }; }); this._fi = 0;
  }
  floatScore(x, y, text, { big, color } = {}) {
    const f = this._F[this._fi = (this._fi + 1) % 28], s = f.e.style; f.s.cancel(); f.b.cancel(); f.e.textContent = typeof text === 'number' ? fmt(text) : text;
    s.left = x + '%'; s.top = y + '%'; s.color = color ? (typeof color === 'number' ? '#' + color.toString(16).padStart(6, '0') : color) : ''; if (f.big !== !!big) { f.big = !!big; f.e.classList.toggle('big', f.big); } (big ? f.b : f.s).play();
  }

  #buildTouch() {
    this.elTouch.innerHTML = `<button type="button" class="rb act dash dsh" data-al="Hızlı kaçış" tabindex="-1">${dial('dash')}</button><button type="button" class="rb act nova nov" data-al="Işık patlaması" tabindex="-1">${dial('nova')}</button>`;
    const [d, n] = this._TB = [...this.elTouch.querySelectorAll('.rb')]; this._T = {};
    for (const [b, e] of [[d, 'dash'], [n, 'nova']]) b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); this.#out(e); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 140); });
  }
  touchControls({ visible, dash = 1, energy = 0, nova = 0, max = 2 } = {}) {
    const T = this._T, [d, n] = this._TB; if (T.v !== !!visible) { T.v = !!visible; this.elTouch.classList.toggle('on', T.v); this.root.classList.toggle('touching', T.v); } if (T.v) { this.#dash(d, +dash); this.#nova(n, energy, +nova, max); }
  }
  dispose() { removeEventListener('keydown', this._kd, true); removeEventListener('keyup', this._ku, true); removeEventListener('resize', this._rs); this._stop?.(); this.clearDialog(); this.root.innerHTML = ''; }
}
const dial = k => `<svg viewBox="0 0 100 100" class="rg" aria-hidden="true"><circle class="o" cx="50" cy="50" r="45"/><circle class="t" cx="50" cy="50" r="45"/><circle class="v" pathLength="100" cx="50" cy="50" r="45"/></svg><span class="in">${k === 'nova' ? '<i></i>' : ''}</span>${k === 'nova' ? icon('nova') + '<span class="pips"></span>' : '<svg class="chv" viewBox="0 0 46 46" aria-hidden="true"><path d="M10 41 23 30 36 41"/><path d="M10 30 23 19 36 30"/><path d="M10 19 23 8 36 19"/></svg>'}`;
const ICONS = Object.fromEntries('igne yelpaze mizrak gudum ates hiz kalkan miknatis nova cift sans kombo kanat sure darbe onarim'.split(' ').map(k => [k, 1]));
