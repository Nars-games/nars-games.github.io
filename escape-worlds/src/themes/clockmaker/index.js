// 테마 하나 = 방 목록과 그 테마만의 그림. 새 테마는 이 폴더와 같은 모양으로 더하면 된다
import r1 from './r1.js';
import r2 from './r2.js';
import r3 from './r3.js';
import r4 from './r4.js';
import r5 from './r5.js';
import { items } from './items.js';
import { emblem } from './parts.js';
export default { id: 'clockmaker', stages: [r1, r2, r3, r4, r5], items, emblem, art: 's', cover: 'home', pet: 'bird', ach: { one: 'sparrow1', all: 'sparrow5', end: 'end', master: 'master' } };
