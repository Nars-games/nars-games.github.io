// E. 관찰: 한 자리에서 봐야만 맞춰지는 조각 글자
import * as THREE from 'three';
import { eng } from '../core/engine.js';
import { sfx } from '../core/audio.js';

// 눈 위치 eye에서 봤을 때 평면(center, 폭 w)에 그려진 막대들을 각기 다른 깊이로 흩어 놓는다
export function scatter(eye, center, bars, depth) {
  const E = new THREE.Vector3(...eye), C = new THREE.Vector3(...center), f = C.clone().sub(E).normalize(), up = new THREE.Vector3(0, 1, 0), R = f.clone().cross(up).normalize(), U = R.clone().cross(f), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(R, U, f.clone().negate()));
  return bars.map((b, i) => { const p = C.clone().addScaledVector(R, b.x).addScaledVector(U, b.y), k = depth(i); return { p: E.clone().add(p.sub(E).multiplyScalar(k)), k, w: b.w * k, h: b.h * k, a: b.a || 0, q }; });
}
// 일곱 막대 숫자
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
export function digitBars(str, W = .2, H = .36, gap = .1, t = .036) {
  const out = [], n = str.length, L = n * W + (n - 1) * gap; [...str].forEach((ch, i) => { const x = -L / 2 + W / 2 + i * (W + gap), S = { a: [x, H / 2, 0], g: [x, 0, 0], d: [x, -H / 2, 0], b: [x + W / 2, H / 4, 1], c: [x + W / 2, -H / 4, 1], f: [x - W / 2, H / 4, 1], e: [x - W / 2, -H / 4, 1] }; for (const k of SEG[ch]) { const s = S[k]; out.push({ x: s[0], y: s[1], w: s[2] ? t : W - t * .4, h: s[2] ? H / 2 - t * .4 : t, ch: i }); } }); return out;
}
// 문지르기: 연필로 문지른 자리만 눌린 글자가 드러난다. base=빈 종이, full=다 문지른 종이 (같은 크기 캔버스)
export function rubbing(st, d) {
  const W = d.base.width, H = d.base.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(st.s[d.key] ? d.full : d.base, 0, 0); const t = st.kit.keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const me = new THREE.Mesh(st.kit.keep(new THREE.PlaneGeometry(d.w, d.h)), st.kit.keep(new THREE.MeshStandardMaterial({ map: t, roughness: .95 }))); me.rotation.x = -Math.PI / 2; me.receiveShadow = true; (d.parent.o || d.parent).add(me);
  const N = 14, M = 5, cell = new Set(), rc = new THREE.Raycaster(); let lp = null, sn = 0; const at = (X, Y) => { rc.setFromCamera(eng.ndc(X, Y), eng.cam); const h = rc.intersectObject(me, false)[0]; return h && [h.uv.x * W, (1 - h.uv.y) * H]; };
  const dab = (a, b) => { x.save(); x.beginPath(); const R = W * .052; for (let i = 0; i < 9; i++) { const q = i * .7 + a * .1; x.ellipse(a + Math.cos(q) * R * .35, b + Math.sin(q) * R * .3, R * (.7 + (i % 3) * .14), R * (.55 + (i % 2) * .16), q, 0, 7); } x.clip(); x.drawImage(d.full, 0, 0); x.restore(); const [zx, zy, zw, zh] = d.zone; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const u = (a / W + i * .04 - zx) / zw, v = (b / H + j * .05 - zy) / zh; if (u >= 0 && u < 1 && v >= 0 && v < 1) cell.add((u * N | 0) + ',' + (v * M | 0)); } };
  const drag = { noTap: true, when: () => d.ready() && !st.s[d.key], start(X, Y) { lp = at(X, Y); if (lp) { dab(...lp); t.needsUpdate = true; } }, move(X, Y) { const p = at(X, Y); if (!p) { lp = null; return; } if (lp) { const n = Math.ceil(Math.hypot(p[0] - lp[0], p[1] - lp[1]) / (W * .02)); for (let i = 1; i <= n; i++) dab(lp[0] + (p[0] - lp[0]) * i / n, lp[1] + (p[1] - lp[1]) * i / n); } lp = p; t.needsUpdate = true; st.dirty = true; if (++sn % 4 === 0) sfx.rub(); d.pen && d.pen(p[0] / W - .5, p[1] / H - .5); }, end() { lp = null; d.pen && d.pen(null); if (cell.size > N * M * .72) d.done(); } };
  st.ent({ id: d.id, o: d.parent, size: [d.w, .02, d.h], f: d.f, drag, silent: true, when: d.when, tap: () => d.idle && d.idle() }); return { full() { x.drawImage(d.full, 0, 0); t.needsUpdate = true; }, me };
}
