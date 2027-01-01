'use strict';
/* ───────── 데이터: 밸런스는 여기만 고치면 됩니다 ─────────
 hp 체력 / atk 공격력 / range 사거리 / speed 이동(초당) / every 공격 주기(초) / wind 선딜(초)
 kb 넉백 횟수 / limit 동시에 나올 수 있는 적 수 / area 범위공격 / cost 가격 / cd 재생산(초) / open 해금에 필요한 클리어 수 */
const ALLIES={
  tteok:  {name:'떡돌이', desc:'싸고 빠르게 나오는 기본 병사',hp:110,atk:10,range:38,speed:42,every:1.1,wind:.25,kb:3,cost:50,cd:2,size:1,open:0},
  mandu:  {name:'왕만두', desc:'두툼한 만두피로 버티는 방패',hp:480,atk:4,range:36,speed:32,every:1.8,wind:.3,kb:1,cost:100,cd:4,size:1.1,open:0},
  bung:   {name:'붕어빵', desc:'재빠르게 달려들어 연타',hp:210,atk:19,range:40,speed:92,every:.75,wind:.15,kb:4,cost:180,cd:5,size:1,open:1},
  eomuk:  {name:'어묵꼬치',desc:'뒤에서 국물을 뿌리는 범위 공격',hp:190,atk:42,range:155,speed:30,every:2.6,wind:.5,kb:3,cost:320,cd:8,size:1.25,area:1,open:2},
  hotdog: {name:'핫도그', desc:'한 방이 묵직한 공격수',hp:640,atk:105,range:62,speed:38,every:2.1,wind:.45,kb:3,cost:520,cd:12,size:1.35,open:3},
  sundae: {name:'대왕순대',desc:'전장을 쓸어버리는 거대 병기',hp:2300,atk:230,range:88,speed:20,every:3.2,wind:.7,kb:2,cost:1200,cd:35,size:1.9,area:1,open:5}
};
const ENEMIES={
  mold:  {name:'곰팡이',  hp:90,  atk:9,  range:36,speed:34,every:1.3,wind:.3,kb:3,gain:25,size:.95},
  fly:   {name:'초파리',  hp:70,  atk:11, range:36,speed:95,every:.8,wind:.15,kb:2,gain:30,size:.8},
  apple: {name:'썩은 사과',hp:750, atk:24, range:40,speed:22,every:1.9,wind:.4,kb:2,gain:110,size:1.25,limit:4},
  milk:  {name:'쉰 우유', hp:300, atk:34, range:135,speed:24,every:3,wind:.55,kb:3,gain:120,size:1.25,area:1,limit:3},
  king:  {name:'대왕 곰팡이',hp:4200,atk:135,range:95,speed:13,every:3.2,wind:.8,kb:4,gain:800,size:2.3,area:1,boss:1,limit:1}
};
// 등장: [종류, 첫 등장(초), 반복(초, 0=1회), 배율, 냉장고 체력이 이 비율 이하일 때부터]
const STAGES=[
  {name:'냉장고 문틈', len:900, hp:500, win:120,sp:[['mold',3,6.5,1]]},
  {name:'채소 칸',    len:1000,hp:900, win:160,sp:[['mold',2,5.5,1.1],['fly',15,9,1]]},
  {name:'과일 칸',    len:1050,hp:1400,win:210,sp:[['mold',2,5,1.2],['apple',20,24,1]]},
  {name:'음료 칸',    len:1150,hp:2000,win:270,sp:[['mold',2,4.5,1.4],['fly',14,7,1.3],['milk',28,20,1]]},
  {name:'유통기한 지남',len:1150,hp:2800,win:340,sp:[['mold',2,4,1.7],['apple',15,18,1.3],['king',0,0,.55,.9]]},
  {name:'김치통 뒤편', len:1250,hp:4000,win:430,sp:[['fly',2,4,2],['apple',12,15,1.7],['milk',22,15,1.5]]},
  {name:'냉동실',     len:1300,hp:5500,win:540,sp:[['mold',2,3,2.6],['apple',12,12,2.1],['milk',18,12,1.9],['king',0,0,.9,.8]]},
  {name:'곰팡이 왕국',len:1400,hp:8000,win:800,sp:[['mold',2,2.8,3.2],['fly',10,5,3],['apple',12,11,2.6],['milk',16,11,2.3],['king',0,40,1.3,.95]]}
];
const MAXLV=10, MAXW=8, MAXUNITS=40, BASEX=70, CANNON_CD=40;
const grow=lv=>1+.2*(lv-1);
const upCost=(k,lv)=>Math.round((k==='base'?90:40+ALLIES[k].cost*.25)*Math.pow(lv,1.25)/10)*10;

/* ───────── 저장 ───────── */
const KEY='bunsik-wars-1', $=id=>document.getElementById(id);
const fresh=()=>({clear:0,coins:0,lv:{base:1,...Object.fromEntries(Object.keys(ALLIES).map(k=>[k,1]))},mute:false});
let save=fresh();
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)save={...save,...s,lv:{...save.lv,...s.lv}}}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const unlocked=k=>save.clear>=ALLIES[k].open;

/* ───────── 소리 ───────── */
let ac,lastHit=0;
function beep(f,f2,d,type='square',v=.05){
  if(save.mute)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;
    o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}catch(e){}
}
const sfx={spawn:()=>beep(320,620,.12),hit:()=>{const n=performance.now();if(n-lastHit>60){lastHit=n;beep(190,80,.08,'triangle',.09)}},
  up:()=>beep(500,1000,.18),boom:()=>beep(160,35,.7,'sawtooth',.1),win:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(beep,i*130,f,f,.2)),
  lose:()=>[392,330,262].forEach((f,i)=>setTimeout(beep,i*200,f,f*.9,.28))};

/* ───────── 전투 규칙 ───────── */
let G=null;
const events=[];            // 규칙 → 화면으로 보내는 연출 신호
const emit=e=>{if(events.length<200)events.push(e)};
const walletRate=()=>14+8*G.wl, walletMax=()=>250+200*(G.wl-1), walletCost=()=>60+70*(G.wl-1);
function start(i){
  const s=STAGES[i],b=Math.round(1000*grow(save.lv.base));
  G={i,s,t:0,money:100,wl:1,cd:{},charge:0,units:[],shake:0,over:0,
    base:{1:{hp:b,max:b,hit:0},[-1]:{hp:s.hp,max:s.hp,hit:0}},
    sp:s.sp.map(([type,first,every,mult,below=1])=>({type,every,mult,below,next:first,armed:below>=1}))};
  events.length=0;onStart();
}
function addUnit(type,side,mult){
  const d=(side>0?ALLIES:ENEMIES)[type],hp=Math.round(d.hp*mult);
  G.units.push({type,d,side,x:side>0?BASEX+14:G.s.len-BASEX-14,hp,max:hp,atk:d.atk*mult,st:'walk',tm:0,wait:0,kbLeft:d.kb,hit:0,ph:Math.random()*6,row:Math.random()*16});
}
function spawn(k){
  const d=ALLIES[k];
  if(!G||G.over||paused||!unlocked(k)||G.money<d.cost||G.cd[k]>0||G.units.filter(u=>u.side>0).length>=MAXUNITS)return false;
  G.money-=d.cost;G.cd[k]=d.cd;addUnit(k,1,grow(save.lv[k]));sfx.spawn();return true;
}
function upWallet(){
  if(!G||G.over||paused||G.wl>=MAXW||G.money<walletCost())return false;
  G.money-=walletCost();G.wl++;sfx.up();return true;
}
function fireCannon(){
  if(!G||G.over||paused||G.charge<CANNON_CD)return false;
  G.charge=0;G.shake=.5;sfx.boom();emit({k:'wave',x:BASEX,t:0,d:.8});
  for(const u of G.units)if(u.side<0){hurt(u,60*grow(save.lv.base));if(u.hp>0)knock(u,70)}
  return true;
}
function knock(u,dist){u.st='kb';u.tm=.4;u.kbv=dist/.4}
function hurt(u,n){
  if(u.hp<=0)return;
  u.hp-=n;u.hit=.12;
  if(u.hp<=0){u.st='dead';u.tm=.35;if(u.side<0){G.money=Math.min(walletMax(),G.money+u.d.gain);emit({k:'txt',s:'+'+u.d.gain,x:u.x,y:70*u.d.size,t:0,d:.9})}return}
  const left=Math.ceil(u.hp/u.max*u.d.kb);
  if(left<u.kbLeft){u.kbLeft=left;knock(u,45)}
}
const baseX=side=>side>0?BASEX:G.s.len-BASEX;
function inRange(u){ // 가까운 순으로 정렬된 적 + 상대 성
  const r=[];
  for(const e of G.units)if(e.side!==u.side&&e.hp>0){const dx=(e.x-u.x)*u.side;if(dx>-45&&dx<=u.d.range)r.push([dx,e])}
  r.sort((a,b)=>a[0]-b[0]);
  const out=r.map(a=>a[1]);
  if((baseX(-u.side)-u.x)*u.side<=u.d.range)out.push(null); // null = 성
  return out;
}
function strike(u){
  let t=inRange(u);if(!t.length)return;
  if(!u.d.area)t=t.slice(0,1);
  for(const e of t){
    const x=e?e.x:baseX(-u.side);
    if(e)hurt(e,u.atk);else{const b=G.base[-u.side];b.hp=Math.max(0,b.hp-u.atk);b.hit=.12}
    emit({k:'pow',x:x+(Math.random()-.5)*16,y:25+Math.random()*20,t:0,d:.22,r:u.d.area?20:13});
  }
  if(u.d.boss)G.shake=.25;
  sfx.hit();
}
function step(dt){
  if(!G||G.over)return;
  G.t+=dt;G.shake=Math.max(0,G.shake-dt);
  G.money=Math.min(walletMax(),G.money+walletRate()*dt);
  G.charge=Math.min(CANNON_CD,G.charge+dt);
  for(const k in G.cd)G.cd[k]=Math.max(0,G.cd[k]-dt);
  const eb=G.base[-1];
  for(const s of G.sp){
    if(!s.armed){if(eb.hp/eb.max<s.below){s.armed=true;s.next=G.t}else continue}
    if(G.t>=s.next&&G.units.filter(u=>u.side<0).length<MAXUNITS&&G.units.filter(u=>u.type===s.type).length<(ENEMIES[s.type].limit||12)){
      addUnit(s.type,-1,s.mult);s.next=s.every?G.t+s.every:Infinity;
      if(ENEMIES[s.type].boss){ // 보스 등장 충격파
        G.shake=.6;sfx.boom();emit({k:'boss',t:0,d:2});
        for(const u of G.units)if(u.side>0&&u.hp>0&&u.x>G.s.len-450)knock(u,140);
      }
    }
  }
  for(const u of G.units){
    u.hit=Math.max(0,u.hit-dt);u.wait=Math.max(0,u.wait-dt);u.ph+=dt;
    if(u.st==='dead'||u.st==='kb'){
      u.tm-=dt;
      if(u.st==='kb'){const nx=u.x-u.side*u.kbv*dt;u.x=Math.max(BASEX,Math.min(G.s.len-BASEX,nx));if(u.tm<=0)u.st='walk'}
    }else if(u.st==='wind'){
      u.tm-=dt;if(u.tm<=0){strike(u);u.st='walk';u.wait=u.d.every-u.d.wind;u.lunge=.15}
    }else if(inRange(u).length){
      u.idle=true;if(u.wait<=0){u.st='wind';u.tm=u.d.wind}
    }else{u.idle=false;u.x+=u.side*u.d.speed*dt}
    if(u.lunge)u.lunge=Math.max(0,u.lunge-dt);
  }
  G.units=G.units.filter(u=>{if(u.st==='dead'&&u.tm<=0){emit({k:'soul',x:u.x,t:0,d:1.1});return false}return true});
  for(const s of [1,-1])G.base[s].hit=Math.max(0,G.base[s].hit-dt);
  if(eb.hp<=0)finish(true);else if(G.base[1].hp<=0)finish(false);
}
function finish(win){
  G.over=win?1:-1;
  const first=win&&G.i===save.clear,opened=first?Object.values(ALLIES).filter(d=>d.open===save.clear+1).map(d=>d.name):[];
  const gain=win?(first?G.s.win*2:G.s.win):Math.round(G.s.win*.25*(1-G.base[-1].hp/G.base[-1].max));
  save.coins+=gain;if(first)save.clear++;store();
  win?sfx.win():sfx.lose();
  const btn=[];
  if(win&&G.i+1<STAGES.length)btn.push(['다음 스테이지',()=>start(G.i+1),1]);
  if(!win)btn.push(['다시 도전',()=>start(G.i),1]);
  btn.push(['강화하러 가기',goHome]);
  const all=first&&save.clear===STAGES.length;
  const g=G;setTimeout(()=>{if(G===g)dialog(win?(all?'냉장고 평정!':'승리!'):'패배…',
    `동전 ${gain}개 획득${first?' (첫 클리어 2배)':''}`+(opened.length?`\n새 분식 합류: ${opened.join(', ')}`:'')+(win?'':'\n분식을 강화하고 다시 도전해 보세요.'),btn)},1300);
}
