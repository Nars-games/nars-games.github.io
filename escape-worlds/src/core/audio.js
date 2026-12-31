// 소리는 모두 그 자리에서 만들어 낸다 (외부 음원 없음)
let ac = null, master = null, sfxBus = null, ambBus = null, verb = null, noiseBuf = null;
export const sound = { on: true, amb: null };

export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => { }); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { ac = new AC(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = sound.on ? 1 : 0;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  master.connect(comp); comp.connect(ac.destination);
  sfxBus = ac.createGain(); sfxBus.gain.value = .9; sfxBus.connect(master);
  ambBus = ac.createGain(); ambBus.gain.value = 0; ambBus.connect(master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  verb = ac.createConvolver();
  const L = Math.floor(ac.sampleRate * 1.9), ir = ac.createBuffer(2, L, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < L; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); }
  verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = .5; verb.connect(vg); vg.connect(master);
  if (sound.want) startAmbient(sound.want);
}
export function setSound(on) {
  sound.on = on;
  if (ac) master.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, .04);
}
export function pauseAudio(p) { if (ac) (p ? ac.suspend() : ac.resume()).catch(() => { }); }

function tone(f, { t = 0, d = .3, v = .2, type = 'sine', a = .004, to = 0, wet = .3, bus } = {}) {
  if (!ac) return;
  const at = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + d);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + a); g.gain.exponentialRampToValueAtTime(.0001, at + d);
  o.connect(g); g.connect(bus || sfxBus);
  if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); }
  o.start(at); o.stop(at + d + .05);
}
function noise({ t = 0, d = .1, v = .2, f = 1500, q = 1, type = 'bandpass', to = 0, a = .003, wet = .15, bus } = {}) {
  if (!ac) return;
  const at = ac.currentTime + t, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, at);
  if (to) b.frequency.exponentialRampToValueAtTime(to, at + d);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + a); g.gain.exponentialRampToValueAtTime(.0001, at + d);
  s.connect(b); b.connect(g); g.connect(bus || sfxBus);
  if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); }
  s.start(at, Math.random()); s.stop(at + d + .05);
}
const bell = (f, t = 0, v = .16, d = 1.6) => {
  tone(f, { t, d, v, wet: .5 }); tone(f * 2.76, { t, d: d * .5, v: v * .35, wet: .4 }); tone(f * 5.4, { t, d: d * .22, v: v * .16, wet: .3 });
};
const box = (f, t = 0, v = .14) => { tone(f, { t, d: 1.1, v, type: 'triangle', wet: .5 }); tone(f * 3, { t, d: .35, v: v * .3, wet: .4 }); };

// 부드러운 피아노
const felt = (f, t = 0, v = .1, bus) => { tone(f, { t, d: 2.6, v, a: .012, wet: .6, bus }); tone(f * 2, { t, d: 1.1, v: v * .28, a: .008, wet: .5, bus }); tone(f * 3, { t, d: .4, v: v * .08, wet: .3, bus }); noise({ t, d: .03, v: v * .25, f: 700, q: .8, wet: 0, bus }); };

export const sfx = {
  tap() { noise({ d: .04, v: .1, f: 2400, q: 2 }); },
  tick() { noise({ d: .025, v: .16, f: 3800, q: 4, wet: .05 }); tone(1900, { d: .02, v: .04, wet: 0 }); },
  tock() { noise({ d: .03, v: .14, f: 2100, q: 5, wet: .05 }); },
  detent() { noise({ d: .02, v: .13, f: 3000, q: 3, wet: 0 }); tone(320, { d: .03, v: .05, type: 'square', wet: 0 }); },
  zoom() { noise({ d: .28, v: .05, f: 500, to: 1300, q: .7, a: .1, wet: .1 }); },
  pick() { tone(660, { d: .12, v: .1, type: 'triangle' }); tone(990, { t: .07, d: .2, v: .1, type: 'triangle' }); },
  place() { noise({ d: .06, v: .28, f: 700, q: 1.2 }); tone(190, { d: .1, v: .18, wet: .1 }); },
  metal() { tone(1240, { d: .25, v: .06, wet: .4 }); tone(2130, { d: .18, v: .05, wet: .4 }); noise({ d: .05, v: .18, f: 4200, q: 2 }); },
  no() { tone(170, { d: .13, v: .13, type: 'triangle', wet: .1 }); tone(140, { t: .1, d: .16, v: .13, type: 'triangle', wet: .1 }); },
  drawer() { noise({ d: .42, v: .16, f: 420, to: 820, q: 1.1, a: .06 }); noise({ t: .38, d: .06, v: .22, f: 500, q: 1 }); },
  door() { noise({ d: .5, v: .1, f: 300, to: 700, q: 2, a: .1 }); tone(130, { d: .5, v: .06, to: 210, type: 'sawtooth', a: .1, wet: .2 }); },
  lock() { noise({ d: .04, v: .3, f: 2600, q: 2 }); noise({ t: .09, d: .07, v: .34, f: 1100, q: 1.4 }); tone(240, { t: .09, d: .12, v: .16 }); },
  good() { [523, 659, 784, 1047].forEach((f, i) => bell(f, i * .09, .11, 1.3)); },
  big() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, i * .13, .12, 2.4)); tone(131, { d: 2.6, v: .16, wet: .6 }); },
  bell, box,
  gong() { bell(196, 0, .3, 3.6); bell(294, 0, .1, 3); },
  cuckoo() { for (const t of [0, .85]) { tone(784, { t, d: .22, v: .16, type: 'triangle', a: .02 }); tone(622, { t: t + .28, d: .34, v: .16, type: 'triangle', a: .02 }); } },
  wind() { for (let i = 0; i < 4; i++) noise({ t: i * .045, d: .025, v: .18, f: 2600 + i * 150, q: 5, wet: 0 }); },
  paper() { noise({ d: .22, v: .12, f: 5200, to: 2600, q: .7, a: .03, wet: .05 }); },
  glass() { tone(2350, { d: .4, v: .07, wet: .4 }); tone(3520, { d: .25, v: .04, wet: .4 }); },
  drip() { tone(520, { d: .1, v: .16, to: 1150, wet: .35 }); },
  pour() { noise({ d: .75, v: .12, f: 900, to: 1900, q: 2.5, a: .08 }); for (let i = 0; i < 6; i++) tone(500 + i * 90, { t: i * .11, d: .09, v: .05, to: 900 + i * 90 }); },
  beep() { tone(1180, { d: .08, v: .07, type: 'square', wet: .08 }); },
  beepNo() { tone(300, { d: .2, v: .07, type: 'square', wet: .08 }); },
  hum() { tone(98, { d: 1.2, v: .16, to: 196, type: 'sawtooth', a: .3, wet: .3 }); },
  switch() { noise({ d: .03, v: .32, f: 1700, q: 1.6, wet: .08 }); tone(120, { d: .05, v: .14, wet: 0 }); },
  shimmer() { for (let i = 0; i < 9; i++) tone(1100 + i * 190 + Math.random() * 80, { t: i * .06, d: .7, v: .035, wet: .7 }); },
  note(f) { box(f, 0, .22); },
  // 고서점
  book() { noise({ d: .16, v: .1, f: 900, to: 1700, q: .8, a: .03, wet: .05 }); noise({ t: .13, d: .05, v: .26, f: 420, q: 1 }); tone(120, { t: .13, d: .08, v: .14, wet: .05 }); },
  thud() { noise({ d: .08, v: .32, f: 260, q: .9 }); tone(82, { d: .2, v: .24, wet: .2 }); },
  roll() { noise({ d: .3, v: .12, f: 240, to: 330, q: 1.4, a: .05 }); tone(74, { d: .28, v: .05, type: 'triangle', wet: .1 }); },
  steps() { for (let i = 0; i < 4; i++) { noise({ t: i * .19, d: .05, v: .22, f: 520 + (i & 1) * 160, q: 1.6 }); tone(150 + i * 12, { t: i * .19, d: .06, v: .08, wet: .1 }); } },
  steam() { noise({ d: 2.2, v: .1, f: 3400, to: 5200, q: .6, a: .7 }); tone(1480, { t: .7, d: 1.5, v: .05, to: 1980, a: .5, wet: .4 }); tone(1986, { t: .9, d: 1.2, v: .025, to: 2650, a: .5, wet: .4 }); },
  fire() { noise({ d: .5, v: .16, f: 500, to: 1500, q: .7, a: .08 }); for (let i = 0; i < 5; i++) noise({ t: .3 + i * .13, d: .02, v: .14, f: 1900 + i * 300, q: 3 }); },
  rub() { noise({ d: .09, v: .055, f: 3100, q: .8, a: .02, wet: 0 }); },
  zip() { noise({ d: .2, v: .1, f: 1400, to: 3000, q: 2.2, a: .02, wet: .05 }); tone(520, { t: .16, d: .06, v: .06, type: 'triangle', wet: .1 }); },
  clunk() { tone(96, { d: .3, v: .3, wet: .2 }); noise({ d: .09, v: .36, f: 700, q: 1.2 }); noise({ t: .1, d: .05, v: .16, f: 2100, q: 2 }); },
  stone() { noise({ d: 1.1, v: .2, f: 170, to: 240, q: 1.1, a: .12, wet: .35 }); tone(52, { d: 1, v: .12, type: 'triangle', a: .1, wet: .3 }); },
  meow() { const at = [[620, .1, .13], [880, .16, .2], [560, .3, .26]]; let t = 0; for (const [f, d] of at) { tone(f, { t, d: d + .08, v: .075, to: f * (f > 800 ? .72 : 1.25), type: 'sawtooth', a: .03, wet: .25 }); tone(f * 2, { t, d, v: .03, to: f * 2.2, a: .03, wet: .25 }); t += d * .8; } for (let i = 0; i < 16; i++) noise({ t: .75 + i * .055, d: .045, v: .07 * (1 - i / 22), f: 190, q: 2.4, wet: 0 }); },
  // 한옥
  croak() { for (const t of [0, .26, .62]) for (let i = 0; i < 7; i++) tone(210 - i * 6, { t: t + i * .022, d: .035, v: .1, type: 'square', to: 150, wet: .12 }); },
  water() { noise({ d: .7, v: .13, f: 700, to: 1700, q: 1.8, a: .06 }); for (let i = 0; i < 9; i++) tone(380 + Math.random() * 500, { t: i * .07, d: .08, v: .05, to: 900 + Math.random() * 500, wet: .3 }); },
  pluck(f, t = 0, v = .16) { tone(f, { t, d: 1.5, v, type: 'triangle', to: f * .985, wet: .5 }); tone(f * 2.01, { t, d: .6, v: v * .35, wet: .4 }); noise({ t, d: .03, v: v * .5, f: f * 6, q: 2, wet: .1 }); },
  pluckBus(f, t, v, bus) { tone(f, { t, d: 2.4, v, type: 'triangle', to: f * .985, wet: .7, bus }); tone(f * 2.01, { t, d: .9, v: v * .3, wet: .6, bus }); },
  shutter() { noise({ d: .03, v: .3, f: 3200, q: 2 }); noise({ t: .07, d: .04, v: .26, f: 1800, q: 2 }); noise({ t: .02, d: .5, v: .16, f: 1200, to: 300, q: .6 }); },
  // 우주정거장
  robot() { [880, 1320, 1100, 1760].forEach((f, i) => tone(f, { t: i * .09, d: .11, v: .06, type: 'triangle', to: f * 1.12, wet: .25 })); },
  servo() { tone(210, { d: .32, v: .05, type: 'sawtooth', to: 330, a: .03, wet: .1 }); noise({ d: .3, v: .06, f: 1500, to: 2200, q: 3, a: .03 }); },
  air() { noise({ d: 1.1, v: .15, f: 3600, to: 1100, q: .6, a: .05, wet: .3 }); },
  puff() { noise({ d: .28, v: .14, f: 2400, to: 900, q: .7, a: .01, wet: .15 }); },
  bubble() { for (let i = 0; i < 5; i++) tone(320 + i * 70, { t: i * .07, d: .09, v: .1, to: 640 + i * 110, wet: .3 }); },
  radio() { noise({ d: .5, v: .06, f: 1800, q: 1.5, a: .05 }); [0, .16, .32].forEach(t => tone(1420, { t: .1 + t, d: .08, v: .05, type: 'square', wet: .15 })); },
  chord(a, v = .1) { a.forEach((f, i) => felt(f, i * .13, v)); }
};

// 이어지는 소리 (라디오 잡음처럼 세기를 바꿔 가며 쓰는 것)
export function loopNoise(f, q, type = 'bandpass') {
  if (!ac) return { set() { }, stop() { } };
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0;
  s.connect(b); b.connect(g); g.connect(sfxBus); s.start();
  return { set(v, ff) { g.gain.setTargetAtTime(v, ac.currentTime, .05); if (ff) b.frequency.setTargetAtTime(ff, ac.currentTime, .05); }, stop() { g.gain.setTargetAtTime(0, ac.currentTime, .1); s.stop(ac.currentTime + .6); } };
}

// 방마다 다른 배경 소리. 드문드문 들리는 음은 방의 음계에서 고른다.
let ambStop = null, rainG = [], rainV = 0;
export function setRain(v, t = 3) { rainV = v; if (ac) rainG.forEach(([g, k]) => g.gain.setTargetAtTime(k * v, ac.currentTime, t / 3)); }
export function startAmbient(def) {
  sound.want = def;
  if (!ac) return;
  stopAmbient(true); sound.want = def;
  rainG = []; const nodes = [], timers = [], out = ac.createGain(); out.gain.value = 0; out.connect(master); out.gain.setTargetAtTime(1, ac.currentTime, 1.2);
  const wet = ac.createGain(); wet.gain.value = .55; out.connect(wet); wet.connect(verb);
  for (const n of def.noise || []) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true;
    b.type = n.type || 'lowpass'; b.frequency.value = n.f; b.Q.value = n.q || .5; g.gain.value = n.v; s.connect(b); b.connect(g); g.connect(out); s.start(); nodes.push(s);
    if (n.lfo) { const o = ac.createOscillator(), lg = ac.createGain(); o.frequency.value = n.lfo; lg.gain.value = n.f * .4; o.connect(lg); lg.connect(b.frequency); o.start(); nodes.push(o); }
  }
  for (const h of def.hum || []) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = h.type || 'sine'; o.frequency.value = h.f; g.gain.value = h.v; o.connect(g); g.connect(out); o.start(); nodes.push(o);
  }
  if (def.scale) {
    const play = () => {
      if (ac.state === 'running' && sound.on) {
        const n = 1 + Math.floor(Math.random() * 3); let i = Math.floor(Math.random() * def.scale.length);
        for (let k = 0; k < n; k++) {
          const f = def.scale[i]; i = Math.min(def.scale.length - 1, Math.max(0, i + (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2))));
          (def.voice === 'gaya' ? () => sfx.pluckBus(f, k * .5, .06, out) : def.voice === 'box' ? () => { tone(f, { t: k * .42, d: 2, v: .035, type: 'triangle', wet: .8, bus: out }); tone(f * 3, { t: k * .42, d: .5, v: .01, wet: .8, bus: out }); }
            : () => tone(f, { t: k * .7, d: 3.4, v: .035, a: .9, wet: .8, bus: out }))();
        }
      }
      timers[0] = setTimeout(play, 3800 + Math.random() * 5200);
    };
    timers[0] = setTimeout(play, 2600);
  }
  // 화음을 풀어서 천천히 치는 피아노 (고서점)
  if (def.chords) {
    let k = 0; const play = () => { const c = def.chords[k++ % def.chords.length]; if (ac.state === 'running' && sound.on) c.forEach((f, i) => felt(f, i * def.step + Math.random() * .03, (i ? .034 : .046) * (.8 + Math.random() * .4), out)); timers[2] = setTimeout(play, (c.length * def.step + (k % def.chords.length ? .5 : 5 + Math.random() * 4)) * 1000); }; timers[2] = setTimeout(play, 1800);
  }
  // 비: 고른 빗소리 위로 가까운 빗방울이 드문드문 떨어진다
  if (def.rain) {
    for (const [type, f, q, v] of [['highpass', 2600, .4, .016], ['bandpass', 900, .5, .03], ['lowpass', 260, .5, .05]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(out); s.start(0, Math.random()); nodes.push(s); rainG.push([g, v]); g.gain.setTargetAtTime(v * def.rain, ac.currentTime, 1); }
    rainV = def.rain; const drop = () => { if (ac.state === 'running' && sound.on && rainV > .05) { const f = 900 + Math.random() * 1500; tone(f, { d: .05, v: .014 * rainV, to: f * 1.5, wet: .25, bus: out }); noise({ d: .02, v: .03 * rainV, f: 2400 + Math.random() * 2200, q: 3, wet: .1, bus: out }); } timers[3] = setTimeout(drop, 90 + Math.random() * 420); }; drop();
  }
  if (def.tick) {
    let k = 0; const f = () => { if (ac.state === 'running' && sound.on && def.tick.when()) (k++ & 1 ? sfx.tock : sfx.tick)(); timers[1] = setTimeout(f, def.tick.ms); }; f();
  }
  ambStop = () => { out.gain.setTargetAtTime(0, ac.currentTime, .3); timers.forEach(clearTimeout); nodes.forEach(n => { try { n.stop(ac.currentTime + 1.5); } catch (e) { } }); };
}
export function stopAmbient(keep) { if (ambStop) ambStop(); ambStop = null; if (!keep) sound.want = null; }
