// 화면 위에 얹는 것들: 가방, 말풍선, 쪽지, 수첩, 힌트, 메뉴, 결과
import { ic } from './icons.js';
import { save } from '../core/save.js';
import { sfx, setSound } from '../core/audio.js';
import { LANGS, lang } from '../text/index.js';
import { ads } from '../core/ads.js';
import { POLICY } from '../text/policy.js';
import { items } from '../themes/index.js';
import { eng } from '../core/engine.js';

const $ = i => document.getElementById(i), el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
export const fmt = (s, t) => { s = Math.round(s); const m = Math.floor(s / 60); return m ? `${m}${t.min} ${s % 60}${t.sec}` : `${s}${t.sec}`; };
export function makeUI(game) {
  const T = game.text, U = T.ui, ui = { modal: null, thumbs: {} }; let sayT = 0, toastT = 0;
  const btn = (id, icon, label, fn) => { const b = $(id); b.innerHTML = icon; b.setAttribute('aria-label', label); b.onclick = () => { sfx.tap(); fn(); }; };
  btn('b-back', ic.back, U.back, () => game.goBack()); btn('b-hint', ic.hint, U.hint, () => game.hint()); btn('b-log', ic.log, U.log, () => ui.log()); btn('b-menu', ic.menu, U.menu, () => ui.menu());

  for (const b of document.querySelectorAll('.bk')) b.setAttribute('aria-label', U.back);
  ui.show = id => { for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; document.body.dataset.at = id; };
  ui.say = (t, d) => { const c = $('cap'); c.textContent = t; c.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => c.classList.remove('on'), d || Math.max(2600, 1400 + t.length * (lang === 'en' ? 48 : 75))); };
  ui.hush = () => $('cap').classList.remove('on');
  ui.toast = (t, icon) => { const c = $('toast'); c.innerHTML = (icon || '') + '<span></span>'; c.lastChild.textContent = t; c.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => c.classList.remove('on'), 2300); };
  ui.focus = f => { $('b-back').classList.toggle('on', !!f); $('stick').classList.toggle('on', !f && save.d.opt.stick); };

  /* 가방 */
  ui.inv = fresh => { const st = game.stage, b = $('inv'); if (!st) return; b.innerHTML = ''; b.classList.toggle('has', st.inv.length > 0); for (const id of st.inv) { const x = el(`<button class="slot" data-id="${id}"><img alt=""><i></i></button>`); x.firstChild.src = ui.thumbs[id] || ''; x.setAttribute('aria-label', T.items[id][0]); x.setAttribute('aria-pressed', st.sel === id); if (st.sel === id || st.view === id) x.classList.add('sel'); if (fresh === id) x.classList.add('new'); let last = 0; x.onclick = () => { const n = performance.now(); if (items[id].view) { sfx.glass(); game.view(id); ui.say(st.view ? U.lensOn : U.lensOff, 2600); return; } if (st.sel === id) { ui.select(null); game.examine(id); } else { last = n; ui.select(id); sfx.tap(); ui.say(T.items[id][0] + '. ' + U.selected, 2200); } }; b.append(x); } };
  ui.lens = c => { const l = $('lens'); l.className = c ? 'on ' + c : ''; };
  ui.select = id => { const st = game.stage; if (!st) return; st.sel = id; ui.inv(); };

  /* 가운데 창 */
  const sheet = $('sheet'), body = $('sheet-in');
  ui.open = (cls, html, { onclose, sticky } = {}) => { ui.modal = cls; ui.onclose = onclose; ui.sticky = sticky; sheet.className = 'on ' + cls; body.innerHTML = html; if (!sticky) { const x = el(`<button class="x">${ic.x}</button>`); x.setAttribute('aria-label', U.close); x.onclick = () => { sfx.tap(); ui.close(); }; body.append(x); } body.scrollTop = 0; ui.hush(); (body.querySelector('[data-main]') || body.querySelector('.x'))?.focus({ preventScroll: true }); return body; };
  ui.close = () => { if (!ui.modal) return; const f = ui.onclose; ui.modal = null; ui.onclose = null; sheet.className = ''; f && f(); };
  sheet.onclick = e => { if (e.target === sheet && ui.modal && !ui.sticky) ui.close(); };

  const symImg = k => { const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'); x.translate(100, 100); game.theme.emblem(x, k, 150, '#3a2733'); return c.toDataURL(); };
  const picImg = k => { const c = document.createElement('canvas'); c.width = 600; c.height = 440; game.theme.pics[k](c.getContext('2d'), 600, 440); return c.toDataURL('image/jpeg', .9); };
  const paper = id => { const n = game.themeText.notes[id], sym = n[1].startsWith('sym:'), pic = n[1].startsWith('pic:'); return `<article class="paper ${sym ? 'sym' : pic ? 'pic' : n[1]}">${pic ? `<img alt="" src="${picImg(n[1].slice(4))}">` : ''}${sym ? `<img alt="" src="${symImg(n[1].slice(4))}">` : ''}<h2>${n[0]}</h2><p>${n[2].replace(/\n/g, '<br>')}</p></article>`; };
  ui.note = id => { sfx.paper(); ui.open('note', paper(id)); };
  ui.log = pick => { const L = game.log(); if (!L.length) return ui.open('panel', `<h2>${U.log}</h2><p class="dim">${U.logEmpty}</p>`); const cur = pick || L[L.length - 1]; const b = ui.open('note logs', `<nav class="tabs"></nav>` + paper(cur)); const nav = b.querySelector('nav'); L.forEach(id => { const t = el(`<button>${game.themeText.notes[id][0]}</button>`); if (id === cur) t.className = 'on'; t.onclick = () => { sfx.paper(); ui.log(id); }; nav.append(t); }); nav.querySelector('.on').scrollIntoView({ inline: 'center', block: 'nearest' }); };

  /* 힌트 */
  ui.hint = (step, n, onMore, fix) => {
    if (!step) return ui.open('panel', `<h2>${U.hint}</h2><p>${U.hintNone}</p>`); const [id, name, H] = step;
    const b = ui.open('panel hint', `<h2>${U.hint}<small>${name}</small></h2><ol>${H.slice(0, n).map((h, i) => `<li><b>${U.hintStep[i]}</b><span>${h}</span></li>`).join('')}</ol><div class="row"></div>`), r = b.querySelector('.row');
    if (n < H.length) { const ad = ads.ready(), m = el(`<button class="btn" data-main>${n === H.length - 1 ? U.hintAnswer : U.hintMore}${ad ? `<small>${U.adNote}</small>` : ''}</button>`); m.onclick = () => { m.disabled = true; sfx.tap(); onMore(ad); setTimeout(() => { m.disabled = false; }, 1500); }; r.append(m); } else if (fix) { const m = el(`<button class="btn">${fix[0]}</button>`); m.onclick = () => { sfx.tap(); ui.close(); fix[1](); }; r.append(m); }
  };

  /* 메뉴와 설정 */
  ui.langs = w => { w.innerHTML = LANGS.map(([k, n]) => `<button data-l="${k}" lang="${k}" aria-pressed="${k === lang}" class="${k === lang ? 'on' : ''}">${n}</button>`).join(''); w.setAttribute('aria-label', U.lang); w.querySelectorAll('button').forEach(x => x.onclick = () => { sfx.tap(); game.setLang(x.dataset.l); }); };
  const setRows = () => { const o = save.d.opt, tg = (k, l) => `<label class="set"><span>${l}</span><button role="switch" aria-checked="${!!o[k]}" data-k="${k}"><i></i></button></label>`; return `<div class="set"><span>${U.lang}</span><div class="seg langs" role="group"></div></div>` + tg('sound', U.sound) + tg('dots', U.dots) + tg('stick', U.stick) + tg('calm', U.calm) + `<div class="set"><span>${U.sens}</span><div class="seg">${[.65, 1, 1.5].map((v, i) => `<button data-s="${v}" class="${o.sens === v ? 'on' : ''}">${U.sensV[i]}</button>`).join('')}</div></div>`; };
  const bindSet = b => { ui.langs(b.querySelector('.langs')); b.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { const k = x.dataset.k, v = save.d.opt[k] = !save.d.opt[k]; x.setAttribute('aria-checked', v); if (k === 'sound') setSound(v); sfx.switch(); save.put(); ui.focus(game.stage && game.stage.at); }); b.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { save.d.opt.sens = +x.dataset.s; b.querySelectorAll('[data-s]').forEach(y => y.classList.toggle('on', y === x)); sfx.tap(); save.put(); }); };
  ui.menu = () => { const b = ui.open('panel menu', `<h2>${U.menu}</h2>${setRows()}<div class="col"><button class="btn" data-a="go" data-main>${U.resumeGame}</button><button class="btn ghost" data-a="stages">${U.toStages}</button><button class="btn ghost" data-a="re">${U.restart}</button></div>`); bindSet(b); b.querySelector('[data-a=go]').onclick = () => { sfx.tap(); ui.close(); }; b.querySelector('[data-a=stages]').onclick = () => { sfx.tap(); ui.close(); game.leave('stages'); }; b.querySelector('[data-a=re]').onclick = () => { sfx.tap(); ui.ask(U.restartAsk, U.yes, () => game.restart()); }; };
  ui.settings = () => { const b = ui.open('panel menu', `<h2>${U.settings}</h2>${setRows()}<div class="col"><button class="btn ghost" data-a="policy">${U.policy}</button>${ads.privacy() ? `<button class="btn ghost" data-a="adp">${U.adPrivacy}</button>` : ''}<button class="btn ghost warn">${U.wipe}</button></div>`); bindSet(b); b.querySelector('.warn').onclick = () => { sfx.tap(); ui.ask(U.wipeAsk, U.wipeYes, () => game.wipe()); }; b.querySelector('[data-a=policy]').onclick = () => { sfx.tap(); ui.policy(); }; const ap = b.querySelector('[data-a=adp]'); if (ap) ap.onclick = () => { sfx.tap(); ads.openPrivacy(); }; };
  // 닫으면 설정으로 돌아간다
  ui.policy = () => { const P = POLICY[lang]; const b = ui.open('panel policy', `<h2>${P.title}</h2><p>${P.meta}</p>` + P.items.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join('') + `<div class="col"><button class="btn ghost">${U.close}</button></div>`, { onclose: () => ui.settings() }); b.querySelector('.btn').onclick = () => { sfx.tap(); ui.close(); }; };
  ui.ask = (q, yes, fn) => { const b = ui.open('panel ask', `<p>${q}</p><div class="col"><button class="btn warn">${yes}</button><button class="btn ghost" data-main>${U.no}</button></div>`); const [y, n] = b.querySelectorAll('.btn'); y.onclick = () => { sfx.tap(); ui.close(); fn(); }; n.onclick = () => { sfx.tap(); ui.close(); }; };

  /* 이야기 자막 */
  ui.story = (lines, last) => new Promise(res => { let i = 0; const b = ui.open('story', '<p></p><button class="next"></button>', { sticky: true }), p = b.querySelector('p'), n = b.querySelector('.next'); n.textContent = '▸'; n.setAttribute('aria-label', U.next); const put = () => { p.classList.remove('in'); void p.offsetWidth; p.textContent = lines[i]; p.classList.add('in'); }; put(); const go = () => { sfx.paper(); if (++i < lines.length) put(); else { ui.modal = 'x'; ui.close(); sheet.onclick2 = null; b.onclick = null; res(); } }; b.onclick = go; });
  /* 결과 */
  ui.clear = r => { const b = ui.open('clear', `<div class="stamp">${ic.check}</div><h2>${r.name}</h2><p class="lead">${r.line}</p><dl><div><dt>${U.time}</dt><dd>${fmt(r.time, U)}</dd></div><div><dt>${U.hints}</dt><dd>${r.hints}${U.count}</dd></div><div><dt>${r.pet}</dt><dd>${r.sparrow ? U.found : U.missed}</dd></div></dl><ul class="got"></ul><div class="col"><button class="btn" data-main>${r.last ? U.toHome : U.next}</button><button class="btn ghost">${U.toStages}</button></div>`, { sticky: true }); r.ach.forEach(a => b.querySelector('.got').append(el(`<li><b>${T.ach[a][0]}</b><span>${T.ach[a][1]}</span></li>`))); const [x, y] = b.querySelectorAll('.btn'); x.onclick = () => { sfx.tap(); ui.modal = 'x'; ui.close(); r.go(); }; y.onclick = () => { sfx.tap(); ui.modal = 'x'; ui.close(); game.leave('stages'); if (r.last) ads.end(); }; };
  /* 물건 살펴보기 */
  ui.exam = (id, onclose) => { const e = $('exam'); e.classList.add('on'); $('exam-t').textContent = T.items[id][0]; $('exam-d').textContent = T.items[id][1]; $('exam-x').innerHTML = ic.x; $('exam-x').setAttribute('aria-label', U.close); $('exam-x').onclick = () => { sfx.tap(); onclose(); }; };
  ui.examOff = () => $('exam').classList.remove('on');
  return ui;
}
