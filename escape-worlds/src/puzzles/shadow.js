// D. 그림자: 조각 하나를 돌리면 벽에 서로 다른 그림이 나타난다 (진짜 그림자를 쓴다)
import * as THREE from 'three';
import { eng } from '../core/engine.js';
import { sfx } from '../core/audio.js';
import { tween, ease } from '../core/util.js';

// 세 방향의 그림(A 앞, B 옆, C 위)에서 모두 살아남는 칸만 남긴다
export function carve(A, B, C) {
  const n = A.length, on = (S, r, c) => S[r][c] !== '.' && S[r][c] !== ' ', cells = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) if (on(A, n - 1 - y, x) && on(B, n - 1 - y, z) && on(C, z, x)) cells.push([x, y, z]); return cells;
}
export function checkCarve(A, B, C) { // 빈 곳 없이 세 그림이 모두 나오는지 (점검용)
  const n = A.length, c = carve(A, B, C), miss = []; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) { if (A[r][k] !== '.' && !c.some(q => q[1] === n - 1 - r && q[0] === k)) miss.push('A' + r + k); if (B[r][k] !== '.' && !c.some(q => q[1] === n - 1 - r && q[2] === k)) miss.push('B' + r + k); if (C[r][k] !== '.' && !c.some(q => q[2] === r && q[0] === k)) miss.push('C' + r + k); } return miss;
}
// 자유롭게 돌리는 물체. poses: [{q, id}] 가까워지면 딱 맞춰지고 found(id)를 부른다
export function trackball(st, d) {
  const o = d.o.o || d.o, X = new THREE.Vector3(), Y = new THREE.Vector3(), dq = new THREE.Quaternion(); let on = null;
  const near = () => { let b = null, ba = d.tol || .3; for (const p of d.poses) for (const q of p.qs) { const a = o.quaternion.angleTo(q); if (a < ba) { ba = a; b = { p, q }; } } return b; };
  const drag = { noTap: true, start() { on = null; }, move(x, y, dx, dy) { const k = .0085; X.set(1, 0, 0).applyQuaternion(eng.cam.quaternion); Y.set(0, 1, 0).applyQuaternion(eng.cam.quaternion); const inv = o.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); X.applyQuaternion(inv); Y.applyQuaternion(inv); o.quaternion.premultiply(dq.setFromAxisAngle(Y, dx * k)).premultiply(dq.setFromAxisAngle(X, dy * k)); d.turned && d.turned(near()); }, end() { const n = near(); d.save([o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w]); if (n) { const f = o.quaternion.clone(); tween(.25, t => { o.quaternion.slerpQuaternions(f, n.q, t); st.dirty = true; }, ease.out).then(() => d.found(n.p.id)); } else sfx.tock(); } };
  st.ent({ id: d.id, o: d.hitO || o, size: d.size, f: d.f, when: d.when, drag, silent: true, tap: () => { } }); return { drag };
}
