'use strict';
/* ───────── 진화와 각성: 여기 표만 고치면 됩니다 ─────────
 [진화 이름, 각성 이름, 진화 색, 각성 색, 각성 능력]
 색: [색조 회전(도), 밝기, 채도, 흰 부분에 입힐 색]
 각성 능력: ty2 두 번째 특효 · armor 단단함 · dodge 회피 · rage 체력 절반 아래면 단단 · revive 한 번 부활 · steady 보스 필살기 피해 절반
           hunt 보스에게 주는 피해 배율 · drain 준 피해만큼 회복 비율 · cdx 재생산 시간 배율 · area 범위 공격 · fx 는 units.js 와 같다 */
const EVO={
  tteok:['떡볶이 기사','불떡 대장군',[18],[-10,.42,1.1],{cdx:.5,fx:{crit:.3}}],
  mandu:['군만두 방패병','황금만두 성벽',[0,1,1,'#f0b070'],[10,1,1.1,'#ffc53a'],{steady:1,armor:.3}],
  bung:['슈크림 붕어빵','용궁 붕어왕',[14],[150],{ty2:'M'}],
  ppeong:['카라멜 뻥튀기','별빛 뻥튀기단',[-10,.7,1,'#d9944a'],[235,1,1,'#cdb8ff'],{cdx:.5,dodge:.3}],
  danmuji:['유자 닌자','그림자 단무지',[-14],[220,.8],{ty2:'G',dodge:.4}],
  egg:['반숙 기사','황금알 수호자',[20,1,1,'#ffe3b0'],[-16,1,1.1,'#ffc53a'],{revive:1}],
  samgak:['참치마요 무사','전설의 삼각무사',[30],[-20,1,1.1,'#ffc2ae'],{ty2:'M',fx:{crit:.25}}],
  goguma:['꿀고구마 장사','용암 고구마',[22,1.15],[-22,.5,1.2],{rage:1,area:1}],
  eomuk:['부산어묵 명인','해룡 어묵',[-22],[150,1,1,'#bfeee6'],{ty2:'B',fx:{slow:[.35,2]}}],
  hotdog:['치즈핫도그 복서','헤비급 핫도그왕',[20,1.1],[-22,.42,1.1],{hunt:1.7}],
  gimbap:['참치김밥 형님','김밥 큰형님',[25,1,1,'#ffe0c8'],[-12,1,1.1,'#ffd36a'],{armor:.3,fx:{push:.3}}],
  shrimp:['왕새우 창기병','용왕의 창',[-20],[255,.9],{revive:1,fx:{crit:.45}}],
  yogurt:['딸기 요구르트','요구르트 여신',[-25,1,1,'#ffc4d2'],[40,1,1.1,'#ffe08a'],{dodge:.3,fx:{heal:160}}],
  hotteok:['씨앗호떡 도령','꿀벌왕 호떡',[-8,.62],[12,1.5,1.15],{ty2:'B',fx:{slow:[.75,3.2]}}],
  dakkochi:['불닭꼬치 궁수','불새 궁수',[-14],[22,1.5,1.2],{ty2:'H',fx:{crit:.3}}],
  corn:['버터 옥수수','팝콘 폭격기',[-16],[290,1.05,1,'#ffe1ef'],{area:1}],
  sundae:['모둠순대 거인','순대 마왕',[20,1.5],[250,1.2],{drain:.3}],
  ramyeon:['짬뽕 도사','천년 라면신선',[-22],[125,.8],{ty2:'G',fx:{slow:[.6,3]}}],
  bingsu:['망고빙수','빙하의 여왕',[45],[190,1,1,'#c4ecff'],{fx:{stun:[.6,2]}}],
  tanghulu:['청포도 검객','보석 검성',[110,.8],[265,1],{dodge:.3,fx:{crit:.55}}],
  chicken:['간장치킨 챔피언','치킨 그랜드 챔피언',[-10,.45],[16,1.5,1.2],{hunt:1.8}],
  bibim:['돌솥 장사','오색 비빔신장',[0,.3,.4],[-34,.7,1.1],{ty2:'B',armor:.25}],
  soda:['레몬 사이다 저격수','포도 번개 사이다',[-60],[120],{ty2:'B',fx:{push:.7}}],
  samgye:['전복 삼계탕 장군','불로장생 대원수',[-20,1,1,'#ffe0b8'],[20,1,1.1,'#ffce4d'],{steady:1,fx:{heal:420}}],
  sinseon:['궁중 신선로','화룡 신선로',[22,1.3],[-14,.4,1.2],{ty2:'H',fx:{slow:[.6,3]}}],
  burger:['더블버거 타이탄','버거 요새',[18,1.2],[-6,.2,.8],{steady:1,armor:.3,fx:{push:.5}}],
  galbi:['왕갈비 대장군','갈비 전쟁신',[-14],[28,1.6,1.1],{hunt:2}],
  cone:['무지개콘 마법사','오로라 대마법사',[50,1,1,'#ffe3ee'],[160,1,1,'#cfe6ff'],{ty2:'M',fx:{stun:[.7,2.4]}}],
  dragon:['묵은지용','천년 청룡',[26],[195],{ty2:'G',fx:{slow:[.8,3.5]}}],
  tiger:['흑임자 호랑이','백두산 백호',[-10,.16,.35],[0,2.2,.12],{ty2:'H',fx:{crit:.5}}],
  phoenix:['백금 불사조','태양의 불사조',[0,1.9,.3],[-26,.85,1.2],{revive:1,fx:{heal:560}}]
};
const FORMS=['기본','진화','각성'], FMUL=[1,1.25,1.5], FLV=[0,10,20]; // 단계별 능력치 배율과 필요한 레벨
const ECOST={N:[6,1500],R:[8,2500],SR:[10,4000],SSR:[12,6000],L:[15,9000]}; // 진화 비용 [조각, 동전]. 각성은 2.5배
const formCache={};
function formOf(k,f=0){ // 단계가 적용된 캐릭터 정보
  const b=ALLIES[k];if(!f)return b;const c=formCache[k+f];if(c)return c;
  const e=EVO[k],a=f>1?e[4]:{};
  return formCache[k+f]={...b,...a,fx:b.fx||a.fx?{...b.fx,...a.fx}:undefined,name:e[f-1],hp:b.hp*FMUL[f],atk:b.atk*FMUL[f],cd:b.cd*(a.cdx||1),size:b.size*(1+.05*f),form:f,key:`${k}@${f}`};
}
const formAt=k=>save.form[k]||0, mine=k=>formOf(k,formAt(k)), look=k=>mine(k).key||k;
const hasEdge=(d,t)=>d.ty===t||d.ty2===t;
const tyTags=d=>tyTag(d.ty)+(d.ty2?tyTag(d.ty2):'');
function evoCost(k,f){const [s,c]=ECOST[ALLIES[k].rar],m=f>1?2.5:1;return{sh:Math.round(s*m),coins:c*m,lv:FLV[f],ty:ALLIES[k].ty}}
function canEvolve(k){const f=formAt(k)+1;if(f>2||!(k in save.own))return false;const c=evoCost(k,f);return lvOf(k)>=c.lv&&save.sh[c.ty]>=c.sh&&save.coins>=c.coins}
function evolve(k){if(!canEvolve(k))return false;const f=formAt(k)+1,c=evoCost(k,f);save.sh[c.ty]-=c.sh;save.coins-=c.coins;save.form[k]=f;store();return true}
// 조각: 그 종류의 적이 나오는 곳에서 얻는다. 보스는 더 준다
function shardsOf(sp,m=1){const o={};for(const [t] of sp){const d=ENEMIES[t];o[d.ty]=Math.max(o[d.ty]||0,d.boss?4:2)}for(const t in o)o[t]*=m;return o}
const addShards=o=>{for(const t in o)save.sh[t]+=o[t]}, shardText=o=>Object.entries(o).map(([t,n])=>`${TYPES[t][0]} 조각 ${n}`).join(' · ');
const awakeText=d=>{const o=[];if(d.ty2)o.push(TYPES[d.ty2][0]+'에도 특효');if(d.armor)o.push(`단단함 ${Math.round(d.armor*100)}%`);if(d.dodge)o.push(`회피 ${Math.round(d.dodge*100)}%`);if(d.rage)o.push('위기에 단단해짐');if(d.revive)o.push('한 번 부활');
  if(d.steady)o.push('필살기 피해 절반');if(d.hunt)o.push(`보스에게 ${d.hunt}배`);if(d.drain)o.push(`흡혈 ${Math.round(d.drain*100)}%`);if(d.cdx)o.push('재생산 2배 빠름');return o};
