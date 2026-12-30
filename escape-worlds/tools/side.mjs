// 가까이 본 채로 옆으로 끌어 본 화면: node tools/side.mjs 방번호 보기 oy,op ...
import { open, play } from './lib.mjs'; import fs from 'fs'; import { execFileSync } from 'child_process';
const [i, f, ...v] = process.argv.slice(2), p = await open({ w: 412, h: 892 }); await play(p, +i); const o = [];
for (const [k, q] of v.entries()) { const d = await p.evaluate(async ([f, q]) => { const { player, eng, game } = EW; eng.paused = true; player.stack = [game.stage.foci[f]]; player.k = 1; [player.oy, player.op] = q.split(',').map(a => a * Math.PI / 180); eng.dirty = true; eng.step(.01); return document.getElementById('cv').toDataURL('image/jpeg', .86); }, [f, q]); fs.writeFileSync(`shots/s${k}.jpg`, Buffer.from(d.split(',')[1], 'base64')); o.push(`shots/s${k}.jpg`); }
await p.done(); execFileSync('python3', ['tools/sheet.py', 'shots/SIDE.jpg', String(o.length), ...o]);
