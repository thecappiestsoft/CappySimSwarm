/* CappySimSwarm – rysunki SVG: Kapi w stylu serii Echo. Wszystko własne. */
(function (G) {
'use strict';
const C = G.CSW = G.CSW || {};
/* Kapi: ta sama kapibara co w serii Echo. Rysunek w jej układzie (środek głowy w 0,0), potem zmniejszony do pola 100 × 100. */
const INK = '#1b1230', FUR = '#c98a52', DARK = '#956648', LIGHT = '#e8c49c';
const pair = f => f + `<g transform="scale(-1 1)">${f}</g>`;
const EAR = `<path d="M46-46C42-66 54-80 68-79S86-62 76-42z" fill="${DARK}"/><path d="M56-52C53-64 60-71 67-70S74-60 69-49z" fill="${LIGHT}" stroke="none"/>`;
const HATS = {
  leaf: '<path d="M-4-61C-46-69-52-107-22-125C-6-115 2-107 6-93C14-109 30-117 48-113C54-85 32-61-4-61zM-4-63L-18-103M0-65L34-97" fill="#58b84f"/>',
  ant: '<g transform="translate(0 -84)" fill="#a8513a"><path d="M-30 14l-10 10M-6 14v13M16 14l10 10" fill="none" stroke-width="5"/><ellipse cx="-26" rx="21" ry="15"/><circle cx="3" cy="2" r="11"/><circle cx="25" cy="-4" r="13"/><path d="M29-15q4-13 13-12M22-16q-2-13 6-17" fill="none" stroke-width="4"/><circle cx="30" cy="-6" r="3" fill="#fff" stroke="none"/></g>'
};
const EYES = {
  calm: '<ellipse cx="47" cy="-15" rx="11" ry="13.5" fill="' + INK + '" stroke="none"/>',
  happy: '<path d="M36-8C38-24 56-24 58-8" fill="none" stroke-width="7"/>',
  wow: '<ellipse cx="47" cy="-15" rx="13" ry="15.5" fill="' + INK + '" stroke="none"/>'
};
EYES.sad = EYES.calm;
EYES.sulky = '<path d="M35-17H59" fill="none" stroke-width="7"/>';
const TEETH = y => `<path d="M-10 ${y}h20v10q0 3-3 3h-14q-3 0-3-3z" fill="#fff" stroke-width="3.5"/><path d="M0 ${y}v12" stroke-width="3"/>`;
const OPEN = '<path d="M-29 26C-14 31 14 31 29 26C28 50 13 58 0 58S-28 50-29 26z" fill="#7c2740"/><path d="M-17 48C-8 41 8 41 17 48C10 56-10 56-17 48z" fill="#ff8b96" stroke="none"/>' + TEETH(29);
const MOUTH = { calm: TEETH(32) + '<path d="M-30 25C-18 38-4 36 0 27C4 36 18 38 30 25" fill="none"/>', happy: OPEN, wow: OPEN, sulky: '<path d="M-18 42Q0 34 18 42" fill="none"/>', sad: '<path d="M-22 44C-12 32 12 32 22 44" fill="none"/>' };
const box = s => `<g transform="translate(50 50) scale(.52)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
/** Głowa Kapiego, pole 100 × 100 (kapelusz może wystawać w górę). mood: calm | happy | sad | wow | sulky */
function head(o = {}) {
  const m = o.mood || 'calm', glint = m === 'happy' || m === 'sulky' ? '' : '<g fill="#fff" stroke="none"><circle cx="-43" cy="-20" r="4.5"/><circle cx="51" cy="-20" r="4.5"/></g>';
  return `<g class="kh">${box(pair(EAR)
    + `<path d="M-86 6C-90-38-66-66-34-69C-12-71 12-71 34-69C66-66 90-38 86 6C86 44 66 66 38 69C14 72-14 72-38 69C-66 66-86 44-86 6z" fill="${FUR}"/><path d="M-56 22C-56 0-34-8 0-8S56 0 56 22L58 40C58 58 40 66 0 66S-58 58-58 40z" fill="${LIGHT}" stroke="none"/>`
    + pair(`<ellipse cx="72" cy="22" rx="10" ry="8" fill="#e07a6c" stroke="none"/><path d="M7 2C15-2 24 2 23 8C19 13 10 12 7 2z" fill="${INK}" stroke="none"/>` + (m === 'sad' ? '<path d="M35-42L57-35" fill="none"/>' : m === 'sulky' ? '<path d="M33-34L59-44" fill="none"/>' : ''))
    + MOUTH[m] + `<g class="eyes">${pair(EYES[m])}${glint}</g>` + (o.hat ? HATS[o.hat] : ''))}</g>`;
}
/** Cały Kapi od pasa w górę, pole 100 × 130; scarf = kolor chustki. Chustka leży pod głową i pod łapkami. */
const bust = (o = {}) => box(`<path d="M-80 154C-84 110-74 58-44 48C-20 40 20 40 44 48C74 58 84 110 80 154z" fill="${FUR}"/><path d="M-53 154C-53 118-30 98 0 98S53 118 53 154z" fill="${LIGHT}" stroke="none"/><path d="M8 84L30 122L6 118z" fill="${o.scarf || '#2b8a3e'}"/><path d="M-62 60C-34 74 34 74 62 60L66 78C36 98-36 98-66 78z" fill="${o.scarf || '#2b8a3e'}"/>`
  + pair(`<path d="M60 88Q80 108 66 126" fill="none" stroke-width="40"/><path d="M60 88Q80 108 66 126" fill="none" stroke="${FUR}" stroke-width="30"/><ellipse cx="65" cy="127" rx="22" ry="20" fill="${DARK}"/><path d="M55 131v8M64 133v8M73 131v8" stroke-width="4"/>`)) + head(o);

const bustSvg = (o = {}) => `<svg viewBox="0 -18 100 148" aria-hidden="true">${bust(Object.assign({ scarf: '#e8590c' }, o))}</svg>`;
C.art = { head, bust, bustSvg };
})(typeof window !== 'undefined' ? window : globalThis);
