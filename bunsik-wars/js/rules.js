'use strict';
/* 적과 스테이지 데이터, 전투 규칙. 아군 명단은 units.js
 limit 동시에 나올 수 있는 적 수 / gain 처치 보상 */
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
  {name:'김치통 뒤편', len:1250,hp:3300,win:430,sp:[['fly',2,4,2],['apple',12,15,1.7],['milk',22,15,1.5]]},
  {name:'냉동실',     len:1300,hp:4300,win:540,sp:[['mold',2,3,2.6],['apple',12,12,2.1],['milk',18,12,1.9],['king',0,0,.9,.8]]},
  {name:'곰팡이 왕국',len:1400,hp:6000,win:800,sp:[['mold',2,2.8,3.2],['fly',10,5,3],['apple',12,11,2.6],['milk',16,11,2.3],['king',0,40,1.3,.95]]},
  // 2장: 뽑기로 모은 분식들의 무대
  {name:'떡집 골목',  len:1300,hp:8000,win:900, sp:[['mold',2,2.6,4.2],['apple',10,10,3.4],['fly',14,5,4]]},
  {name:'시장 뒷길',  len:1350,hp:10000,win:1000,sp:[['fly',5,4,3.8],['milk',16,9,3.2],['apple',16,9,4]]},
  {name:'심야 포차',  len:1350,hp:12500,win:1150,sp:[['mold',2,2.4,5.5],['milk',12,9,3.8],['king',0,45,1.7,.9]]},
  {name:'얼음 창고',  len:1400,hp:15500,win:1300,sp:[['apple',3,7,5],['milk',10,8,4.4],['fly',14,3,6.5]]},
  {name:'김장독 마당',len:1400,hp:19000,win:1450,sp:[['mold',2,2,7.5],['apple',10,8,6],['king',30,50,2.1]]},
  {name:'야시장',     len:1450,hp:23000,win:1650,sp:[['fly',6,3.8,5.2],['milk',18,8,5],['apple',24,8,6.2],['king',0,50,2.3,.85]]},
  {name:'곰팡이 요새',len:1500,hp:28000,win:1900,sp:[['mold',3,2.2,8],['apple',14,7,7],['milk',20,7.5,5.6],['king',60,55,2.6]]},
  {name:'대마왕의 냉동고',len:1500,hp:36000,win:2500,sp:[['mold',4,2.2,9],['fly',18,3.5,7],['apple',24,7,8],['milk',30,7,6.2],['king',50,50,3.1]]}
];
const MAXLV=10, MAXW=8, MAXUNITS=40, BASEX=70, CANNON_CD=40;
const grow=lv=>1+.2*(lv-1), MAXPLUS=10, SLOTS=8;
const power=k=>grow(save.lv[k])*(1+.07*(save.own[k]||0)); // 강화 레벨 × 합체(중복) 보너스
const UPBASE={base:90,N:50,R:80,SR:130,SSR:200,L:300};
const upCost=(k,lv)=>Math.round(UPBASE[k==='base'?k:ALLIES[k].rar]*Math.pow(lv,1.25)/10)*10;

/* ───────── 저장 ───────── */
const KEY='bunsik-wars-1', $=id=>document.getElementById(id);
const fresh=()=>({clear:0,coins:0,lv:{base:1,...Object.fromEntries(KEYS.map(k=>[k,1]))},mute:false,
  own:{tteok:0,mandu:0},deck:['tteok','mandu'],tix:10,pity:0});
let save=fresh();
try{const s=JSON.parse(localStorage.getItem(KEY));if(s){save={...save,...s,lv:{...save.lv,...s.lv}};
  if(!s.own){for(const k of KEYS)if(ALLIES[k].open<=save.clear)save.own[k]=0;save.deck=Object.keys(save.own).slice(0,SLOTS);save.tix=10+save.clear*3} // 뽑기 이전 기록 이어받기
  save.deck=save.deck.filter(k=>k in save.own&&ALLIES[k])}}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const unlocked=k=>k in save.own;
function gain(k){ // 캐릭터 획득. 이미 있으면 합체 +1, 다 찼으면 동전
  if(!(k in save.own)){save.own[k]=0;if(save.deck.length<SLOTS)save.deck.push(k);return{k,isNew:true}}
  if(save.own[k]<MAXPLUS){save.own[k]++;return{k,plus:save.own[k]}}
  const c={N:50,R:100,SR:300,SSR:800,L:3000}[ALLIES[k].rar];save.coins+=c;return{k,coins:c};
}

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
const walletRate=()=>14+8*G.wl, walletMax=()=>250+300*(G.wl-1), walletCost=()=>60+70*(G.wl-1);
function start(i){
  const s=STAGES[i],b=Math.round(1000*grow(save.lv.base));
  G={i,s,t:0,money:100+i*25,wl:1,cd:{},charge:0,units:[],shake:0,over:0,
    base:{1:{hp:b,max:b,hit:0},[-1]:{hp:s.hp,max:s.hp,hit:0}},
    sp:s.sp.map(([type,first,every,mult,below=1])=>({type,every,mult,below,next:first,armed:below>=1}))};
  events.length=0;onStart();
}
function addUnit(type,side,mult){
  const d=(side>0?ALLIES:ENEMIES)[type],hp=Math.round(d.hp*mult);
  G.units.push({type,d,side,x:side>0?BASEX+14:G.s.len-BASEX-14,hp,max:hp,atk:d.atk*mult,mult,slow:0,stun:0,st:'walk',tm:0,wait:0,kbLeft:d.kb,hit:0,ph:Math.random()*6,row:Math.random()*16});
}
function spawn(k){
  const d=ALLIES[k];
  if(!G||G.over||paused||!unlocked(k)||G.money<d.cost||G.cd[k]>0||G.units.filter(u=>u.side>0).length>=MAXUNITS)return false;
  G.money-=d.cost;G.cd[k]=d.cd;addUnit(k,1,power(k));sfx.spawn();return true;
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
// 매운맛 타임: 오래 끌면 아군 공격력이 계속 올라 교착이 풀린다
const HOT=150,heat=()=>G.t>HOT?1+(G.t-HOT)/70:1;
function strike(u){
  let t=inRange(u);if(!t.length)return;
  if(!u.d.area)t=t.slice(0,1);
  const f=u.d.fx||{};
  for(const e of t){
    const x=e?e.x:baseX(-u.side);
    const crit=f.crit&&Math.random()<f.crit,n=u.atk*(crit?2.5:1)*(u.side>0?heat():1);
    if(crit)emit({k:'txt',s:'치명타!',c:'#ff7a5c',plain:1,x,y:55});
    if(e){hurt(e,n);if(e.hp>0){const B=e.d.boss?.4:1; // 보스는 상태이상이 짧고 밀리지 않는다
      if(f.slow&&Math.random()<f.slow[0])e.slow=Math.max(e.slow,f.slow[1]*B);
      if(f.stun&&Math.random()<f.stun[0]){e.stun=Math.max(e.stun,f.stun[1]*B);if(e.st==='wind')e.st='walk'}
      if(f.push&&!e.d.boss&&Math.random()<f.push)knock(e,90)}}
    else{const b=G.base[-u.side];b.hp=Math.max(0,b.hp-n);b.hit=.12}
    emit({k:'pow',x:x+(Math.random()-.5)*16,y:25+Math.random()*20,t:0,d:.22,r:u.d.area?20:13});
  }
  if(f.heal)for(const a of G.units)if(a.side===u.side&&a.hp>0&&a.hp<a.max&&Math.abs(a.x-u.x)<170){a.hp=Math.min(a.max,a.hp+f.heal*u.mult);emit({k:'heal',x:a.x})}
  if(u.d.boss)G.shake=.25;
  sfx.hit();
}
function step(dt){
  if(!G||G.over)return;
  if(G.t<HOT&&G.t+dt>=HOT){emit({k:'hot'});sfx.up()}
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
    u.hit=Math.max(0,u.hit-dt);u.slow=Math.max(0,u.slow-dt);u.ph+=dt;const sl=u.slow>0?.5:1;u.wait=Math.max(0,u.wait-dt*sl);
    if(u.st==='dead'||u.st==='kb'){
      u.tm-=dt;
      if(u.st==='kb'){const nx=u.x-u.side*u.kbv*dt;u.x=Math.max(BASEX,Math.min(G.s.len-BASEX,nx));if(u.tm<=0)u.st='walk'}
    }else if(u.stun>0){u.stun-=dt;u.idle=true
    }else if(u.st==='wind'){
      u.tm-=dt;if(u.tm<=0){strike(u);u.st='walk';u.wait=u.d.every-u.d.wind;u.lunge=.15}
    }else if(inRange(u).length){
      u.idle=true;if(u.wait<=0){u.st='wind';u.tm=u.d.wind;if(u.d.range>=120){const e=inRange(u)[0];emit({k:'shot',u,x:u.x,x1:e?e.x:baseX(-u.side),d:u.d.wind})}}
    }else{u.idle=false;u.x+=u.side*u.d.speed*dt*sl}
    if(u.lunge)u.lunge=Math.max(0,u.lunge-dt);
  }
  G.units=G.units.filter(u=>{if(u.st==='dead'&&u.tm<=0){emit({k:'soul',x:u.x,t:0,d:1.1});return false}return true});
  for(const s of [1,-1])G.base[s].hit=Math.max(0,G.base[s].hit-dt);
  if(eb.hp<=0)finish(true);else if(G.base[1].hp<=0)finish(false);
}
function finish(win){
  G.over=win?1:-1;
  const first=win&&G.i===save.clear,opened=first?KEYS.filter(k=>ALLIES[k].open===save.clear+1):[];
  const coin=win?(first?G.s.win*2:G.s.win):Math.round(G.s.win*.25*(1-G.base[-1].hp/G.base[-1].max));
  save.coins+=coin;if(first){save.clear++;save.tix+=3;opened.forEach(gain)}store();
  win?sfx.win():sfx.lose();
  const btn=[];
  if(win&&G.i+1<STAGES.length)btn.push(['다음 스테이지',()=>start(G.i+1),1]);
  if(!win)btn.push(['다시 도전',()=>start(G.i),1]);
  btn.push(['나가기',goHome]);
  const all=first&&save.clear===STAGES.length;
  const g=G;setTimeout(()=>{if(G===g)dialog(win?(all?'냉장고 평정!':'승리!'):'패배…',
    `동전 ${coin}개 획득${first?' (첫 클리어 2배)\n뽑기권 3장 획득':''}`+(opened.length?`\n새 분식 합류: ${opened.map(k=>ALLIES[k].name).join(', ')}`:'')+(win?'':'\n분식을 강화하고 다시 도전해 보세요.'),btn)},1300);
}
