// 앱 아이콘과 스토어 그림. 쓰는 법: node tools/store.mjs icon | feature | shots (영어 그림은 EN=1)
import { open, play } from './lib.mjs'; import fs from 'fs'; import { fileURLToPath } from 'url';
const R = fileURLToPath(new URL('..', import.meta.url)), L = process.env.EN ? 'en' : 'ko', what = process.argv[2], res = R + 'android/app/src/main/res/mipmap-xxxhdpi/';
const BG = `<defs><radialGradient id="g" cx=".5" cy=".46" r=".62"><stop offset="0" stop-color="#4a3470"/><stop offset=".6" stop-color="#271d3f"/><stop offset="1" stop-color="#15121a"/></radialGradient></defs><rect width="108" height="108" fill="url(#g)"/>`;
// 살짝 열린 문, 새어 나오는 빛, 문턱에 선 방문객
const FG = `<defs><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#fff3cf"/></linearGradient><linearGradient id="d" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7d5e"/><stop offset="1" stop-color="#c2402f"/></linearGradient></defs>
<path d="M37 78 L71 78 L80 88 L28 88 Z" fill="#ffd98a" opacity=".38"/><path d="M34 79 V44 A20 20 0 0 1 74 44 V79 Z" fill="#c98f3c"/><path d="M38 79 V44.5 A16 16 0 0 1 70 44.5 V79 Z" fill="url(#l)"/>
<path d="M38 79 V44.5 A16 16 0 0 1 47 30.2 L47 83 Z" fill="url(#d)"/><circle cx="44" cy="59" r="1.5" fill="#ffe2a0"/>
<path d="M51.6 79 C51.6 66 52.6 59.5 58.5 59.5 C64.4 59.5 65.4 66 65.4 79 Z" fill="#241a38"/><circle cx="58.5" cy="54" r="4.7" fill="#241a38"/><path d="M50.8 51.6 H66.2 V53 H50.8 Z M54.2 45.4 H62.8 V52 H54.2 Z" fill="#241a38"/>`;
const svg = (b, box = '0 0 108 108') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="100%" height="100%">${b}</svg>`;
const p = await open({ w: 360, h: 640, dpr: 3 });
if (what === 'icon') for (const [f, b, n, box] of [[res + 'ic_bg.png', BG, 432], [res + 'ic_fg.png', FG, 432], [R + 'store/icon-512.png', BG + FG, 512, '16 16 76 76']]) {
  const q = await p.context().browser().newPage({ viewport: { width: n, height: n } }); await q.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block}</style>${svg(b, box)}`); await q.screenshot({ path: f, omitBackground: true }); await q.close();
}
if (what === 'feature') { const t = await p.evaluate(() => [EW.game.text.ui.brand, EW.game.text.ui.sub]);
  const art = fs.readFileSync(R + 'art/home.jpg').toString('base64'), font = fs.readFileSync(R + 'fonts/SongMyung-Regular.ttf').toString('base64'); const q = await p.context().browser().newPage({ viewport: { width: 1024, height: 500 } });
  await q.setContent(`<style>@font-face{font-family:S;src:url(data:font/ttf;base64,${font})}body{margin:0;width:1024px;height:500px;background:#15121a;font-family:S;color:#fff;position:relative;overflow:hidden}img{position:absolute;right:0;top:-150px;width:680px}i{position:absolute;inset:0;background:linear-gradient(90deg,#15121a 34%,#15121a00 62%)}div{position:absolute;left:64px;top:50%;transform:translateY(-50%)}b{display:block;font-weight:400;font-size:${L === 'ko' ? 116 : 70}px;line-height:1.12}span{display:block;margin-top:20px;font-size:${L === 'ko' ? 42 : 30}px;color:#ffd98a}</style><img src="data:image/jpeg;base64,${art}"><i></i><div><b>${t[0]}</b><span>${t[1]}</span></div>`); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(300); await q.screenshot({ path: `${R}store/feature-${L}.jpg`, type: 'jpeg', quality: 92 }); }
if (what === 'shots') { let n = 0; const S = async () => { await p.waitForTimeout(700); await p.screenshot({ path: `${R}store/${L}-${++n}.jpg`, type: 'jpeg', quality: 88 }); };
  await S(); await p.addStyleTag({ content: '#toast{display:none!important}' });
  for (const [th, i, f] of [['clockmaker', 4, 'clock'], ['bookstore', 1, 'rack'], ['hanok', 0], ['hanok', 1, 'sun'], ['station', 1, 'front'], ['station', 4], ['gallery', 1]]) { await play(p, i, false, th); await p.evaluate(f => { const { player, eng, game } = EW; game.ui.close(); game.ui.hush(); if (f) { player.stack = [game.stage.foci[f]]; player.k = 1; player.oy = player.op = 0; player.onFocus(player.focus); } eng.dirty = true; }, f); await p.waitForTimeout(2600); await S(); } }
console.log(what, L, p.errs); await p.done();
