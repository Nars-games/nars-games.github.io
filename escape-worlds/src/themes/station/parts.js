// 무중력 우주정거장에서 함께 쓰는 것: 모듈 벽, 해치, 창, 지구와 별, 떠다니는 물건, 콩 로봇, 물곰
import * as THREE from 'three';
import { G, FONT, text, canvas, texOf, speckle } from '../../core/kit.js';
import { TAU, rng, tween, ease, lerp } from '../../core/util.js';
import { sfx } from '../../core/audio.js';
import { wall, floor, shell } from '../common.js';

export const A = Math.PI / 2, H = 3.0, CY = 1.5;
export const P = { hull: 0xe9edf3, hullD: 0xb4bfcd, grey: 0x8b98a9, navy: 0x233452, ink: 0x18233a, orange: 0xf08a3c, teal: 0x2fa89c, yellow: 0xf5c24b, red: 0xd9503f, blue: 0x3b78cf, sky: 0x9fd4ff, green: 0x5fae5a, greenD: 0x2f7450, pink: 0xf29ab0, soil: 0x5a4238, steel: 0xc9d2dc };
export const CREW = [['한결', '선장', 0x3b78cf], ['나래', '정원사', 0x5fae5a], ['도윤', '기관사', 0xf08a3c], ['은호', '의사', 0xd9503f]]; // 바닥, 오른벽, 천장, 왼벽을 제 바닥으로 삼는 순서
const css = c => '#' + c.toString(16).padStart(6, '0'); export { css };

/* ── 재질 ── */
export function quilt(K, name, base = '#d3dbe6', line = '#93a2b6', n = 2, mark = 1) {
  return K.mat(name, { roughness: .72, map: K.keep(texOf(canvas(512, 512, (x, W) => {
    x.fillStyle = line; x.fillRect(0, 0, W, W); const s = W / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = i * s + 5, b = j * s + 5, w = s - 10; x.fillStyle = base; x.beginPath(); x.roundRect(a, b, w, w, 20); x.fill(); const g = x.createLinearGradient(0, b, 0, b + w); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(.25, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,60,100,.13)'); x.fillStyle = g; x.fill(); if (mark) { x.fillStyle = 'rgba(70,90,120,.5)'; for (const [p, q] of [[22, 22], [w - 22, 22], [22, w - 22], [w - 22, w - 22]]) { x.beginPath(); x.arc(a + p, b + q, 5, 0, 7); x.fill(); } if ((i + j) % 2) { x.fillStyle = 'rgba(70,90,120,.22)'; for (let k = 0; k < 5; k++) x.fillRect(a + w * .3, b + w * .4 + k * 11, w * .4, 5); } } } speckle(x, W, W, 700, ['#fff', '#345'], 1.2, 7, .07);
  }), { repeat: true })) });
}
/* ── 모듈: 네모난 통로. 양 끝 벽에는 네모 구멍을 낼 수 있다 ── */
export function module(st, S, X, Z0, Z1, { holeF, holeB, holeL, holeR, strip = 0xdff1ff, trim = P.blue, deck = '#7f93ad', wallc = ['#d3dbe6', '#93a2b6'], ceilc = ['#c2cddb', '#8f9eb2'] } = {}) {
  const K = st.kit, L = Z1 - Z0, cz = (Z0 + Z1) / 2, W = X * 2; quilt(K, 'wall', ...wallc); quilt(K, 'floor', deck, '#4c5f7a', 4, 0); quilt(K, 'ceil', ...ceilc, 2);
  shell(S, -X, Z0, X, Z1, H); wall(S, W, H, [0, 0, Z0], 0, { hole: holeF }); wall(S, W, H, [0, 0, Z1], Math.PI, { hole: holeB }); wall(S, L, H, [-X, 0, cz], A, { hole: holeL }); wall(S, L, H, [X, 0, cz], -A, { hole: holeR }); floor(S, W, L, { rep: .8, z: cz }); floor(S, W, L, { m: 'ceil', y: H, up: false, rep: .8, z: cz });
  // 비스듬한 모서리와 그 안의 빛 띠
  for (const a of [-1, 1]) for (const b of [0, 1]) { S.pose([a * (X - .11), b ? H - .11 : .11, cz], [0, 0, (b ? -a : a) * Math.PI / 4], S => { S.box(.34, .03, L, { m: 'satin', c: b ? P.hullD : 0x5d7088, b: .004 }); if (b) S.box(.07, .012, L - .3, { m: 'glow', c: strip, p: [0, -.02, 0], b: 0 }); }); }
  for (const z of [Z0 + .05, Z1 - .05]) for (const [w, h, x, y] of [[W, .1, 0, .05], [W, .1, 0, H - .05], [.1, H, -X + .05, CY], [.1, H, X - .05, CY]]) S.box(w, h, .1, { m: 'satin', c: trim, p: [x, y, z], b: .012 });
  st.bounds = [-X + .12, Z0 + .1, X - .12, Z1 - .1]; st.zerog = true; return st.floorHit(W, L, 0, 0, cz);
}
export function rail(S, p, L, r = null, c = P.blue) { S.pose(p, r, S => { S.cyl(.014, .014, L, { m: 'satin', c, r: [0, 0, A], p: [0, 0, .06], seg: 10 }); for (const k of [-1, 1]) S.box(.035, .035, .07, { m: 'satin', c: P.grey, p: [k * (L / 2 - .03), 0, .03], b: .006 }); }); }
export const vent = (S, w, h, p, r, c = P.hullD) => S.pose(p, r, S => { S.box(w, h, .02, { m: 'satin', c, b: .006 }); const n = Math.round(h / .035); for (let i = 1; i < n; i++) S.box(w * .82, .012, .008, { m: 'matte', c: P.navy, p: [0, -h / 2 + i * h / n, .012], b: 0 }); });
// 네모판에 둥근 구멍 (해치와 창의 테두리)
export function ringPlate(S, side, r, p, yaw, { c = P.hullD, rim = P.orange, d = .08 } = {}) { S.pose(p, [0, yaw, 0], S => { const s = G.round(side, side, .12), h = new THREE.Path(); h.absarc(0, 0, r, 0, TAU, true); s.holes.push(h); S.ext(s, d, { m: 'satin', c, seg: 14, b: .012 }); S.torus(r + .03, .03, { m: 'satin', c: rim, p: [0, 0, d / 2], seg: 44, rs: 8 }); }); }
export function hatchDoor(D, r, { c = P.hull, wheel = P.orange, label } = {}) {
  D.cyl(r, r, .1, { m: 'satin', c, r: [A, 0, 0], seg: 44, b: .015 }); D.torus(r * .8, .014, { m: 'satin', c: P.hullD, p: [0, 0, .052], seg: 40, rs: 6 }); for (let i = 0; i < 8; i++) D.box(r * .34, .045, .02, { m: 'satin', c: P.hullD, p: [Math.cos(i * TAU / 8) * r * .58, Math.sin(i * TAU / 8) * r * .58, .055], r: [0, 0, i * TAU / 8], b: .005 });
  if (wheel) { D.torus(r * .32, .017, { m: 'satin', c: wheel, p: [0, 0, .12], seg: 30, rs: 8 }); for (const a of [0, 1, 2]) D.box(r * .62, .022, .016, { m: 'satin', c: wheel, p: [0, 0, .12], r: [0, 0, a * Math.PI / 3], b: .004 }); D.cyl(.03, .036, .09, { m: 'metal', c: P.steel, r: [A, 0, 0], p: [0, 0, .09], seg: 16 }); }
  if (label) D.paint(r * .8, r * .17, (x, w, h) => { x.fillStyle = css(P.navy); x.fillRect(0, 0, w, h); text(x, label, w / 2, h * .54, h * .62, { font: FONT.sans, color: '#fff', weight: 700 }); }, { p: [0, r * .6, .068], px: 520 });
}
// 다음 모듈로 이어지는 둥근 통로
export function tunnel(st, r, p, yaw, { a = '#e8f1fb', b = '#2b3d5e', glow = '#ffffff', motif } = {}) {
  const c = canvas(512, 512, (x, W) => { x.fillStyle = b; x.fillRect(0, 0, W, W); for (let i = 0; i < 9; i++) { const t = i / 8, R = W * .52 * Math.pow(.74, i), g = x.createLinearGradient(0, W / 2 - R, 0, W / 2 + R); g.addColorStop(0, a); g.addColorStop(1, b); x.globalAlpha = i % 2 ? .95 : .72; x.fillStyle = g; x.beginPath(); x.arc(W / 2, W / 2, R, 0, 7); x.fill(); x.globalAlpha = 1; x.strokeStyle = 'rgba(20,35,60,.45)'; x.lineWidth = 7 * (1 - t) + 1; x.stroke(); } const g = x.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W * .3); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W); x.translate(W / 2, W / 2); motif && motif(x); });
  const m = new THREE.Mesh(st.kit.keep(new THREE.CircleGeometry(r, 48)), st.kit.keep(new THREE.MeshBasicMaterial({ map: st.kit.keep(texOf(c)), toneMapped: false }))); m.position.set(...p); m.rotation.y = yaw; st.root.add(m); return m;
}

/* ── 우주 ── */
export function space(st, { r = 40, seed = 3 } = {}) {
  st.sky(0x070b1c); const c = canvas(2048, 1024, (x, W, Hh) => { x.fillStyle = '#080d22'; x.fillRect(0, 0, W, Hh); const R = rng(seed); for (let i = 0; i < 26; i++) { const X = R() * W, Y = Hh * (.5 + Math.sin(X / W * TAU) * .16) + (R() - .5) * 160, q = 90 + R() * 190, k = ['90,120,220', '150,90,190', '60,150,190'][i % 3]; for (const o of [-W, 0, W]) { const g = x.createRadialGradient(X + o, Y, 0, X + o, Y, q); g.addColorStop(0, `rgba(${k},.17)`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; x.fillRect(X + o - q, Y - q, q * 2, q * 2); } } for (let i = 0; i < 1500; i++) { x.fillStyle = ['#fff', '#cfe0ff', '#ffe9cf'][i % 3]; x.globalAlpha = .25 + R() * .75; const s = R() < .05 ? 2.4 : .7 + R(); x.beginPath(); x.arc(R() * W, R() * Hh, s, 0, 7); x.fill(); } });
  const m = new THREE.Mesh(st.kit.keep(new THREE.SphereGeometry(r, 32, 16)), st.kit.keep(new THREE.MeshBasicMaterial({ map: st.kit.keep(texOf(c)), side: THREE.BackSide, toneMapped: false, fog: false }))); st.scene.add(m); return m;
}
export function earthTex(st, W = 1024) {
  return st.kit.keep(texOf(canvas(W, W / 2, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); ['#cfe6f7', '#2f7fd6', '#1f6fd0', '#2f7fd6', '#dcebf8'].forEach((c, i) => g.addColorStop(i / 4, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); const R = rng(12);
    const blob = (X, Y, s, c, n) => { x.fillStyle = c; for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * s, q = s * (.12 + R() * .26); for (const o of [-w, 0, w]) { x.beginPath(); x.ellipse(X + Math.cos(a) * d * 1.3 + o, Y + Math.sin(a) * d, q * 1.3, q, a, 0, 7); x.fill(); } } };
    for (const [a, b, s] of [[.14, .36, .12], [.2, .62, .1], [.46, .42, .09], [.5, .6, .11], [.66, .32, .15], [.78, .42, .08], [.86, .68, .06]]) { blob(a * w, b * h, s * h, '#5fb06a', 26); blob(a * w, b * h, s * h * .6, '#8cc06a', 12); blob(a * w + 8, b * h, s * h * .35, '#d9c27e', 7); }
    x.globalAlpha = .55; for (let i = 0; i < 70; i++) { x.fillStyle = '#fff'; const X = R() * w, Y = h * (.08 + R() * .84), L = 30 + R() * 90; for (const o of [-w, 0, w]) for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(X + o + (k - 2) * L * .3, Y + Math.sin(k + i) * 5, L * .3, 3 + R() * 6, 0, 0, 7); x.fill(); } }
  })));
}
export function earth(st, p, r, { sun = [.5, .5, .7], parent, tex, spin = .012 } = {}) {
  const m = st.kit.keep(new THREE.ShaderMaterial({ uniforms: { t: { value: tex || earthTex(st) }, s: { value: new THREE.Vector3(...sun).normalize() } }, vertexShader: 'varying vec2 u; varying vec3 n; varying vec3 v; void main(){ u = uv; n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.); v = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform sampler2D t; uniform vec3 s; varying vec2 u; varying vec3 n; varying vec3 v; void main(){ vec3 c = texture2D(t, u).rgb; float d = smoothstep(-.25, .5, dot(normalize(n), s)), f = pow(1. - max(dot(normalize(n), normalize(v)), 0.), 2.6); gl_FragColor = vec4(c * (.05 + 1. * d) + vec3(.35, .65, 1.) * f * (.12 + .95 * d), 1.);\n#include <colorspace_fragment>\n}' }));
  const e = new THREE.Mesh(st.kit.keep(new THREE.SphereGeometry(r, 56, 36)), m); e.position.set(...p); e.rotation.z = .3; (parent || st.root).add(e); if (spin) st.tickAdd(dt => { e.rotateY(dt * spin); }); return e;
}

/* ── 둥둥 떠다니기 ── */
export function drift(st, p, { a = .03, s = 1, r = .12, k } = {}) { const o = p.o || p, b = o.position.clone(), q = o.rotation.clone(), f = k ?? (b.x * 7 + b.z * 3); o.userData.drift = 1; st.tickAdd((dt, t) => { if (!o.userData.drift) return; o.position.set(b.x + Math.sin(t * .31 * s + f) * a, b.y + Math.sin(t * .47 * s + f * 2) * a, b.z + Math.cos(t * .37 * s + f) * a); o.rotation.set(q.x + Math.sin(t * .23 * s + f) * r, q.y + Math.sin(t * .29 * s + f * 3) * r * 1.4, q.z + Math.cos(t * .26 * s + f) * r); }); return { b, q }; }
// 작은 소품 여럿을 한 덩어리로 묶어 띄운다
export function clutter(st, at, make, o) { const p = st.part(null, at); make(p); p.end(); drift(st, p, o); return p; }

/* ── 표지와 쪽지 ── */
export function pic(st, parent, W, Hh, draw, { px = 420, p, r, clear = false, basic = true, order = 1, live = false } = {}) {
  const c = canvas(Math.round(W * px), Math.round(Hh * px), draw), t = st.kit.keep(texOf(c)), m = st.kit.keep(new (basic ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial)({ map: t, transparent: clear, depthWrite: !clear, ...(basic ? { toneMapped: false } : { roughness: .85 }) })), me = new THREE.Mesh(st.kit.keep(new THREE.PlaneGeometry(W, Hh)), m); if (p) me.position.set(...p); if (r) me.rotation.set(...r); me.renderOrder = order; (parent?.o || parent || st.root).add(me); const x = c.getContext('2d'); return { me, m, x, t, redraw(f) { x.clearRect(0, 0, c.width, c.height); (f || draw)(x, c.width, c.height); t.needsUpdate = true; st.dirty = true; } };
}
export function memo(Q, W, Hh, { c = '#fff7d8', lines = 4, tape = '#3b78cf', title, o = {} } = {}) { Q.paint(W, Hh, (x, a, b) => { x.fillStyle = c; x.fillRect(0, 0, a, b); x.fillStyle = tape; x.fillRect(0, 0, a, b * .15); if (title) text(x, title, a / 2, b * .3, b * .15, { font: FONT.sans, color: '#2a3550', weight: 700 }); x.fillStyle = '#7d879b'; for (let i = 0; i < lines; i++) x.fillRect(a * .12, b * ((title ? .45 : .28) + i * .125), a * (.76 - (i * 7 % 3) * .13), b * .045); }, { px: 620, ao: false, ...o }); }
export function tag(Q, s, W, Hh, p, { bg = css(P.navy), c = '#fff', r, font = FONT.sans, k = .62, m = 'decal' } = {}) { Q.paint(W, Hh, (x, w, h) => { x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, h, h * .2); x.fill(); text(x, s, w / 2, h * .54, h * k, { font, color: c, weight: 700, max: w * .92 }); }, { p, r, px: 620, ao: false, m: m === 'decal' ? 'decalA' : m }); }

/* ── 정거장 모형 (자세 맞추기와 표지) ── */
export function stationModel(Q, s = 1, tint) {
  const c = k => tint ?? k; Q.pose(null, null, Q => { Q.cyl(.07, .07, .62, { m: 'satin', c: c(P.hull), r: [0, 0, A], seg: 18 }); Q.cyl(.085, .085, .1, { m: 'satin', c: c(P.orange), r: [0, 0, A], p: [.1, 0, 0], seg: 18 }); Q.cyl(.03, .1, .13, { m: 'satin', c: c(P.red), r: [0, 0, -A], p: [.37, 0, 0], seg: 18 }); Q.cyl(.05, .05, .2, { m: 'satin', c: c(P.hullD), p: [-.16, .14, 0], seg: 14 }); Q.lathe([[0, 0], [.06, .012], [.11, .05], [.1, .052], [.05, .02], [0, .012]], { m: 'satin', c: c(P.yellow), p: [-.16, .24, 0], seg: 20 }); for (const k of [-1, 1]) { Q.box(.03, .03, .16, { m: 'satin', c: c(P.grey), p: [-.04, 0, k * .14], b: .004 }); Q.box(.18, .012, .24, { m: 'satin', c: c(P.blue), p: [-.04, 0, k * .32], b: .003 }); } Q.ball(.055, { m: 'satin', c: c(P.green), p: [.1, 0, .1], seg: 14, seg2: 10 }); }, s);
}
export function emblem(x, k, s, color = '#fff') { // 가운데 (0,0), 크기 s
  x.save(); x.scale(s / 100, s / 100); x.fillStyle = x.strokeStyle = color; x.lineWidth = 7; x.lineCap = x.lineJoin = 'round'; const L = (...p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); }, O = (a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); };
  if (k === 'star') { x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 17 : 42, a = i * Math.PI / 5 - A; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); }
  if (k === 'captain') { O(0, 0, 34); x.stroke(); L([-24, 24], [0, -14], [24, 24]); x.stroke(); O(0, -22, 5); x.fill(); }
  if (k === 'garden') { L([0, 40], [0, -6]); x.stroke(); for (const q of [-1, 1]) { x.beginPath(); x.moveTo(0, 2); x.bezierCurveTo(q * 10, -34, q * 44, -30, q * 40, -18); x.bezierCurveTo(q * 36, 4, q * 10, 8, 0, 2); x.fill(); } }
  if (k === 'engine') { x.lineWidth = 15; O(0, 0, 21); x.stroke(); for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * TAU / 8); x.fillRect(-7, -42, 14, 16); x.restore(); } }
  if (k === 'doctor') { x.fillRect(-12, -38, 24, 76); x.fillRect(-38, -12, 76, 24); }
  if (k === 'up') { L([0, 40], [0, -34]); x.lineWidth = 12; x.stroke(); L([-28, -8], [0, -38], [28, -8]); x.stroke(); }
  x.restore();
}
export const JOB = ['captain', 'garden', 'engine', 'doctor'];

/* ── 콩: 둥근 도우미 로봇 ── */
export function kong(st, p, yaw = 0, s = 1, { on = true } = {}) {
  const g = st.part(null, p, [0, yaw, 0]); g.ball(.16, { m: 'satin', c: P.hull, seg: 26, seg2: 18 }); g.torus(.134, .012, { m: 'satin', c: P.green, p: [0, 0, .094], seg: 34, rs: 6 }); g.add(new THREE.SphereGeometry(.163, 22, 12, 0, TAU, 0, .95), { m: 'glow', c: 0x14213c, r: [A, 0, 0], s: [1, 1, .99] }); for (const k of [-1, 1]) { g.cyl(.035, .042, .035, { m: 'satin', c: P.green, r: [0, 0, A], p: [k * .165, 0, 0], seg: 16 }); g.tube([[k * .16, -.03, 0], [k * .22, -.08, .05], [k * .19, -.12, .12]], .011, { m: 'satin', c: P.grey, seg: 10, rs: 6 }); g.ball(.021, { m: 'satin', c: P.orange, p: [k * .19, -.12, .125], seg: 12, seg2: 8 }); } g.cyl(.004, .004, .08, { m: 'satin', c: P.grey, p: [0, .19, 0], seg: 6, b: 0 }); for (const k of [-1, 1]) g.ball(.022, { m: 'satin', c: P.green, p: [k * .024, .236, 0], s: [1.2, .55, .9], r: [0, 0, k * .5], seg: 10, seg2: 6 }); g.end();
  const f = st.part(g, [0, .0, .163]); for (const k of [-1, 1]) f.ball(.021, { m: 'glow', c: 0x9ff5df, p: [k * .052, .02, -.014], s: [1, 1.35, .3], seg: 14, seg2: 8 }); f.tube([[-.03, -.032, -.01], [0, -.045, -.004], [.03, -.032, -.01]], .0045, { m: 'glow', c: 0x9ff5df, seg: 10, rs: 5 }); f.end(); f.o.visible = on; g.o.scale.setScalar(s); let bl = 2; st.tickAdd(dt => { bl -= dt; f.o.scale.y = bl < .12 ? .15 : 1; if (bl < 0) bl = 2 + Math.random() * 3; });
  return { g, o: g.o, f, face(v) { f.o.visible = v; st.dirty = true; }, spin() { sfx.robot(); const y = g.o.rotation.y; g.o.userData.drift = 0; return tween(.9, t => { g.o.rotation.y = y + t * TAU; st.dirty = true; }, ease.io).then(() => { g.o.userData.drift = 1; }); } };
}
/* ── 물곰 인형 ── */
export function tardi(st, p, r = [0, 0, 0], s = 1) {
  const g = st.part(null, p, r), f = { m: 'matte', c: 0xe7a6a0 }, d = { m: 'matte', c: 0xd1847f }; for (let i = 0; i < 4; i++) { g.ball(.05, { ...f, s: [1.05, 1 - Math.abs(i - 1.4) * .07, .82], p: [0, 0, .05 - i * .042], seg: 16, seg2: 10 }); for (const k of [-1, 1]) { g.ball(.018, { ...f, s: [1, 1.5, 1], p: [k * .038, -.043, .052 - i * .04], seg: 10, seg2: 7 }); g.ball(.008, { ...d, p: [k * .04, -.068, .056 - i * .04], seg: 8, seg2: 5 }); } } g.ball(.043, { ...f, p: [0, .006, .088], seg: 16, seg2: 10 }); g.cyl(.017, .021, .022, { ...d, r: [A, 0, 0], p: [0, -.004, .131], seg: 14 }); g.disc(.0085, { m: 'glow', c: 0x4a2a34, p: [0, -.004, .1425] }); for (const k of [-1, 1]) { g.ball(.0062, { m: 'glow', c: 0x24182a, p: [k * .022, .024, .121], seg: 8, seg2: 6 }); g.disc(.007, { m: 'matte', c: 0xf7c4bd, p: [k * .032, .006, .1195], r: [0, k * .7, 0], seg: 10 }); } g.end(); g.o.scale.setScalar(s); drift(st, g, { a: .025, r: .22 });
  return { o: g.o, act() { sfx.bubble(); const y0 = g.o.rotation.y; g.o.userData.drift = 0; tween(1.1, u => { g.o.rotation.y = y0 + u * TAU; g.o.rotation.z = Math.sin(u * TAU) * .5; st.dirty = true; }, ease.io).then(() => { g.o.userData.drift = 1; }); } };
}
export const hideBear = (st, t, e = {}) => st.hidden('tardi', t.o, { f: null, size: [.17 , .17, .24], c: [0, -.01, .02], act: () => t.act(), ...e });
export const pics = {};
export { G, FONT, text, canvas, texOf, TAU, rng, THREE, lerp };
