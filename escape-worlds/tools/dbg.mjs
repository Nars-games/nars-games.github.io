import { open, play, shot } from './lib.mjs'; const p = await open(); await play(p, 0); 
await p.evaluate(()=>{const {player,game}=EW;player.go(game.stage.foci.counter)}); await p.waitForTimeout(2500);
console.log(await p.evaluate(() => JSON.stringify({k:EW.player.k,pose:EW.player.pose(),cam:EW.eng.cam.position.toArray(),busy:EW.game.stage.busy})));
const fps=await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>3000?r(n/3):requestAnimationFrame(f)};f()})); console.log('fps',fps);
console.log(p.errs.join('\n')); await p.done();
