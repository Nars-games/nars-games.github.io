// 수상한 미술관 방별 풀이 순서
const dialTo = async (B, id, get, to, done, n) => { for (let i = 0; i < 12; i++) { const s = await B.s(), v = get(s); if (s[done] || v === to) return; const d = ((to - v + n / 2) % n + n) % n - n / 2; await B.turn(id, d * 360 / n); } B.fails.push('안 돌아감 ' + id); };
const read = async (B, ...ids) => { for (const id of ids) { await B.home(); await B.tap(id); await B.close(); } };
const cyc = async (B, id, get, to, done, n = 8) => { for (let q = 0; q < n; q++) { const s = await B.s(); if (s[done] || get(s) === to) return; await B.tap(id); } };
const arrange = async (B, id, key, to, done) => { for (let i = 0; i < to.length; i++) { const s = await B.s(); if (done && s[done]) return; if (s[key][i] === to[i]) continue; await B.tap(id + s[key][i]); await B.tap(id + to[i]); } };
export const rooms = [
  async B => {
    await read(B, 'inviteN'); await B.go('mini'); for (const k of (await B.s()).mk || []) if (!['vase', 'clock', 'bench', 'bust'].includes(k)) await B.tap('mm_' + k); for (const k of ['vase', 'clock', 'bench', 'bust']) { const s = await B.s(); if (!s.mini && !s.mk.includes(k)) await B.tap('mm_' + k); } await B.expect('mini', '달라진 것 넷'); await B.go('drawR'); await B.tap('i:gTicket');
    await B.go('thread'); for (let i = 0; i < 5; i++) await dialTo(B, 'th' + i, s => s.th[i], 0, 'thread', 12); await B.expect('thread', '금실 잇기'); await B.go('hole'); await B.tap('i:scr1'); await B.close();
    await B.go('gate'); await B.tap('gateN'); await B.close(); await B.use('gTicket', 'slotT', 'tin'); await B.resume(); await B.go('gate'); for (const [i, v] of [1, 0, 1, 1, 0].entries()) await cyc(B, 'lv' + i, s => s.lv[i], v, 'gate', 2); await B.expect('gate', '입장권 기계');
  },
  async B => {
    await read(B, 'gazeN'); await B.go('gaze'); for (const i of [0, 4, 3, 1, 5, 2]) { const s = await B.s(); if (!s.gaze && !s.gz.includes(i)) await B.tap('pt' + i); } await B.expect('gaze', '눈길 따라가기'); await B.go('dwF'); await B.tap('i:gFace');
    await B.go('lentP'); await B.p.mouse.move(206, 300); await B.p.mouse.down(); await B.p.mouse.move(330, 300, { steps: 6 }); await B.p.mouse.up(); await B.go('cab'); for (const [i, v] of [3, 1, 4, 2].entries()) await cyc(B, 'kc' + i, s => s.kc[i], v, 'lent', 5); await B.expect('lent', '두 마음 그림'); await B.go('cab'); await B.tap('whoN'); await B.close(); await B.tap('i:scr2'); await B.close();
    await B.go('pillar'); await B.use('gFace', 'gap', 'fin'); await B.resume(); await B.go('pillar'); for (let i = 0; i < 3; i++) await cyc(B, 'fc' + i, s => s.fc[i] % 4, 0, 'face', 4); await B.expect('face', '관장의 얼굴');
  },
  async B => {
    await read(B, 'holeN'); await B.go('plug'); for (const [b, i] of [[0, 2], [1, 5]]) if (!(await B.s()).pd[b]) { for (let q = 0; q < 3 && !(await B.s()).pd[b]; q++) { await B.tap('so' + i); await B.tap('bd' + b); } } await B.expect('plug', '세 구멍'); await B.go('dwS'); await B.tap('i:gHand');
    await B.go('mobile'); await B.tap('mobN'); await B.close(); await arrange(B, 'wt', 'mo', [3, 2, 5, 1, 4], 'mobile'); await B.expect('mobile', '모빌'); await B.go('boxM'); await B.tap('i:gKey'); await B.tap('i:scr3'); await B.close();
    await B.go('wire'); await B.use('gHand', 'wrist', 'hin'); await B.resume(); await B.go('wire'); await B.drag('turnW', 90, 0); await B.go('names'); await B.use('gKey', 'glassN', 'gop'); await B.resume(); await B.go('names'); for (const i of (await B.s()).nm) if (i !== 1 && i !== 6) await B.tap('nm' + i); for (const i of [1, 6]) { const s = await B.s(); if (!s.wire && !s.nm.includes(i)) await B.tap('nm' + i); } await B.expect('wire', '숨은 그림 둘');
  },
  async B => {
    await read(B, 'grandN', 'pressN'); await B.go('vase'); for (let i = 0; i < 4; i++) for (let q = 0; q < 12; q++) { const s = await B.s(); if (s.vase || !s.vs[i]) break; await B.tap('vs' + i); } await B.expect('vase', '꽃병'); await B.go('vase'); await B.tap('i:gPaint');
    await B.go('press'); await arrange(B, 'pl', 'pl', [0, 1, 2, 3, 4]); if (!(await B.s()).print) await B.tap('doP'); await B.expect('print', '판화'); await B.go('dwP'); await B.tap('i:gBrush'); await B.tap('i:scr4'); await B.close();
    await B.go('stage'); for (const [i, v] of [2, 5, 1, 4].entries()) await cyc(B, 'tk' + i, s => s.th4[i], v, 'theater', 8); await B.expect('theater', '조각 무대'); await B.go('paintg'); await B.use('gPaint', 'last', 'pin'); await B.resume(); await B.go('paintg'); await B.use('gBrush', 'last', 'enter'); await B.expect('enter', '그림에 붓 대기');
  },
  async B => {
    await read(B, 'talkN'); await B.go('bridge'); for (let i = 0; i < 3; i++) await cyc(B, 'isl' + i, s => s.isl[i], 0, 'bridge', 9); await B.expect('bridge', '눈으로 잇는 길');
    await B.go('gem'); const W = await B.ev(() => EW.game.stage.gemWant()); for (let i = 0; i < 12; i++) for (let q = 0; q < 5; q++) { const s = await B.s(); if (s.gem || s.gm[i] === W[i]) break; const a = await B.ev(i => { const st = EW.game.stage; st.gemFace(i); EW.eng.step(.04); return st.gemAt(i); }, i); if (a.hit !== i) B.fails.push('보석 면이 어긋남 ' + i); await B.p.mouse.click(a.x, a.y); await B.settle(2); } await B.expect('gem', '네 빛깔 보석'); await B.go('dirF'); await B.home();
    await B.go('canvas'); await cyc(B, 'dz_top', s => s.dr[0], 0, 'draw', 3); await cyc(B, 'dz_lo', s => s.dr[1], 2, 'draw', 4); await cyc(B, 'dz_win', s => s.dr[2], 1, 'draw', 3); if (!(await B.s()).draw && (await B.s()).dr[3]) await B.tap('dz_kL'); await B.expect('draw', '문 그리기'); await B.go('dirF'); await B.tap('i:gKnob'); await B.resume();
    await B.go('doorF'); await B.use('gKnob', 'knobP', 'kin'); await B.expect('last', '손잡이 달기');
  }
];
