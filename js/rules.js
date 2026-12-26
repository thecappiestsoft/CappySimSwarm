/* CappySimSwarm – edytor reguł z klocków. Ten sam na telefonie i na komputerze przy rzutniku. */
(function (G) {
'use strict';
const C = G.CSW, { L, h, btn } = C, S = C.sim;
const WHEN = () => ({ carry: L('niosę nasiono', 'I carry a seed'), food: L('widzę nasiono', 'I see a seed'), smell: L('czuję zapach', 'I smell a scent'), nest: L('jestem przy mrowisku', 'I am by the nest'), wall: L('dotykam ściany', 'I touch a wall'), always: L('zawsze', 'always') });
const THEN = () => ({ home: L('idź do mrowiska', 'go to the nest'), food: L('idź do nasiona', 'go to the seed'), smell: L('idź za zapachem', 'follow the scent'), straight: L('idź prosto', 'go straight'), random: L('idź losowo', 'go randomly'), back: L('zawróć', 'turn around'), cry: L('stań i płacz', 'stop and cry') });
const START = [{ w: 'carry', t: 'home', p: 100 }, { w: 'always', t: 'random', p: 100 }];
const text = r => (r.w === 'always' ? L('Zawsze: ', 'Always: ') : L('Gdy ', 'When ') + WHEN()[r.w] + ': ') + THEN()[r.t] + ' ' + r.p + '%';
/** root: element, list: reguły na start, done(list): wysłanie */
function mount(root, list, done, label) {
  let rules = list.map(r => Object.assign({}, r)), edit = -1, note = '';
  const pickers = (names, val, set) => h('div', 'rk', ...Object.entries(names).map(([k, t]) => { const b = btn(k === val ? 'on' : '', t, () => { set(k); draw(); }); b.setAttribute('aria-pressed', k === val); return b; }));
  function draw(say) {
    if (say !== undefined) note = say; const keep = root.contains(document.activeElement);
    if (edit >= 0) {
      const r = rules[edit], out = h('output', '', r.p + '%'), sl = h('input', ''); sl.type = 'range'; sl.min = 10; sl.max = 100; sl.step = 10; sl.value = r.p; sl.setAttribute('aria-label', L('Jak często, w procentach', 'How often, in percent')); sl.oninput = () => { r.p = +sl.value; out.textContent = r.p + '%'; };
      root.replaceChildren(h('div', 're', h('h3', '', L('Gdy…', 'When…')), pickers(WHEN(), r.w, k => { r.w = k; }), h('h3', '', L('to…', 'then…')), pickers(THEN(), r.t, k => { r.t = k; }), h('label', 'rp', h('span', '', L('Jak często', 'How often')), sl, out), h('div', 'rb', btn('go', L('Gotowe', 'Done'), () => { edit = -1; draw(''); }), btn('', L('Usuń regułę', 'Delete rule'), () => { rules.splice(edit, 1); edit = -1; draw(''); }))));
    } else {
      root.replaceChildren(h('ol', 'rl', ...rules.map((r, i) => { const b = btn('ru', text(r), () => { edit = i; draw(); }), up = btn('up', '↑', () => { [rules[i - 1], rules[i]] = [rules[i], rules[i - 1]]; draw(''); }); up.disabled = !i; up.setAttribute('aria-label', L('Przesuń wyżej regułę ', 'Move up rule ') + (i + 1)); return h('li', '', h('span', 'rn', String(i + 1)), b, up); })), h('p', 'rh', L('Mrówka czyta od góry i robi pierwszą rzecz, która pasuje.', 'The ant reads from the top and does the first thing that fits.')),
        h('div', 'rb', (() => { const b = btn('', L('+ Dodaj regułę', '+ Add a rule'), () => { rules.splice(Math.max(0, rules.length - 1), 0, { w: 'smell', t: 'smell', p: 80 }); edit = Math.max(0, rules.length - 2); draw(''); }); b.disabled = rules.length >= S.MAX_RULES; return b; })(), (() => { const b = btn('go', label, async () => { b.disabled = true; try { const t = await done(rules.map(r => Object.assign({}, r))); draw(t || ''); } catch (e) { draw(L('Nie udało się wysłać. Spróbuj jeszcze raz.', 'Could not send. Try again.')); } }); b.disabled = !rules.length; return b; })()), (() => { const p = h('p', 'rs', note); p.setAttribute('role', 'status'); return p; })());
    }
    if (keep) { const b = root.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  }
  draw(); return { say: draw, get: () => rules };
}
C.rules = { mount, text, START, WHEN, THEN };
})(window);
