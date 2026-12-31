// 다섯 번째 테마: 수상한 미술관. 그림 속으로 사라진 관장
import r1 from './r1.js';
import r2 from './r2.js';
import r3 from './r3.js';
import r4 from './r4.js';
import r5 from './r5.js';
import { items } from './items.js';
import { emblem, pics } from './parts.js';
export default { id: 'gallery', stages: [r1, r2, r3, r4, r5], items, emblem, pics, art: 'm', cover: 'mcover', pet: 'fox', ach: { one: 'fox1', all: 'fox5', end: 'endM', master: 'masterM' } };
