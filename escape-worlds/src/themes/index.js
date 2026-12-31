// 테마 목록. 새 테마는 여기에 한 줄 더한다
import clockmaker from './clockmaker/index.js';
import bookstore from './bookstore/index.js';
import hanok from './hanok/index.js';
import station from './station/index.js';
import gallery from './gallery/index.js';
export const THEMES = [clockmaker, bookstore, hanok, station, gallery];
export const items = Object.assign({}, ...THEMES.map(t => t.items));
