/* CappySimSwarm – wykres nasion w czasie. Kolor należy do rundy i nigdy się nie zmienia; każda linia jest podpisana na końcu. */
(function (G) {
'use strict';
const C = G.CSW, { L, esc, nf } = C, COLOR = { 1: '#c98500', 2: '#3987e5', 3: '#d95926', 4: '#199e70' };
const NAME = () => ({ 1: L('1 Ślepe mrówki', '1 Blind ants'), 2: L('2 Kapi rządzi', '2 Kapi in charge'), 3: L('3 Reguły', '3 Rules'), 4: L('4 Kapi depcze', '4 Kapi tramples') });
/** results: [{ n: 1–4, curve: [nasiona co 5 s] }]; rate = wykres tempa zamiast sumy (runda 4, gdzie liczy się spadek) */
function svg(results, o = {}) {
  const w = 460, h = o.h || 250, l = 44, r = 14, t = 34, b = 30, data = results.filter(x => x && x.curve.length > 1).map(x => ({ n: x.n, v: o.rate ? rate(x.curve) : x.curve, at: x.at })); if (!data.length) return '';
  const len = Math.max(...data.map(d => d.v.length)) - 1, top = nice(Math.max(4, ...data.flatMap(d => d.v))), X = i => l + (w - l - r) * i / Math.max(1, len), Y = v => t + (h - t - b) * (1 - v / top), T = NAME(), min = len * 5 / 60, stepM = min > 5 ? 2 : 1; let g = '';
  for (let i = 0; i <= 4; i++) g += `<path d="M${l} ${Y(top * i / 4)}H${w - r}" stroke="#ffffff1f"/><text x="${l - 6}" y="${Y(top * i / 4) + 4}" text-anchor="end">${nf(top * i / 4)}</text>`; for (let m = 0; m <= min + .01; m += stepM) g += `<text x="${X(m * 12)}" y="${h - 9}" text-anchor="${m ? 'middle' : 'start'}">${m} min</text>`;
  const ends = data.map(d => ({ d, y: Y(d.v[d.v.length - 1]) })).sort((a, c) => a.y - c.y); ends.forEach((e, i) => { e.ly = Math.max(t + 2, e.y - 8); if (i && e.ly < ends[i - 1].ly + 17) e.ly = ends[i - 1].ly + 17; });
  for (const { d } of ends) g += `<path d="M${d.v.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L')}" fill="none" stroke="${COLOR[d.n]}" stroke-width="3" stroke-linejoin="round"/><circle cx="${X(d.v.length - 1)}" cy="${Y(d.v[d.v.length - 1])}" r="4.5" fill="${COLOR[d.n]}" stroke="#10261f" stroke-width="2"/>` + (data.length > 1 ? `<text x="${X(d.v.length - 1) - 9}" y="${ends.find(e => e.d === d).ly}" text-anchor="end" class="hi">${d.n}</text>` : ''); /* cappy-a11y v1: linię rozpoznaje też numer rundy, nie tylko kolor */
  if (o.rate && data[0].at) g += `<path d="M${X(data[0].at)} ${t}V${h - b}" stroke="#fff" stroke-dasharray="4 4"/><text x="${X(data[0].at) + 5}" y="${t + 11}" class="hi">${L('łapy Kapi', 'Kapi’s paws')}</text>`;
  const leg = data.length > 1 ? data.map((d, i) => `<g transform="translate(${l + (i % 2) * 200} ${data.length > 2 ? 4 + (i >> 1) * 15 : 10})"><rect width="11" height="11" rx="3" fill="${COLOR[d.n]}"/><text x="16" y="10" class="hi">${esc(T[d.n])}: ${nf(d.v[d.v.length - 1])}</text></g>`).join('') : `<text x="${l}" y="18" class="hi">${esc(o.rate ? L('Nasiona na minutę', 'Seeds per minute') : L('Nasiona w mrowisku', 'Seeds in the nest'))}</text>`;
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc((o.rate ? L('Tempo zbierania. ', 'Gathering rate. ') : L('Nasiona w czasie. ', 'Seeds over time. ')) + data.map(d => T[d.n] + ': ' + nf(d.v[d.v.length - 1])).join(', '))}">${g}${leg}</svg>`;
}
/** Średnia ruchoma z 20 sekund, w nasionach na minutę. */
const rate = c => c.map((v, i) => { const a = Math.max(0, i - 4); return i ? (v - c[a]) / ((i - a) * 5) * 60 : 0; });
const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return [1, 2, 4, 6, 8, 10].map(k => k * p).find(k => k >= v) || v; };
C.chart = { svg, rate, COLOR, NAME };
})(window);
