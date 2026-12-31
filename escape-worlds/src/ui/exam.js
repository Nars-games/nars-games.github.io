// 물건 살펴보기: 가방 속 물건을 손에 들고 돌려 본다. 가방 그림도 여기서 찍는다
import * as THREE from 'three';
import { eng, makeEnv } from '../core/engine.js';
import { Kit } from '../core/kit.js';
import { input } from '../player/input.js';
import { items } from '../themes/index.js';
import { tween, ease, clamp } from '../core/util.js';
import { sfx } from '../core/audio.js';

let kit, scene, cam, dim, models = {}, cur = null;
function setup() {
  kit = new Kit(eng.renderer); scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, .01, 10); cam.position.z = 1; scene.add(cam);
  const env = makeEnv(eng.renderer, { top: 0x5a6a88, mid: 0x3a3442, bottom: 0x1c1418, lights: [{ s: [2, 2, .1], c: 0xfff0dc, i: 9, p: [-2.5, 3, 2.5] }, { s: [1, 3, .1], c: 0xbfd4ff, i: 5, p: [3.5, .5, 1] }] }); scene.environment = env.texture; scene.environmentIntensity = .9;
  const k = new THREE.DirectionalLight(0xfff1e0, 2.2); k.position.set(-1, 1.6, 2); scene.add(k); scene.add(new THREE.HemisphereLight(0xaab8d8, 0x3a2a2a, 1));
  dim = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ color: 0x120e16, transparent: true, opacity: .86, depthWrite: false, toneMapped: false })); dim.position.z = -2; dim.renderOrder = -10; scene.add(dim);
}
function model(id) { if (!kit) setup(); if (models[id]) return models[id]; const d = items[id], g = new THREE.Group(); const p = kit.part(g); d.make(p); p.end(); let ex = null; if (d.extra) { ex = kit.part(g); d.extra(ex); ex.end(); } g.visible = false; scene.add(g); return models[id] = { g, d, ex: ex && ex.o, k: 1 / d.size }; }
export async function shootThumbs(out, ids) {
  if (!kit) setup(); const r = eng.renderer, S = 168; r.setPixelRatio(1); r.setSize(S, S, false); cam.aspect = 1; cam.fov = 30; cam.updateProjectionMatrix(); dim.visible = false; const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), bg = scene.background; scene.background = new THREE.Color(0x2b2731);
  for (const id of ids) { const m = model(id); m.g.visible = true; m.g.scale.setScalar(m.k * .47); m.g.rotation.set(...m.d.rot); r.clear(); r.render(scene, cam); x.drawImage(r.domElement, 0, 0, S, S); out[id] = c.toDataURL('image/png'); m.g.visible = false; } scene.background = bg; dim.visible = true; eng.resize();
}
export const exam = {
  get id() { return cur && cur.id; },
  open(id, st, game) {
    const m = model(id); cur = { id, m, z: 1, st }; m.g.visible = true; m.g.rotation.set(...m.d.rot); m.g.position.set(0, 0, 0); if (m.ex) m.ex.position.set(0, 0, 0); const q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0); let pop = 0; tween(.35, t => { pop = t; }, ease.out);
    eng.over = () => { cam.aspect = eng.w / eng.h; cam.updateProjectionMatrix(); const f = Math.min(1, cam.aspect * 1.15) * .4; m.g.scale.setScalar(m.k * f * cur.z * (.7 + .3 * pop)); eng.renderer.render(scene, cam); };
    input.exam = { drag(dx, dy) { m.g.quaternion.premultiply(q.setFromAxisAngle(Y, dx * .0095)).premultiply(q.setFromAxisAngle(X, dy * .0095)); }, pinch(r) { cur.z = clamp(cur.z * r, .7, 1.9); }, tap(x, y) { const sp = m.d.spot; if (!sp || sp.done(st.s)) return; const rc = new THREE.Raycaster(); rc.setFromCamera(eng.ndc(x, y), cam); m.g.updateMatrixWorld(true); const b = new THREE.Mesh(new THREE.BoxGeometry(...sp.size)); b.position.set(...sp.p); m.g.add(b); b.updateMatrixWorld(true); const all = rc.intersectObjects([b, ...m.g.children.filter(c => c !== b).flatMap(c => c.children)], false); m.g.remove(b); b.geometry.dispose(); if (all[0] && (all[0].object === b || (all[1] && all[1].object === b && all[1].distance - all[0].distance < .03))) this.hit(sp); }, hit(sp) { input.exam.tap = () => { }; sfx.drawer(); tween(.5, t => { if (m.ex) m.ex.position.x = t * .07; }, ease.io).then(() => { const n = m.d.after.swap; exam.close(); st.take(id); sp.act(st); st.give(n); }); } };
    game.ui.exam(id, () => exam.close(true)); game.ui.examOpen = true;
  },
  reset() { if (cur) exam.close(); for (const id in models) scene.remove(models[id].g); if (kit) kit.dispose(); kit = null; models = {}; },
  close() { if (!cur) return; cur.m.g.visible = false; if (cur.m.ex) cur.m.ex.position.set(0, 0, 0); cur = null; eng.over = null; input.exam = null; exam.game.ui.examOff(); },
  // 점검용: 누를 곳의 화면 위치
  spotAt() { const m = cur.m, v = new THREE.Vector3(...m.d.spot.p); m.g.updateMatrixWorld(true); v.applyMatrix4(m.g.matrixWorld).project(cam); return { x: (v.x + 1) / 2 * eng.w, y: (1 - v.y) / 2 * eng.h, z: v.z }; }
};
