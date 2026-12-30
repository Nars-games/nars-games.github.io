// 공방에 두루 쓰는 물건: 벽·바닥, 시계, 문, 창, 등
import { G, FONT, canvas, texOf, text, speckle } from '../../core/kit.js';
import { THREE } from '../../stage/stage.js';
import { rng, TAU } from '../../core/util.js';

export const C = { walnut: 0x7a4a30, walnutD: 0x54301f, oak: 0xa87a52, oakD: 0x7e5637, brass: 0xd9a75a, brassD: 0xa87738, steel: 0xb9c2cb, iron: 0x4a505a, ironD: 0x2c3038, copper: 0xd07a52, wine: 0x8c2f3c, cream: 0xe9e6e0, ink: 0x1f1b22, green: 0x2f5a4c };

/* 벽과 바닥 */
export function wallpaper(kit, name, { base, lines, mark, w = 512 }) {
  const c = canvas(w, w, (x) => {
    x.fillStyle = base; x.fillRect(0, 0, w, w); const n = 4, s = w / n; for (let i = 0; i < n; i++) { x.fillStyle = lines; x.fillRect(i * s, 0, s / 2, w); }
    x.fillStyle = mark; x.strokeStyle = mark; x.lineWidth = 3; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const px = (i + (j % 2 ? .75 : .25)) * s, py = (j + .5) * s; x.save(); x.translate(px, py); x.globalAlpha = .8; for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(10, -10, 10, -26, 0, -34); x.bezierCurveTo(-10, -26, -10, -10, 0, 0); x.fill(); } x.beginPath(); x.arc(0, 0, 40, 0, 7); x.globalAlpha = .28; x.stroke(); x.restore(); }
    speckle(x, w, w, 1200, ['#000', '#fff'], 1.4, 3, .06);
  }); return kit.mat(name, { map: kit.keep(texOf(c, { repeat: true })), roughness: .95 });
}
export function planks(kit, name, { a, b, line = 'rgba(20,10,6,.55)', n = 6, herring = false, rough = .5 }) {
  const c = canvas(1024, 1024, (x, w) => {
    const R = rng(7), tile = (px, py, tw, th, k) => { x.save(); x.beginPath(); x.rect(px, py, tw, th); x.clip(); x.fillStyle = k > .5 ? a : b; x.fillRect(px, py, tw, th); x.globalAlpha = R() * .16; x.fillStyle = R() > .5 ? '#000' : '#fff'; x.fillRect(px, py, tw, th); x.globalAlpha = 1; for (let i = 0; i < 22; i++) { x.strokeStyle = `rgba(${R() > .5 ? '30,14,6' : '255,230,205'},${.05 + R() * .1})`; x.lineWidth = 1 + R() * 2; x.beginPath(); const h = tw < th, o = R(); if (h) { const q = px + o * tw; x.moveTo(q, py); x.bezierCurveTo(q + 5, py + th * .3, q - 5, py + th * .7, q, py + th); } else { const q = py + o * th; x.moveTo(px, q); x.bezierCurveTo(px + tw * .3, q + 5, px + tw * .7, q - 5, px + tw, q); } x.stroke(); } x.strokeStyle = line; x.lineWidth = 4; x.strokeRect(px, py, tw, th); x.restore(); };
    if (herring) { const s = w / 8; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const v = (i + j) % 2; for (let k = 0; k < 4; k++) v ? tile(i * s + k * s / 4, j * s, s / 4, s, R()) : tile(i * s, j * s + k * s / 4, s, s / 4, R()); } }
    else { const h = w / n; for (let j = 0; j < n; j++) { let px = -R() * 300; while (px < w) { const L = 300 + R() * 340; tile(px, j * h, L, h, R()); px += L; } } }
  }); return kit.mat(name, { map: kit.keep(texOf(c, { repeat: true })), roughness: rough });
}
export function bricks(kit, name, { a = '#7a4a42', b = '#5c3a3a', m = '#2b2426' } = {}) {
  const c = canvas(512, 512, (x, w) => { x.fillStyle = m; x.fillRect(0, 0, w, w); const R = rng(4), h = w / 8, L = w / 4; for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { x.fillStyle = R() > .5 ? a : b; const px = i * L + (j % 2) * L / 2; x.fillRect(px + 4, j * h + 4, L - 8, h - 8); x.fillStyle = `rgba(${R() > .5 ? '255,220,200' : '0,0,0'},${R() * .16})`; x.fillRect(px + 4, j * h + 4, L - 8, h - 8); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(px + 4, j * h + 4, L - 8, 4); } speckle(x, w, w, 2500, ['#000', '#fff'], 1.6, 8, .12); }); return kit.mat(name, { map: kit.keep(texOf(c, { repeat: true })), roughness: .95 });
}
export function stone(kit, name, { base = '#6d6a80', line = '#3c394c', n = 4 } = {}) {
  const c = canvas(512, 512, (x, w) => { x.fillStyle = line; x.fillRect(0, 0, w, w); const R = rng(9), h = w / n; for (let j = 0; j < n; j++) { const k = 3, L = w / k; for (let i = -1; i <= k; i++) { const px = i * L + (j % 2) * L / 2; x.fillStyle = base; x.fillRect(px + 3, j * h + 3, L - 6, h - 6); x.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '0,0,20'},${R() * .13})`; x.fillRect(px + 3, j * h + 3, L - 6, h - 6); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(px + 3, j * h + 3, L - 6, 3); } } speckle(x, w, w, 3500, ['#000', '#fff'], 2, 2, .11); }); return kit.mat(name, { map: kit.keep(texOf(c, { repeat: true })), roughness: .92 });
}
// 안쪽을 보는 벽. 구석 그늘을 위해 잘게 나눈다. hole=[가운데x, 아래y, 폭, 높이]
export function wall(S, L, H, p, yaw, { m = 'wall', c = 0xffffff, rep = .8, hole, y0 = 0 } = {}) {
  const pc = (x0, x1, a, b) => { const w = x1 - x0, h = b - a; if (w < .01 || h < .01) return; const g = G.plane(w, h, Math.ceil(w / .17), Math.ceil(h / .17)), uv = g.attributes.uv, P = g.attributes.position; g.translate((x0 + x1) / 2, (a + b) / 2, 0); for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) * rep, P.getY(i) * rep); S.add(g, { m, c, p, r: [0, yaw, 0], occ: false }); };
  if (!hole) pc(-L / 2, L / 2, y0, H); else { const [hx, hy, hw, hh] = hole; pc(-L / 2, hx - hw / 2, y0, H); pc(hx + hw / 2, L / 2, y0, H); pc(hx - hw / 2, hx + hw / 2, hy + hh, H); if (hy > y0) pc(hx - hw / 2, hx + hw / 2, y0, hy); }
}
export function floor(S, W, D, { m = 'floor', c = 0xffffff, rep = .5, y = 0, up = true, x = 0, z = 0 } = {}) { const g = G.plane(W, D, Math.ceil(W / .15), Math.ceil(D / .15)), uv = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) * rep, P.getY(i) * rep); S.add(g, { m, c, p: [x, y, z], r: [up ? -Math.PI / 2 : Math.PI / 2, 0, 0], occ: false }); }
// 보이지 않는 두께: 구석 그늘 계산에만 쓰는 벽 상자
export function shell(S, x0, z0, x1, z1, H) { const t = .3, b = (w, h, d, p) => S.items.push({ g: (() => { const g = new THREE.BoxGeometry(w, h, d); g.translate(...p); g.computeBoundingBox(); return g; })(), m: '_', occ: true, ao: false, ghost: 1 }); const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; b(w, t, d, [cx, -t / 2, cz]); b(w, t, d, [cx, H + t / 2, cz]); b(t, H, d, [x0 - t / 2, H / 2, cz]); b(t, H, d, [x1 + t / 2, H / 2, cz]); b(w, H, t, [cx, H / 2, z0 - t / 2]); b(w, H, t, [cx, H / 2, z1 + t / 2]); }
// 벽 아래 나무판
export function wainscot(S, L, p, yaw, { h = .95, c = C.walnut, gap, n } = {}) {
  S.pose(p, [0, yaw, 0], S => { const seg = gap ? [[-L / 2, gap[0]], [gap[1], L / 2]] : [[-L / 2, L / 2]]; for (const [a, b] of seg) { const w = b - a; if (w < .05) continue; const cx = (a + b) / 2, k = n || Math.max(1, Math.round(w / .52)), pw = w / k; S.box(w, h, .03, { m: 'wood', c, p: [cx, h / 2, .012], b: .002, grain: 1 }); S.box(w, .13, .055, { m: 'wood', c, p: [cx, .065, .028] }); S.box(w, .05, .07, { m: 'wood', c, p: [cx, h, .035] }); for (let i = 0; i < k; i++) S.box(pw - .13, h - .33, .022, { m: 'wood', c, p: [a + pw * (i + .5), h / 2 + .035, .034], b: .012, grain: 1 }); } });
}
export function cornice(S, L, y, p, yaw, c = C.walnutD) { S.pose(p, [0, yaw, 0], S => { S.box(L, .1, .1, { m: 'wood', c, p: [0, y - .05, .05], b: .02 }); S.box(L, .04, .15, { m: 'wood', c, p: [0, y - .02, .075], b: .01 }); }); }

/* 시계 문자판 */
const RO = ['Ⅻ', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ', 'Ⅹ', 'Ⅺ'];
export function face(x, s, { bg = '#f0eeea', ink = '#241d26', num = 'roman', ring = true, accent = '#8c2f3c', sub } = {}) {
  const c = s / 2; x.fillStyle = bg; x.fillRect(0, 0, s, s); const g = x.createRadialGradient(c, c * .8, 0, c, c, c); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(40,20,40,.18)'); x.fillStyle = g; x.fillRect(0, 0, s, s); x.save(); x.translate(c, c); x.strokeStyle = x.fillStyle = ink;
  if (ring) { x.lineWidth = s * .008; x.beginPath(); x.arc(0, 0, c * .93, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, c * .84, 0, 7); x.stroke(); }
  for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * TAU / 60); x.lineWidth = i % 5 ? s * .005 : s * .016; x.beginPath(); x.moveTo(0, -c * .93); x.lineTo(0, -c * .84); x.stroke(); x.restore(); }
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; if (num === 'dot') { x.beginPath(); x.arc(Math.sin(a) * c * .68, -Math.cos(a) * c * .68, c * (i % 3 ? .035 : .065), 0, 7); x.fill(); } else { x.font = `700 ${num === 'roman' ? s * .1 : s * .13}px ${num === 'roman' ? FONT.body : FONT.sans}, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(num === 'roman' ? RO[i] : String(i || 12), Math.sin(a) * c * .66, -Math.cos(a) * c * .66 + s * .008); } }
  if (accent) { x.fillStyle = accent; x.globalAlpha = .75; for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * TAU / 8); x.beginPath(); x.ellipse(0, -c * .2, c * .045, c * .13, 0, 0, 7); x.fill(); x.restore(); } x.globalAlpha = 1; } sub && sub(x, c); x.restore();
}
export function handShape(L, w, fancy = true) { const s = new THREE.Shape(); s.moveTo(-w * .5, -L * .16); s.lineTo(w * .5, -L * .16); s.lineTo(w * .45, L * .5); if (fancy) { s.quadraticCurveTo(w * 2, L * .62, w * .4, L * .78); } s.lineTo(0, L); if (fancy) { s.lineTo(-w * .4, L * .78); s.quadraticCurveTo(-w * 2, L * .62, -w * .45, L * .5); } else s.lineTo(-w * .45, L * .5); s.closePath(); return s; }
// 바늘 한 쌍을 물체로 만든다. v = 5분 단위 시각
export function hands(st, parent, r, z, v, c = 0x1a141d, m = 'matte') { const h = st.part(parent, [0, 0, z]), k = st.part(parent, [0, 0, z + .006]); h.ext(handShape(r * .5, r * .075), .004, { m, c, b: .001 }).end(); k.ext(handShape(r * .78, r * .05), .004, { m, c, b: .001 }).cyl(r * .06, r * .06, .012, { m: 'metal', c: C.brass, r: [Math.PI / 2, 0, 0] }).end(); h.o.rotation.z = -v * TAU / 144; k.o.rotation.z = -v * TAU / 12; return { h, k }; }
// 벽시계 몸통 (정면이 +z). shape: round | square | oct | drop
export function clockBody(P, r, { shape = 'round', c = C.walnut, m = 'wood', rim = C.brass, face: f = {}, d = .07, px = 300 } = {}) {
  const uv = P.k.paint(px, px, x => face(x, px, f)); const A = Math.PI / 2;
  if (shape === 'round') P.cyl(r * 1.16, r * 1.22, d, { m, c, r: [A, 0, 0], p: [0, 0, d / 2], seg: 40, b: .014 });
  else if (shape === 'oct') P.cyl(r * 1.3, r * 1.36, d, { m, c, r: [A, Math.PI / 8, 0], p: [0, 0, d / 2], seg: 8, b: .014 });
  else if (shape === 'square') P.box(r * 2.45, r * 2.45, d, { m, c, p: [0, 0, d / 2], b: .014 });
  else if (shape === 'drop') { P.cyl(r * 1.16, r * 1.22, d, { m, c, r: [A, 0, 0], p: [0, 0, d / 2], seg: 40, b: .014 }); P.box(r * 1.1, r * 1.5, d * .85, { m, c, p: [0, -r * 1.55, d * .42], b: .014 }); P.box(r * .7, r * .9, .004, { m: 'glow', c: 0x1a1420, p: [0, -r * 1.6, d * .85 + .002] }); P.cyl(r * .2, r * .2, .012, { m: 'metal', c: C.brass, r: [A, 0, 0], p: [0, -r * 1.75, d * .85 + .008] }); P.box(.006, r * .6, .006, { m: 'metal', c: C.brass, p: [0, -r * 1.45, d * .85 + .006] }); }
  P.disc(r, { m: 'decal', uv, p: [0, 0, d + .002], occ: false }); P.torus(r * 1.02, r * .055, { m: 'metal', c: rim, p: [0, 0, d + .004], seg: 40 });
}

/* 창과 눈 */
export function windowNight(st, S, W, H, p, yaw, { panes = [3, 4], frame = 0x3a2a2e, draw } = {}) {
  const c = canvas(512, 512, (x, w) => { const g = x.createLinearGradient(0, 0, 0, w); g.addColorStop(0, '#16264d'); g.addColorStop(.62, '#4d6796'); g.addColorStop(1, '#8ba3c4'); x.fillStyle = g; x.fillRect(0, 0, w, w); (draw || townNight)(x, w); }); const t = st.kit.keep(texOf(c)), m = st.kit.keep(new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), me = new THREE.Mesh(st.kit.keep(new THREE.PlaneGeometry(W, H)), m); me.position.set(...p); me.rotation.y = yaw; me.translateZ(-.12); st.root.add(me);
  S.pose(p, [0, yaw, 0], S => { const f = { m: 'wood', c: frame }; for (const s of [-1, 1]) { S.box(.09, H + .16, .16, { ...f, p: [s * (W / 2 + .04), 0, -.02] }); S.box(W + .24, .09, .16, { ...f, p: [0, s * (H / 2 + .04), -.02] }); } for (let i = 1; i < panes[0]; i++) S.box(.025, H, .03, { ...f, p: [-W / 2 + W * i / panes[0], 0, -.03] }); for (let j = 1; j < panes[1]; j++) S.box(W, .025, .03, { ...f, p: [0, -H / 2 + H * j / panes[1], -.03] }); S.box(W + .34, .045, .24, { ...f, p: [0, -H / 2 - .1, .05] }); });
  // 창밖의 눈
  const N = 90, g = st.kit.keep(new THREE.BufferGeometry()), a = new Float32Array(N * 3), R = rng(3); for (let i = 0; i < N; i++) { a[i * 3] = (R() - .5) * W; a[i * 3 + 1] = (R() - .5) * H; a[i * 3 + 2] = -.115 + R() * .05; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const pm = st.kit.keep(new THREE.PointsMaterial({ color: 0xffffff, size: .02, map: st.kit.haloT, transparent: true, depthWrite: false, opacity: .95, toneMapped: false })), pt = new THREE.Points(g, pm); pt.position.set(...p); pt.rotation.y = yaw; pt.frustumCulled = false; st.root.add(pt);
  st.tickAdd((dt, tt) => { for (let i = 0; i < N; i++) { a[i * 3 + 1] -= dt * (.09 + (i % 7) * .012); a[i * 3] += Math.sin(tt * .7 + i) * dt * .02; if (a[i * 3 + 1] < -H / 2) a[i * 3 + 1] = H / 2; } g.attributes.position.needsUpdate = true; }); return me;
}
function townNight(x, w) {
  const R = rng(12); x.fillStyle = '#eef3ff'; x.beginPath(); x.arc(w * .72, w * .2, 26, 0, 7); x.fill(); x.globalAlpha = .16; x.beginPath(); x.arc(w * .72, w * .2, 58, 0, 7); x.fill(); x.globalAlpha = 1;
  x.fillStyle = '#3a5080'; x.beginPath(); x.moveTo(0, w * .62); x.bezierCurveTo(w * .2, w * .42, w * .34, w * .56, w * .5, w * .52); x.bezierCurveTo(w * .7, w * .46, w * .84, w * .4, w, w * .56); x.lineTo(w, w); x.lineTo(0, w); x.fill(); x.fillStyle = '#c9d6ee'; x.beginPath(); x.moveTo(0, w * .8); x.bezierCurveTo(w * .3, w * .7, w * .6, w * .8, w, w * .72); x.lineTo(w, w); x.lineTo(0, w); x.fill();
  const house = (px, py, bw, bh, c) => { x.fillStyle = c; x.fillRect(px, py, bw, bh); x.fillStyle = '#f2f6ff'; x.beginPath(); x.moveTo(px - 7, py + 3); x.lineTo(px + bw * .22, py - bw * .5); x.lineTo(px + bw * .78, py - bw * .5); x.lineTo(px + bw + 7, py + 3); x.closePath(); x.fill(); x.fillStyle = c; x.fillRect(px + bw * .66, py - bw * .72, bw * .13, bw * .34); x.fillStyle = '#ffcf86'; const n = Math.max(1, Math.floor(bw / 26)); for (let i = 0; i < n; i++) if (R() > .25) x.fillRect(px + 9 + i * 25, py + 13, 11, 14); };
  for (const [a, y, s, c] of [[.03, .68, 44, '#2d3f68'], [.16, .655, 36, '#33466f'], [.29, .69, 50, '#293a62'], [.46, .66, 40, '#33466f'], [.6, .685, 46, '#2d3f68'], [.77, .64, 40, '#33466f'], [.9, .665, 44, '#293a62']]) house(a * w, y * w, s, 46, c); for (const [a, y, s, c] of [[.08, .79, 72, '#22305a'], [.36, .81, 84, '#1f2c52'], [.68, .78, 76, '#22305a']]) house(a * w, y * w, s, 70, c);
  x.fillStyle = '#e4ecfa'; x.beginPath(); x.moveTo(0, w * .92); x.quadraticCurveTo(w * .5, w * .87, w, w * .93); x.lineTo(w, w); x.lineTo(0, w); x.fill();
}

/* 문 */
export function door(P, W, H, { c = C.walnut, inset = C.walnutD, m = 'wood', rows = [.42, .32], t = .055 } = {}) { P.box(W, H, t, { m, c, p: [0, H / 2, 0], b: .006, grain: 1 }); let y = .13; for (const k of rows) { const h = H * k; for (const s of [-1, 1]) { P.box(W * .36, h, .02, { m, c: inset, p: [s * W * .22, y + h / 2, t / 2], b: .009, grain: 1 }); P.box(W * .28, h - .08, .02, { m, c, p: [s * W * .22, y + h / 2, t / 2 + .008], b: .009, grain: 1 }); } y += h + .09; } }
export function frame(S, W, H, p, yaw, c = C.walnutD) { S.pose(p, [0, yaw, 0], S => { for (const s of [-1, 1]) S.box(.13, H + .06, .15, { m: 'wood', c, p: [s * (W / 2 + .065), H / 2 + .03, .03] }); S.box(W + .36, .16, .17, { m: 'wood', c, p: [0, H + .09, .035] }); S.box(W + .46, .045, .22, { m: 'wood', c, p: [0, H + .19, .045] }); }); }

// 문틈으로 보이는 다음 방
export function beyond(st, w, h, p, yaw, { wall = '#2f5f58', dark = '#16302f', floor = '#6b4a38', glow = '#ffdcae', motif }) {
  const c = canvas(256, 512, (x, W, H) => { const g = x.createRadialGradient(W * .5, H * .4, 10, W * .5, H * .46, H * .56); g.addColorStop(0, wall); g.addColorStop(1, dark); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = floor; x.beginPath(); x.moveTo(W * .2, H * .74); x.lineTo(W * .8, H * .74); x.lineTo(W, H); x.lineTo(0, H); x.fill(); x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W * .2, H * .14); x.lineTo(W * .2, H * .74); x.lineTo(0, H); x.fill(); x.beginPath(); x.moveTo(W, 0); x.lineTo(W * .8, H * .14); x.lineTo(W * .8, H * .74); x.lineTo(W, H); x.fill(); x.save(); x.translate(W / 2, H * .5); motif && motif(x); x.restore(); const l = x.createRadialGradient(W / 2, H * .2, 0, W / 2, H * .2, W * .62); l.addColorStop(0, glow); l.addColorStop(.12, glow); l.addColorStop(1, 'rgba(255,220,180,0)'); x.globalAlpha = .75; x.fillStyle = l; x.fillRect(0, 0, W, H); x.globalAlpha = 1; const v = x.createLinearGradient(0, H * .8, 0, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = v; x.fillRect(0, 0, W, H); });
  const m = new THREE.Mesh(st.kit.keep(new THREE.PlaneGeometry(w, h)), st.kit.keep(new THREE.MeshBasicMaterial({ map: st.kit.keep(texOf(c)), toneMapped: false }))); m.position.set(...p); m.rotation.y = yaw; st.root.add(m); return m;
}

/* 등: 갓 달린 매단 등 */
export function pendant(st, S, p, len, { c = 0x2f5a4c, light = 0xffd9a8, i = 5, dist = 5, r = .17 } = {}) { S.tube([[p[0], p[1] + len, p[2]], [p[0], p[1] + .1, p[2]]], .006, { m: 'iron', c: C.ironD, seg: 2, rs: 6 }); S.pose(p, null, S => { S.lathe([[.02, .13], [.035, .11], [.05, .09], [r, 0], [r * .97, -.006], [.045, .078], [.02, .1]], { m: 'satin', c, seg: 28 }); S.cyl(.03, .035, .06, { m: 'metal', c: C.brass, p: [0, .13, 0] }); S.ball(.05, { m: 'glow', c: 0xfffaf0, p: [0, .02, 0] }); S.lathe([[.045, .07], [r * .955, -.004]], { m: 'glow', c: 0xf2c79a, seg: 28 }); }); st.kit.halo(st.root, [p[0], p[1] - .01, p[2]], light, .75, .55); return st.lamp(light, i, [p[0], p[1] - .3, p[2]], dist); }

/* 문양 (금고실에서 다시 쓰인다) */
export const EMBLEMS = ['moon', 'bird', 'gear', 'bell', 'star', 'key', 'flower', 'fish'];
export function emblem(x, k, s, color = '#fff') {
  x.save(); x.fillStyle = x.strokeStyle = color; x.lineCap = x.lineJoin = 'round'; x.scale(s / 100, s / 100); x.lineWidth = 7; const P = () => x.beginPath();
  if (k === 'moon') { P(); x.arc(0, 0, 40, .883, TAU - .883); x.arc(17, 0, 32, TAU - 1.305, 1.305, true); x.closePath(); x.fill(); }
  if (k === 'bird') { P(); x.moveTo(-42, -8); x.quadraticCurveTo(-34, -30, -14, -24); x.quadraticCurveTo(4, -18, 14, 0); x.lineTo(44, -16); x.quadraticCurveTo(36, 22, 0, 26); x.quadraticCurveTo(-26, 26, -30, -2); x.closePath(); x.fill(); P(); x.moveTo(-6, -4); x.quadraticCurveTo(10, -44, 34, -40); x.quadraticCurveTo(26, -14, 12, 2); x.fill(); P(); x.moveTo(-4, 26); x.lineTo(-6, 42); x.moveTo(6, 25); x.lineTo(8, 42); x.stroke(); }
  if (k === 'gear') { for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * TAU / 8); x.fillRect(-8, -44, 16, 20); x.restore(); } P(); x.arc(0, 0, 32, 0, 7); x.arc(0, 0, 13, 0, 7, true); x.fill('evenodd'); }
  if (k === 'bell') { P(); x.moveTo(-36, 24); x.quadraticCurveTo(-22, 14, -22, -8); x.quadraticCurveTo(-20, -34, 0, -36); x.quadraticCurveTo(20, -34, 22, -8); x.quadraticCurveTo(22, 14, 36, 24); x.closePath(); x.fill(); P(); x.arc(0, 32, 9, 0, 7); x.fill(); P(); x.arc(0, -40, 6, 0, 7); x.stroke(); }
  if (k === 'star') { P(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 18 : 44, a = i * TAU / 10; x.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } x.closePath(); x.fill(); }
  if (k === 'key') { P(); x.arc(0, -24, 15, 0, 7); x.stroke(); P(); x.moveTo(0, -8); x.lineTo(0, 42); x.moveTo(0, 40); x.lineTo(16, 40); x.moveTo(0, 24); x.lineTo(13, 24); x.stroke(); }
  if (k === 'flower') { for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * TAU / 6); P(); x.ellipse(0, -27, 12, 17, 0, 0, 7); x.fill(); x.restore(); } P(); x.arc(0, 0, 9, 0, 7); x.globalCompositeOperation = 'destination-out'; x.fill(); }
  if (k === 'fish') { P(); x.moveTo(-42, 0); x.quadraticCurveTo(-10, -34, 20, -4); x.lineTo(42, -24); x.lineTo(38, 0); x.lineTo(42, 24); x.lineTo(20, 4); x.quadraticCurveTo(-10, 34, -42, 0); x.fill(); x.globalCompositeOperation = 'destination-out'; P(); x.arc(-22, -4, 5, 0, 7); x.fill(); }
  x.restore();
}
// 문 위에 붙는 문양 메달
export function medal(S, k, p, yaw, r = .11) { const s = 160, uv = S.k.paint(s, s, x => { x.fillStyle = '#3b2430'; x.fillRect(0, 0, s, s); const c = canvas(s, s, y => { y.translate(s / 2, s / 2); emblem(y, k, 104, '#f2cf8e'); }); x.drawImage(c, 0, 0); }); S.pose(p, [0, yaw, 0], S => { S.cyl(r * 1.12, r * 1.18, .035, { m: 'metal', c: C.brass, r: [Math.PI / 2, 0, 0], seg: 36 }); S.disc(r, { m: 'decal', uv, p: [0, 0, .0185], occ: false }); S.torus(r, .008, { m: 'metal', c: C.brass, p: [0, 0, .019], seg: 36 }); }); }
// 숨은 황동 참새
export function sparrow(st, p, yaw = 0, s = 1) { const b = st.part(null, p, [0, yaw, 0]); const m = { m: 'metal', c: 0xe0a85c }; b.pose(null, null, b => { b.ball(.026, { ...m, s: [1.35, 1, 1], p: [0, .032, 0] }); b.ball(.017, { ...m, p: [.03, .056, 0] }); b.add(new THREE.ConeGeometry ? new THREE.ConeGeometry(.005, .016, 8) : G.cyl(0, .005, .016), { m: 'metal', c: C.copper, r: [0, 0, -Math.PI / 2], p: [.053, .055, 0] }); b.box(.045, .006, .02, { ...m, r: [0, 0, -.35], p: [-.042, .04, 0], b: .002 }); for (const z of [-1, 1]) { b.box(.036, .02, .005, { m: 'metal', c: C.copper, p: [-.004, .036, z * .025], r: [0, 0, -.2], b: .002 }); b.box(.004, .016, .004, { ...m, p: [.004, .008, z * .008], b: 0 }); b.ball(.0032, { m: 'glow', c: 0x140c10, p: [.04, .061, z * .012] }); } b.cyl(.004, .004, .02, { ...m, r: [Math.PI / 2, 0, 0], p: [-.012, .06, 0] }); }, s); return b.end(); }
export function books(S, p, yaw, W, { h = .22, seed = 1, colors = [0x8c2f3c, 0x2f5a6c, 0x35554a, 0x6b4a6e, 0xb8b2a8, 0x3a3550, 0x9c6a4a] } = {}) { const R = rng(seed); S.pose(p, [0, yaw, 0], S => { let x = -W / 2; while (x < W / 2 - .03) { const w = .022 + R() * .026, k = h * (.72 + R() * .28), d = .13 + R() * .03, c = colors[Math.floor(R() * colors.length)], lean = R() > .9 ? .16 : 0; S.box(w, k, d, { m: 'satin', c, p: [x + w / 2 + lean * .08, k / 2, 0], r: [0, 0, -lean], b: .003 }); if (R() > .4) S.box(w + .001, .008, d * .98, { m: 'metal', c: C.brass, p: [x + w / 2 + lean * .08, k * .8, .003], r: [0, 0, -lean], b: 0, occ: false }); x += w + .003 + lean * .15; } }); }
