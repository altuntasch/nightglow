// Languages. Turkish is the source text and is its own key; every other language is a table in src/lang (Turkish -> translation).
// T('metin') looks a sentence up, T('{0}. bölüm', 5) fills the gaps. A missing entry falls back to the Turkish. tools/dil.mjs finds the missing ones.
import en from './lang/en.js';
const TABLES = { en }, LOCALE = { tr: 'tr-TR', en: 'en-US' };
export const LANGS = [['tr', 'Türkçe'], ['en', 'English']];
export let lang = 'tr';
let NF = new Intl.NumberFormat('tr-TR');
/** 'auto' follows the device: Turkish devices get Turkish, everyone else English */
export const pick = v => { const q = new URLSearchParams(location.search).get('dil') || v; return LANGS.some(l => l[0] === q) ? q : /^tr\b/i.test(navigator.language || '') ? 'tr' : 'en'; };
export function setLang(v) { lang = pick(v); NF = new Intl.NumberFormat(LOCALE[lang]); document.documentElement.lang = lang; document.title = T('Yakamoz: Son Yıldız Bekçisi'); return lang; }
export const T = (s, ...a) => { let o = lang === 'tr' ? s : TABLES[lang][s] ?? s; if (a.length) o = o.replace(/\{(\d)\}/g, (_, i) => a[i]); return o; };
export const fmt = n => NF.format(n);
