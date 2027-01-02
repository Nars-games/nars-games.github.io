'use strict';
/* ───────── 즐길 거리의 규칙: 피로도, 콤보, 레시피, 요일, 탑, 수련, 원정, 미션, 상점 ───────── */
const liveFresh=()=>({en:100,enAt:0,items:{drink:2,radar:1,purse:1,charge:1},tr:{},seen:{},tower:0,dojo:0,dojoGot:0,trip:null,login:0,loginDay:'',day:'',ads:{},zoom:1,plays:0,dm:{win:0,draw:0,kill:0,got:[]}});
const now=()=>Date.now(), today=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function newDay(){if(save.day===today())return;save.day=today();save.plays=0;save.ads={};save.dm={win:0,draw:0,kill:0,got:[]};store()}

/* 피로도: 1분에 1씩 회복. 지면 절반을 돌려받고, 한 장을 다 깨면 가득 찬다 */
const EN_SEC=60, enMax=()=>100+save.clear, enCost=i=>6+(i/8|0);
function tickEn(){const t=now();if(!save.enAt||t<save.enAt)save.enAt=t;if(save.en>=enMax()){save.enAt=t;return}
  const n=Math.floor((t-save.enAt)/EN_SEC/1000);if(n>0){save.en=Math.min(enMax(),save.en+n);save.enAt+=n*EN_SEC*1000}}
const enLeft=()=>Math.max(0,Math.ceil(EN_SEC-(now()-save.enAt)/1000)), addEn=n=>{tickEn();save.en+=n};
function spendEn(n){tickEn();if(save.en<n)return false;save.en-=n;store();return true}

/* 아이템 */
const ITEMS={
  drink:{name:'식혜',desc:'피로도를 50 회복해요',price:2500},
  radar:{name:'레시피 탐지기',desc:'이기면 금 레시피가 꼭 나와요',price:4000},
  purse:{name:'두둑한 지갑',desc:'지갑 레벨을 3 올리고 시작해요',price:2000},
  charge:{name:'끓는 육수',desc:'국물 대포가 충전된 채로 시작해요',price:2000}
};
function buyItem(k){const c=ITEMS[k].price;if(save.coins<c)return false;save.coins-=c;save.items[k]++;store();return true}
function drink(){if(!save.items.drink)return false;save.items.drink--;addEn(50);store();return true}

/* 전투 보너스: atk·hp·money(수입)·max(지갑)·charge(대포 충전)·cannon(대포 위력)·edge(특효)·boss 는 비율, start 는 시작 돈 */
const BONUS={atk:'공격력',hp:'체력',money:'돈 수입',max:'지갑 크기',charge:'대포 충전',cannon:'대포 위력',edge:'특효 피해',boss:'보스 피해',start:'시작 돈'};
const bonusText=(k,v)=>k==='start'?`시작 돈 +${Math.round(v)}`:`${BONUS[k]} +${Math.round(v*1000)/10}%`;
const COMBOS=[
  ['영원한 라이벌',['tteok','mandu'],'start',100],['겨울 간식 대표',['bung','hotteok'],'atk',.08],['분식집 단골 세트',['tteok','eomuk','sundae'],'hp',.14],
  ['바삭바삭 튀김단',['shrimp','chicken'],'atk',.1],['달콤한 유혹',['tanghulu','cone'],'charge',.2],['뻥이요 형제',['ppeong','corn'],'money',.15],
  ['소풍 도시락',['gimbap','samgak','egg'],'hp',.14],['얼음 땡',['bingsu','soda'],'charge',.2],['뜨끈한 국물',['ramyeon','samgye'],'hp',.1],
  ['쏘고 치고',['dakkochi','hotdog'],'edge',.1],['패스트푸드 특공대',['burger','hotdog'],'atk',.1],['단무지는 내 친구',['danmuji','gimbap'],'start',150],
  ['왕의 밥상',['bibim','sinseon','galbi'],'boss',.25],['전설의 만남',['tiger','phoenix','dragon'],'atk',.15],['든든한 처방전',['yogurt','goguma'],'hp',.08]
].map(([name,ks,k,v])=>({name,ks,k,v}));
const combosIn=deck=>COMBOS.filter(c=>c.ks.every(k=>deck.includes(k)));
/* 비법 레시피(보물): 스테이지마다 동·은·금. 한 장의 레시피를 모을수록 그 장의 효과가 커진다 */
const RECIPE=[['튼튼 반죽','hp',.08],['매콤 양념','atk',.08],['알뜰 장부','money',.15],['끓는 화구','charge',.15],['숯불 비법','atk',.1],['진한 육수','hp',.1],['넉넉한 금고','max',.2],['강철 냄비','cannon',.4],['상극의 비밀','edge',.12],['왕 잡는 칼','boss',.15]];
const GRADE=['없음','동','은','금'];
const recipeOf=c=>{let n=0;for(let i=c*8;i<c*8+8;i++)n+=save.tr[i]||0;return n/24};
function rollRecipe(i,sure){ // 이긴 뒤 레시피 발견: [등급, 새로 좋아졌는지]
  if(!sure&&Math.random()>.6)return null;const x=Math.random(),g=sure?3:x<.15?3:x<.45?2:1,up=g>(save.tr[i]||0);if(up)save.tr[i]=g;return[g,up]}
function bonusNow(deck){const m=Object.fromEntries(Object.keys(BONUS).map(k=>[k,0]));for(const c of combosIn(deck))m[c.k]+=c.v;RECIPE.forEach(([,k,v],c)=>{m[k]+=v*recipeOf(c)});return m}

/* 요일 스테이지: 하루 3번 이길 수 있다 */
const DAYFOE={M:[['mold',2,2.2],['broccoli',10,7]],B:[['roach',3,3.6],['rat',12,8]],H:[['fishbone',3,3.8],['can',12,12]],G:[['germ',3,3.4],['hair',12,12]]};
const DAYS=[['일요 대잔치',null,'all'],['곰팡이의 날','M','sh'],['벌레의 날','B','sh'],['단단한 날','H','sh'],['끈적한 날','G','sh'],['동전 잔칫날','B','coin'],['뽑기권 축제','H','tix']];
const DAYLV=[['쉬움',3,0],['보통',28,24],['어려움',56,50]], DAYMAX=3; // [이름, 기준 스테이지, 열리는 조건]
function dayGift(w,l){const k=DAYS[w][2],t=DAYS[w][1],o={};if(k==='sh')o.sh={[t]:[12,25,45][l]};if(k==='coin')o.coins=[4000,15000,40000][l];if(k==='tix')o.tix=[3,5,8][l];if(k==='all'){o.coins=[2000,7000,20000][l];const n=[4,8,15][l];o.sh={M:n,B:n,H:n,G:n}}return o}
function dayStage(w,l){const [name,ty]=DAYS[w],idx=DAYLV[l][1],b=STAGES[idx],ts=ty?[ty]:['M','B','H','G'],m=[1.8,8.5,34][l];
  return{name:`${name} · ${DAYLV[l][0]}`,kind:'day',lv:l,w,idx,len:1400,hp:Math.round(b.hp*.8/500)*500,at:idx,ult:0,dif:1,sp:ts.flatMap((t,i)=>DAYFOE[t].slice(0,ty?2:1).map(([k,a,e])=>[k,a+i*4,ty?e:e*2.2,m]))}}

/* 냉장고 탑: 층마다 편성 조건이 붙는다 */
const FLOORS=30;
const RULES=[['5명까지만 출전',d=>d.length<=5],['L 등급 출전 금지',d=>d.every(k=>ALLIES[k].rar!=='L')],['1000원 이하만 출전',d=>d.every(k=>ALLIES[k].cost<=1000)],['N·R·SR 만 출전',d=>d.every(k=>RARS.indexOf(ALLIES[k].rar)<3)],['6명까지만 출전',d=>d.length<=6]];
function towerStage(f){const idx=Math.min(79,6+Math.round(f*2.43)),b=STAGES[idx];return{...b,name:`냉장고 탑 ${f}층`,kind:'tower',floor:f,idx,at:idx,rule:(f*3+(f/7|0))%5,ult:idx>=10,dif:(b.dif||1)*[.55,.72,.5,.4,.63][(f*3+(f/7|0))%5]}}
const towerGift=f=>f===FLOORS?{tix:30,coins:100000}:f%5===0?{tix:10,sh:{M:10,B:10,H:10,G:10}}:{tix:2,coins:1500+f*700};

/* 끝없는 수련: 기지가 무너질 때까지 버티며 점수를 쌓는다 */
const DOJO=()=>({name:'끝없는 수련',kind:'dojo',idx:24,at:0,len:1400,hp:1e6,goal:['hold',Infinity],ramp:38,ult:1,dif:1,sp:[['mold',2,2.6,2.2],['roach',8,4,2.2],['germ',16,4,2.4],['fishbone',26,5,2.4],['hair',40,14,2],['can',55,15,2],['chili',75,10,2.2],['king',60,70,.9],['snowman',100,14,2],['ghost',120,8,2],['queen',150,90,.9]]});
const DOJOGIFT=[[300,{tix:2}],[1000,{tix:3}],[2500,{tix:5}],[5000,{tix:8}],[10000,{tix:12}],[20000,{tix:20}]];
const dojoScore=()=>Math.floor((G.score||0)+G.t*5), dojoCoins=s=>Math.min(20000,Math.round(s*.8+200));

/* 배달 원정대: 출전하지 않는 캐릭터를 보내 두면 시간이 지나 보상을 가져온다 */
const TRIPS=[['동네 한 바퀴',30],['옆 동네 배달',120],['먼 바다 배달',480]];
const tripBench=()=>KEYS.filter(k=>k in save.own&&!save.deck.includes(k));
function tripGift(crew,h){const q=crew.reduce((a,k)=>a+RARS.indexOf(ALLIES[k].rar)+1,0),o={coins:Math.round((300+save.clear*70)*[1,3.2,9][h]*(1+q*.08)/10)*10,sh:{}};for(const k of crew){const t=ALLIES[k].ty;o.sh[t]=(o.sh[t]||0)+[1,4,11][h]}if(h)o.item=h===2?'radar':'drink';return o}
function sendTrip(crew,h){if(save.trip||!crew.length||crew.length>3)return false;save.trip={crew,h,at:now()+TRIPS[h][1]*60000};store();return true}
function endTrip(){const t=save.trip;if(!t||now()<t.at)return null;const g=tripGift(t.crew,t.h);save.trip=null;give(g);store();return g}

/* 보상 */
function give(g){if(g.coins)save.coins+=g.coins;if(g.tix)save.tix+=g.tix;if(g.sh)addShards(g.sh);if(g.item)save.items[g.item]++;if(g.en)addEn(g.en)}
const giftText=g=>[g.tix&&`뽑기권 ${g.tix}장`,g.coins&&`동전 ${g.coins}개`,g.item&&ITEMS[g.item].name,g.en&&`피로도 ${g.en}`,g.sh&&(new Set(Object.values(g.sh)).size===1&&Object.keys(g.sh).length===4?`모든 조각 ${Object.values(g.sh)[0]}개씩`:shardText(g.sh))].filter(Boolean).join(' · ');
const LOGIN=[{coins:2000},{item:'drink'},{tix:3},{sh:{M:5,B:5,H:5,G:5}},{item:'radar'},{coins:10000},{tix:10}];
const canLogin=()=>save.loginDay!==today();
function doLogin(){if(!canLogin())return null;const g=LOGIN[save.login%7];save.login++;save.loginDay=today();give(g);store();return g}
const MISSIONS=[['전투에서 3번 이기기','win',3,{item:'drink'}],['뽑기 1번 하기','draw',1,{coins:2000}],['적 80마리 물리치기','kill',80,{tix:2}]];
const missionReady=i=>{const[,k,n]=MISSIONS[i];return save.dm[k]>=n&&!save.dm.got.includes(i)};
function doMission(i){if(!missionReady(i))return null;save.dm.got.push(i);give(MISSIONS[i][3]);store();return MISSIONS[i][3]}

/* 출전과 결과 */
const costOf=(i,st)=>st?{day:10,tower:12,dojo:10}[st.kind]:enCost(i);
function depart(i,st,use={}){ // 피로도와 아이템을 쓰고 전투 시작
  const c=costOf(i,st);if(!spendEn(c))return false;
  const on={};for(const k of ['radar','purse','charge'])if(use[k]&&save.items[k]>0){save.items[k]--;on[k]=1}store();
  start(i,st);G.cost=c;G.use=on;if(on.purse)G.wl=Math.min(MAXW,G.wl+3);if(on.charge)G.charge=CANNON_CD;return true;
}
function tally(win){ // 어떤 전투든 끝나면 도감과 미션에 기록
  newDay();let n=0;for(const k in G.kills){save.seen[k]=(save.seen[k]||0)+G.kills[k];n+=G.kills[k]}save.dm.kill+=n;if(win)save.dm.win++;
  if(!win&&G.cost&&G.s.kind!=='dojo'){G.back=G.cost>>1;addEn(G.back)}store();
}
function finishSide(win){
  const s=G.s,g=G;let title,text,again=null;
  if(s.kind==='dojo'){const sc=dojoScore(),c=dojoCoins(sc),best=sc>save.dojo;save.coins+=c;if(best)save.dojo=sc;title=best?'새 기록!':'수련 끝';text=`점수 ${sc}점 · 최고 ${save.dojo}점\n동전 ${c}개 획득`;
    while(save.dojoGot<DOJOGIFT.length&&save.dojo>=DOJOGIFT[save.dojoGot][0]){const q=DOJOGIFT[save.dojoGot++][1];give(q);text+=`\n${DOJOGIFT[save.dojoGot-1][0]}점 달성 · ${giftText(q)}`}win=true}
  else if(!win){title='패배…';text=`피로도 ${g.back||0}을 돌려받았어요.`}
  else if(s.kind==='day'){const q=dayGift(s.w,s.lv);save.plays++;give(q);title='승리!';text=giftText(q)}
  else{const first=s.floor===save.tower+1,q=towerGift(s.floor);if(first){save.tower++;give(q)}title=first&&s.floor===FLOORS?'꼭대기 정복!':`${s.floor}층 돌파!`;text=first?giftText(q):'이미 받은 보상이에요.'}
  store();win?sfx.win():sfx.lose();const page=s.kind;
  setTimeout(()=>{if(G===g){const bk=['돌아가기',()=>{goHome();openHub(page)},1];winDialog(title,text,[bk],page==='dojo'?dojoCoins(dojoScore()):0)}},1300);
}
