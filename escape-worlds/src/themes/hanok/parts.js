// 사라진 한옥에 두루 쓰는 것: 기둥과 들보, 창호, 기와, 장독, 초롱, 식구들의 그림자, 복두꺼비, 달밤
import { G, FONT, canvas, texOf, text, speckle } from '../../core/kit.js';
import { THREE } from '../../stage/stage.js';
import { rng, TAU, tween, ease } from '../../core/util.js';
import { sfx } from '../../core/audio.js';

export const A = Math.PI / 2;
export const N = { wood: 0x7a4a38, woodD: 0x4a2f2a, woodL: 0xb07a50, paper: 0xe6ebf0, lit: 0xffd79a, red: 0xb5402f, green: 0x3a8c7a, greenD: 0x245a52, blue: 0x2f62a8, yellow: 0xe3ab3c, black: 0x23242e, plaster: 0xc4d2dc, onggi: 0x6a3c30, onggiD: 0x43261f, tile: 0x4b5058, tileD: 0x33373f, stone: 0xa3a7ad, stoneD: 0x7c8088, gold: 0xe0b45e, pink: 0xdc7f92, jade: 0x8fc0b4, iron: 0x343a44, white: 0xeef2f5 };
export const FIVE = [0x2f62a8, 0xb5402f, 0xe3ab3c, 0xeef2f5, 0x2b2c38]; // 오방색
const w = c => ({ m: 'wood', c });

/* 그림 한 장을 따로 가진 판 */
export function pic(st, parent, W, H, draw, { px = 420, p, r, clear = false, basic = true, op = 1, order = 1, live = false } = {}) {
  const c = canvas(Math.round(W * px), Math.round(H * px), draw), t = st.kit.keep(texOf(c, live ? { mip: false } : {})), o = { map: t, transparent: clear || op < 1, opacity: op, depthWrite: !(clear || op < 1) };
  const m = st.kit.keep(basic ? new THREE.MeshBasicMaterial({ ...o, toneMapped: false }) : new THREE.MeshStandardMaterial({ ...o, roughness: .9 })), me = new THREE.Mesh(st.kit.keep(new THREE.PlaneGeometry(W, H)), m); if (p) me.position.set(...p); if (r) me.rotation.set(...r); me.renderOrder = clear ? order : 0; me.receiveShadow = !basic; (parent?.o || parent || st.root).add(me);
  return { me, m, t, c, redraw(f) { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); f(x, c.width, c.height); t.needsUpdate = true; st.dirty = true; } };
}

/* 집의 뼈대 */
export const post = (S, x, z, h, c = N.wood, r = .075, y = 0) => { S.box(r * 2, h, r * 2, { ...w(c), p: [x, y + h / 2, z], b: .008 }); };
export const beam = (S, L, p, yaw = 0, c = N.wood, h = .14, d = .13) => S.box(L, h, d, { ...w(c), p, r: [0, yaw, 0], b: .01 });
// 벽에 붙는 기둥과 가로대. gap은 문이 있는 곳
export function framed(S, L, H, p, yaw, { bays = 3, mid = .9, c = N.wood, gap } = {}) { S.pose(p, [0, yaw, 0], S => { for (let i = 0; i <= bays; i++) { const x = -L / 2 + L * i / bays; if (gap && x > gap[0] + .02 && x < gap[1] - .02) continue; S.box(.13, H, .1, { ...w(c), p: [x, H / 2, .03], b: .006 }); } const seg = gap ? [[-L / 2, gap[0]], [gap[1], L / 2]] : [[-L / 2, L / 2]]; for (const [a, b] of seg) if (b - a > .05) for (const y of [.06, mid]) S.box(b - a, .1, .08, { ...w(c), p: [(a + b) / 2, y, .03], b: .006 }); S.box(L, .16, .12, { ...w(c), p: [0, H - .08, .04], b: .008 }); }); }
export function rafters(S, W, D, H, n = 8, c = N.wood, dir = 'x') { for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5; dir === 'x' ? S.cyl(.045, .045, D, { ...w(c), r: [A, 0, 0], p: [t * W, H - .05, 0], seg: 9, b: 0 }) : S.cyl(.045, .045, W, { ...w(c), r: [0, 0, A], p: [0, H - .05, t * D], seg: 9, b: 0 }); } }

/* 창호: 아래 가운데가 원점, 정면이 +z. 살 무늬 tti(띠살) jeong(정자살) yong(용자살) wan(완자살) */
export function changho(P, W, H, { pat = 'tti', c = N.wood, paper = N.paper, pm = 'matte', t = .04, back = true, bar = .012 } = {}) {
  const e = .045, f = w(c), iw = W - e * 2, ih = H - e * 2, B = (a, b, x, y) => P.box(a, b, .016, { ...f, p: [x, y, t * .2], b: 0 });
  for (const s of [-1, 1]) { P.box(e, H, t, { ...f, p: [s * (W - e) / 2, H / 2, 0], b: .004 }); P.box(W - e * 2, e, t, { ...f, p: [0, H / 2 + s * (H - e) / 2, 0], b: .004 }); }
  if (back) P.plane(iw, ih, { m: pm, c: paper, p: [0, H / 2, -.004], occ: false }); const V = n => { for (let i = 1; i < n; i++) B(bar, ih, -iw / 2 + iw * i / n, H / 2); }, X = ys => ys.forEach(y => B(iw, bar, 0, e + ih * y)), nv = Math.max(3, Math.round(iw / .075));
  if (pat === 'tti') { V(nv); X([.06, .1, .14, .43, .47, .5, .53, .57, .86, .9, .94]); }
  if (pat === 'jeong') { V(Math.max(2, Math.round(iw / .11))); const k = Math.max(2, Math.round(ih / .11)); X(Array.from({ length: k - 1 }, (_, i) => (i + 1) / k)); }
  if (pat === 'yong') { V(2); X([.36, .64]); }
  if (pat === 'wan') { const k = Math.max(2, Math.round(ih / .16)), sx = iw / 4; for (let j = 0; j < k; j++) { const y = e + ih * (j + .5) / k, h = ih / k; for (const [a, b] of [[-1.5, 0], [1.5, 0]]) B(bar, h, a * sx, y); B(sx * 1.5, bar, (j % 2 ? 1 : -1) * sx * .75, y); B(bar, h, 0, y); B(iw, bar, 0, y + h / 2); } }
}
// 문틀
export function jamb(S, W, H, p, yaw, c = N.woodD) { S.pose(p, [0, yaw, 0], S => { for (const s of [-1, 1]) S.box(.1, H + .1, .16, { ...w(c), p: [s * (W / 2 + .05), H / 2 + .02, .02], b: .006 }); S.box(W + .34, .12, .18, { ...w(c), p: [0, H + .06, .02], b: .008 }); S.box(W + .3, .06, .2, { ...w(c), p: [0, .03, .02], b: .006 }); }); }

/* 기와: 처마 하나. 원점은 처마 끝 가운데, 위로 갈수록 -z */
export function giwa(S, L, D, p, yaw, { rise = .55, step = .17, end = true } = {}) {
  const a = Math.atan2(rise, D), sl = Math.hypot(rise, D); S.pose(p, [0, yaw, 0], S => S.pose([0, 0, 0], [a, 0, 0], S => { S.box(L, .05, sl, { m: 'matte', c: N.tileD, p: [0, 0, -sl / 2], b: 0 }); const n = Math.round(L / step); for (let i = 0; i <= n; i++) { const x = -L / 2 + L * i / n; S.add(new THREE.CylinderGeometry(.042, .042, sl, 7, 1, true, -A, Math.PI), { m: 'matte', c: N.tile, r: [-A, 0, 0], p: [x, .022, -sl / 2], ao: false }); if (end) S.cyl(.046, .046, .02, { m: 'matte', c: 0x6a7078, r: [A, 0, 0], p: [x, .03, .005], seg: 12, b: 0, ao: false }); } }));
}
// 기와를 얹은 담장
export function damjang(S, L, H, p, yaw) { S.pose(p, [0, yaw, 0], S => { S.box(L, H, .3, { m: 'wall', c: 0xffffff, boxuv: .8, p: [0, H / 2, 0], b: 0 }); S.box(L, .3, .36, { m: 'matte', c: N.stoneD, p: [0, .15, 0], b: .02 }); }); for (const k of [0, Math.PI]) S.pose(p, [0, yaw + k, 0], S => giwa(S, L, .26, [0, H + .02, .28], 0, { rise: .17, step: .16 })); S.pose(p, [0, yaw, 0], S => S.box(L, .07, .12, { m: 'matte', c: N.tile, p: [0, H + .22, 0], b: .02 })); }

/* 장독 */
export function onggi(P, r, h, { c = N.onggi, open = true } = {}) { P.lathe([[0, 0], [r * .62, 0], [r * .78, h * .12], [r, h * .5], [r * .97, h * .72], [r * .74, h * .93], [r * .72, h * .95], [r * .8, h * .97], [r * .8, h], [r * .68, h], ...(open ? [[r * .66, h * .9]] : [[0, h]])], { m: 'satin', c, seg: 26 }); P.torus(r * .995, .006, { m: 'satin', c: N.onggiD, r: [A, 0, 0], p: [0, h * .6, 0], seg: 26, rs: 4 }); P.torus(r * .96, .006, { m: 'satin', c: N.onggiD, r: [A, 0, 0], p: [0, h * .74, 0], seg: 26, rs: 4 }); }
export function onggiLid(P, r) { P.lathe([[0, .062], [r * .22, .06], [r * .24, .045], [r * .8, .025], [r * .92, 0], [r * .84, 0], [0, .02]], { m: 'satin', c: N.onggi, seg: 26 }); P.ball(.022, { m: 'satin', c: N.onggiD, p: [0, .066, 0], s: [1, .8, 1], seg: 10 }); }

/* 청사초롱 */
export function chorong(P, on = true, s = 1) { P.pose(null, null, P => { const g = on ? 'glow' : 'satin'; P.lathe([[.072, .1], [.082, .06], [.082, .005]], { m: g, c: on ? 0xf0553c : 0x8a2f2a, seg: 20 }); P.lathe([[.082, 0], [.082, -.06], [.072, -.1]], { m: g, c: on ? 0x3f7fd0 : 0x28477a, seg: 20 }); for (const y of [.104, -.104]) P.cyl(.076, .076, .012, { ...w(N.woodD), p: [0, y, 0], seg: 20, b: .002 }); P.torus(.083, .004, { m: 'metal', c: N.gold, r: [A, 0, 0], p: [0, .002, 0], seg: 24, rs: 5 }); P.tube([[-.05, .11, 0], [0, .17, 0], [.05, .11, 0]], .004, { m: 'iron', c: N.iron, seg: 10, rs: 5 }); P.tube([[0, -.11, 0], [0, -.19, 0]], .008, { m: 'matte', c: N.red, seg: 2, rs: 6 }); }, s); }
export function hangLamp(st, S, p, len, { i = 3.4, dist = 4.2, c = 0xffc58a } = {}) { S.pose(p, null, S => chorong(S, true, 1.15)); S.cyl(.004, .004, len, { m: 'iron', c: N.iron, p: [p[0], p[1] + .19 + len / 2, p[2]], seg: 5, b: 0 }); st.kit.halo(st.root, p, c, .8, .42); return st.lamp(c, i, [p[0], p[1] - .05, p[2]], dist); }
export function candle(P, h = .11) { P.cyl(.015, .016, h, { m: 'matte', c: N.white, p: [0, h / 2, 0], seg: 14, b: .003 }); P.cyl(.0016, .0016, .014, { m: 'matte', c: N.black, p: [0, h + .006, 0], seg: 5, b: 0 }); }
export function flame(st, parent, p, s = 1) { const g = st.part(parent, p); g.lathe([[0, 0], [.008, .008], [.007, .02], [0, .042]], { m: 'glow', c: 0xffc05a, seg: 10 }); g.lathe([[0, .002], [.004, .008], [0, .022]], { m: 'glow', c: 0xfff4d8, seg: 8 }); g.end(); g.o.scale.setScalar(s); const h = st.kit.halo(g.o, [0, .02, 0], 0xffa850, .34, .6); st.tickAdd((dt, t) => { g.o.scale.y = s * (1 + Math.sin(t * 13) * .1 + Math.sin(t * 7.3) * .07); h.material.opacity = .5 + Math.sin(t * 9) * .08; }); return g; }

/* ── 식구들의 그림자. 발밑 가운데가 원점, 키 h ── */
export const FAM = ['gf', 'gm', 'fa', 'mo', 'yeon'], TALL = { gf: 1.52, gm: 1.2, fa: 1.62, mo: 1.36, yeon: .92 };
export function person(x, k, X, Y, h, col = '#2a1f2c') {
  x.save(); x.translate(X, Y); x.scale(h / 100, h / 100); x.fillStyle = x.strokeStyle = col; x.lineJoin = x.lineCap = 'round'; const P = (...a) => { x.beginPath(); a.forEach((q, i) => !i ? x.moveTo(...q) : q.length === 2 ? x.lineTo(...q) : q.length === 4 ? x.quadraticCurveTo(...q) : x.bezierCurveTo(...q)); x.closePath(); x.fill(); }, C = (a, b, r, r2 = r) => { x.beginPath(); x.ellipse(a, b, r, r2, 0, 0, 7); x.fill(); }, L = (l, ...a) => { x.lineWidth = l; x.beginPath(); a.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); };
  if (k === 'gf') { P([-15, 0], [-17, -30, -9, -70], [9, -70], [17, -30, 15, 0]); P([-9, -69], [-22, -52, -20, -34], [-12, -32], [-6, -50]); P([9, -69], [24, -56, 22, -40], [14, -36], [6, -50]); C(0, -78, 6.6, 8); P([-3, -72], [0, -60], [4, -72]); C(0, -85, 19, 2.6); P([-7.5, -85], [-6.5, -100], [6.500, -100], [7.5, -85]); L(1.6, [23, -40], [25, 0]); }
  if (k === 'gm') { P([-23, 0], [-26, -34, -8, -62], [10, -66], [24, -36, 23, 0]); P([-10, -74], [-20, -62, -17, -44], [6, -40], [14, -52], [12, -72]); C(-3, -87, 8.4, 9.4); C(8, -84, 6, 5); L(1.8, [2, -83], [17, -87]); C(-3, -97, 4, 2); }
  if (k === 'fa') { P([-16, 0], [-15, -40, -11, -76], [11, -76], [15, -40, 16, 0]); P([-10, -76], [-21, -58, -18, -36], [-11, -35], [-7, -56]); P([10, -76], [21, -58, 18, -36], [11, -35], [7, -56]); C(0, -86, 6.6, 8); C(0, -90, 7, 5.5); C(0, -97, 2.6, 3); }
  if (k === 'mo') { P([-25, 0], [-26, -34, -6, -66], [6, -66], [26, -34, 25, 0]); P([-9, -76], [-18, -66, -16, -50], [-4, -48], [4, -48], [16, -50], [18, -66, 9, -76]); C(0, -87, 7.4, 9); C(0, -92, 8, 6); C(-9.500, -83, 4.6, 4.2); L(1.6, [-16, -82], [-3, -84]); P([-2, -62], [-7, -34], [-3, -34], [0, -60]); }
  if (k === 'yeon') { P([-26, 0], [-27, -28, -8, -54], [8, -54], [27, -28, 26, 0]); P([-11, -66], [-26, -60, -27, -46], [-20, -42], [-9, -50], [9, -50], [20, -42], [27, -46], [26, -60, 11, -66]); C(0, -81, 13, 14); C(0, -88, 13.6, 10); P([9, -80], [21, -74, 16, -48], [11, -46], [12, -64, 5, -72]); P([9, -48], [20, -52], [18, -40], [13, -45], [8, -38]); }
  x.restore();
}
// 창호지에 비친 그림자: 가장자리를 여러 번 겹쳐 부드럽게
export function shade(x, k, X, Y, h, a = .8, sq = .8) { x.save(); x.translate(X, 0); x.scale(sq, 1); X = 0; for (const [o, t] of [[4, .12], [2, .2], [0, a]]) { x.globalAlpha = t; for (const [dx, dy] of o ? [[o, 0], [-o, 0], [0, o], [0, -o]] : [[0, 0]]) person(x, k, X + dx, Y + dy, h, '#3a1f26'); } x.restore(); }

/* ── 문양 ── */
export function emblem(x, k, s, color = '#fff') {
  x.save(); x.scale(s / 100, s / 100); x.fillStyle = x.strokeStyle = color; x.lineWidth = 6; x.lineCap = x.lineJoin = 'round'; const P = () => x.beginPath(), C = (a, b, r, r2 = r, t = 0) => { P(); x.ellipse(a, b, r, r2, t, 0, 7); x.fill(); };
  if (k === 'moon') { P(); x.arc(0, 0, 40, .883, TAU - .883); x.arc(17, 0, 32, TAU - 1.305, 1.305, true); x.closePath(); x.fill(); }
  if (k === 'full') C(0, 0, 38);
  if (k === 'plum') { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; C(Math.sin(a) * 23, -Math.cos(a) * 23, 17); } x.globalCompositeOperation = 'destination-out'; C(0, 0, 8); }
  if (k === 'crane') { P(); x.moveTo(-6, 6); x.quadraticCurveTo(-46, -8, -44, -40); x.quadraticCurveTo(-18, -34, 4, -8); x.quadraticCurveTo(22, -34, 44, -34); x.quadraticCurveTo(40, -2, 10, 10); x.closePath(); x.fill(); x.lineWidth = 6; P(); x.moveTo(4, 4); x.quadraticCurveTo(8, -26, 0, -38); x.stroke(); P(); x.moveTo(0, -40); x.lineTo(-14, -36); x.stroke(); x.lineWidth = 4; P(); x.moveTo(2, 8); x.lineTo(-4, 44); x.moveTo(6, 8); x.lineTo(8, 44); x.stroke(); }
  if (k === 'turtle') { P(); x.arc(0, 12, 32, Math.PI, 0); x.closePath(); x.fill(); C(39, 6, 10, 8); for (const a of [-20, 18]) x.fillRect(a - 6, 10, 13, 17); P(); x.moveTo(-30, 12); x.lineTo(-44, 20); x.stroke(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 3; P(); x.moveTo(-14, 10); x.lineTo(-8, -10); x.lineTo(8, -10); x.lineTo(14, 10); x.stroke(); }
  if (k === 'deer') { C(-4, 4, 24, 13); x.lineWidth = 6; P(); for (const a of [-20, -12, 6, 14]) { x.moveTo(a, 8); x.lineTo(a, 42); } x.stroke(); P(); x.moveTo(14, 0); x.lineTo(24, -20); x.lineWidth = 11; x.stroke(); C(29, -24, 10, 7, .3); x.lineWidth = 4; P(); x.moveTo(24, -28); x.lineTo(18, -46); x.moveTo(21, -37); x.lineTo(10, -42); x.moveTo(27, -29); x.lineTo(32, -47); x.moveTo(30, -38); x.lineTo(40, -42); x.stroke(); }
  if (k === 'pine') { for (const [a, b, r] of [[0, -30, 20], [-20, -12, 20], [20, -10, 20], [0, 2, 24]]) C(a, b, r, r * .55); x.fillRect(-4, 0, 8, 44); }
  if (k === 'cloud') { for (const [a, b, r] of [[-22, 6, 17], [0, -6, 22], [23, 6, 16]]) C(a, b, r); x.fillRect(-26, 6, 52, 17); }
  if (k === 'mount') { P(); x.moveTo(-46, 32); x.lineTo(-20, -14); x.lineTo(-6, 6); x.lineTo(14, -36); x.lineTo(46, 32); x.closePath(); x.fill(); }
  if (k === 'mush') { P(); x.moveTo(-36, 2); x.quadraticCurveTo(-30, -36, 0, -36); x.quadraticCurveTo(30, -36, 36, 2); x.quadraticCurveTo(0, 12, -36, 2); x.fill(); x.fillRect(-7, 4, 14, 38); }
  if (k === 'bamboo') { x.lineWidth = 8; P(); x.moveTo(0, 44); x.lineTo(0, 18); x.moveTo(0, 10); x.lineTo(0, -14); x.moveTo(0, -22); x.lineTo(0, -44); x.stroke(); for (const [a, b, t] of [[16, 6, -.5], [-16, -10, .5], [16, -28, -.5]]) C(a, b, 15, 5, t); }
  if (k === 'toad') { C(0, 14, 34, 24); C(0, -12, 26, 18); C(-16, -28, 9); C(16, -28, 9); for (const a of [-32, 32]) C(a, 30, 13, 8); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 4; P(); x.arc(0, -16, 15, .5, Math.PI - .5); x.stroke(); }
  if (k === 'lotus') { for (const a of [-1.05, -.52, 0, .52, 1.05]) { x.save(); x.translate(0, 26); x.rotate(a); P(); x.moveTo(0, 0); x.quadraticCurveTo(-17, -30, 0, -58); x.quadraticCurveTo(17, -30, 0, 0); x.fill(); x.restore(); } }
  x.restore();
}
export const stamp = (x, k, X, Y, s, c, rot = 0) => { const q = canvas(Math.ceil(s * 1.3), Math.ceil(s * 1.3), (y, W) => { y.translate(W / 2, W / 2); emblem(y, k, s, c); }); x.save(); x.translate(X, Y); x.rotate(rot); x.drawImage(q, -q.width / 2, -q.height / 2); x.restore(); };

/* ── 가족사진 ── */
export function photo(x, w, h, five, tint = '#c9d6e2') {
  x.fillStyle = '#eef3f7'; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.rect(w * .035, h * .045, w * .93, h * .91); x.clip(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, tint); g.addColorStop(1, '#8fa0b2'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#59687c'; x.beginPath(); x.moveTo(0, h * .2); x.quadraticCurveTo(w * .5, h * .06, w, h * .2); x.lineTo(w, h * .09); x.lineTo(0, h * .09); x.fill(); x.fillStyle = '#6d7c90'; for (let i = 0; i < 24; i++) x.fillRect(w * i / 24, h * .02, w * .012, h * .17); x.fillStyle = '#f2f5f8'; for (const a of [.1, .38, .66]) { x.fillRect(w * a, h * .26, w * .24, h * .42); x.strokeStyle = '#66758a'; x.lineWidth = w * .006; x.strokeRect(w * a, h * .26, w * .24, h * .42); for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(w * (a + .04 * i), h * .26); x.lineTo(w * (a + .04 * i), h * .68); x.stroke(); } } x.fillStyle = '#7d8c9e'; x.fillRect(0, h * .74, w, h * .3);
  const body = (k, X, H, c) => { person(x, k, w * X, h * .9, h * H, c); x.fillStyle = '#e9ded8'; const f = { gf: [0, .78, .055], gm: [-.03, .865, .07], fa: [0, .85, .06], mo: [0, .86, .062], yeon: [0, .79, .1] }[k]; x.beginPath(); x.ellipse(w * X + f[0] * h * H, h * .9 - f[1] * h * H, f[2] * h * H, f[2] * h * H * 1.15, 0, 0, 7); x.fill(); x.fillStyle = '#3a4252'; for (const s of [-1, 1]) { x.beginPath(); x.arc(w * X + f[0] * h * H + s * h * H * f[2] * .4, h * .9 - f[1] * h * H, h * .006, 0, 7); x.fill(); } x.strokeStyle = '#3a4252'; x.lineWidth = h * .006; x.beginPath(); x.arc(w * X + f[0] * h * H, h * .9 - (f[1] - f[2] * .25) * h * H, h * H * f[2] * .4, .4, 2.74); x.stroke(); };
  body('gm', .2, .5, '#5f7088'); body('gf', .37, .62, '#4a5a70'); body('fa', .64, .66, '#36455a'); body('mo', .83, .56, '#6f7f96'); if (five) body('yeon', .505, .37, '#c4524a'); else { x.fillStyle = 'rgba(40,52,70,.18)'; x.beginPath(); x.ellipse(w * .5, h * .905, w * .06, h * .014, 0, 0, 7); x.fill(); }
  x.restore();
}
export const pics = { four(x, w, h) { photo(x, w, h, false); }, five(x, w, h) { photo(x, w, h, true, '#f3dcc0'); } };

/* ── 달밤의 호수 ── */
export function lake(x, w, h, dawn, asp = 1, moon = .3) {
  const g = x.createLinearGradient(0, 0, 0, h * .6); if (dawn) { g.addColorStop(0, '#6fa4d8'); g.addColorStop(.6, '#f6c6b0'); g.addColorStop(1, '#ffe7b8'); } else { g.addColorStop(0, '#141d3c'); g.addColorStop(1, '#5f7ea6'); } x.fillStyle = g; x.fillRect(0, 0, w, h); const R = rng(31);
  if (!dawn) for (let i = 0; i < 150; i++) { x.fillStyle = `rgba(235,242,255,${.25 + R() * .6})`; x.fillRect(R() * w, R() * h * .42, 1.6, 1.6); } const mx = w * .5, my = h * (dawn ? .5 : moon), mr = h * .05; const q = x.createRadialGradient(mx, my, mr * .6, mx, my, mr * 5); q.addColorStop(0, dawn ? 'rgba(255,240,200,.9)' : 'rgba(230,240,255,.55)'); q.addColorStop(1, 'rgba(230,240,255,0)'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = dawn ? '#fff6dc' : '#f6f9ff'; x.beginPath(); x.ellipse(mx, my, mr * asp, mr, 0, 0, 7); x.fill();
  const ridge = (y, a, c, s) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 40; i++) x.lineTo(w * i / 40, h * (y + Math.sin(i / 40 * TAU * 2 + s) * a + Math.sin(i / 40 * TAU * 5 + s * 2) * a * .4)); x.lineTo(w, h); x.fill(); }; const C = dawn ? ['#a9b6d6', '#7f97b8', '#5d7f93'] : ['#3c5a88', '#2c4672', '#1f355c']; ridge(.49, .03, C[0], 1); ridge(.53, .022, C[1], 3); ridge(.565, .014, C[2], 5);
  const W = x.createLinearGradient(0, h * .58, 0, h); if (dawn) { W.addColorStop(0, '#ffe2bd'); W.addColorStop(1, '#6e9cc4'); } else { W.addColorStop(0, '#5b7eac'); W.addColorStop(1, '#16294e'); } x.fillStyle = W; x.fillRect(0, h * .59, w, h * .41); for (let i = 0; i < 90; i++) { const t = R(), y = h * (.6 + t * .38), c = R() < .55; x.fillStyle = `rgba(240,246,255,${(c ? .5 : .13) * (1 - t * .5)})`; x.fillRect(c ? mx + (R() - .5) * h * (.06 + t * .22) : R() * w, y, 10 + R() * 40 * (1 + t), 1.5 + t * 2.5); }
}
export function dome(st, draw = lake, { r = 13, h = 26, y = 3.2, turn = 0 } = {}) { const c = canvas(2048, 1024, (x, W, H) => { x.save(); for (const k of [0, 1]) { x.save(); x.translate(k * W / 2, 0); draw(x, W / 2, H, false, h / (Math.PI * r)); x.restore(); } x.restore(); }), t = st.kit.keep(texOf(c)), m = st.kit.keep(new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, toneMapped: false, fog: false })), me = new THREE.Mesh(st.kit.keep(new THREE.CylinderGeometry(r, r, h, 40, 1, true)), m); me.position.y = y; me.rotation.y = turn; st.root.add(me); return me; }
// 낮게 깔린 안개
export function mist(st, n, box, { c = 0xa9c4e6, op = .13, size = 2.4 } = {}) { const R = rng(17), L = Array.from({ length: n }, () => { const h = st.kit.halo(st.root, [box[0] + R() * (box[3] - box[0]), box[1] + R() * (box[4] - box[1]), box[2] + R() * (box[5] - box[2])], c, size * (.7 + R() * .7), op); h.userData.v = (.05 + R() * .08) * (R() > .5 ? 1 : -1); return h; }); st.tickAdd((dt, t) => { L.forEach((h, i) => { h.position.x += h.userData.v * dt; if (h.position.x > box[3]) h.position.x = box[0]; if (h.position.x < box[0]) h.position.x = box[3]; h.material.opacity = h.userData.op * (.7 + Math.sin(t * .5 + i * 2) * .3); }); }); return L; }

/* 복두꺼비 */
export function toad(st, p, yaw = 0, s = 1) {
  const g = st.part(null, p, [0, yaw, 0]), f = { m: 'satin', c: 0x5f8f6a }, d = { m: 'satin', c: 0x3f6b52 }, y = { m: 'satin', c: 0xe6d39a }; g.ball(.06, { ...f, s: [1.1, .72, 1.15], p: [0, .046, 0] }); g.ball(.05, { ...y, s: [1, .6, .9], p: [0, .036, .026] }); for (const k of [-1, 1]) { g.ball(.03, { ...f, s: [.8, .7, 1.3], p: [k * .058, .024, -.022] }); g.ball(.017, { ...d, s: [1.1, .5, 1.6], p: [k * .045, .009, .05] }); for (const [a, b, c] of [[.03, .083, -.02], [.045, .066, -.045], [.016, .088, -.045]]) g.ball(.0075, { ...d, p: [k * a, b, c], seg: 8, seg2: 6 }); } g.end();
  const h = st.part(g, [0, .07, .042]); h.ball(.042, { ...f, s: [1.15, .74, .9] }); for (const k of [-1, 1]) { h.ball(.0155, { ...f, p: [k * .027, .028, .004] }); h.ball(.0105, { m: 'satin', c: 0xf2b83c, p: [k * .029, .031, .0125] }); h.ball(.0052, { m: 'glow', c: 0x120d14, p: [k * .03, .032, .0215], s: [1.3, .8, .5] }); } h.tube([[-.036, -.004, .021], [-.02, -.011, .034], [0, -.012, .038], [.02, -.011, .034], [.036, -.004, .021]], .0022, { m: 'matte', c: 0x26402f, seg: 14, rs: 5 }); h.cyl(.013, .013, .004, { m: 'metal', c: N.gold, r: [A, 0, 0], p: [0, -.016, .04], seg: 14, b: 0 }); h.end(); g.o.scale.setScalar(s);
  st.tickAdd((dt, t) => { h.o.position.y = .07 + Math.sin(t * 2.1) * .0014; }); return { o: g.o, act() { sfx.croak(); const y0 = g.o.position.y; tween(.75, u => { g.o.position.y = y0 + Math.abs(Math.sin(u * Math.PI * 2)) * .07 * s; g.o.rotation.y = yaw + Math.sin(u * TAU) * .25; st.dirty = true; }, ease.lin); } };
}
export const hideToad = (st, t, e = {}) => st.hidden('toad', t.o, { f: null, pad: .03, act: () => t.act(), ...e });

/* 재질 */
export const hanji = (K, name, base, seed = 5, mark) => K.mat(name, { roughness: .95, map: K.keep(texOf(canvas(512, 512, (x, W) => { x.fillStyle = base; x.fillRect(0, 0, W, W); const R = rng(seed); x.lineWidth = 1; for (let i = 0; i < 240; i++) { x.strokeStyle = `rgba(${R() > .5 ? '255,255,255' : '40,60,90'},${.03 + R() * .08})`; const a = R() * W, b = R() * W, t = R() * 6; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(t) * 20, b + Math.sin(t) * 20, a + Math.cos(t + .6) * 44, b + Math.sin(t + .6) * 44); x.stroke(); } if (mark) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) stamp(x, mark[(i + j) % mark.length], (i + (j % 2 ? .75 : .25)) * 128, (j + .5) * 128, 40, mark.c || 'rgba(255,255,255,.35)'); speckle(x, W, W, 900, ['#fff', '#123'], 1.2, seed, .08); }), { repeat: true })) });
export const cobble = (K, name, { base = '#868b93', line = '#5b6469', n = 8 } = {}) => K.mat(name, { roughness: .95, map: K.keep(texOf(canvas(1024, 1024, (x, W) => { x.fillStyle = line; x.fillRect(0, 0, W, W); const R = rng(23), s = W / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = (i + .5 + (R() - .5) * .16) * s, Y = (j + .5 + (R() - .5) * .16) * s, a = R() * 3, rx = s * (.4 + R() * .07), ry = s * (.36 + R() * .08); x.save(); x.translate(X, Y); x.rotate(a * .2); x.fillStyle = base; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); x.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '0,10,30'},${.03 + R() * .12})`; x.fill(); x.restore(); } speckle(x, W, W, 5000, ['#fff', '#012', '#5b7a5e'], 2, 3, .16); }), { repeat: true })) });
export const soil = (K, name, base) => K.mat(name, { roughness: 1, map: K.keep(texOf(canvas(512, 512, (x, W) => { x.fillStyle = base; x.fillRect(0, 0, W, W); speckle(x, W, W, 5200, ['#fff', '#000', '#8894a4'], 2.4, 6, .16); }), { repeat: true })) });
export function memo(P, W, H, { c = '#e9eef4', lines = 5, head = '#b5402f', o = {} } = {}) { P.paint(W, H, (x, a, b) => { x.fillStyle = c; x.fillRect(0, 0, a, b); x.fillStyle = '#4a5468'; for (let i = 0; i < lines; i++) for (let j = 0; j < 6 - (i * 5 % 3); j++) x.fillRect(a * (.86 - i * .74 / lines), b * (.12 + j * .125), a * .06, b * .085); x.fillStyle = head; x.fillRect(a * .08, b * .8, a * .13, a * .13); }, { px: 560, ao: false, ...o }); }
export { G, FONT, text, canvas, texOf, TAU, rng };
