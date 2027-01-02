/* cappy-a11y v1 – fragmenty ze wzorca WCAG dla aplikacji CappySoft (kopia lokalna) */

// cappy-a11y v1 – announce (dostosowane: gdy otwarte jest okno, komunikat trafia do środka, bo reszta strony jest wtedy wyłączona)
const A11Y_LIVE = {};
function announce(text, urgent = false) {
  const id = urgent ? 'a11y-alert' : 'a11y-polite';
  const el = A11Y_LIVE[id] = A11Y_LIVE[id] || document.getElementById(id);
  if (!el || !text) return;
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    const host = document.querySelector('dialog[open]') || document.body;
    if (el.parentNode !== host) host.append(el);
    el.textContent = '';
    // krótka przerwa, żeby czytnik ogłosił ten sam tekst ponownie
    el._t = setTimeout(() => { el.textContent = text; }, 50);
  }, 0);
}

// cappy-a11y v1 – keepFocus (dodatek tej aplikacji): ekran jest budowany od nowa, więc fokus klawiatury wraca na ten sam
// przycisk (data-k, data-f) albo na to samo miejsce. Po kliknięciu myszą nic się nie zmienia.
function keepFocus(root, draw, fallback) {
  const a = document.activeElement, path = [];
  const kb = a && a !== root && root.contains(a) && a.matches(':focus-visible');
  const key = kb && ['k', 'f'].filter(x => a.dataset[x]).map(x => '[data-' + x + '="' + CSS.escape(a.dataset[x]) + '"]')[0];
  if (kb) for (let e = a; e !== root; e = e.parentNode) path.unshift([...e.parentNode.children].indexOf(e));
  draw();
  if (!kb || (document.activeElement !== root && root.contains(document.activeElement))) return;
  let e = key ? root.querySelector(key) : root;
  if (!key) for (const i of path) e = e && e.children[Math.min(i, e.children.length - 1)];
  if (!e || e.tagName !== a.tagName || e.disabled) e = fallback && fallback();
  if (e) e.focus({ preventScroll: true });
}

// cappy-a11y v1 – shortcuts (dostosowane: klawisze obsługuje aplikacja, tu jest tylko wyłącznik; 2.1.4)
const shortcuts = {
  enabled: (() => { try { return localStorage.getItem('cappy.shortcuts') !== 'off'; } catch { return true; } })(),
  setEnabled(on) {
    this.enabled = on;
    try { localStorage.setItem('cappy.shortcuts', on ? 'on' : 'off'); } catch {}
  }
};

// cappy-a11y v1 – okno: nazwa z nagłówka, a po zamknięciu fokus wraca na przycisk także wtedy, gdy ekran narysował się od nowa
function openDialog(d) {
  const a = document.activeElement, t = d.querySelector('h2, .eh b, b, p');
  const key = a && a.dataset && ['k', 'f'].filter(x => a.dataset[x]).map(x => '[data-' + x + '="' + CSS.escape(a.dataset[x]) + '"]')[0];
  d.setAttribute('aria-label', t ? t.textContent : document.title);
  if (d.open) return;
  d.showModal();
  d.addEventListener('close', () => setTimeout(() => {
    if (d.open || document.activeElement !== document.body) return;
    const e = key && document.querySelector(key) || mainNow();
    if (e) e.focus({ preventScroll: true });
  }), { once: true });
}

// cappy-a11y v1 – link „Przejdź do treści”, tytuł strony, wybór strzałkami w grupie role="radiogroup"
const mainNow = () => { const m = [...document.querySelectorAll('main')].find(x => x.getClientRects().length); if (m && !m.hasAttribute('tabindex')) m.tabIndex = -1; return m; };
const TYTUL = document.title;
const pageTitle = (app, screen) => { document.title = screen && screen !== app ? screen + ' – ' + app : document.documentElement.lang === 'en' ? app : TYTUL; const s = document.querySelector('.skip-link'); if (s) s.textContent = document.documentElement.lang === 'en' ? 'Skip to content' : 'Przejdź do treści'; };
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.skip-link')) { e.preventDefault(); const m = mainNow(); if (m) m.focus(); } });
const rovingRadios = root => root.querySelectorAll('[role=radiogroup]').forEach(g => { const l = [...g.querySelectorAll('[role=radio]')], on = l.find(x => x.getAttribute('aria-checked') === 'true') || l[0]; l.forEach(x => { x.tabIndex = x === on ? 0 : -1; }); });
document.addEventListener('keydown', e => {
  const r = e.target.closest && e.target.closest('[role=radio]'), k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!r || !k || e.ctrlKey || e.altKey || e.metaKey) return;
  const g = r.closest('[role=radiogroup]'), l = [...g.querySelectorAll('[role=radio]')], i = (l.indexOf(r) + k + l.length) % l.length, n = g.getAttribute('aria-label');
  e.preventDefault(); l[i].click();
  const g2 = [...document.querySelectorAll('[role=radiogroup]')].find(x => x.getAttribute('aria-label') === n), b = g2 && g2.querySelectorAll('[role=radio]')[i];
  if (b) b.focus();
});
