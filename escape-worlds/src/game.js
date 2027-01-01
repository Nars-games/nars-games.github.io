// 게임 전체 흐름: 첫 화면 → 테마 → 방 고르기 → 플레이 → 결과
import * as THREE from 'three';
import { eng } from './core/engine.js';
import { save } from './core/save.js';
import { sound, sfx, setSound, startAmbient, stopAmbient, initAudio, pauseAudio } from './core/audio.js';
import { tweens, tween, wait, ease } from './core/util.js';
import { player } from './player/player.js';
import { initInput, input } from './player/input.js';
import { Stage } from './stage/stage.js';
import { makeUI, fmt } from './ui/ui.js';
import { ic } from './ui/icons.js';
import { exam, shootThumbs } from './ui/exam.js';
import { THEMES } from './themes/index.js';
import { text, lang, setText, guess } from './text/index.js';
import { ads } from './core/ads.js';

const $ = i => document.getElementById(i), frames = n => new Promise(r => { const f = () => n-- > 0 ? requestAnimationFrame(f) : r(); f(); });
export const game = {
  get text() { return text; }, theme: null, i: 0, stage: null, rec: null,
  get themeText() { return text[this.theme.id]; },
  init(saved) {
    save.load(saved); setText(save.d.opt.lang || guess()); sound.on = save.d.opt.sound; this.ui = makeUI(this); exam.game = this;
    try { eng.init($('cv')); } catch (e) { $('home').hidden = true; $('nogl').hidden = false; $('nogl').textContent = text.ui.noWebgl; return; }
    initInput($('cv'), this); player.onFocus = f => this.ui.focus(f); eng.onFrame.push(dt => player.tick(dt)); eng.onFrame.push(dt => { if (this.rec && !this.ui.modal) this.rec.t = (this.rec.t || 0) + dt; }); eng.onRestore = () => { if (this.stage) this.play(this.i); };
    document.addEventListener('visibilitychange', () => { eng.paused = document.hidden; pauseAudio(document.hidden); this.store(true); }); addEventListener('pagehide', () => this.store(true));
    for (const b of document.querySelectorAll('.bk')) { b.innerHTML = ic.back; b.onclick = () => { sfx.tap(); this[b.dataset.to](); }; }
    this.home(); window.claude?.hot?.snapshot?.(() => save.d);
  },
  // 언어를 바꾸면 단추와 물건 그림을 새로 만들고, 방 안이었으면 그 자리에서 방을 다시 짓는다
  setLang(l) { if (l === lang || this.loading) return; save.d.opt.lang = l; setText(l); this.ui.hush(); this.ui.close(); exam.reset(); this.ui = makeUI(this); if (this.stage) { this.store(true); this.play(this.i); } else this.home(); save.put(); },
  /* 화면 */
  home() {
    const U = text.ui, th = THEMES.find(q => q.id === save.d.last && save.d.themes[q.id]?.cur != null) || THEMES.find(q => save.d.themes[q.id]?.cur != null), t = th && save.d.themes[th.id], on = !!t; this.ui.show('home'); $('home-n').innerHTML = `${U.brand}<small>${U.sub}</small>`; this.ui.langs($('home-l')); $('home-t').textContent = U.tag; const b = $('home-b'); b.innerHTML = '';
    const add = (l, c, f) => { const x = document.createElement('button'); x.className = 'btn ' + c; x.textContent = l; x.onclick = () => { initAudio(); sfx.tap(); f(); }; b.append(x); };
    if (on) add(`${U.resume}`, '', () => { this.theme = th; this.play(t.cur); }); add(U.themes, on ? 'ghost' : '', () => this.themes()); add(U.records, 'ghost', () => this.records()); add(U.settings, 'ghost', () => this.ui.settings());
  },
  themes() {
    const U = text.ui, w = $('themes-l'); this.ui.show('themes'); w.innerHTML = ''; $('themes-h').textContent = U.themes;
    THEMES.forEach((th, k) => { const q = text.themes[th.id], d = save.d.themes[th.id], n = d ? Object.values(d.stages).filter(s => s.done).length : 0, a = document.createElement('button'); a.className = 'world big'; a.dataset.id = th.id; a.innerHTML = `<img alt="" src="${window.ART?.[th.cover] || ''}"><span class="in"><b></b><i></i><em>${n}${U.of}${th.stages.length}</em></span>`; a.querySelector('b').textContent = q.name; a.querySelector('i').textContent = q.line; a.onclick = () => { initAudio(); sfx.tap(); this.theme = th; this.stages(); }; w.append(a); });
    text.themes.soon.forEach(([n, l], k) => { const a = document.createElement('div'); a.className = 'world soon w' + k; a.innerHTML = `${SOON[k]}<span class="in"><b></b><i></i><em>${U.soon}</em></span>`; a.querySelector('b').textContent = n; a.querySelector('i').textContent = l; w.append(a); });
  },
  stages() {
    const U = text.ui, th = this.theme, d = save.theme(th.id), w = $('stages-l'); this.ui.show('stages'); $('stages-h').textContent = text.themes[th.id].name; w.innerHTML = '';
    th.stages.forEach((s, i) => { const r = d.stages[i] || {}, open = i < d.open, a = document.createElement('button'); a.className = 'st' + (open ? '' : ' lock') + (r.done ? ' done' : ''); a.disabled = !open; a.innerHTML = `<img alt="" src="${window.ART?.[th.art + (i + 1) + (lang === 'en' ? 'en' : '')] || window.ART?.[th.art + (i + 1)] || ''}"><span class="n">${i + 1}</span><span class="in"><b></b><i></i></span><span class="mk">${open ? (r.done ? ic.check : '') : ic.lock}${r.sparrow ? ic[th.pet] : ''}</span>`; a.querySelector('b').textContent = text.themes[th.id].stages[i]; a.querySelector('i').textContent = !open ? U.locked : r.best ? `${U.best} ${fmt(r.best, U)}` : r.t ? `${U.time} ${fmt(r.t, U)}` : ''; a.onclick = () => { initAudio(); sfx.tap(); this.play(i); }; w.append(a); });
  },
  records() {
    const U = text.ui, S = save.d.stat, sp = Object.values(save.d.themes).reduce((n, t) => n + Object.values(t.stages).filter(s => s.sparrow).length, 0); this.ui.show('records'); $('records-h').textContent = U.records;
    $('records-l').innerHTML = `<dl class="nums">${[[U.stat.clears, S.clears], [U.stat.solved, S.solved], [U.stat.sparrow, `${sp}${U.of}${THEMES.reduce((n, t) => n + t.stages.length, 0)}`], [U.stat.hints, S.hints], [U.stat.time, fmt(S.time, U)]].map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('')}</dl><h3>${U.achT}</h3><ul class="ach">${Object.keys(text.ach).map(k => `<li class="${save.d.ach[k] ? 'on' : ''}"><span>${save.d.ach[k] ? ic.check : ic.lock}</span><div><b>${text.ach[k][0]}</b><i>${text.ach[k][1]}</i></div></li>`).join('')}</ul>`;
  },
  wipe() { save.d.themes = {}; save.d.ach = {}; save.d.last = null; save.d.stat = { time: 0, hints: 0, solved: 0, clears: 0 }; save.put(); this.home(); },
  /* 플레이 */
  async play(i, fresh) { if (i === this.theme.stages.length - 1) ads.prepEnd();
    if (this.loading) return; this.loading = true; const th = this.theme, d = save.theme(th.id), r = d.stages[i] ||= {}; if (fresh || !r.s) Object.assign(r, { s: {}, inv: [...(th.stages[i].carry || [])], t: 0, h: 0, hl: {} }); this.i = i; this.rec = null; d.cur = i; save.d.last = th.id; save.put();
    this.ui.show('play'); const V = $('veil'); V.querySelector('b').textContent = text.themes[th.id].stages[i]; V.querySelector('i').textContent = text.ui.room.replace('{n}', i + 1); V.className = 'on now'; this.ui.focus(null); await frames(3); try { await document.fonts.ready; } catch (e) { }
    this.ui.lens(null); if (this.stage) { this.stage.dispose(); this.stage = null; eng.stage = null; } input.exam = null; eng.over = null;
    { const ids = Object.keys(th.items).filter(k => !this.ui.thumbs[k]); if (ids.length) await shootThumbs(this.ui.thumbs, ids); }
    const st = new Stage(this, th.stages[i], this.themeText['s' + (i + 1)], { s: r.s, inv: r.inv }); this.stage = st; eng.stage = st; const first = !Object.keys(r.s).length; if (first && th.stages[i].init) Object.assign(r.s, JSON.parse(JSON.stringify(th.stages[i].init)));
    await th.stages[i].build(st); st.finish(); player.place(r.at && !first ? r.at : th.stages[i].start); this.rec = r; this.ui.inv(); await frames(2); eng.renderer.compile(st.scene, eng.cam); await frames(3);
    startAmbient(th.stages[i].sound); V.className = 'on'; this.loading = false;
    if (first) { st.busy++; if (!this.skipStory) { await new Promise(r => setTimeout(r, 900)); V.querySelector('b').textContent = V.querySelector('i').textContent = ''; } const intro = i === 0 ? this.themeText.intro : [this.themeText.stageIntro[i]]; if (!this.skipStory) await this.ui.story(intro); V.className = ''; st.busy--; if (i === 0) this.tutorial(); } else V.className = '';
  },
  async tutorial() { const st = this.stage; for (const k of ['look', 'move', 'tap']) { if (this.stage !== st || player.focus || this.ui.modal) return; this.ui.say(text.tut[k], 3600); await new Promise(r => setTimeout(r, 3800)); } },
  restart() { this.play(this.i, true); },
  leave(to) { this.store(true); this.drop(); this[to](); },
  drop() { stopAmbient(); this.ui.lens(null); if (exam.id) exam.close(); this.rec = null; if (this.stage) { this.stage.dispose(); this.stage = null; eng.stage = null; } eng.renderer.clear(); },
  store(now) { if (this.rec && this.stage) this.rec.at = [player.x, player.z, player.yaw * 180 / Math.PI, player.pitch * 180 / Math.PI, player.y]; save.put(); },
  // 안드로이드 뒤로 단추. 처리했으면 true, 첫 화면이라 앱을 내려도 되면 false
  hwBack() { if (this.loading) return true; if (exam.id || this.ui.modal || this.stage) { this.escape(); return true; } const b = document.querySelector('.screen:not([hidden]) .bk'); if (b) { b.click(); return true; } return false; },
  goBack() { if (exam.id) return exam.close(); if (this.stage && !this.stage.busy) player.back(); },
  escape() { if (exam.id) return exam.close(); if (this.ui.modal && !this.ui.sticky) return this.ui.close(); if (this.stage && player.focus) return player.back(); if (this.stage && !this.ui.modal) this.ui.menu(); },
  view(id) { const st = this.stage; if (!st) return; st.view = st.view === id ? null : id; this.ui.lens(st.view && this.theme.items[st.view].view); this.ui.inv(); },
  examine(id) { if (this.stage.busy) return; exam.open(id, this.stage, this); },
  /* 수첩 */
  log() { const d = save.theme(this.theme.id), pre = this.theme.stages.slice(0, this.i).flatMap(s => s.keep), out = []; for (const id of [...pre, ...d.log]) if (!out.includes(id)) { const at = this.theme.stages.findIndex(s => s.notes.includes(id)); if (at <= this.i) out.push(id); } return out; },
  jot(id, quiet) { const d = save.theme(this.theme.id); if (d.log.includes(id)) return; d.log.push(id); save.put(); if (!quiet) this.ui.toast(text.ui.newNote, ic.log); },
  note(id) { this.jot(id, true); this.ui.note(id); },
  pet(k) { return this.themeText.pet?.[k] || text.ui['sparrow' + k] || text.ui.sparrow; },
  sparrow() { const r = this.rec, A = this.theme.ach; r.sparrow = 1; this.ui.toast(this.pet('Get'), ic[this.theme.pet]); const n = Object.values(save.theme(this.theme.id).stages).filter(s => s.sparrow).length; this.reach(A.one); if (n >= this.theme.stages.length) this.reach(A.all); save.put(); },
  reach(k) { if (save.d.ach[k]) return false; save.d.ach[k] = 1; save.put(); return true; },
  solved() { sfx.good(); this.ui.toast(text.ui.solved, ic.check); },
  /* 힌트: 지금 풀 수 있는 첫 퍼즐의 도움말을 한 단계씩 */
  step() { const st = this.stage, list = this.themeText.hints['s' + (this.i + 1)], def = st.def.steps; return list.find(h => !st.s[h[0]] && def[h[0]](st.s, st)) || null; },
  hint() { const st = this.stage; if (!st || st.busy || this.ui.modal || exam.id) return; const h = this.step(), r = this.rec; if (!h) return this.ui.hint(null); const n = r.hl[h[0]] || 0, open = k => { if (k > (r.hl[h[0]] || 0)) { r.hl[h[0]] = k; r.h++; save.d.stat.hints++; save.put(); } const fx = st.fix && st.fix[h[0]]; this.ui.hint(h, k, ad => more(k + 1, ad), fx); };
    // 첫 힌트는 무료. 그다음부터 앱에서는 광고를 끝까지 보면 열리고, 보여 줄 광고가 없으면 그냥 연다
    const more = async (k, ad) => { if (!ad) return open(k); const s = await ads.show(); if (this.stage !== st) return; if (s !== 'no') return open(k); const m = document.querySelector('.hint .btn small'); if (m) m.textContent = text.ui.adSkip; };
    open(Math.max(n, 1)); },
  ripple(p) { const st = this.stage, g = new THREE.Mesh(this._rg ||= new THREE.RingGeometry(.07, .09, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false, depthWrite: false })); g.rotation.x = -Math.PI / 2; g.position.copy(p); g.position.y += .012; st.root.add(g); tween(.5, t => { g.scale.setScalar(.6 + t); g.material.opacity = .7 * (1 - t); }, ease.out).then(() => { st.root.remove(g); g.material.dispose(); }); },
  /* 방을 빠져나감 */
  async clear() {
    const r = this.rec, d = save.theme(this.theme.id), i = this.i, n = this.theme.stages.length; if (!r || this.clearing) return; this.clearing = true; this.rec = null; this.theme.stages[i].keep.forEach(k => this.jot(k, true)); const ach = [], got = k => { if (this.reach(k)) ach.push(k); };
    r.done = 1; r.best = Math.min(r.best || 1e9, r.t); if (!r.h) r.clean = 1; d.open = Math.max(d.open, Math.min(n, i + 2)); const S = save.d.stat; S.clears++; S.time += r.t; got('first'); if (!r.h) got('nohint'); if (r.t < 360) got('fast'); if (i === n - 1) got(this.theme.ach.end); if (this.theme.stages.every((_, k) => d.stages[k]?.clean)) got(this.theme.ach.master);
    const res = { name: text.themes[this.theme.id].stages[i], time: r.t, hints: r.h, sparrow: r.sparrow, pet: this.pet('Name'), ach, last: i === n - 1, line: i === n - 1 ? text.ui.ending : this.themeText.clearLine[i] }; delete r.s; delete r.at; d.cur = i < n - 1 ? i + 1 : null; if (i < n - 1 && d.stages[i + 1]) delete d.stages[i + 1].s; save.put();
    $('veil').querySelector('b').textContent = ''; $('veil').querySelector('i').textContent = ''; $('veil').className = 'on'; sfx.big(); if (i === n - 1 && !this.skipStory) await this.ui.story(this.themeText.ending); else await wait(.6); this.clearing = false; res.go = () => i < n - 1 ? this.play(i + 1, true) : (this.leave('home'), ads.end()); if (res.last) ads.prepEnd(); this.ui.clear(res);
  }
};
const SOON = [ // 준비 중인 테마의 그림. text.themes.soon과 같은 순서
];
