import { open, play, shot } from './lib.mjs'; const p = await open(); await p.screenshot({ path: 'shots/home.jpg', type: 'jpeg' }); const t = Date.now(); await play(p, 0); console.log('load', Date.now() - t);
console.log(await p.evaluate(() => { const i = EW.eng.renderer.info; return JSON.stringify({ calls: i.render.calls, tri: i.render.triangles, tex: i.memory.textures, geo: i.memory.geometries }); }));
await shot(p, '1a', [.35, 1.35, 4, -4]); await shot(p, '1b', [1, .9, 70, -8]); await shot(p, '1c', [-1.2, .6, -75, -10]); await shot(p, '1d', [0, -1, 180, 5]);
for (const f of ['counter', ['counter', 'safe'], 'chest', 'door']) await shot(p, '1' + [].concat(f).pop(), null, f); console.log(p.errs.join('\n')); await p.done();
