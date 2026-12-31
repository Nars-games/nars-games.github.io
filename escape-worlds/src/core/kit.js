// 모형 만들기 도구: 모양을 모아 재질별로 한 덩어리로 합치고(그리기 횟수를 줄임), 구석 그늘(AO)을 미리 구워 둔다
import { tr } from '../text/index.js';
import * as THREE from 'three';
import { rng, clamp, lerp } from './util.js';

const V = (a) => a instanceof THREE.Vector3 ? a : new THREE.Vector3(...(a || [0, 0, 0]));
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _c2 = new THREE.Color();
export const FONT = { title: '"SC Title"', body: '"SC Body"', sans: '"SC Sans"', pen: '"SC Pen"' };

export const mat4 = (p, r, s) => {
  const ss = s == null ? [1, 1, 1] : Array.isArray(s) ? s : [s, s, s];
  _e.set(...(r || [0, 0, 0])); _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(V(p), _q, new THREE.Vector3(...ss));
};

/* ───────── 모양 ───────── */
export const G = {
  box(w, h, d, r = .008, seg = 1) {
    r = Math.min(r, w * .49, h * .49, d * .49);
    if (r <= .0004) return new THREE.BoxGeometry(w, h, d);
    return new THREE.RoundedBoxGeometry(w, h, d, seg, r);
  },
  lathe(pts, seg = 24) { return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(p[0], 0), p[1])), seg); },
  // 모서리를 살짝 깎은 원기둥. 세로가 y축
  cyl(rt, rb, h, seg = 24, b = .004) {
    b = Math.min(b, h * .3, Math.max(rt, rb) * .3);
    const y = h / 2;
    // 면마다 각을 살리려고 점을 겹쳐 둔다
    const p = [[0, -y], [rb - b, -y], [rb - b, -y], [rb, -y + b], [rb, -y + b], [rt, y - b], [rt, y - b], [Math.max(rt - b, 0), y], [Math.max(rt - b, 0), y], [0, y]];
    return latheHard(p, seg);
  },
  tube(pts, r = .01, seg = 24, rs = 8, closed = false) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V), closed, 'catmullrom', .3), seg, r, rs, closed); },
  torus(R, r, seg = 28, rs = 8, arc = Math.PI * 2) { return new THREE.TorusGeometry(R, r, rs, seg, arc); },
  ball(r, w = 18, h = 12) { return new THREE.SphereGeometry(r, w, h); },
  half(r, w = 18, h = 8) { return new THREE.SphereGeometry(r, w, h, 0, Math.PI * 2, 0, Math.PI / 2); },
  disc(r, seg = 32) { return new THREE.CircleGeometry(r, seg); },
  ring(a, b, seg = 40) { return new THREE.RingGeometry(a, b, seg); },
  plane(w, h, sx = 1, sy = 1) { return new THREE.PlaneGeometry(w, h, sx, sy); },
  ext(shape, d, b = .004, seg = 8) {
    const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(d - 2 * b, .0005), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: seg });
    g.translate(0, 0, -d / 2 + b); return g;
  },
  poly(pts) { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); return s; },
  round(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  },
  gear(n, r, tooth = .018, hole = .012, spokes = 5) {
    const s = new THREE.Shape(), ri = r - tooth / 2, ro = r + tooth / 2, st = Math.PI * 2 / n;
    for (let i = 0; i < n; i++) {
      const a = i * st, k = [[ri, -.30], [ro, -.15], [ro, .15], [ri, .30]];
      for (const [rr, f] of k) { const x = Math.cos(a + f * st) * rr, y = Math.sin(a + f * st) * rr; i === 0 && f === -.30 ? s.moveTo(x, y) : s.lineTo(x, y); }
    }
    s.closePath();
    const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h);
    const hub = hole + .014, rim = ri - .014;
    if (spokes && rim - hub > .012) for (let i = 0; i < spokes; i++) {
      const a0 = i / spokes * Math.PI * 2 + .17, a1 = (i + 1) / spokes * Math.PI * 2 - .17, p = new THREE.Path();
      p.absarc(0, 0, rim, a0, a1, false); p.absarc(0, 0, hub, a1 - .1, a0 + .1, true); p.closePath(); s.holes.push(p);
    }
    return s;
  }
};
function latheHard(p, seg) {
  const g = new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0], q[1])), seg);
  // 겹친 점 사이의 법선을 구간별로 다시 계산
  const n = p.length, nor = g.attributes.normal;
  for (let i = 0; i < n; i += 2) {
    const a = p[i], b = p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nr = dy / L, ny = -dx / L;
    for (let j = 0; j <= seg; j++) { const ph = j / seg * Math.PI * 2; for (const k of [i, i + 1]) nor.setXYZ(j * n + k, nr * Math.sin(ph), ny, nr * Math.cos(ph)); }
  }
  return g;
}

/* ───────── 그림(캔버스) ───────── */
export function canvas(w, h, draw, opt) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', opt); draw && draw(x, w, h); return c; }
export function texOf(c, { repeat, srgb = true, mip = true } = {}) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } if (!mip) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  return t;
}
// 영어일 때는 signs.js로 바꾸고, 한글이 차지하던 너비(또는 fit, max)를 넘으면 글자를 줄인다
export function text(x, s, px, py, size, { fit, tall, font = FONT.body, color = '#2a1d14', align = 'center', base = 'middle', weight = '', max, rot = 0, sp = 0 } = {}) {
  x.save(); x.translate(px, py); x.rotate(rot); x.font = `${weight} ${size}px ${font}, serif`; x.fillStyle = color; x.textAlign = align; x.textBaseline = base; if (sp) x.letterSpacing = sp + 'px';
  const e = tr(s), lim = fit || (e !== s ? max || x.measureText(s).width * ([0, 2.4, 1.6][s.length] || 1.2) : 0);
  if (lim) { const w = x.measureText(e).width; if (w > lim) { size *= lim / w; if (sp) x.letterSpacing = sp * lim / w + 'px'; x.font = `${weight} ${size}px ${font}, serif`; } }
  if (tall) x.scale(1, tall); x.fillText(e, 0, 0, max); x.restore();
}
export function speckle(x, w, h, n, colors, r = 1.4, seed = 5, a = .1) {
  const R = rng(seed); x.save(); for (let i = 0; i < n; i++) { x.globalAlpha = a * R(); x.fillStyle = colors[Math.floor(R() * colors.length)]; x.beginPath(); x.arc(R() * w, R() * h, r * (.3 + R()), 0, 7); x.fill(); } x.restore();
}
function woodCanvas() {
  return canvas(512, 256, (x, w, h) => {
    x.fillStyle = '#e9e2da'; x.fillRect(0, 0, w, h); const R = rng(11);
    for (let i = 0; i < 260; i++) {
      const y = R() * h, k = R(); x.strokeStyle = `rgba(${k > .5 ? '90,60,40' : '255,250,240'},${.05 + R() * .16})`; x.lineWidth = .6 + R() * 2.4; x.beginPath();
      const a = 2 + R() * 6, f = .5 + Math.floor(R() * 2), ph = R() * 6;
      for (let q = 0; q <= w; q += 16) { const yy = y + Math.sin(q / w * Math.PI * 2 * f + ph) * a; q ? x.lineTo(q, yy) : x.moveTo(q, yy); } x.stroke();
    }
    for (let i = 0; i < 3; i++) { const cx = R() * w, cy = 30 + R() * (h - 60); for (let k = 9; k > 0; k--) { x.strokeStyle = `rgba(80,50,30,${.10})`; x.lineWidth = 1.5; x.beginPath(); x.ellipse(cx, cy, k * 5, k * 1.9, 0, 0, 7); x.stroke(); } }
  });
}

/* ───────── 방 하나의 재질·그림 모음 ───────── */
export class Kit {
  constructor(renderer) {
    this.renderer = renderer; this.M = {}; this.disposables = [];
    this.atlasC = canvas(2048, 2048, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 8, 8); }); this.ax = this.atlasC.getContext('2d'); this.shelf = { x: 10, y: 2, h: 8 };
    this.atlas = this.keep(texOf(this.atlasC)); this.wood = this.keep(texOf(woodCanvas(), { repeat: true }));
    const std = o => this.keep(new THREE.MeshStandardMaterial({ vertexColors: true, ...o }));
    this.M.matte = std({ roughness: .92 });
    this.M.satin = std({ roughness: .42 });
    this.M.wood = std({ roughness: .58, map: this.wood });
    this.M.metal = std({ roughness: .3, metalness: 1 });
    this.M.iron = std({ roughness: .52, metalness: .75 });
    this.M.glass = std({ roughness: .06, metalness: .1, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
    this.M.liquid = std({ roughness: .15, transparent: true, opacity: .82 });
    this.M.decal = std({ roughness: .85, map: this.atlas });
    this.M.decalA = std({ roughness: .85, map: this.atlas, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.M.glow = this.keep(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
    this.M.glowDecal = this.keep(new THREE.MeshBasicMaterial({ vertexColors: true, map: this.atlas, toneMapped: false }));
    const halo = canvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,255,255,.5)'); g.addColorStop(.5, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    this.haloT = this.keep(texOf(halo)); this.statics = null;
  }
  keep(d) { this.disposables.push(d); return d; }
  mat(name, o) { return this.M[name] = this.keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, ...o })); }
  // 그림을 큰 종이 한 장(아틀라스)에 모은다
  paint(w, h, draw) {
    const s = this.shelf; if (s.x + w + 6 > 2048) { s.x = 2; s.y += s.h + 6; s.h = 0; }
    if (s.y + h > 2048) { console.warn('atlas full'); return { u0: 0, v0: 0, u1: .001, v1: .001 }; }
    const x = this.ax; x.save(); x.translate(s.x, s.y); x.beginPath(); x.rect(0, 0, w, h); x.clip(); draw(x, w, h); x.restore();
    const r = { u0: (s.x + .5) / 2048, u1: (s.x + w - .5) / 2048, v1: 1 - (s.y + .5) / 2048, v0: 1 - (s.y + h - .5) / 2048 }; s.x += w + 6; s.h = Math.max(s.h, h); this.atlas.needsUpdate = true; return r;
  }
  part(parent, p, r, opt) { const q = new Part(this, opt); if (p) q.o.position.set(...p); if (r) q.o.rotation.set(...r); parent && (parent.o || parent).add(q.o); return q; }
  halo(parent, p, c, size, op = .5) {
    const m = this.keep(new THREE.SpriteMaterial({ map: this.haloT, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    const s = new THREE.Sprite(m); s.position.set(...p); s.scale.setScalar(size); s.userData.op = op; (parent.o || parent).add(s); return s;
  }
  dispose() { this.disposables.forEach(d => d.dispose()); this.disposables.length = 0; }
}

const NOSHADOW = { glass: 1, glow: 1, decalA: 1, glowDecal: 1, liquid: 1 };
export class Part {
  constructor(kit, opt = {}) { this.k = kit; this.o = new THREE.Group(); this.items = []; this.stack = []; this.M = {}; this.opt = opt; }
  pose(p, r, fn, s) { const m = mat4(p, r, s); this.stack.push(this.stack.length ? this.stack[this.stack.length - 1].clone().multiply(m) : m); fn(this); this.stack.pop(); return this; }
  add(geo, o = {}) {
    let g = geo; const n = g.attributes.position.count;
    if (!g.index) { const ix = new (n > 65535 ? Uint32Array : Uint16Array)(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new THREE.BufferAttribute(ix, 1)); }
    const m = o.m || 'matte', pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv || (g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)), g.attributes.uv);
    g.computeBoundingBox(); const bb = g.boundingBox;
    if (o.uv) { const r = o.uv; for (let i = 0; i < n; i++) uv.setXY(i, lerp(r.u0, r.u1, uv.getX(i)), lerp(r.v0, r.v1, uv.getY(i))); }
    else if (o.rep) { for (let i = 0; i < n; i++) uv.setXY(i, uv.getX(i) * o.rep[0], uv.getY(i) * o.rep[1]); }
    else if (m === 'wood' || o.boxuv) {
      const s = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z], gr = o.grain ?? (s[0] >= s[1] && s[0] >= s[2] ? 0 : s[1] >= s[2] ? 1 : 2), sc = o.boxuv || 1.5, R = rng(this.items.length * 97 + 13), ou = R(), ov = R();
      for (let i = 0; i < n; i++) {
        const p = [pos.getX(i), pos.getY(i), pos.getZ(i)], q = [Math.abs(nor.getX(i)), Math.abs(nor.getY(i)), Math.abs(nor.getZ(i))], d = q[0] > q[1] && q[0] > q[2] ? 0 : q[1] > q[2] ? 1 : 2;
        const ax = [0, 1, 2].filter(a => a !== d); let u, v; if (ax.includes(gr)) { u = p[gr]; v = p[ax.find(a => a !== gr)]; } else { u = p[ax[0]]; v = p[ax[1]]; }
        uv.setXY(i, u * sc * .8 + ou, v * sc * 1.6 + ov);
      }
    }
    // 색: c 하나, 또는 c2(아래쪽 색)로 세로 그러데이션
    const col = new Float32Array(n * 3); _c.set(o.c ?? 0xffffff); _c2.set(o.c2 ?? o.c ?? 0xffffff); const hy = bb.max.y - bb.min.y || 1;
    for (let i = 0; i < n; i++) { const t = o.c2 != null ? (pos.getY(i) - bb.min.y) / hy : 1; col[i * 3] = lerp(_c2.r, _c.r, t); col[i * 3 + 1] = lerp(_c2.g, _c.g, t); col[i * 3 + 2] = lerp(_c2.b, _c.b, t); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    const mt = mat4(o.p, o.r, o.s); g.applyMatrix4(mt); if (this.stack.length) g.applyMatrix4(this.stack[this.stack.length - 1]);
    if (mt.determinant() * (this.stack.length ? this.stack[this.stack.length - 1].determinant() : 1) < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } }
    g.computeBoundingBox(); this.items.push({ g, m, occ: o.occ !== false && !NOSHADOW[m], ao: o.ao !== false && !NOSHADOW[m], thin: o.thin }); return this;
  }
  box(w, h, d, o = {}) { return this.add(G.box(w, h, d, o.b ?? .008, o.seg), o); }
  cyl(rt, rb, h, o = {}) { return this.add(G.cyl(rt, rb, h, o.seg || 24, o.b), o); }
  lathe(p, o = {}) { return this.add(G.lathe(p, o.seg || 24), o); }
  ball(r, o = {}) { return this.add(G.ball(r, o.seg || 18, o.seg2 || 12), o); }
  tube(p, r, o = {}) { return this.add(G.tube(p, r, o.seg || 24, o.rs || 8, o.closed), o); }
  torus(R, r, o = {}) { return this.add(G.torus(R, r, o.seg || 28, o.rs || 8, o.arc), o); }
  ext(sh, d, o = {}) { return this.add(G.ext(sh, d, o.b ?? .004, o.seg || 8), o); }
  plane(w, h, o = {}) { return this.add(G.plane(w, h, o.sx, o.sy), o); }
  disc(r, o = {}) { return this.add(G.disc(r, o.seg || 32), o); }
  // 그림을 그려 붙인다. px는 1m에 몇 픽셀인지
  paint(w, h, draw, o = {}) { const s = o.px || 420, W = Math.round(o.pw || w * s), H = Math.round(o.ph || h * s); return this.add(o.geo || G.plane(w, h), { m: 'decal', occ: false, ...o, uv: this.k.paint(W, H, x => { x.scale(W / (o.vw || W), H / (o.vh || H)); draw(x, o.vw || W, o.vh || H); }) }); }
  // 재질별로 합쳐서 끝낸다. own에 적은 재질은 이 물건만 쓰는 사본이 된다
  end(opt = {}) {
    const { own = [], bake = false, cast = true, recv = true } = opt;
    if (bake) bakeAO(this.items, bake);
    this.items = this.items.filter(it => { if (it.ghost) it.g.dispose(); return !it.ghost; });
    const by = {}; for (const it of this.items) (by[it.m] ||= []).push(it.g);
    for (const m in by) {
      const g = by[m].length > 1 ? THREE.mergeGeometries(by[m], false) : by[m][0]; by[m].length > 1 && by[m].forEach(x => x.dispose()); this.k.keep(g);
      let mat = this.k.M[m]; if (!mat) throw new Error('재질 없음: ' + m); if (own.includes(m)) mat = this.k.keep(mat.clone());
      const me = new THREE.Mesh(g, mat); me.castShadow = cast && !NOSHADOW[m] && !(opt.nocast || []).includes(m); me.receiveShadow = recv && !NOSHADOW[m]; if (m === 'glass') me.renderOrder = 3; if (m === 'decalA') me.renderOrder = 1; this.M[m] = me; this.o.add(me);
    }
    this.items = null; return this;
  }
}

// 구석 그늘: 점마다 둘레로 짧은 선을 쏘아 가까운 상자에 막히는 만큼 어둡게 한다
const DIRS = (() => { const a = [], n = 14; for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n), t = i * 2.39996; a.push([r * Math.cos(t), r * Math.sin(t), Math.sqrt(1 - r * r)]); } return a; })();
export function bakeAO(items, { dist = .5, power = 1, floor = .22 } = {}) {
  const occ = items.map((it, i) => it.occ ? { i, a: it.g.boundingBox.min, b: it.g.boundingBox.max } : null).filter(Boolean);
  const t = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  items.forEach((it, idx) => {
    if (!it.ao) return; const bb = it.g.boundingBox, near = occ.filter(o => o.i !== idx && o.a.x < bb.max.x + dist && o.b.x > bb.min.x - dist && o.a.y < bb.max.y + dist && o.b.y > bb.min.y - dist && o.a.z < bb.max.z + dist && o.b.z > bb.min.z - dist);
    if (!near.length) return; const P = it.g.attributes.position, N = it.g.attributes.normal, C = it.g.attributes.color, cache = new Map();
    for (let v = 0; v < P.count; v++) {
      const px = P.getX(v), py = P.getY(v), pz = P.getZ(v); n.set(N.getX(v), N.getY(v), N.getZ(v));
      const key = `${px.toFixed(2)},${py.toFixed(2)},${pz.toFixed(2)},${n.x.toFixed(1)},${n.y.toFixed(1)},${n.z.toFixed(1)}`; let ao = cache.get(key);
      if (ao == null) {
        const loc = near.filter(o => o.a.x < px + dist && o.b.x > px - dist && o.a.y < py + dist && o.b.y > py - dist && o.a.z < pz + dist && o.b.z > pz - dist);
        t.set(Math.abs(n.x) > .8 ? 0 : 1, Math.abs(n.x) > .8 ? 1 : 0, 0).cross(n).normalize(); b.crossVectors(n, t); let sum = 0;
        for (const d of DIRS) {
          const dx = t.x * d[0] + b.x * d[1] + n.x * d[2], dy = t.y * d[0] + b.y * d[1] + n.y * d[2], dz = t.z * d[0] + b.z * d[1] + n.z * d[2], ox = px + n.x * .004, oy = py + n.y * .004, oz = pz + n.z * .004; let hit = dist;
          for (const o of loc) {
            const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let t0 = (o.a.x - ox) * ix, t1 = (o.b.x - ox) * ix; let lo = Math.min(t0, t1), hi = Math.max(t0, t1);
            t0 = (o.a.y - oy) * iy; t1 = (o.b.y - oy) * iy; lo = Math.max(lo, Math.min(t0, t1)); hi = Math.min(hi, Math.max(t0, t1)); t0 = (o.a.z - oz) * iz; t1 = (o.b.z - oz) * iz; lo = Math.max(lo, Math.min(t0, t1)); hi = Math.min(hi, Math.max(t0, t1));
            if (hi >= Math.max(lo, 0) && lo < hit) hit = Math.max(lo, 0);
          }
          sum += 1 - hit / dist;
        }
        ao = clamp(1 - sum / DIRS.length * power, floor, 1); cache.set(key, ao);
      }
      C.setXYZ(v, C.getX(v) * ao, C.getY(v) * ao, C.getZ(v) * ao);
    }
  });
}
