/* CappySimSwarm – Zeszyt Obserwacji: wnioski klasy, wykres i mapa ciepła jako obrazek PNG albo wydruk (PDF). */
(function (G) {
'use strict';
const C = G.CSW, { L, esc, nf } = C;
const load = src => new Promise((a, b) => { const i = new Image(); i.onload = () => a(i); i.onerror = b; i.src = src; });
function wrap(x, text, w) { const o = []; for (const par of String(text).split('\n')) { let line = ''; for (const word of par.split(/\s+/)) { let rest = word; while (x.measureText(rest).width > w) { let n = rest.length - 1; while (n > 1 && x.measureText(rest.slice(0, n)).width > w) n--; if (line) { o.push(line); line = ''; } o.push(rest.slice(0, n)); rest = rest.slice(n); } if (x.measureText(line + ' ' + rest).width > w && line) { o.push(line); line = rest; } else line = line ? line + ' ' + rest : rest; } o.push(line); } return o; }
/** d: { results, notes: {bio, inf, spo}, heat: canvas, rule } */
async function canvas(d) {
  const W = 1240, pad = 70, c = document.createElement('canvas'), x = c.getContext('2d'), F = 'Roboto,"Segoe UI",Arial,sans-serif', Q = C.kapi.QUESTIONS.map(q => { const t = L(q.pl, q.en); return { t, a: d.notes[q.k] || '' }; }); x.font = '28px ' + F; Q.forEach(q => { q.l = q.a.trim() ? wrap(x, q.a.trim(), W - 2 * pad - 40) : []; });
  const qh = q => 96 + Math.max(q.l.length * 38, 114) + 26, H = Math.max(1754, 850 + Q.reduce((a, q) => a + qh(q), 0) + 90); c.width = W; c.height = H; x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H); x.fillStyle = '#12352b'; x.fillRect(0, 0, W, 150);
  const k = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(C.art.bustSvg({ hat: 'ant', mood: 'happy' }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="296" '))); x.drawImage(k, W - pad - 126, 6, 126, 186);
  x.fillStyle = '#fff'; x.font = '900 54px ' + F; x.fillText(L('Zeszyt Obserwacji', 'Observation Notebook'), pad, 82); x.font = '26px ' + F; x.fillText('CappySimSwarm · ' + new Date().toLocaleDateString(C.getLang() === 'pl' ? 'pl-PL' : 'en-GB'), pad, 122);
  if (d.heat) { x.drawImage(d.heat, pad, 220, 620, 413); x.fillStyle = '#333'; x.font = '22px ' + F; x.fillText(L('Mapa ciepła: którędy chodziły mrówki', 'Heat map: where the ants walked'), pad, 666); }
  x.fillStyle = '#1b2b25'; x.font = '800 30px ' + F; x.fillText(L('Nasiona na minutę', 'Seeds per minute'), 730, 248); const T = C.chart.NAME(), top = Math.max(1, ...d.results.map(C.kapi.rate)); d.results.forEach((r, i) => { const y = 280 + i * 88, v = C.kapi.rate(r); x.fillStyle = '#1b2b25'; x.font = '24px ' + F; x.fillText(T[r.n], 730, y + 20); x.fillStyle = C.chart.COLOR[r.n]; x.beginPath(); x.roundRect(730, y + 30, Math.max(4, 330 * v / top), 26, [0, 4, 4, 0]); x.fill(); x.fillStyle = '#1b2b25'; x.font = '700 26px ' + F; x.fillText(nf(v, v < 10 ? 1 : 0), 742 + Math.max(4, 330 * v / top), y + 52); });
  let y = 740; for (const q of Q) { x.fillStyle = '#a33d06'; x.font = '800 24px ' + F; x.fillText(q.t[0], pad, y); x.fillStyle = '#1b2b25'; x.font = '700 30px ' + F; x.fillText(q.t[1], pad, y + 42); x.font = '28px ' + F; if (q.l.length) q.l.forEach((l, i) => x.fillText(l, pad + 20, y + 92 + i * 38)); else { x.strokeStyle = '#b9a98a'; x.lineWidth = 2; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(pad, y + 100 + i * 42); x.lineTo(W - pad, y + 100 + i * 42); x.stroke(); } } y += qh(q); }
  x.fillStyle = '#5d5a50'; x.font = '22px ' + F; x.fillText('© 2026 CappySoft.pl · app.cappysoft.pl/CappySimSwarm', pad, H - 44); return c;
}
const stamp = () => { const d = new Date(), p = x => String(x).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
async function png(d) { const c = await canvas(d), b = await new Promise(r => c.toBlob(r)), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'cappysimswarm-' + stamp() + '.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return b.size; }
async function print(d) { const c = await canvas(d), box = document.getElementById('print'); box.innerHTML = `<img alt="${esc(L('Zeszyt Obserwacji', 'Observation Notebook'))}">`; const i = box.firstChild; i.src = c.toDataURL('image/png'); await i.decode(); window.print(); }
C.notebook = { canvas, png, print };
})(window);
