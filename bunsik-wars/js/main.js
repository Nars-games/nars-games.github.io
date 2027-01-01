'use strict';
/* 화면 UI와 메인 루프 */
let speed=1,paused=false,deck=[],tab='stage';
const setText=(el,t)=>{if(el.textContent!==t)el.textContent=t};
function onStart(){
  cam=-2;camAuto=true;paused=false;homeView=false;document.body.className='battle';
  $('over').hidden=true;$('banner').hidden=true;$('pause').classList.remove('on');setText($('sname'),G.s.name);
  buildDeck();setStage(G.s.len,themeOf(G.i));resize();
}
function goHome(){
  G=null;paused=false;homeView=true;events.length=0;document.body.className='home';$('over').hidden=true;$('banner').hidden=true;
  setStage(900,THEMES[0]);homeCast();renderHome();resize();
}
function buildDeck(){
  deck=[];$('deck').replaceChildren(...Object.entries(ALLIES).map(([k,d],i)=>{
    const b=document.createElement('button'),ok=unlocked(k);b.className='unit'+(ok?'':' locked');b.disabled=!ok;
    b.innerHTML=`<img alt="" src="${PORTRAIT[k]}"><span>${ok?d.cost:'잠김'}</span><i></i>`;
    b.setAttribute('aria-label',ok?`${d.name} ${d.cost}원 내보내기, ${i+1}번 키`:'잠긴 분식');b.title=ok?d.name:'';b.onclick=()=>spawn(k);if(ok)deck.push([k,b,b.lastChild]);return b}));
}
function hud(){
  setText($('money'),`${Math.floor(G.money)}`);setText($('mmax'),`/ ${walletMax()}원`);
  for(const [s,id] of [[1,'hpA'],[-1,'hpE']]){const b=G.base[s],e=$(id);e.firstElementChild.style.transform=`scaleX(${b.hp/b.max})`;setText(e.lastElementChild,String(Math.ceil(b.hp)))}
  for(const [k,b,i] of deck){const cd=G.cd[k]||0;b.classList.toggle('poor',G.money<ALLIES[k].cost||cd>0);i.style.transform=`scaleY(${cd/ALLIES[k].cd})`}
  const mx=G.wl>=MAXW;setText($('wl'),`지갑 Lv.${G.wl}`);setText($('wc'),mx?'최대':`${walletCost()}원`);$('wallet').classList.toggle('poor',mx||G.money<walletCost());
  const rdy=G.charge>=CANNON_CD;$('cannon').classList.toggle('ready',rdy);setText($('cc'),rdy?'발사!':`${Math.ceil(CANNON_CD-G.charge)}초`);$('cannon').lastElementChild.style.transform=`scaleY(${1-G.charge/CANNON_CD})`;
}
function dialog(t,p,btns){
  $('ot').textContent=t;$('op').textContent=p;
  $('ob').replaceChildren(...btns.map(([s,f,go])=>{const b=document.createElement('button');b.textContent=s;b.onclick=f;b.className=go?'go':'';return b}));
  $('over').hidden=false;$('ob').firstChild.focus({preventScroll:true});
}
function pause(on){
  if(!G||G.over||paused===on)return;paused=on;$('pause').classList.toggle('on',on);
  if(on)dialog('잠깐 쉬는 중',G.s.name,[['계속하기',()=>pause(false),1],['포기하기',()=>{paused=false;$('over').hidden=true;finish(false)}]]);else $('over').hidden=true;
}
function renderHome(){
  $('coins').textContent=save.coins;
  for(const t of ['stage','up']){$('t-'+t).setAttribute('aria-selected',t===tab);$('p-'+t).hidden=t!==tab}
  $('p-stage').replaceChildren(...STAGES.map((s,i)=>{const b=document.createElement('button'),th=themeOf(i),st=i<save.clear?'done':i===save.clear?'next':'lock';b.className='stage '+st;b.disabled=st==='lock';
    b.innerHTML=`<em style="background:${th.wall}">${i+1}</em><b>${s.name}</b><span>${st==='done'?'클리어 · 동전 '+s.win:st==='next'?'도전! 동전 '+s.win*2:'잠김'}</span>`;b.onclick=()=>start(i);return b}));
  const list=[['base',{name:'포장마차',desc:'포장마차 체력과 국물 대포',open:0}],...Object.entries(ALLIES)];
  $('p-up').replaceChildren(...list.map(([k,d])=>{
    const ok=save.clear>=d.open,lv=save.lv[k],cost=upCost(k,lv),max=lv>=MAXLV,el=document.createElement('div');el.className='card'+(ok?'':' locked');
    const stat=k==='base'?`체력 ${Math.round(1000*grow(lv))}`:`체력 ${Math.round(d.hp*grow(lv))} · 공격\u00a0${Math.round(d.atk*grow(lv))}`;
    el.innerHTML=`<img alt="" src="${PORTRAIT[k]}"><div><b>${ok?d.name+` <small>Lv.${lv}</small>`:'???'}</b><p>${ok?d.desc:`스테이지 ${d.open}을 깨면 합류해요`}</p>${ok?`<p class="st">${stat}</p>`:''}</div>`;
    if(ok){const b=document.createElement('button');b.className='go';b.innerHTML=max?'최대':`강화<br>${cost}`;b.disabled=max||save.coins<cost;b.setAttribute('aria-label',max?`${d.name} 최대 레벨`:`${d.name} 강화, 동전 ${cost}개`);
      b.onclick=()=>{if(upgrade(k)){for(const [u,v] of views)if(u.type===k){v.hop=1;puffs(u.x/U,.6,v.z,6,1.2)}renderHome()}};el.append(b)}
    return el}));
}
function upgrade(k){const c=upCost(k,save.lv[k]);if(save.lv[k]>=MAXLV||save.coins<c)return false;save.coins-=c;save.lv[k]++;store();sfx.up();return true}
const muteLabel=()=>{$('mute').classList.toggle('off',save.mute);$('mute').setAttribute('aria-pressed',!save.mute)};
$('wallet').onclick=upWallet;$('cannon').onclick=fireCannon;$('pause').onclick=()=>pause(!paused);
$('speed').onclick=()=>{speed=speed===1?2:1;$('speed').textContent=speed+'배'};
$('mute').onclick=()=>{save.mute=!save.mute;store();muteLabel()};
for(const t of ['stage','up'])$('t-'+t).onclick=()=>{tab=t;renderHome()};
$('reset').onclick=()=>dialog('처음부터 할까요?','스테이지와 강화 기록이 모두 지워져요.',[['그대로 두기',()=>{$('over').hidden=true},1],['모두 지우기',()=>{save=fresh();store();muteLabel();$('over').hidden=true;renderHome()}]]);
addEventListener('keydown',e=>{if(!G||G.over||e.repeat)return;const n=+e.key,k=e.key.toLowerCase();
  if(n>=1&&n<=6)spawn(Object.keys(ALLIES)[n-1]);else if(k==='q')upWallet();else if(k==='w')fireCannon();else if(k==='escape')pause(!paused)});
let drag=null;
cvs.onpointerdown=e=>{if(G){drag=e.clientX;cvs.setPointerCapture(e.pointerId)}};
cvs.onpointermove=e=>{if(drag===null)return;if(Math.abs(e.clientX-drag)>2)camAuto=false;cam-=(e.clientX-drag)*viewW/cvs.clientWidth;drag=e.clientX};
cvs.onpointerup=cvs.onpointercancel=()=>{drag=null};
cvs.ondblclick=()=>{camAuto=true};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});

const DT=1/60;let last=0,acc=0;
function frame(now){
  const ms=now-last,el=Math.min(.1,ms/1000);last=now;
  if(G&&!paused){acc+=el*speed;while(acc>=DT){step(DT);acc-=DT}}
  drawWorld(paused?0:el*(G?speed:1));if(G)hud();watchQuality(ms);
  requestAnimationFrame(frame);
}
(async()=>{
  try{await Promise.race([Promise.all([document.fonts.load('40px Jua','우당탕'),document.fonts.load('40px Jua','0')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  await new Promise(r=>setTimeout(r,30));
  try{initWorld()}catch(e){console.error(e);$('load').textContent='이 브라우저에서는 3D 화면(WebGL)을 켤 수 없어요. 다른 브라우저에서 열어 주세요.';return}
  muteLabel();goHome();new ResizeObserver(resize).observe(cvs);$('load').remove();requestAnimationFrame(t=>{last=t;frame(t)});
})();
