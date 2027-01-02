'use strict';
/* 저장, 소리, 전투 규칙. 아군은 units.js, 적과 스테이지는 stages.js */
const MAXLV=30, MAXW=8, MAXUNITS=40, BASEX=70, CANNON_CD=40;
const grow=lv=>1+.2*(lv-1), MAXPLUS=10, SLOTS=8;
// 함께 성장: 상위 8명 중 가장 낮은 레벨까지는 나머지도 따라온다. 상대에 맞춰 편성을 바꿔도 손해가 없다
const mate=()=>KEYS.filter(k=>k in save.own).map(k=>save.lv[k]).sort((a,b)=>b-a)[SLOTS-1]||1;
const lvOf=k=>k==='base'?save.lv.base:Math.max(save.lv[k],mate());
const power=k=>grow(lvOf(k))*(1+.07*(save.own[k]||0)); // 강화 레벨 × 합체(중복) 보너스
const UPBASE={base:90,N:50,R:80,SR:130,SSR:200,L:300};
const upCost=(k,lv)=>Math.round(UPBASE[k==='base'?k:ALLIES[k].rar]*Math.pow(lv,1.25)/10)*10;

/* ───────── 저장 ───────── */
const KEY='bunsik-wars-1', $=id=>document.getElementById(id);
const fresh=()=>({clear:0,coins:0,lv:{base:1,...Object.fromEntries(KEYS.map(k=>[k,1]))},mute:false,
  own:{tteok:0,mandu:0},deck:['tteok','mandu'],tix:10,pity:0,story:0,form:{},sh:{M:0,B:0,H:0,G:0},...liveFresh()});
let save=fresh();
try{const s=JSON.parse(localStorage.getItem(KEY));if(s){save={...save,...s,lv:{...save.lv,...s.lv},items:{...save.items,...s.items}};if(s.en===undefined)save.en=enMax();
  if(!s.own){for(const k of KEYS)if(ALLIES[k].open<=save.clear)save.own[k]=0;save.deck=Object.keys(save.own).slice(0,SLOTS);save.tix=10+save.clear*3} // 뽑기 이전 기록 이어받기
  if(!s.sh){save.sh={M:0,B:0,H:0,G:0};STAGES.slice(0,save.clear).forEach(q=>addShards(shardsOf(q.sp,2)))} // 진화 이전 기록: 깬 스테이지만큼 조각을 준다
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
  up:()=>beep(500,1000,.18),warn:()=>[0,1,2].forEach(i=>setTimeout(beep,i*170,880,620,.14,'sawtooth',.06)),boom:()=>beep(160,35,.7,'sawtooth',.1),win:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(beep,i*130,f,f,.2)),
  lose:()=>[392,330,262].forEach((f,i)=>setTimeout(beep,i*200,f,f*.9,.28))};

/* ───────── 전투 규칙 ───────── */
let G=null,seen={};
const events=[];            // 규칙 → 화면으로 보내는 연출 신호
const emit=e=>{if(events.length<200)events.push(e)};
const walletRate=()=>(14+8*G.wl)*(1+G.mod.money), walletMax=()=>Math.round((250+300*(G.wl-1))*(1+G.mod.max)), walletCost=()=>60+70*(G.wl-1);
function start(i,st){ // st가 있으면 스토리 전투: 편성과 세기가 정해져 있다
  const s=st||STAGES[i],side=!st||st.kind,n=st&&st.kind?st.idx:i,mod=side?bonusNow(save.deck):{atk:0,hp:0,money:0,max:0,charge:0,cannon:0,edge:0,boss:0,start:0},cl=side?grow(save.lv.base):st.pw,b=Math.round(1000*cl);
  G={i,s,cl,mod,kills:{},score:0,use:{},soft:n>=8,ult:!side?STORY.findIndex(e=>e.name===st.name)>=5:st?!!st.ult:i>=10,deck:side?save.deck:st.deck,t:0,money:side?100+n*25+mod.start:250,wl:side?Math.min(6,1+(n/8|0)):2,cd:{},charge:0,units:[],shake:0,over:0,
    base:{1:{hp:b,max:b,hit:0},[-1]:{hp:s.hp,max:s.hp,hit:0}},
    sp:s.sp.map(([type,first,every,mult,below=1])=>({type,every,mult:mult*(s.dif||1),below,next:first,armed:below>=1}))};
  events.length=0;seen={};onStart();
}
function addUnit(type,side,mult,o){
  const d=side>0?formOf(type,G.s.deck?0:formAt(type)):ENEMIES[type],hp=Math.round(d.hp*mult*(side>0?1+G.mod.hp:1));
  G.units.push({type,d,side,x:side>0?BASEX+14:G.s.len-BASEX-14,hp,max:hp,atk:d.atk*mult*(side>0?1+G.mod.atk:1),mult,slow:0,stun:0,st:'walk',tm:0,wait:0,kbLeft:d.kb,hit:0,ph:Math.random()*6,row:Math.random()*16,...o});
}
function spawn(k){
  const d=G&&(G.s.deck?ALLIES[k]:mine(k));
  if(!G||G.over||paused||!(G.s.deck||unlocked(k))||G.money<d.cost||G.cd[k]>0||G.units.filter(u=>u.side>0).length>=MAXUNITS)return false;
  G.money-=d.cost;G.cd[k]=d.cd;addUnit(k,1,G.s.pw||power(k));sfx.spawn();return true;
}
function upWallet(){
  if(!G||G.over||paused||G.wl>=MAXW||G.money<walletCost())return false;
  G.money-=walletCost();G.wl++;sfx.up();return true;
}
function fireCannon(){
  if(!G||G.over||paused||G.charge<CANNON_CD)return false;
  G.charge=0;G.shake=.5;sfx.boom();emit({k:'wave',x:BASEX,t:0,d:.8});
  for(const u of G.units)if(u.side<0){const cut=u.st==='ult';if(cut){u.st='walk';u.ult=ULT.every;u.stun=4;emit({k:'cut',x:u.x})}hurt(u,60*G.cl*(1+G.mod.cannon));if(u.hp>0&&!cut)knock(u,70)}
  return true;
}
function knock(u,dist){u.st='kb';u.tm=.4;u.kbv=dist/.4}
function hurt(u,n){
  if(u.hp<=0)return;
  u.hp-=n*(1-(u.d.armor||0))/(u.d.rage&&u.hp<u.max*.5?1.6:1);u.hit=.12;
  if(u.hp<=0&&u.d.revive&&!u.back){u.back=1;u.hp=u.max*.5;u.kbLeft=1;knock(u,60);emit({k:'txt',s:'부활!',c:'#d8ccff',plain:1,x:u.x,y:55});return}
  if(u.hp<=0){u.st='dead';u.tm=.35;if(u.side<0){G.kills[u.type]=(G.kills[u.type]||0)+1;G.score+=u.d.hp/10;if(u.d.boss)G.slain=1;const gn=u.mini?Math.round(u.d.gain*.25):u.d.gain;
    if(u.d.split&&!u.mini)for(const q of [-16,16])addUnit(u.type,-1,u.mult*.35,{mini:1,x:Math.max(BASEX,Math.min(G.s.len-BASEX,u.x+q)),row:Math.max(0,Math.min(16,u.row+q/4))});
    if(u.d.boom){G.shake=Math.max(G.shake,.25);sfx.boom();emit({k:'pow',x:u.x,y:30,r:32,c:'#ff7a2e'});for(const a of G.units)if(a.side>0&&a.hp>0&&Math.abs(a.x-u.x)<75)hurt(a,u.atk*1.8)}
    G.money=Math.min(walletMax(),G.money+gn);emit({k:'txt',s:'+'+gn,x:u.x,y:70*u.d.size,t:0,d:.9})}return}
  const left=Math.ceil(u.hp/u.max*u.d.kb);
  if(left<u.kbLeft){u.kbLeft=left;if(u.st!=='ult')knock(u,45)}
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
// 결전의 시간: 오래 끌면 양쪽 공격력이 똑같이 올라 반드시 승부가 난다. 아군만 봐주지 않는다
const HOT=180,heat=()=>G.t>HOT?1+(G.t-HOT)/50:1;
// 보스 필살기: 힘을 모으는 동안 국물 대포로 맞히면 끊긴다. 못 끊으면 앞줄이 무너진다
const ULT={first:12,every:46,wind:3.5,range:430,dmg:.75,base:.12};
function blast(u){
  G.shake=.8;sfx.boom();emit({k:'blast',x:u.x});
  for(const a of G.units)if(a.side>0&&a.hp>0&&Math.abs(a.x-u.x)<ULT.range){hurt(a,a.max*ULT.dmg*(a.d.steady?.5:1)/(1-(a.d.armor||0)));if(a.hp>0)knock(a,150)}
  if(u.x-BASEX<ULT.range){const b=G.base[1];b.hp=Math.max(0,b.hp-b.max*ULT.base);b.hit=.3}
}
function strike(u){
  let t=inRange(u);if(!t.length)return;
  if(!u.d.area)t=t.slice(0,1);
  const f=u.d.fx||{};
  for(const e of t){
    const x=e?e.x:baseX(-u.side);
    const crit=f.crit&&Math.random()<f.crit,edge=e&&u.side>0&&hasEdge(u.d,e.d.ty),n=u.atk*(crit?2.5:1)*heat()*(edge?EDGE*(1+G.mod.edge)/(1-(e.d.armor||0)):e&&u.side>0?OFF:1)*(e&&u.side<0&&hasEdge(e.d,u.d.ty)?GUARD:1)*(e&&e.d.boss&&u.side>0?(u.d.hunt||1)*(1+G.mod.boss):1);
    if(crit)emit({k:'txt',s:'치명타!',c:'#ff7a5c',plain:1,x,y:55});
    if(e&&e.d.dodge&&!edge&&Math.random()<e.d.dodge){emit({k:'txt',s:'회피!',c:'#bfe9ff',plain:1,x,y:45});continue}
    if(e){hurt(e,n);if(u.d.drain&&u.hp>0)u.hp=Math.min(u.max,u.hp+n*u.d.drain);if(e.hp>0){const B=e.d.boss?.4:1; // 보스는 상태이상이 짧고 밀리지 않는다
      if(f.slow&&Math.random()<f.slow[0])e.slow=Math.max(e.slow,f.slow[1]*B);
      if(f.stun&&e.st!=='ult'&&Math.random()<f.stun[0]){e.stun=Math.max(e.stun,f.stun[1]*B);if(e.st==='wind')e.st='walk'}
      if(f.push&&!e.d.boss&&Math.random()<f.push)knock(e,90)}}
    else{const b=G.base[-u.side];b.hp=Math.max(u.side>0&&(G.s.goal?.[0]||'base')!=='base'?1:0,b.hp-n);b.hit=.12}
    emit({k:'pow',x:x+(Math.random()-.5)*16,y:25+Math.random()*20,t:0,d:.22,r:u.d.area?20:13,c:edge?'#8af0ff':undefined});
  }
  if(f.heal)for(const a of G.units)if(a.side===u.side&&a.hp>0&&a.hp<a.max&&Math.abs(a.x-u.x)<170){a.hp=Math.min(a.max,a.hp+f.heal*u.mult);emit({k:'heal',x:a.x})}
  if(u.d.boss)G.shake=.25;
  if(u.d.summon&&G.units.filter(a=>a.side<0).length<18)addUnit(u.d.summon,-1,u.mult*2,{x:Math.min(G.s.len-BASEX,u.x+30)}); // 보스가 부하를 부른다
  sfx.hit();
}
function step(dt){
  if(!G||G.over)return;
  if(G.t<HOT&&G.t+dt>=HOT){emit({k:'hot'});sfx.up()}
  G.t+=dt;G.shake=Math.max(0,G.shake-dt);
  G.money=Math.min(walletMax(),G.money+walletRate()*dt);
  G.charge=Math.min(CANNON_CD,G.charge+dt*(1+G.mod.charge));
  for(const k in G.cd)G.cd[k]=Math.max(0,G.cd[k]-dt);
  const eb=G.base[-1];
  for(const s of G.sp){
    if(!s.armed){if(eb.hp/eb.max<s.below){s.armed=true;s.next=G.t}else continue}
    if(G.t>=s.next&&G.units.filter(u=>u.side<0).length<MAXUNITS&&G.units.filter(u=>u.type===s.type).length<(ENEMIES[s.type].limit||12)){
      if(!seen[s.type]&&debut[s.type]===G.i&&G.i&&!ENEMIES[s.type].boss&&G.i>=save.clear)emit({k:'new',d:ENEMIES[s.type]});
      seen[s.type]=1;addUnit(s.type,-1,s.mult*(G.s.ramp?(1+G.t/G.s.ramp)**2:1)*(!G.soft||ENEMIES[s.type].boss?1:Math.min(1,.4+G.t/100)));s.next=s.every?G.t+s.every:Infinity;
      if(ENEMIES[s.type].boss){ // 보스 등장 충격파
        G.shake=.6;sfx.boom();emit({k:'boss',s:ENEMIES[s.type].name});
        for(const u of G.units)if(u.side>0&&u.hp>0&&u.x>G.s.len-450)knock(u,140);
      }
    }
  }
  for(const u of G.units){
    if(u.d.boss&&G.ult&&u.hp>0&&u.st!=='ult'&&G.units.some(a=>a.side>0&&a.hp>0&&u.x-a.x<300)){u.ult=(u.ult??ULT.first)-dt;if(u.ult<=0&&(u.st==='walk'||u.st==='wind')&&!(u.stun>0)){u.st='ult';u.tm=ULT.wind;emit({k:'ult',s:u.d.name});sfx.warn()}}
    u.hit=Math.max(0,u.hit-dt);u.slow=Math.max(0,u.slow-dt);u.ph+=dt;const sl=u.slow>0?.5:1;u.wait=Math.max(0,u.wait-dt*sl);
    if(u.st==='dead'||u.st==='kb'){
      u.tm-=dt;
      if(u.st==='kb'){const nx=u.x-u.side*u.kbv*dt;u.x=Math.max(BASEX,Math.min(G.s.len-BASEX,nx));if(u.tm<=0)u.st='walk'}
    }else if(u.st==='ult'){u.idle=true;u.tm-=dt;if(u.tm<=0){u.st='walk';u.ult=ULT.every;u.lunge=.15;blast(u)}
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
  const go=G.s.goal;if(eb.hp<=0||go&&(go[0]==='hold'?G.t>=go[1]:go[0]==='boss'&&G.slain))finish(true);else if(G.base[1].hp<=0)finish(false);
}
function finish(win){
  G.over=win?1:-1;tally(win);if(G.s.kind){finishSide(win);return}
  if(G.s.deck){win?sfx.win():sfx.lose();if(win)for(const u of G.units)if(u.side<0&&u.hp>0)u.hp=0,u.st='dead',u.tm=.35;finishStory(win);return}
  const first=win&&G.i===save.clear,opened=first?KEYS.filter(k=>ALLIES[k].open===save.clear+1):[];
  const coin=win?(first?G.s.win*2:G.s.win):Math.round(G.s.win*.25*(1-G.base[-1].hp/G.base[-1].max));
  save.coins+=coin;const sh=win?shardsOf(G.s.sp,first?2:1):{};addShards(sh);const rc=win&&rollRecipe(G.i,G.use.radar),full=first&&(G.i+1)%8===0;if(first){save.clear++;if(full)addEn(Math.max(0,enMax()-save.en));save.tix+=3;opened.forEach(gain)}store();
  win?sfx.win():sfx.lose();
  const btn=[];
  if(win&&G.i+1<STAGES.length)btn.push(['다음 스테이지',()=>{const i=G.i+1;goHome();chap=i/8|0;renderHome();brief(i)},1]);
  if(!win)btn.push(['다시 준비하기',()=>{const i=G.i;goHome();brief(i)},1]);
  btn.push(['나가기',goHome]);
  const all=first&&save.clear===STAGES.length;
  const g=G;setTimeout(()=>{if(G===g)winDialog(win?(all?'분식 세계 평화!':'승리!'):'패배…',
    `동전 ${coin}개 획득${first?' (첫 클리어 2배)\n뽑기권 3장 획득':''}`+(win?'\n'+shardText(sh):'')+(opened.length?`\n새 분식 합류: ${opened.map(k=>ALLIES[k].name).join(', ')}`:'')+(rc?`\n${GRADE[rc[0]]} 레시피 발견${rc[1]?'!':' (이미 있어요)'}`:'')+(full?'\n한 장을 모두 깨서 피로도가 가득 찼어요!':'')+(win?'':`\n피로도 ${G.back||0}을 돌려받았어요.`)+(win?'':'\n적의 종류에 맞춰 편성을 바꿔 보세요.'),btn,win?coin:0)},1300);
}
