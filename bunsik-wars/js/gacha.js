'use strict';
/* ───────── 뽑기 규칙: 확률은 여기 ───────── */
const RATE={N:45,R:33,SR:15,SSR:6,L:1}, PITY=100, PRICE=200; // 확률(%), L 확정 횟수, 1회 동전 가격
const pool=r=>KEYS.filter(k=>ALLIES[k].rar===r&&(ALLIES[k].open===undefined||ALLIES[k].open<=save.clear));
function rollRar(min=0){const rs=RARS.slice(min);let x=Math.random()*rs.reduce((a,r)=>a+RATE[r],0);for(const r of rs){x-=RATE[r];if(x<0)return r}return rs[0]}
const price=n=>save.tix>=n?{tix:n}:{coins:n*PRICE};
function pull(n){ // 결과는 연출 전에 바로 저장한다
  const c=price(n);if(c.coins>save.coins)return null;
  if(c.tix)save.tix-=c.tix;else save.coins-=c.coins;
  const out=[];
  for(let i=0;i<n;i++){
    save.pity++;let r=save.pity>=PITY?'L':rollRar();
    if(n===10&&i===9&&r!=='L'&&!out.some(o=>RARS.indexOf(o.r)>=2))r=rollRar(2); // 10회: SR 이상 1장 보장
    if(r==='L')save.pity=0;
    const p=pool(r);out.push({r,...gain(p[Math.random()*p.length|0])});
  }
  newDay();save.dm.draw+=n;store();return out;
}

/* ───────── 뽑기 무대 ───────── */
let gs,GM,rays,floorG,capG={},D=null,bgC=new T.Color('#ff8a4a'),spin=0;
const gachaOn=()=>!G&&homeView&&(tab==='gacha'||D);
function initGacha(){
  gs=new T.Scene();gs.environment=scene.environment;gs.environmentIntensity=.6;
  const k=new T.DirectionalLight('#fff3dd',2.6);k.position.set(-4,7,7);k.castShadow=true;k.shadow.mapSize.set(1024,1024);k.shadow.normalBias=.03;Object.assign(k.shadow.camera,{left:-4,right:4,top:5,bottom:-3});gs.add(k,new T.HemisphereLight('#fff6e8','#ffb070',.8));
  rays=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshBasicMaterial({map:canvasTex(1024,1024,(c,w)=>{c.fillStyle='#d9d9d9';c.fillRect(0,0,w,w);c.translate(w/2,w/2);c.fillStyle='#fff';for(let i=0;i<14;i++){const a=i/14*6.2832;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*w,Math.sin(a)*w);c.lineTo(Math.cos(a+.224)*w,Math.sin(a+.224)*w);c.fill()}const g=c.createRadialGradient(0,0,0,0,0,w*.3);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w)})}));rays.material.toneMapped=false;rays.position.set(0,2,-9);gs.add(rays);
  const F=new Kit();F.add(cyl(2.3,2.5,.35,64),(x,y)=>mix('#d9341f','#ff6a4a',.5+y*3),{mat:'gloss',p:[0,-.18,0]}).add(ring(2.3,.07,6.3,10,64),'#ffd04a',{mat:'metal',p:[0,0,0],r:[1.57,0,0]}).add(cyl(2.15,2.15,.03,64),'#fff3da',{mat:'gloss',p:[0,.0,0]});for(let i=0;i<20;i++){const a=i/20*6.283;F.add(ball(.07),'#ffe9a0',{mat:'glow',p:[Math.sin(a)*2.42,-.15,Math.cos(a)*2.42]})}
  floorG=F.build();gs.add(floorG);
  const K=new Kit(),R=rng(17),C=Object.values(RARC);
  K.add(box(1.9,1.35,1.5,.22,6),(x,y)=>mix('#c4281a','#ff5b42',.5+y*.6),{mat:'gloss',p:[0,.78,0]}).add(box(2.05,.16,1.65,.07),'#ffd04a',{mat:'gloss',p:[0,1.5,0]}).add(box(2.0,.14,1.6,.06),'#8f1c10',{mat:'gloss',p:[0,.1,0]});
  K.add(ball(1,44,30),'#eafaff',{mat:'glass',p:[0,2.4,0],s:[1.0,.95,.95]}).add(ball(1,36,16),(x,y)=>mix('#d9301e','#ff6a4c',y),{mat:'gloss',p:[0,3.16,0],s:[.62,.25,.6]}).add(ball(.14),'#ffd04a',{mat:'metal',p:[0,3.48,0]});
  for(let i=0;i<46;i++){const a=R()*6.28,q=Math.sqrt(R())*.68,y=1.72+R()*.75*(1-q*.35),c=C[R()*5|0],o={r:[R()*6,R()*6,0]};const g1=new T.SphereGeometry(.17,16,8,0,6.3,0,1.571),g2=new T.SphereGeometry(.17,16,8,0,6.3,1.571,1.571),p=[Math.cos(a)*q,y,Math.sin(a)*q];K.add(g1,'#fffdf6',{...G_,...o,p}).add(g2,c,{...G_,...o,p})}
  K.add(box(.72,.52,.1,.06),'#7a160c',{mat:'gloss',p:[.42,.5,.74]}).add(box(.58,.38,.06,.05),'#2b0a06',{p:[.42,.5,.78]}).add(box(.62,.07,.3,.03),'#ffd04a',{mat:'metal',p:[.42,.27,.86]});
  K.add(puck(.33,.07,.03),'#fff3da',{...G_,p:[-.42,.78,.77]}).add(puck(.22,.14,.05),'#ffd04a',{mat:'metal',part:'arm',p:[-.42,.78,.85]}).add(box(.52,.12,.12,.05),'#fff8ea',{...G_,part:'arm',p:[-.42,.78,.94]});
  K.add(heartG(.09),'#ffffff',{...G_,p:[.42,1.0,.76]}).add(starG(.12),'#ffe9a0',{...G_,p:[0,1.25,.76]}).add(starG(.08),'#ffe9a0',{...G_,p:[-.3,1.25,.76]}).add(starG(.08),'#ffe9a0',{...G_,p:[.3,1.25,.76]});
  GM=K.build({arm:[-.42,.78,.8]});gs.add(GM);
}
function capsule(r){if(!capG[r]){const g=new T.Group();for(const s of [0,1]){const K=new Kit();K.add(new T.SphereGeometry(.72,40,16,0,6.2832,s?1.571:0,1.571),s?RARC[r]:'#fffdf6',G_).add(ring(.71,.055,6.3,10,48),s?RARC[r]:'#f0e6d2',{...G_,p:[0,s?-.04:.04,0],r:[1.57,0,0]});if(!s)K.add(starG(.2,.04),RARC[r],{...G_,p:[0,.36,.64],r:[-.45,0,0]});const b=K.build();b.name=s?'lo':'hi';g.add(b)}capG[r]=g}return capG[r].clone(true)}
function startDraw(n){
  if(D)return;const list=pull(n);if(!list)return;
  document.body.classList.add('draw');D={list,n,i:-1,ph:'crank',t:0};$('reveal').hidden=true;$('skip').hidden=false;resize();
}
function nextDraw(){
  if(D.cap){gs.remove(D.cap);D.cap=null}if(D.model){gs.remove(D.model);D.model=null}
  $('reveal').hidden=true;D.i++;if(D.i>=D.list.length){endDraw();return}
  D.ph='drop';D.t=0;D.cap=capsule(D.list[D.i].r);gs.add(D.cap);sfx.spawn();
}
const HOLD={N:.15,R:.25,SR:.6,SSR:1.1,L:1.8};
function openCap(){
  const o=D.list[D.i],d=ALLIES[o.k],lv=RARS.indexOf(o.r);D.ph='show';D.t=0;gs.remove(D.cap);D.cap=null;
  const m=D.model=makeModel(o.k),b=ALLIES[o.k]&&protoCache[o.k].userData.bb,z={x:b[3]-b[0],y:b[4]-Math.min(0,b[1])+.25};D.ms=2.15/Math.max(z.y,z.x*.85);gs.add(m);
  puffs(0,1.3,.6,6+lv*2,2);spray(0,1.3,.6,RARC[o.r],10+lv*12,1.2+lv*.25,.1);if(lv>1)spray(0,1.3,.6,'#ffe45c',lv*12,1.6,.1);if(lv>2&&!calm)for(let i=0;i<3;i++)fx(spr(TX.burst,0,1.3,-.8),.5,(s,p)=>{s.scale.setScalar(1+p*7);s.material.opacity=1-p},i*.16);
  lv>2?sfx.win():lv>1?sfx.up():sfx.hit();
  const e=$('reveal');e.hidden=false;e.style.setProperty('--c',RARC[o.r]);$('rr').textContent=o.r;$('rn').textContent=d.name;$('rd').textContent=d.desc;
  $('rx').textContent=o.isNew?'새로운 분식!':o.plus?`합체 +${o.plus} · 더 강해졌어요`:`합체 최대 · 동전 ${o.coins}개로 교환`;
  $('rc').textContent=`${D.i+1} / ${D.list.length}`;e.classList.remove('in');void e.offsetWidth;e.classList.add('in');
}
// 진화 연출: 이전 모습이 빛을 모으다가 새 모습으로 터져 나온다
function showModel(key){if(D.model)gs.remove(D.model);const m=D.model=makeModel(key),b=protoCache[key].userData.bb;D.ms=2.15/Math.max(b[4]-Math.min(0,b[1])+.25,(b[3]-b[0])*.85);gs.add(m)}
function startEvo(k){
  const old=look(k);if(D||!evolve(k))return;
  $('over').hidden=true;document.body.classList.add('draw');D={list:[{k,r:ALLIES[k].rar,evo:formAt(k)}],n:1,i:0,ph:'evo',t:0};$('reveal').hidden=true;$('skip').hidden=false;showModel(old);sfx.warn();resize();
}
function evoBurst(){
  const o=D.list[0],d=mine(o.k),g=EGLOW[d.ty];D.ph='show';D.t=0;showModel(d.key);sfx.win();sfx.boom();
  puffs(0,1.3,.6,12,3);spray(0,1.3,.6,g,46,2.3,.13);spray(0,1.3,.6,'#fff3c0',30,1.8,.1);if(!calm)for(let i=0;i<4;i++)fx(spr(TX.burst,0,1.3,-.8),.6,(s,p)=>{s.scale.setScalar(1+p*8);s.material.opacity=1-p},i*.14);
  const e=$('reveal');e.hidden=false;e.style.setProperty('--c',RARC[o.r]);$('rr').textContent=FORMS[o.evo]+'!';$('rn').textContent=d.name;$('rx').textContent=`체력·공격력 ${FMUL[o.evo]}배`;$('rd').textContent=o.evo>1?[...awakeText(d),...fxText(d)].slice(0,4).join(' · '):'Lv.20이 되면 각성할 수 있어요';$('rc').textContent='';e.classList.remove('in');void e.offsetWidth;e.classList.add('in');
}
function tapDraw(){if(!D)return;if(D.ph==='evo'){evoBurst();return}if(D.ph==='drop'||D.ph==='hold')openCap();else if(D.ph==='show'&&D.t>.25)nextDraw()}
function endDraw(){
  const {list,n}=D;if(D.cap)gs.remove(D.cap);if(D.model)gs.remove(D.model);D=null;document.body.classList.remove('draw');$('reveal').hidden=$('skip').hidden=true;renderHome();resize();
  if(list[0].evo){homeCast();detail(list[0].k);return}
  const c=price(n),can=c.tix||c.coins<=save.coins;
  dialog('뽑기 결과','',[['확인',()=>{$('over').hidden=true},1],...(can?[[c.tix?`${n}회 더 · 뽑기권 ${n}장`:`${n}회 더 · 동전 ${c.coins}`,()=>{$('over').hidden=true;startDraw(n)}]]:[])],'',
    `<div class="res${n===1?' one':''}">${list.map(o=>`<div class="tile" style="--c:${RARC[o.r]}"><u>${o.r}</u>${pic(o.k)}<b>${ALLIES[o.k].name}</b><s>${o.isNew?'NEW':o.plus?'+'+o.plus:'동전 '+o.coins}</s></div>`).join('')}</div>`);
}
function drawGacha(dt){
  if(fxRoot.parent!==gs)gs.add(fxRoot);
  const o=D&&D.list[D.i],rar=o&&(D.ph!=='drop')?o.r:null,hot=D&&D.ph==='hold';
  bgC.lerp(col(rar?RARC[rar]:'#ff9a4a'),Math.min(1,dt*6));rays.material.color.copy(bgC);spin+=dt*(hot?1.6:rar==='L'||rar==='SSR'?.5:.12);if(!calm)rays.rotation.z=spin;
  const P=GM.userData.p,arm=GM.getObjectByName('arm');let hide=0;
  if(D){D.t+=dt;
    if(D.ph==='crank'){const p=Math.min(1,D.t/1.1);arm.rotation.z=-p*p*(3-2*p)*12.56;GM.rotation.z=calm?0:Math.sin(D.t*42)*.025*p;GM.scale.set(1+p*.03,1-p*.04,1);if(D.t>1.15){GM.rotation.z=0;GM.scale.setScalar(1);sfx.boom();nextDraw()}}
    else hide=1;
    if(D&&D.ph==='drop'){const p=Math.min(1,D.t/.55),y=p<.55?4.5*(1-(p/.55)**2):.55*Math.sin((p-.55)/.45*3.14);D.cap.position.set(0,1.35+y,.3);D.cap.rotation.z=(1-p)*3;if(p>=1){D.ph='hold';D.t=0}}
    else if(D&&D.ph==='hold'){const h=HOLD[o.r],p=D.t/h;D.cap.rotation.z=Math.sin(D.t*(18+p*26))*.1*(1+p*1.5);D.cap.scale.setScalar(1+.14*p);if(!calm&&Math.random()<dt*(6+RARS.indexOf(o.r)*14))spray((Math.random()-.5)*1.4,1.35,.5,RARC[o.r],2,.9,.06);if(p>=1)openCap()}
    else if(D&&D.ph==='evo'){const p=Math.min(1,D.t/1.9),m=D.model,q=1-.16*p+(calm?0:Math.sin(D.t*(20+p*50))*.03*p);m.scale.setScalar(D.ms*q);m.position.set(0,p*.25,0);m.rotation.y=m.userData.yaw*.3+p*p*p*16;animDeco(m.userData.part,D.t,false);if(!calm&&Math.random()<dt*(10+p*60)){const a=Math.random()*6.283;spray(Math.cos(a)*1.3,1.2+Math.sin(a)*1.1,.5,p>.6?'#fff3c0':EGLOW[ALLIES[o.k].ty],2,.7,.08)}for(const x of m.userData.meshes)x.material=p>.72?FLASH:x.userData.m;if(p>=1)evoBurst()}
    else if(D&&D.ph==='show'){const p=Math.min(1,D.t/.45),s=D.ms*(1+1.9*(p-1)**3+.9*(p-1)**2),m=D.model,T0=m.userData.part;m.scale.setScalar(Math.max(.01,s));m.position.set(0,Math.abs(Math.sin(D.t*3))*.12*(ALLIES[o.k].fly?2:1),0);animDeco(T0,D.t,false);m.rotation.y=(1-p)*7+m.userData.yaw*.3+Math.sin(D.t*1.1)*.4;
      if(T0.arm)T0.arm.rotation.x=Math.sin(D.t*6)*.25;if(T0.wingL){const w=Math.sin(D.t*9)*.35;T0.wingL.rotation.z=-w;T0.wingR.rotation.z=w}if(T0.tail)T0.tail.rotation.y=Math.sin(D.t*4)*.2}
  }else{arm.rotation.z=Math.sin(clock*1.5)*.25;GM.position.y=0;const q=Math.sin(clock*2.4)*.012;GM.scale.set(1-q,1+q,1-q)}
  GM.visible=!hide;
  const a=camera.aspect,h=D?Math.max(4.8,3/a):Math.max(5.6,3.1/a),el=.13,dd=h/t13,ty=D&&D.ph!=='crank'?h*.5-h*.3:h*.5-h*.14;
  camera.position.set(0,ty+dd*Math.sin(el),dd*Math.cos(el));camera.rotation.set(-el,0,0);tickFx(dt);R3.render(gs,camera);
}
