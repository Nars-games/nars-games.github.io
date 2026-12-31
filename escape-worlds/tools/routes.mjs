// 테마마다 다른 점검 자료: 풀이 순서, 사진 이름 앞 글자, 힌트로 풀어 볼 단계, 메뉴 사진에 쓸 쪽지와 물건
import { rooms as rb } from './walk-b.mjs'; import { rooms as rh } from './walk-h.mjs'; import { rooms as ro } from './walk-o.mjs'; import { rooms as rm } from './walk-m.mjs';
export const TH = process.env.TH || 'clockmaker', LIST = ['clockmaker', 'bookstore', 'hanok', 'station', 'gallery'];
export const R = {
  clockmaker: { a: '', notes: ['memo1', 'frag1', 'moon'], items: ['box', 'crank', 'key1'] },
  bookstore: { a: 'b', rooms: rb, fix: [[3, 'over'], [2, 'sew']], notes: ['card', 'dr2', 'fogN'], items: ['knob', 'lensB', 'cyl', 'pLadder', 'lost'] },
  hanok: { a: 'h', rooms: rh, fix: [[2, 'logs'], [3, 'tan']], notes: ['letterN', 'photoN', 'shoeN'], items: ['candleH', 'flint', 'horong', 'doll', 'lensH'] },
  station: { a: 'o', rooms: ro, fix: [[0, 'turn'], [2, 'drop'], [3, 'circuit']], notes: ['sosN', 'boltN', 'shiftN'], items: ['wrench', 'marble', 'keycard', 'coreS', 'jar'] },
  gallery: { a: 'm', rooms: rm, fix: [[2, 'mobile'], [4, 'gem']], notes: ['inviteN', 'gateN', 'scr1'], items: ['gTicket', 'gFace', 'gHand', 'gBrush', 'gPaint', 'gKnob'] }
};
export const me = R[TH];
