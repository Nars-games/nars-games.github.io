'use strict';
/* 화면 UI와 메인 루프 */
let speed=1,paused=false,deck=[],tab='stage',chap=-1,prep=-1,only=''; // prep: 편성을 준비 중인 스테이지, only: 종류별 보기
const setText=(el,t)=>{if(el.textContent!==t)el.textContent=t};
function onStart(){
  cam=-2;camAuto=true;paused=false;homeView=false;document.body.className='battle';
  $('over').hidden=true;$('banner').hidden=true;$('pause').classList.remove('on');setText($('sname'),G.s.name);
  buildDeck();$('goal').hidden=$('say').hidden=true;fingers.clear();zoomLabel();setStage(G.s.len,themeOf(G.s.at??G.i));resize();
}
function goHome(){
  G=null;paused=false;homeView=true;chap=prep=-1;events.length=0;document.body.className='home';$('over').hidden=true;$('banner').hidden=true;
  setStage(900,THEMES[0]);homeCast();renderHome();resize();
}
function buildDeck(){
  deck=[];$('deck').style.setProperty('--n',G.deck.length);$('deck').replaceChildren(...[...G.deck].map((k,i)=>{
    const d=G.s.deck?ALLIES[k]:mine(k),b=document.createElement('button');b.className='unit';b.style.setProperty('--c',RARC[d.rar]);
    b.innerHTML=`<u>${d.rar}</u>${tyTags(d)}${pic(d.key||k)}<span>${d.cost}</span><i></i>`;
    b.setAttribute('aria-label',`${d.name} ${d.cost}원 내보내기, ${i+1}번 키`);b.title=d.name;b.onclick=()=>spawn(k);deck.push([k,b,b.lastChild,d]);return b}));
}
function hud(){
  setText($('money'),`${Math.floor(G.money)}`);setText($('mmax'),`/ ${walletMax()}원`);
  for(const [s,id] of [[1,'hpA'],[-1,'hpE']]){const b=G.base[s],e=$(id);e.firstElementChild.style.transform=`scaleX(${b.hp/b.max})`;setText(e.lastElementChild,String(Math.ceil(b.hp)))}
  for(const [k,b,i,d] of deck){const cd=G.cd[k]||0;b.classList.toggle('poor',G.money<ALLIES[k].cost||cd>0);i.style.transform=`scaleY(${cd/d.cd})`}
  const mx=G.wl>=MAXW;setText($('wl'),`지갑 Lv.${G.wl}`);setText($('wc'),mx?'최대':`${walletCost()}원`);$('wallet').classList.toggle('poor',mx||G.money<walletCost());
  const rdy=G.charge>=CANNON_CD;$('cannon').classList.toggle('ready',rdy);$('cannon').classList.toggle('alert',rdy&&G.units.some(u=>u.st==='ult'));setText($('cc'),rdy?'발사!':`${Math.ceil(CANNON_CD-G.charge)}초`);$('cannon').lastElementChild.style.transform=`scaleY(${1-G.charge/CANNON_CD})`;
}
function dialog(t,p,btns,html='',more=''){
  $('ox').innerHTML=html;$('oy').innerHTML=more;$('ot').textContent=t;$('op').textContent=p;$('op').hidden=!p;
  $('ob').replaceChildren(...btns.map(([s,f,go,off])=>{const b=document.createElement('button');b.textContent=s;b.onclick=f;b.className=go?'go':'';b.disabled=!!off;return b}));
  const cl=btns.find(b=>/^(닫기|쉬기)$/.test(b[0]));$('oc').hidden=!cl;$('oc').onclick=cl?cl[1]:null;
  $('over').hidden=false;$('over').firstElementChild.scrollTop=0;$('ob').firstChild.focus({preventScroll:true});
}
const adBtn=(k,after)=>[`광고 보고 ${ADPLACE[k].name} (${adLeft(k)})`,()=>watchAd(k,ok=>{if(ok)sfx.up();renderHome();after(ok)}),0,adLeft(k)<=0];
function winDialog(t,p,btns,coin){ // 이긴 뒤: 원하면 광고를 보고 동전을 한 번 더
  const g=G,bs=coin&&adLeft('double')>0?[...btns,[`광고 보고 동전 +${coin}`,()=>watchAd('double',ok=>{if(!ok||G!==g)return;save.coins+=coin;store();sfx.up();winDialog(t,`${p}\n광고 보너스 동전 ${coin}개 획득`,btns,0)})]]:btns;dialog(t,p,bs);
}
const closeDlg=()=>{$('over').hidden=true};
function pause(on){
  if(!G||G.over||paused===on)return;paused=on;$('pause').classList.toggle('on',on);
  if(on)dialog('잠깐 쉬는 중',G.s.name,[['계속하기',()=>pause(false),1],['포기하기',()=>{paused=false;$('over').hidden=true;finish(false)}]]);else $('over').hidden=true;
}
const TABS=['stage','gacha','team','hub'];
function tile(k,cls=''){ // 캐릭터 카드
  const d=unlocked(k)?mine(k):ALLIES[k],ok=unlocked(k),p=save.own[k];
  return `<button class="tile ${ok?'':'locked'} ${cls}" data-k="${k}" style="--c:${RARC[d.rar]}" aria-label="${d.rar} ${ok?d.name:'아직 없는 분식'}"><u>${d.rar}</u>${save.deck.includes(k)?'<em>출전</em>':''}${tyTags(d)}${pic(d.key||k)}${canEvolve(k)?'<q>진화!</q>':''}<b>${ok?d.name:'???'}</b><s>${ok?`Lv.${lvOf(k)}${p?` +${p}`:''}`:'미획득'}</s></button>`;
}
function renderHome(){
  $('coins').textContent=save.coins<1e5?save.coins:`${(Math.floor(save.coins/1e3)/10).toFixed(1)}만`;$('tix').textContent=save.tix;tickEn();$('en').textContent=`${save.en}/${enMax()}`;$('t-hub').classList.toggle('dot',hubNews());document.body.classList.toggle('tab-gacha',tab==='gacha');
  for(const t of TABS){$('t-'+t).setAttribute('aria-selected',t===tab);$('p-'+t).hidden=t!==tab}
  $('reset').hidden=tab!=='stage';$('adset').hidden=tab!=='stage'||!window.AdBridge?.privacyNeeded();$('policy').hidden=tab!=='stage'||!window.AdBridge;
  if(tab==='stage'){
    const cur=Math.min(CHAPS.length-1,save.clear/8|0);if(chap<0)chap=cur;
    const nav=document.createElement('nav');nav.append(...CHAPS.map((n,c)=>{const b=document.createElement('button');b.textContent=c+1+'장';b.setAttribute('aria-pressed',c===chap);b.setAttribute('aria-label',`${c+1}장 ${n}`);b.onclick=()=>{chap=c;renderHome()};return b}));
    const sb=document.createElement('button');sb.className='st';sb.innerHTML=`스토리 · 잊혀진 떡 <small>${save.story} / ${STORY.length}</small>`;sb.setAttribute('aria-pressed',chap==='story');sb.onclick=()=>{chap='story';renderHome()};nav.prepend(sb);
    if(chap==='story'){storyList(nav);return}
    const h=document.createElement('h2');h.textContent=CHAPS[chap];
    $('p-stage').replaceChildren(nav,h,...STAGES.slice(chap*8,chap*8+8).map((s,j)=>{const i=chap*8+j,b=document.createElement('button'),th=themeOf(i),st=i<save.clear?'done':i===save.clear?'next':'lock';b.className='stage '+st;b.disabled=st==='lock';
      b.innerHTML=`<em style="background:${th.wall}">${i+1}</em><b>${s.name}</b><span>${st==='done'?'클리어 · 동전 '+s.win:st==='next'?`동전 ${s.win*2} · 뽑기권 3`:'잠김'}</span><p>${s.sp.map(([t])=>pic(t)).join('')}</p>`;b.onclick=()=>brief(i);return b}));
  }else if(tab==='hub'){renderHub()
  }else if(tab==='gacha'){
    for(const n of [1,10]){const c=price(n),b=$('g'+n);b.disabled=!c.tix&&c.coins>save.coins;b.innerHTML=`${n}회 뽑기<small>${c.tix?`뽑기권 ${n}장`:`동전 ${c.coins}`}</small>`}
    const fr=$('gad');fr.textContent=`광고 보고 뽑기권 1장 (오늘 ${adLeft('ticket')}번 남음)`;fr.disabled=adLeft('ticket')<=0;fr.onclick=()=>watchAd('ticket',ok=>{if(ok)sfx.up();renderHome()});
    $('pity').textContent=`L 등급 확정까지 ${PITY-save.pity}회`;
    $('rates').innerHTML=RARS.map(r=>`<li style="--c:${RARC[r]}"><u>${r}</u>${RATE[r]}%</li>`).join('');
    const n=Object.keys(save.own).length;$('have').textContent=`도감 ${n} / ${KEYS.length}`;
  }else{
    const pr=$('prep');pr.hidden=prep===-1;
    if(prep!==-1){const sd=prep.kind&&prep,T=typesIn(sd?[...new Set(sd.sp.map(s=>s[0]))]:foesOf(prep)),b=document.createElement('button');b.className='go';b.textContent='준비 완료';b.onclick=()=>{if(sd){openHub(sd.kind);prep=-1;sideBrief(sd);return}const i=prep;tab='stage';chap=i/8|0;renderHome();brief(i)};pr.innerHTML=`<span>${sd?sd.name+(sd.rule===undefined?'':' · '+RULES[sd.rule][0]):prep+1+'번 적'}</span>${T.map(t=>tyTag(t)).join('')}`;pr.append(b)}
    const cb=combosIn(save.deck);$('combo').innerHTML=(cb.length?cb.map(c=>`<span>${c.name}<small>${bonusText(c.k,c.v)}</small></span>`).join(''):'<em>함께 출전하면 힘이 나는 짝꿍이 있어요</em>')+'<button>콤보 보기</button>';$('combo').lastChild.onclick=comboList;
    $('pick').replaceChildren(...['',...Object.keys(TYPES)].map(t=>{const b=document.createElement('button');b.textContent=t?TYPES[t][0]:'전체';if(t)b.style.setProperty('--t',TYPES[t][1]);b.setAttribute('aria-pressed',t===only);b.onclick=()=>{only=t;renderHome()};return b}));
    const own=KEYS.filter(unlocked).reverse(),no=KEYS.filter(k=>!unlocked(k)).reverse(),rk=k=>-RARS.indexOf(ALLIES[k].rar);own.sort((a,b)=>rk(a)-rk(b));no.sort((a,b)=>rk(a)-rk(b));
    $('slotn').textContent=`출전 편성 ${save.deck.length} / ${SLOTS}`;
    $('slots').innerHTML=save.deck.map(k=>`<button class="slot" data-k="${k}" style="--c:${RARC[ALLIES[k].rar]}" aria-label="${mine(k).name}">${tyTag(ALLIES[k].ty)}${pic(look(k))}<span>${ALLIES[k].cost}</span></button>`).join('')+'<i class="slot"></i>'.repeat(SLOTS-save.deck.length);
    const fit=k=>!only||hasEdge(unlocked(k)?mine(k):ALLIES[k],only);
    $('shards').innerHTML=Object.keys(TYPES).map(t=>`<li>${tyTag(t,' 조각')}<b>${save.sh[t]}</b></li>`).join('');
    $('all').innerHTML=(only?'':`<button class="tile" data-k="base" style="--c:#c2452c">${pic('base')}<b>포장마차</b><s>Lv.${save.lv.base}</s></button>`)+[...own,...no].filter(fit).map(k=>tile(k)).join('');
  }
}
// 출전 준비: 적의 종류와 내 편성의 상성을 미리 보여 준다
const foesOf=i=>STAGES[i].sp.map(s=>s[0]), typesIn=ks=>[...new Set(ks.map(k=>ENEMIES[k].ty))];
const foeRow=ks=>`<h3>나오는 적</h3><ul>${[...new Set(ks)].map(t=>{const d=ENEMIES[t];return `<li class="${d.boss?'boss':''}">${pic(t)}${tyTag(d.ty)}<b>${d.boss?'보스':d.name}</b></li>`}).join('')}</ul>`;
function matchup(i,F=foesOf(i)){
  const cb=combosIn(save.deck),T=typesIn(F),fit=k=>T.some(t=>hasEdge(mine(k),t)),n=save.deck.filter(fit).length;
  return `<div class="vs">${foeRow(F)}
  <h3>내 편성 <small>특효 ${n}명</small></h3><ul class="mine">${save.deck.map(k=>`<li class="${fit(k)?'':'off'}">${pic(look(k))}${tyTags(mine(k))}</li>`).join('')}</ul>
  <p>같은 종류의 특효 캐릭터는 피해를 크게 주고 훨씬 덜 받아요. 특효가 아니면 공격이 약해져요.</p>${cb.length?`<div class="fx">${cb.map(c=>`<span>${c.name} · ${bonusText(c.k,c.v)}</span>`).join('')}</div>`:''}</div>`;
}
let use={};
function itemRow(redo,radar){ // 출전할 때 쓸 아이템
  const ks=['purse','charge',...(radar?['radar']:[])];setTimeout(()=>{for(const b of $('oy').querySelectorAll('[data-item]'))b.onclick=()=>{use[b.dataset.item]=!use[b.dataset.item];redo()}});
  return `<div class="use">${ks.map(k=>`<button data-item="${k}" aria-pressed="${!!use[k]&&save.items[k]>0}" ${save.items[k]?'':'disabled'} aria-label="${ITEMS[k].name}: ${ITEMS[k].desc}"><i class="it ${k}"></i>${ITEMS[k].name}<b>${save.items[k]}</b></button>`).join('')}</div>`;
}
function go(i,st){if(depart(i,st,use)){use={};return}tired(()=>st?sideBrief(st):brief(i))}
function tired(back){const n=save.items.drink;dialog('지쳤어요…',`피로도 ${save.en} / ${enMax()} · 1분에 1씩 회복돼요.\n한 장을 모두 깨면 가득 차요.`,[[n?`식혜 마시기 (${n}개)`:`식혜 사기 · 동전 ${ITEMS.drink.price}`,()=>{if(!n&&!buyItem('drink'))return;drink();renderHome();back()},1,!n&&save.coins<ITEMS.drink.price],adBtn('energy',ok=>ok?back():tired(back)),['쉬기',closeDlg]])}
function brief(i){const s=STAGES[i];tickEn();dialog(`${i+1}. ${s.name}`,'',[[`출전 · 피로도 ${enCost(i)}`,()=>go(i),1],['편성 바꾸기',()=>{closeDlg();prep=i;tab='team';renderHome();homeCast();$('scroll').scrollTop=0}],['닫기',closeDlg]],'',matchup(i)+itemRow(()=>brief(i),1))}
function setDeck(d){save.deck=d;store();renderHome();homeCast()}
function autoDeck(){ // 방패·값싼 병사를 섞어 고르게 편성
  const own=KEYS.filter(unlocked),val=k=>power(k)*FMUL[formAt(k)]*(RARS.indexOf(ALLIES[k].rar)+1),by=(a,b)=>val(b)-val(a),pick=new Set();
  const add=(f,n)=>own.filter(k=>!pick.has(k)&&f(ALLIES[k])).sort(by).slice(0,n).forEach(k=>pick.add(k));
  add(d=>d.cost<=100,2);add(d=>d.range>=120&&d.cost<=900,1);add(d=>d.cost>100&&d.cost<=560,2);add(d=>d.cost>560,3);add(()=>1,SLOTS-pick.size);
  setDeck([...pick].slice(0,SLOTS).sort((a,b)=>ALLIES[a].cost-ALLIES[b].cost));
}
function detail(k){
  const base=k==='base',d=base?{name:'포장마차',desc:'포장마차가 부서지면 져요. 강화하면 체력과 국물 대포가 세집니다.'}:unlocked(k)?mine(k):ALLIES[k],ok=base||unlocked(k),lv=lvOf(k),max=lv>=MAXLV,c=upCost(k,lv),m=base?grow(lv):ok?power(k):1;
  const row=(a,b)=>`<li><span>${a}</span><b>${b}</b></li>`,head=`<div class="dt" style="--c:${base?'#c2452c':RARC[d.rar]}">${base?'':`<u>${d.rar}</u>`}<div class="${ok?'':'locked'}">${pic(d.key||k)}</div></div>`;
  const stat=base?row('체력',Math.round(1000*m))+row('국물 대포',Math.round(60*m)):row('체력',Math.round(d.hp*m))+row('공격력',Math.round(d.atk*m))+row('공격 속도',d.every+'초')+row('사거리',d.range)+row('가격',d.cost+'원')+row('재생산',d.cd+'초');
  const fxs=base?[]:[TYPES[d.ty][0]+' 특효',...fxText(d),...(d.form>1?awakeText(d):[])],p=save.own[k],inD=save.deck.includes(k),btn=[];
  if(ok)btn.push([max?'최대 레벨':`강화 · 동전 ${c}`,()=>{if(upgrade(k)){renderHome();for(const [u,v] of views)if(u.type===k)v.hop=1;detail(k)}},1,max||save.coins<c]);
  if(ok&&!base&&formAt(k)<2){const n=formAt(k)+1;btn.push([`${FORMS[n]}하기`,()=>startEvo(k),1,!canEvolve(k)])}
  if(ok&&!base)btn.push(inD?['편성에서 빼기',()=>{setDeck(save.deck.filter(x=>x!==k));closeDlg()},0,save.deck.length<2]:save.deck.length<SLOTS?['출전 편성',()=>{setDeck([...save.deck,k]);closeDlg()}]:['편성이 가득 찼어요',()=>{},0,1]);
  btn.push(['닫기',closeDlg]);
  dialog(ok?d.name:'???',ok?d.desc:d.open!==undefined?`스테이지 ${d.open}을 깨면 합류해요.`:'뽑기에서 만날 수 있어요.',btn,head,(ok?`<div class="lv">Lv.${lv}${p?` · 합체 +${p}`:''}</div>`:'')+(fxs.length&&ok?`<div class="fx">${fxs.map(x=>`<span>${x}</span>`).join('')}</div>`:'')+(ok&&!base?evoBox(k):'')+(ok?`<ul class="stat">${stat}</ul>`:''));
}
function evoBox(k){ // 기본 → 진화 → 각성 미리보기와 필요한 것
  const f=formAt(k),n=f+1,c=n<3&&evoCost(k,n),need=(ok,t)=>`<span class="${ok?'ok':''}">${t}</span>`,next=n<3&&formOf(k,n);
  const gain=n===2?[...awakeText(EVO[k][4]),...fxText(next).filter(t=>!fxText(ALLIES[k]).includes(t))]:[];
  return `<div class="evo"><ol>${FORMS.map((t,i)=>`<li class="${i===f?'now':i>f?'yet':''}">${pic(i?`${k}@${i}`:k)}<b>${t}</b></li>`).join('')}</ol>${c?`<p><b>${next.name}</b> 체력·공격력 ${FMUL[n]}배${gain.length?' · '+gain.join(' · '):''}</p><div>${need(lvOf(k)>=c.lv,`Lv.${c.lv}`)}${need(save.sh[c.ty]>=c.sh,`${TYPES[c.ty][0]} 조각 ${save.sh[c.ty]}/${c.sh}`)}${need(save.coins>=c.coins,`동전 ${c.coins}`)}</div>`:'<p>끝까지 각성했어요!</p>'}</div>`;
}
function upgrade(k){const lv=lvOf(k),c=upCost(k,lv);if(lv>=MAXLV||save.coins<c)return false;save.coins-=c;save.lv[k]=lv+1;store();sfx.up();return true}
const muteLabel=()=>{$('mute').classList.toggle('off',save.mute);$('mute').setAttribute('aria-pressed',!save.mute)};
$('wallet').onclick=upWallet;$('cannon').onclick=fireCannon;$('pause').onclick=()=>pause(!paused);
$('speed').onclick=()=>{speed=speed===1?2:1;$('speed').textContent=speed+'배'};
$('mute').onclick=()=>{save.mute=!save.mute;store();muteLabel()};
for(const t of TABS)$('t-'+t).onclick=()=>{tab=t;hub='';prep=-1;renderHome();$('scroll').scrollTop=0};
$('p-team').onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k)detail(k)};
$('auto').onclick=autoDeck;$('g1').onclick=()=>startDraw(1);$('g10').onclick=()=>startDraw(10);$('skip').onclick=e=>{e.stopPropagation();if(D)endDraw()};
$('view').addEventListener('click',tapDraw);
$('reset').onclick=()=>dialog('처음부터 할까요?','스테이지, 강화, 뽑은 캐릭터가 모두 지워져요.',[['그대로 두기',()=>{$('over').hidden=true},1],['모두 지우기',()=>{save=fresh();store();muteLabel();closeDlg();renderHome();homeCast()}]]);
addEventListener('keydown',e=>{if(TK){if((e.key===' '||e.key==='Enter')&&e.target!==$('tskip')){e.preventDefault();if(!e.repeat)nextLine()}else if(e.key==='Escape')endTalk();return}if(D&&(e.key===' '||e.key==='Enter')){e.preventDefault();tapDraw();return}if(!G||G.over||e.repeat)return;const n=+e.key,k=e.key.toLowerCase();
  if(n>=1&&n<=SLOTS&&G.deck[n-1])spawn(G.deck[n-1]);else if(k==='q')upWallet();else if(k==='w')fireCannon();else if(k==='escape')pause(!paused);else if(k==='='||k==='+')$('zin').click();else if(k==='-')$('zout').click()});
let drag=null;
const fingers=new Map();let pinch=0;
const gap=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1}, zoomMid=()=>{const [a,b]=[...fingers.values()];return (a.x+b.x)/2-cvs.getBoundingClientRect().left};
function zoomTo(z,px=cvs.clientWidth/2){ // 손가락(또는 마우스) 밑의 자리를 붙잡은 채 확대·축소
  z=Math.max(ZMIN,Math.min(ZMAX,z));const f=px/cvs.clientWidth,x=cam+f*viewW;save.zoom=z;resize();if(!camAuto)cam=x-f*viewW;zoomLabel();
}
const zoomLabel=()=>{$('zin').disabled=save.zoom>=ZMAX;$('zout').disabled=save.zoom<=ZMIN};
$('zin').onclick=()=>{zoomTo(save.zoom*1.25);store()};$('zout').onclick=()=>{zoomTo(save.zoom/1.25);store()};
cvs.addEventListener('wheel',e=>{if(!G)return;e.preventDefault();const r=cvs.getBoundingClientRect();if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&!e.ctrlKey){camAuto=false;cam+=e.deltaX*viewW/cvs.clientWidth;return}
  const d=Math.max(-60,Math.min(60,e.deltaY*(e.deltaMode?16:1)));if(save.zoom>1||d<0)camAuto=false;zoomTo(save.zoom*Math.exp(-d*(e.ctrlKey?.01:.003)),e.clientX-r.left)},{passive:false});
cvs.onpointerdown=e=>{if(!G)return;cvs.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=fingers.size===1?e.clientX:null;if(fingers.size===2){pinch=gap();camAuto=false}};
cvs.onpointermove=e=>{const q=fingers.get(e.pointerId);if(!q)return;const m0=fingers.size===2?zoomMid():0;q.x=e.clientX;q.y=e.clientY;
  if(fingers.size===2){const g=gap(),m=zoomMid();cam-=(m-m0)*viewW/cvs.clientWidth;zoomTo(save.zoom*g/pinch,m);pinch=g;return}
  if(drag===null)return;if(Math.abs(e.clientX-drag)>2)camAuto=false;cam-=(e.clientX-drag)*viewW/cvs.clientWidth;drag=e.clientX};
cvs.onpointerup=cvs.onpointercancel=e=>{if(!fingers.delete(e.pointerId))return;if(fingers.size===1)drag=[...fingers.values()][0].x;else{drag=null;store()}};
cvs.ondblclick=()=>{if(G){camAuto=true;zoomTo(1);store()}};
// 앱의 뒤로가기: 가장 위에 떠 있는 것부터 하나씩 닫는다
window.onBack=()=>{
  if(!$('ad').hidden){$('adx')?.click();return}
  if(!$('over').hidden){if(!$('oc').hidden)$('oc').click();else if(paused)pause(false);else [...$('ob').children].find(b=>/^(나가기|돌아가기|확인|좋아요|그대로 두기|계속하기)$/.test(b.textContent))?.click();return}
  if(TK){endTalk();return}if(D){endDraw();return}if(G){pause(true);return}
  if(tab==='hub'&&hub){openHub('');return}if(tab!=='stage'){$('t-stage').click();return}
  dialog('게임을 끝낼까요?','기록은 저장돼 있어요.',[['계속하기',closeDlg,1],['끝내기',()=>window.AdBridge?.exit()]]);
};
if(window.AdBridge){$('policy').onclick=()=>AdBridge.openPolicy();$('adset').onclick=()=>AdBridge.openPrivacy()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});

const DT=1/60;let last=0,acc=0;
function frame(now){
  const ms=now-last,el=Math.min(.1,ms/1000);last=now;
  if(G&&!paused){acc+=el*speed;while(acc>=DT){step(DT);acc-=DT}}
  drawWorld(paused?0:el*(G?speed:1));if(G){hud();storyHud()}tickTalk(el);tickHub(el);watchQuality(ms);
  requestAnimationFrame(frame);
}
(async()=>{
  try{await Promise.race([Promise.all([document.fonts.load('40px Jua','우당탕'),document.fonts.load('40px Jua','0')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  await new Promise(r=>setTimeout(r,30));
  try{initWorld();initGacha()}catch(e){console.error(e);$('load').textContent='이 브라우저에서는 3D 화면(WebGL)을 켤 수 없어요. 다른 브라우저에서 열어 주세요.';return}
  muteLabel();goHome();new ResizeObserver(resize).observe(cvs);$('load').remove();requestAnimationFrame(t=>{last=t;frame(t)});
})();
