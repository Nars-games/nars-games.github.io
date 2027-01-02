'use strict';
/* ───────── 아군 명단: 여기 숫자만 고치면 됩니다 ─────────
 rar 등급(N<R<SR<SSR<L) / hp 체력 / atk 공격력 / range 사거리 / speed 이동(초당) / every 공격 주기(초) / wind 선딜(초)
 kb 넉백 횟수 / cost 가격 / cd 재생산(초) / size 크기 / area 범위공격 / fly 공중
 open 이 있으면 그 수만큼 스테이지를 깨면 합류(없으면 뽑기 전용)
 fx 특수능력: crit 확률(피해 2.5배) · slow [확률,초] · stun [확률,초] · push 확률(밀쳐내기) · heal 회복량 */
const RARS=['N','R','SR','SSR','L'];
const RARC={N:'#7d9a8c',R:'#2f8fe0',SR:'#9a4fe0',SSR:'#f0930c',L:'#f0286e'};
const ALLIES={
  tteok:  {rar:'N',ty:'M',name:'떡돌이',desc:'싸고 빠르게 나오는 기본 병사',hp:110,atk:10,range:38,speed:42,every:1.1,wind:.25,kb:3,cost:50,cd:2,size:1,open:0},
  mandu:  {rar:'N',ty:'G',name:'왕만두',desc:'두툼한 만두피로 버티는 방패',hp:480,atk:4,range:36,speed:32,every:1.8,wind:.3,kb:1,cost:100,cd:4,size:1.1,open:0},
  bung:   {rar:'N',ty:'B',name:'붕어빵',desc:'재빠르게 달려들어 연타',hp:210,atk:19,range:40,speed:92,every:.75,wind:.15,kb:4,cost:180,cd:5,size:1,open:1},
  ppeong: {rar:'N',ty:'G',name:'뻥튀기',desc:'가장 싼 값에 우르르 몰려간다',hp:60,atk:6,range:36,speed:58,every:.9,wind:.2,kb:2,cost:30,cd:1,size:.9},
  danmuji:{rar:'N',ty:'B',name:'단무지 닌자',desc:'새콤하게 치고 빠지는 날쌘돌이',hp:95,atk:11,range:38,speed:84,every:.8,wind:.15,kb:3,cost:60,cd:2,size:.92},
  egg:    {rar:'N',ty:'H',name:'삶은 달걀',desc:'껍데기 투구를 쓴 튼튼한 방패',hp:400,atk:7,range:36,speed:36,every:1.5,wind:.3,kb:2,cost:85,cd:3.5,size:1},
  samgak: {rar:'N',ty:'H',name:'삼각김밥',desc:'공격과 수비가 고른 모범생',hp:290,atk:28,range:44,speed:44,every:1.4,wind:.3,kb:3,cost:150,cd:4,size:1},
  goguma: {rar:'N',ty:'M',name:'군고구마',desc:'뜨끈한 속살로 묵직하게 한 방',hp:450,atk:40,range:42,speed:36,every:1.7,wind:.35,kb:2,cost:220,cd:6,size:1.1},
  eomuk:  {rar:'R',ty:'G',name:'어묵꼬치',desc:'뒤에서 국물을 뿌린다',hp:190,atk:42,range:155,speed:30,every:2.6,wind:.5,kb:3,cost:320,cd:8,size:1.25,area:1,open:2},
  hotdog: {rar:'R',ty:'H',name:'핫도그',desc:'한 방이 묵직한 권투 선수',hp:640,atk:105,range:62,speed:38,every:2.1,wind:.45,kb:3,cost:520,cd:12,size:1.35,open:3},
  gimbap: {rar:'R',ty:'H',name:'김밥 형님',desc:'속이 꽉 찬 든든한 주먹',hp:780,atk:48,range:46,speed:38,every:1.4,wind:.3,kb:2,cost:320,cd:8,size:1.15},
  shrimp: {rar:'R',ty:'B',name:'새우튀김',desc:'바삭하게 돌격하는 창기병',hp:280,atk:66,range:52,speed:112,every:1.6,wind:.3,kb:4,cost:280,cd:7,size:1.1,fx:{crit:.2}},
  yogurt: {rar:'R',ty:'G',name:'요구르트 간호사',desc:'뒤에서 동료를 회복시킨다',hp:230,atk:10,range:130,speed:32,every:2.4,wind:.4,kb:3,cost:250,cd:9,size:1,fx:{heal:70}},
  hotteok:{rar:'R',ty:'M',name:'꿀호떡',desc:'끈적한 꿀로 발을 묶는다',hp:620,atk:34,range:60,speed:34,every:1.8,wind:.35,kb:2,cost:340,cd:9,size:1.15,fx:{slow:[.45,2.5]}},
  dakkochi:{rar:'R',ty:'B',name:'닭꼬치 궁수',desc:'멀리서 꼬치 화살을 쏜다',hp:300,atk:78,range:180,speed:32,every:2.3,wind:.45,kb:3,cost:400,cd:10,size:1.2},
  corn:   {rar:'R',ty:'M',name:'옥수수 포병',desc:'팝콘을 쉴 새 없이 쏜다',hp:290,atk:19,range:140,speed:32,every:.6,wind:.15,kb:3,cost:380,cd:10,size:1.1},
  sundae: {rar:'SR',ty:'H',name:'대왕순대',desc:'전장을 쓸어버리는 거대 병기',hp:2300,atk:230,range:88,speed:20,every:3.2,wind:.7,kb:2,cost:1200,cd:35,size:1.9,area:1,open:5},
  ramyeon:{rar:'SR',ty:'M',name:'라면 도사',desc:'뜨거운 면발을 휘둘러 느리게 만든다',hp:1000,atk:105,range:120,speed:30,every:2.4,wind:.5,kb:3,cost:750,cd:18,size:1.4,area:1,fx:{slow:[.35,2.5]}},
  bingsu: {rar:'SR',ty:'G',name:'팥빙수',desc:'눈보라로 적을 꽁꽁 얼린다',hp:800,atk:70,range:135,speed:28,every:3,wind:.5,kb:3,cost:700,cd:18,size:1.35,area:1,fx:{stun:[.35,1.6]}},
  tanghulu:{rar:'SR',ty:'B',name:'탕후루 검객',desc:'반짝이는 설탕 검으로 급소를 벤다',hp:560,atk:140,range:72,speed:66,every:1.5,wind:.25,kb:4,cost:650,cd:15,size:1.25,fx:{crit:.35}},
  chicken:{rar:'SR',ty:'H',name:'양념치킨 챔피언',desc:'챔피언 벨트를 두른 정통 공격수',hp:1500,atk:185,range:62,speed:40,every:1.9,wind:.4,kb:3,cost:850,cd:20,size:1.5},
  bibim:  {rar:'SR',ty:'M',name:'비빔밥 장사',desc:'앞에서 버티며 한꺼번에 비벼 버린다',hp:2300,atk:82,range:74,speed:30,every:2,wind:.4,kb:2,cost:900,cd:22,size:1.5,area:1},
  soda:   {rar:'SR',ty:'G',name:'사이다 저격수',desc:'톡 쏘는 탄산으로 밀쳐낸다',hp:650,atk:200,range:215,speed:28,every:3.6,wind:.6,kb:3,cost:800,cd:20,size:1.3,fx:{push:.45}},
  samgye: {rar:'SSR',ty:'M',name:'삼계탕 장군',desc:'뚝배기 갑옷을 입고 모두를 회복시킨다',hp:5200,atk:150,range:84,speed:26,every:2.6,wind:.5,kb:2,cost:1400,cd:42,size:1.75,area:1,fx:{heal:220}},
  sinseon:{rar:'SSR',ty:'G',name:'신선로 대포',desc:'숯불을 뿜는 궁중 화포',hp:2200,atk:460,range:195,speed:22,every:4,wind:.8,kb:2,cost:1500,cd:45,size:1.7,area:1,fx:{slow:[.3,2]}},
  burger: {rar:'SSR',ty:'H',name:'불고기버거 타이탄',desc:'무엇이든 막고 밀어내는 철벽',hp:8000,atk:135,range:70,speed:24,every:2.3,wind:.45,kb:1,cost:1350,cd:42,size:1.95,area:1,fx:{push:.35}},
  galbi:  {rar:'SSR',ty:'H',name:'갈비 대장군',desc:'뼈 방망이로 보스를 두들긴다',hp:3300,atk:520,range:88,speed:34,every:2.4,wind:.45,kb:3,cost:1500,cd:45,size:1.8,fx:{crit:.3}},
  cone:   {rar:'SSR',ty:'B',name:'소프트콘 마법사',desc:'얼음 별을 떨어뜨려 시간을 멈춘다',hp:1900,atk:260,range:205,speed:26,every:3.2,wind:.6,kb:3,cost:1450,cd:45,size:1.6,area:1,fx:{stun:[.5,2]}},
  dragon: {rar:'L',ty:'M',name:'김치용',desc:'천 년 묵은 김칫독에서 깨어난 용',hp:8500,atk:1000,range:205,speed:24,every:4.2,wind:.8,kb:2,cost:2200,cd:80,size:2.1,area:1,fx:{slow:[.6,3]}},
  tiger:  {rar:'L',ty:'B',name:'인절미 호랑이',desc:'고소한 콩고물 폭풍을 일으키는 산군',hp:7500,atk:480,range:95,speed:78,every:1.7,wind:.3,kb:3,cost:2000,cd:80,size:2,area:1,fx:{crit:.3}},
  phoenix:{rar:'L',ty:'G',name:'황금 불사조',desc:'바삭한 황금 날개로 동료를 되살린다',hp:5200,atk:600,range:175,speed:34,every:2.8,wind:.5,kb:3,cost:2100,cd:80,size:1.9,area:1,fly:1,fx:{heal:320}}
};
const KEYS=Object.keys(ALLIES);
/* 상성: 적은 네 종류, 캐릭터는 그중 하나에 특효가 있다 (주는 피해 EDGE배, 받는 피해 GUARD배, 회피·단단함 무시). 특효가 아니면 피해가 OFF배로 줄어든다 */
const TYPES={M:['곰팡이','#5f9a2e'],B:['벌레','#a0522d'],H:['단단','#5b7590'],G:['끈적','#b0479a']}, EDGE=2.6, GUARD=.4, OFF=.45;
const tyTag=(t,sfx='')=>`<i class="ty" style="--t:${TYPES[t][1]}">${TYPES[t][0]}${sfx}</i>`;
const fxText=d=>{const f=d.fx||{},o=[];
  if(d.area)o.push('범위 공격');if(f.crit)o.push(`치명타 ${f.crit*100|0}%`);if(f.slow)o.push(`느리게 ${Math.round(f.slow[0]*100)}%`);
  if(f.stun)o.push(`얼리기 ${Math.round(f.stun[0]*100)}%`);if(f.push)o.push(`밀치기 ${Math.round(f.push*100)}%`);if(f.heal)o.push(`동료 회복 ${f.heal}`);if(d.range>=120)o.push('원거리');return o};
