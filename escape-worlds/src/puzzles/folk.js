// 옛 놀이에서 가져온 것: 칠교, 장작 밀기, 물 붓기, 윷판, 상 위의 자리 바꾸기, 창호지 그림자
import * as THREE from 'three';
import { eng } from '../core/engine.js';
import { clamp, tween, ease, lerp, mod } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { axisOnScreen } from '../player/input.js';

// 손가락이 가리키는 곳을 물체(o)의 바닥면(y=h) 위 자리로 바꾼다
const rc = new THREE.Raycaster(), pl = new THREE.Plane(), n = new THREE.Vector3(), c = new THREE.Vector3(), hit = new THREE.Vector3();
export function onPlane(o, X, Y, h = 0) { o.updateWorldMatrix(true, false); n.set(0, 1, 0).transformDirection(o.matrixWorld); c.set(0, h, 0).applyMatrix4(o.matrixWorld); pl.setFromNormalAndCoplanarPoint(n, c); rc.setFromCamera(eng.ndc(X, Y), eng.cam); if (!rc.ray.intersectPlane(pl, hit)) return null; o.worldToLocal(hit); return [hit.x, hit.z]; }

/* ── 상 위의 자리 바꾸기: 두 개를 차례로 누르거나 끌어다 놓는다 ── */
export function swapSpots(st, d) {
  const o = d.parent.o || d.parent, N = d.spots.length; let at = [...st.s[d.key]], sel = null; // at[자리] = 물건 번호
  const lift = d.lift ?? .05, tw = Array(N).fill(0), P = d.spots.map((_, i) => { const p = st.part(o, [0, 0, 0]); d.make(p, i); p.end(); return p; });
  const to = (i, x, y, z, t = .22) => { const q = P[i].o.position, a = q.clone(), k = ++tw[i]; return tween(t, u => { if (k !== tw[i]) return; q.set(lerp(a.x, x, u), lerp(a.y, y, u), lerp(a.z, z, u)); st.dirty = true; }, ease.out); };
  const home = (s, t) => { const i = at[s], q = d.spots[s]; return to(i, q[0], i === sel ? lift : 0, q[1], t); }, lay = t => Promise.all(at.map((_, s) => home(s, t)));
  at.forEach((i, s) => P[i].o.position.set(d.spots[s][0], 0, d.spots[s][1]));
  const swap = (a, b) => { [at[a], at[b]] = [at[b], at[a]]; sel = null; sfx.place(); lay(); st.set(d.key, [...at]); d.done(at); };
  P.forEach((p, i) => {
    const drag = {
      start(X, Y) { this.g = onPlane(o, X, Y, 0); this.m = 0; this.p = [p.o.position.x, p.o.position.z]; }, move(X, Y, dx, dy) { this.m += Math.abs(dx) + Math.abs(dy); if (this.m < 9) return; const q = onPlane(o, X, Y, 0); if (!q || !this.g) return; if (!this.up) { this.up = 1; if (sel !== null) { sel = null; lay(); } sfx.tap(); } tw[i]++; p.o.position.set(this.p[0] + q[0] - this.g[0], lift, this.p[1] + q[1] - this.g[1]); st.dirty = true; },
      end() { if (!this.up) return; this.up = 0; const q = p.o.position; let b = 0, bd = 1e9; d.spots.forEach((s, k) => { const D = Math.hypot(s[0] - q.x, s[1] - q.z); if (D < bd) { bd = D; b = k; } }); const a = at.indexOf(i); if (a !== b && bd < (d.reach || .2)) swap(a, b); else lay(); }
    };
    st.ent({ id: d.id + i, o: p, size: d.size, c: d.c || [0, d.size[1] / 2, 0], f: d.f, when: d.when, drag, silent: true, tap: () => { if (sel === null) { sel = i; sfx.tap(); lay(); } else if (sel === i) { sel = null; sfx.tap(); lay(); } else swap(at.indexOf(sel), at.indexOf(i)); } });
  });
  return { P, get at() { return at; }, put(a) { at = [...a]; sel = null; st.set(d.key, [...at]); return lay(.5); } };
}

/* ── 칠교: 끌어 옮기고, 누르면 45도 돈다. 꼭짓점은 정수 칸에 붙는다 ── */
const R2 = Math.SQRT1_2;
export const TAN = [[[0, 0], [2, 0], [0, 2]], [[0, 0], [2, 0], [0, 2]], [[0, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1], [0, 1]], [[0, 0], [1, 0], [2, 1], [1, 1]]].map(p => { const m = p.reduce((a, b) => [a[0] + b[0] / p.length, a[1] + b[1] / p.length], [0, 0]); return p.map(q => [q[0] - m[0], q[1] - m[1]]); });
export const tanVerts = (k, [x, y, r]) => { const a = r * Math.PI / 4, C = Math.cos(a), S = Math.sin(a); return TAN[k].map(([u, v]) => [x + u * C - v * S, y + u * S + v * C]); };
const inside = (V, x, y) => { let pos = 0, neg = 0; for (let i = 0; i < V.length; i++) { const a = V[i], b = V[(i + 1) % V.length], k = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (k > .002) pos = 1; if (k < -.002) neg = 1; } return !(pos && neg); };
// 큰 그림(target 다각형들)이 빈틈없이 덮였는지: 넓이가 같으므로 안쪽 점이 모두 덮이면 된다
export function tanFilled(target, poses) { const V = poses.map((p, k) => tanVerts(k, p)); for (let x = -1; x < 8; x++) for (let y = -1; y < 8; y++) for (const [a, b] of [[.5, .18], [.82, .5], [.5, .82], [.18, .5]]) { const px = x + a, py = y + b; if (target.some(T => inside(T, px, py)) && !V.some(q => inside(q, px, py))) return false; } return true; }
export function tanSnap(k, p) { const V = tanVerts(k, p), dx = Math.round(V[0][0]) - V[0][0], dy = Math.round(V[0][1]) - V[0][1]; if (Math.hypot(dx, dy) > .42) return p; if (!V.every(q => Math.abs(q[0] + dx - Math.round(q[0] + dx)) < .02 && Math.abs(q[1] + dy - Math.round(q[1] + dy)) < .02)) return p; return [p[0] + dx, p[1] + dy, p[2]]; }
// u = 한 칸의 길이(m). 판 좌표의 y는 화면 위쪽(-z)
export function tangram(st, d) {
  const o = d.parent.o || d.parent, u = d.u, P = TAN.map((V, k) => { const p = st.part(o, [0, 0, 0]); d.make(p, k, V); p.end(); return p; }), get = k => st.s[d.key][k];
  const show = (k, [x, y, r], h = 0) => { P[k].o.position.set(x * u, h, -y * u); P[k].o.rotation.y = r * Math.PI / 4; st.dirty = true; }; P.forEach((_, k) => show(k, get(k)));
  const save = (k, p) => { const a = st.s[d.key].map(q => [...q]); a[k] = [+p[0].toFixed(3), +p[1].toFixed(3), p[2]]; st.set(d.key, a); if (tanFilled(d.target, a)) d.done(); };
  P.forEach((p, k) => {
    const drag = {
      start(X, Y) { this.g = onPlane(o, X, Y); this.p = [...get(k)]; this.m = 0; this.up = 0; }, move(X, Y, dx, dy) { this.m += Math.abs(dx) + Math.abs(dy); if (this.m < 9 || !this.g) return; if (!this.up) { this.up = 1; sfx.tap(); } const q = onPlane(o, X, Y); if (!q) return; const B = d.bounds; this.q = [clamp(this.p[0] + (q[0] - this.g[0]) / u, B[0], B[2]), clamp(this.p[1] - (q[1] - this.g[1]) / u, B[1], B[3]), this.p[2]]; show(k, this.q, .012); },
      end() { if (!this.up || !this.q) return; const s = tanSnap(k, this.q); sfx.place(); show(k, s); save(k, s); this.q = null; }
    };
    const s = TAN[k].reduce((a, q) => Math.max(a, Math.abs(q[0]), Math.abs(q[1])), 0) * u * 1.25; st.ent({ id: d.id + k, o: p, size: [s, .03, s], c: [0, .012, 0], pri: k > 2 ? 1 : 0, f: d.f, when: d.when, drag, silent: true, tap: () => { const a = get(k), b = [a[0], a[1], a[2] + 1]; sfx.detent(); tween(.18, t => show(k, [a[0], a[1], a[2] + t]), ease.out).then(() => { const s2 = tanSnap(k, b); show(k, s2); save(k, s2); }); } });
  });
  return { P, put(all) { return Promise.all(all.map((b, k) => { const a = get(k); return tween(.6, t => show(k, [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]), ease.io); })).then(() => all.forEach((b, k) => save(k, b))); } };
}

/* ── 장작 밀기: 결 방향으로만 밀리는 나무토막. 0번을 오른쪽 끝까지 빼낸다 ── */
export function slideBlocks(st, d) {
  const o = d.parent.o || d.parent, N = d.n || 6, u = d.u, B = d.blocks, get = () => st.s[d.key], pos = (b, v) => b.h ? [(v + b.l / 2 - N / 2) * u, (N / 2 - b.y - .5) * u] : [(b.x + .5 - N / 2) * u, (N / 2 - v - b.l / 2) * u];
  const P = B.map((b, i) => { const p = st.part(o, [0, 0, 0]); d.make(p, i, b); p.end(); const q = pos(b, get()[i]); p.o.position.set(q[0], q[1], 0); return p; }), show = (i, v) => { const q = pos(B[i], v); P[i].o.position.set(q[0], q[1], 0); st.dirty = true; };
  const range = i => { const s = get(), g = Array(N * N).fill(0); B.forEach((b, k) => { if (k !== i) for (let j = 0; j < b.l; j++) g[b.h ? b.y * N + s[k] + j : (s[k] + j) * N + b.x] = 1; }); const b = B[i], free = c => !g[b.h ? b.y * N + c : c * N + b.x]; let a = s[i], z = s[i]; while (a > 0 && free(a - 1)) a--; while (z + b.l < N && free(z + b.l)) z++; return [a, z]; };
  B.forEach((b, i) => {
    let v = 0, R = [0, 0], tw = 0; const put = t => { const f = v, k = ++tw; tween(.12, q => { if (k === tw) show(i, lerp(f, t, q)); }, ease.out); if (t !== get()[i]) { const a = [...get()]; a[i] = t; st.set(d.key, a); sfx.tock(); if (i === 0 && t === N - b.l) d.done(); } };
    const drag = { start() { tw++; v = get()[i]; R = range(i); this.m = 0; }, move(x, y, dx, dy) { const s = axisOnScreen(o, b.h ? [1, 0, 0] : [0, -1, 0]), L2 = s.x * s.x + s.y * s.y; if (L2 < 1) return; const k = (dx * s.x + dy * s.y) / L2 / u; this.m += Math.abs(k); v = clamp(v + k, R[0], R[1]); show(i, v); }, end(tap) { if (tap && this.m < .15) return; put(Math.round(v)); } };
    st.ent({ id: d.id + i, o: P[i], size: b.h ? [b.l * u, u, u] : [u, b.l * u, u], c: [0, 0, 0], f: d.f, when: d.when, drag, silent: true, tap: () => { v = get()[i]; const [a, z] = range(i), t = v < z ? z : a; if (t === v) { sfx.no(); return; } put(t); } });
  });
  return { P };
}

/* ── 창호지 그림자: 등잔에서 뻗은 홈을 따라 인형을 민다. 값은 그림자 키(칸 수). 위로 밀면 작아진다 ── */
export function shadowDolls(st, d) {
  const live = [...st.s[d.key]], tw = live.map(() => 0), show = (i, v) => { live[i] = v; d.show(i, v); st.dirty = true; }; live.forEach((v, i) => d.show(i, v));
  const go = (i, v) => { const f = live[i], k = ++tw[i]; tween(.16, t => { if (k === tw[i]) show(i, lerp(f, v, t)); }, ease.out); if (v !== st.s[d.key][i]) { const a = [...st.s[d.key]]; a[i] = v; st.set(d.key, a); sfx.detent(); } d.done(st.s[d.key]); };
  d.dolls.forEach((p, i) => st.ent({ id: d.id + i, o: p, size: d.size, c: d.c, f: d.f, when: () => d.when(i), silent: true, drag: { start() { tw[i]++; this.m = 0; }, move(x, y, dx, dy) { this.m += Math.abs(dy); if (this.m < 5) return; const a = Math.round(live[i]); show(i, clamp(live[i] + dy / d.px, d.min, d.max)); if (Math.round(live[i]) !== a) sfx.tick(); }, end(tap) { if (tap && this.m < 5) return; go(i, Math.round(live[i])); } }, tap: () => { const v = Math.round(live[i]); go(i, v >= d.max ? d.min : v + 1); } }));
}

/* ── 물 붓기: a에서 b로. 옮긴 뒤의 양을 돌려준다 ── */
export function pour(cap, amt, a, b) { const m = Math.min(amt[a], cap[b] - amt[b]), r = [...amt]; r[a] -= m; r[b] += m; return r; }

/* ── 윷판: 모서리나 한가운데에 딱 서면 지름길로 꺾인다 ── */
const SHORT = { 5: [20, 21, 22, 23, 24, 15, 16, 17, 18, 19, 0], 10: [25, 26, 22, 27, 28, 0], 22: [27, 28, 0] };
export const YUT = (() => { const p = []; for (let i = 0; i < 20; i++) { const s = i / 5 | 0, t = i % 5 / 5; p.push(s === 0 ? [1, -1 + 2 * t] : s === 1 ? [1 - 2 * t, 1] : s === 2 ? [-1, 1 - 2 * t] : [-1 + 2 * t, -1]); } const q = [[1, 1, 2 / 3], [1, 1, 1 / 3], [0, 0, 0], [-1, -1, 1 / 3], [-1, -1, 2 / 3], [-1, 1, 2 / 3], [-1, 1, 1 / 3], [1, -1, 1 / 3], [1, -1, 2 / 3]]; q.forEach(([a, b, k]) => p.push([a * k, b * k])); return p; })();
// 던진 차례(ord)대로 갔을 때 지나는 칸. over면 집을 지나쳤다
export function yutWalk(ord) { let r = [...Array(19).keys()].map(i => i + 1).concat(0); const legs = []; for (const k of ord) { if (k > r.length) return { legs, over: true }; const leg = r.slice(0, k), at = leg[k - 1]; legs.push(leg); r = SHORT[at] ? [...SHORT[at]] : r.slice(k); } return { legs, stops: legs.map(l => l[l.length - 1]), home: legs.length > 0 && legs[legs.length - 1].slice(-1)[0] === 0 }; }
export { mod };
