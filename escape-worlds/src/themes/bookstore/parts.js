// 고서점에 두루 쓰는 물건: 책 무더기, 책장, 비 오는 창, 사다리, 고양이, 아이의 그림
import { G, FONT, canvas, texOf, text, speckle, mat4 } from '../../core/kit.js';
import { THREE } from '../../stage/stage.js';
import { rng, TAU, tween, ease } from '../../core/util.js';
import { sfx } from '../../core/audio.js';

const A = Math.PI / 2;
export const B = { pine: 0x24584f, pineD: 0x173d38, sage: 0x7fa79a, ink: 0x2b3c66, inkD: 0x1a2442, coral: 0xe2654c, wine: 0x8f3145, brass: 0xd6a35c, brassD: 0x9c6e38, oak: 0x9a6b4c, oakD: 0x6b4636, steel: 0xaab4c0, iron: 0x3b414c, paper: 0xe8ecf2, plum: 0x5a3a5e, sky: 0x9db7cc };
export const SPINE = [0x8f3145, 0x2f5f78, 0x2f6a58, 0x6a4a78, 0xc65a48, 0x36406e, 0xa8b4bf, 0x7a4a3a, 0x4a7d8c, 0xb8485a, 0x51608c, 0x3a4c48];

/* ── 책을 가볍게 많이: 책 한 권에 네 면만 쓰고, 한 덩어리로 묶는다 ── */
function spineArt(K) {
  if (K._sp) return K._sp; const W = 40, H = 200, R = rng(41); K._white = { u: 5 / 2048, v: 1 - 5 / 2048 };
  return K._sp = Array.from({ length: 14 }, (_, i) => K.paint(W, H, x => {
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#8c8c8c'); g.addColorStop(.3, '#e2e2e2'); g.addColorStop(.62, '#d2d2d2'); g.addColorStop(1, '#828282'); x.fillStyle = g; x.fillRect(0, 0, W, H); const lt = 'rgba(255,255,255,.85)', dk = 'rgba(20,16,30,.5)', bar = (y, h, c) => { x.fillStyle = c; x.fillRect(0, y, W, h); };
    if (i % 7 === 0) { for (const y of [22, 30, 166, 174]) bar(y, 3, lt); bar(58, 44, dk); x.fillStyle = lt; for (let k = 0; k < 4; k++) x.fillRect(9 + (k % 2) * 3, 66 + k * 8, 20 - (k % 2) * 6, 3); }
    if (i % 7 === 1) { for (const y of [34, 72, 110, 148]) { bar(y, 6, 'rgba(255,255,255,.4)'); bar(y + 6, 3, dk); } x.fillStyle = lt; x.fillRect(12, 48, 16, 3); x.fillRect(12, 56, 16, 3); }
    if (i % 7 === 2) { bar(14, 26, lt); bar(150, 2, lt); x.fillStyle = lt; x.beginPath(); x.arc(W / 2, 172, 7, 0, 7); x.fill(); }
    if (i % 7 === 3) { x.fillStyle = lt; for (let k = 0; k < 6; k++) x.fillRect(W / 2 - 3, 40 + k * 14 + (R() * 4 | 0), 6, 9); bar(20, 2, lt); bar(178, 2, lt); }
    if (i % 7 === 4) { bar(0, 200, 'rgba(20,16,30,.16)'); bar(44, 70, 'rgba(255,255,255,.75)'); x.fillStyle = 'rgba(30,24,40,.8)'; for (let k = 0; k < 3; k++) x.fillRect(W / 2 - 3, 54 + k * 18, 6, 12); }
    if (i % 7 === 5) { for (let k = 0; k < 5; k++) { x.fillStyle = lt; x.save(); x.translate(W / 2, 36 + k * 32); x.rotate(Math.PI / 4); x.fillRect(-5, -5, 10, 10); x.restore(); } }
    if (i % 7 === 6) { bar(10, 5, dk); bar(186, 5, dk); bar(88, 3, lt); bar(118, 3, lt); x.fillStyle = lt; x.fillRect(10, 98, 20, 4); x.fillRect(13, 107, 14, 3); }
  }));
}
export class Books {
  constructor(K) { this.K = K; this.sp = spineArt(K); this.p = []; this.n = []; this.u = []; this.c = []; this.ix = []; this.v = new THREE.Vector3(); this.q = new THREE.Vector3(); this.col = new THREE.Color(); this.seed = rng(77); }
  quad(M, pts, nor, uv, c0, c1) { const b = this.p.length / 3; this.q.set(...nor).transformDirection(M); pts.forEach((t, i) => { this.v.set(...t).applyMatrix4(M); this.p.push(this.v.x, this.v.y, this.v.z); this.n.push(this.q.x, this.q.y, this.q.z); this.u.push(uv[i][0], uv[i][1]); const k = t[3] ?? (t[1] > 0 ? c1 : c0); this.c.push(this.col.r * k, this.col.g * k, this.col.b * k); }); this.ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  // 가운데 아래 뒤가 원점. 책등은 +z
  book(M, w, h, d, c, k, back) {
    const r = this.sp[k ?? (this.seed() * this.sp.length | 0)], W = this.K._white, wu = [[W.u, W.v], [W.u, W.v], [W.u, W.v], [W.u, W.v]], x = w / 2; this.col.set(c);
    this.quad(M, [[-x, 0, d], [x, 0, d], [x, h, d], [-x, h, d]], [0, 0, 1], [[r.u0, r.v0], [r.u1, r.v0], [r.u1, r.v1], [r.u0, r.v1]], .62, 1);
    this.quad(M, [[x, 0, d], [x, 0, 0], [x, h, 0], [x, h, d]], [1, 0, 0], wu, .34, .62); this.quad(M, [[-x, 0, 0], [-x, 0, d], [-x, h, d], [-x, h, 0]], [-1, 0, 0], wu, .34, .62);
    if (back) { this.col.set(0xdfe4ea); this.quad(M, [[x, 0, 0], [-x, 0, 0], [-x, h, 0], [x, h, 0]], [0, 0, -1], wu, .5, .85); }
    this.col.set(0xdfe4ea); this.quad(M, [[-x * .9, h - .002, d * .97], [x * .9, h - .002, d * .97], [x * .9, h - .002, 0], [-x * .9, h - .002, 0]], [0, 1, 0], wu, .7, .72);
  }
  // 한 칸을 채운다. M은 칸 바닥 가운데
  row(M, W, maxH, { seed = 1, d = .17, colors = SPINE, fill = 1, lay = .12 } = {}) {
    const R = rng(seed * 131 + 7), m = new THREE.Matrix4(); let x = -W / 2 + .004; const end = -W / 2 + W * fill; while (x < end - .02) {
      if (R() < lay && x < end - .24) { let y = 0; const n = 2 + (R() * 3 | 0); for (let i = 0; i < n; i++) { const t = .024 + R() * .02, L = .18 + R() * .04; if (y + t > maxH * .8) break; m.compose(new THREE.Vector3(x + .11 + (R() - .5) * .012, y, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)), new THREE.Vector3(1, 1, 1)); this.flat(M.clone().multiply(m), L, t, d * (.9 + R() * .1), colors[R() * colors.length | 0], R() * 14 | 0); y += t + .001; } x += .235; continue; }
      const w = .02 + R() * R() * .032, h = Math.min(maxH * (.66 + R() * .3), .34), lean = R() < .05 ? .13 : 0; if (x + w > end) break; m.compose(new THREE.Vector3(x + w / 2 + lean * h * .5, 0, -.012 * R()), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, lean ? .13 : 0)), new THREE.Vector3(1, 1, 1)); this.book(M.clone().multiply(m), w, h, d * (.88 + R() * .12), colors[R() * colors.length | 0], R() * 14 | 0); x += w + .0015 + (lean ? h * .13 : 0);
    } return this;
  }
  // 눕힌 책 한 권
  flat(M, L, t, d, c, k) { const m = new THREE.Matrix4().compose(new THREE.Vector3(L / 2, t / 2, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, A)), new THREE.Vector3(1, 1, 1)); this.book(M.clone().multiply(m), t, L, d, c, k); const W = this.K._white, wu = [[W.u, W.v], [W.u, W.v], [W.u, W.v], [W.u, W.v]]; this.col.set(c); this.quad(M, [[-L / 2, t + .0008, d, .85], [L / 2, t + .0008, d, .85], [L / 2, t + .0008, 0, .7], [-L / 2, t + .0008, 0, .7]], [0, 1, 0], wu); }
  // 아무렇게나 쌓은 책 더미
  pile(M, n, seed = 1) { const R = rng(seed * 17 + 3); let y = 0; for (let i = 0; i < n; i++) { const t = .024 + R() * .026, L = .2 + R() * .07, d = .14 + R() * .04, m = new THREE.Matrix4().compose(new THREE.Vector3((R() - .5) * .03, y, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (R() - .5) * .5, 0)), new THREE.Vector3(1, 1, 1)); const mm = M.clone().multiply(m).multiply(new THREE.Matrix4().makeTranslation(0, 0, -d / 2)); this.flat(mm, L, t, d, SPINE[R() * SPINE.length | 0], R() * 14 | 0); const W = this.K._white; this.col.set(0xdfe4ea); this.quad(mm, [[-L / 2, .003, 0], [-L / 2, .003, d], [-L / 2, t - .003, d], [-L / 2, t - .003, 0]], [-1, 0, 0], Array(4).fill([W.u, W.v]), .6, .8); this.quad(mm, [[L / 2, 0, d], [L / 2, 0, 0], [L / 2, t, 0], [L / 2, t, d]], [1, 0, 0], Array(4).fill([W.u, W.v]), .6, .8); this.quad(mm, [[L / 2, .003, 0], [-L / 2, .003, 0], [-L / 2, t - .003, 0], [L / 2, t - .003, 0]], [0, 0, -1], Array(4).fill([W.u, W.v]), .6, .8); y += t; } return y; }
  end(S, noblock) { if (!this.p.length) return; const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3)); g.setIndex(new THREE.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.ix) : new Uint16Array(this.ix), 1)); g.computeBoundingBox(); S.items.push({ g, m: 'decal', occ: false, ao: false }); }
}
// 책장. 정면이 +z, 벽에 등을 댄다. rows=칸 바닥 높이들, 맨 끝은 위 판
export function bookcase(S, bk, { p, yaw, W, D = .26, rows, c = B.pine, c2 = B.pineD, seed = 1, skip = [], fill = 1, posts = true, top = true, m = 'satin', colors, base = true }) {
  S.pose(p, [0, yaw, 0], S => {
    const M = S.stack[S.stack.length - 1], H = rows[rows.length - 1]; if (posts) for (const k of [-1, 1]) S.box(.045, H, D, { m, c, p: [k * (W / 2 - .0225), H / 2, D / 2], b: .006 }); S.box(W, H, .02, { m, c: c2, p: [0, H / 2, .01], b: 0 });
    if (base) S.box(W, rows[0], D + .02, { m, c, p: [0, rows[0] / 2, D / 2], b: .006 }); rows.forEach((y, i) => { S.box(W - .04, .028, D, { m, c, p: [0, y, D / 2], b: .003 }); const h = rows[i + 1] - y - .05; if (i < rows.length - 1 && !skip.includes(i)) bk.row(M.clone().multiply(mat4([0, y + .0145, .03])), W - .1, h, { seed: seed * 13 + i, d: D - .08, fill, colors }); });
    if (top) { S.box(W + .02, .06, D + .05, { m, c, p: [0, H + .03, D / 2], b: .014 }); S.box(W + .05, .03, D + .09, { m, c, p: [0, H + .075, D / 2], b: .008 }); }
  });
}

/* ── 비 오는 창 ── */
const streaks = (n, len, a) => canvas(256, 512, (x, w, h) => { const R = rng(n); x.lineCap = 'round'; for (let i = 0; i < n; i++) { const X = R() * w, y = R() * h, L = len * (.5 + R()); x.strokeStyle = `rgba(226,238,255,${a * (.4 + R() * .6)})`; x.lineWidth = .8 + R() * 1.3; for (const o of [0, -h, h]) { x.beginPath(); x.moveTo(X, y + o); x.lineTo(X - L * .1, y + o + L); x.stroke(); } } });
export function rainPane(st, W, H, p, yaw, { back = .12, draw, power = 1, group } = {}) {
  const K = st.kit, mk = (c, o) => { const t = K.keep(texOf(c, o)); return t; }, g = K.keep(new THREE.PlaneGeometry(W, H)), at = (m, z, ord) => { const me = new THREE.Mesh(g, m); me.position.set(...p); me.rotation.y = yaw; me.translateZ(z); me.renderOrder = ord; (group || st.root).add(me); return me; };
  const sc = canvas(512, 512, (x, w) => (draw || street)(x, w)), bm = K.keep(new THREE.MeshBasicMaterial({ map: mk(sc), toneMapped: false })), bg = at(bm, -back, 0), L = [];
  for (const [n, l, a, r, v, z] of [[60, 34, .5, 1.6, 1.1, -back + .02], [34, 70, .55, 1, 1.7, -back + .05]]) { const t = mk(streaks(n, l, a), { repeat: true }); t.repeat.set(r * W / 1.4, r * H / 1.8); const m = K.keep(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, opacity: power })); L.push({ t, v, m, me: at(m, z, 1) }); }
  // 유리에 맺힌 물방울
  const dr = canvas(256, 256, (x, w) => { const R = rng(9); for (let i = 0; i < 90; i++) { const X = R() * w, Y = R() * w, r = 1 + R() * R() * 4.5; x.fillStyle = `rgba(225,238,250,${.16 + R() * .25})`; x.beginPath(); x.ellipse(X, Y, r, r * 1.25, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(X - r * .3, Y - r * .4, r * .28, 0, 7); x.fill(); } }), dm = K.keep(new THREE.MeshBasicMaterial({ map: mk(dr), transparent: true, depthWrite: false, toneMapped: false, opacity: .9 })), dp = at(dm, -.02, 2);
  st.tickAdd(dt => { for (const q of L) q.t.offset.y = (q.t.offset.y + dt * q.v) % 1; }); return { bg, bm, L, dp, rain(k) { L.forEach(q => { q.m.opacity = power * k; q.me.visible = k > .01; }); dm.opacity = .9 * k; dp.visible = k > .01; } };
}
export function rainWindow(st, S, W, H, p, yaw, { panes = [3, 3], frame = B.pine, sill = true, arch, ...o } = {}) {
  const R = rainPane(st, W, H, p, yaw, o); S.pose(p, [0, yaw, 0], S => { const f = { m: 'satin', c: frame }; for (const s of [-1, 1]) { S.box(.09, H + .16, .16, { ...f, p: [s * (W / 2 + .04), 0, -.02] }); S.box(W + .24, .09, .16, { ...f, p: [0, s * (H / 2 + .04), -.02] }); } for (let i = 1; i < panes[0]; i++) S.box(.028, H, .035, { ...f, p: [-W / 2 + W * i / panes[0], 0, 0], b: .004 }); for (let j = 1; j < panes[1]; j++) S.box(W, .028, .035, { ...f, p: [0, -H / 2 + H * j / panes[1], 0], b: .004 }); if (sill) S.box(W + .34, .045, .26, { ...f, p: [0, -H / 2 - .1, .06] }); }); return R;
}
// 창밖: 젖은 골목
export function street(x, w) {
  const g = x.createLinearGradient(0, 0, 0, w); g.addColorStop(0, '#8fa6ba'); g.addColorStop(.55, '#b4c5d2'); g.addColorStop(1, '#7f94a6'); x.fillStyle = g; x.fillRect(0, 0, w, w); const R = rng(8);
  const H = (px, pw, ph, c, r) => { x.fillStyle = c; x.fillRect(px, w * .78 - ph, pw, ph); x.fillStyle = r; x.beginPath(); x.moveTo(px - 8, w * .78 - ph); x.lineTo(px + pw / 2, w * .78 - ph - pw * .34); x.lineTo(px + pw + 8, w * .78 - ph); x.fill(); for (let i = 0; i < pw / 34 - 1; i++) for (let j = 0; j < ph / 46 - 1; j++) { x.fillStyle = R() > .72 ? '#ffd9a0' : 'rgba(40,58,78,.55)'; x.fillRect(px + 14 + i * 34, w * .78 - ph + 18 + j * 46, 16, 24); } };
  H(-20, 130, 210, '#8196a8', '#6a7f92'); H(360, 170, 250, '#7c90a4', '#64788c'); H(120, 110, 150, '#94a7b6', '#7a8fa2'); H(240, 130, 190, '#889cae', '#6e8396'); x.fillStyle = '#5f7386'; x.fillRect(0, w * .78, w, w * .22); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(214,228,240,${.1 + R() * .22})`; x.beginPath(); x.ellipse(R() * w, w * (.8 + R() * .19), 14 + R() * 46, 2 + R() * 4, 0, 0, 7); x.fill(); }
  x.fillStyle = '#3d4f60'; x.fillRect(w * .66, w * .3, 7, w * .5); x.beginPath(); x.arc(w * .667, w * .29, 15, 0, 7); x.fillStyle = '#ffe2ae'; x.fill(); x.globalAlpha = .25; x.beginPath(); x.arc(w * .667, w * .29, 44, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = '#d5573f'; x.beginPath(); x.arc(w * .3, w * .68, 26, Math.PI, 0); x.fill(); x.fillStyle = '#34465a'; x.fillRect(w * .3 - 9, w * .69, 18, 44);
}

/* ── 사다리 ── */
export function ladderModel(P, H, W = .44, c = B.oak) { for (const k of [-1, 1]) { P.box(.042, H, .06, { m: 'wood', c, p: [k * W / 2, H / 2, 0], b: .006 }); P.cyl(.045, .045, .03, { m: 'iron', c: B.iron, r: [0, 0, A], p: [k * (W / 2 + .03), .045, 0], seg: 16 }); P.tube([[k * W / 2, H - .04, 0], [k * W / 2, H + .07, -.02], [k * W / 2, H + .07, -.1], [k * W / 2, H + .01, -.115]], .011, { m: 'metal', c: B.brass, seg: 12 }); } const n = Math.floor((H - .2) / .27); for (let i = 0; i < n; i++) P.box(W - .02, .026, .085, { m: 'wood', c, p: [0, .24 + i * .27, .006], b: .005 }); }

/* ── 책방 고양이 ── */
export function cat(st, p, yaw = 0, s = 1, pose = 'loaf') {
  const g = st.part(null, p, [0, yaw, 0]); g.o.scale.setScalar(s); const f = { m: 'matte', c: 0x474c5c }, w = { m: 'matte', c: 0xeef1f6 }, d = { m: 'matte', c: 0x343846 };
  if (pose === 'sleep') { g.ball(.1, { ...f, s: [1.25, .62, 1], p: [0, .058, 0] }); g.tube([[-.1, .03, -.05], [-.13, .025, .04], [-.06, .024, .12], [.05, .026, .125], [.1, .03, .1]], .02, { ...d, seg: 24 }); g.ball(.05, { ...f, s: [1, .6, .8], p: [-.05, .03, .08] }); }
  if (pose === 'loaf') { g.ball(.085, { ...f, s: [1, .86, 1.45], p: [0, .066, -.03] }); g.ball(.05, { ...w, s: [1, .9, .7], p: [0, .05, .07] }); g.tube([[.05, .03, -.13], [.1, .025, -.08], [.11, .022, .02], [.085, .022, .08]], .017, { ...d, seg: 18 }); for (const k of [-1, 1]) g.ball(.022, { ...w, s: [1, .6, 1.4], p: [k * .035, .014, .085] }); }
  if (pose === 'sit') { g.lathe([[0, 0], [.075, .005], [.085, .05], [.07, .12], [.045, .18], [.03, .2], [0, .205]], { ...f, seg: 20 }); g.ball(.04, { ...w, s: [.9, 1.3, .6], p: [0, .12, .045] }); g.tube([[.05, .02, -.06], [.1, .018, 0], [.09, .018, .07], [.03, .018, .1]], .016, { ...d, seg: 18 }); for (const k of [-1, 1]) g.ball(.022, { ...w, s: [1, .7, 1.4], p: [k * .03, .014, .075] }); }
  g.end(); const hp = pose === 'sleep' ? [.075, .068, .072] : pose === 'sit' ? [0, .235, .028] : [0, .135, .085], h = st.part(g, hp, pose === 'sleep' ? [.2, .5, -.35] : null); h.ball(.054, { ...f, s: [1.08, .94, .95] }); h.ball(.026, { ...w, s: [1.15, .8, .8], p: [0, -.016, .037] }); h.ball(.006, { m: 'satin', c: 0xf08a8a, p: [0, -.006, .058] }); for (const k of [-1, 1]) { h.add(new THREE.ConeGeometry(.021, .042, 4), { ...f, p: [k * .032, .054, -.004], r: [0, k * .3, -k * .2] }); h.add(new THREE.ConeGeometry(.012, .026, 4), { m: 'satin', c: 0xe79aa0, p: [k * .031, .05, .007], r: [0, k * .3, -k * .2] }); } if (pose !== 'sit') for (const k of [-1, 1]) h.torus(.009, .0021, { m: 'glow', c: 0x15131c, p: [k * .022, .006, .048], arc: Math.PI, r: [-.15, k * .35, Math.PI], seg: 10, rs: 5 }); else for (const k of [-1, 1]) { h.ball(.0105, { m: 'satin', c: 0xffc866, p: [k * .021, .006, .0445] }); h.ball(.0062, { m: 'glow', c: 0x100d16, p: [k * .0215, .006, .0512], s: [.6, 1, .5] }); } h.torus(.04, .007, { m: 'satin', c: B.coral, p: [0, -.036, -.008], r: [A, 0, 0] }); h.ball(.009, { m: 'metal', c: B.brass, p: [0, -.047, .034] }); h.end();
  st.tickAdd((dt, t) => { g.o.scale.y = s * (1 + Math.sin(t * 1.7) * .018); }); return { o: g.o, h: h.o, act() { sfx.meow(); const r = h.o.rotation, a = r.x, b = r.z; tween(1.5, u => { const k = Math.sin(u * Math.PI); r.x = a - k * .32; r.z = b + Math.sin(u * TAU * 1.5) * k * .16; st.dirty = true; }, ease.lin); } };
}
export const hideCat = (st, c, e = {}) => st.hidden('cat', c.o, { f: null, pad: .03, act: () => c.act(), ...e });

/* ── 문양: 우산, 종이배, 달, 별, 고양이, 열쇠 ── */
export function emblem(x, k, s, color = '#fff') {
  x.save(); x.scale(s / 100, s / 100); x.fillStyle = x.strokeStyle = color; x.lineWidth = 7; x.lineCap = x.lineJoin = 'round'; const P = () => x.beginPath();
  if (k === 'umbrella') { P(); x.moveTo(-44, 2); x.bezierCurveTo(-40, -54, 40, -54, 44, 2); x.quadraticCurveTo(29, -13, 15, 2); x.quadraticCurveTo(0, -13, -15, 2); x.quadraticCurveTo(-29, -13, -44, 2); x.fill(); P(); x.moveTo(0, -40); x.lineTo(0, 32); x.quadraticCurveTo(0, 44, 11, 44); x.quadraticCurveTo(21, 43, 20, 32); x.stroke(); }
  if (k === 'boat') { P(); x.moveTo(-46, 8); x.lineTo(46, 8); x.lineTo(26, 36); x.lineTo(-26, 36); x.closePath(); x.fill(); P(); x.moveTo(-25, 3); x.lineTo(0, -40); x.lineTo(25, 3); x.closePath(); x.fill(); }
  if (k === 'moon') { P(); x.arc(0, 0, 40, .883, TAU - .883); x.arc(17, 0, 32, TAU - 1.305, 1.305, true); x.closePath(); x.fill(); }
  if (k === 'star') { P(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 18 : 44, a = i * TAU / 10; x.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } x.closePath(); x.fill(); }
  if (k === 'cat') { P(); x.moveTo(-34, -40); x.lineTo(-14, -26); x.lineTo(14, -26); x.lineTo(34, -40); x.quadraticCurveTo(42, 6, 28, 24); x.quadraticCurveTo(0, 44, -28, 24); x.quadraticCurveTo(-42, 6, -34, -40); x.fill(); }
  if (k === 'paw') { P(); x.ellipse(0, 16, 24, 20, 0, 0, 7); x.fill(); for (const [a, b] of [[-32, -8], [-12, -28], [12, -28], [32, -8]]) { P(); x.ellipse(a, b, 9, 12, a * .008, 0, 7); x.fill(); } }
  x.restore();
}

/* ── 아이의 그림: 비가 점점 그친다 ── */
export function kidRoom(x, w, h, { rain = 0, sun = 0, sky = '#a9c3dc', wall = '#dfe9f2' }) {
  x.fillStyle = '#eef2f7'; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.rect(w * .03, h * .04, w * .94, h * .92); x.clip(); const cr = (c, l = 6) => { x.strokeStyle = c; x.lineWidth = l; x.lineCap = x.lineJoin = 'round'; };
  // 색연필로 칠한 바탕
  const scrub = (c, X, Y, W, H, a = .55) => { x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.globalAlpha = a; cr(c, 11); const R = rng(X + Y + W); for (let i = -H; i < W; i += 10) { x.beginPath(); x.moveTo(X + i + R() * 6, Y + H); x.lineTo(X + i + H * .7 + R() * 8, Y); x.stroke(); } x.restore(); }; scrub(sky, 0, 0, w, h * .72, .6); scrub('#7c8fa8', 0, h * .72, w, h * .28, .5);
  const R = rng(4); if (rain) { cr('#3f6fb0', rain > 2 ? 5 : 3.4); const n = [0, 9, 30, 90][rain], L = [0, .035, .07, .15][rain]; for (let i = 0; i < n; i++) { const X = R() * w, Y = R() * h * .74; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - L * h * .22, Y + L * h); x.stroke(); } } if (rain) { x.fillStyle = 'rgba(80,130,196,.55)'; for (let i = 0; i < rain; i++) { x.beginPath(); x.ellipse(w * (.18 + i * .3), h * .88, w * (.05 + rain * .02), h * .03, 0, 0, 7); x.fill(); } }
  if (sun) { x.fillStyle = '#ff9d5c'; x.beginPath(); x.arc(w * .82, h * .2, h * .1, 0, 7); x.fill(); cr('#ff9d5c', 6); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; x.beginPath(); x.moveTo(w * .82 + Math.cos(a) * h * .13, h * .2 + Math.sin(a) * h * .13); x.lineTo(w * .82 + Math.cos(a) * h * .17, h * .2 + Math.sin(a) * h * .17); x.stroke(); }['#e2554a', '#f0894f', '#57a86b', '#4a86cc', '#7d5fb8'].forEach((c, i) => { cr(c, h * .024); x.beginPath(); x.arc(w * .36, h * .74, h * (.62 - i * .026), Math.PI, 0); x.stroke(); }); }
  // 책방
  x.fillStyle = '#2f6a5c'; x.fillRect(w * .5, h * .34, w * .38, h * .42); x.fillStyle = '#d9604a'; x.beginPath(); x.moveTo(w * .46, h * .36); x.lineTo(w * .69, h * .18); x.lineTo(w * .92, h * .36); x.fill(); x.fillStyle = sun ? '#cfe6f5' : '#ffdca0'; x.fillRect(w * .54, h * .43, w * .14, h * .16); x.fillStyle = '#8a4a34'; x.fillRect(w * .74, h * .47, w * .1, h * .29); cr('#22303c', 4); x.strokeRect(w * .54, h * .43, w * .14, h * .16); x.restore(); cr('#8fa0b4', 3); x.strokeRect(w * .03, h * .04, w * .94, h * .92);
}
export function kid(x, X, Y, s, { coat = '#f0c23c', arm = 0, big } = {}) { x.save(); x.translate(X, Y); x.scale(s, s); x.lineCap = 'round'; x.strokeStyle = '#2b3038'; x.lineWidth = 5; for (const k of [-1, 1]) { x.beginPath(); x.moveTo(k * 9, 0); x.lineTo(k * 10, 28); x.stroke(); } x.beginPath(); x.moveTo(-17, -40); x.lineTo(-28, arm ? -64 : -14); x.moveTo(17, -40); x.lineTo(28, arm ? -64 : -14); x.stroke(); x.fillStyle = coat; x.beginPath(); x.moveTo(-14, -50); x.lineTo(14, -50); x.lineTo(26, 4); x.lineTo(-26, 4); x.closePath(); x.fill(); x.fillStyle = '#f6d9c6'; x.beginPath(); x.arc(0, -68, 20, 0, 7); x.fill(); x.fillStyle = big ? '#cfd6de' : '#3b3340'; x.beginPath(); x.arc(0, -73, 21, Math.PI * .98, Math.PI * 2.02); x.fill(); x.fillStyle = '#22242c'; for (const k of [-1, 1]) { x.beginPath(); x.arc(k * 7, -66, 2.4, 0, 7); x.fill(); } x.strokeStyle = '#22242c'; x.lineWidth = 2.6; x.beginPath(); x.arc(0, -62, 7, .3, Math.PI - .3); x.stroke(); x.restore(); }
export const pics = {
  rain3(x, w, h) { kidRoom(x, w, h, { rain: 3, sky: '#7d93ad' }); kid(x, w * .3, h * .8, h / 440 * 1.05, { arm: 1 }); },
  rain2(x, w, h) { kidRoom(x, w, h, { rain: 2, sky: '#93abc4' }); const s = h / 440; kid(x, w * .26, h * .8, s); x.save(); x.translate(w * .4, h * .84); emblem(x, 'cat', 54 * s, '#4a5060'); x.restore(); x.save(); x.translate(w * .26, h * .5); emblem(x, 'umbrella', 150 * s, '#d9604a'); x.restore(); },
  rain1(x, w, h) { kidRoom(x, w, h, { rain: 1, sky: '#a9c0d6' }); const s = h / 440; kid(x, w * .18, h * .8, s); kid(x, w * .38, h * .8, s * 1.2, { coat: '#5d7fae', big: 1 }); x.save(); x.translate(w * .28, h * .88); emblem(x, 'boat', 60 * s, '#fff'); x.restore(); },
  rain0(x, w, h) { kidRoom(x, w, h, { sun: 1, sky: '#a7d4f0' }); const s = h / 440; kid(x, w * .28, h * .82, s * 1.05, { arm: 1 }); x.save(); x.translate(w * .43, h * .86); emblem(x, 'cat', 54 * s, '#4a5060'); x.restore(); }
};
// 벽이나 바닥에 놓인 그림 한 장 / 쪽지
export function sheet(P, k, w = .2, o = {}) { const h = w * .733; P.paint(w, h, x => { x.save(); x.scale(1, 1); pics[k](x, Math.round(w * 900), Math.round(h * 900)); x.restore(); }, { px: 900, ao: false, ...o }); }
export function memo(P, w, h, { c = '#e9edf4', lines = 4, head = '#c04a3a', o = {} } = {}) { P.paint(w, h, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = head; x.fillRect(W * .12, H * .1, W * .34, H * .045); x.fillStyle = '#5a6478'; for (let i = 0; i < lines; i++) x.fillRect(W * .12, H * (.24 + i * .62 / lines), W * (.52 + (i * 37 % 24) / 100), H * .032); }, { px: 520, ao: false, ...o }); }
export const stones = (K, name, { a = '#cfd8da', b = '#3f6f6c', n = 8, rough = .35, gap = '#7f9296' } = {}) => K.mat(name, { roughness: rough, map: K.keep(texOf(canvas(1024, 1024, (x, w) => { x.fillStyle = gap; x.fillRect(0, 0, w, w); const s = w / n, R = rng(6); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); x.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '0,10,20'},${R() * .1})`; x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); } speckle(x, w, w, 2500, ['#fff', '#123'], 1.6, 3, .09); }), { repeat: true })) });
export const plaster = (K, name, base, seed = 3) => K.mat(name, { roughness: .95, map: K.keep(texOf(canvas(512, 512, (x, w) => { x.fillStyle = base; x.fillRect(0, 0, w, w); const R = rng(seed); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '10,20,40'},${.012 + R() * .03})`; const a = R() * w, b = R() * w, p = 30 + R() * 90, q = 18 + R() * 50, r = R() * 3; for (const i of [-w, 0, w]) for (const j of [-w, 0, w]) { x.beginPath(); x.ellipse(a + i, b + j, p, q, r, 0, 7); x.fill(); } } speckle(x, w, w, 1600, ['#fff', '#234'], 1.3, seed, .08); }), { repeat: true })) });
// 갓등
export function lampShade(st, S, p, { c = B.coral, r = .15, len = .6, i = 4, dist = 4.5, light = 0xffd6ac, chain = true } = {}) { if (chain) S.cyl(.005, .005, len, { m: 'iron', c: B.iron, p: [p[0], p[1] + len / 2 + .1, p[2]], seg: 6 }); S.pose(p, null, S => { S.lathe([[.03, .14], [.05, .12], [r, 0], [r * .965, 0], [.045, .112], [.02, .13]], { m: 'satin', c, seg: 30 }); S.ball(.045, { m: 'glow', c: 0xfff6ea, p: [0, .03, 0] }); S.lathe([[.045, .1], [r * .95, .002]], { m: 'glow', c: 0xf6c9a2, seg: 30 }); S.cyl(.02, .03, .05, { m: 'metal', c: B.brass, p: [0, .15, 0], seg: 14 }); }); st.kit.halo(st.root, [p[0], p[1], p[2]], light, .7, .5); return st.lamp(light, i, [p[0], p[1] - .25, p[2]], dist); }
export { A };

// 비 오는 하늘 (천창)
export function clouds(x, w) { const g = x.createLinearGradient(0, 0, 0, w); g.addColorStop(0, '#a5b9ca'); g.addColorStop(1, '#c6d5e0'); x.fillStyle = g; x.fillRect(0, 0, w, w); const R = rng(12); for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(${R() > .5 ? '225,234,242' : '120,140,160'},${.08 + R() * .14})`; x.beginPath(); x.ellipse(R() * w, R() * w, 50 + R() * 110, 24 + R() * 40, 0, 0, 7); x.fill(); } }
