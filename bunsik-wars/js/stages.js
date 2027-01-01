'use strict';
/* 적 24종과 스테이지 40개(8개씩 5장)
 limit 동시에 나올 수 있는 수 / gain 처치 보상 / fx 상태이상(아군과 같은 규칙)
 armor 받는 피해 감소 / dodge 회피 확률 / split 쓰러지면 작게 나뉨 / boom 쓰러질 때 주변 폭발 */
const ENEMIES={
  mold:    {name:'곰팡이',    hp:90,  atk:9,  range:36,speed:34,every:1.3,wind:.3,kb:3,gain:25,size:.95},
  fly:     {name:'초파리',    hp:70,  atk:11, range:36,speed:95,every:.8,wind:.15,kb:2,gain:30,size:.8},
  apple:   {name:'썩은 사과', hp:750, atk:24, range:40,speed:22,every:1.9,wind:.4,kb:2,gain:110,size:1.25,limit:4},
  milk:    {name:'쉰 우유',   hp:300, atk:34, range:135,speed:24,every:3,wind:.55,kb:3,gain:120,size:1.25,area:1,limit:3},
  germ:    {name:'젤리 세균', hp:130, atk:10, range:36,speed:40,every:1.2,wind:.25,kb:2,gain:30,size:1,split:1,limit:10,tip:'쓰러지면 둘로 나뉘어요'},
  broccoli:{name:'시든 브로콜리',hp:380,atk:18,range:38,speed:27,every:1.6,wind:.35,kb:2,gain:70,size:1.05,limit:5,tip:'느리지만 튼튼해요'},
  onion:   {name:'양파 울보', hp:330, atk:18, range:130,speed:25,every:2.6,wind:.5,kb:3,gain:90,size:1.05,limit:3,fx:{slow:[.6,2.2]},tip:'매운 눈물로 느리게 만들어요'},
  fishbone:{name:'생선뼈',    hp:170, atk:24, range:38,speed:105,every:1.1,wind:.2,kb:2,gain:45,size:1,limit:7,fx:{crit:.25},tip:'빠르게 달려와 치명타를 노려요'},
  roach:   {name:'바퀴 대장', hp:190, atk:17, range:36,speed:82,every:.9,wind:.18,kb:2,gain:45,size:1,limit:8,dodge:.35,tip:'공격을 자주 피해요'},
  can:     {name:'깡통 괴물', hp:800, atk:28, range:42,speed:17,every:2,wind:.45,kb:1,gain:140,size:1.2,limit:3,armor:.45,tip:'단단해서 피해를 덜 받아요'},
  rat:     {name:'치즈 도둑 쥐',hp:260,atk:28,range:38,speed:68,every:1.2,wind:.25,kb:2,gain:75,size:1.1,limit:5,fx:{crit:.2},tip:'빠르고 아프게 때려요'},
  sponge:  {name:'세균 수세미',hp:420,atk:12, range:110,speed:25,every:2.4,wind:.4,kb:3,gain:110,size:1.15,limit:2,fx:{heal:16},tip:'주변 적을 회복시켜요'},
  hair:    {name:'머리카락 뭉치',hp:560,atk:24,range:42,speed:24,every:2.1,wind:.45,kb:2,gain:115,size:1.2,limit:3,fx:{stun:[.35,1.1]},tip:'휘감아서 꼼짝 못 하게 해요'},
  mosq:    {name:'하수구 모기',hp:110,atk:15, range:38,speed:115,every:.9,wind:.15,kb:2,gain:38,size:.95,limit:8,tip:'아주 빠르게 날아와요'},
  candy:   {name:'불량 사탕', hp:300, atk:22, range:36,speed:58,every:1.5,wind:.3,kb:2,gain:70,size:1,limit:6,fx:{push:.3},tip:'부딪쳐서 뒤로 밀어내요'},
  cola:    {name:'김빠진 콜라',hp:300,atk:42, range:225,speed:22,every:3.4,wind:.6,kb:3,gain:130,size:1.2,limit:2,tip:'아주 멀리서 쏴요'},
  jelly:   {name:'초록 곰젤리',hp:520,atk:22, range:38,speed:32,every:1.6,wind:.35,kb:2,gain:90,size:1.2,split:1,limit:5,tip:'큰 덩치가 둘로 나뉘어요'},
  chili:   {name:'화난 고추', hp:340, atk:34, range:38,speed:50,every:1.4,wind:.3,kb:2,gain:100,size:1.1,limit:4,boom:1,tip:'쓰러질 때 폭발해요'},
  king:    {name:'대왕 곰팡이',hp:4200,atk:135,range:95, speed:13,every:3.2,wind:.8,kb:4,gain:800,size:2.3,area:1,boss:1,limit:1},
  ratking: {name:'쥐 대왕',   hp:4600,atk:125,range:80, speed:22,every:2.6,wind:.6,kb:4,gain:900,size:2.1,area:1,boss:1,limit:1,fx:{crit:.2}},
  queen:   {name:'독버섯 여왕',hp:4800,atk:105,range:145,speed:12,every:3.4,wind:.8,kb:4,gain:950,size:1.9,area:1,boss:1,limit:1,fx:{slow:[.5,2]}},
  octo:    {name:'하수구 문어',hp:5800,atk:130,range:125,speed:14,every:3.2,wind:.8,kb:4,gain:1000,size:2,area:1,boss:1,limit:1,fx:{stun:[.3,1]}},
  robot:   {name:'불량식품 로봇',hp:5200,atk:150,range:95,speed:14,every:3.2,wind:.8,kb:3,gain:1100,size:1.9,area:1,boss:1,limit:1,armor:.35},
  demon:   {name:'곰팡이 대마왕',hp:8500,atk:170,range:140,speed:12,every:3.2,wind:.8,kb:5,gain:1500,size:2.3,area:1,boss:1,limit:1,fx:{slow:[.4,2]}}
};
const CHAPS=['냉장고 대소동','곰팡이의 역습','골목 쓰레기장','지하 하수구','불량식품 공장'];
// 등장: [종류, 첫 등장(초), 반복(초, 0=1회), 배율, 기지 체력이 이 비율 이하일 때부터]
const STAGES=[
  {name:'냉장고 문틈', len:900, hp:500, win:120,sp:[['mold',3,6.5,1]]},
  {name:'채소 칸',    len:1000,hp:900, win:160,sp:[['mold',2,5.5,1.1],['broccoli',18,22,1]]},
  {name:'과일 칸',    len:1050,hp:1400,win:210,sp:[['mold',2,5,1.2],['fly',12,10,1.1],['apple',24,26,1]]},
  {name:'음료 칸',    len:1150,hp:2000,win:270,sp:[['germ',2,5.5,1.3],['fly',14,8,1.3],['milk',28,20,1]]},
  {name:'유통기한 지남',len:1150,hp:2800,win:340,sp:[['mold',2,4,1.7],['apple',15,18,1.3],['king',0,0,.55,.9]]},
  {name:'김치통 뒤편', len:1250,hp:3300,win:430,sp:[['fly',2,4,2],['broccoli',10,14,1.9],['onion',22,16,1.6]]},
  {name:'냉동실',     len:1300,hp:4300,win:540,sp:[['mold',2,3,2.6],['apple',12,12,2.1],['milk',18,12,1.9],['king',0,0,.9,.8]]},
  {name:'곰팡이 왕국',len:1400,hp:6000,win:800,sp:[['germ',2,4,2.9],['fly',10,5,3],['apple',12,12,2.6],['milk',16,12,2.3],['king',0,40,1.3,.95]]},
  {name:'떡집 골목',  len:1300,hp:8000,win:900, sp:[['mold',2,2.6,4.2],['broccoli',10,9,3.8],['fly',14,5,4]]},
  {name:'시장 뒷길',  len:1350,hp:10000,win:1000,sp:[['fishbone',5,5,3.6],['milk',16,9,3.2],['apple',16,9,4]]},
  {name:'심야 포차',  len:1350,hp:12500,win:1150,sp:[['germ',2,3.4,4.6],['onion',12,9,3.8],['king',0,45,1.7,.9]]},
  {name:'얼음 창고',  len:1400,hp:15500,win:1300,sp:[['apple',3,7,5],['milk',10,8,4.4],['fly',14,3,6.5]]},
  {name:'김장독 마당',len:1400,hp:19000,win:1450,sp:[['mold',2,2,7.5],['onion',10,9,5],['broccoli',14,7,6],['king',30,50,2.1]]},
  {name:'야시장',     len:1450,hp:23000,win:1650,sp:[['fishbone',6,4.5,5],['milk',18,8,5],['apple',24,8,6.2],['king',0,50,2.3,.85]]},
  {name:'곰팡이 요새',len:1500,hp:28000,win:1900,sp:[['mold',3,2.2,8],['apple',14,7,7],['onion',20,8,5.6],['king',60,55,2.6]]},
  {name:'대마왕의 냉동고',len:1500,hp:36000,win:2500,sp:[['germ',4,3,8],['fly',18,3.5,7],['apple',24,7,8],['milk',30,7,6.2],['king',50,50,3.1]]}
];
// 3~5장: [이름, 잔챙이·정예 편성 [종류, 첫 등장, 반복], 보스 [종류, 첫 등장, 반복, 기지 체력 조건]] (세기는 번호에 따라 자동으로 오른다)
[
  ['분리수거장',[['roach',3,4],['can',14,14]]],
  ['고양이 골목',[['fishbone',3,4],['rat',14,8]]],
  ['폐지 창고',[['roach',3,3.6],['broccoli',10,7],['rat',20,9]]],
  ['깡통 무덤',[['can',4,10],['germ',6,4],['onion',18,10]]],
  ['쥐구멍 시장',[['rat',3,5.5],['roach',8,5],['milk',18,10]],['ratking',0,0,.9]],
  ['생선 가게 뒤',[['fishbone',3,3.4],['can',12,11],['onion',16,10]]],
  ['버려진 놀이터',[['roach',3,3],['broccoli',8,7],['rat',14,8]],['king',35,50]],
  ['쥐 대왕의 성',[['rat',3,5],['fishbone',8,5],['can',14,12],['onion',20,11]],['ratking',30,55]],
  ['맨홀 아래',[['mosq',3,3.4],['hair',12,11]]],
  ['거품 수로',[['germ',3,3.4],['sponge',10,14],['rat',14,7]]],
  ['엉킨 배수관',[['hair',4,9],['mosq',6,3.6],['milk',18,10]]],
  ['독버섯 동굴',[['mold',2,2],['sponge',10,13],['broccoli',12,7]],['queen',0,0,.9]],
  ['모기 늪',[['mosq',2,2.6],['onion',10,10],['can',14,12]]],
  ['기름때 폭포',[['roach',3,3.8],['hair',12,13],['sponge',16,17]],['queen',35,80]],
  ['물탱크',[['fishbone',3,3.4],['hair',10,10],['milk',16,10],['mosq',20,5]]],
  ['문어의 소굴',[['mosq',3,3.4],['rat',10,7],['hair',14,11],['sponge',20,15]],['octo',30,60]],
  ['사탕 포장실',[['candy',3,4.4],['jelly',14,10]]],
  ['탄산 저장고',[['candy',3,4.4],['cola',14,13],['germ',8,4.5]]],
  ['매운맛 실험실',[['chili',4,7],['jelly',12,10],['roach',8,5]]],
  ['컨베이어 벨트',[['candy',3,4],['can',10,11],['cola',18,13]],['robot',0,0,.9]],
  ['색소 탱크',[['jelly',3,7],['mosq',8,4],['sponge',14,14],['chili',18,9]]],
  ['과자 부스러기 산',[['roach',3,3.4],['chili',10,8],['hair',16,11]],['octo',35,60]],
  ['공장 심장부',[['candy',3,3.6],['chili',10,8],['cola',16,13],['jelly',20,10]],['robot',30,60]],
  ['대마왕의 옥좌',[['germ',3,3.4],['candy',8,5],['chili',14,9],['cola',20,14]],['demon',25,70]]
].forEach(([name,en,boss],j)=>{
  const i=16+j,m=7.6*Math.pow(1.036,j),r=x=>Math.round(x*100)/100,sp=en.map(([t,a,e])=>[t,a,e,r(m*(ENEMIES[t].hp>500?.92:1))]);
  if(boss)sp.push([boss[0],boss[1],boss[2],r(m*.36),boss[3]??1]);
  STAGES.push({name,len:1400+(j%8)*20,hp:Math.round(30000*Math.pow(1.045,j)/500)*500,win:2500+j*200,sp});
});
const debut={};STAGES.forEach((s,i)=>s.sp.forEach(([t])=>{debut[t]??=i})); // 각 적이 처음 나오는 스테이지
