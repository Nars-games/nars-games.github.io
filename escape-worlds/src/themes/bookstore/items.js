// 고서점에서 가방에 들어가는 물건들
import { pick } from '../../text/index.js';
import { B, ladderModel, memo, emblem } from './parts.js';
import { G, canvas, text, FONT } from '../../core/kit.js';
import { TAU } from '../../core/util.js';
import { THREE } from '../../stage/stage.js';
const A = Math.PI / 2, brass = { m: 'metal', c: B.brass };
export function knobModel(P) { P.cyl(.034, .03, .024, { ...brass, r: [A, 0, 0], p: [0, 0, .012], seg: 28 }); for (let i = 0; i < 8; i++) P.cyl(.007, .007, .024, { ...brass, r: [A, 0, 0], p: [Math.cos(i * TAU / 8) * .033, Math.sin(i * TAU / 8) * .033, .012], seg: 10 }); P.cyl(.012, .012, .03, { m: 'satin', c: B.coral, r: [A, 0, 0], p: [0, 0, .02], seg: 16 }); P.box(.006, .022, .004, { m: 'satin', c: 0xf2f4f8, p: [0, .02, .0255], b: .001 }); P.box(.012, .012, .03, { m: 'metal', c: B.steel, p: [0, 0, -.012], b: .001 }); }
export function lensModel(P, c, tint) { P.torus(.07, .009, { ...brass, seg: 40 }); P.disc(.069, { m: 'liquid', c: tint }); P.disc(.069, { m: 'glass', c: 0xffffff, p: [0, 0, .004] }); P.cyl(.012, .016, .13, { m: 'satin', c, p: [0, -.145, 0], b: .004, seg: 18 }); P.cyl(.014, .014, .012, { ...brass, p: [0, -.083, 0], seg: 18 }); P.ball(.013, { ...brass, p: [0, -.212, 0] }); }
export function pencilModel(P) { P.cyl(.0065, .0065, .15, { m: 'satin', c: 0x2f6f8c, p: [0, .01, 0], seg: 6, b: 0 }); P.cyl(.0065, .0012, .024, { m: 'matte', c: 0xd9b08c, p: [0, -.077, 0], seg: 12, b: 0 }); P.cyl(.0024, .0004, .009, { m: 'satin', c: 0x23242c, p: [0, -.087, 0], seg: 8, b: 0 }); P.cyl(.0068, .0068, .012, { ...brass, p: [0, .09, 0], seg: 12, b: .001 }); P.cyl(.0062, .0062, .012, { m: 'matte', c: 0xe58a8a, p: [0, .101, 0], seg: 12 }); }
export function coverArt(x, w, h, title = true) { x.fillStyle = '#27466f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#cfdcec'; x.lineWidth = w * .012; x.strokeRect(w * .06, h * .045, w * .88, h * .91); x.strokeStyle = 'rgba(190,212,238,.55)'; x.lineWidth = w * .009; for (let i = 0; i < 26; i++) { const a = (i * 73 % 100) / 100, b = (i * 41 % 100) / 100; x.beginPath(); x.moveTo(w * (.1 + a * .8), h * (.08 + b * .46)); x.lineTo(w * (.09 + a * .8), h * (.12 + b * .46)); x.stroke(); } x.save(); x.translate(w / 2, h * .4); emblem(x, 'umbrella', w * .5, '#e8674f'); x.restore(); if (title) { text(x, '비가', w / 2, h * .7, w * .19, { fit: w * .74, font: FONT.title, color: '#f0f4fa' }); text(x, '그치면', w / 2, h * .83, w * .19, { fit: w * .74, font: FONT.title, color: '#f0f4fa' }); } }
export function coverModel(P, w = .15, h = .205) { P.paint(w, h, (x, W, H) => coverArt(x, W, H), { p: [0, 0, .0025], px: 1000 }); P.box(w, h, .004, { m: 'matte', c: 0xe6ebf2, b: 0 }); }
export function blockModel(P, w = .145, h = .2, t = .024) { P.box(w, h, t, { m: 'matte', c: 0xe9edf3, b: .001 }); for (let i = 0; i < 4; i++) P.box(w + .0006, h + .0006, .0008, { m: 'matte', c: 0xb9c2ce, p: [0, 0, -t / 2 + (i + 1) * t / 5], b: 0, ao: false }); P.box(.008, h + .001, t + .001, { m: 'matte', c: B.coral, p: [-w / 2 + .003, 0, 0], b: 0 }); for (let i = 0; i < 5; i++) P.box(.03, .0022, .0022, { m: 'satin', c: 0xc23a34, p: [-w / 2 + .014, -h * .4 + i * h * .2, t / 2 + .001], b: 0 }); }
export function bookModel(P, w = .15, h = .205, t = .034) { P.box(w - .006, h - .01, t - .008, { m: 'matte', c: 0xe9edf3, p: [.003, 0, 0], b: .001 }); for (const k of [-1, 1]) P.box(w, h, .004, { m: 'satin', c: 0x27466f, p: [0, 0, k * (t / 2 - .002)], b: .001 }); P.box(.005, h, t, { m: 'satin', c: 0x1d3558, p: [-w / 2, 0, 0], b: .002 }); P.paint(w * .985, h * .985, (x, W, H) => coverArt(x, W, H), { p: [0, 0, t / 2 + .0006], px: 1000 }); P.paint(t * .8, h * .9, (x, W, H) => { x.fillStyle = '#1d3558'; x.fillRect(0, 0, W, H);pick([...'비가그치면'], ['Once', 'the', 'Rain', 'Lets', 'Up']).forEach((c, i) => text(x, c, W / 2, H * (.2 + i * .15), W * .62, { fit: W * .84, font: FONT.title, color: '#f0f4fa' })); }, { p: [-w / 2 - .0032, 0, 0], r: [0, -A, 0], px: 1200 }); }
export function cylModel(P) { P.cyl(.118, .124, .03, { ...brass, p: [0, .015, 0], seg: 40 }); P.cyl(.1, .1, .26, { m: 'metal', c: 0xdfe8f2, p: [0, .16, 0], seg: 44, b: .002 }); P.cyl(.107, .107, .016, { ...brass, p: [0, .296, 0], seg: 40 }); P.ball(.018, { ...brass, p: [0, .318, 0] }); }
/* 종이 조각 넷: 지나온 방에 있던 물건 */
const PAP = 0xf0f3f8, sh = f => { const s = new THREE.Shape(); f(s); return s; };
export const paper = {
  pKettle(P, k = 1) { P.ext(sh(s => { s.moveTo(-.034, -.03); s.lineTo(.034, -.03); s.quadraticCurveTo(.046, .012, .018, .028); s.lineTo(-.018, .028); s.quadraticCurveTo(-.046, .012, -.034, -.03); }), .004, { c: 0xd9604a, b: 0 }); P.ext(sh(s => { s.moveTo(.034, -.006); s.lineTo(.062, .026); s.lineTo(.054, .03); s.lineTo(.03, .012); }), .004, { c: 0xd9604a, b: 0 }); P.torus(.026, .0036, { c: PAP, p: [0, .028, 0], arc: Math.PI, seg: 14, rs: 5 }); P.ball(.006, { c: PAP, p: [0, .033, .001] }); },
  pLadder(P) { for (const x of [-.018, .018]) P.box(.006, .12, .004, { c: 0xb98257, p: [x, 0, 0], b: 0 }); for (let i = 0; i < 6; i++) P.box(.034, .005, .004, { c: 0xb98257, p: [0, -.047 + i * .019, .001], b: 0 }); },
  pPress(P) { P.box(.076, .012, .004, { c: 0x3f9c97, p: [0, -.034, 0], b: 0 }); for (const x of [-.03, .03]) P.box(.01, .07, .004, { c: 0x3f9c97, p: [x, 0, 0], b: 0 }); P.box(.078, .014, .004, { c: 0x3f9c97, p: [0, .036, 0], b: 0 }); P.box(.012, .036, .004, { c: PAP, p: [0, .014, .001], b: 0 }); P.box(.05, .01, .004, { c: PAP, p: [0, -.006, .001], b: 0 }); P.box(.05, .005, .004, { c: 0xd9604a, p: [.04, .018, .003], r: [0, 0, .3], b: 0 }); },
  pGlobe(P) { P.cyl(.031, .031, .004, { c: 0x4f8fc4, r: [A, 0, 0], p: [0, .012, 0], b: 0 }); P.ext(sh(s => { s.moveTo(-.016, .006); s.quadraticCurveTo(-.004, .028, .014, .02); s.quadraticCurveTo(.02, .004, .004, -.002); s.closePath(); }), .002, { c: 0x6fb58a, p: [0, .006, .003], b: 0 }); P.torus(.037, .0028, { c: PAP, p: [0, .012, 0], arc: Math.PI * 1.2, r: [0, 0, -2.2], seg: 18, rs: 5 }); P.box(.006, .02, .004, { c: PAP, p: [0, -.032, 0], b: 0 }); P.box(.04, .006, .004, { c: PAP, p: [0, -.044, 0], b: 0 }); }
};
const flat = (f, k = 1) => P => P.pose(null, null, f, k);
export const items = {
  knob: { size: .11, rot: [-.25, .55, 0], make: knobModel },
  lensB: { size: .34, rot: [.1, .35, -.5], view: 'blue', make: P => P.pose([0, .06, 0], null, P => lensModel(P, B.ink, 0x5f92f0)) },
  lensR: { size: .34, rot: [.1, .35, -.5], view: 'red', make: P => P.pose([0, .06, 0], null, P => lensModel(P, B.wine, 0xf0625a)) },
  pencil: { size: .22, rot: [.2, .3, -.7], make: pencilModel },
  cover: { size: .26, rot: [-.15, .35, .06], make: P => coverModel(P) },
  block: { size: .26, rot: [-.15, .5, .06], make: P => blockModel(P) },
  book: { size: .27, rot: [-.1, .5, .05], make: P => bookModel(P) },
  cyl: { size: .4, rot: [.25, .4, 0], make: P => P.pose([0, -.16, 0], null, cylModel) },
  pKettle: { size: .14, rot: [0, -.3, 0], make: flat(paper.pKettle) }, pLadder: { size: .15, rot: [0, -.3, .2], make: flat(paper.pLadder) }, pPress: { size: .13, rot: [0, -.3, 0], make: flat(paper.pPress) }, pGlobe: { size: .13, rot: [0, -.3, 0], make: flat(paper.pGlobe) },
  lost: { size: .27, rot: [-.1, .5, .05], make: P => bookModel(P) }
};
