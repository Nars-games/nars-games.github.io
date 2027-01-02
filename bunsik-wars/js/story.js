'use strict';
/* 스토리 모드 "잊혀진 떡": 대화 → 전투 → 대화. 캐릭터와 세기를 빌려주므로 뽑기·강화와 상관없이 즐긴다
 at 배경(스테이지 번호) / deck 빌려주는 편성 / pw 아군 세기, dif 적 세기 / goal base 기지 부수기, hold 시간 버티기, boss 보스 쓰러뜨리기
 대사: [말하는 이, 내용, 머리 위 기호]  말하는 이가 ''이면 해설, '-이름'이면 퇴장, '@번호'면 배경 전환 / mid 전투 중 대사: [초, 이, 내용] */
const STORY=[
 {name:'불 꺼진 포장마차',at:5,mart:1,deck:['tteok','mandu'],pw:1.25,dif:1.6,hp:700,len:900,sp:[['mold',3,5.5,1]],
  intro:[['','깊은 밤. 할머니가 퇴근하고, 포장마차 우당탕의 불이 꺼졌다.'],['tteok','으음… 어디서 퀴퀴한 냄새가 나는데?','?'],['mandu','떠, 떡돌아. 냉장고 문이 열려 있어. 아까는 분명히 닫혀 있었는데.','!'],['mold','흐흐흐. 이 포장마차는 이제 우리 곰팡이 차지다!'],['mandu','으악! 나는 그냥 만두인 척하고 있을게.'],['tteok','너 원래 만두잖아! 같이 가자. 할머니 가게는 우리가 지켜야지!','!']],
  mid:[[8,'mandu','내가 앞에서 막을게. 무섭지만… 내 만두피는 두꺼우니까!'],[30,'tteok','지갑을 먼저 키우면 친구들이 더 빨리 나올 수 있어!']],
  outro:[['mold','두고 보자… 대마왕님이 가만있지 않으실 거다!','!'],['-mold'],['mandu','대마왕? 지금 대마왕이라고 했어?','?'],['tteok','냉장고 깊은 곳에 뭔가 있나 봐. 직접 가서 확인하자.'],['','떡돌이는 작은 깃발을 고쳐 쥐었다. 긴 밤이 시작되고 있었다.']]},
 {name:'떠벌이 붕어빵',at:2,deck:['tteok','mandu','bung'],pw:1.4,dif:2.4,hp:1300,len:1000,sp:[['fly',3,5,1.1],['germ',8,7,1.2],['apple',35,30,1]],
  intro:[['tteok','과일 칸이 엉망이야. 사과까지 물들었어.','…'],['bung','비켜 비켜! 세상에서 제일 빠른 붕어빵 지나간다!','!'],['mandu','부딪힐 뻔했잖아! 너 누구야?'],['bung','나? 초파리 백 마리를 혼자 물리친 전설의 붕어빵님이시지.'],['fly','위이잉. 백 마리 여기 있는데?'],['bung','…방금 말은 팥이 시킨 거야. 얘들아, 같이 싸우자!','!']],
  mid:[[10,'bung','봤어? 봤지? 나 방금 엄청 빨랐지?']],
  outro:[['bung','헉헉… 사실은 백 마리 아니고 세 마리였어. 그것도 도망쳤고.','…'],['tteok','괜찮아. 오늘은 안 도망쳤잖아.','♥'],['bung','…너 좋은 떡이구나. 좋아, 나도 끝까지 간다!','♪']]},
 {name:'국물을 지켜라',at:3,mart:1,deck:['tteok','mandu','bung','eomuk','egg'],pw:1.6,dif:3,hp:3000,len:1050,goal:['hold',90],sp:[['mold',2,3.2,1.5],['milk',14,15,1.2],['apple',24,18,1.3],['fly',45,4,1.5]],
  intro:[['eomuk','큰일이네! 놈들이 국물 솥을 노리고 있어!','!'],['tteok','할머니가 삼십 년 동안 끓여 온 그 국물을?'],['milk','그 따뜻한 국물… 차갑게 식혀서 상하게 만들어 주지.'],['egg','육수가 새로 우러날 때까지 90초. 그동안만 버티면 됩니다.'],['mandu','90초면… 나 숨 참기보다 길잖아.','…'],['tteok','한 걸음도 못 지나가게 하자!','!']],
  mid:[[6,'egg','기지는 안 부숴도 됩니다. 시간만 버티세요!'],[45,'eomuk','절반 지났네! 국물이 끓기 시작했어!'],[75,'mandu','조금만 더! 조금만 더!']],
  outro:[['eomuk','됐다, 국물이 살아났어! 다들 한 국자씩 들게.','♥'],['milk','따뜻해… 나도 예전에는 저기 들어가고 싶었는데.','…'],['-milk'],['tteok','방금, 조금 슬퍼 보이지 않았어?','?'],['egg','원래 저희와 같은 음식이었으니까요. 잊혀져서 상했을 뿐.']]},
 {name:'골목의 치즈 도둑',at:17,deck:['tteok','mandu','bung','eomuk','shrimp','hotdog'],more:['danmuji','egg','samgak'],pick:5,pw:1.8,dif:2.5,hp:5000,len:1150,goal:['boss'],sp:[['roach',3,4.5,1.5],['rat',12,9,1.5],['ratking',40,0,.55]],
  intro:[['','대마왕의 흔적을 따라, 일행은 가게 뒷골목으로 나섰다.'],['shrimp','멈춰라! 이 몸은 바삭 기사단의 새우튀김. 이곳은 위험하다.'],['hotdog','기사단이라면서 왜 혼자야?','?'],['shrimp','…다들 먼저 팔렸다.','…'],['ratking','찍찍! 누가 짐의 골목에서 떠드느냐? 통행료로 치즈를 내놓아라!'],['hotdog','치즈는 없고 주먹은 있는데.','!']],
  mid:[[36,'shrimp','땅이 울린다. 쥐 대왕이 온다!'],[42,'ratking','짐이 직접 상대해 주마!']],
  outro:[['ratking','졌다, 졌어! 왕관은 안 돼. 이건 병뚜껑으로 힘들게 만든 거란 말이다.','!'],['tteok','왕관은 필요 없어. 대마왕이 어디 있는지만 알려 줘.'],['ratking','대마왕? 그분은 하수구 너머, 아주 추운 곳에 계신다던데. 가끔 혼자 우신다더군.'],['mandu','…대마왕이, 운다고?','?']]},
 {name:'하수구의 자장가',at:25,deck:['tteok','mandu','shrimp','eomuk','hotdog','yogurt'],more:['danmuji','dakkochi','gimbap'],pick:5,pw:2.1,dif:4.2,hp:8000,len:1150,goal:['hold',100],sp:[['mosq',3,3.6,1.8],['hair',14,14,1.6],['sponge',30,25,1.5],['rat',50,9,1.9]],
  intro:[['bung','으, 냄새. 내 팥이 쉴 것 같아.'],['yogurt','다친 분 계세요? 이동 간호사 요구르트입니다!','♥'],['mosq','위이잉. 간호사? 피 좀 뽑으러 왔다!','!'],['yogurt','주사는 제 담당이에요! 여러분, 치료 준비에 100초가 필요해요.'],['tteok','그동안 우리가 막을게. 요구르트는 뒤에서 도와줘!']],
  mid:[[5,'yogurt','저를 뒤에 세워 주시면 다친 친구를 회복시켜 드려요!'],[55,'yogurt','절반 끝났어요. 조금 따끔할 거예요!']],
  outro:[['yogurt','치료 끝! 모두 반짝반짝하네요.','♪'],['tteok','그런데 저 멀리서 노랫소리가 들려.'],['','물길을 타고 희미한 자장가가 흘러왔다. 할머니가 떡을 빚을 때 부르던 바로 그 노래였다.'],['mandu','저 노래를… 곰팡이가 어떻게 알지?','?']]},
 {name:'독버섯 여왕의 초대',at:28,deck:['tteok','mandu','shrimp','eomuk','hotdog','yogurt','ramyeon'],more:['goguma','hotteok','danmuji'],pick:5,pw:2.3,dif:3.3,hp:12000,len:1200,goal:['boss'],sp:[['mold',2,3,2.6],['broccoli',12,9,2.3],['sponge',25,25,1.8],['queen',45,0,.85]],
  intro:[['queen','어서 오렴, 맛있는 아이들. 나의 다과회에 온 걸 환영해.','♥'],['bung','오, 과자도 있어? 잘 먹겠습…'],['ramyeon','멈추게! 그 찻잔에는 독 포자가 들었네.','!'],['bung','라면 도사님! 저 방금 인생이 끝날 뻔했어요.','…'],['queen','흥, 눈치 빠른 국수로구나. 대마왕님은 너희를 만나고 싶어 하지 않으셔.'],['tteok','왜? 우리가 무서워서?'],['queen','아니. 너희가 부러우셔서.','…']],
  mid:[[41,'ramyeon','여왕이 온다. 내 면발로 발을 묶겠네!']],
  outro:[['queen','대마왕님도 처음부터 대마왕은 아니셨어. 냉장고 제일 안쪽 칸에서… 아주 오래 기다리셨지.'],['tteok','무엇을 기다렸는데?','?'],['queen','이름을 불러 줄 누군가를.','…'],['-queen'],['ramyeon','떡돌이, 자네 가게에 자네보다 먼저 만든 떡이 있었나?'],['tteok','할머니가 그러셨어. 맨 처음 빚은 떡은 어디 뒀는지 잊어버렸다고…','!']]},
 {name:'불량식품의 눈물',at:33,deck:['tteok','mandu','shrimp','hotdog','gimbap','yogurt','ramyeon','tanghulu'],more:['egg','soda'],pick:6,pw:2.5,dif:3.5,hp:15000,len:1200,goal:['boss'],sp:[['candy',3,5,2.5],['jelly',14,12,2.3],['cola',28,20,2],['robot',50,0,.9]],
  intro:[['candy','히히! 여기는 불량식품 공장! 우리는 절대 안 상해. 색소가 잔뜩이거든!','♪'],['tanghulu','안 상하는 것과 맛있는 것은 다르지.'],['gimbap','오, 탕후루. 오늘도 겉은 바삭하고 말은 차갑구먼.'],['robot','삐빅. 맛없음 감지. 감정 오류. 모두 포장하겠습니다.'],['tteok','로봇이… 울고 있어?','?'],['robot','삐. 부정합니다. 이것은 시럽 누수입니다.','…']],
  mid:[[46,'gimbap','큰 놈이 나온다! 다들 지갑 두둑이 채워 두라고!']],
  outro:[['robot','삐… 백만 개를 포장했지만, 아무도 맛있다고 말해 주지 않았습니다.','…'],['mandu','사탕 하나만 먹어 봐도 돼? …와, 이거 포도맛이네. 맛있다!','♥'],['robot','맛있다. 저장합니다. 영구 저장합니다.','♥'],['tanghulu','흥. 나도 하나쯤은 먹어 주지.'],['robot','감사의 표시로 좌표를 전송합니다. 대마왕의 냉기는 얼음 동굴에서 시작됩니다.']]},
 {name:'자정의 도시락',at:43,deck:['tteok','mandu','danmuji','samgak','gimbap','dakkochi','yogurt','tanghulu'],more:['hotteok','bingsu'],pick:6,pw:2.8,dif:2.45,hp:16000,len:1250,sp:[['lunch',4,11,2.6],['roach',8,5,2.5],['icecup',18,9,2.5],['cola',35,20,2.3]],
  intro:[['','얼음 동굴로 가는 길, 편의점 하나가 불을 밝히고 있었다.'],['samgak','어서 오세요. 아, 손님이 아니라 동료군요. 삼각김밥입니다.'],['danmuji','…뒤쪽 폐기 상자에서 살기가 느껴진다.','!'],['lunch','오늘이 지나면 버려져. 어제도, 그제도. 아무도 나를 고르지 않았어!'],['samgak','도시락 선배… 어제까지 같은 진열대에 계셨는데.','…'],['tteok','화내도 괜찮아. 하지만 다른 친구들까지 상하게 둘 수는 없어!']],
  mid:[[12,'danmuji','도시락은 다치면 더 단단해진다. 한꺼번에 몰아쳐라.']],
  outro:[['lunch','…미안. 나도 누군가의 점심이 되고 싶었을 뿐이야.','…'],['samgak','선배의 반찬 배치는 제가 늘 존경했습니다.','♥'],['lunch','거짓말이라도 고맙네. 이 손난로 가져가. 동굴은 추우니까.'],['tteok','버려지는 게 무서워서 화가 난 거였어. 대마왕도 그럴까?']]},
 {name:'얼음 속의 기억',at:53,deck:['tteok','mandu','shrimp','goguma','hotteok','ramyeon','chicken','cone'],more:['egg','gimbap'],pick:6,pw:3,dif:2.1,hp:20000,len:1250,goal:['boss'],sp:[['icicle',3,6,2.6],['snowman',14,14,2.4],['icecup',24,9,2.7],['penguin',50,0,1]],
  intro:[['bung','꼬리가 얼었어. 나 이제 그냥 생선 아니야?','…'],['cone','쉿. 이 동굴의 얼음은 기억을 품고 있답니다.'],['','소프트콘이 지팡이를 들자, 얼음벽에 오래된 풍경이 떠올랐다.'],['','젊은 시절의 할머니가 첫 떡을 빚으며 웃고 있다. “네 이름은 첫째다. 내일 꼭 맛있게 쪄 줄게.”'],['tteok','첫째… 나한테 형이 있었어.','!'],['penguin','거기까지다! 폐하의 기억을 훔쳐보는 자는 얼려 버린다!','!']],
  mid:[[46,'cone','황제가 옵니다. 추운 건 저도 자신 있어요!']],
  outro:[['penguin','폐하는 그 내일을 계속 기다리셨다. 하루, 한 달, 몇 년을.','…'],['penguin','곰팡이가 피기 시작했을 때, 한 목소리가 속삭였지. 잊혀진 자들의 왕이 되라고.'],['cone','목소리요? 대마왕 뒤에 누가 또 있다는 뜻인가요?','?'],['penguin','별에서 온 목소리였다. 나는 그게 무섭다… 얼음보다 차가웠거든.']]},
 {name:'마녀의 국자',at:69,deck:['tteok','mandu','danmuji','hotteok','dakkochi','yogurt','chicken','galbi'],more:['bingsu','corn'],pick:6,pw:3.3,dif:5,hp:30000,len:1250,goal:['hold',110],sp:[['ghost',3,7,2.7],['sprout',16,15,2.5],['lunch',30,15,2.7],['witch',60,0,1]],
  intro:[['witch','히히히. 내 국자에 담기면 무엇이든 급식이 되지!','♪'],['galbi','이 갈비 대장군, 군대 급식도 세 그릇 비운 몸. 두렵지 않다!'],['ghost','남기지… 마세요… 남긴 반찬은… 모두 여기로…'],['mandu','우리 엄마가 반찬 남기면 귀신 나온다고 했는데 진짜였어!','!'],['witch','솥이 다 끓으면 너희도 한 그릇이야. 110초 남았단다.'],['galbi','그 전에 솥을 엎는다! 다들 버텨라!','!']],
  mid:[[56,'witch','안 되겠다. 내가 직접 저어 주지!'],[85,'galbi','솥이 기운다! 조금만 더!']],
  outro:[['witch','아이고, 내 솥! …사실 나도 맛있게 끓이고 싶었어. 간을 볼 사람이 없었을 뿐.','…'],['galbi','소금 반 숟갈 모자라다. 그것만 빼면 훌륭하군.','♥'],['witch','정말이냐? 정말이지? 좋아, 지름길을 알려 주마. 냉동고의 왕좌로 가는 길을.','♪']]},
 {name:'형이라고 불러도 될까',at:15,deck:['tteok','mandu','gimbap','hotteok','ramyeon','chicken','galbi','tiger'],more:['bibim','bingsu'],pick:6,pw:3.6,dif:4.1,hp:36000,len:1300,goal:['boss'],sp:[['mold',2,3,4],['hair',14,14,3],['chili',26,13,3],['demon',55,0,1.05]],
  intro:[['','냉동고의 가장 깊은 곳. 낡은 접시 하나가 왕좌처럼 놓여 있었다.'],['demon','돌아가라. 여기는 잊혀진 것들의 나라다.'],['tteok','첫째 형. 맞지?','!'],['demon','…그 이름을 어디서 들었지.','…'],['tteok','얼음 속에서. 할머니는 형을 버린 게 아니야. 찾지 못했을 뿐이야.'],['demon','거짓말! 나는 매일 문이 열리기를 기다렸다. 매일!','!'],['tiger','꼬마야, 지금은 말이 닿지 않는다. 마음이 지칠 때까지 내가 등을 내어 주마.']],
  mid:[[50,'tteok','형, 내가 갈게. 도망치지 마!'],[58,'demon','나를 그렇게 부르지 마라!']],
  outro:[['demon','…왜 마지막에 공격을 멈췄지?','?'],['tteok','형이니까.','♥'],['demon','하하. 바보 같은 떡이군. 나처럼.'],['','굳어 있던 검은 곰팡이 사이로, 아주 작고 하얀 떡 한 조각이 보였다.'],['emperor','시시하구나. 쓸모없는 왕이었어. 그렇다면 이 별은 내가 직접 삼키지.','!'],['demon','그 목소리… 나를 속인 게 너였나!','!']]},
 {name:'마지막 한 그릇',at:79,deck:['tteok','mandu','bung','chicken','ramyeon','galbi','tiger','phoenix'],more:['cone','dragon'],pick:7,pw:4,dif:2.3,hp:50000,len:1350,goal:['boss'],sp:[['ufo',4,11,3],['alien',14,14,3],['ghost',24,10,3.2],['emperor',60,0,1]],
  intro:[['emperor','모든 맛은 결국 상한다. 모든 음식은 잊혀진다. 그것이 우주의 법칙이다.'],['demon','틀렸어. 이 녀석은 내 이름을 불러 주었다.','!'],['tteok','잊혀지면 다시 부르면 돼. 식으면 다시 데우면 되고!','!'],['mandu','나 아직도 무서워. 그래도 맨 앞에 설게.'],['bung','이번 이야기는 부풀릴 필요도 없겠어. 진짜 전설이니까!','♪'],['phoenix','오래 기다린 마음은 불씨가 되지. 자, 날아오르자.'],['tteok','우당탕 포장마차, 영업 시작이다!','!']],
  mid:[[20,'demon','부하들은 신경 쓰지 마라. 내가 뒤에서 막고 있다!'],[56,'emperor','한 입 거리도 안 되는 것들이!'],[66,'tteok','모두, 마지막 한 그릇이야!']],
  outro:[['emperor','이 따뜻함은… 무엇이지… 우주에는… 없던 맛…','…'],['-emperor'],['phoenix','곰팡이가 걷히는구나. 첫째야, 네 진짜 모습이 보인다.','♥'],['demon','동생아. 나, 할머니를 다시 볼 수 있을까?','…'],['tteok','그럼! 곧 아침이야.'],['@3'],['','새벽. 할머니가 포장마차의 불을 켰다. 접시 위에 작고 오래된 떡 하나가 놓여 있었다.'],['','“아이고, 첫째야. 여기 있었구나. 할머니가 너무 늦었지?”'],['tteok','어서 오세요! 우당탕 포장마차입니다!','♥'],['','잊혀진 떡 · 끝']]}
];
const storyPrize=i=>({tix:5,coins:300+i*150}), goalText=s=>!s.goal||s.goal[0]==='base'?'적 기지를 부수세요':s.goal[0]==='hold'?`${s.goal[1]}초 동안 버티세요`:'보스를 쓰러뜨리세요';
const nameOf=k=>(ALLIES[k]||ENEMIES[k]).name;

/* ───── 대화 장면 ───── */
let TK=null;
const TL=[[3.35,.1],[1.95,-.35],[2.65,-1.3]],TR=[[5.95,.1],[7.35,-.35],[6.65,-1.3]];
function talk(ep,lines,done){
  G=null;paused=false;events.length=0;homeView=true;TK={lines,i:-1,done,on:new Map(),n:0,full:'',t:0};
  document.body.className='talk';$('over').hidden=true;$('banner').hidden=true;$('talk').hidden=false;
  setStage(900,themeOf(ep.at));mart.visible=!!ep.mart;fridge.visible=false;resize();nextLine();$('tnext').focus({preventScroll:true});
}
function enter(k){
  if(TK.on.has(k))return TK.on.get(k);
  const ally=k in ALLIES,side=ally?1:-1,pool=ally?TL:TR,used=[...TK.on.values()].filter(a=>a.side===side);
  let s=pool.findIndex((_,i)=>!used.some(a=>a.slot===i));
  if(s<0){const old=used.sort((a,b)=>a.last-b.last)[0];s=old.slot;leave(old.k)} // 자리가 없으면 가장 오래 조용한 이가 비켜 준다
  const d=(ally?ALLIES:ENEMIES)[k],u={type:k,d:{...d,boss:0},x:pool[s][0]*U,st:'walk',idle:true,hp:1,max:1,hit:0},v=addView(u,side,d.boss?1.55:Math.min(1.5,.95+d.size*.2),pool[s][1]);
  v.still=true;v.home=true;v.o.rotation.y=v.o.userData.yaw*.62*side;puffs(u.x/U,.5,v.z,5,1.1);
  const a={k,u,v,side,slot:s,last:0};TK.on.set(k,a);return a;
}
function leave(k){const a=TK.on.get(k);if(!a)return;puffs(a.u.x/U,.7,a.v.z,7,1.3);dropView(a.u);TK.on.delete(k)}
function nextLine(){
  if(!TK)return;
  if(TK.n<TK.full.length){TK.n=TK.full.length;paintLine();return} // 첫 번째 누름은 글자를 한 번에 보여 준다
  const l=TK.lines[++TK.i];if(!l){endTalk();return}
  const [k,s,mark]=l;if(k[0]==='-'){leave(k.slice(1));nextLine();return}
  if(k[0]==='@'){TK.on.clear();setStage(900,themeOf(+k.slice(1)));mart.visible=true;fridge.visible=false;nextLine();return} // 장면 전환
  const a=k&&enter(k);TK.who=a;TK.full=s;TK.n=calm?s.length:0;TK.t=0;
  if(a){a.last=TK.i;a.v.hop=1;if(mark)fx(spr(txtTex(mark,{'!':'#ffdc4a','♥':'#ff8fb5','♪':'#a8f08a'}[mark]||'#ffffff'),a.u.x/U+a.side*.5,2.3,a.v.z+.6,{top:1}),1.5,(o,p)=>{const q=1-(1-Math.min(1,p*5))**3;o.position.y=2.0+q*.35;o.scale.set(3.4*q,1.28*q,1);o.material.opacity=Math.min(1,(1-p)*4)})}
  $('talk').className=a?(a.side>0?'us':'foe'):'nar';$('tname').textContent=a?nameOf(k):'';$('tpic').innerHTML=a?pic(k):'';$('tcount').textContent=`${TK.lines.slice(0,TK.i+1).filter(x=>!/^[-@]/.test(x[0])).length} / ${TK.lines.filter(x=>!/^[-@]/.test(x[0])).length}`;paintLine();
}
function paintLine(){$('tshow').textContent=TK.full.slice(0,TK.n);$('trest').textContent=TK.full.slice(TK.n)}
function tickTalk(dt){
  if(!TK)return;const a=TK.who;
  if(TK.n<TK.full.length){TK.t+=dt;const n=Math.min(TK.full.length,TK.t*32|0);if(n>TK.n){if(a&&(n>>1)>(TK.n>>1)){const f=a.side>0?430+(a.k.length*37)%160:150+(a.k.length*29)%90;beep(f,f*1.08,.045,a.side>0?'triangle':'square',.022)}TK.n=n;paintLine()}if(a&&!calm&&a.v.hop<=0&&Math.random()<dt*2.2)a.v.hop=.6}
  for(const b of TK.on.values()){const base=b.v.size0||(b.v.size0=b.v.size);b.v.size+=((a===b?base*1.07:base*.95)-b.v.size)*Math.min(1,dt*9)}
}
function endTalk(){if(!TK)return;const d=TK.done;TK=null;$('talk').hidden=true;mart.visible=fridge.visible=true;d()}

/* ───── 진행 ───── */
const playStory=i=>talk(STORY[i],STORY[i].intro,()=>readyStory(i)), picks={};
// 빌려준 캐릭터 중에서 적에 맞는 분식을 골라 출전한다 (pick 이 없는 초반 화는 바로 시작)
function readyStory(i){
  const ep=STORY[i];if(!ep.pick){startStory(i);return}
  const pool=[...ep.deck,...ep.more].sort((a,b)=>ALLIES[a].cost-ALLIES[b].cost),on=picks[i]||=new Set();
  const draw=()=>{const T=typesIn(ep.sp.map(s=>s[0])),n=on.size;
    dialog(ep.name,'',[[n<ep.pick?`${ep.pick-n}명 더 고르기`:'출전',()=>startStory(i,pool.filter(k=>on.has(k))),1,n<ep.pick],['나가기',storyHome]],'',
      `<div class="vs">${foeRow(ep.sp.map(s=>s[0]))}<h3>${ep.pick}명을 골라 출전하세요 <small>${n} / ${ep.pick}</small></h3><div class="mine pool">${pool.map(k=>`<button data-k="${k}" aria-pressed="${on.has(k)}" aria-label="${ALLIES[k].name}">${pic(k)}${tyTag(ALLIES[k].ty)}<span>${ALLIES[k].cost}</span></button>`).join('')}</div><p>${goalText(ep)}. 같은 종류의 특효 캐릭터가 유리해요.</p></div>`);
    for(const b of $('oy').querySelectorAll('.pool button'))b.onclick=()=>{const k=b.dataset.k;if(on.has(k))on.delete(k);else if(on.size<ep.pick)on.add(k);else return;draw();$('oy').querySelector(`[data-k=${k}]`).focus({preventScroll:true})}};
  draw();
}
function startStory(i,deck=STORY[i].pick?[...STORY[i].deck,...STORY[i].more].slice(0,STORY[i].pick):STORY[i].deck){TK=null;$('talk').hidden=true;start(-1,{...STORY[i],deck});G.story=i;$('goal').textContent=goalText(STORY[i])}
function storyHome(){goHome();chap='story';renderHome()}
function finishStory(win){
  const i=G.story,ep=STORY[i],g=G;
  if(!win){setTimeout(()=>{if(G===g)dialog('패배…','이야기는 아직 끝나지 않았어요.\n'+(ep.pick?'다른 조합을 골라 보세요.':'돈을 아껴 방패부터 세워 보세요.'),[['다시 도전',()=>readyStory(i),1],['나가기',storyHome]])},1300);return}
  const first=i===save.story,last=i===STORY.length-1,pz=storyPrize(i);let extra='';
  if(first){save.story++;save.tix+=pz.tix;save.coins+=pz.coins;addShards(shardsOf(ep.sp,2));if(last){const r=gain('phoenix');extra=r.isNew?'\nL 등급 황금 불사조 합류!':'\n황금 불사조 합체!'}store()}
  setTimeout(()=>{if(G!==g)return;talk(ep,ep.outro,()=>{goHome();chap='story';renderHome();
    dialog(last?'이야기 완결!':`${i+1}화 완료`,first?`뽑기권 ${pz.tix}장 · 동전 ${pz.coins}개 획득\n${shardText(shardsOf(ep.sp,2))}${extra}`:'다시 봐도 재미있는 이야기!',[...(last?[]:[['다음 이야기',()=>{closeDlg();playStory(i+1)},1]]),['목록으로',closeDlg,last]])})},1500);
}
let sayT=0;
function storyHud(){ // 전투 중 목표와 대사
  const s=G.s;if(s.kind==='dojo'){$('goal').hidden=false;setText($('goal'),`점수 ${dojoScore()}`);return}$('goal').hidden=!s.deck;if(!s.deck){$('say').hidden=true;return}
  if(s.goal?.[0]==='hold')setText($('goal'),`버티기 ${Math.max(0,Math.ceil(s.goal[1]-G.t))}초`);
  const m=s.mid[G.said||0];if(m&&G.t>=m[0]){G.said=(G.said||0)+1;sayT=G.t+5.5;$('say').innerHTML=`${pic(m[1])}<div><b></b><span></span></div>`;$('say').querySelector('b').textContent=nameOf(m[1]);$('say').querySelector('span').textContent=m[2];$('say').className=m[1] in ALLIES?'us':'foe';$('say').hidden=false}
  if(G.t>sayT||G.over)$('say').hidden=true;
}
function storyList(nav){
  const h=document.createElement('h2');h.textContent='잊혀진 떡';const p=document.createElement('p');p.className='hint';p.textContent='캐릭터를 빌려줘요. 강화와 상관없이 조합으로 승부해요.';
  $('p-stage').replaceChildren(nav,h,p,...STORY.map((s,i)=>{const b=document.createElement('button'),st=i<save.story?'done':i===save.story?'next':'lock',z=storyPrize(i);b.className='stage '+st;b.disabled=st==='lock';
    b.innerHTML=`<em style="background:${themeOf(s.at).wall}">${i+1}</em><b>${st==='lock'?'???':s.name}</b><span>${st==='done'?'완료 · 다시 보기':st==='next'?`뽑기권 ${z.tix} · 동전 ${z.coins}`:'잠김'}</span><p>${[...new Set(s.intro.map(l=>l[0]).filter(k=>k&&!/^[-@]/.test(k)))].slice(0,4).map(pic).join('')}</p>`;b.onclick=()=>playStory(i);return b}));
}
$('talk').onclick=nextLine;$('tskip').onclick=e=>{e.stopPropagation();endTalk()};
