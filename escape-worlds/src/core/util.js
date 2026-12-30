// 공통 도구: 수학, 부드러운 움직임(트윈), 난수
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;
export const rad = d => d * Math.PI / 180;
export const mod = (a, n) => ((a % n) + n) % n;
export const $ = id => document.getElementById(id);

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ease = {
  io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  back: t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2),
  lin: t => t,
  bounce: t => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375;
    return n * (t -= 2.625 / d) * t + .984375;
  }
};

// 트윈: tween(0.5, t => {...}) 는 약속(Promise)을 돌려준다. 방을 떠나면 모두 버린다.
export const tweens = {
  list: [], speed: 1,
  run(dur, fn, e = ease.io, delay = 0) {
    return new Promise(res => {
      const tw = { t: -delay, dur: Math.max(dur, 1e-4), fn, e, res };
      this.list.push(tw);
      if (!delay) fn(e(0));
    });
  },
  wait(s) { return this.run(s, () => { }, ease.lin); },
  tick(dt) {
    if (!this.list.length) return false;
    dt *= this.speed;
    for (const w of [...this.list]) {
      w.t += dt;
      if (w.t < 0) continue;
      const k = Math.min(1, w.t / w.dur);
      w.fn(w.e(k));
      if (k >= 1) { const i = this.list.indexOf(w); if (i >= 0) { this.list.splice(i, 1); w.res(); } }
    }
    return true;
  },
  clear() { this.list.length = 0; }
};
export const tween = (d, f, e, w) => tweens.run(d, f, e, w);
export const wait = s => tweens.wait(s);
