/* CappySimSwarm – łąka z lotu ptaka na płótnie: ziemia, świecące ścieżki, mrówki i łapy Kapi. */
(function (G) {
'use strict';
const C = G.CSW, S = C.sim, { W, H, N } = S;
/** hash pola: stałe „losowe” ozdoby, bez wpływu na symulację */
const hash = (c, k) => { let t = Math.imul(c + 1, 374761393) ^ Math.imul(k + 7, 668265263); t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
function make(canvas) {
  const x = canvas.getContext('2d'), glow = document.createElement('canvas'), gx = glow.getContext('2d'), base = document.createElement('canvas'), bx = base.getContext('2d'); glow.width = W; glow.height = H; const img = gx.createImageData(W, H);
  let u = 16, key = '', from = new Map(), pops = [], shake = 0;
  function size() { const r = canvas.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), w = Math.max(W, Math.round(r.width * d)); if (canvas.width !== w) { canvas.width = w; canvas.height = Math.round(w * H / W); key = ''; } u = canvas.width / W; }
  function ground(s) {
    base.width = canvas.width; base.height = canvas.height; bx.fillStyle = '#14332a'; bx.fillRect(0, 0, base.width, base.height);
    for (let c = 0; c < N; c++) {
      const X = c % W * u, Y = (c / W | 0) * u, t = s.type[c];
      if (t !== S.WATER) { bx.fillStyle = `rgba(${hash(c, 1) < .5 ? '10,30,24' : '38,84,62'},${.12 + hash(c, 2) * .2})`; bx.fillRect(X, Y, u + 1, u + 1); if (t === S.EMPTY && hash(c, 3) < .22) { bx.strokeStyle = hash(c, 4) < .5 ? '#2f6b4c' : '#3d7d53'; bx.lineWidth = Math.max(1, u * .08); const a = X + hash(c, 5) * u * .7, b = Y + u * (.5 + hash(c, 6) * .4); bx.beginPath(); bx.moveTo(a, b); bx.lineTo(a - u * .12, b - u * .3); bx.moveTo(a, b); bx.lineTo(a + u * .12, b - u * .34); bx.stroke(); } }
    }
    const blob = (kind, fill, grow) => { bx.fillStyle = fill; for (let c = 0; c < N; c++) if (s.type[c] === kind) { const X = c % W * u, Y = (c / W | 0) * u; bx.beginPath(); bx.roundRect(X - grow, Y - grow, u + grow * 2, u + grow * 2, u * .34); bx.fill(); for (const d of [1, 2]) { const n = S.near(c, d); if (n >= 0 && s.type[n] === kind) bx.fillRect(X - grow + (d === 1 ? u * .5 : 0), Y - grow + (d === 2 ? u * .5 : 0), u + grow * 2, u + grow * 2); } } };
    blob(S.WATER, '#0c2440', u * .16); blob(S.WATER, '#1f5c93', 0);
    if (s.scene === 'roads') { bx.fillStyle = '#0d211b'; for (let c = 0; c < N; c++) if (s.type[c] === S.WALL) bx.fillRect(c % W * u, (c / W | 0) * u, u + 1, u + 1); for (let c = 0; c < N; c++) if (s.type[c] === S.WALL && hash(c, 7) < .5) { bx.fillStyle = ['#1b4a37', '#235a41', '#173e30'][hash(c, 8) * 3 | 0]; bx.beginPath(); bx.arc((c % W + hash(c, 9)) * u, ((c / W | 0) + hash(c, 10)) * u, u * (.45 + hash(c, 11) * .4), 0, 7); bx.fill(); } }
    else { bx.save(); bx.translate(0, u * .16); blob(S.WALL, '#0009', 0); bx.restore(); blob(S.WALL, '#5d6b70', 0); bx.save(); bx.translate(0, -u * .1); bx.beginPath(); for (let c = 0; c < N; c++) if (s.type[c] === S.WALL) bx.rect(c % W * u + u * .1, (c / W | 0) * u + u * .2, u * .8, u * .25); bx.fillStyle = '#87969a'; bx.globalAlpha = .55; bx.fill(); bx.restore(); }
    const nx = (s.nest % W + .5) * u, ny = ((s.nest / W | 0) + .5) * u; for (const [r, f] of [[2.25, '#3b2415'], [2, '#6b4526'], [1.5, '#8a5c34'], [1.05, '#a8733f']]) { bx.fillStyle = f; bx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, q = u * r * (1 + .07 * Math.sin(i * 2.7 + r * 4)); bx.lineTo(nx + Math.cos(a) * q, ny + Math.sin(a) * q); } bx.fill(); } bx.fillStyle = '#1a0e08'; bx.beginPath(); bx.ellipse(nx, ny, u * .5, u * .4, 0, 0, 7); bx.fill();
  }
  /** Zapamiętaj położenia przed krokiem, żeby ruch był płynny. */
  function before(s) { for (const a of s.ants) from.set(a.i, a.c); }
  function pop(kind, c) { pops.push({ kind, x: c % W + .5, y: (c / W | 0) + .5, t: performance.now() }); if (pops.length > 60) pops.shift(); }
  function paws(s, e) { const back = s.tick - e.t, k = Math.max(0, 1 - back / 90); if (!k) return; const w = u * (e.r + .7), X = (e.x + .5) * u, Y = (e.y + .5) * u, drop = back < 2 ? 1.25 : 1; x.save(); x.translate(X, Y); x.scale(drop, drop); x.globalAlpha = .9 * k; x.fillStyle = '#4a2f1c'; x.strokeStyle = '#d9a36a'; x.lineWidth = u * .16; x.beginPath(); x.ellipse(0, w * .28, w * .62, w * .52, 0, 0, 7); x.fill(); x.stroke(); for (const [a, b] of [[-.62, -.35], [-.22, -.66], [.22, -.66], [.62, -.35]]) { x.beginPath(); x.ellipse(a * w, b * w, w * .2, w * .34, a * .6, 0, 7); x.fill(); x.stroke(); } x.restore(); }
  /** o: { frac 0–1 między krokami, heat, calm, mine: Set numerów mrówek uczniów, trail } */
  function draw(s, o = {}) {
    size(); const k = [s.scene, s.seed, canvas.width].join(); if (k !== key) { key = k; ground(s); } const now = performance.now(), f = o.calm ? 1 : Math.min(1, o.frac === undefined ? 1 : o.frac), D = img.data;
    x.setTransform(1, 0, 0, 1, 0, 0); if (shake > 0 && !o.calm) { x.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .86; if (shake < .4) shake = 0; }
    x.drawImage(base, 0, 0); let top = 1; if (o.heat) for (let c = 0; c < N; c++) if (s.type[c] !== S.NEST && s.heat[c] > top) top = s.heat[c];
    for (let c = 0; c < N; c++) { const v = o.heat ? Math.sqrt(Math.min(1, s.heat[c] / top)) : Math.min(1, Math.sqrt(s.tau[c] / 14)); D[c * 4] = 255; D[c * 4 + 1] = o.heat ? 70 + 185 * v : 128 + 105 * v; D[c * 4 + 2] = o.heat ? 40 + 160 * v * v : 20 + 120 * v * v; D[c * 4 + 3] = s.type[c] === S.WALL || s.type[c] === S.WATER ? 0 : Math.min(255, 255 * v * (o.heat ? .95 : .85)); }
    gx.putImageData(img, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; if (!o.heat) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .22; x.drawImage(glow, -u * .35, -u * .35, canvas.width + u * .7, canvas.height + u * .7); x.globalCompositeOperation = 'source-over'; x.globalAlpha = .85; } x.drawImage(glow, 0, 0, canvas.width, canvas.height); x.globalAlpha = 1;
    if (s.scene === 'river' && !o.calm) { x.strokeStyle = '#9fd0f544'; x.lineWidth = u * .09; for (let c = 0; c < N; c++) if (s.type[c] === S.WATER && hash(c, 12) < .2) { const y = ((c / W | 0) + (now / 2600 + hash(c, 13)) % 1) * u, X = (c % W + .2) * u; if (s.type[Math.min(N - 1, c + W)] !== S.WATER) continue; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + u * .3, y + u * .16, X + u * .6, y); x.stroke(); } }
    for (const e of s.stamps) paws(s, e);
    for (let c = 0; c < N; c++) if (s.food[c] > 0) { const X = (c % W + .5) * u, Y = ((c / W | 0) + .5) * u, n = Math.min(5, 1 + Math.ceil(s.food[c] / 30)); for (let i = 0; i < n; i++) seed(X + (hash(c, 20 + i) - .5) * u * .62, Y + (hash(c, 30 + i) - .5) * u * .62, hash(c, 40 + i) * 3); }
    if (o.trail) { x.strokeStyle = '#fff'; x.lineWidth = u * .2; x.setLineDash([u * .5, u * .5]); x.lineDashOffset = o.calm ? 0 : -now / 60; x.beginPath(); o.trail.forEach((c, i) => x[i ? 'lineTo' : 'moveTo']((c % W + .5) * u, ((c / W | 0) + .5) * u)); x.stroke(); x.setLineDash([]); }
    if (!o.heat) for (const pass of [0, 1]) for (const a of s.ants) if (!!(o.mine && o.mine.has(a.i)) === !!pass) ant(s, a, f, !!pass, now, o.calm);
    pops = pops.filter(p => now - p.t < 900); if (!o.calm) for (const p of pops) { const t = (now - p.t) / 900; x.globalAlpha = 1 - t; if (p.kind === 'home') { x.strokeStyle = '#ffe9a8'; x.lineWidth = u * .14; x.beginPath(); x.arc(p.x * u, p.y * u, u * (.6 + t * 2.2), 0, 7); x.stroke(); } else { x.fillStyle = '#fff3c4'; for (let i = 0; i < 6; i++) { const a = i * 1.05; x.beginPath(); x.arc((p.x + Math.cos(a) * t * 1.4) * u, (p.y + Math.sin(a) * t * 1.4) * u, u * .12 * (1 - t), 0, 7); x.fill(); } } x.globalAlpha = 1; }
  }
  function seed(X, Y, r) { x.save(); x.translate(X, Y); x.rotate(r); x.fillStyle = '#7a5b12'; x.beginPath(); x.ellipse(0, 0, u * .25, u * .17, 0, 0, 7); x.fill(); x.fillStyle = '#ffe28a'; x.beginPath(); x.ellipse(-u * .02, -u * .02, u * .2, u * .125, 0, 0, 7); x.fill(); x.restore(); }
  function ant(s, a, f, mine, now, calm) {
    const p = from.has(a.i) ? from.get(a.i) : a.c, ax = p % W, ay = p / W | 0, bx_ = a.c % W, by = a.c / W | 0, far = Math.abs(ax - bx_) + Math.abs(ay - by) > 1, e = far ? 1 : f, jx = (hash(a.i, 50) - .5) * .6, jy = (hash(a.i, 51) - .5) * .6, X = (ax + (bx_ - ax) * e + .5 + jx) * u, Y = (ay + (by - ay) * e + .5 + jy) * u, z = u * (mine ? .98 : .66), run = p !== a.c && !calm;
    let r = a.d * Math.PI / 2; const old = a.vr === undefined ? r : a.vr; let q = (r - old) % (Math.PI * 2); if (q > Math.PI) q -= Math.PI * 2; if (q < -Math.PI) q += Math.PI * 2; r = a.vr = old + q * .25;
    x.save(); x.translate(X, Y); x.rotate(r); const body = mine ? '#e9fbff' : '#b9b3a6', line = mine ? '#06222b' : '#241d18';
    if (mine) { x.fillStyle = '#7fe3ff44'; x.beginPath(); x.arc(0, 0, z * 1.05, 0, 7); x.fill(); }
    x.strokeStyle = mine ? '#c5f3ff' : '#8f887a'; x.lineWidth = z * .11; x.beginPath(); for (let i = -1; i <= 1; i++) { const w = run ? Math.sin(now / 45 + a.i + i * 2) * .14 : 0; x.moveTo(-z * .5, z * (i * .34 + w)); x.lineTo(0, z * i * .12); x.lineTo(z * .5, z * (i * .34 - w)); } x.moveTo(-z * .06, -z * .5); x.lineTo(-z * .22, -z * .8); x.moveTo(z * .06, -z * .5); x.lineTo(z * .22, -z * .8); x.stroke();
    x.fillStyle = body; x.strokeStyle = line; x.lineWidth = z * .1; for (const [cy, rx, ry] of [[.4, .24, .32], [0, .15, .17], [-.36, .2, .19]]) { x.beginPath(); x.ellipse(0, cy * z, rx * z, ry * z, 0, 0, 7); x.stroke(); x.fill(); } x.restore();
    if (a.carry) seed(X + Math.sin(r) * z * .75, Y - Math.cos(r) * z * .75, r); if (a.cry && s.tick - a.cry < 3) { x.fillStyle = '#6cc4ff'; for (const d of [-1, 1]) { x.beginPath(); x.arc(X + d * z * .5, Y - z * .4 + (calm ? 0 : now / 8 % (z * .8)), z * .14, 0, 7); x.fill(); } }
  }
  return { draw, before, pop, thud: () => { shake = u * .5; }, reset: () => { from = new Map(); pops = []; key = ''; } };
}
/** Płynny rysunek tego, co widzi jedna mrówka (telefon). */
C.world = { make, hash };
})(window);
