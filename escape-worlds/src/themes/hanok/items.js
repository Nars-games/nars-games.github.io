// 사라진 한옥에서 가방에 들어가는 물건들
import { N, A, candle } from './parts.js';
import { THREE } from '../../stage/stage.js';
import { TAU } from '../../core/util.js';
const gold = { m: 'metal', c: N.gold }, wood = { m: 'wood', c: N.woodL };
export function flintModel(P) { P.box(.05, .012, .03, { m: 'iron', c: N.iron, p: [-.018, .012, 0], r: [0, .3, 0], b: .004 }); P.torus(.018, .004, { m: 'iron', c: N.iron, p: [-.05, .012, .009], r: [A, 0, 0], seg: 14, rs: 6 }); P.add(new THREE.SphereGeometry(.019, 6, 4), { m: 'satin', c: 0x9fb0c2, p: [.03, .014, .004], s: [1.1, .7, 1] }); }
export function horongModel(P) { P.lathe([[0, 0], [.036, 0], [.04, .008], [.05, .03], [.046, .05], [.022, .062], [.014, .066], [.014, .078], [0, .078]], { m: 'satin', c: N.white, seg: 24 }); P.torus(.048, .002, { m: 'satin', c: N.blue, r: [A, 0, 0], p: [0, .034, 0], seg: 24, rs: 4 }); P.cyl(.004, .004, .02, { m: 'iron', c: N.iron, p: [0, .086, 0], seg: 8, b: 0 }); P.torus(.014, .003, { m: 'satin', c: N.white, p: [.052, .034, 0], seg: 12, rs: 6 }); }
// 문살 조각: ㄴ 모양의 굵은 살이 든 틀
export const stroke = { m: 'wood', c: N.red };
export function jamo(P, k) { // 글자 「연」을 셋으로 나눈 살
  if (k === 0) P.torus(.082, .0165, { ...stroke, p: [-.095, .09, 0], seg: 28, rs: 6 }); if (k === 1) { P.box(.033, .29, .02, { ...stroke, p: [.115, .075, 0], b: .003 }); for (const y of [.13, .055]) P.box(.07, .03, .02, { ...stroke, p: [.068, y, 0], b: .003 }); } if (k === 2) { P.box(.033, .13, .02, { ...stroke, p: [-.105, -.115, 0], b: .003 }); P.box(.25, .033, .02, { ...stroke, p: [.003, -.17, 0], b: .003 }); }
}
export function emberModel(P) { P.lathe([[0, 0], [.04, 0], [.062, .02], [.066, .05], [.056, .062], [.05, .06], [.05, .045], [0, .04]], { m: 'satin', c: N.onggi, seg: 22 }); for (let i = 0; i < 6; i++) P.box(.026, .018, .02, { m: 'glow', c: i % 2 ? 0xff7a35 : 0xffb050, p: [Math.cos(i * 1.05) * .026, .05, Math.sin(i * 1.05) * .026], r: [i, i * .7, 0], b: .003 }); }
export function dollModel(P, k = 'yeon', c = N.red) { P.box(.05, .012, .034, { ...wood, p: [0, .006, 0], b: .003 }); P.ext(dollShape(k), .006, { m: 'wood', c, p: [0, .012, 0], b: 0 }); }
// 식구 모양을 판자로 오린 것(키 .13)
export function dollShape(k) { const s = new THREE.Shape(), Q = { gf: [[-15, 0], [-10, 45], [-20, 38], [-10, 70], [-5, 73], [-6, 82], [-18, 84], [-18, 87], [-7, 87], [-6, 100], [6, 100], [7, 87], [18, 87], [18, 84], [6, 82], [5, 73], [10, 70], [21, 40], [11, 45], [15, 0]], gm: [[-23, 0], [-16, 45], [-10, 76], [-10, 92], [-3, 98], [5, 92], [14, 88], [12, 80], [5, 78], [13, 62], [23, 0]], fa: [[-16, 0], [-12, 40], [-20, 38], [-10, 76], [-5, 79], [-7, 90], [-3, 95], [-2, 100], [2, 100], [3, 95], [7, 90], [5, 79], [10, 76], [20, 38], [12, 40], [16, 0]], mo: [[-25, 0], [-15, 48], [-17, 60], [-8, 76], [-12, 82], [-9, 90], [0, 99], [8, 92], [6, 79], [8, 76], [17, 60], [15, 48], [25, 0]], yeon: [[-26, 0], [-17, 42], [-26, 46], [-12, 66], [-14, 82], [-8, 97], [0, 100], [8, 97], [14, 82], [12, 68], [20, 60], [26, 46], [17, 42], [26, 0]] }[k]; Q.forEach(([a, b], i) => i ? s.lineTo(a * .0013, b * .0013) : s.moveTo(a * .0013, b * .0013)); s.closePath(); return s; }
export function wickModel(P) { P.lathe([[0, 0], [.045, 0], [.055, .014], [.05, .018], [.018, .01], [0, .01]], { ...gold, seg: 24 }); P.pose([0, .01, 0], null, P => candle(P, .05)); }
export function lensModelH(P) { P.cyl(.045, .045, .03, { ...gold, r: [A, 0, 0], seg: 30 }); P.cyl(.052, .052, .008, { ...gold, r: [A, 0, 0], p: [0, 0, .012], seg: 30 }); P.disc(.037, { m: 'satin', c: 0x2a3f66, p: [0, 0, .0156] }); P.torus(.038, .003, { ...gold, p: [0, 0, .0165], seg: 28, rs: 6 }); P.disc(.01, { m: 'glow', c: 0xbcd4f4, p: [-.012, .013, .0162] }); for (let i = 0; i < 16; i++) P.box(.004, .003, .012, { ...gold, p: [Math.cos(i * TAU / 16) * .0525, Math.sin(i * TAU / 16) * .0525, .012], r: [0, 0, i * TAU / 16], b: 0 }); }
export const items = {
  candleH: { size: .17, rot: [.2, .3, -.5], make: P => P.pose([0, -.06, 0], null, P => candle(P, .12)) },
  flint: { size: .13, rot: [.8, .4, 0], make: flintModel },
  horong: { size: .15, rot: [.35, .5, 0], make: P => P.pose([0, -.045, 0], null, horongModel) },
  pane: { size: .32, rot: [-.1, .35, 0], make: P => { P.pose([0, .14, 0], null, P => jamo(P, 2)); for (const y of [-.075, .075]) P.box(.3, .012, .012, { m: 'wood', c: N.wood, p: [0, y, -.004], b: 0 }); for (const x of [-.14, .14]) P.box(.012, .15, .012, { m: 'wood', c: N.wood, p: [x, 0, -.004], b: 0 }); } },
  ember: { size: .16, rot: [.6, .4, 0], make: P => P.pose([0, -.03, 0], null, emberModel) },
  doll: { size: .18, rot: [0, .35, 0], make: P => P.pose([0, -.07, 0], null, P => dollModel(P)) },
  wick: { size: .14, rot: [.35, .4, 0], make: P => P.pose([0, -.035, 0], null, wickModel) },
  lensH: { size: .13, rot: [-.1, .45, 0], make: lensModelH }
};
