// 무중력 우주정거장 방별 풀이 순서
const arrange = async (B, id, key, to, done) => { for (let r = 0; r < 2; r++) for (let i = 0; i < to.length; i++) { const s = await B.s(); if (done && s[done]) return; if (s[key][i] === to[i]) continue; await B.tap(id + s[key][i]); await B.tap(id + to[i]); } };
const dialTo = async (B, id, get, to, done, n = 24) => { for (let i = 0; i < 12; i++) { const s = await B.s(), v = get(s); if (s[done] || v === to) return; const d = ((to - v + n / 2) % n + n) % n - n / 2; await B.turn(id, d * 360 / n); } B.fails.push('안 돌아감 ' + id); };
const read = async (B, ...ids) => { for (const id of ids) { await B.home(); await B.tap(id); await B.close(); } };
export const rooms = [
  async B => {
    await read(B, 'sos'); await B.go('sun'); await dialTo(B, 'wheel', s => s.wing, 7, 'sun'); await B.expect('sun', '태양 날개');
    await B.go('turn'); const path = await B.ev(() => EW.game.stage.solveTurn()); for (const i of path) if (!(await B.s()).turn) await B.tap('roll' + i); await B.expect('turn', '자세 맞추기'); await B.go('box'); await B.tap('i:wrench');
    await B.go('hatch'); await B.tap('boltN'); await B.close(); for (const i of [0, 2, 4, 1, 3]) if (!(await B.s()).bolts && !((await B.s()).seq || []).includes(i)) { if ((await B.s()).wr) await B.tap('bolt' + i); else await B.use('wrench', 'bolt' + i); } await B.expect('bolts', '별 순서로 볼트 풀기');
  },
  async B => {
    for (let k = 0; k < 4; k++) { await B.home(); await B.tap('memo' + k); await B.close(); } await B.home(); if ((await B.s()).up !== 0) await B.tap('grab0');
    await B.go('front'); for (let q = 0; q < 3 && !(await B.s()).drawers; q++) for (const i of [3, 2, 1, 0]) { const s = await B.s(); if (!s.drawers && !s.dr.includes(i)) await B.tap('dw' + i); } await B.expect('drawers', '근무 차례대로 서랍'); await B.go('front'); await B.tap('i:marble');
    await B.go('maze'); await B.use('marble', 'board', 'mb'); const P = await B.ev(() => EW.game.stage.solveMaze()); for (const c of P) if (!(await B.s()).maze) await B.tap('mz' + c); await B.expect('maze', '돌리는 구슬 미로'); await B.go('maze'); await B.tap('i:keycard');
    await B.go('pad'); await B.use('keycard', 'reader', 'card'); await B.resume(); await B.go('pad'); for (let q = 0; q < 3 && !(await B.s()).words; q++) for (const i of [4, 0, 2]) if (!(await B.s()).words) await B.tap('key' + i); await B.expect('words', '뒤집어 읽는 말');
  },
  async B => {
    await read(B, 'garN', 'lightN'); await B.go('seeds'); await arrange(B, 'pod', 'sd', [0, 1, 2, 3, 4], 'seeds'); await B.expect('seeds', '흔들어 무게 알기'); await B.go('seeds'); await B.tap('i:bean');
    await B.go('drop'); for (const d of await B.ev(() => EW.game.stage.solveDrop())) if (!(await B.s()).drop) await B.tap('fan' + d); await B.expect('drop', '물방울 상자');
    await B.go('beds'); await B.use('bean', 'bed', 'planted'); await B.resume(); await B.go('beds'); const W = [[1, 0, 1], [0, 1, 1], [1, 1, 0]]; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const s = await B.s(); if (!s.light && s.lt[i][k] !== W[i][k]) await B.tap(`sw${i}${k}`); } await B.expect('light', '섞어 켜는 불빛');
  },
  async B => {
    await read(B, 'orderN'); await B.go('errand'); if (!(await B.s()).errand) { await arrange(B, 'cd', 'cards', [5, 2, 1, 0, 4, 3], 'errand'); await B.tap('go'); } await B.expect('errand', '심부름꾼 카드'); await B.go('errand'); await B.tap('i:battS');
    await B.go('cube'); const to = await B.ev(() => EW.game.stage.solveCube()); for (let i = 0; i < 12; i++) for (let q = 0; q < 4; q++) { const s = await B.s(); if (s.circuit || s.ct[i] === to[i]) break; await B.tap('tile' + i); } await B.expect('circuit', '모서리를 넘는 회로'); await B.go('cube'); await B.tap('i:coreS');
    await B.go('kong'); await B.use('battS', 'slotB', 'pb'); await B.resume(); await B.go('kong'); await B.use('coreS', 'slotC', 'pc'); await B.expect('wake', '콩 깨우기'); await read(B, 'kongT'); await B.go('memory'); await arrange(B, 'ph', 'mem', [0, 1, 2, 3, 4], 'memory'); await B.expect('memory', '기억 사진');
  },
  async B => {
    await B.go('stars'); await B.tap('starN'); await B.close(); await dialTo(B, 'ring0', s => s.gl[0], 7, 'stars'); await dialTo(B, 'ring1', s => s.gl[1], 15, 'stars'); await B.expect('stars', '별자리 유리');
    await B.go('wave'); for (const [i, v] of [4, 3, 5].entries()) for (let q = 0; q < 10; q++) { const s = await B.s(); if (s.wave || s.wv[i] === v) break; if (q < 3) { const px = await B.ev(() => { const e = EW.game.stage.ents.find(x => x.id === 'sl2'), V = e.hit.position.constructor, f = z => EW.eng.toScreen(new V(-1.4, 1, z), {}).x; return Math.abs(f(0) - f(1)); }); await B.drag('sl' + i, (v - s.wv[i]) * .62 / (i === 2 ? 7 : 4) * px, 0); } else await B.tap('sl' + i); } await B.settle(8); await B.expect('wave', '포개지는 물결');
    await B.go('seats'); for (const [i, v] of [0, 3, 2, 1].entries()) for (let q = 0; q < 4; q++) { const s = await B.s(); if (s.seats || s.st4[i] === v) break; await B.tap('seat' + i); } await B.expect('seats', '네 사람의 머리 쪽');
    await B.home(); await B.tap('i:jar'); await B.go('pod'); await B.use('jar', 'seatF', 'fl'); await B.resume(); await B.go('pod'); await B.tap('lever'); await B.expect('last', '꽃과 콩을 태우고 출발');
  }
];
