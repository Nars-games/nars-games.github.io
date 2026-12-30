// B. 광학: 거울로 빛 길 만들기, 확대경으로 숨은 글자 보기
import * as THREE from 'three';
import { TAU, clamp } from '../core/util.js';
import { dial } from './rotation.js';
import { sfx } from '../core/audio.js';
import { eng } from '../core/engine.js';

// 거울 빛: 한 높이(y)에서 빛이 거울을 만날 때마다 튕긴다
export function beamPath({ from, dir, mirrors, target, bounds, blocks = [] }) {
  const pts = [[...from]]; let p = [...from], d = Math.hypot(...dir), v = [dir[0] / d, dir[1] / d], last = -1, hit = false; const seen = [];
  for (let n = 0; n < 9; n++) {
    let best = 1e9, bi = -1, nn = null;
    mirrors.forEach((m, i) => { if (i === last || !m.on()) return; const a = m.angle(), nx = Math.sin(a), nz = Math.cos(a), dn = v[0] * nx + v[1] * nz; if (Math.abs(dn) < .05) return; const t = ((m.p[0] - p[0]) * nx + (m.p[1] - p[1]) * nz) / dn; if (t < .01 || t >= best) return; const hx = p[0] + v[0] * t - m.p[0], hz = p[1] + v[1] * t - m.p[1]; if (Math.hypot(hx, hz) > m.r) return; best = t; bi = i; nn = [nx, nz, dn]; });
    for (const b of blocks) { const t = ray(p, v, b); if (t > .02 && t < best) { best = t; bi = -2; } }
    const tx = target.p[0] - p[0], tz = target.p[1] - p[1], tt = tx * v[0] + tz * v[1]; if (tt > .02 && tt < best && Math.abs(tx * v[1] - tz * v[0]) < target.r) { best = tt; bi = -3; }
    if (best > 1e8) { const B = bounds; best = Math.min(v[0] > 0 ? (B[2] - p[0]) / v[0] : v[0] < 0 ? (B[0] - p[0]) / v[0] : 1e9, v[1] > 0 ? (B[3] - p[1]) / v[1] : v[1] < 0 ? (B[1] - p[1]) / v[1] : 1e9); bi = -2; }
    p = [p[0] + v[0] * best, p[1] + v[1] * best]; pts.push([...p]); if (bi === -3) { hit = true; break; } if (bi < 0) break; seen.push(bi); if (nn[2] > 0) { break; } v = [v[0] - 2 * nn[2] * nn[0], v[1] - 2 * nn[2] * nn[1]]; last = bi;
  }
  return { pts, hit, seen };
}
function ray(p, v, b) { let lo = 0, hi = 1e9; for (const k of [0, 1]) { const iv = 1 / (v[k] || 1e-9), t0 = (b[k] - p[k]) * iv, t1 = (b[k + 2] - p[k]) * iv; lo = Math.max(lo, Math.min(t0, t1)); hi = Math.min(hi, Math.max(t0, t1)); } return hi >= lo ? lo : -1; }

export function beams(st, color, n = 7) {
  const mk = (r, op) => { const g = st.kit.keep(new THREE.CylinderGeometry(r, r, 1, 10, 1, true)); g.rotateX(Math.PI / 2); g.translate(0, 0, .5); const m = st.kit.keep(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); return { g, m }; }, A = mk(.009, .95), B = mk(.034, .2), list = [];
  for (let i = 0; i < n; i++) { const o = new THREE.Group(); for (const q of [A, B]) { const me = new THREE.Mesh(q.g, q.m); me.renderOrder = 6; o.add(me); } o.visible = false; st.root.add(o); const h = st.kit.halo(st.root, [0, 0, 0], color, .34, .7); h.visible = false; list.push({ o, h }); }
  const t = new THREE.Vector3(); return { set(pts, y) { list.forEach((q, i) => { const a = pts?.[i], b = pts?.[i + 1]; q.o.visible = q.h.visible = !!(a && b); if (!q.o.visible) return; const ya = a[2] ?? y, yb = b[2] ?? y; q.o.position.set(a[0], ya, a[1]); t.set(b[0], yb, b[1]); q.o.lookAt(t); q.o.scale.set(1, 1, q.o.position.distanceTo(t)); q.h.position.copy(t); }); st.dirty = true; } };
}

// 확대경: 렌즈 안에만 숨은 그림(hidden)이 보인다. 렌즈는 종이 위에서 끌어 옮긴다
export function lens(st, d) {
  const o = d.o.o || d.o, tex = st.kit.keep(new THREE.CanvasTexture(d.hidden)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = st.kit.keep(new THREE.MeshBasicMaterial({ map: tex })), g = st.kit.keep(new THREE.CircleGeometry(d.r, 48)), uv = g.attributes.uv, P = g.attributes.position, me = new THREE.Mesh(g, mat); me.rotation.x = -Math.PI / 2; me.position.y = d.lift || .012; o.add(me); const Z = d.zoom || 1.7;
  const upd = () => { const [x, z] = d.get(); o.position.set(d.base[0] + x, d.base[1], d.base[2] + z); for (let i = 0; i < P.count; i++) uv.setXY(i, .5 + (x + P.getX(i) / Z) / d.w, .5 - (z - P.getY(i) / Z) / d.h); uv.needsUpdate = true; st.dirty = true; d.moved && d.moved(x, z); };
  const drag = { noTap: true, start() { }, move(x, y, dx, dy) { const k = d.perPx(); let [a, b] = d.get(); d.put([clamp(a + dx * k, -d.w / 2 + .02, d.w / 2 - .02), clamp(b + dy * k, -d.h / 2 + .02, d.h / 2 - .02)]); upd(); }, end() { st.store(); } }; upd(); st.ent({ id: d.id, o, size: [d.r * 2.5, .06, d.r * 2.5], f: d.f, drag, silent: true, pri: 3, tap: () => { } }); return { upd };
}

// 특수 렌즈: 같은 색 렌즈를 손에 들었을 때, 화면 속 동그라미 안에서만 보이는 잉크
const LC = { value: new THREE.Vector2() }, LR = { value: 0 }, _sz = new THREE.Vector2();
export const LENS_Y = .44;
export function lensTick() { const r = eng.renderer.getDrawingBufferSize(_sz), k = r.y / eng.h, R = Math.min(eng.w * .74, eng.h * .5) / 2; LC.value.set(r.x / 2, r.y * (1 - LENS_Y)); LR.value = R * k; document.getElementById('lens').style.setProperty('--lr', (R * 2 | 0) + 'px'); }
export function ink(st, id, parent, w, h, draw, { p, r, px = 420 } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); draw(c.getContext('2d'), c.width, c.height); const t = st.kit.keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = st.kit.keep(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  m.onBeforeCompile = s => { s.uniforms.uLC = LC; s.uniforms.uLR = LR; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec2 uLC; uniform float uLR;\nvoid main() {').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a *= 1. - smoothstep(uLR * .95, uLR, distance(gl_FragCoord.xy, uLC));'); };
  const me = new THREE.Mesh(st.kit.keep(new THREE.PlaneGeometry(w, h)), m); if (p) me.position.set(...p); if (r) me.rotation.set(...r); me.renderOrder = 5; me.visible = false; (parent?.o || parent || st.root).add(me); if (!st._ink) { st._ink = []; st.tickAdd(() => { if (st.view) lensTick(); for (const q of st._ink) q.me.visible = st.view === q.id && !(q.off && q.off()); }); } const q = { me, id }; st._ink.push(q); return q;
}
// 렌즈를 든 채로 물체(o)를 동그라미 안에 담고 있는지
const _p = new THREE.Vector3(); export function inLens(o, k = .55) { o.getWorldPosition(_p); const q = eng.toScreen(_p, {}), R = Math.min(eng.w * .74, eng.h * .5) / 2; return q.z < 1 && Math.hypot(q.x - eng.w / 2, q.y - eng.h * LENS_Y) < R * k; }

// 원기둥 거울: 바닥(y)에 놓인 그림 한 장(tex, 한 변 size)을 진짜처럼 비춘다
export function cylMirror(st, parent, r, h, { tex, size, center, y, sky = 0x6f86a8, on }) {
  const u = { uT: { value: tex }, uS: { value: size }, uC: { value: new THREE.Vector2(...center) }, uY: { value: y }, uK: { value: new THREE.Color(sky) }, uOn: { value: 1 } };
  const m = st.kit.keep(new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `uniform sampler2D uT; uniform float uS, uY, uOn; uniform vec2 uC; uniform vec3 uK; varying vec3 vP; varying vec3 vN;
    void main(){ vec3 N = normalize(vec3(vN.x, 0., vN.z)), V = normalize(vP - cameraPosition), R = reflect(V, N); vec3 col = uK * (.35 + .8 * smoothstep(-.6, .9, R.y) + .25 * smoothstep(.2, .9, R.x)); if (R.y < -.02) { vec2 q = (vP + R * ((vP.y - uY) / -R.y)).xz - uC; vec2 uv = vec2(q.x / uS + .5, .5 - q.y / uS); if (uOn > .5 && uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) col = texture2D(uT, uv).rgb * .97; } float f = pow(1. - abs(dot(V, N)), 3.); gl_FragColor = vec4(mix(col, uK * 1.3, f * .5), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`, toneMapped: false }));
  const me = new THREE.Mesh(st.kit.keep(new THREE.CylinderGeometry(r, r, h, 64, 1, true)), m); me.position.y = h / 2; (parent.o || parent).add(me); return { me, u };
}
// 원기둥 거울에 비췄을 때 바르게 보이도록 그림(src 캔버스)을 바닥에 펼쳐 그린다. eye=눈 위치(거울 바닥 가운데 기준), r=거울 반지름, z0~z1=거울에서 그림이 놓일 높이
export function unroll(x, W, size, src, { eye, r, y0, y1, half, ink = '#1d2a4a' }) {
  const sx = src.getContext('2d').getImageData(0, 0, src.width, src.height).data, on = (a, b) => sx[(Math.min(src.height - 1, b | 0) * src.width + Math.min(src.width - 1, a | 0)) * 4 + 3] > 110, E = new THREE.Vector3(...eye), P = new THREE.Vector3(), D = new THREE.Vector3();
  const map = (u, v) => { const a = (u - .5) * 2 * half; P.set(Math.sin(a) * r, y0 + (y1 - y0) * (1 - v), Math.cos(a) * r); D.copy(P).sub(E).normalize(); const nx = Math.sin(a), nz = Math.cos(a), k = 2 * (D.x * nx + D.z * nz), rx = D.x - k * nx, rz = D.z - k * nz; if (D.y > -.02) return null; const t = P.y / -D.y; return [((P.x + rx * t) / size + .5) * W, ((P.z + rz * t) / size + .5) * W]; };
  x.fillStyle = x.strokeStyle = ink; x.lineWidth = .8; const nu = 700, nv = 420, rowsOf = i => { const o = []; let a = -1; for (let j = 0; j <= nv; j++) { const v = j < nv && on((i + .5) / nu * src.width, (j + .5) / nv * src.height); if (v && a < 0) a = j; if (!v && a >= 0) { o.push([a, j]); a = -1; } } return o; };
  // 세로로 이어진 칸을 한 줄기로 묶어 매끈하게 칠한다
  for (let i = 0; i < nu; i++) for (const [a, b] of rowsOf(i)) { const n = Math.max(1, Math.ceil((b - a) / 14)), L = [], R = []; for (let k = 0; k <= n; k++) { const v = (a + (b - a) * k / n) / nv, l = map(i / nu, v), r2 = map((i + 1) / nu, v); if (l && r2) { L.push(l); R.unshift(r2); } } if (L.length < 2) continue; x.beginPath(); [...L, ...R].forEach((q, k) => k ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fill(); x.stroke(); }
}
