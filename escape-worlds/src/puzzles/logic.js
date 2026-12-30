// F. 논리·회로: 배관 돌려 잇기, 서로 얽힌 눈금 맞추기
import { mod, TAU, tween, ease, lerp } from '../core/util.js';
import { sfx } from '../core/audio.js';

// 배관. 칸마다 종류(I 곧은 관, L 굽은 관, T 세 갈래)와 돌린 횟수. 열린 쪽: 0위 1오른쪽 2아래 3왼쪽
const OPEN = { I: [0, 2], L: [0, 1], T: [0, 1, 3], E: [0] };
export const openings = (k, r) => OPEN[k].map(d => mod(d + r, 4));
export function flow(cols, rows, kinds, rot, src, dst) {
  const id = (c, r) => r * cols + c, lit = new Set(), DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], q = []; const has = (i, d) => kinds[i] && openings(kinds[i], rot[i]).includes(d);
  const s = id(src.c, src.r); if (has(s, src.d)) { lit.add(s); q.push(s); }
  while (q.length) { const i = q.pop(), c = i % cols, r = (i - c) / cols; for (const d of openings(kinds[i], rot[i])) { const x = c + DX[d], y = r + DY[d]; if (x < 0 || y < 0 || x >= cols || y >= rows) continue; const j = id(x, y); if (!lit.has(j) && has(j, (d + 2) % 4)) { lit.add(j); q.push(j); } } }
  return { lit, out: dst.map(e => { const i = id(e.c, e.r); return lit.has(i) && has(i, e.d); }) };
}
export function turnTiles(st, d) {
  return d.tiles.map((t, i) => { if (!t) return null; const o = t.o.o || t.o; o.rotation.z = -d.get()[i] * TAU / 4; st.ent({ id: 'pipe' + i, o: t.hitO || o, size: t.size, f: d.f, when: d.when, silent: true, tap: () => { const a = [...d.get()], f = a[i]; a[i] = f + 1; sfx.metal(); d.set(a); tween(.22, k => { o.rotation.z = -lerp(f, f + 1, k) * TAU / 4; st.dirty = true; }, ease.out).then(() => d.done()); } }); return o; });
}
// 얽힌 눈금: 밸브 i를 돌리면 여러 눈금이 함께 움직인다
export const gauges = (base, M, v) => base.map((b, g) => b + M[g].reduce((s, m, i) => s + m * v[i], 0));
// 한 줄로 꿰기: 구멍을 차례로 이어 정해진 모양(edges)을 한 번씩만 지나게 한다
export const edgeKey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
export function stitches(path) { return path.slice(1).map((b, i) => edgeKey(path[i], b)); }
export function canStitch(edges, path, b) { if (!path.length) return 'start'; const a = path[path.length - 1], k = edgeKey(a, b); if (a === b) return 'same'; if (!edges.includes(k)) return 'none'; return stitches(path).includes(k) ? 'used' : 'ok'; }
export function stuck(edges, path) { if (!path.length) return false; const a = path[path.length - 1], u = stitches(path); return !edges.some(k => !u.includes(k) && k.split('-').map(Number).includes(a)); }
