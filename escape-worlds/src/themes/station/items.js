// 무중력 우주정거장에서 가방에 들어가는 물건들
import { P, A, CREW, TAU, FONT, text } from './parts.js';
export function wrenchModel(Q) { Q.box(.022, .15, .012, { m: 'metal', c: P.steel, p: [0, -.01, 0], b: .004 }); Q.torus(.026, .009, { m: 'metal', c: P.steel, p: [0, .088, 0], arc: TAU * .74, r: [0, 0, A + TAU * .13], seg: 18, rs: 8 }); Q.torus(.02, .009, { m: 'metal', c: P.steel, p: [0, -.1, 0], seg: 18, rs: 8 }); Q.box(.028, .08, .018, { m: 'satin', c: P.orange, p: [0, -.025, 0], b: .006 }); }
export function marbleModel(Q) { Q.ball(.03, { m: 'metal', c: 0xdfe7f0, seg: 24, seg2: 16 }); }
export function cardModel(Q) { Q.box(.12, .078, .005, { m: 'satin', c: P.navy, b: .002 }); Q.paint(.112, .07, (x, w, h) => { x.fillStyle = '#eef3f9'; x.fillRect(0, 0, w, h); CREW.forEach((c, i) => { x.fillStyle = '#' + c[2].toString(16).padStart(6, '0'); x.fillRect(w * (.08 + i * .22), h * .14, w * .18, h * .38); }); text(x, '승무원', w * .5, h * .76, h * .3, { font: FONT.sans, color: '#233452', weight: 700 }); }, { p: [0, 0, .003], px: 1100 }); }
export function beanModel(Q) { Q.ball(.03, { m: 'satin', c: 0x7bc26a, s: [1, 1.35, .8], seg: 20, seg2: 14 }); Q.ball(.012, { m: 'satin', c: 0xe9f3d2, s: [.5, 1.4, .5], p: [.026, 0, 0], seg: 10, seg2: 8 }); }
export function battModel(Q) { Q.cyl(.03, .03, .1, { m: 'satin', c: P.navy, seg: 22 }); Q.cyl(.0305, .0305, .03, { m: 'satin', c: P.yellow, p: [0, .02, 0], seg: 22 }); Q.cyl(.012, .012, .014, { m: 'metal', c: P.steel, p: [0, .056, 0], seg: 14 }); }
export function coreModel(Q) { Q.box(.075, .075, .075, { m: 'satin', c: P.teal, b: .008 }); for (const [r, p] of [[[0, 0, 0], [0, 0, .038]], [[0, A, 0], [.038, 0, 0]], [[-A, 0, 0], [0, .038, 0]]]) Q.pose(p, r, Q => { Q.box(.05, .008, .003, { m: 'glow', c: 0x9ff5df, b: 0 }); Q.box(.008, .05, .003, { m: 'glow', c: 0x9ff5df, b: 0 }); }); }
export function jarModel(Q, s = 1) { Q.pose(null, null, Q => { Q.cyl(.05, .046, .03, { m: 'satin', c: P.orange, p: [0, -.075, 0], seg: 24 }); Q.cyl(.043, .043, .02, { m: 'matte', c: P.soil, p: [0, -.055, 0], seg: 20 }); Q.tube([[0, -.05, 0], [.008, -.01, 0], [0, .03, 0]], .004, { m: 'satin', c: P.green, seg: 10, rs: 6 }); for (const [a, y, k] of [[.4, -.02, 1], [3.3, -.004, 1], [1.8, -.03, .8]]) Q.ball(.018, { m: 'satin', c: P.green, p: [Math.cos(a) * .017, y, Math.sin(a) * .017], s: [1.2 * k, .3, .7 * k], r: [0, -a, .5], seg: 10, seg2: 6 }); for (let i = 0; i < 5; i++) Q.ball(.012, { m: 'satin', c: 0x6fa8ff, p: [Math.cos(i * TAU / 5) * .014, .034, Math.sin(i * TAU / 5) * .014], s: [1.1, .45, 1.1], seg: 10, seg2: 6 }); Q.ball(.007, { m: 'satin', c: P.yellow, p: [0, .039, 0], seg: 10, seg2: 6 }); Q.lathe([[.046, -.06], [.048, .03], [.036, .062], [0, .074]], { m: 'glass', c: 0xcfe9ff, seg: 26 }); }, null, s); }
export const items = {
  wrench: { size: .24, rot: [.1, .4, -.6], make: wrenchModel },
  marble: { size: .09, rot: [0, 0, 0], make: marbleModel },
  keycard: { size: .15, rot: [-.2, .4, .1], make: cardModel },
  bean: { size: .11, rot: [0, .4, .5], make: beanModel },
  battS: { size: .15, rot: [.2, .3, -.4], make: battModel },
  coreS: { size: .14, rot: [.45, .7, 0], make: coreModel },
  jar: { size: .19, rot: [.15, .3, 0], make: jarModel }
};
