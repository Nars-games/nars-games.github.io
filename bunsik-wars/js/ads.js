'use strict';
/* ───────── 보상형 광고 ─────────
   보는 사람이 직접 고를 때만 나온다. 아래 둘 중 연결된 것을 쓰고, 둘 다 없으면 게임 안 자체 광고를 보여 준다.
   연결된 뒤에는 자체 광고로 보상을 주지 않는다 (인터넷을 끄고 광고를 건너뛰는 것을 막는다).
   1) 웹: 구글 승인(AdSense의 H5 게임 광고)을 받은 뒤 ADS.client 에 'ca-pub-…' 를 적는다.
   2) 앱: bunsik-wars-android 의 AdMob. 웹뷰에서 window.AdBridge.showRewarded(번호) 를 제공하고, 끝나면 window.onAdResult(번호, 'viewed' | 'dismissed' | 'none') 을 부른다. */
const ADS={client:'',test:true}; // test: 구글 시험 광고. 실제로 낼 때 false
const ADPLACE={
  energy:{name:'피로도 30 회복',max:5,gift:{en:30}},
  ticket:{name:'뽑기권 1장',max:3,gift:{tix:1}},
  double:{name:'동전 2배',max:10}
};
const adLeft=k=>{newDay();return ADPLACE[k].max-(save.ads[k]||0)};
let adBusy=false,adNo=0,adWait={};
function watchAd(k,done){ // done(받았는지)
  if(adBusy||adLeft(k)<=0)return;adBusy=true;
  const real=ADS.client||window.AdBridge;if(real){$('ad').className='wait';$('ad').innerHTML='<h2>광고 불러오는 중…</h2>';$('ad').hidden=false}
  askAd(k,r=>{$('ad').className='';$('ad').hidden=true;if(r==='none')return real?noAd(()=>end(false)):houseAd(k,end);end(r==='viewed')});
  function end(ok){adBusy=false;if(ok){save.ads[k]=(save.ads[k]||0)+1;if(ADPLACE[k].gift)give(ADPLACE[k].gift);store()}done(ok)}
}
window.onAdResult=(n,r)=>{const f=adWait[n];if(f){delete adWait[n];f(r)}};
function askAd(k,cb){
  const n=++adNo,bridge=window.AdBridge;adWait[n]=cb;
  if(bridge&&bridge.showRewarded){try{bridge.showRewarded(n)}catch(e){onAdResult(n,'none')}return}
  if(!ADS.client){onAdResult(n,'none');return}
  // 불러오기가 막혔거나 나올 광고가 없으면 기다리지 않는다
  const late=setTimeout(()=>onAdResult(n,'none'),4000);let seen='none';
  window.adBreak({type:'reward',name:k,beforeReward:show=>{if(!adWait[n])return;clearTimeout(late);show()},adViewed:()=>{seen='viewed'},adDismissed:()=>{seen='dismissed'},adBreakDone:()=>{clearTimeout(late);onAdResult(n,seen)}});
}
if(ADS.client){
  window.adsbygoogle=window.adsbygoogle||[];window.adBreak=window.adConfig=o=>window.adsbygoogle.push(o);
  const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS.client;if(ADS.test)s.dataset.adbreakTest='on';document.head.append(s);
  window.adConfig({preloadAdBreaks:'on',sound:save.mute?'off':'on'});
}
function noAd(end){const box=$('ad');box.className='wait';box.innerHTML='<h2>지금은 볼 광고가 없어요</h2><p>인터넷 연결을 확인하거나 잠시 뒤에 다시 눌러 주세요</p><button id="adx">닫기</button>';box.hidden=false;
  $('adx').onclick=()=>{box.hidden=true;box.className='';box.innerHTML='';end()};$('adx').focus({preventScroll:true})}
/* 자체 광고: 5초 뒤에 보상을 받는다 */
const HOUSE=[['tiger','콩고물 폭풍이 몰려온다','전설의 인절미 호랑이, 뽑기에서 만나요'],['dragon','매운맛의 끝, 용이 깨어난다','전설의 김치용, 뽑기에서 만나요'],['burger','한 입에 안 들어가는 든든함','불고기버거 타이탄과 함께 튼튼한 앞줄을 세워요'],['tanghulu','달콤한데 아프다','달콤한 유혹 콤보로 대포를 더 빨리'],['bung','머리부터? 꼬리부터?','겨울 간식 대표 콤보로 공격력을 올려요']];
function houseAd(k,end){
  const [u,t,d]=HOUSE[Math.random()*HOUSE.length|0],box=$('ad');let left=5,timer;
  box.style.setProperty('--c',RARC[ALLIES[u].rar]);box.innerHTML=`<small>광고</small><button id="adx"></button><div>${pic(u)}</div><h2>${t}</h2><p>${d}</p><b></b>`;box.hidden=false;
  const x=$('adx'),note=box.lastChild,draw=()=>{x.textContent=left>0?'그만 보기':'받고 닫기';x.className=left>0?'':'go';note.textContent=left>0?`${left}초 뒤 ${ADPLACE[k].name}`:`${ADPLACE[k].name} 준비 완료!`};
  draw();x.focus({preventScroll:true});timer=setInterval(()=>{if(document.hidden)return;left--;draw();if(left<=0)clearInterval(timer)},1000);
  x.onclick=()=>{clearInterval(timer);box.hidden=true;box.innerHTML='';end(left<=0)};
}
