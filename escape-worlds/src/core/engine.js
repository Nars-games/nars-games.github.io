// 화면 그리기: 렌더러, 매 프레임 돌리기, 휴대폰 속도에 맞춰 해상도 낮추기
import * as THREE from 'three';
import { tweens, clamp } from './util.js';

export const eng = {
  renderer: null, cam: null, stage: null, over: null, w: 1, h: 1, dpr: 1, slow: 0, fast: 0, onFrame: [], paused: false, dirty: true,
  init(cv) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.autoClear = false;
    this.cam = new THREE.PerspectiveCamera(60, 1, .03, 60); this.cam.rotation.order = 'YXZ';
    this.maxDpr = Math.min(window.devicePixelRatio || 1, 2); this.dpr = Math.min(this.maxDpr, 1.75);
    this.resize(); addEventListener('resize', () => this.resize());
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    cv.addEventListener('webglcontextrestored', () => { this.lost = false; this.onRestore && this.onRestore(); });
    let last = performance.now();
    const loop = now => { requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (this.paused || this.lost) return; this.step(Math.min(raw, .05)); this.adapt(raw); };
    requestAnimationFrame(loop);
  },
  resize() {
    const cv = this.renderer.domElement, p = cv.parentElement; this.w = p.clientWidth || innerWidth; this.h = p.clientHeight || innerHeight;
    this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(this.w, this.h, false); this.cam.aspect = this.w / this.h; this.cam.updateProjectionMatrix();
  },
  adapt(raw) {
    if (raw > .25 || this.noAdapt) return;
    if (raw > .026) { this.slow++; this.fast = 0; } else { this.fast++; if (this.fast > 30) this.slow = Math.max(0, this.slow - 1); }
    if (this.slow > 45 && this.dpr > .75) { this.dpr = Math.max(.75, this.dpr - .25); this.slow = 0; this.resize(); }
  },
  step(dt) {
    const moving = tweens.tick(dt); const st = this.stage;
    if (st) {
      st.tick(dt);
      for (const f of this.onFrame) f(dt);
      if (moving || st.dirty || this.dirty) { for (const l of st.casters) l.shadow.needsUpdate = true; st.dirty = false; this.dirty = false; }
      if (!this.blind) { this.renderer.clear(); this.renderer.render(st.scene, this.cam); }
    }
    if (this.over && !this.blind) { this.renderer.clearDepth(); this.over(dt); }
  },
  // 화면 좌표(px) ↔ 공간
  toScreen(v, out = {}) { const p = this._v ||= new THREE.Vector3(); p.copy(v).project(this.cam); out.x = (p.x + 1) / 2 * this.w; out.y = (1 - p.y) / 2 * this.h; out.z = p.z; return out; },
  ndc(x, y) { return (this._n ||= new THREE.Vector2()).set(x / this.w * 2 - 1, 1 - y / this.h * 2); }
};
// 방 분위기에 맞춘 반사용 환경 그림
export function makeEnv(renderer, { top = 0x223, mid = 0x111118, bottom = 0x100c08, lights = [] }) {
  const s = new THREE.Scene(), geo = new THREE.SphereGeometry(5, 24, 16), P = geo.attributes.position, c = new Float32Array(P.count * 3), a = new THREE.Color(top), m = new THREE.Color(mid), b = new THREE.Color(bottom), t = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 5; y > 0 ? t.lerpColors(m, a, y) : t.lerpColors(m, b, -y); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const l of lights) { const me = new THREE.Mesh(new THREE.BoxGeometry(...l.s), new THREE.MeshBasicMaterial({ color: new THREE.Color(l.c).multiplyScalar(l.i || 1) })); me.position.set(...l.p); me.lookAt(0, 0, 0); s.add(me); }
  const g = new THREE.PMREMGenerator(renderer), rt = g.fromScene(s, .03); g.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return rt;
}
