/* CappySimSwarm – język i drobne formaty. L('po polsku', 'in English'). */
(function (G) {
'use strict';
const C = G.CSW = G.CSW || {}; let lang = 'pl';
const L = (pl, en) => lang === 'pl' ? pl : en;
const form = (n, one, few, many) => { const a = Math.abs(n); return a === 1 ? one : a % 10 >= 2 && a % 10 <= 4 && !(a % 100 >= 12 && a % 100 <= 14) ? few : many; };
const nf = (n, d = 0) => Number(n).toLocaleString(lang === 'pl' ? 'pl-PL' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
const count = (n, pl, en) => nf(n) + ' ' + (lang === 'pl' ? form(n, ...pl) : n === 1 ? en[0] : en[1]);
const seeds = n => count(n, ['nasiono', 'nasiona', 'nasion'], ['seed', 'seeds']);
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Element: h('div', 'klasa', dzieci…); tekst zawsze jako zwykły tekst. */
const h = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(x => x !== null && x !== undefined && x !== '' && x !== false)); return e; };
const btn = (cls, text, fn) => { const b = h('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
const pic = (svg, cls) => { const d = h('div', cls); d.innerHTML = svg; d.setAttribute('aria-hidden', 'true'); return d; };   // tylko własne rysunki
Object.assign(C, { L, nf, count, seeds, clock, esc, h, btn, pic, form, getLang: () => lang, setLang: l => { lang = l === 'en' ? 'en' : 'pl'; } });
})(typeof window !== 'undefined' ? window : globalThis);
