// 보는 사람: 1인칭으로 걸어 다니다가, 퍼즐 앞에서는 가까운 고정 시점으로 바뀐다
import * as THREE from 'three';
import { eng } from '../core/engine.js';
import { save } from '../core/save.js';
import { sfx } from '../core/audio.js';
import { clamp, lerp, ease, rad, TAU, mod } from '../core/util.js';

const shortest = (a, b) => a + (mod(b - a + Math.PI, TAU) - Math.PI);
export const player = {
  x: 0, z: 0, y: 0, yaw: 0, pitch: 0, eye: 1.52, stack: [], oy: 0, op: 0, zoom: 1, k: 1, dur: .7, from: null, goal: null, stick: { x: 0, y: 0 }, keys: {}, bob: 0, onFocus: null,
  get focus() { return this.stack[this.stack.length - 1] || null; },
  place([x, z, yaw = 0, pitch = 0, y = 0]) { this.y = y; this.x = x; this.z = z; this.yaw = rad(yaw); this.pitch = rad(pitch); this.stack = []; this.oy = this.op = 0; this.zoom = 1; this.k = 1; this.goal = null; this.y = eng.stage?.floor ? eng.stage.floor(x, z) : 0; this.apply(0); },
  standFov() { const a = eng.w / eng.h; return a >= 1 ? 60 : lerp(80, 64, clamp((a - .45) / .55, 0, 1)); },
  pose() {
    const F = this.focus; if (!F) return { p: [this.x, this.y + this.eye, this.z], yaw: this.yaw, pitch: this.pitch, fov: this.standFov() };
    const fov = 42, asp = eng.w / eng.h, tv = Math.tan(rad(fov / 2)), at = typeof F.at === 'function' ? F.at() : F.at, padV = clamp(1 - 170 / eng.h, .55, .86);
    const d = Math.max(F.h / 2 / (tv * padV), F.w / 2 / (tv * asp * .94)) * this.zoom, a = rad(F.yaw || 0) + this.oy, b = clamp(rad(F.pitch || 0) + this.op, -1.5, 1.5);
    const dd = F.d || Math.min(d, F.max || 99), sh = F.h * .02;
    return { p: [at[0] + Math.sin(a) * Math.cos(b) * dd, at[1] + Math.sin(b) * dd - sh, at[2] + Math.cos(a) * Math.cos(b) * dd], yaw: a, pitch: -b, fov: F.d || d > dd ? 2 * Math.atan(tv * d / dd) * 180 / Math.PI : fov };
  },
  go(F, quick) { this.from = this.now(); this.stack.push(F); this.start(quick); sfx.zoom(); F.enter && F.enter(); },
  back() { if (!this.stack.length) return false; this.from = this.now(); const F = this.stack.pop(); F.exit && F.exit(); this.start(); sfx.zoom(); return true; },
  home() { if (!this.stack.length) return; this.from = this.now(); while (this.stack.length) { const F = this.stack.pop(); F.exit && F.exit(); } this.start(); },
  start(quick) { this.oy = this.op = 0; this.zoom = 1; this.k = quick ? 1 : 0; this.dur = save.d.opt.calm ? .25 : .75; this.goal = null; this.onFocus && this.onFocus(this.focus); },
  now() { const c = eng.cam; return { p: c.position.toArray(), yaw: c.rotation.y, pitch: c.rotation.x, fov: c.fov }; },
  get moving() { return this.k < 1; },
  look(dx, dy) {
    const s = save.d.opt.sens, F = this.focus;
    if (F) { const L = F.lim || [24, 14], m = .0042 * s; this.oy = clamp(this.oy - dx * m, -rad(L[0]), rad(L[0])); this.op = clamp(this.op + dy * m, -rad(L[1]), rad(L[2] ?? L[1])); }
    else { const f = rad(eng.cam.fov) / eng.h * 1.25 * s; this.yaw += dx * f; this.pitch = clamp(this.pitch + dy * f, -1.25, 1.35); }
  },
  pinch(r) { if (this.focus) this.zoom = clamp(this.zoom / r, .5, 1.15); },
  // 층이 나뉜 방은 stage.route가 계단을 거치는 길을 알려 준다
  walkTo(x, z, y = 0) { const q = eng.stage?.route?.(x, z, y) || [[x, z]], f = q.shift(); this.goal = { x: f[0], z: f[1], t: 0, q }; },
  tryMove(dx, dz) {
    const st = eng.stage, R = .24, ok = (x, z) => { const b = st.bounds; if (x < b[0] + R || z < b[1] + R || x > b[2] - R || z > b[3] - R) return false; for (const s of st.solids) if (!s.off && x > s[0] - R && x < s[2] + R && z > s[1] - R && z < s[3] + R) return false; if (st.floor && Math.abs(st.floor(x, z) - this.y) > .42) return false; return true; };
    let m = 0; if (dx && ok(this.x + dx, this.z)) { this.x += dx; m += Math.abs(dx); } if (dz && ok(this.x, this.z + dz)) { this.z += dz; m += Math.abs(dz); } return m;
  },
  tick(dt) {
    const st = eng.stage; if (!st) return;
    if (this.k < 1) this.k = Math.min(1, this.k + dt / this.dur);
    if (!this.focus && !st.busy) {
      const K = this.keys, kx = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0) + this.stick.x, ky = (K.w || K.arrowup ? 1 : 0) - (K.s || K.arrowdown ? 1 : 0) + this.stick.y, L = Math.hypot(kx, ky); let mv = 0;
      if (L > .08) { this.goal = null; const v = 1.9 * dt * Math.min(1, L), ux = kx / L, uy = ky / L, s = Math.sin(this.yaw), c = Math.cos(this.yaw); mv = this.tryMove((ux * c - uy * s) * v, (-ux * s - uy * c) * v); }
      else if (this.goal) {
        const g = this.goal, dx = g.x - this.x, dz = g.z - this.z, D = Math.hypot(dx, dz); g.t += dt; const v = Math.min(D, 2.5 * dt * (g.q.length ? 1 : Math.min(1, .25 + D * 1.3)));
        if (g.q.length && (D < .2 || g.t > 3)) { const f = g.q.shift(); g.x = f[0]; g.z = f[1]; g.t = 0; } else if (D < .03 || g.t > 4) this.goal = null; else { mv = this.tryMove(dx / D * v, dz / D * v); if (mv < v * .15) this.goal = null; }
      }
      if (st.floor) this.y += (st.floor(this.x, this.z) - this.y) * Math.min(1, dt * 9);
      if (mv && !save.d.opt.calm) this.bob += mv * 5.2;
    }
    this.apply(dt);
  },
  apply(dt = 0) {
    const c = eng.cam, a = this.pose(); let q = a;
    if (this.k < 1 && this.from) { const e = ease.io(this.k), f = this.from, y = shortest(f.yaw, a.yaw); q = { p: [0, 1, 2].map(i => lerp(f.p[i], a.p[i], e)), yaw: lerp(f.yaw, y, e), pitch: lerp(f.pitch, a.pitch, e), fov: lerp(f.fov, a.fov, e) }; }
    c.position.set(...q.p); const zg = eng.stage?.zerog && !this.focus && this.k >= 1 && !save.d.opt.calm; if (zg) { this.fl = (this.fl || 0) + dt; c.position.y += Math.sin(this.fl * .7) * .022; } else if (!this.focus && this.k >= 1 && !eng.stage?.zerog) c.position.y += Math.sin(this.bob) * .012; c.rotation.set(q.pitch, q.yaw, zg ? Math.sin(this.fl * .43) * .012 : 0); if (Math.abs(c.fov - q.fov) > .01) { c.fov = q.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld();
  }
};
