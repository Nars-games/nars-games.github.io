// 힌트 광고: 가짜 앱 다리(window.AndroidAds)를 넣고 본다. node tools/ads.mjs
import { open, play } from './lib.mjs'; const p = await open({ w: 412, h: 892 }); let bad = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) bad++; };
const n = () => p.evaluate(() => document.querySelectorAll('.hint li').length), small = () => p.evaluate(() => document.querySelector('.hint .btn small')?.textContent || ''), shows = () => p.evaluate(() => F.shows);
await play(p, 0, false, 'clockmaker'); await p.evaluate(() => EW.game.ui.close()); await p.click('#b-hint'); ok(await n() === 1 && !await small(), '웹: 첫 힌트, 광고 안내 없음'); await p.click('.hint .btn'); ok(await n() === 2, '웹: 광고 없이 다음 힌트');
await p.addInitScript(() => { window.F = { ready: true, res: 'ok', shows: 0, prv: 0 }; window.AndroidAds = { ready: () => F.ready, show: () => { F.shows++; setTimeout(() => EWAds.done(F.res), 120); }, privacyNeeded: () => true, privacy: () => { F.prv++; } }; });
await p.reload(); await p.waitForFunction(() => window.EW?.game.ui); await play(p, 0, false, 'bookstore'); await p.evaluate(() => EW.game.ui.close());
const W = () => p.waitForTimeout(400);
await p.click('#b-hint'); ok(await n() === 1 && await shows() === 0, '앱: 첫 힌트는 광고 없이'); ok(!!await small(), '앱: 단추에 광고 안내'); await p.screenshot({ path: 'shots/ad1.jpg', type: 'jpeg' });
await p.evaluate(() => { F.res = 'no'; }); await p.click('.hint .btn'); await W(); ok(await n() === 1 && await shows() === 1, '중간에 닫으면 안 열림'); ok(/끝까지/.test(await small()), '단추에 끝까지 보라는 안내'); await p.screenshot({ path: 'shots/ad2.jpg', type: 'jpeg' });
await p.waitForTimeout(1300); await p.evaluate(() => { F.res = 'ok'; }); await p.click('.hint .btn'); await W(); ok(await n() === 2, '끝까지 보면 열림');
await p.evaluate(() => { F.res = 'fail'; }); await p.click('.hint .btn'); await W(); ok(await n() === 3, '광고가 못 뜨면 그냥 열림'); const s = await shows();
await p.click('#sheet .x'); await p.click('#b-hint'); ok(await n() === 3 && await shows() === s, '이미 본 힌트는 다시 봐도 광고 없음');
await play(p, 1, false, 'bookstore'); await p.evaluate(() => { EW.game.ui.close(); F.ready = false; }); await p.click('#b-hint'); ok(!await small(), '준비된 광고가 없으면 안내도 없음'); await p.evaluate(() => { F.ready = true; }); await p.click('.hint .btn'); await W(); ok(await n() === 2 && await shows() === s, '안내 없던 단추는 광고를 띄우지 않음');
await p.evaluate(() => { EW.game.ui.close(); EW.game.ui.settings(); }); await p.click('[data-a=adp]'); ok(await p.evaluate(() => F.prv) === 1, '광고 개인정보 설정 단추'); await p.screenshot({ path: 'shots/ad3.jpg', type: 'jpeg' });
console.log('실패', bad, '콘솔', p.errs.length, p.errs.join('\n')); await p.done(); process.exit(bad || p.errs.length ? 1 : 0);
