// 시험용 설정 없이 실제 화면 그대로: 첫 화면 → 1번 방 → 이야기 → 플레이 화면
import { open } from './lib.mjs'; const p = await open({}); await p.waitForTimeout(800); await p.click('#home-b button'); await p.click('#themes-l .world'); await p.click('#stages-l .st');
for (let i = 0, n = 0; i < 120; i++) { const m = await p.evaluate(() => [EW.game.ui.modal, EW.game.stage && !EW.game.loading && !EW.game.stage.busy]); if (m[0] === 'story') { await p.mouse.click(206, 446); n++; } else if (m[1] && n) break; await p.waitForTimeout(300); }
await p.waitForTimeout(1500); await p.screenshot({ path: 'shots/real.jpg', type: 'jpeg', quality: 85 }); console.log('콘솔', p.errs.length, p.errs.join('\n')); await p.done();
