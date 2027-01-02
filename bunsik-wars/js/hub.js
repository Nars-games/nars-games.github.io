'use strict';
/* ───────── 모험 탭 화면 (규칙은 live.js) ───────── */
let hub='',crew=new Set(),hubT=0;
const hubNews=()=>{newDay();return canLogin()||MISSIONS.some((_,i)=>missionReady(i))||!!save.trip&&now()>=save.trip.at};
const openHub=p=>{tab='hub';hub=p;renderHome();$('scroll').scrollTop=0};
const clockText=s=>s>=3600?`${s/3600|0}시간 ${(s%3600)/60|0}분`:s>=60?`${s/60|0}분 ${s%60}초`:`${s}초`;
const got=(t,g)=>{renderHome();dialog(t,giftText(g)+' 획득',[['좋아요',closeDlg,1]]);sfx.up()};
const HUBS={
  day:['요일 스테이지','king',()=>`${DAYS[new Date().getDay()][0]} · 남은 횟수 ${DAYMAX-save.plays}`],
  tower:['냉장고 탑','vend',()=>save.clear<8?'8번 스테이지를 깨면 열려요':`${save.tower} / ${FLOORS}층`,()=>save.clear<8],
  dojo:['끝없는 수련','chicken',()=>save.clear<5?'5번 스테이지를 깨면 열려요':`최고 ${save.dojo}점`,()=>save.clear<5],
  trip:['배달 원정대','shrimp',()=>!save.trip?'쉬는 캐릭터를 보내요':now()>=save.trip.at?'돌아왔어요!':'배달하는 중'],
  recipe:['비법 레시피','samgye',()=>`${Object.keys(save.tr).length} / ${STAGES.length}개 발견`],
  shop:['매점','base',()=>'동전으로 아이템 사기'],
  dex:['적 도감','rat',()=>`${Object.keys(ENEMIES).filter(k=>save.seen[k]).length} / ${Object.keys(ENEMIES).length}종`]
};
const PAGE={
  ''(){const n=save.login%7,c=canLogin();return `<h2>출석 도장</h2><ul class="week">${LOGIN.map((g,i)=>`<li class="${i<n?'got':i===n&&c?'now':''}"><b>${i+1}일</b>${giftText(g).replace('모든 조각','조각').replace('개씩','개씩')}</li>`).join('')}</ul>
    ${c?'<div class="rows"><button class="go" data-do="login">오늘 도장 찍기</button></div>':''}<h2>오늘의 미션</h2><ul class="rows">${MISSIONS.map(([t,k,m,g],i)=>{const v=Math.min(m,save.dm[k]),d=save.dm.got.includes(i);return `<li class="${d?'off':''}"><div>${t}<small>${v} / ${m} · ${giftText(g)}</small><div class="bar"><i style="width:${v/m*100}%"></i></div></div><button class="go" data-do="mission" data-n="${i}" ${missionReady(i)?'':'disabled'}>${d?'받음':'받기'}</button></li>`}).join('')}</ul>
    <h2>즐길 거리</h2><div class="hub">${Object.entries(HUBS).map(([k,[t,p,s,off]])=>`<button data-page="${k}" class="${k==='trip'&&save.trip&&now()>=save.trip.at?'new':''}" ${off&&off()?'disabled':''}>${pic(p)}<b>${t}</b><span>${s()}</span></button>`).join('')}</div>`},
  day(){const w=new Date().getDay(),left=DAYMAX-save.plays;return `<p>요일마다 다른 보상이 나와요. 하루 ${DAYMAX}번 이길 수 있고, 오늘은 ${left}번 남았어요.</p><ul class="rows">${DAYLV.map(([t,,need],l)=>{const off=save.clear<need,s=dayStage(w,l);return `<li class="${off?'off':''}">${pic(s.sp[0][0])}<div>${s.name}<small>${off?`스테이지 ${need}을 깨면 열려요`:giftText(dayGift(w,l))}</small></div><button class="go" data-do="day" data-n="${l}" ${off||left<=0?'disabled':''}>도전</button></li>`}).join('')}</ul><h2>이번 주</h2><ul class="week">${DAYS.map(([t],i)=>`<li class="${i===w?'now':''}"><b>${'일월화수목금토'[i]}</b>${t.replace(' ','<br>')}</li>`).join('')}</ul>`},
  tower(){const f=save.tower+1,a=Math.min(FLOORS-4,f);return `<p>층마다 편성 조건이 달라요. 조건을 지키면서 적에 맞는 조합을 찾아 꼭대기까지 올라가 보세요.</p><ul class="rows">${[0,1,2,3,4].map(d=>a+d).map(n=>{const s=towerStage(n),done=n<=save.tower,lock=n>f;return `<li class="${lock?'off':''}">${pic(s.sp.at(-1)[0])}<div>${n}층 · ${RULES[s.rule][0]}<small>${done?'돌파함':giftText(towerGift(n))}</small></div><button class="go" data-do="tower" data-n="${n}" ${lock?'disabled':''}>${done?'다시':'도전'}</button></li>`}).join('')}</ul>`},
  dojo(){return `<p>점점 강해지는 적을 얼마나 오래 막을 수 있는지 겨뤄요. 포장마차가 무너지면 점수만큼 동전을 받아요.</p><ul class="rows"><li>${pic('chicken')}<div>최고 기록 ${save.dojo}점<small>적을 물리치고 오래 버틸수록 올라가요</small></div><button class="go" data-do="dojo">도전</button></li>${DOJOGIFT.map(([n,g],i)=>`<li class="${i<save.dojoGot?'off':''}"><div>${n}점 달성<small>${giftText(g)}</small></div><b>${i<save.dojoGot?'받음':''}</b></li>`).join('')}</ul>`},
  trip(){const t=save.trip;if(t){const s=Math.max(0,Math.ceil((t.at-now())/1000)),all=TRIPS[t.h][1]*60;return `<p>${TRIPS[t.h][0]}를 떠났어요.</p><div class="crew">${t.crew.map(k=>`<button disabled>${pic(look(k))}${mine(k).name}</button>`).join('')}</div><ul class="rows"><li><div>${s?`<span id="tripT">${clockText(s)}</span> 남음`:'배달을 마치고 돌아왔어요!'}<small>${giftText(tripGift(t.crew,t.h))}</small><div class="bar"><i style="width:${(1-s/all)*100}%"></i></div></div><button class="go" data-do="endtrip" ${s?'disabled':''}>받기</button></li></ul>`}
    const b=tripBench();for(const k of [...crew])if(!b.includes(k))crew.delete(k);if(!b.length)return '<p>출전 편성에 없는 캐릭터만 보낼 수 있어요. 뽑기로 새 캐릭터를 만나 보세요.</p>';
    return `<p>출전하지 않는 캐릭터를 3명까지 보내요. 등급이 높을수록 동전을 많이 벌고, 특효 종류의 조각을 가져와요.</p><div class="crew">${b.map(k=>`<button data-do="crew" data-k="${k}" aria-pressed="${crew.has(k)}">${pic(look(k))}${mine(k).name}</button>`).join('')}</div><ul class="rows">${TRIPS.map(([n,m],h)=>`<li><div>${n} · ${m<60?m+'분':m/60+'시간'}<small>${crew.size?giftText(tripGift([...crew],h)):'보낼 캐릭터를 골라 주세요'}</small></div><button class="go" data-do="send" data-n="${h}" ${crew.size?'':'disabled'}>출발</button></li>`).join('')}</ul>`},
  recipe(){return `<p>스테이지를 이기면 가끔 나와요. 금이 가장 좋고, 한 장의 레시피를 모을수록 그 장의 효과가 커져요.</p><ul class="rows">${RECIPE.map(([n,k,v],c)=>{const p=recipeOf(c);return `<li class="${c*8>save.clear?'off':''}"><div>${c+1}장 · ${n}<small>${bonusText(k,v*p)} (최대 ${bonusText(k,v).replace(/^.*\+/,'+')})</small><div class="medals">${[0,1,2,3,4,5,6,7].map(j=>`<i class="g${save.tr[c*8+j]||0}" title="${c*8+j+1}번 ${GRADE[save.tr[c*8+j]||0]}"></i>`).join('')}</div></div></li>`}).join('')}</ul>`},
  shop(){return `<ul class="rows">${Object.entries(ITEMS).map(([k,t])=>`<li><i class="it ${k}"></i><div>${t.name} <small>${t.desc} · 가진 개수 ${save.items[k]}</small></div>${k==='drink'?`<button data-do="drink" ${save.items.drink?'':'disabled'}>마시기</button>`:''}<button class="go" data-do="buy" data-k="${k}" ${save.coins<t.price?'disabled':''}>${t.price}</button></li>`).join('')}</ul><p>지갑, 육수, 탐지기는 출전 준비 화면에서 골라 써요.</p>`},
  dex(){return `<div class="dex">${Object.entries(ENEMIES).map(([k,d])=>{const n=save.seen[k]||0;return `<button class="${n?'':'no'}" data-do="foe" data-k="${k}" ${n?'':'disabled'}>${pic(k)}${n?tyTag(d.ty):''}${n?d.name:'???'}<small>${n?n+'마리':''}</small></button>`}).join('')}</div>`}
};
function renderHub(){newDay();$('p-hub').innerHTML=(hub?`<h2 class="bk"><button data-page=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>뒤로</button>${HUBS[hub][0]}</h2>`:'')+PAGE[hub]()}
function sideBrief(st){ // 요일·탑·수련 출전 준비
  tickEn();const bad=st.rule!==undefined&&!RULES[st.rule][1](save.deck);
  dialog(st.name,'',[[bad?'편성 조건이 맞지 않아요':`출전 · 피로도 ${costOf(-1,st)}`,()=>go(-1,st),1,bad],['편성 바꾸기',()=>{closeDlg();prep=st;tab='team';renderHome();homeCast();$('scroll').scrollTop=0}],['닫기',closeDlg]],'',
    (st.rule!==undefined?`<div class="fx"><span>${RULES[st.rule][0]}</span></div>`:'')+matchup(0,[...new Set(st.sp.map(s=>s[0]))])+itemRow(()=>sideBrief(st)));
}
function comboList(){dialog('분식 콤보','모두 함께 편성하면 저절로 켜져요.',[['닫기',closeDlg,1]],'',`<ul class="rows">${COMBOS.map(c=>{const on=c.ks.every(k=>save.deck.includes(k));return `<li style="${on?'background:#ffe17a':''}"><div style="text-align:left">${c.name}<small>${bonusText(c.k,c.v)}${on?' · 켜짐':''}</small></div>${c.ks.map(k=>`<span class="${unlocked(k)?'':'locked'}">${pic(unlocked(k)?look(k):k)}</span>`).join('')}</li>`}).join('')}</ul>`)}
const ACT={
  login(){const g=doLogin();if(g)got('출석 완료!',g)},mission(b){const g=doMission(+b.dataset.n);if(g)got('미션 완료!',g)},
  day(b){sideBrief(dayStage(new Date().getDay(),+b.dataset.n))},tower(b){sideBrief(towerStage(+b.dataset.n))},dojo(){sideBrief(DOJO())},
  crew(b){const k=b.dataset.k;if(crew.has(k))crew.delete(k);else if(crew.size<3)crew.add(k);renderHub()},send(b){if(sendTrip([...crew],+b.dataset.n)){crew.clear();sfx.spawn();renderHome()}},endtrip(){const g=endTrip();if(g)got('배달 완료!',g)},
  buy(b){if(buyItem(b.dataset.k)){sfx.up();renderHome()}},drink(){if(drink()){sfx.up();renderHome()}},
  foe(b){const k=b.dataset.k,d=ENEMIES[k],r=(a,c)=>`<li><span>${a}</span><b>${c}</b></li>`;dialog(d.name,d.tip||'',[['닫기',closeDlg,1]],`<div class="dt" style="--c:${TYPES[d.ty][1]}"><div>${pic(k)}</div></div>`,`<div class="fx"><span>${TYPES[d.ty][0]}</span>${d.boss?'<span>보스</span>':''}${fxText(d).map(t=>`<span>${t}</span>`).join('')}</div><ul class="stat">${r('체력',d.hp)+r('공격력',d.atk)+r('사거리',d.range)+r('물리친 수',save.seen[k])}</ul>`)}
};
$('p-hub').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.page!==undefined)openHub(b.dataset.page);else ACT[b.dataset.do]?.(b)};
$('en').onclick=()=>{tickEn();dialog('피로도',`${save.en} / ${enMax()}\n`+(save.en<enMax()?`${enLeft()}초 뒤에 1 회복돼요.`:'가득 찼어요!')+'\n출전할 때 쓰고, 지면 절반을 돌려받아요.\n스토리는 피로도가 들지 않아요.',[[`식혜 마시기 (${save.items.drink}개)`,()=>{if(drink()){sfx.up();closeDlg();renderHome()}},1,!save.items.drink],adBtn('energy',()=>$('en').onclick()),['닫기',closeDlg]])};
function tickHub(dt){ // 홈에서 1초마다 시간 표시를 고친다
  if(G||(hubT+=dt)<1)return;hubT=0;const a=save.en;tickEn();if(a!==save.en){setText($('en'),`${save.en}/${enMax()}`);store()}
  $('t-hub').classList.toggle('dot',hubNews());if(tab==='hub'&&hub==='trip'&&save.trip){const s=Math.ceil((save.trip.at-now())/1000);if(s<=0){if($('tripT'))renderHub()}else if($('tripT'))setText($('tripT'),clockText(s))}
}
