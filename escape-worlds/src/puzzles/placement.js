// C. 공간 배치: 서랍 밀기, 톱니바퀴 끼우기, 저울 맞추기
import * as THREE from 'three';
import { eng } from '../core/engine.js';
import { clamp, tween, ease, lerp, TAU } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { axisOnScreen } from '../player/input.js';

// 한 방향으로 미는 것(서랍, 레버, 추). stops가 있으면 그 자리에만 멈춘다
export function slide(st, d) {
  const o = d.o.o || d.o, b = o.position.clone(), ax = d.axis, stops = d.stops; let v = d.get(), tw = 0, last = v;
  const show = x => { o.position.set(b.x + ax[0] * x, b.y + ax[1] * x, b.z + ax[2] * x); d.show && d.show(x); }, near = x => stops ? stops.reduce((p, q) => Math.abs(q - x) < Math.abs(p - x) ? q : p) : x;
  const settle = (t, tap) => { const f = v, my = ++tw; v = t; tween(tap ? .3 : .14, k => { my === tw && show(lerp(f, t, k)); }, ease.out); d.set(t); d.done && d.done(t); };
  const D = { put(x, a) { const f = v, my = ++tw; v = x; if (!a) { show(x); return Promise.resolve(); } return tween(a, k => { my === tw && show(lerp(f, x, k)); }, ease.io); }, when: d.when, start() { tw++; v = d.get(); last = near(v); this.moved = 0; this.snd = 0; }, move(x, y, dx, dy) { const s = axisOnScreen(o.parent, ax), L2 = s.x * s.x + s.y * s.y; if (L2 < 1) return; const k = (dx * s.x + dy * s.y) / Math.max(L2, 900); v = clamp(v + k, d.min ?? stops[0], d.max ?? stops[stops.length - 1]); this.moved += Math.abs(k); show(v); if (d.sound && !this.snd && this.moved > .02) { this.snd = 1; d.sound(); } if (stops && !d.sound) { const n = near(v); if (n !== last) { last = n; sfx.detent(); } } }, end(tap) { if (tap && this.moved < .01) return; settle(near(v)); } };
  show(v); st.ent({ ...d.ent, o, f: d.f, when: d.when, drag: D, id: d.id, use: d.use, silent: true, tap: () => { v = d.get(); const S = stops || [d.min, d.max], i = S.indexOf(near(v)); d.sound ? d.sound() : sfx.detent(); settle(S[(i + 1) % S.length], true); } }); return D;
}
// 서랍: 열림 여부만 기억한다
export function drawer(st, d) { const len = d.len || .24; return slide(st, { sound: sfx.drawer, ...d, stops: [0, len], get: () => st.s[d.key] ? len : 0, set: v => st.set(d.key, v > len / 2 ? 1 : 0), done: v => d.done && d.done(v > 0) }); }

// 톱니바퀴 축. pegs: [{p:[x,y,z]}], gears: {아이템:{r, make(part)}}. 맞물리면 실제 비율대로 돈다
export function gearTrain(st, d) {
  const slots = d.pegs.map((pg, i) => {
    const g = st.part(d.parent, pg.p); const models = {}; for (const id in d.gears) { const p = st.part(g, null); d.gears[id].make(p); p.end(); p.o.visible = false; models[id] = p.o; }
    const refresh = () => { const cur = d.get()[i]; for (const id in models) models[id].visible = cur === id; st.dirty = true; }; refresh();
    st.ent({ id: 'peg' + i, o: g.o, size: [pg.hit || .17, pg.hit || .17, .1], f: d.f, when: d.when, silent: true, use: id => { if (!d.gears[id]) return false; if (d.locked && d.locked()) return false; const a = [...d.get()]; if (a[i]) st.give(a[i]); a[i] = id; st.take(id); d.set(a); refresh(); sfx.metal(); tween(.25, k => { g.o.position.z = pg.p[2] + (1 - k) * .12; st.dirty = true; }, ease.out).then(() => d.done()); return true; }, tap: () => { const a = [...d.get()]; if (d.locked && d.locked()) return; if (!a[i]) { sfx.tap(); st.say(d.empty); return; } const id = a[i]; a[i] = null; d.set(a); refresh(); st.give(id); d.done(); } });
    return { g: g.o, refresh, models };
  });
  return { slots, ok: () => d.pegs.every((p, i) => d.get()[i] === p.want), turn(a) { d.pegs.forEach((p, i) => { const id = d.get()[i]; if (id) slots[i].g.rotation.z = a * p.ratio + (p.phase || 0); }); } };
}
