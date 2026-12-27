/* CappySimSwarm – telefon: 3 × 3 pola wokół własnej mrówki. Pola są jednocześnie sterowaniem.
   Wszystko z pokoju jest sprowadzane do znanych liczb i wstawiane jako tekst albo rysunek. */
(function (G) {
'use strict';
const C = G.CSW, { L, h, btn, pic, seeds } = C, K = G.CappyRoom, S = C.sim, A = C.art;
let el = null, room = null, view = '', V = null, cvs = null, raf = 0, press = { d: -1, t: 0 }, T = null, hold = 0, myRules = null, editor = null, readyLang = '';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, buzz = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* brak wibracji */ } }, int = (x, a, b, d) => Number.isInteger(x) && x >= a && x <= b ? x : d;
let phase = '', byKey = 0, said = '';
const kapi = mood => pic(A.bustSvg({ hat: 'ant', mood }), 'pk'), DIR = () => [L('góra', 'up'), L('prawo', 'right'), L('dół', 'down'), L('lewo', 'left')];

/* ---------- wejście ---------- */
function mount(root) { el = root; el.hidden = false; document.body.className = 'is-phone'; document.documentElement.lang = C.getLang(); addEventListener('keydown', key); addEventListener('blur', stop); start(); }
async function start() { say(L('Łączę…', 'Connecting…')); const link = K.parseJoin(location.hash); try { const g = await K.resumeJoin(C.room.cfg()); if (g && (!link || link.code === g.code)) return joined(g); if (g) g.leave(); } catch (e) { /* tamtego pokoju już nie ma */ } form(!!link); }
const foot = () => { const p = h('p', 'pfoot', '© 2026 '), a = h('a', '', 'CappySoft.pl'); a.href = 'https://cappysoft.pl'; a.target = '_blank'; a.rel = 'noopener'; p.append(a); return p; };
const say = (t, ...more) => { stopDraw(); view = ''; el.replaceChildren(h('main', 'pm', kapi('calm'), h('h1', '', 'CappySimSwarm'), h('p', '', t), ...more, foot())); phase = ''; mainNow().id = 'main'; pageTitle('CappySimSwarm'); announce(t); };
function form(auto) {
  const f = h('div', 'pj'); say(L('Wpisz kod z ekranu, a zostaniesz mrówką. Bez konta i bez nazwiska.', 'Enter the code on the screen and become an ant. No account and no surname.'), f, btn('lnk', L('English', 'Polski'), () => { C.setLang(L('en', 'pl')); document.documentElement.lang = C.getLang(); form(false); const b = el.querySelector('.lnk'); if (b) b.focus({ preventScroll: true }); }));
  const j = K.ui.join(f, C.room.cfg(), { nick: false, lang: C.getLang(), onJoin: joined }); if (auto) j.submit();
}
function joined(g) { room = g; view = ''; room.on('state data me status end round', draw); room.on('message', m => { if (m.type === 'v') { take(m.data); } if (m.reply) m.reply(1); }); draw(); }
function over(s) { const t = { ended: L('Pokój jest zamknięty. Dziękujemy za pomoc przy nasionach!', 'The room is closed. Thanks for helping with the seeds!'), kicked: L('Osoba prowadząca usunęła ten telefon z pokoju.', 'The host removed this phone from the room.'), replaced: L('Gra jest otwarta w innej karcie.', 'The game is open in another tab.'), left: L('Ten telefon jest już poza pokojem.', 'This phone has left the room.') }[s] || K.errorText(s, C.getLang()); say(t, btn('go', L('Dołącz do pokoju', 'Join a room'), () => { room = null; history.replaceState(null, '', location.pathname + location.search + '#dolacz'); form(false); })); }

/* ---------- ekrany ---------- */
const STEPS = ['lobby', 'tut', 'play', 'watch', 'talk', 'vote', 'rules', 'book', 'pause'];
function clean() { const s = room.state && typeof room.state === 'object' ? room.state : {}, d = room.data && typeof room.data === 'object' ? room.data : {}; return { s: STEPS.includes(s.s) ? s.s : 'lobby', m: s.m === 'command' ? 'command' : s.m === 'rules' ? 'rules' : 'smell', n: int(s.n, 0, 4, 0), quiet: !!s.q, lang: s.l === 'en' ? 'en' : 'pl', got: int(d.got, 0, 9999, 0), fol: int(d.fol, 0, 200, 0) }; }
/** Wycinek: [typ, zapach] × (2R+1)²; wszystko poza zakresem staje się pustym polem. */
function take(d) {
  if (!d || !Array.isArray(d.c) || ![18, 50].includes(d.c.length)) return; const old = V, c = d.c.map((x, i) => i % 2 ? int(x, 0, 15, 0) : int(x, 0, 4, 0));
  V = { c, R: d.c.length === 18 ? 1 : 2, y: d.y ? 1 : 0, h: int(d.h, -1, 7, -1), g: int(d.g, 0, 9999, 0), d: int(d.d, 0, 3, 0), m: int(d.m, -1, 3, -1), f: int(d.f, -1, 5, -1), w: d.w ? 1 : 0, t: performance.now() };
  if (old && V.y > old.y) buzz(30); if (old && V.g > old.g) buzz([40, 60, 90]); info();
}
function draw() {
  if (!room) return; if (!['connected', 'reconnecting', 'connecting'].includes(room.status)) return over(room.status); const v = clean(); if (v.lang !== C.getLang()) { C.setLang(v.lang); document.documentElement.lang = v.lang; view = ''; }
  const r = room.round, k = [v.s, v.m, v.n, v.lang, v.s === 'vote' && r ? [r.open, r.voted].join() : '', v.s === 'talk' ? v.got + '/' + v.fol : ''].join('|'); if (k !== view) { view = k; fresh(v); }
  const w = el.querySelector('.pw'); if (w) { const ok = room.status === 'connected'; w.textContent = L('Brak połączenia, łączę ponownie…', 'No connection, reconnecting…'); if (w.hidden && !ok) announce(w.textContent); w.hidden = ok; } info();
}
/** cappy-a11y v1: nowy etap lekcji przenosi fokus na treść (albo na planszę) i jest ogłaszany. */
function fresh(v) { const had = el.contains(document.activeElement), next = v.s + v.m !== phase; phase = v.s + v.m; if (next) screen(v); else keepFocus(el, () => screen(v)); const m = mainNow(), b = m && m.querySelector('.big'), t = el.querySelector('h1'), to = cvs && cvs.tabIndex === 0 ? cvs : m; if (to && (next || had) && document.activeElement === document.body) to.focus({ preventScroll: true }); if (next && t) announce(t.textContent + (b ? '. ' + b.textContent : '')); }
function shell(cls, title, ...kids) { const w = h('p', 'pw'); w.hidden = true; el.replaceChildren(h('div', 'ps ' + cls, h('header', 'pt', h('h1', '', title), h('small', '', K.cleanText(String((room.me && room.me.nick) || ''), 24))), w, ...kids)); const m = el.querySelector('main'); m.tabIndex = -1; m.id = 'main'; pageTitle('CappySimSwarm', title); }
function screen(v) {
  stopDraw(); T = null; editor = null;
  if (v.s === 'play' || v.s === 'watch' || v.s === 'pause') return board(v);
  if (v.s === 'tut') return tutorial();
  if (v.s === 'rules') { const box = h('main', 'pc rx'); shell('rules', L('Reguły twojej mrówki', 'Rules for your ant'), box); editor = C.rules.mount(box, myRules || C.rules.START, async r => { await room.send('rules', r); myRules = r; buzz(30); return L('Wysłane. Możesz jeszcze poprawić.', 'Sent. You can still change them.'); }, L('Wyślij mrówce', 'Send to the ant')); return; }
  if (v.s === 'vote') { const r = room.round, open = r && r.open && !r.voted; shell('talk', L('Głosowanie', 'Vote'), h('main', 'pc', kapi('calm'), h('p', 'big', r ? K.cleanText(String(r.question || ''), 160) : L('Popatrz na ekran.', 'Look at the screen.')), ...(open ? (r.options || []).slice(0, 4).map(o => { const b = btn('go vote', K.cleanText(String(o.text || ''), 60), async () => { b.disabled = true; try { await room.vote(o.id); buzz(30); } catch (e) { b.disabled = false; } }); return b; }) : [h('p', '', r && r.voted ? L('Głos oddany. Nikt nie zobaczy, na co głosujesz.', 'Vote sent. Nobody will see how you voted.') : L('Czekamy na wynik.', 'Waiting for the result.'))]))); return; }
  const kids = v.s === 'lobby' ? [h('p', 'big', L('Jesteś mrówką!', 'You are an ant!')), h('p', '', L('Poszukaj swojej jasnej kropki na dużym ekranie. Zaraz zaczynamy.', 'Look for your bright dot on the big screen. We start soon.'))]
    : v.s === 'book' ? [h('p', 'big', L('Dziękujemy, kolonio!', 'Thank you, colony!')), h('p', '', L('Teraz rozmowa. Możesz odłożyć telefon.', 'Time to talk. You can put your phone away.'))]
      : [h('p', 'big', v.got ? L('Twoja mrówka przyniosła ', 'Your ant brought ') + seeds(v.got) + '.' : L('Twoja mrówka szukała drogi. To też pomaga kolonii.', 'Your ant was scouting. That helps the colony too.')), v.fol ? h('p', '', L('Nie wiesz tego, ale ', 'You could not tell, but ') + C.count(v.fol, ['inna poszła', 'inne poszły', 'innych poszło'], ['other followed', 'others followed']) + L(' twoim śladem.', ' your trail.')) : '', h('p', 'dim', L('Popatrz na duży ekran.', 'Look at the big screen.'))];
  shell('talk', { lobby: 'CappySimSwarm', book: L('Zeszyt Obserwacji', 'Observation Notebook') }[v.s] || L('Po rundzie', 'After the round'), h('main', 'pc', v.quiet ? '' : kapi(v.s === 'talk' && !v.got ? 'calm' : 'happy'), ...kids));
}

/* ---------- plansza ---------- */
function play(c) { c.setAttribute('role', 'application'); c.tabIndex = 0; }
/** Widoczne dopiero, gdy trafi na nie fokus: ruch bez celowania w planszę. */
const arrows = () => { const d = h('div', 'arrows', ...DIR().map((t, i) => btn('', ['↑', '→', '↓', '←'][i] + ' ' + t, () => { byKey = performance.now(); act(i); }))); d.setAttribute('role', 'group'); d.setAttribute('aria-label', L('Kierunek', 'Direction')); return d; };
function board(v) {
  const watch = v.m === 'rules' || v.s === 'pause'; cvs = h('canvas', 'pg'); cvs.setAttribute('role', 'img'); if (!watch) play(cvs); const st = h('p', 'pi'); st.setAttribute('role', 'status'); const takeB = btn('go take', '', () => act(4)); takeB.hidden = watch;
  shell('board', v.m === 'command' ? L('Kapi rządzi', 'Kapi in charge') : v.m === 'rules' ? L('Mrówka działa sama', 'The ant runs itself') : L('Twoja mrówka', 'Your ant'), h('main', 'pb', h('div', 'gw', cvs)), h('div', 'pz', st, watch ? '' : arrows(), takeB)); el.querySelector('.ps').dataset.m = v.m; if (!watch) pointer(); if (v.s === 'pause') el.querySelector('.ps').classList.add('off'); loop(); info();
}
function info() {
  const st = el && el.querySelector('.pi'), b = el && el.querySelector('.take'), D = T || V; if (!st || !D) { if (st) st.textContent = L('Czekam na swoją mrówkę…', 'Waiting for your ant…'); return; }
  const mid = D.c.length / 4 - .5, here = D.c[mid * 2], m = el.querySelector('.ps').dataset.m; let t = '';
  if (m === 'rules') { const r = myRules || C.rules.START; t = V.w ? L('Twoja mrówka płacze.', 'Your ant is crying.') : V.f >= 0 && myRules && r[V.f] ? (V.f + 1) + '. ' + C.rules.text(r[V.f]) : V.f >= 0 ? L('Działa reguła ', 'Following rule ') + (V.f + 1) + '.' : L('Żadna reguła nie pasuje, mrówka stoi.', 'No rule fits, the ant stands still.'); }
  else if (T) t = T.say; else if (m === 'command') t = V.m >= 0 ? L('Kapi mówi: wszyscy w ', 'Kapi says: everyone ') + L(['górę', 'prawo', 'dół', 'lewo'], ['up', 'right', 'down', 'left'])[V.m] + '!' : L('Kapi się zastanawia…', 'Kapi is thinking…');
  else t = D.y ? L('Niesiesz nasiono. Idź za domkiem.', 'You carry a seed. Follow the little house.') : here === 4 ? L('Nasiono! Weź je.', 'A seed! Take it.') : L('Szukaj nasion. Za zapachem ktoś już szedł.', 'Look for seeds. Someone has walked where it smells.');
  if (st.textContent !== t) st.textContent = t; if (b) { b.disabled = !(here === 4 && !D.y); b.textContent = D.y ? L('Niesiesz nasiono', 'Carrying a seed') : L('Weź nasiono', 'Take the seed'); }
  if (cvs) { const n = [1, 5, 7, 3], side = D.R === 1 ? n : [7, 13, 17, 11], w = [L('puste', 'empty'), L('ściana', 'wall'), L('woda', 'water'), L('mrowisko', 'nest'), L('nasiono', 'seed')], lab = side.map((i, d) => DIR()[d] + ': ' + w[D.c[i * 2]] + (D.c[i * 2 + 1] > 1 ? L(', zapach ', ', scent ') + D.c[i * 2 + 1] : '')).join('; '); if (cvs.getAttribute('aria-label') !== lab) { cvs.setAttribute('aria-label', lab); if (performance.now() - byKey < 1500 && lab !== said) { said = lab; announce(lab); } } }
}
function act(d) { press = { d, t: performance.now() }; if (T) return tutAct(d); if (room && room.status === 'connected') room.cast('go', { d }); if (d === 4) buzz(15); }
function stop() { clearInterval(hold); hold = 0; }
/** Stuknięcie w pole idzie w jego stronę, środek podnosi. Przytrzymanie idzie dalej. */
function pointer() {
  const dir = e => { const r = cvs.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, D = T || V, z = D ? .5 / (2 * D.R + 1) : .17; return Math.abs(x) < z && Math.abs(y) < z ? 4 : Math.abs(x) > Math.abs(y) ? x > 0 ? 1 : 3 : y > 0 ? 2 : 0; }; let d = -1;
  cvs.addEventListener('pointerdown', e => { e.preventDefault(); stop(); d = dir(e); act(d); try { cvs.setPointerCapture(e.pointerId); } catch (x) { /* mysz */ } if (d < 4) hold = setInterval(() => act(d), 260); }); cvs.addEventListener('pointermove', e => { if (hold) { const n = dir(e); if (n < 4) d = n; } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cvs.addEventListener(n, stop);
}
function key(e) { if (!cvs || !cvs.isConnected || /^(INPUT|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3, ' ': 4 }[e.key]; if (d === undefined || !el.querySelector('.take') || el.querySelector('.take').hidden || (d === 4 && e.target.tagName === 'BUTTON') || (/^[wasd]$/.test(e.key) && e.target !== cvs)) return; /* cappy-a11y v1: litery działają tylko na planszy (2.1.4) */ e.preventDefault(); byKey = performance.now(); act(d); }

/* ---------- rysunek ---------- */
function stopDraw() { cancelAnimationFrame(raf); raf = 0; cvs = null; stop(); }
function loop() { raf = requestAnimationFrame(loop); if (!cvs) return; const D = T || V; paint(D, performance.now()); }
function paint(D, now) {
  const box = cvs.parentElement.getBoundingClientRect(), css = Math.floor(Math.min(box.width, box.height)), q = Math.min(2, devicePixelRatio || 1), px = Math.round(css * q); if (px < 20) return; if (cvs.width !== px) { cvs.width = cvs.height = px; cvs.style.width = cvs.style.height = css + 'px'; } const x = cvs.getContext('2d'); x.fillStyle = '#0c1d17'; x.fillRect(0, 0, px, px); if (!D) return;
  const n = 2 * D.R + 1, u = px / n, g = u * .04, mid = n >> 1, blind = !T && el.querySelector('.ps').dataset.m === 'command';
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = (j * n + i) * 2, t = D.c[k], s = D.c[k + 1], X = i * u + g, Y = j * u + g, w = u - 2 * g, cx = X + w / 2, cy = Y + w / 2; x.fillStyle = ['#1b4436', '#4e5b60', '#1f5c93', '#7a4e2b', '#1b4436'][t]; x.beginPath(); x.roundRect(X, Y, w, w, u * .1); x.fill(); x.save(); x.clip();
    if (s && t !== 1 && t !== 2) { const p = calm ? 0 : Math.sin(now / 500 + i + j) * .03, r = w * (.2 + s / 15 * .55 + p), G_ = x.createRadialGradient(cx, cy, 0, cx, cy, r); G_.addColorStop(0, `rgba(255,190,70,${.35 + s / 15 * .6})`); G_.addColorStop(.6, `rgba(255,160,40,${.2 + s / 15 * .45})`); G_.addColorStop(1, 'rgba(255,150,30,0)'); x.fillStyle = G_; x.fillRect(X, Y, w, w); }
    if (t === 1) { x.fillStyle = '#74848a'; for (const [a, b, r] of [[.3, .35, .2], [.68, .3, .17], [.5, .68, .24]]) { x.beginPath(); x.ellipse(X + w * a, Y + w * b, w * r, w * r * .8, 0, 0, 7); x.fill(); } }
    if (t === 2) { x.strokeStyle = '#a5d3f5'; x.lineWidth = w * .05; for (const a of [.3, .55, .8]) { const o = calm ? 0 : Math.sin(now / 600 + a * 9) * w * .05; x.beginPath(); x.moveTo(X + w * .18 + o, Y + w * a); x.quadraticCurveTo(X + w * .34 + o, Y + w * (a - .12), X + w * .5 + o, Y + w * a); x.quadraticCurveTo(X + w * .66 + o, Y + w * (a + .12), X + w * .82 + o, Y + w * a); x.stroke(); } }
    if (t === 3) { x.fillStyle = '#a8733f'; x.beginPath(); x.ellipse(cx, cy + w * .06, w * .38, w * .28, 0, 0, 7); x.fill(); x.fillStyle = '#1a0e08'; x.beginPath(); x.ellipse(cx, cy, w * .16, w * .12, 0, 0, 7); x.fill(); }
    if (t === 4) for (const [a, b, r] of [[-.18, -.1, .4], [.17, -.14, 1.6], [0, .16, 2.6]]) seed(x, cx + a * w, cy + b * w, w * .17, r); x.restore();
    if ((i === mid) !== (j === mid) && Math.abs(i - mid) + Math.abs(j - mid) === 1 && !blind && el.querySelector('.take') && !el.querySelector('.take').hidden && t !== 1 && t !== 2) { const d = j < mid ? 0 : i > mid ? 1 : j > mid ? 2 : 3, hot = press.d === d && now - press.t < 220; x.save(); x.translate(cx, cy); x.rotate(d * Math.PI / 2); x.translate(0, -w * .34); x.strokeStyle = hot ? '#fff' : '#ffffff99'; x.lineWidth = w * (hot ? .08 : .05); x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(-w * .12, w * .06); x.lineTo(0, -w * .06); x.lineTo(w * .12, w * .06); x.stroke(); x.restore(); }
  }
  const c = (mid + .5) * u; if (!blind && D.h >= 0) { const a = D.h * Math.PI / 4, r = u * .43, hx = c + Math.cos(a) * r, hy = c + Math.sin(a) * r, z = u * (D.y ? .15 + (calm ? 0 : Math.sin(now / 220) * .012) : .1); x.fillStyle = D.y ? '#ffe28a' : '#d9b98a'; x.strokeStyle = '#1a0e08'; x.lineWidth = z * .16; x.lineJoin = 'round'; x.beginPath(); x.moveTo(hx, hy - z); x.lineTo(hx + z, hy - z * .1); x.lineTo(hx + z * .68, hy - z * .1); x.lineTo(hx + z * .68, hy + z * .8); x.lineTo(hx - z * .68, hy + z * .8); x.lineTo(hx - z * .68, hy - z * .1); x.lineTo(hx - z, hy - z * .1); x.closePath(); x.stroke(); x.fill(); }
  if (blind && D.m >= 0) { x.save(); x.translate(c, c); x.rotate(D.m * Math.PI / 2); x.fillStyle = '#ffb938'; x.strokeStyle = '#1a0e08'; x.lineWidth = u * .04; const p = calm ? 0 : (now / 500 % 1) * u * .2; x.translate(0, -u * .85 - p + u * .1); x.beginPath(); x.moveTo(0, -u * .4); x.lineTo(u * .4, 0); x.lineTo(u * .16, 0); x.lineTo(u * .16, u * .3); x.lineTo(-u * .16, u * .3); x.lineTo(-u * .16, 0); x.lineTo(-u * .4, 0); x.closePath(); x.stroke(); x.fill(); x.restore(); }
  me(x, c, c, u * .62, D, now);
}
function seed(x, X, Y, z, r) { x.save(); x.translate(X, Y); x.rotate(r); x.fillStyle = '#7a5b12'; x.beginPath(); x.ellipse(0, 0, z * 1.12, z * .78, 0, 0, 7); x.fill(); x.fillStyle = '#ffe28a'; x.beginPath(); x.ellipse(0, -z * .05, z * .95, z * .6, 0, 0, 7); x.fill(); x.fillStyle = '#fff6d6'; x.beginPath(); x.ellipse(-z * .3, -z * .25, z * .28, z * .12, 0, 0, 7); x.fill(); x.restore(); }
function me(x, X, Y, z, D, now) {
  const age = now - press.t, run = !calm && age < 300 && press.d >= 0 && press.d < 4; let r = D.d * Math.PI / 2; const old = D === T || !me.r ? me.r || r : me.r; let q = (r - old) % (Math.PI * 2); if (q > Math.PI) q -= Math.PI * 2; if (q < -Math.PI) q += Math.PI * 2; r = me.r = calm ? r : old + q * .25;
  x.save(); x.translate(X, Y); x.fillStyle = '#7fe3ff33'; x.beginPath(); x.arc(0, 0, z * .62, 0, 7); x.fill(); x.rotate(r); x.lineCap = 'round'; x.strokeStyle = '#c5f3ff'; x.lineWidth = z * .05; x.beginPath(); for (let i = -1; i <= 1; i++) { const w = run ? Math.sin(now / 40 + i * 2) * .06 : 0; x.moveTo(-z * .34, z * (i * .22 + w)); x.lineTo(0, z * i * .07); x.lineTo(z * .34, z * (i * .22 - w)); } x.moveTo(-z * .05, -z * .3); x.lineTo(-z * .14, -z * .48); x.moveTo(z * .05, -z * .3); x.lineTo(z * .14, -z * .48); x.stroke(); x.fillStyle = '#e9fbff'; x.strokeStyle = '#06222b'; x.lineWidth = z * .035; for (const [cy, rx, ry] of [[.24, .15, .2], [0, .095, .11], [-.22, .13, .12]]) { x.beginPath(); x.ellipse(0, cy * z, rx * z, ry * z, 0, 0, 7); x.fill(); x.stroke(); } x.fillStyle = '#06222b'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * z * .06, -z * .26, z * .025, 0, 7); x.fill(); } if (D.y) seed(x, 0, -z * .46, z * .11, .3);
  if (D.w) { x.fillStyle = '#6cc4ff'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * z * .16, -z * .2 + (calm ? 0 : now / 6 % (z * .4)), z * .045, 0, 7); x.fill(); } } x.restore();
}

/* ---------- samouczek: własna mini-plansza 5 × 5 w telefonie ---------- */
let P = null;                                                                  // położenie na mini-planszy; T to gotowy wycinek w takim kształcie jak z sieci
function tutorial() {
  P = { x: 1, y: 2, carry: false, done: false, d: 1, tau: new Array(25).fill(0) }; tutView(); const st = h('p', 'pi'); st.setAttribute('role', 'status'); cvs = h('canvas', 'pg'); play(cvs);
  shell('board', L('Ćwiczenie', 'Practice'), h('main', 'pb', h('div', 'gw', cvs)), h('div', 'pz', st, arrows(), btn('go take', '', () => act(4)))); el.querySelector('.ps').dataset.m = 'smell'; pointer(); loop(); info();
}
const SEED = [3, 1], HOME = [0, 2];
function tutView() {
  const c = [], hit = (p, x, y) => p[0] === x && p[1] === y; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const x = P.x + i, y = P.y + j, ins = x >= 0 && y >= 0 && x < 5 && y < 5; c.push(!ins ? 1 : hit(SEED, x, y) && !P.carry && !P.done ? 4 : hit(HOME, x, y) ? 3 : 0, ins ? P.tau[y * 5 + x] : 0); }
  T = { c, R: 1, y: P.carry ? 1 : 0, h: hit(HOME, P.x, P.y) ? -1 : (Math.round(Math.atan2(HOME[1] - P.y, HOME[0] - P.x) / (Math.PI / 4)) + 8) % 8, d: P.d, m: -1, f: -1, w: 0, g: 0,
    say: P.done ? L('Umiesz już wszystko! Czekaj na start.', 'You know it all! Wait for the start.') : P.carry ? L('Domek pokazuje, gdzie jest mrowisko. Zanieś nasiono.', 'The house shows where the nest is. Bring the seed home.') : c[8] === 4 ? L('Stoisz na nasionie. Weź je!', 'You are on the seed. Take it!') : L('Stukaj w pola, żeby iść. Znajdź nasiono.', 'Tap the squares to walk. Find the seed.') };
}
function tutAct(d) {
  if (d === 4) { if (T.c[8] === 4) { P.carry = true; buzz(30); } } else { const x = P.x + S.DX[d], y = P.y + S.DY[d]; P.d = d; if (x >= 0 && y >= 0 && x < 5 && y < 5) { P.x = x; P.y = y; if (P.carry && x === HOME[0] && y === HOME[1]) { P.carry = false; P.done = true; buzz([40, 60, 90]); room.send('ready', 1).catch(() => { /* to tylko licznik */ }); } else if (P.carry) P.tau[y * 5 + x] = 11; } }
  tutView(); info();
}
C.phone = { mount, get room() { return room; }, get view() { return V; }, get tut() { return T; }, act };
})(window);
