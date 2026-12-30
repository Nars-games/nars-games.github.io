// 두 번째 테마: 잠겨버린 고서점. 비 오는 오후, 사라진 책 한 권
import r1 from './r1.js';
import r2 from './r2.js';
import r3 from './r3.js';
import r4 from './r4.js';
import r5 from './r5.js';
import { items } from './items.js';
import { emblem, pics } from './parts.js';
export default { id: 'bookstore', stages: [r1, r2, r3, r4, r5], items, emblem, pics, art: 'b', cover: 'bcover', pet: 'paw', ach: { one: 'cat1', all: 'cat5', end: 'endB', master: 'masterB' } };
