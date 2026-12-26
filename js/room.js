/* CappySimSwarm – telefony: każda osoba prowadzi jedną mrówkę. Telefon dostaje wyłącznie wycinek swojej mrówki (sendTo),
   a wspólny stan pokoju mówi tylko, jaki jest krok lekcji. Bez otwartego pokoju ten plik z niczym się nie łączy. */
(function (G) {
'use strict';
const C = G.CSW, { L } = C, K = G.CappyRoom, MAX = 60;
let X = null, room = null, busy = false, err = '', own = {}, done = {}, rules = {}, common = '', unRound = null;
const fly = new Map(), last = new Map(), sent = new Map(), hot = new Set();                          // wycinek w drodze, ostatni wysłany, czas wysłania
/** Ustawienia pokoju. Własny broker można wskazać tylko na tym samym komputerze (testy). */
function cfg() {
  const o = { app: 'cappysimswarm', lang: C.getLang(), nicks: 'generated', max: MAX, saveDoc: false }, q = new URLSearchParams(location.search), port = /^\d+$/.exec(q.get('broker') || ''), file = location.protocol === 'file:', here = file || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (file) o.joinUrl = 'https://app.cappysoft.pl/CappySimSwarm/'; if (port && here) o.brokers = ['ws://127.0.0.1:' + port[0]]; if (here && q.has('relay')) o.rtc = false; return o;
}
const keep = () => room && room.setHostData({ own, rules, done });
function attach(r) {
  room = r; err = ''; const d = r.hostData || {}; own = d.own || {}; rules = d.rules || {}; done = d.done || {}; common = ''; fly.clear(); last.clear();
  r.on('people', people); r.on('join', p => take(p.id)); r.on('back', p => { take(p.id); last.delete(p.id); X.man(own[p.id], 1); }); r.on('gone', p => { if (p.id in own) X.man(own[p.id], 0); });
  r.on('cast', m => { const d = m.data; if (m.type === 'go' && m.from in own && d && Number.isInteger(d.d) && d.d >= 0 && d.d <= 4) { hot.add(m.from); X.go(own[m.from], d.d); } });
  r.on('message', message); r.on('status', X.roomChanged); r.on('vote', X.roomChanged); r.on('round', X.roomChanged); r.on('end', () => { room = null; own = {}; rules = {}; done = {}; X.roomChanged(); });
  for (const p of r.people) if (p.online) take(p.id); people(); X.roomChanged();
}
async function open() { if (room || busy) return; busy = true; err = ''; X.roomChanged(); try { attach(await K.create(cfg())); } catch (e) { err = K.errorText(e, C.getLang()); } busy = false; X.roomChanged(); }
async function resume() { try { const r = await K.resumeHost(cfg()); if (r) attach(r); return !!r; } catch (e) { err = K.errorText(e, C.getLang()); X.roomChanged(); return false; } }
/** Pierwsza wolna mrówka; numer zostaje przy osobie do końca lekcji. */
function take(id) { if (id in own) return; const used = new Set(Object.values(own)); let i = 0; while (used.has(i)) i++; own[id] = i; keep(); X.man(i, 1); }
function people() { if (!room) return; const ids = new Set(room.people.map(p => p.id)); let gone = false; for (const id of Object.keys(own)) if (!ids.has(id)) { X.man(own[id], 0); delete own[id]; delete rules[id]; delete done[id]; gone = true; } if (gone) keep(); X.roomChanged(); }
function message(m) {
  if (m.type === 'rules') { const r = X.step() === 'rules' ? C.sim.cleanRules(m.data) : null; if (!r) return m.reject('late'); rules[m.from] = r; m.reply(1); keep(); X.roomChanged(); }
  else if (m.type === 'ready') { m.reply(1); done[m.from] = 1; keep(); X.roomChanged(); } else m.reject('unknown');
}
/** Wspólne dla wszystkich telefonów: krok lekcji, nic o mapie ani o wyniku. */
function state(s) { if (!room) return; const j = JSON.stringify(s); if (j !== common) { common = j; room.setState(s); } }
/** Po każdym kroku symulacji: nowy wycinek tylko tam, gdzie coś się zmieniło, i nigdy dwa naraz do tej samej osoby. Odpowiedź na własny ruch idzie bez czekania; same zmiany zapachu przez przekaźnik najwyżej dwa razy na sekundę. */
function views(sim) {
  if (!room) return; const now = Date.now(); for (const p of room.people) {
    const i = own[p.id]; if (!p.online || i === undefined || !sim.ants[i] || fly.get(p.id) || now - (sent.get(p.id) || 0) < (p.via === 'p2p' || hot.has(p.id) ? 0 : 480)) continue;
    const v = C.sim.view(sim, i); if (sim.mode === 'rules') { v.f = sim.ants[i].fired; if (sim.ants[i].cry && sim.tick - sim.ants[i].cry < 3) v.w = 1; } const j = JSON.stringify(v); if (last.get(p.id) === j) continue;
    last.set(p.id, j); hot.delete(p.id); fly.set(p.id, 1); sent.set(p.id, now); const end = () => fly.delete(p.id); room.sendTo(p.id, 'v', v, 2000).then(end, () => { end(); last.delete(p.id); });
  }
}
/** Zdanie dla jednej osoby po rundzie. */
function personal(sim) { if (!room) return; for (const p of room.people) { const a = sim && sim.ants[own[p.id]]; if (a) room.setData(p.id, { got: a.got, fol: a.fol.length }); } }
function vote(question, yes, no) { if (room) room.openRound({ question, options: [{ id: 'tak', text: yes }, { id: 'nie', text: no }], anonymous: true, pick: 1 }); }
const tally = () => { const r = room && room.round; return r ? r.count : 0; };
/** Zamyka głosowanie i zwraca { tak, nie }. */
function close() { if (!room || !room.round) return null; if (room.round.open) room.closeRound(); const t = room.round.tally || {}; const o = { tak: t.tak || 0, nie: t.nie || 0 }; room.clearRound(); return o; }
C.room = { mount: x => { X = x; }, cfg, open, resume, state, views, personal, vote, tally, close, resend: () => last.clear(), clearRules: () => { rules = {}; done = {}; keep(); }, get ready() { return Object.keys(done).length; }, get rules() { return rules; }, get own() { return own; }, mine: () => new Set(room ? room.people.filter(p => p.online && p.id in own).map(p => own[p.id]) : []), get room() { return room; }, get busy() { return busy; }, get err() { return err; } };
})(window);
