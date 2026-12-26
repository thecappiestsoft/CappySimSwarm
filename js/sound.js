/* CappySimSwarm – krótkie dźwięki z przeglądarki, bez plików. */
(function (G) {
'use strict';
const C = G.CSW; let ctx = null, on = true, lastAt = 0;
function tone(f, t, len, type, vol, to) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02); }
const PLAY = { home: t => { const n = [523, 587, 659, 784, 880][Math.floor(Math.random() * 5)]; tone(n, t, .16, 'triangle', .05); }, start: t => [392, 523, 659].forEach((f, i) => tone(f, t + i * .11, .25, 'triangle', .1)), end: t => [659, 523, 392].forEach((f, i) => tone(f, t + i * .13, .3, 'triangle', .1)), paw: t => { tone(110, t, .35, 'sine', .35, 38); }, kapi: t => { tone(330, t, .1, 'sine', .07); tone(415, t + .1, .16, 'sine', .07); } };
function play(k) { if (!on) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); const t = ctx.currentTime; if (k === 'home') { if (t - lastAt < .12) return; lastAt = t; } PLAY[k](t); } catch (e) { /* brak dźwięku nie przeszkadza */ } }
C.sound = { play, set: v => { on = v; } };
})(window);
