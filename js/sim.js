/* CappySimSwarm – symulacja kolonii. Czysty moduł bez ekranu: to samo ziarno i ten sam dziennik dają ten sam przebieg.
   Pole = y * W + x. Kierunki: 0 góra, 1 prawo, 2 dół, 3 lewo. */
(function (G) {
'use strict';
const C = G.CSW = G.CSW || {};
const W = 48, H = 32, N = W * H, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], EMPTY = 0, WALL = 1, WATER = 2, NEST = 3, CROWD = 3, TAU_MAX = 30;
const DEF = { evaporation: .008, diffusion: .02, deposit: 1, viewRadius: 1, ants: 60, alpha: 3 };
const LIMITS = { evaporation: [0, .06, .002], diffusion: [0, .2, .01], deposit: [.2, 3, .1], viewRadius: [1, 2, 1], ants: [20, 120, 10], alpha: [0, 4, .5] };
const TPS = 4, EXPLORE = .15, STAMP = 2, FADE = .94;                                            // kroki na sekundę, skłonność do szukania, pół szerokości śladu Kapi

/* ---------- los z zapisywanym stanem (mulberry32) ---------- */
const rnd = s => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ s.rng >>> 15, 1 | s.rng); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const at = (x, y) => y * W + x, inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const near = (c, d) => { const x = c % W + DX[d], y = (c / W | 0) + DY[d]; return inside(x, y) ? at(x, y) : -1; };

/* ---------- plansze ---------- */
const SCENES = ['first', 'roads', 'river'];
function map(scene, seed) {
  const r = { rng: seed | 0 }, type = new Uint8Array(N), food = new Int16Array(N), rect = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (inside(i, j)) type[at(i, j)] = v; }, pile = (x, y, n, rad = 1) => { for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (inside(x + i, y + j) && Math.abs(i) + Math.abs(j) <= rad + (rad > 1 ? 1 : 0) && type[at(x + i, y + j)] === EMPTY) food[at(x + i, y + j)] = n; };
  const flip = rnd(r) < .5, fy = y => flip ? H - 1 - y : y; let nest, gates = null;
  if (scene === 'roads') {                                                       // podwójny most: krótka i długa droga, przy wylosowanym ziarnie krótka bywa u góry albo na dole
    rect(0, 0, W, H, WALL); rect(2, 10, 8, 12, EMPTY); rect(38, 10, 8, 12, EMPTY);
    const strip = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) type[at(i, fy(j))] = EMPTY; };
    strip(10, 11, 28, 2); strip(10, 19, 5, 2); strip(13, 19, 2, 11); strip(13, 28, 22, 2); strip(33, 19, 2, 11); strip(33, 19, 5, 2);
    nest = [5, 15]; pile(42, 15, 120, 2); gates = [at(24, fy(11)), at(24, fy(12)), at(24, fy(28)), at(24, fy(29))];
  } else if (scene === 'river') {
    for (let y = 0; y < H; y++) { const x = 23 + Math.round(1.6 * Math.sin(fy(y) / 4)); rect(x, y, 4, 1, WATER); }
    for (const [y, w] of [[7, 2], [26, 2]]) for (let j = 0; j < w; j++) rect(20, fy(y + j), 10, 1, EMPTY);
    nest = [8, 15]; pile(40, fy(11), 90, 2); pile(41, fy(27), 25, 1);
  } else {
    nest = [23, 15]; const spots = [[9, 8], [38, 9], [35, 27], [10, 26]], k = rnd(r) * 4 | 0; pile(...spots[k], 90, 1); pile(...spots[(k + 2) % 4], 120, 1); pile(...spots[(k + 1) % 4], 250, 1);
  }
  rect(nest[0] - 1, nest[1] - 1, 3, 3, NEST);
  if (scene !== 'roads') for (let n = 0; n < 16; n++) {                          // kamienie, ale nigdy tak, by zamknąć drogę
    const x = 2 + (rnd(r) * (W - 5) | 0), y = 2 + (rnd(r) * (H - 5) | 0), w = 1 + (rnd(r) * 3 | 0), h = 1 + (rnd(r) * 2 | 0), old = type.slice(); let bad = Math.abs(x - nest[0]) < 5 && Math.abs(y - nest[1]) < 4;
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (inside(x + i, y + j) && (food[at(x + i, y + j)] || type[at(x + i, y + j)] !== EMPTY)) bad = true;
    if (scene === 'river' && x > 17 && x < 31) bad = true; if (bad) continue; rect(x, y, w, h, WALL); const d = dist(type, nestCells(type)); if (food.some((f, i) => f && d[i] < 0)) type.set(old);
  }
  return { type, food, nest: at(nest[0], nest[1]), gates };
}
const nestCells = type => { const o = []; for (let i = 0; i < N; i++) if (type[i] === NEST) o.push(i); return o; };
const free = (type, c) => c >= 0 && type[c] !== WALL && type[c] !== WATER;
/** Odległości (w krokach) od podanych pól; -1 = nie da się dojść. */
function dist(type, from) { const d = new Int16Array(N).fill(-1), q = from.slice(); q.forEach(c => { d[c] = 0; }); for (let i = 0; i < q.length; i++) for (let k = 0; k < 4; k++) { const n = near(q[i], k); if (free(type, n) && d[n] < 0) { d[n] = d[q[i]] + 1; q.push(n); } } return d; }

/* ---------- reguły uczniów ---------- */
const WHEN = ['carry', 'food', 'smell', 'nest', 'wall', 'always'], THEN = ['home', 'food', 'smell', 'straight', 'random', 'back', 'cry'], MAX_RULES = 6;
/** Zostają tylko znane klocki i prawdopodobieństwa 10–100 co 10. Zwraca null, gdy to nie są reguły. */
function cleanRules(list) {
  if (!Array.isArray(list)) return null; const o = [];
  for (const r of list.slice(0, MAX_RULES)) if (r && WHEN.includes(r.w) && THEN.includes(r.t) && Number.isFinite(r.p)) o.push({ w: r.w, t: r.t, p: Math.max(10, Math.min(100, Math.round(r.p / 10) * 10)) });
  return o.length ? o : null;
}

/* ---------- gra ---------- */
/** mode: 'smell' (zapachy) | 'command' (Kapi dyryguje) | 'rules' (reguły uczniów) */
function create(o) {
  const m = map(o.scene, o.seed), p = Object.assign({}, DEF, o.params), s = { v: 1, scene: o.scene, seed: o.seed | 0, rng: (o.seed ^ 0x5bd1e995) | 0, mode: o.mode || 'smell', params: p, tick: 0, type: m.type, food: m.food, nest: m.nest, gates: m.gates, tau: new Float64Array(N), own: new Int16Array(N).fill(-1), heat: new Float64Array(N), ants: [], seeds: 0, total: 0, curve: [0], cmd: -1, stamps: [], traffic: [0, 0], rules: o.rules || [] };
  s.total = s.food.reduce((a, b) => a + b, 0); derive(s); const cells = nestCells(s.type);
  for (let i = 0; i < p.ants; i++) s.ants.push({ i, c: cells[rnd(s) * cells.length | 0], d: rnd(s) * 4 | 0, carry: 0, path: [], man: 0, act: -1, take: 0, got: 0, run: 0, led: -1, fol: [], cry: 0, cr: 0, r: s.rules.length ? s.rules[i % s.rules.length] : null });
  return s;
}
function derive(s) { s.home = dist(s.type, nestCells(s.type)); s.buf = new Float64Array(N); s.crowd = new Uint8Array(N); s.ants.forEach(a => s.crowd[a.c]++); refood(s); }
function refood(s) { const f = []; for (let i = 0; i < N; i++) if (s.food[i] > 0) f.push(i); s.toFood = dist(s.type, f); s.left = f.length; }

const open = (s, c) => free(s.type, c) && (s.crowd[c] < CROWD || s.type[c] === NEST || s.food[c] > 0);
function go(s, a, d) { if (d < 0) return false; a.d = d; const n = near(a.c, d); if (!open(s, n)) return false; s.crowd[a.c]--; a.c = n; s.crowd[n]++; return true; }
const nx = s => s.nest % W, ny = s => s.nest / W | 0;
const out = (s, c) => Math.abs(c % W - nx(s)) + Math.abs((c / W | 0) - ny(s));
/** Kierunek do najbliższego widocznego pola spełniającego warunek; widać tylko pola w zasięgu wzroku. */
function look(s, a, test) {
  const R = s.params.viewRadius, x = a.c % W, y = a.c / W | 0; let best = -1, bd = 99;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const k = Math.abs(i) + Math.abs(j); if (!k || k >= bd || !inside(x + i, y + j) || !test(at(x + i, y + j))) continue; const h = i > 0 ? 1 : 3, v = j > 0 ? 2 : 0, t = Math.abs(i) >= Math.abs(j) ? [h, v] : [v, h]; const d = i && open(s, near(a.c, h)) && t[0] === h ? h : j && open(s, near(a.c, v)) ? v : i && open(s, near(a.c, h)) ? h : -1; if (d >= 0) { best = d; bd = k; } }
  return best;
}
/** Wybór kroku: P(j) ~ (zapach + c)^alfa, z lekką skłonnością do marszu prosto i dalej od mrowiska. */
function choose(s, a, alpha) {
  const w = [0, 0, 0, 0], here = out(s, a.c); let sum = 0;
  for (let d = 0; d < 4; d++) { const n = near(a.c, d); if (!open(s, n) || d === (a.d + 2) % 4) continue; w[d] = Math.pow(s.tau[n] + EXPLORE, alpha) * (d === a.d ? 3 : 1) * (out(s, n) > here ? 1.5 : .7); sum += w[d]; }
  if (!sum) return open(s, near(a.c, (a.d + 2) % 4)) ? (a.d + 2) % 4 : -1;
  let r = rnd(s) * sum; for (let d = 0; d < 4; d++) { r -= w[d]; if (w[d] && r <= 0) return d; } return w.findIndex(x => x);
}
/** Powrót po własnych śladach; bez zapamiętanej drogi po najkrótszej. */
function homeward(s, a) {
  while (a.path.length && a.path[a.path.length - 1] === a.c) a.path.pop();
  const t = a.path[a.path.length - 1]; if (t !== undefined) for (let d = 0; d < 4; d++) if (near(a.c, d) === t) return d;
  a.path = []; for (let d = 0; d < 4; d++) { const n = near(a.c, d); if (free(s.type, n) && s.home[n] >= 0 && s.home[n] < s.home[a.c]) return d; } return -1;
}
function bot(s, a) { if (a.carry) return homeward(s, a); const f = look(s, a, c => s.food[c] > 0); return f >= 0 ? f : choose(s, a, s.params.alpha); }
function byRules(s, a, rules) {
  const seen = k => k === 'always' || (k === 'carry' ? !!a.carry : k === 'food' ? look(s, a, c => s.food[c] > 0) >= 0 : k === 'nest' ? s.home[a.c] <= s.params.viewRadius : k === 'wall' ? [0, 1, 2, 3].some(d => !free(s.type, near(a.c, d))) : [0, 1, 2, 3].some(d => { const n = near(a.c, d); return n >= 0 && s.tau[n] > .15; }));
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i]; if (!seen(r.w) || rnd(s) * 100 >= r.p) continue; a.fired = i;
    if (r.t === 'cry') { a.cry = s.tick; a.cr++; return -1; } if (r.t === 'home') return a.carry ? homeward(s, a) : [0, 1, 2, 3].find(d => { const n = near(a.c, d); return free(s.type, n) && s.home[n] < s.home[a.c]; }) ?? -1;
    if (r.t === 'back') return (a.d + 2) % 4; if (r.t === 'smell') return choose(s, a, s.params.alpha); if (r.t === 'food') { const d = look(s, a, c => s.food[c] > 0); return d >= 0 ? d : choose(s, a, 0); }
    if (r.t === 'straight') return open(s, near(a.c, a.d)) ? a.d : choose(s, a, 0); const f = [0, 1, 2, 3].filter(d => open(s, near(a.c, d))); return f.length ? f[rnd(s) * f.length | 0] : -1;
  }
  a.fired = -1; return -1;
}
/** Komenda Kapi: jeden kierunek dla wszystkich, ten, który przez dwie sekundy najbardziej zbliży całą kolonię do celu. */
function conduct(s, steps = 8) {
  let best = -1, top = 0; for (let d = 0; d < 4; d++) { let sum = 0; for (const a of s.ants) { const m = a.carry ? s.home : s.toFood; let c = a.c; if (m[c] < 0) continue; let lo = m[c]; for (let k = 0; k < steps; k++) { const n = near(c, d); if (!free(s.type, n)) break; c = n; if (m[c] === 0) { lo = 0; break; } lo = m[c]; } sum += m[a.c] - lo; } if (sum > top) { top = sum; best = d; } } return best;
}

/** Zmiany z zewnątrz (telefony, nauczyciel). Każda trafia do dziennika powtórki. */
function apply(s, e) {
  const a = s.ants[e.a];
  if (e.k === 'man' && a) { a.man = e.v ? 1 : 0; a.act = -1; a.take = 0; }
  else if (e.k === 'go' && a) { if (e.v >= 0 && e.v < 4) a.act = e.v; else a.take = 1; }
  else if (e.k === 'cmd') { s.cmd = e.v; s.hold = s.tick + 16; }
  else if (e.k === 'set' && e.p in LIMITS && e.p !== 'ants') s.params[e.p] = e.v;
  else if (e.k === 'stamp') stamp(s, e.x, e.y, e.r);
}
/** Kapi nadeptuje: zapach znika w kole o promieniu r, a mrówki spod łapy uciekają i przez siedem sekund błądzą. Żadnej nic się nie dzieje. */
function stamp(s, x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1 && inside(x + i, y + j)) { const c = at(x + i, y + j); s.tau[c] = 0; for (const a of s.ants) if (a.c === c) a.diz = 28; } s.stamps.push({ x, y, r, t: s.tick }); }

function step(s, events) {
  if (events) for (const e of events) apply(s, e);
  s.tick++; if (s.mode === 'command' && s.tick % 8 === 1 && !(s.hold > s.tick)) s.cmd = conduct(s);
  const order = s.ants.slice(); for (let i = order.length - 1; i > 0; i--) { const j = rnd(s) * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  let eaten = false;
  for (const a of order) {
    const was = a.c; let d, auto = true;
    if (a.diz > 0 && !a.man) { a.diz--; d = rnd(s) * 4 | 0; } else if (a.man && s.mode !== 'rules') { d = a.act; a.act = -1; auto = false; } else if (s.mode === 'command') d = rnd(s) < .92 ? s.cmd : rnd(s) * 4 | 0; else if (s.mode === 'rules' && a.r) d = byRules(s, a, a.r); else d = bot(s, a);
    const moved = go(s, a, d);
    if (moved && !a.carry) { const i = a.path.indexOf(was); if (i >= 0) a.path.length = i; a.path.push(was); const j = a.path.indexOf(a.c); if (j >= 0) a.path.length = j; if (s.own[a.c] >= 0 && s.own[a.c] !== a.i && s.tau[a.c] > .15) a.led = s.own[a.c]; }
    if (moved && s.gates) { const g = s.gates.indexOf(a.c); if (g >= 0 && a.carry) s.traffic[g >> 1] = s.traffic[g >> 1] * .97 + 1, s.traffic[1 - (g >> 1)] *= .97; }
    if (!a.carry && s.food[a.c] > 0 && (auto || a.take)) { if (!--s.food[a.c]) eaten = true; a.carry = 1; a.run = 0; a.d = (a.d + 2) % 4; if (a.led >= 0) { const f = s.ants[a.led].fol; if (!f.includes(a.i)) f.push(a.i); } a.led = -1; }
    a.take = 0;
    if (s.type[a.c] === NEST) { if (a.carry) { a.carry = 0; a.got++; s.seeds++; a.d = (a.d + 2) % 4; } a.path = []; a.led = -1; }
    else if (a.carry && (moved || a.man)) { if (moved) { s.tau[a.c] = Math.min(TAU_MAX, s.tau[a.c] + s.params.deposit * Math.max(.02, Math.pow(FADE, a.run++))); s.own[a.c] = a.i; } }
    s.heat[a.c] += a.carry ? 1 : .25;
  }
  if (eaten) refood(s);
  const { evaporation: e, diffusion: f } = s.params, T = s.tau, B = s.buf;       // parowanie i dyfuzja, podwójny bufor
  for (let c = 0; c < N; c++) { if (!free(s.type, c)) continue; let v = T[c]; if (f) { let k = 0; for (let d = 0; d < 4; d++) { const n = near(c, d); if (free(s.type, n)) k += T[n] - T[c]; } v += f * k / 4; } B[c] = v * (1 - e) < .001 ? 0 : v * (1 - e); }
  s.tau = B; s.buf = T; if (s.tick % (TPS * 5) === 0) s.curve.push(s.seeds);
}

/** Kroki Kapi: idzie wzdłuż ścieżki (albo środkiem planszy, gdy ścieżki nie ma). Ostrzeżona stawia tylko jedną łapę obok. */
function tramplePlan(s, warned) {
  const t = trail(s), o = []; let line = t && t.cells.length > 10 ? t.cells.slice(2, -4) : null; if (!line) { line = []; for (let x = 10; x < W - 6; x++) line.push(at(x, H >> 1)); }
  if (warned) { const c = line[line.length >> 1]; return [{ k: 'stamp', x: c % W, y: Math.min(H - 1, (c / W | 0) + 3), r: 1 }]; }
  for (let i = 0; i < line.length; i += 4) o.push({ k: 'stamp', x: line[i] % W, y: line[i] / W | 0, r: STAMP }); return o;
}

/* ---------- co widzi mrówka i co widać z góry ---------- */
/** Wycinek dla jednego telefonu: [typ, zapach 0–15] dla każdego pola. Nic więcej nie opuszcza komputera. */
function view(s, i) {
  const a = s.ants[i], R = s.params.viewRadius, x = a.c % W, y = a.c / W | 0, cells = [], blind = s.mode === 'command';
  for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) { const X = x + k, Y = y + j, c = inside(X, Y) ? at(X, Y) : -1; cells.push(c < 0 ? WALL : s.food[c] > 0 ? 4 : s.type[c], c < 0 || blind ? 0 : Math.min(15, Math.round(Math.sqrt(s.tau[c] / TAU_MAX) * 15 + (s.tau[c] > .1 ? .5 : 0)))); }
  const dx = nx(s) - x, dy = ny(s) - y, o = { c: cells, y: a.carry, h: s.type[a.c] === NEST ? -1 : (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8, g: a.got, d: a.d }; if (blind) o.m = s.cmd; return o;
}
/** Ścieżka zapachu od mrowiska do jedzenia: długość i porównanie z najkrótszą możliwą. null = jeszcze jej nie ma. */
function trail(s, min = .15) {
  const d = new Int16Array(N).fill(-1), q = nestCells(s.type), up = new Int16Array(N).fill(-1); q.forEach(c => { d[c] = 0; }); 
  for (let i = 0; i < q.length; i++) { const c = q[i]; if (s.food[c] > 0) { const cells = []; for (let x = c; x >= 0; x = up[x]) cells.push(x); return { len: d[c], best: s.home[c], cells }; } for (let k = 0; k < 4; k++) { const n = near(c, k); if (free(s.type, n) && d[n] < 0 && (s.tau[n] >= min || s.food[n] > 0)) { d[n] = d[c] + 1; up[n] = c; q.push(n); } } } return null;
}
/** Udział krótszej drogi w ruchu powrotnym (tylko „Dwie drogi”). */
const share = s => { const t = s.traffic[0] + s.traffic[1]; return s.gates && t > 3 ? s.traffic[0] / t : null; };

/* ---------- zapis ---------- */
const TYPED = { type: Uint8Array, food: Int16Array, tau: Float64Array, own: Int16Array, heat: Float64Array };
function save(s) { const o = {}; for (const k of Object.keys(s)) if (!['buf', 'crowd', 'home', 'toFood', 'left'].includes(k)) o[k] = k in TYPED ? Array.from(s[k]) : s[k]; return JSON.stringify(o); }
function load(text) { const s = JSON.parse(text); if (!s || s.v !== 1 || !Array.isArray(s.ants)) throw new Error('save'); for (const k in TYPED) { if (!Array.isArray(s[k]) || s[k].length !== N) throw new Error('save'); s[k] = TYPED[k].from(s[k]); } derive(s); return s; }
C.sim = { W, H, N, DX, DY, EMPTY, WALL, WATER, NEST, TPS, DEF, LIMITS, SCENES, WHEN, THEN, MAX_RULES, STAMP, TAU_MAX, create, step, view, trail, share, save, load, map, dist, cleanRules, near, conduct, tramplePlan, rnd };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.CSW.sim;
