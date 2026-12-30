// A. 회전 조작: 다이얼, 시곗바늘, 숫자 바퀴, 핸들. 테마마다 겉모습만 바꿔 다시 쓴다
import * as THREE from 'three';
import { eng } from '../core/engine.js';
import { clamp, mod, TAU, tween, ease, lerp } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { axisOnScreen } from '../player/input.js';

const c = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Vector3(), AX = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

// 돌리는 손잡이. steps = 한 바퀴 칸 수, 값은 칸 단위
export function dial(st, d) {
  const o = d.o.o || d.o, axis = d.axis || 'z', piece = TAU / d.steps, base = o.rotation[axis], show = d.show || (v => { o.rotation[axis] = base - v * piece; }); let v = d.get(), a0 = 0, last = Math.round(v), live = false, tw = 0;
  const wrap = x => d.wrap ? mod(x, d.wrap) : clamp(x, d.min ?? -1e9, d.max ?? 1e9), front = () => { o.getWorldPosition(c); n.set(...AX[axis]); const p = o.parent; n.transformDirection(p.matrixWorld); return n.dot(q.copy(eng.cam.position).sub(c)) >= 0 ? 1 : -1; };
  const ctr = () => { (d.center || o).getWorldPosition(c); return eng.toScreen(c, {}); };
  const D = {
    get v() { return v; }, show,
    put(nv, anim) { const from = v, to = nv; v = nv; last = Math.round(nv); if (!anim) { show(nv); return Promise.resolve(); } const my = ++tw; return tween(typeof anim === 'number' ? anim : .16, t => { if (my === tw) show(lerp(from, to, t)); }, ease.out); },
    when: () => (!d.when || d.when()),
    start(x, y) { tw++; v = d.get(); last = Math.round(v); const k = ctr(); a0 = Math.atan2(y - k.y, x - k.x); live = Math.hypot(x - k.x, y - k.y) > 10; this.moved = 0; },
    move(x, y, dx) {
      if (d.swipe) { this.moved += Math.abs(dx) * .012; v += -dx * .012 / piece; show(v); const r2 = Math.round(v); if (r2 !== last) { last = r2; (d.click || sfx.detent)(); } return; }
      const k = ctr(), r = Math.hypot(x - k.x, y - k.y), a = Math.atan2(y - k.y, x - k.x); if (r < 9) { live = false; return; } if (!live) { live = true; a0 = a; return; }
      let da = mod(a - a0 + Math.PI, TAU) - Math.PI; a0 = a; if (Math.abs(da) > 1.6) return; da *= front() * (d.gain || 1); this.moved += Math.abs(da); const nv = d.wrap ? v + da / piece : clamp(v + da / piece, d.min ?? -1e9, d.max ?? 1e9); if (d.limit && !d.limit(nv, v)) return; v = nv; show(v); const r2 = Math.round(v); if (r2 !== last) { last = r2; (d.click || sfx.detent)(); d.live && d.live(wrap(r2)); } d.cont && d.cont(v);
    },
    end(tap) { if (tap && this.moved < .06) return; const t = Math.round(v), my = ++tw, f = v; v = t; tween(.12, k => { if (my === tw) show(lerp(f, t, k)); }, ease.out); if (wrap(t) !== d.get() || this.moved > .05) { d.set(wrap(t)); if (d.wrap) { v = wrap(t); } d.done && d.done(wrap(t)); } }
  };
  show(v); st.ent({ ...d.ent, o, f: d.f, when: d.entWhen || d.when, drag: D, id: d.id, use: d.use, silent: true, tap: () => { if (d.when && !d.when()) return d.dead && d.dead(); if (d.tap === false) return; const cur = d.get(), nx = cur + 1; if (!d.wrap && nx > (d.max ?? 1e9)) { sfx.no(); return; } (d.click || sfx.detent)(); D.put(nx, .18); const w = wrap(nx); d.set(w); if (d.wrap) v = w; d.live && d.live(w); d.done && d.done(w); } }); return D;
}

// 두 바늘 시계. 값은 5분 단위(0~143). 긴바늘을 끌면 짧은바늘이 따라 돌고, 짧은바늘을 끌면 한 시간씩 움직인다
export function clockHands(st, d) {
  const P = 144, m = d.minute.o || d.minute, h = d.hour.o || d.hour, o = d.o.o || d.o; let v = d.get(), mode = 'm', a0 = 0, last = Math.round(v), my = 0;
  const show = x => { m.rotation.z = -x * TAU / 12; h.rotation.z = -x * TAU / P; }, ctr = () => { o.getWorldPosition(c); return eng.toScreen(c, {}); };
  const tip = (e, L) => { q.set(0, L, 0).applyMatrix4(e.matrixWorld); return eng.toScreen(q, {}); };
  const D = {
    get v() { return v; }, show, put(x, t = .2) { const f = v; v = x; last = x; const k = ++my; return t ? tween(t, u => { k === my && show(lerp(f, x, u)); }, ease.out) : show(x); },
    start(x, y) { my++; v = d.get(); last = v; const k = ctr(); a0 = Math.atan2(y - k.y, x - k.x); const a = tip(m, d.r * .62), b = tip(h, d.r * .42); mode = Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) * .9 ? 'h' : 'm'; this.moved = 0; },
    move(x, y) { const k = ctr(); if (Math.hypot(x - k.x, y - k.y) < 9) return; const a = Math.atan2(y - k.y, x - k.x); let da = mod(a - a0 + Math.PI, TAU) - Math.PI; a0 = a; if (Math.abs(da) > 1.6) return; this.moved += Math.abs(da); v += mode === 'm' ? da / TAU * 12 : da / TAU * P; show(v); const u = mode === 'm' ? 1 : 12, r = Math.round(v / u); if (r !== last) { last = r; sfx.tick(); } },
    end(tap) { if (tap && this.moved < .06) return; const f = v, u = mode === 'm' ? 1 : 12, base = mode === 'h' ? mod(d.get(), 12) : 0, t = mode === 'h' ? Math.round((v - base) / 12) * 12 + base : Math.round(v), k = ++my; tween(.14, e => { k === my && show(lerp(f, t, e)); }, ease.out); v = mod(t, P); d.set(v); d.done && d.done(v); }
  };
  show(v); st.ent({ ...d.ent, o, f: d.f, when: d.when, drag: D, id: d.id, silent: true, use: d.use, tap: () => { sfx.tick(); D.put(v + 1, .15); v = mod(v, P); d.set(v); d.done && d.done(v); } }); return D;
}
export const timeOf = v => { const t = v * 5, h = Math.floor(t / 60) % 12 || 12; return [h, t % 60]; };

// 숫자(그림) 바퀴 자물쇠. 바퀴를 위아래로 굴린다
export function codeWheels(st, d) {
  const N = d.faces.length, gap = d.gap || .058, r = d.r || .034, w = d.w || .046, out = [];
  const cw = d.cw || 64, H0 = Math.round(w * cw / (TAU * r / N));
  const uv = st.kit.paint(cw * N, H0, (x, W, H) => { d.paint ? d.paint(x, cw, H, N) : d.faces.forEach((f, i) => { x.fillStyle = i % 2 ? '#e4dfe6' : '#f1edf3'; x.fillRect(i * cw, 0, cw, H); x.fillStyle = '#231a18'; x.font = `700 ${cw * .86}px "SC Sans", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate((i + .5) * cw, H / 2); x.rotate(Math.PI / 2 * (d.turn ?? 1)); x.fillText(f, 0, cw * .05); x.restore(); }); });
  for (let i = 0; i < d.n; i++) {
    const p = st.part(d.parent, [d.p[0] + (i - (d.n - 1) / 2) * gap, d.p[1], d.p[2]]); const g = new THREE.CylinderGeometry(r, r, w, Math.max(N * 3, 24), 1, true); p.add(g, { m: 'decal', uv, r: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) p.cyl(r * .96, r * 1.08, .006, { m: 'metal', c: d.metal || 0xb08a4a, r: [0, 0, s * Math.PI / 2], p: [s * (w / 2 + .001), 0, 0] }); p.end();
    // 칸 i의 가운데가 앞(+z)을 보도록 하는 각도. 아래 off는 원기둥 면의 시작 위치 보정
    const piece = TAU / N, off = d.off ?? 0, ang = v => off + (v + .5) * piece * (d.dir ?? 1), show = v => { p.o.rotation.x = ang(v); }; let v = d.get()[i], tw = 0, last = v;
    const setv = x => { const a = [...d.get()]; a[i] = mod(x, N); d.set(a); d.done && d.done(a); };
    const drag = { start() { tw++; v = d.get()[i]; last = v; this.moved = 0; }, move(x, y, dx, dy) { const s = axisOnScreen(p.o.parent, [0, 1, 0]), px = Math.hypot(s.x, s.y) * r * piece * 1.15 || 20, L = Math.hypot(s.x, s.y) || 1, k = (dx * s.x + dy * s.y) / L; this.moved += Math.abs(k); v += -k / px * (d.sense ?? 1); show(v); const q = Math.round(v); if (q !== last) { last = q; sfx.detent(); } }, end(tap) { if (tap) return; const f = v, t = Math.round(v), my = ++tw; v = mod(t, N); tween(.12, k => { my === tw && show(lerp(f, t, k)); }, ease.out); setv(t); } };
    show(v); st.ent({ o: p.o, size: [gap, r * 2.7, r * 2.2], c: [0, 0, 0], f: d.f, when: d.when, drag, id: (d.id || 'wheel') + i, silent: true, thru: true, tap: () => { sfx.detent(); const f = d.get()[i], my = ++tw; tween(.16, k => { my === tw && show(f + k); }, ease.out); setv(f + 1); } }); out.push({ p, show: x => { v = x; show(x); } });
    // 회전한 물체에 붙은 만질 상자는 돌면 안 되므로 부모로 옮긴다
    const hit = st.ents[st.ents.length - 1].hit; p.o.parent.add(hit); hit.position.copy(p.o.position);
  }
  return out;
}
