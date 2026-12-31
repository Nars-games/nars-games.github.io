// 수상한 미술관에서 가방에 들어가는 물건들
import { M, A, FONT, text } from './parts.js';
export function ticketModel(Q) { Q.box(.13, .066, .004, { m: 'satin', c: 0xffe9b8, b: .001 }); Q.paint(.13, .066, (x, w, h) => { x.fillStyle = '#ffe9b8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b23a5a'; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12); text(x, '입장권', w * .42, h * .52, h * .42, { fit: w * .62, font: FONT.title, color: '#8c2a48' }); x.setLineDash([5, 5]); x.beginPath(); x.moveTo(w * .78, 6); x.lineTo(w * .78, h - 6); x.stroke(); }, { p: [0, 0, .0026], px: 1000 }); }
export function eyesModel(Q) { Q.box(.13, .06, .13, { m: 'satin', c: 0xf2c4a0, b: .004 }); Q.paint(.126, .056, (x, w, h) => EYES[0](x, w, h), { p: [0, 0, .0655], px: 900 }); Q.paint(.126, .056, (x, w, h) => EYES[1](x, w, h), { p: [.0655, 0, 0], r: [0, A, 0], px: 900 }); }
export function handModel(Q) { const p = { m: 'satin', c: 0xf4f1ec }; Q.cyl(.022, .026, .07, { ...p, p: [0, -.05, 0], seg: 16 }); Q.ball(.034, { ...p, s: [1, 1.05, .55], seg: 18, seg2: 12 }); [[-.024, .05, .2], [-.008, .062, .06], [.009, .06, -.06], [.024, .048, -.2]].forEach(([x, y, r]) => { Q.cyl(.0075, .009, .05, { ...p, p: [x, y - .008, 0], r: [0, 0, r], seg: 10 }); Q.ball(.0078, { ...p, p: [x - Math.sin(r) * .026, y + .017, 0], seg: 10, seg2: 8 }); }); Q.cyl(.0085, .01, .045, { ...p, p: [.042, .002, .006], r: [0, 0, -.9], seg: 10 }); }
export function brassKey(Q) { Q.torus(.024, .007, { m: 'metal', c: M.gold, p: [0, .052, 0], seg: 22, rs: 8 }); Q.cyl(.006, .006, .09, { m: 'metal', c: M.gold, p: [0, -.012, 0], seg: 12 }); Q.box(.024, .009, .006, { m: 'metal', c: M.gold, p: [.012, -.045, 0], b: .001 }); Q.box(.018, .009, .006, { m: 'metal', c: M.gold, p: [.01, -.03, 0], b: .001 }); Q.ball(.01, { m: 'satin', c: M.violet, p: [0, .052, 0], seg: 12, seg2: 8 }); }
export function brushModel(Q) { Q.cyl(.0055, .008, .13, { m: 'satin', c: M.coral, p: [0, -.04, 0], seg: 12 }); Q.cyl(.0095, .0075, .03, { m: 'metal', c: M.gold, p: [0, .038, 0], seg: 14 }); Q.lathe([[0, 0], [.0095, 0], [.0125, .018], [.008, .038], [0, .054]], { m: 'satin', c: 0x4a2c2c, p: [0, .052, 0], seg: 14 }); }
export function paintModel(Q) { Q.cyl(.034, .034, .06, { m: 'liquid', c: M.gold, seg: 24 }); Q.cyl(.037, .037, .072, { m: 'glass', c: 0xffffff, seg: 24 }); Q.cyl(.03, .03, .024, { m: 'satin', c: M.woodD, p: [0, .046, 0], seg: 20 }); Q.ball(.012, { m: 'glow', c: 0xfff0b0, seg: 10, seg2: 8 }); }
export function knobModelG(Q) { Q.cyl(.036, .036, .01, { m: 'metal', c: M.goldD, r: [A, 0, 0], seg: 26 }); Q.cyl(.01, .012, .035, { m: 'metal', c: M.gold, r: [A, 0, 0], p: [0, 0, .02], seg: 14 }); Q.ball(.028, { m: 'metal', c: M.gold, p: [0, 0, .05], s: [1, 1, .75], seg: 22, seg2: 14 }); }
const eye = (x, X, Y, r, dx = 0) => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(X, Y, r * 1.25, r, 0, 0, 7); x.fill(); x.fillStyle = '#2a1d2c'; x.beginPath(); x.arc(X + dx, Y, r * .58, 0, 7); x.fill(); }, skin = (x, w, h) => { x.fillStyle = '#f2c4a0'; x.fillRect(0, 0, w, h); }, brow = (x, w, h, a) => { x.strokeStyle = '#8f8a9c'; x.lineWidth = h * .07; x.lineCap = 'round'; for (const k of [-1, 1]) { x.beginPath(); x.moveTo(w * (.5 + k * .1), h * (.16 + a)); x.quadraticCurveTo(w * (.5 + k * .2), h * .06, w * (.5 + k * .32), h * (.18 - a)); x.stroke(); } };
// 눈: 둥근 안경, 외알 안경, 윙크, 졸린 눈
export const EYES = [
  (x, w, h) => { skin(x, w, h); brow(x, w, h, 0); for (const k of [-1, 1]) { eye(x, w * (.5 + k * .2), h * .52, h * .15); x.strokeStyle = '#2a2036'; x.lineWidth = h * .055; x.beginPath(); x.arc(w * (.5 + k * .2), h * .52, h * .3, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(w * .5 - (w * .2 - h * .3), h * .5); x.lineTo(w * .5 + (w * .2 - h * .3), h * .5); x.stroke(); },
  (x, w, h) => { skin(x, w, h); brow(x, w, h, .05); for (const k of [-1, 1]) eye(x, w * (.5 + k * .2), h * .52, h * .16); x.strokeStyle = '#c98f2f'; x.lineWidth = h * .06; x.beginPath(); x.arc(w * .7, h * .52, h * .31, 0, 7); x.moveTo(w * .7 + h * .31, h * .55); x.lineTo(w * .92, h); x.stroke(); },
  (x, w, h) => { skin(x, w, h); brow(x, w, h, .03); eye(x, w * .3, h * .52, h * .17); x.strokeStyle = '#2a1d2c'; x.lineWidth = h * .07; x.lineCap = 'round'; x.beginPath(); x.moveTo(w * .6, h * .5); x.quadraticCurveTo(w * .7, h * .72, w * .8, h * .5); x.stroke(); },
  (x, w, h) => { skin(x, w, h); brow(x, w, h, -.04); for (const k of [-1, 1]) { eye(x, w * (.5 + k * .2), h * .56, h * .16); x.fillStyle = '#e0a884'; x.fillRect(w * (.5 + k * .2) - h * .24, h * .34, h * .48, h * .2); } }
];
export const HATS = [
  (x, w, h) => { skin(x, w, h); x.fillStyle = '#8f8a9c'; x.fillRect(w * .1, h * .62, w * .8, h * .2); x.fillStyle = '#f0705a'; x.beginPath(); x.ellipse(w * .53, h * .44, w * .46, h * .34, -.08, 0, 7); x.fill(); x.fillStyle = '#c94a3c'; x.fillRect(w * .1, h * .66, w * .8, h * .1); x.fillStyle = '#f0705a'; x.fillRect(w * .52, 0, w * .04, h * .16); },
  (x, w, h) => { skin(x, w, h); x.fillStyle = '#2a2036'; x.fillRect(w * .2, 0, w * .6, h * .74); x.fillRect(w * .02, h * .7, w * .96, h * .13); x.fillStyle = '#b23a5a'; x.fillRect(w * .2, h * .52, w * .6, h * .16); },
  (x, w, h) => { skin(x, w, h); x.fillStyle = '#5a3a2c'; x.fillRect(w * .08, 0, w * .84, h * .72); x.fillStyle = '#7cc0ea'; for (const k of [-1, 1]) { x.beginPath(); x.moveTo(w * .5, h * .4); x.lineTo(w * (.5 + k * .3), h * .14); x.lineTo(w * (.5 + k * .3), h * .66); x.fill(); } x.fillStyle = '#3b86b8'; x.beginPath(); x.arc(w * .5, h * .4, h * .1, 0, 7); x.fill(); },
  (x, w, h) => { skin(x, w, h); x.fillStyle = '#5aa84f'; x.beginPath(); x.moveTo(w * .1, h * .82); x.lineTo(w * .5, 0); x.lineTo(w * .9, h * .82); x.fill(); x.fillStyle = '#f2b632'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(w * (.3 + i * .1), h * (.7 - (i % 2) * .22), h * .05, 0, 7); x.fill(); } }
];
const nose = (x, w, h) => { x.fillStyle = '#e8a888'; x.beginPath(); x.ellipse(w * .5, h * .1, w * .06, h * .13, 0, 0, 7); x.fill(); };
export const MOUTHS = [
  (x, w, h) => { skin(x, w, h); nose(x, w, h); x.strokeStyle = '#a83a42'; x.lineWidth = h * .07; x.lineCap = 'round'; x.beginPath(); x.moveTo(w * .33, h * .46); x.quadraticCurveTo(w * .5, h * .74, w * .67, h * .46); x.stroke(); x.fillStyle = '#2a1d2c'; x.beginPath(); x.arc(w * .2, h * .52, h * .055, 0, 7); x.fill(); },
  (x, w, h) => { skin(x, w, h); nose(x, w, h); x.fillStyle = '#6a4632'; x.beginPath(); x.ellipse(w * .38, h * .36, w * .16, h * .11, -.25, 0, 7); x.ellipse(w * .62, h * .36, w * .16, h * .11, .25, 0, 7); x.fill(); x.strokeStyle = '#a83a42'; x.lineWidth = h * .06; x.beginPath(); x.moveTo(w * .42, h * .62); x.lineTo(w * .58, h * .62); x.stroke(); },
  (x, w, h) => { skin(x, w, h); x.fillStyle = '#d8d4de'; x.beginPath(); x.moveTo(w * .05, 0); x.lineTo(w * .95, 0); x.quadraticCurveTo(w * .95, h * .98, w * .5, h * .98); x.quadraticCurveTo(w * .05, h * .98, w * .05, 0); x.fill(); x.fillStyle = '#f2c4a0'; x.beginPath(); x.ellipse(w * .5, h * .08, w * .3, h * .24, 0, 0, 7); x.fill(); nose(x, w, h); x.fillStyle = '#a83a42'; x.beginPath(); x.ellipse(w * .5, h * .5, w * .1, h * .07, 0, 0, 7); x.fill(); },
  (x, w, h) => { skin(x, w, h); nose(x, w, h); x.fillStyle = '#a83a42'; x.beginPath(); x.arc(w * .5, h * .52, h * .13, 0, 7); x.fill(); x.fillStyle = '#5a1f2c'; x.beginPath(); x.arc(w * .5, h * .52, h * .06, 0, 7); x.fill(); x.fillStyle = '#2a1d2c'; x.beginPath(); x.arc(w * .8, h * .52, h * .055, 0, 7); x.fill(); }
];

export const items = {
  gTicket: { size: .16, rot: [-.2, .4, .15], make: ticketModel },
  gFace: { size: .19, rot: [.35, .5, 0], make: eyesModel },
  gHand: { size: .17, rot: [.1, .4, -.2], make: handModel },
  gKey: { size: .15, rot: [.1, .5, -.5], make: brassKey },
  gBrush: { size: .19, rot: [.2, .3, -.7], make: brushModel },
  gPaint: { size: .12, rot: [.3, .4, 0], make: paintModel },
  gKnob: { size: .11, rot: [-.2, .7, 0], make: knobModelG }
};
