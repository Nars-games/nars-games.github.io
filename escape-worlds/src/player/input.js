// 손가락·마우스·키보드 입력. 짧게 누르면 '두드리기', 끌면 '돌리기·밀기' 또는 둘러보기
import * as THREE from 'three';
import { eng } from '../core/engine.js';
import { player } from './player.js';
import { sfx, initAudio } from '../core/audio.js';
import { save } from '../core/save.js';

const pts = new Map(); let act = null, pinch = 0;
const v = new THREE.Vector3(), w = new THREE.Vector3(), a = {}, b = {};
export const input = { exam: null, blocked: () => false };

export function initInput(cv, game) {
  const xy = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => {
    initAudio(); if (e.button) return; const [x, y] = xy(e); pts.set(e.pointerId, [x, y]); try { cv.setPointerCapture(e.pointerId); } catch (_) { }
    if (pts.size === 2) { act?.drag && end(act); act = { mode: 'pinch' }; const p = [...pts.values()]; pinch = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); return; }
    if (pts.size > 2) return; act = { id: e.pointerId, x, y, sx: x, sy: y, t: performance.now(), far: 0, mode: 'look' };
    if (input.exam) { act.mode = 'exam'; return; } const st = eng.stage; if (!st || st.busy || player.moving) { act.mode = st && st.busy ? 'none' : 'look'; act.noTap = true; return; }
    const ent = st.pick(x, y); act.ent = ent; if (ent?.drag && !(ent.drag.when && !ent.drag.when())) { act.mode = 'drag'; act.drag = ent.drag; ent.drag.start?.(x, y); }
  });
  cv.addEventListener('pointermove', e => {
    const [x, y] = xy(e); if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse') hover(x, y); return; } pts.set(e.pointerId, [x, y]);
    if (!act) return; if (act.mode === 'pinch') { const p = [...pts.values()]; if (p.length > 1) { const d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (pinch) (input.exam ? input.exam.pinch : r => player.pinch(r))(d / pinch); pinch = d; } return; }
    if (e.pointerId !== act.id) return; const dx = x - act.x, dy = y - act.y; act.x = x; act.y = y; act.far = Math.max(act.far, Math.hypot(x - act.sx, y - act.sy));
    if (act.mode === 'exam') input.exam.drag(dx, dy); else if (act.mode === 'drag') { act.drag.move(x, y, dx, dy); eng.dirty = true; } else if (act.mode === 'look' && act.far > 5) { if (!act.go) { act.go = 1; } player.look(dx, dy); }
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (!act) return; if (act.mode === 'pinch') { if (!pts.size) act = null; return; } if (e.pointerId !== act.id) return; const A = act; act = null;
    const tap = e.type !== 'pointercancel' && A.far < 9 && performance.now() - A.t < 600; if (A.mode === 'exam') { if (tap) input.exam.tap(A.x, A.y); return; }
    if (A.drag) { A.drag.end?.(tap); if (!tap || A.drag.noTap) return; } if (!tap || A.noTap) return; onTap(A.ent, A.x, A.y);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const end = A => { A.drag.end?.(false); };
  cv.addEventListener('wheel', e => { e.preventDefault(); const r = Math.exp(-e.deltaY * .0012); input.exam ? input.exam.pinch(r) : player.pinch(r); }, { passive: false });
  cv.addEventListener('contextmenu', e => e.preventDefault());

  function onTap(ent, x, y) {
    const st = eng.stage; if (!st || st.busy) return;
    if (ent) {
      if (st.sel && ent.use) { const id = st.sel; if (ent.use(id) !== false) { game.ui.select(null); return; } sfx.no(); st.say(ent.wrong || game.text.ui.wrongItem); game.ui.select(null); return; }
      if (st.sel && !ent.focus) { const had = st.sel; game.ui.select(null); if (!ent.tap) return; }
      if (ent.tap) { if (!ent.silent) sfx.tap(); ent.tap(); } return;
    }
    if (st.at === null) { const p = st.floorAt(x, y); if (p) { player.walkTo(p.x, p.z, p.y); game.ripple(p); } }
  }
  let ht = 0; function hover(x, y) { const n = performance.now(); if (n - ht < 60) return; ht = n; const st = eng.stage; cv.style.cursor = st && !st.busy && !input.exam && st.pick(x, y, true) ? 'pointer' : 'grab'; }

  addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (k === 'escape') { game.escape(); return; } if (game.ui.modal) return; player.keys[k] = 1; if (k.startsWith('arrow') && eng.stage) e.preventDefault(); if (k === 'h') game.hint(); });
  addEventListener('keyup', e => { delete player.keys[e.key.toLowerCase()]; }); addEventListener('blur', () => { player.keys = {}; });
  // 왼쪽 아래 이동 스틱
  const s = document.getElementById('stick'), kn = s.firstElementChild; let sid = null, c0 = null;
  const mv = e => { if (e.pointerId !== sid) return; let x = e.clientX - c0[0], y = e.clientY - c0[1]; const R = 38, L = Math.hypot(x, y); if (L > R) { x *= R / L; y *= R / L; } kn.style.transform = `translate(${x}px,${y}px)`; player.stick = { x: x / R, y: -y / R }; };
  s.addEventListener('pointerdown', e => { initAudio(); sid = e.pointerId; s.setPointerCapture(sid); const r = s.getBoundingClientRect(); c0 = [r.left + r.width / 2, r.top + r.height / 2]; mv(e); e.preventDefault(); });
  s.addEventListener('pointermove', mv); const off = e => { if (e.pointerId !== sid) return; sid = null; kn.style.transform = ''; player.stick = { x: 0, y: 0 }; }; s.addEventListener('pointerup', off); s.addEventListener('pointercancel', off);
}
// 물체의 축을 화면에서 본 방향과 길이 (1m가 몇 px인지)
export function axisOnScreen(obj, axis) { obj.getWorldPosition(v); eng.toScreen(v, a); w.set(...axis).transformDirection(obj.matrixWorld).multiplyScalar(.1).add(v); eng.toScreen(w, b); return { x: (b.x - a.x) * 10, y: (b.y - a.y) * 10, cx: a.x, cy: a.y }; }
