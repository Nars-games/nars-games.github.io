// 세 번째 테마: 사라진 한옥. 보름밤에만 돌아오는 집, 사진에 없는 다섯 번째 식구
import r1 from './r1.js';
import r2 from './r2.js';
import r3 from './r3.js';
import r4 from './r4.js';
import r5 from './r5.js';
import { items } from './items.js';
import { emblem, pics } from './parts.js';
export default { id: 'hanok', stages: [r1, r2, r3, r4, r5], items, emblem, pics, art: 'h', cover: 'hcover', pet: 'toad', ach: { one: 'toad1', all: 'toad5', end: 'endH', master: 'masterH' } };
