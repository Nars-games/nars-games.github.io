'use strict';
/* 3~5장 무대 꾸밈: 벽·바닥 무늬, 벽 장식, 소품 */
const G1={mat:'gloss'},M1={mat:'metal'};
function setTexture(k){return TX[k]||(TX[k]=canvasTex(512,512,(c,w)=>{const r=rng(k.length*7);
  if(k==='brick'){c.fillStyle='#b8a99c';c.fillRect(0,0,w,w);const h=w/8;for(let y=0;y<8;y++)for(let x=-1;x<4;x++){const l=205+r()*50|0;c.fillStyle=`rgb(${l},${l-6},${l-10})`;c.beginPath();c.roundRect(x*w/4+(y%2)*w/8+4,y*h+4,w/4-8,h-8,8);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x*w/4+(y%2)*w/8+12,y*h+8,w/4-26,4)}}
  else if(k==='stone'){c.fillStyle='#8f8a86';c.fillRect(0,0,w,w);const h=w/4;for(let y=0;y<4;y++)for(let x=-1;x<4;x++){const l=200+r()*45|0;c.fillStyle=`rgb(${l},${l},${l})`;c.beginPath();c.roundRect(x*w/3+(y%2)*w/6+5,y*h+5,w/3-10,h-10,22);c.fill();c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.roundRect(x*w/3+(y%2)*w/6+18,y*h+14,w/3-60,8,4);c.fill()}}
  else if(k==='panel'){c.fillStyle='#fff';c.fillRect(0,0,w,w);for(let y=0;y<2;y++)for(let x=0;x<2;x++){const q=w/2,g=c.createLinearGradient(0,y*q,0,y*q+q);g.addColorStop(0,'#fff');g.addColorStop(1,'#dcd6e6');c.fillStyle=g;c.beginPath();c.roundRect(x*q+5,y*q+5,q-10,q-10,16);c.fill();c.strokeStyle='#b9aecb';c.lineWidth=5;c.stroke();c.fillStyle='#b9aecb';for(const a of [26,q-26])for(const b of [26,q-26]){c.beginPath();c.arc(x*q+a,y*q+b,7,0,7);c.fill()}}}
  else{for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.fillStyle=(x+y)%2?'#ffffff':'#ffb9d6';c.fillRect(x*w/4,y*w/4,w/4,w/4)}}
}))}
const pipe=(K,x,y0,y1,z,r,c)=>{K.add(cyl(r,r,y1-y0,20),c,{...G1,p:[x,(y0+y1)/2,z]});for(const y of [y0+.5,(y0+y1)/2,y1-.5])K.add(cyl(r*1.25,r*1.25,.22,20),mix(c,'#ffffff',.3),{...G1,p:[x,y,z]})};
const gearW=(K,x,y,z,r,c)=>{K.add(ring(r*.7,r*.2,6.3,10,40),c,{...M1,p:[x,y,z]}).add(ball(r*.2),c,{...M1,p:[x,y,z]});for(let i=0;i<12;i++){const a=i/12*6.283;K.add(box(r*.22,r*.28,r*.26,.03),c,{...M1,p:[x+Math.sin(a)*r,y+Math.cos(a)*r,z],r:[0,0,-a]})}for(let i=0;i<3;i++)K.add(box(r*1.4,r*.14,r*.14,.02),c,{...M1,p:[x,y,z],r:[0,0,i*1.047]})};
const PLACE={ // 벽 장식 (x 위치, i 번째)
  alley(K,x,i,w,r){const c=['#ff8a5c','#5fc6b8','#ffd05a'][i%3];
    if(i%2===0){K.add(box(3.9,2.5,.3,.12),'#4a3550',{p:[x,3.3,w+.1]}).add(box(3.3,1.9,.1,.08),(X,Y)=>mix('#ffb04a','#fff0a8',.5+Y*.4),{mat:'glow',p:[x,3.25,w+.26]});for(const d of [-1.1,0,1.1])K.add(box(.12,1.9,.14,.03),'#4a3550',{p:[x+d,3.25,w+.32]});
      for(let k=0;k<7;k++)K.add(box(.6,.14,1.1,.05),k%2?'#fff6e8':c,{...G1,p:[x-1.8+k*.6,4.75,w+.7],r:[.5,0,0]});K.add(box(2.6,.8,.2,.1),c,{...G1,p:[x,5.6,w+.25]});for(let k=0;k<4;k++)K.add(ball(.16,16,10),'#fff6e8',{...G1,p:[x-.9+k*.6,5.6,w+.38]})}
    else{pipe(K,x-1.6,0,9,w+.4,.17,'#7f8fa8');K.add(box(1.5,1,.7,.12),'#dfe4ea',{...G1,p:[x+.4,5.1,w+.45]}).add(ring(.33,.05),'#8a97a8',{...M1,p:[x+.3,5.1,w+.82]});for(const [a,y,q,cc] of [[0,2.9,.1,'#ffe08a'],[1,3.2,-.12,'#ff9ab0'],[.5,2.2,.06,'#a8e0d4']])K.add(box(.85,1.05,.05,.03),cc,{p:[x+a,y,w+.05],r:[0,0,q]}).add(ball(1,16,10),'#8a4a5c',{p:[x+a,y+.1,w+.09],s:[.22,.22,.03]})}},
  sewer(K,x,i,w,r){
    if(i%2===0){K.add(ring(1.5,.3,6.3,14,48),'#6fa3a3',{...G1,p:[x,3.3,w+.1]}).add(puck(1.45,.06,.02,44),'#0c2b30',{p:[x,3.3,w+.06]});for(let k=-2;k<3;k++)K.add(cyl(.06,.06,2.8*Math.sqrt(1-(k*.24)**2),10),'#8fb0ae',{...M1,p:[x+k*.5,3.3,w+.25]});
      for(const [a,l] of [[-.5,1.5],[0,2],[.45,1.3]])K.add(caps(.22,l,8,14),(X,Y)=>mix('#4f9a3a','#c9ff6a',.5+Y*.4),{...G1,p:[x+a,2.1-l*.35,w+.35]});for(const d of [-.35,.35])K.add(ball(.13,14,10),'#fff59a',{mat:'glow',p:[x+d,3.5,w+.14]})}
    else{pipe(K,x-1.2,0,9,w+.5,.36,'#4f8f98');pipe(K,x+.9,0,9,w+.4,.22,'#c97f4a');K.add(cyl(.28,.28,2.2,20),'#4f8f98',{...G1,p:[x,5.6,w+.5],r:[0,0,1.57]}).add(ring(.36,.07),'#f0553f',{...G1,p:[x+.9,3.1,w+.75]}).add(box(.7,.08,.07,.02),'#f0553f',{...G1,p:[x+.9,3.1,w+.75]}).add(box(.08,.7,.07,.02),'#f0553f',{...G1,p:[x+.9,3.1,w+.75]})}},
  factory(K,x,i,w,r){const c=['#ffc83a','#7fe0d0','#ff8fc0'];
    if(i%2===0){gearW(K,x-.5,4.1,w+.35,1.15,'#ffc83a');gearW(K,x+1.35,3.0,w+.35,.72,'#c9a6ff');gearW(K,x+1.2,5.1,w+.3,.5,'#7fe0d0')}
    else for(let k=0;k<2;k++){const a=x-.9+k*1.9,cc=['#8fe04a','#5fc6ee','#ff7ab8','#ffb03a'][(i+k)%4];K.add(cyl(.68,.68,2.6,32),'#e9f8ff',{mat:'glass',p:[a,3.5,w+.8]}).add(cyl(.6,.6,1.5+k*.4,32),(X,Y)=>mix(cc,'#ffffff',.25+Y*.25),{...G1,p:[a,3.05+k*.2,w+.8]});for(const y of [2.15,4.85])K.add(cyl(.78,.78,.24,32),'#6a4a8a',{...G1,p:[a,y,w+.8]});pipe(K,a,4.9,9,w+.8,.14,c[k])}}
};
const bag=(K,x,y,z,s,c='#454b63')=>K.add(lump(ball(1,24,16),(X,Y,Z,v)=>{const k=1+.07*Math.sin(Math.atan2(X,Z)*9)-.55*smooth(.6,1,Y);v.x*=k;v.z*=k;if(Y>.8)v.y+=.25}),(X,Y)=>mix(c,'#8b94b0',.35+Y*.4),{...G1,p:[x,y+s*.85,z],s});
const drum=(K,x,z,c)=>{K.add(cyl(.5,.5,1.2,32),c,{...G1,p:[x,.6,z]});for(const y of [.05,.42,.8,1.18])K.add(ring(.5,.04,6.3,8,32),mix(c,'#ffffff',.35),{...G1,p:[x,y,z],r:[1.57,0,0]})};
const PROPSET={
  alley:[(K,x,z)=>{bag(K,x,0,z,.55);bag(K,x+.7,0,z+.2,.42,'#3f5a4a');bag(K,x+.3,.75,z,.36)},(K,x,z)=>{for(const [a,y,q] of [[0,0,.1],[.5,0,-.2],[.2,.72,.3]])K.add(box(.8,.7,.7,.04),'#d9a866',{p:[x+a*1.5,y+.35,z],r:[0,q,0]}).add(box(.16,.71,.71,.01),'#f0d6a0',{p:[x+a*1.5,y+.355,z],r:[0,q,0]})},
    (K,x,z)=>{K.add(lathe([[0,.1],[.16,.1],[.38,0],[.42,.02]].map(p=>p).reverse(),4),'#ff7a3a',{p:[x,0,z]}).add(new T.ConeGeometry(.33,1.1,28),(X,Y)=>Math.abs(Y-.05)<.13?col('#ffffff'):col('#ff7a3a'),{...G1,p:[x,.55,z]})},(K,x,z)=>drum(K,x,z,'#4f8fc9'),
    (K,x,z)=>{K.add(box(1.5,1.1,.8,.1),'#3f9a78',{...G1,p:[x,.65,z]}).add(box(1.6,.18,.9,.07),'#57bd96',{...G1,p:[x,1.3,z],r:[-.06,0,0]});for(const d of [-.5,.5])K.add(ring(.12,.06),'#33363f',{p:[x+d,.12,z+.42]})}],
  sewer:[(K,x,z)=>drum(K,x,z,'#5f9a4a'),(K,x,z)=>{K.add(ball(1,28,14),(X,Y)=>mix('#4f9a3a','#d0ff7a',.4+Y*.6),{...G1,p:[x,.05,z],s:[.9,.28,.55]});for(const [a,s] of [[-.3,.2],[.2,.28],[.5,.14]])K.add(ball(s,18,12),'#d9ffb5',{mat:'clear',p:[x+a,.3+s,z]})},
    (K,x,z)=>{for(const [a,s,c] of [[0,1.2,'#c05be0'],[.5,.85,'#5fc6ee'],[-.45,.7,'#ff8fc0']])K.add(cyl(.1*s,.16*s,.8*s,14),'#f6ecd8',{p:[x+a,.4*s,z]}).add(lathe([[0,.36],[.28,.3],[.5,.08],[.48,0],[0,.04]].map(p=>[p[0]*s,p[1]*s]),28),c,{...G1,p:[x+a,.75*s,z]})},
    (K,x,z)=>{K.add(cyl(.55,.55,1.5,32).rotateZ(1.57),'#5f969a',{...G1,p:[x,.55,z]});for(const d of [-.7,.7])K.add(ring(.55,.1,6.3,10,32),'#a8d0cc',{...G1,p:[x+d,.55,z],r:[0,1.57,0]})}],
  factory:[(K,x,z)=>drum(K,x,z,'#ff7ab8'),(K,x,z)=>{K.add(lathe([[0,0],[.45,0],[.55,.2],[.55,.8],[.4,1],[.4,1.05],[0,1.05]]),'#e9f8ff',{mat:'glass',p:[x,0,z]}).add(cyl(.44,.44,.16,28),'#ff4f8e',{...G1,p:[x,1.14,z]});const r=rng(x*10|0||5);for(let i=0;i<16;i++)K.add(ball(.15,14,10),['#ff4f6d','#ffd23e','#5fc6ee','#8fd04a','#c08aff'][i%5],{...G1,p:[x-.28+r()*.56,.16+r()*.66,z-.2+r()*.4]})},
    (K,x,z)=>{for(const [a,c,h] of [[0,'#ff5f9a',1.5],[.6,'#5fc6ee',1.15]])K.add(cyl(.05,.05,h,10),'#fff',{...G1,p:[x+a,h/2,z]}).add(ball(1,32,22),(X,Y)=>Math.sin(Math.atan2(Y,X)*2+Math.hypot(X,Y)*9)>0?col(c):col('#fff6fa'),{...G1,p:[x+a,h+.25,z],s:[.45,.45,.16]})},
    (K,x,z)=>{K.add(box(1.3,.9,.9,.08),'#ffd23e',{...G1,p:[x,.45,z]}).add(box(1.32,.2,.92,.05),'#6a4a8a',{...G1,p:[x,.45,z]}).add(box(.8,.55,.6,.07),'#7fe0d0',{...G1,p:[x+.1,1.17,z],r:[0,.2,0]})}]
};
