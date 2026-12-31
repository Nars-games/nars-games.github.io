// 방 하나를 짓고 움직이는 틀. 테마의 방 파일은 이 안의 도구만 써서 만든다
import * as THREE from 'three';
import { eng, makeEnv } from '../core/engine.js';
import { Kit, Part, G } from '../core/kit.js';
import { player } from '../player/player.js';
import { save } from '../core/save.js';
import { sfx, startAmbient } from '../core/audio.js';
import { tween, tweens, ease } from '../core/util.js';

const HIT = 1, FLOOR = 2;
const hitMat = new THREE.MeshBasicMaterial({ visible: false });
export const layers = { HIT, FLOOR };

export class Stage {
  constructor(game, def, T, ctx) {
    this.game = game; this.def = def; this.T = T; this.ctx = ctx; this.kit = new Kit(eng.renderer); this.scene = new THREE.Scene(); this.root = new THREE.Group(); this.scene.add(this.root);
    this.ents = []; this.foci = {}; this.ticks = []; this.solids = []; this.bounds = [-2, -2, 2, 2]; this.flags = {}; this.cleanup = []; this.busy = 0; this.dirty = true; this.built = false;
    this.s = ctx.s; this.inv = ctx.inv; this.hits = []; this.sel = null; this.view = null; this.casters = [];
  }
  /* ── 짓기 ── */
  env(o) { const rt = makeEnv(eng.renderer, o); this.scene.environment = rt.texture; this.scene.environmentIntensity = o.power ?? .6; this.cleanup.push(() => rt.dispose()); }
  sky(c, near, far) { this.scene.background = new THREE.Color(c); if (far) this.scene.fog = new THREE.Fog(c, near, far); }
  hemi(a, b, i) { const l = new THREE.HemisphereLight(a, b, i); this.scene.add(l); return l; }
  sunlight(c, i, p, t, size = 3.6, far = 12) {
    const l = new THREE.DirectionalLight(c, i); l.position.set(...p); l.target.position.set(...t); l.castShadow = true; const s = l.shadow; s.mapSize.set(1536, 1536); s.camera.left = s.camera.bottom = -size; s.camera.right = s.camera.top = size; s.camera.near = .1; s.camera.far = far; s.bias = -.0006; s.normalBias = .022; s.radius = 3; s.autoUpdate = false; s.needsUpdate = true;
    this.scene.add(l, l.target); this.casters.push(l); return l;
  }
  spot(c, i, p, t, ang = .7, pen = .6, dist = 9) { const l = new THREE.SpotLight(c, i, dist, ang, pen, 1.6); l.position.set(...p); l.target.position.set(...t); l.castShadow = true; const s = l.shadow; s.mapSize.set(1024, 1024); s.camera.near = .1; s.camera.far = dist; s.bias = -.0008; s.normalBias = .02; s.autoUpdate = false; s.needsUpdate = true; this.scene.add(l, l.target); this.casters.push(l); return l; }
  lamp(c, i, p, dist = 4) { const l = new THREE.PointLight(c, i, dist, 1.7); l.position.set(...p); this.scene.add(l); return l; }
  part(parent, p, r) { return this.kit.part(parent || this.root, p, r); }
  statics() { return this._st ||= this.kit.part(this.root); }
  solid(x0, z0, x1, z1, o) { const s = Object.assign([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)], o); this.solids.push(s); return s; }
  tickAdd(f) { this.ticks.push(f); return f; }
  // 바닥: 두드리면 그리로 걸어간다
  floorHit(w, d, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), hitMat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.layers.set(FLOOR); this.root.add(m); this.hits.push(m); m.userData.floor = 1; return m; }

  /* ── 만질 수 있는 것 ── */
  // o: 붙을 물체, size/c: 만질 상자, f: 어느 시점에서 만질 수 있는지(null이면 서 있을 때)
  ent(e) {
    const o = e.o?.o || e.o || this.root; e.obj = o; e.f = e.f === undefined ? null : e.f; let size = e.size, c = e.c;
    if (!size) { const b = new THREE.Box3(), inv = new THREE.Matrix4(); o.updateWorldMatrix(true, true); inv.copy(o.matrixWorld).invert(); const m = new THREE.Matrix4(); o.traverse(q => { if (q.isMesh && q.geometry && !q.userData.ent) { q.geometry.boundingBox || q.geometry.computeBoundingBox(); b.union(q.geometry.boundingBox.clone().applyMatrix4(m.multiplyMatrices(inv, q.matrixWorld))); } }); const s = b.getSize(new THREE.Vector3()), k = b.getCenter(new THREE.Vector3()), pad = e.pad ?? .012; size = [s.x + pad * 2, s.y + pad * 2, s.z + pad * 2]; c = c || k.toArray(); }
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size.map(v => Math.max(v, .01))), hitMat); m.position.set(...(c || [0, 0, 0])); m.layers.set(HIT); m.userData.ent = e; e.hit = m; e.hitSize = size; o.add(m); this.hits.push(m); this.ents.push(e); return e;
  }
  // 가까이 보기. at=볼 곳, yaw/pitch=보는 방향(도), w,h=담을 크기, hit=[크기],hc=[가운데]
  focus(id, F) {
    F.id = id; F.parent ??= null; this.foci[id] = F;
    if (F.size) this.ent({ id: 'f:' + id, o: F.o, size: F.size, c: F.c || (F.o ? [0, 0, 0] : F.at), f: F.parent, focus: F, when: F.when, thru: F.thru, tap: () => { player.go(F); if (F.say && !(F.quiet && F.quiet())) this.say(F.say); } });
    if (F.parent === null && F.size && F.dot !== false) {
      const s = this.kit.halo(this.root, (typeof F.dotAt === 'function' ? F.dotAt() : F.dotAt) || (typeof F.at === 'function' ? F.at() : F.at), 0xffffff, .12, .0); s.material.depthTest = false; s.material.blending = THREE.NormalBlending; s.material.map = this.dotMap(); s.material.toneMapped = false; s.renderOrder = 20; F.dot = s;
    }
    return F;
  }
  dotMap() { if (this._dm) return this._dm; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = 'rgba(20,16,24,.35)'; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(32, 32, 20, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(32, 32, 7, 0, 7); x.fill(); return this._dm = this.kit.keep(new THREE.CanvasTexture(c)); }
  get at() { return player.focus?.id ?? null; }
  can(e) { if (e.when && !e.when()) return false; const f = this.at; if (e.off) return false; if (Array.isArray(e.f)) return e.f.includes(f); return e.f === '*' || e.f === f; }

  pick(x, y, precise) {
    const rc = this._rc ||= new THREE.Raycaster(); eng.scene; this.root.updateMatrixWorld();
    const list = this.ents.filter(e => this.can(e)).map(e => e.hit); if (!list.length) return null;
    const test = (px, py) => {
      rc.setFromCamera(eng.ndc(px, py), eng.cam); rc.layers.set(HIT); const h = rc.intersectObjects(list, false).filter(q => this.vis(q.object)); if (!h.length) return null;
      let best = h[0]; for (const q of h) if ((q.object.userData.ent.pri || 0) > (best.object.userData.ent.pri || 0) && q.distance < best.distance + .5) best = q;
      const e = best.object.userData.ent; if (!e.thru && this._st) { rc.layers.set(0); rc.far = Math.max(best.distance - .09, .01); const b = rc.intersectObjects(this.blockers(), false).filter(q => q.object.material.side !== THREE.BackSide); rc.far = Infinity; if (b.length) return null; } return e;
    };
    let e = test(x, y); if (e || precise) return e; for (const r of [13, 24]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; e = test(x + Math.cos(a) * r, y + Math.sin(a) * r); if (e) return e; } return null;
  }
  vis(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  blockers() { return this._bl ||= this._st.o.children.filter(m => m.isMesh && !['glass', 'glow', 'decalA', 'glowDecal'].some(k => m.material === this.kit.M[k]) && !m.userData.noblock); }
  floorAt(x, y) { const rc = this._rc ||= new THREE.Raycaster(); rc.setFromCamera(eng.ndc(x, y), eng.cam); rc.layers.set(FLOOR); const h = rc.intersectObjects(this.hits.filter(m => m.userData.floor), false)[0]; if (!h) return null; rc.layers.set(0); rc.far = h.distance - .05; const b = this._st ? rc.intersectObjects(this.blockers(), false) : []; rc.far = Infinity; return h.point; }

  /* ── 진행 상태 ── */
  // when(이름, fn): 그 일이 일어났을 때의 모습. 이어 하기 때는 움직임 없이 바로 그 모습이 된다
  when(k, fn) { (this.flags[k] ||= []).push(fn); }
  flag(k, v = 1) {
    if (this.s[k]) return Promise.resolve(); this.s[k] = v; this.store(); this.busy++;
    return Promise.all((this.flags[k] || []).map(f => f(true, (d, g, e, w) => tween(d, g, e, w)))).then(() => { this.busy--; this.dirty = true; });
  }
  // 퍼즐 하나를 풀었을 때
  solve(k) { if (this.s[k]) return Promise.resolve(); save.d.stat.solved++; this.game.solved(k); return this.flag(k); }
  set(k, v) { this.s[k] = v; this.store(); }
  store() { this.game.store(); }
  finish() {
    this.built = true; const inst = (d, g, e = ease.lin) => { g(e(1)); return Promise.resolve(); };
    for (const k in this.flags) if (this.s[k]) for (const f of this.flags[k]) f(false, inst);
  }
  async play(fn) { this.busy++; try { await fn(); } finally { this.busy--; } }

  /* ── 가방 ── */
  has(id) { return this.inv.includes(id); }
  give(id) { if (this.has(id)) return; this.inv.push(id); this.store(); sfx.pick(); this.game.ui.inv(id); this.say(this.game.text.items[id][2] || this.game.text.ui.got.replace('{n}', this.game.text.items[id][0])); }
  take(id) { const i = this.inv.indexOf(id); if (i >= 0) this.inv.splice(i, 1); if (this.sel === id) this.sel = null; this.store(); this.game.ui.inv(); }
  // 집을 수 있는 물건
  pickable(id, o, e = {}) { const k = 'got_' + id, obj = o.o || o; if (this.s[k]) { obj.visible = false; return; } const x = this.ent({ o, pri: 1, ...e, id: 'i:' + id, when: () => !this.s[k] && (!e.when || e.when()), tap: () => { this.set(k, 1); obj.visible = false; this.dirty = true; if (e.note) this.note(e.note); else this.give(id); e.then && e.then(); } }); return x; }
  // 물건을 끼우는 자리
  socket(e) { const need = [].concat(e.need); return this.ent({ ...e, use: id => need.includes(id) ? (e.put(id), true) : false, tap: () => { if (need.includes(this.sel)) return e.put(this.sel); this.say(e.empty); } }); }
  hidden(k, o, e = {}) { const obj = o.o || o; this.ent({ o, pri: 2, ...e, id: 'h:' + k, tap: () => { if (this.s.sparrow) { this.say(this.game.pet('Again')); return; } this.set('sparrow', 1); this.game.sparrow(); if (e.act) return e.act(); sfx.shimmer(); const y = obj.position.y, r = obj.rotation.y; tween(.9, t => { obj.position.y = y + Math.sin(t * Math.PI) * .05; obj.rotation.y = r + t * Math.PI * 2; this.dirty = true; }, ease.io); } }); }

  /* ── 말, 쪽지 ── */
  say(t, d) { t && this.game.ui.say(t, d); }
  note(id) { this.game.note(id); }
  tick(dt) {
    this.time = (this.time || 0) + dt; for (const f of this.ticks) f(dt, this.time);
    const on = save.d.opt.dots && !player.focus && !this.busy && player.k >= 1;
    for (const id in this.foci) { const F = this.foci[id]; if (!F.dot || !F.dot.material) continue; if (typeof F.dotAt === 'function') F.dot.position.set(...F.dotAt()); const vis = on && (!F.when || F.when()) && !(F.done && F.done()), m = F.dot.material, dx = F.dot.position.x - eng.cam.position.x, dz = F.dot.position.z - eng.cam.position.z, D = Math.hypot(dx, dz); m.opacity += ((vis ? .8 : 0) - m.opacity) * Math.min(1, dt * 7); F.dot.visible = m.opacity > .02; F.dot.scale.setScalar((.026 + .0025 * Math.sin(this.time * 2.4)) * Math.max(D, .8) * Math.tan(eng.cam.fov * Math.PI / 360) * 1.55); }
  }
  dispose() {
    this.cleanup.forEach(f => f()); this.root.traverse(o => { if (o.isMesh && (o.userData.ent || o.userData.floor)) o.geometry.dispose(); }); this.kit.dispose(); this.casters.forEach(l => l.shadow.map?.dispose()); tweens.clear();
  }
}
export { THREE, G, Part };
