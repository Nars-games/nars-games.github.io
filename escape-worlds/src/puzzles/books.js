// 책 다루기: 자리 바꿔 꽂기, 앞뒤로 뒤집어 꽂기, 레일을 따라 움직이는 사다리
import { eng } from '../core/engine.js';
import { clamp, tween, ease, lerp } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { player } from '../player/player.js';
import { axisOnScreen } from '../player/input.js';

// 나란히 꽂힌 것들의 차례를 바꾼다. 두 개를 차례로 누르거나, 하나를 옆으로 끌어 옮긴다
export function swapRow(st, d) {
  const n = d.w.length, gap = d.gap ?? .002, lift = d.lift ?? .05, base = d.z || 0, L = d.w.reduce((a, b) => a + b + gap, 0); let ord = [...st.s[d.key]], sel = null;
  const xs = o => { let x = -L / 2; const r = []; o.forEach(i => { r[i] = x + (d.w[i] + gap) / 2; x += d.w[i] + gap; }); return r; };
  const X0 = xs(ord), P = d.w.map((w, i) => { const p = st.part(d.parent, [X0[i], 0, base]); d.make(p, i); p.end(d.end); return p; }), tw = P.map(() => 0);
  const to = (i, x, z, t = .22) => { const o = P[i].o.position, a = o.x, b = o.z, k = ++tw[i]; return tween(t, u => { if (k !== tw[i]) return; o.x = lerp(a, x, u); o.z = lerp(b, z, u); st.dirty = true; }, ease.out); };
  const lay = skip => { const x = xs(ord); ord.forEach(i => { if (i !== skip) to(i, x[i], base + (i === sel ? lift : 0)); }); return x; };
  const commit = () => { st.set(d.key, [...ord]); d.done && d.done(ord); };
  const tap = i => { if (sel === null) { sel = i; sfx.book(); lay(); } else if (sel === i) { sel = null; sfx.book(); lay(); } else { const a = ord.indexOf(sel), b = ord.indexOf(i);[ord[a], ord[b]] = [ord[b], ord[a]]; sel = null; sfx.book(); lay(); commit(); } };
  P.forEach((p, i) => {
    const o = p.o, drag = {
      start() { this.m = 0; this.ch = false; }, move(x, y, dx, dy) {
        const s = axisOnScreen(o.parent, [1, 0, 0]), L2 = s.x * s.x + s.y * s.y; if (L2 < 1) return; const k = (dx * s.x + dy * s.y) / L2; this.m += Math.abs(k); if (this.m < .008) return; if (!this.up) { this.up = 1; sel = null; sfx.book(); lay(i); } tw[i]++; o.position.x = clamp(o.position.x + k, -L / 2, L / 2); o.position.z = base + lift;
        for (; ;) { const t = xs(ord), a = ord.indexOf(i), l = ord[a - 1], r = ord[a + 1]; if (l !== undefined && o.position.x - d.w[i] / 2 < t[l]) { ord[a] = l; ord[a - 1] = i; } else if (r !== undefined && o.position.x + d.w[i] / 2 > t[r]) { ord[a] = r; ord[a + 1] = i; } else break; this.ch = true; sfx.detent(); lay(i); }
      }, end() { if (!this.up) return; this.up = 0; lay(); sfx.thud(); if (this.ch) commit(); }
    };
    const h = d.h[i] ?? d.h; st.ent({ id: d.id + i, o, size: [d.w[i], h, d.d + .02], c: [0, h / 2, .01], f: d.f, when: d.when, drag, silent: true, tap: () => tap(i) });
  });
  if (d.f) st.tickAdd(() => { if (sel !== null && ![].concat(d.f).includes(st.at)) { sel = null; lay(); } }); // 자리를 떠나면 든 것을 내려놓는다
  return { P, get ord() { return ord; }, put(o, a = .5) { ord = [...o]; sel = null; const x = xs(ord); return Promise.all(ord.map(i => to(i, x[i], base, a))); } };
}
// 앞뒤로 뒤집는 책. 값은 0(책등이 앞) 또는 1(책배가 앞)
export function flipRow(st, d) {
  let x = -d.w.reduce((a, b) => a + b + .002, 0) / 2; return d.w.map((w, i) => {
    const p = st.part(d.parent, [x + w / 2, 0, 0]); x += w + .002; d.make(p, i); p.end(); const o = p.o; let tw = 0; o.rotation.y = st.s[d.key][i] ? Math.PI : 0;
    const flip = (v, quick) => { const f = o.rotation.y, t = v ? Math.PI : 0, k = ++tw; return tween(quick || .55, u => { if (k !== tw) return; const out = Math.sin(Math.min(1, u) * Math.PI); o.position.z = out * d.out; o.rotation.y = lerp(f, t, clamp((u - .15) / .7, 0, 1)); st.dirty = true; }, ease.io); };
    st.ent({ id: d.id + i, o: d.parent, size: [w, d.h[i], d.d + .03], c: [o.position.x, d.h[i] / 2, .015], f: d.f, when: d.when, silent: true, tap: () => { const a = [...st.s[d.key]]; a[i] = a[i] ? 0 : 1; st.set(d.key, a); sfx.book(); flip(a[i]).then(() => d.done(st.s[d.key])); } }); return { p, flip };
  });
}
// 레일 사다리. 끌면 레일을 따라 움직이고, 누르면 올라간다
export function railLadder(st, d) {
  const o = d.o.o || d.o, ax = d.axis || 'x'; let tw = 0, v = d.stops[st.s[d.key]]; o.position[ax] = v; const near = x => d.stops.reduce((b, q, i) => Math.abs(q - x) < Math.abs(d.stops[b] - x) ? i : b, 0), dir = ax === 'x' ? [1, 0, 0] : [0, 0, 1]; let last = st.s[d.key];
  const put = x => { v = x; o.position[ax] = x; st.dirty = true; d.moved && d.moved(x); }, settle = (i, t = .25) => { const f = v, k = ++tw; return tween(t, u => { if (k === tw) put(lerp(f, d.stops[i], u)); }, ease.out); };
  const drag = { when: () => !d.locked || !d.locked(), start() { tw++; this.m = 0; last = near(v); }, move(x, y, dx, dy) { const s = axisOnScreen(o.parent, dir), L2 = s.x * s.x + s.y * s.y; if (L2 < 1) return; const k = (dx * s.x + dy * s.y) / Math.max(L2, 900) * (d.gain || 1); this.m += Math.abs(k); if (this.m < .03) return; put(clamp(v + k, d.stops[0], d.stops[d.stops.length - 1])); const n = near(v); if (n !== last) { last = n; sfx.roll(); } }, end(tap) { if (tap && this.m < .03) return; const i = near(v); sfx.thud(); settle(i); if (i !== st.s[d.key]) { st.set(d.key, i); d.done && d.done(i); } } };
  if (!d.noEnt) st.ent({ id: d.id, o, size: d.size, c: d.c, f: d.f, when: d.when, drag, silent: true, pri: 1, tap: () => { if (d.locked && d.locked()) return d.onLocked(); d.climb(); } }); return { put, settle, near, drag, get v() { return v; } };
}
