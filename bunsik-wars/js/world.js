'use strict';
/* 3D 무대: 주방, 포장마차, 냉장고, 카메라, 이펙트 */
const U=40, cvs=$('cv');
let R3,scene,camera,sun,hemi,bulb,stageG=null,mart=null,fridge=null,worldLen=0;
let cam=0,camAuto=true,viewW=14,homeView=true,Q=2,autoQ=true,clock=0;
const views=new Map(),fxs=[],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const THEMES=[
  {wall:'#ffd9a0',sun:'#fff0d4',si:2.7,hemi:1.0,sky:['#8fd8ff','#e9fbff'],wood:'#ffffff'},
  {wall:'#ffb58e',sun:'#ffb777',si:2.9,hemi:.85,sky:['#ff8f6b','#ffe0a0'],wood:'#ffe6d8'},
  {wall:'#5f72bd',sun:'#c3d0ff',si:1.7,hemi:.75,sky:['#1c2460','#5a5fb8'],wood:'#c9c4ee',night:1},
  {wall:'#a9dff2',sun:'#f2fbff',si:2.6,hemi:1.1,sky:['#b8ecff','#ffffff'],wood:'#dceefa'},
  {wall:'#8a62b5',sun:'#f0cfff',si:2.0,hemi:.8,sky:['#3c1f63','#b565b0'],wood:'#d9c2ea',night:1}];
const SETS=[
  {set:'alley',foe:2,wt:'brick',ft:'stone',wall:'#c98a86',sun:'#ffd9b0',si:2.5,hemi:.95,sky:['#8fd8ff','#e9fbff'],wood:'#d9cfd6',edge:'#8d7f92'},
  {set:'alley',foe:2,wt:'brick',ft:'stone',wall:'#6d6aa8',sun:'#d6d0ff',si:1.9,hemi:.85,sky:['#1c2460','#5a5fb8'],wood:'#a9a6cf',edge:'#5f5a86',night:1},
  {set:'sewer',foe:3,wt:'brick',ft:'stone',wall:'#5aa39a',sun:'#e2fff0',si:2.1,hemi:.95,sky:['#1c2460','#5a5fb8'],wood:'#9fd0c4',edge:'#3f7f7c',night:1},
  {set:'sewer',foe:3,wt:'brick',ft:'stone',wall:'#5b6fa0',sun:'#d0f0ff',si:1.9,hemi:.9,sky:['#1c2460','#5a5fb8'],wood:'#9db4d6',edge:'#47597f',night:1},
  {set:'factory',foe:4,wt:'panel',ft:'check',wall:'#c9b8f0',sun:'#fff0f8',si:2.4,hemi:1.0,sky:['#8fd8ff','#e9fbff'],wood:'#ffffff',edge:'#8f6ac0'},
  {set:'factory',foe:4,wt:'panel',ft:'check',wall:'#e06a9a',sun:'#ffd9c0',si:2.2,hemi:.85,sky:['#3c1f63','#b565b0'],wood:'#e8c4e0',edge:'#7a2f6a',night:1},
  {set:'mart',foe:5,wt:'panel',ft:'tiles',wall:'#a8c4f4',sun:'#f4f8ff',si:2.3,hemi:1.05,sky:['#1c2460','#5a5fb8'],wood:'#ffffff',edge:'#4f6ac0'},
  {set:'mart',foe:5,wt:'panel',ft:'tiles',wall:'#5f62b8',sun:'#dcd6ff',si:1.9,hemi:.9,sky:['#1c2460','#5a5fb8'],wood:'#b9b8ea',edge:'#3a3a86',night:1},
  {set:'ice',foe:6,wt:'rock',ft:'rock',wall:'#9fd4f4',sun:'#f4fcff',si:2.3,hemi:1.05,sky:['#8fd8ff','#e9fbff'],wood:'#e0f4ff',edge:'#6fb0dc'},
  {set:'ice',foe:6,wt:'rock',ft:'rock',wall:'#5a7ad0',sun:'#d0e4ff',si:1.9,hemi:.9,sky:['#1c2460','#5a5fb8'],wood:'#b0ccf4',edge:'#4460a8',night:1},
  {set:'lava',foe:7,wt:'rock',ft:'rock',wall:'#b0605a',sun:'#ffd0a0',si:2.3,hemi:.9,sky:['#3c1f63','#b565b0'],wood:'#c99a94',edge:'#7a4048'},
  {set:'lava',foe:7,wt:'rock',ft:'rock',wall:'#6a3450',sun:'#ffb080',si:2.1,hemi:.85,sky:['#3c1f63','#b565b0'],wood:'#a07a8c',edge:'#4f2a40',night:1},
  {set:'school',foe:8,wt:'panel',ft:'plank',wall:'#b0c48f',sun:'#fbf0d0',si:2.0,hemi:.9,sky:['#1c2460','#5a5fb8'],wood:'#e0d4c4',edge:'#8a6a4a'},
  {set:'school',foe:8,wt:'panel',ft:'plank',wall:'#6a5f9a',sun:'#d4ccff',si:1.8,hemi:.85,sky:['#1c2460','#5a5fb8'],wood:'#b0a4d0',edge:'#54487a',night:1},
  {set:'space',foe:9,wt:'stars',ft:'moon',wall:'#4a4aa8',sun:'#e6e0ff',si:2.1,hemi:.95,sky:['#1c2460','#5a5fb8'],wood:'#c4baf0',edge:'#5a4f9a',night:1},
  {set:'space',foe:9,wt:'stars',ft:'moon',wall:'#8a3a90',sun:'#ffe0f4',si:2.1,hemi:.95,sky:['#1c2460','#5a5fb8'],wood:'#e0b0e0',edge:'#6a2f7a',night:1}];
const themeOf=i=>i<16?THEMES[[0,0,0,1,1,2,3,4,1,0,2,3,1,2,4,4][i]]:SETS[((i-16)/8|0)*2+(i%8>3?1:0)];

function canvasTex(w,h,f,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function woodTex(){return canvasTex(1024,512,(c,w,h)=>{const r=rng(77);
  for(let i=0;i<5;i++){const y=i*h/5,hh=h/5;for(let k=0,x=-r()*400;x<w;k++){const len=w;const b=['#e0a25c','#d9974f','#e6ad69','#d48f48','#dea058'][i];c.fillStyle=b;c.fillRect(0,y,w,hh);x+=len*2}
    c.save();c.beginPath();c.rect(0,y,w,hh);c.clip();
    for(let n=0;n<26;n++){c.strokeStyle=r()<.5?'rgba(140,78,28,.16)':'rgba(255,222,165,.2)';c.lineWidth=1+r()*3;const yy=y+r()*hh,a=3+r()*7,p=r()*6;c.beginPath();for(let x=0;x<=w;x+=16)c.lineTo(x,yy+Math.sin(x/w*6.2832*(1+n%3)+p)*a);c.stroke()}
    c.restore();c.fillStyle='rgba(96,48,16,.55)';c.fillRect(0,y,w,3);c.fillStyle='rgba(255,235,195,.45)';c.fillRect(0,y+3,w,3)}})}
function tileTex(){return canvasTex(512,512,(c,w)=>{const r=rng(5),n=4,s=w/n;c.fillStyle='#d8cdbd';c.fillRect(0,0,w,w);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const g=c.createLinearGradient(x*s,y*s,x*s+s,y*s+s),l=238+r()*17|0;g.addColorStop(0,'#fff');g.addColorStop(.3,`rgb(${l},${l},${l-4})`);g.addColorStop(1,`rgb(${l-14},${l-16},${l-20})`);c.fillStyle=g;c.beginPath();c.roundRect(x*s+4,y*s+4,s-8,s-8,13);c.fill();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.beginPath();c.moveTo(x*s+18,y*s+10);c.lineTo(x*s+s-24,y*s+10);c.stroke()}})}
function skyTex(t){return canvasTex(256,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,t.sky[0]);g.addColorStop(1,t.sky[1]);c.fillStyle=g;c.fillRect(0,0,w,h);const r=rng(12);
  if(t.night){c.fillStyle='#fff';for(let i=0;i<40;i++){c.globalAlpha=.3+r()*.7;c.beginPath();c.arc(r()*w,r()*h*.7,1+r()*1.5,0,7);c.fill()}c.globalAlpha=1;c.fillStyle='#fff3c4';c.beginPath();c.arc(185,62,26,0,7);c.fill()}
  else{c.fillStyle='rgba(255,255,255,.9)';for(const [x,y,s] of [[60,70,1],[180,120,.8]])for(const [a,b,q] of [[0,0,22],[24,6,17],[-24,7,16],[8,-12,16]]){c.beginPath();c.arc(x+a*s,y+b*s,q*s,0,7);c.fill()}}
  c.fillStyle=t.night?'#141a45':'rgba(120,150,120,.55)';for(let x=0;x<w;x+=30){const q=30+r()*45;c.fillRect(x,h-q,27,q)}})}
function spriteTex(f,s=128){return canvasTex(s,s,c=>{c.translate(s/2,s/2);f(c,s/2)})}
let TX;
function makeTex(){TX={
  burst:spriteTex((c,r)=>{for(const [k,f] of [[.96,'#ff7a2e'],[.76,'#ffd23e'],[.48,'#fffbe6']]){c.fillStyle=f;c.beginPath();for(let i=0;i<20;i++){const q=r*k*(i%2?.52:1),a=i*Math.PI/10;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill()}}),
  puff:spriteTex((c,r)=>{const g=c.createRadialGradient(-r*.2,-r*.25,0,0,0,r);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.55,'rgba(255,250,240,.85)');g.addColorStop(1,'rgba(255,240,220,0)');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r)}),
  glow:spriteTex((c,r)=>{const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(255,214,130,.9)');g.addColorStop(.35,'rgba(255,180,90,.32)');g.addColorStop(1,'rgba(255,160,70,0)');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r)}),
  ghost:spriteTex((c,r)=>{c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(0,-8,34,Math.PI,0);c.lineTo(34,40);for(let i=0;i<4;i++)c.quadraticCurveTo(34-17*i-4,54,34-17*(i+1),40);c.fill();c.fillStyle='#4a2f5c';for(const d of [-12,12]){c.beginPath();c.ellipse(d,-6,5,8,0,0,7);c.fill()}c.fillStyle='#ffb0b8';for(const d of [-21,21]){c.beginPath();c.ellipse(d,6,6,4,0,0,7);c.fill()}})
}}
const txtCache={};
const txtTex=(s,f='#ffdc4a')=>txtCache[s]||(txtCache[s]=canvasTex(256,96,(c,w,h)=>{c.font='58px Jua,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=14;c.strokeStyle='#7a3410';c.strokeText(s,w/2,h/2);c.fillStyle=f;c.fillText(s,w/2,h/2)}));

/* ───── 소품 ───── */
const PROPS=[
  (K,x,z)=>{K.add(lathe([[0,0],[.62,0],[.7,.08],[.72,.8],[.76,.84],[.74,.9],[0,.9]]),'#f0553f',{mat:'gloss',p:[x,0,z]}).add(lathe([[.76,0],[.72,.1],[.4,.26],[.1,.32],[0,.32]].reverse()),'#ff7a5c',{mat:'gloss',p:[x,.9,z]}).add(ball(.1),'#fff1d6',{mat:'gloss',p:[x,1.3,z]});for(const d of [-1,1])K.add(ring(.15,.045),'#fff1d6',{mat:'gloss',p:[x+d*.8,.62,z],r:[1.57,0,0]})},
  (K,x,z)=>{K.add(lathe([[0,0],[.42,0],[.5,.15],[.5,.75],[.36,.95],[.36,1.02],[0,1.02]]),'#c33a2a',{mat:'gloss',p:[x,0,z]}).add(cyl(.42,.42,.2,32),'#ffd04a',{mat:'gloss',p:[x,1.1,z]}).add(box(.6,.42,.1,.05),'#fff3da',{p:[x,.45,z+.46]}).add(ball(1,16,12),'#e23b28',{p:[x,.46,z+.5],s:[.14,.1,.05]})},
  (K,x,z)=>{for(let i=0;i<3;i++)K.add(lathe([[0,0],[.22,0],[.25,.06],[.52,.3],[.56,.33],[.5,.32],[.2,.1],[0,.1]]),['#ffffff','#8fd3c8','#ffd9a0'][i],{mat:'gloss',p:[x,i*.16,z]})},
  (K,x,z)=>{K.add(lathe([[0,0],[.3,0],[.42,.55],[.46,.58],[.44,.64],[0,.6]]),'#fff3e0',{mat:'gloss',p:[x,0,z]});const r=rng(x*10|0||3);for(let i=0;i<11;i++){const a=i*2.4,q=.25+r()*.3;K.add(tube([[x+Math.cos(a)*.12,.55,z+Math.sin(a)*.12],[x+Math.cos(a)*q*.6,1.1+r()*.3,z+Math.sin(a)*q*.5],[x+Math.cos(a)*q*1.5,1.5+r()*.5,z+Math.sin(a)*q]],.05,10),(X,Y)=>mix('#e9f7c8','#3fa04a',smooth(.5,1.1,Y)),{mat:'gloss'})}},
  (K,x,z)=>{K.add(lathe([[0,0],[.28,0],[.3,.05],[.3,.85],[.12,1.1],[.12,1.25],[0,1.25]]),'#3d8f4e',{mat:'gloss',p:[x,0,z]}).add(cyl(.14,.14,.16,20),'#ffcf3a',{mat:'gloss',p:[x,1.32,z]}).add(cyl(.305,.305,.36,32),'#fff6dd',{p:[x,.48,z]});K.add(lathe([[0,0],[.24,0],[.26,.05],[.26,.7],[.1,.95],[0,1.1]]),'#e23b2e',{mat:'gloss',p:[x+.66,0,z+.15]}).add(cyl(.07,.11,.2,16),'#fffaf0',{mat:'gloss',p:[x+.66,1.06,z+.15]})},
  (K,x,z)=>{for(const [a,b,s] of [[0,0,1],[.62,.16,.85],[.28,.45,.72]])K.add(lump(ball(1,32,20),(X,Y,Z,v)=>{const k=1+.03*Math.sin(Math.atan2(X,Z)*14);v.x*=k;v.z*=k;if(Y>.75)v.y+=(Y-.75)*2.2}),(X,Y)=>mix('#c9722b','#f0b45a',.5+Y*.5),{mat:'gloss',p:[x+a,.34*s,z+b],s:.38*s})},
  (K,x,z)=>{for(let i=0;i<3;i++)K.add(cyl(.72,.72,.34,40),(X,Y)=>mix('#e2ad62','#f3d08d',Math.sin(Y*60)*.5+.5),{p:[x,.19+i*.38,z]}).add(ring(.72,.05,6.3,8,40),'#b97a37',{p:[x,.36+i*.38,z],r:[1.57,0,0]});K.add(lathe([[.74,0],[.6,.14],[0,.22]].reverse()),'#ecc27d',{p:[x,1.14,z]}).add(ball(.1),'#b97a37',{p:[x,1.42,z]})}
];
function scenery(len,th){
  const g=new T.Group(),K=new Kit(),L=len/U,r=rng(len*3+11),W=L+36,x0=-18,wall=-5.2;
  const S=th.set,wood=S?setTexture(th.ft):TX.wood||(TX.wood=woodTex());wood.wrapS=wood.wrapT=T.RepeatWrapping;
  const plane=(w,h,mat,p,rx=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(...p);m.rotation.x=rx;m.receiveShadow=true;g.add(m);return m};
  const scaleUV=(m,a,b)=>{const u=m.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*a,u.getY(i)*b)};
  const wm=new T.MeshPhysicalMaterial({map:wood,color:th.wood,roughness:.5,clearcoat:.25,clearcoatRoughness:.4});
  scaleUV(plane(W,7.6,wm,[x0+W/2,0,-1.5],-Math.PI/2),W/(S?7.6:12),1);
  const lip=new T.Mesh(new T.RoundedBoxGeometry(W,.55,.5,4,.2),new T.MeshPhysicalMaterial({color:th.edge||mix('#c27a38',th.wood,.12),roughness:.45,clearcoat:.4}));lip.position.set(x0+W/2,-.25,2.35);lip.receiveShadow=true;g.add(lip);
  plane(W,7,new T.MeshStandardMaterial({color:S?mix(th.edge,'#1a1426',.35):mix('#9c5a2b',th.wall,.15),roughness:.7}),[x0+W/2,-3.9,2.4]);
  if(!S)for(let x=x0;x<x0+W;x+=4.2){K.add(box(3.7,3,.2,.12),mix('#c9813f',th.wall,.12),{p:[x,-2.3,2.4]}).add(ball(.15),'#ffd76a',{mat:'metal',p:[x,-1.15,2.6]})}
  const tile=S?setTexture(th.wt):TX.tile||(TX.tile=tileTex());tile.wrapS=tile.wrapT=T.RepeatWrapping;
  scaleUV(plane(W,26,new T.MeshPhysicalMaterial({map:tile,color:th.wall,roughness:.35,clearcoat:.5,clearcoatRoughness:.3}),[x0+W/2,12.5,wall]),W/5,26/5);
  K.add(box(W,.3,.35,.1),mix('#ffffff',th.wall,.25),{p:[x0+W/2,.15,wall+.2]});
  // 창문 + 선반이 번갈아 나온다
  const sky=new T.MeshBasicMaterial({map:skyTex(th)});
  for(let x=-7,i=0;x<L+14;x+=6.6,i++){
    if(S)PLACE[S](K,x,i,wall,r);else if(i%2===0){const w=3.6,h=3.1,y=4.1;const p=new T.Mesh(new T.PlaneGeometry(w,h),sky);p.position.set(x,y,wall+.06);g.add(p);
      for(const [a,b,c,d] of [[0,h/2,w+.4,.28],[0,-h/2,w+.9,.3],[-w/2,0,.26,h],[w/2,0,.26,h],[0,0,.13,h],[0,.15,w,.13]])K.add(box(c,d,b===-h/2?.7:.3,.08),'#fff9ee',{mat:'gloss',p:[x+a,y+b,wall+.2]});
      for(const d of [-1,1])K.add(lump(new T.BoxGeometry(1.15,2.9,.1,24,16,1),(X,Y,Z,v)=>{const t=(1.45-Y)/2.9;v.z+=.09*Math.sin(X*17);v.x=X*(1-.42*Math.sin(Math.min(1,t*1.5)*1.57))+d*.2*t}),(X)=>Math.sin(X*17)>.1?col('#ff7d66'):col('#fff3e2'),{p:[x+d*1.5,y+.2,wall+.5]});
      K.add(cyl(.06,.06,w+1.2,12),'#b9793c',{p:[x,y+1.75,wall+.5],r:[0,0,1.57]});
      K.add(lathe([[0,0],[.2,0],[.27,.35],[0,.35]],24),'#ff9a5c',{mat:'gloss',p:[x-.7,y-h/2+.15,wall+.45]});for(let k=0;k<7;k++)K.add(ball(1,14,10),k%2?'#6cc35a':'#4ba851',{p:[x-.7+Math.sin(k*2.4)*.2,y-h/2+.6+(k%3)*.11,wall+.45+Math.cos(k*2.4)*.15],s:.17});
    }else{for(const y of [3.1,5]){K.add(box(4.6,.17,.95,.06),'#c78443',{mat:'gloss',p:[x,y,wall+.5]});for(const d of [-1.7,1.7])K.add(box(.12,.42,.6,.05),'#a8682f',{p:[x+d,y-.26,wall+.35]});
      for(let k=0;k<5;k++){const a=x-1.8+k*.9,t=r()*4|0,c=['#ff8a6b','#ffd05a','#7fc8bd','#fff3df','#b7da74','#f2a0b2'][r()*6|0];
        if(t===0)K.add(cyl(.27,.27,.6,24),c,{mat:'gloss',p:[a,y+.39,wall+.5]}).add(cyl(.29,.29,.13,24),'#b9793c',{p:[a,y+.75,wall+.5]});
        else if(t===1)K.add(lathe([[0,0],[.2,0],[.3,.3],[.28,.5],[.3,.53],[.26,.52],[0,.3]],28),c,{mat:'gloss',p:[a,y+.09,wall+.5]}).add(ring(.14,.04,6.3,8,20),c,{mat:'gloss',p:[a+.32,y+.36,wall+.5]});
        else if(t===2)for(let q=0;q<3;q++)K.add(lathe([[0,0],[.16,0],[.36,.14],[.38,.17],[0,.09]],28),q%2?'#ffffff':c,{mat:'gloss',p:[a,y+.09+q*.1,wall+.5]});
        else K.add(lathe([[0,0],[.2,0],[.22,.05],[.22,.5],[.09,.68],[.09,.8],[0,.8]],24),c,{mat:'gloss',p:[a,y+.09,wall+.5]}).add(cyl(.11,.11,.1,16),'#fffaf0',{p:[a,y+.92,wall+.5]})}}
      for(let k=0;k<4;k++){const a=x-1.5+k,y=2.75;K.add(ring(.06,.02,6.3,6,14),'#f0c95c',{mat:'metal',p:[a,y,wall+.9]}).add(cyl(.035,.035,.8,10),k%2?'#dfe5ea':'#c98a4b',{mat:k%2?'metal':'soft',p:[a,y-.46,wall+.9]});K.add(ball(1,18,12),k%2?'#dfe5ea':'#c98a4b',{mat:k%2?'metal':'soft',p:[a,y-.98,wall+.9],s:[.19,.24,.07]})}}
  }
  // 조리대 뒤쪽 소품
  const PR=PROPSET[S]||PROPS;let last=-1;for(let x=-5;x<L+8;x+=2.5+r()*1.1){let i;do i=r()*PR.length|0;while(i===last);last=i;PR[i](K,x,-3.55-r()*.35)}
  // 전구 줄
  const bulbs=[];if(!S||S==='alley')for(let a=-9;a<L+12;a+=7){const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push([a+t*7,7.35-Math.sin(t*Math.PI)*.95,wall+1.3])}K.add(tube(pts,.025,30),'#7a4a2c');for(let i=1;i<10;i+=2){const p=pts[i];K.add(cyl(.07,.07,.14,10),'#7a4a2c',{p:[p[0],p[1]-.08,p[2]]}).add(ball(.15,16,12),['#ffe08a','#ffb36b','#fff0b8'][i%3],{mat:'glow',p:[p[0],p[1]-.26,p[2]]});bulbs.push([p[0],p[1]-.26,p[2]])}}
  const gm=new T.SpriteMaterial({map:TX.glow,blending:T.AdditiveBlending,depthWrite:false,opacity:th.night?.9:.4});for(const b of bulbs){const s=new T.Sprite(gm);s.position.set(...b);s.scale.setScalar(th.night?2:1.3);g.add(s)}
  const st=K.build();st.traverse(m=>{if(m.isMesh){m.castShadow=m.material!==MAT.glow&&m.material!==MAT.glass}});g.add(st);return g;
}
function makeMart(){
  const K=new Kit(),o=new T.Group();
  K.add(box(2.9,1.0,1.5,.12),(x,y)=>mix('#b5622c','#e59a52',.5+y*.7),{mat:'gloss',p:[0,.85,0]}).add(box(3.2,.16,1.85,.07),'#ffe7b8',{mat:'gloss',p:[0,1.42,.05]});
  for(let i=-2;i<=2;i++)K.add(box(.46,.66,.08,.05),i%2?'#fff3da':'#f4543f',{mat:'gloss',p:[i*.54,.84,.77]});
  for(const x of [-.95,.95])K.add(ring(.33,.09,6.3,12,32),'#4b3a36',{p:[x,.42,.86]}).add(cyl(.27,.27,.07,28),'#ffd04a',{mat:'gloss',p:[x,.42,.86],r:[1.57,0,0]}).add(ball(.08),'#f4543f',{mat:'gloss',p:[x,.42,.92]});
  for(const x of [-1.42,1.42])for(const z of [-.65,.75])K.add(cyl(.055,.055,2.2,14),'#fff3da',{mat:'gloss',p:[x,2.5,z]});
  const n=10,w=3.5/n;for(let i=0;i<n;i++){const x=-1.75+w*(i+.5),c=i%2?'#fffaf0':'#f0402e';
    K.add(tube([[x,4.15,-.85],[x,4.1,-.1],[x,3.75,.75],[x,3.38,1.15]],w*.5,20),c,{mat:'gloss',s:[1,1,1]});K.add(ball(1,20,14),c,{mat:'gloss',p:[x,3.33,1.16],s:[w*.5,.24,w*.45]})}
  // 떡볶이 팬
  K.add(lathe([[0,0],[.55,0],[.66,.2],[.7,.22],[.66,.24],[0,.16]]),'#6d747d',{mat:'metal',p:[-.55,1.5,.2]}).add(cyl(.62,.62,.03,36),'#e22a12',{mat:'gloss',p:[-.55,1.69,.2]});
  const r=rng(31);for(let i=0;i<15;i++){const a=r()*6.28,q=Math.sqrt(r())*.48;K.add(caps(.065,.2,8,14),i%5?'#ff7a4d':'#ffd48a',{mat:'gloss',p:[-.55+Math.cos(a)*q,1.73,.2+Math.sin(a)*q],r:[1.57,0,r()*3]})}
  // 어묵통
  K.add(box(1.0,.36,.9,.06),'#c9d0d8',{mat:'metal',p:[.68,1.66,.2]}).add(box(.88,.03,.78,.01),'#efb050',{mat:'gloss',p:[.68,1.84,.2]});
  for(let i=0;i<6;i++){const x=.4+(i%3)*.28,z=.02+(i/3|0)*.34;K.add(cyl(.018,.018,.75,8),'#d9a868',{p:[x,2.15,z],r:[.1,0,(i%3-1)*-.15]});for(let k=0;k<2;k++)K.add(box(.2,.09,.13,.04),k%2?'#eebd70':'#e2a552',{mat:'gloss',p:[x,1.93+k*.1,z]})}
  for(const x of [-1.5,1.5])K.add(ball(1,28,20),(a,b,c)=>mix('#ff3a20','#ffb05a',1-Math.abs(b)*1.2),{mat:'glow',p:[x,2.95,1.22],s:[.27,.33,.27]}).add(cyl(.13,.13,.09,18),'#4b2a20',{p:[x,3.28,1.22]}).add(cyl(.13,.13,.09,18),'#4b2a20',{p:[x,2.62,1.22]}).add(cyl(.02,.03,.28,8),'#ffd04a',{p:[x,2.45,1.22]});
  K.add(box(1.9,.72,.14,.08),'#8a4a22',{mat:'gloss',p:[0,4.55,.35]});for(const x of [-.6,.6])K.add(cyl(.04,.04,.5,10),'#8a4a22',{p:[x,4.2,.3]});
  const b=K.build();o.add(b);
  const sign=new T.Mesh(new T.PlaneGeometry(1.74,.58),new T.MeshBasicMaterial({map:canvasTex(384,128,(c,w,h)=>{c.fillStyle='#fff3cf';c.beginPath();c.roundRect(0,0,w,h,20);c.fill();c.font='92px Jua,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e0361f';c.fillText('우당탕',w/2,h/2+6)}),transparent:true}));sign.position.set(0,4.55,.43);o.add(sign);
  const gm=new T.SpriteMaterial({map:TX.glow,blending:T.AdditiveBlending,depthWrite:false,opacity:.6});for(const x of [-1.5,1.5]){const s=new T.Sprite(gm);s.position.set(x,2.95,1.3);s.scale.setScalar(1.7);o.add(s)}
  return o;
}
function makeFridge(){
  const K=new Kit(),o=new T.Group(),m=(x,y)=>mix('#5fb9ad','#a8e6da',smooth(0,5,y));
  K.add(box(2.7,5,1.9,.32,8),(x,y)=>mix('#58b0a6','#a5e5d9',.5+y*.2),{mat:'gloss',p:[0,2.65,0],base:1});
  for(const x of [-.95,.95])K.add(cyl(.13,.1,.25,16),'#57423c',{p:[x,.1,.6]});
  K.add(box(2.5,1.5,.18,.12,6),'#b6ede2',{mat:'gloss',p:[0,4.2,.98],base:1});
  K.add(box(2.35,2.95,.06,.08),'#f5fdff',{mat:'gloss',p:[0,1.85,.95]}).add(box(2.08,2.65,.05,.05),(x,y)=>mix('#5fc6ee','#dff8ff',.5+y*.45),{mat:'glow',p:[0,1.85,.97]});
  for(const y of [1.25,2.1])K.add(box(2.1,.07,.42,.03),'#ffffff',{mat:'gloss',p:[0,y,1.12]});
  const r=rng(8);for(const [y,n] of [[.62,4],[1.29,4],[2.14,4]])for(let i=0;i<n;i++){const x=-.78+i*.52,c=['#7cbf5a','#a67cd0','#d8e070','#e8795a'][(i+(y*3|0))%4];K.add(lump(new T.IcosahedronGeometry(1,5),(a,b,d)=>1+.16*noise(a*5+i,b*5,d*5)),(a,b)=>mix(c,'#f2ffd0',b*.5),{p:[x,y+.17,1.15],s:[.2+r()*.05,.17+r()*.13,.17]})}
  // 열린 문
  const a=.42,hx=-1.3,hz=1.0,D=(x,y,z)=>[hx-Math.sin(a)*z+Math.cos(a)*x,y,hz+Math.cos(a)*z+Math.sin(a)*x];
  K.add(box(.2,3.1,1.9,.09,6),'#a5e5d9',{mat:'gloss',p:D(0,1.85,.95),r:[0,-a,0]}).add(box(.06,2.75,1.6,.03),'#f8ffff',{mat:'gloss',p:D(.1,1.85,.95),r:[0,-a,0]});
  for(const y of [.85,1.7,2.5]){K.add(box(.3,.22,1.5,.05),'#dff5fa',{mat:'gloss',p:D(.24,y,.95),r:[0,-a,0]});for(let i=0;i<3;i++)K.add(caps(.14,.2,6,14),['#ff8a6b','#ffd25a','#8fd06a'][(i+(y|0))%3],{mat:'gloss',p:D(.26,y+.28,.45+i*.48)})}
  K.add(box(.09,.75,.09,.04),'#f3f7f8',{mat:'metal',p:[.98,4.1,1.14]});
  K.mad(-.12,4.42,.42,2.7,'#256b66',2);
  // 흘러내리는 곰팡이
  K.add(lump(ball(1,48,24),(x,y,z,v)=>{const a=Math.atan2(x,z);if(y<0)v.y=y*(1.6+1.5*Math.sin(a*5)+1.1*Math.sin(a*3+1))}),(x,y,z)=>mix('#5f9a3c','#b5e063',.5+.5*noise(x*4,y*4,z*4)),{mat:'gloss',p:[.35,5.1,.05],s:[1.12,.2,1.02]});
  for(const [x,y,z,s] of [[1.2,.35,.95,.42],[.75,.2,1.35,.28],[1.45,.2,.5,.3],[-.5,5.3,.2,.34],[.95,5.35,.1,.42]])K.add(lump(new T.IcosahedronGeometry(1,7),(a,b,c)=>1+.13*noise(a*6,b*6,c*6)),(a,b)=>mix('#4f8f3a','#b9e46c',.5+b*.5),{p:[x,y,z],s});
  for(const [x,y,z,s] of [[.15,5.3,.5,1.3],[.6,5.35,.45,.9],[1.3,.65,1.1,.8]])K.add(cyl(.05*s,.07*s,.34*s,12),'#fff0d8',{p:[x,y+.15*s,z]}).add(lathe([[0,.16],[.12,.13],[.2,.04],[.2,0],[0,.02]].map(p=>[p[0]*s,p[1]*s]),24),'#b05bd0',{mat:'gloss',p:[x,y+.3*s,z]});
  o.add(K.build());return o;
}

/* ───── 초기화 / 무대 전환 ───── */
/* 초상화: 버튼에 쓸 그림을 같은 3D 모델로 한 프레임에 하나씩 찍어 채운다 */
let ps,pc;const PORTRAIT={},bakeQ=[],BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function pic(k){if(!PORTRAIT[k]){const i=bakeQ.indexOf(k);if(i>=0)bakeQ.splice(i,1);bakeQ.push(k)}return `<img alt="" data-pic="${k}" src="${PORTRAIT[k]||BLANK}">`}
function bakeOne(){
  const t=bakeQ.shift();if(!t||PORTRAIT[t])return;
  const m=t==='base'?makeMart():makeModel(t),b=new T.Box3();m.rotation.y=t==='base'?.45:(m.userData.yaw||0)*.62;m.updateMatrixWorld(true);b.setFromObject(m);
  const z=b.getSize(V(0,0,0)),q=b.getCenter(V(0,0,0)),d=Math.max(z.x*.9,z.y)*2.8;ps.add(m);pc.position.set(q.x,q.y+d*.16,d+z.z/2);pc.lookAt(q);
  const s=Math.min(224,cvs.width,cvs.height),r=R3.getPixelRatio(),v=new T.Vector4();R3.getViewport(v);
  R3.setViewport(0,0,s/r,s/r);R3.setScissor(0,0,s/r,s/r);R3.setScissorTest(true);R3.setClearColor(0,0);R3.render(ps,pc);
  const o=document.createElement('canvas');o.width=o.height=224;o.getContext('2d').drawImage(cvs,0,cvs.height-s,s,s,0,0,224,224);
  R3.setScissorTest(false);R3.setViewport(v);ps.remove(m);PORTRAIT[t]=o.toDataURL();
  for(const e of document.querySelectorAll(`[data-pic="${t}"]`))e.src=PORTRAIT[t];
}
function initWorld(){
  R3=new T.WebGLRenderer({canvas:cvs,antialias:true,alpha:true,powerPreference:'high-performance'});
  R3.toneMapping=T.NeutralToneMapping;R3.toneMappingExposure=1.06;R3.shadowMap.enabled=true;makeTex();
  scene=new T.Scene();scene.environment=new T.PMREMGenerator(R3).fromScene(new T.RoomEnvironment(),.04).texture;scene.environmentIntensity=.5;
  camera=new T.PerspectiveCamera(26,1,1,80);
  hemi=new T.HemisphereLight('#fff6e8','#e0935a',.9);scene.add(hemi);
  sun=new T.DirectionalLight('#fff',2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.03;sun.shadow.radius=4;Object.assign(sun.shadow.camera,{left:-13,right:13,top:11,bottom:-7,near:1,far:40});scene.add(sun,sun.target);
  ps=new T.Scene();pc=new T.PerspectiveCamera(20,1,.1,50);const k=new T.DirectionalLight('#fff3dd',2.8);ps.environment=scene.environment;ps.environmentIntensity=.65;k.position.set(-3,5,6);ps.add(k);
  scene.add(fxRoot);
}
const fxRoot=new T.Group(),foes={};
function setStage(len,th){
  for(const u of [...views.keys()])dropView(u);
  for(const f of fxs)fxRoot.remove(f.o);fxs.length=0;
  if(stageG){scene.remove(stageG);stageG.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(!Object.values(MAT).includes(m.material)){if(m.material.map&&!Object.values(TX).includes(m.material.map))m.material.map.dispose();m.material.dispose()}}})}
  worldLen=len;stageG=scenery(len,th);scene.add(stageG);
  if(!mart){mart=makeMart();scene.add(mart)}
  const f=th.foe||0;if(fridge)scene.remove(fridge);fridge=foes[f]||(foes[f]=FOE[f]());fridge.userData.boom=0;scene.add(fridge);
  mart.position.set(BASEX/U-1.15,0,-1.5);mart.rotation.set(0,.42,0);fridge.position.set((len-BASEX)/U+1.45,0,-1.35);fridge.rotation.set(0,-.55,0);fridge.scale.setScalar(.9);
  scene.background=col(th.wall);scene.fog=new T.Fog(col(th.wall),34,75);sun.color.set(th.sun);sun.intensity=th.si;hemi.intensity=th.hemi;
}
function resize(){
  const w=cvs.clientWidth,h=cvs.clientHeight;if(!w||!h||!R3)return;
  R3.setPixelRatio(Math.min([1,1.3,2][Q],devicePixelRatio||1));R3.setSize(w,h,false);camera.aspect=w/h;
  viewW=TK?Math.max(6.9,5.6*camera.aspect):Math.max((homeView?10.4:w>h?15:10.4),(homeView?6.9:6.7)*camera.aspect);if(G&&!TK&&!homeView){viewW/=save.zoom;const k=Math.max(1,1/save.zoom);if(scene.fog){scene.fog.near=34*k;scene.fog.far=75*k}camera.far=80*k}camera.updateProjectionMatrix();
}
const ZMIN=.64,ZMAX=2.4,t13=Math.tan(13*Math.PI/180)*2;
function placeCamera(dt){
  const h=viewW/camera.aspect,D=h/t13,L=worldLen/U;let cx;
  if(TK)cx=4.65;else if(homeView)cx=3.95+(calm?0:Math.sin(clock*.25)*.35);
  else{
    if(camAuto&&G){const f=Math.max(BASEX,...G.units.filter(u=>u.side>0&&u.hp>0).map(u=>u.x))/U;cam+=(f-viewW*.42-cam)*Math.min(1,dt*2.6)}
    const lo=-1.6,hi=L+3.1-viewW;cam=hi<lo?(lo+hi)/2:Math.max(lo,Math.min(hi,cam));cx=cam+viewW/2;
  }
  const sh=G&&G.shake&&!calm?G.shake*.35:0,ty=h*(TK?(camera.aspect<1?.2:cvs.clientHeight<440?.1:.17):homeView?.33:.3),el=.16;
  camera.position.set(cx+Math.sin(clock*71)*sh*.5,ty+D*Math.sin(el)+Math.sin(clock*83)*sh*.5,D*Math.cos(el));camera.rotation.set(-el,0,0);
  const sx=Math.round(cx*4)/4;sun.position.set(sx-6,13,10);sun.target.position.set(sx,0,-1);
}

/* ───── 이펙트 ───── */
function fx(o,d,f,delay=0){fxRoot.add(o);o.visible=!delay;const e={o,t:-delay,d,f};fxs.push(e);if(!delay)f(o,0);return o}
const spr=(tex,x,y,z,o={})=>{const s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,depthTest:!o.top,...o.m}));s.position.set(x,y,z);if(o.top)s.renderOrder=5;s.userData.own=1;return s};
const dropGeo=ball(1,10,8),coinGeo=cyl(.16,.16,.05,20),dropMat={},colMat=(c,metal)=>dropMat[c]||(dropMat[c]=metal?new T.MeshStandardMaterial({color:c,metalness:.7,roughness:.25}):new T.MeshPhysicalMaterial({color:c,roughness:.2,clearcoat:1}));
function spray(x,y,z,c,n,pow=1,size=.07){for(let i=0;i<n;i++){const m=new T.Mesh(dropGeo,colMat(c)),a=Math.random()*6.28,v=V(Math.cos(a)*1.6*pow,(1.5+Math.random()*2.6)*pow,Math.sin(a)*1.1*pow),s=size*(.5+Math.random());
  fx(m,.55+Math.random()*.25,(o,p,t)=>{o.position.set(x+v.x*t,Math.max(.03,y+v.y*t-5.5*t*t),z+v.z*t);o.scale.setScalar(s*(1-p*p))})}}
function puffs(x,y,z,n,s=1){for(let i=0;i<n;i++){const a=i/n*6.28+Math.random(),d=(.3+Math.random()*.4)*s;fx(spr(TX.puff,x,y,z+.3),.5+Math.random()*.25,(o,p)=>{const q=1-(1-p)**3;o.position.set(x+Math.cos(a)*d*q,y+Math.sin(a)*d*.6*q+p*.3,z+.3);o.scale.setScalar((.35+q*.75)*s);o.material.opacity=1-p*p})}}
const rowZ=u=>1.05-(u.row/16)*2.1;
const SHOT={corn:'#fff3c4',dakkochi:'#d9692f',yogurt:'#ffd9c2',ramyeon:'#ffb03a',bingsu:'#e6f7ff',soda:'#8fe8ff',sinseon:'#ff6a1f',cone:'#7fe3ff',dragon:'#ff4a1c',phoenix:'#ffd23e',milk:'#d5dd7a',onion:'#8fe0ff',cola:'#8a4a2a',queen:'#8aff6a',octo:'#5b6fd0',demon:'#ff4f9a',vend:'#5fc6ee',snowman:'#ffffff',penguin:'#bfeaff',sprout:'#ffe86a',witch:'#8aff5a',alien:'#ff7ae0',ufo:'#c9ff7a',emperor:'#ff8a4a'};
let waveProto,banT;
function makeWave(){const K=new Kit(),s=new T.Shape();s.moveTo(-3.2,0);s.bezierCurveTo(-1.8,.3,-1,2.5,.35,2.55);s.bezierCurveTo(1.3,2.55,1.45,1.65,.95,1.3);s.bezierCurveTo(1.05,1.75,.5,1.95,.25,1.5);s.bezierCurveTo(0,1,.35,.3,.9,0);
  K.add(new T.ExtrudeGeometry(s,{depth:3,bevelSize:.16,bevelThickness:.25,bevelSegments:6,curveSegments:24}),(x,y)=>mix('#e8861f','#ffd478',smooth(.3,2.7,y)),{mat:'gloss',p:[0,0,-1.6]});const r=rng(3);
  for(let i=0;i<26;i++)K.add(ball(1,14,10),'#fff3d0',{mat:'gloss',p:[.3+r()*1.0,2.2+r()*.5-(i%4)*.12,-1.6+r()*3.1],s:.1+r()*.15});
  for(let i=0;i<9;i++)K.add(ring(.15,.055,6.3,8,18),'#63c04f',{mat:'gloss',p:[-.5-r()*1.5,.9+r()*.9,1.55],r:[r(),r(),0]});
  for(let i=0;i<4;i++)K.add(box(.5,.5,.1,.05),'#f0c47c',{mat:'gloss',p:[-.4-i*.5,1.7-i*.35,1.62],r:[0,0,r()*2]});return K.build()}
function play(e){
  const x=(e.x||0)/U;
  if(e.k==='pow'){const z=e.z??.4,y=(e.y||30)/U*1.1,s=e.r/13,b=spr(TX.burst,x,y,z+.7,{top:1});b.material.rotation=Math.random()*6;fx(b,.2,(o,p)=>{o.scale.setScalar(s*(.35+.75*Math.sin(Math.min(1,p*1.6)*1.57)));o.material.opacity=1-p**4});spray(x,y,z+.4,e.c||'#ffe08a',e.r>13?7:3,.8)}
  else if(e.k==='soul'){const z=e.z||0;puffs(x,.5,z,5,1);fx(spr(TX.ghost,x,.6,z),1.2,(o,p)=>{o.position.set(x+Math.sin(p*9)*.15,.7+p*2.2,z);o.scale.setScalar(.75*Math.min(1,p*6));o.material.opacity=Math.min(1,(1-p)*2)})}
  else if(e.k==='txt'){const y=e.y/U+.5;fx(spr(txtTex(e.s,e.c),x,y,1.4,{top:1}),1,(o,p)=>{const q=1-(1-Math.min(1,p*3))**3;o.position.y=y+q*.55+p*.3;o.scale.set(1.5*q,.56*q,1);o.material.opacity=Math.min(1,(1-p)*3)});
    if(e.plain)return;const n=Math.min(7,1+Math.round(Math.sqrt(+e.s)/5));for(let i=0;i<n;i++){const vx=(Math.random()-.5)*2,vz=Math.random()*.8;fx(new T.Mesh(coinGeo,colMat('#ffc928',1)),.7,(o,p,t)=>{o.position.set(x+vx*t,Math.max(.1,.5+3.6*t-6*t*t),.6+vz*t);o.rotation.set(1.57,t*12+i,0);o.scale.setScalar(p>.8?(1-p)*5:1)},i*.04)}}
  else if(e.k==='shot'){const v=views.get(e.u);if(!v)return;const a=x+.35*e.u.side*v.size,b=e.x1/U,c=SHOT[e.u.type]||'#ffb648',big=e.u.d.area?.2:.13;
    fx(new T.Mesh(dropGeo,colMat(c)),e.d,(o,p)=>{const q=Math.max(0,(p-.35)/.65);o.visible=p>.35;o.position.set(a+(b-a)*q,.75*v.size*(1-q)+.5*q+Math.sin(q*3.14)*.7,v.z+.2);o.scale.set(big*1.5,big,big)})}
  else if(e.k==='heal'){for(let i=0;i<3;i++){const X=x+(Math.random()-.5)*.8;fx(spr(txtTex('+ ','#8ff07a'),X,.6,1.2,{top:1}),.8,(o,p)=>{o.position.y=.5+p*1.2;o.scale.set(1.5,.56,1);o.material.opacity=1-p},i*.08)}}
  else if(e.k==='wave'){waveProto=waveProto||makeWave();const a=BASEX/U,L=(worldLen-2*BASEX)/U;fx(waveProto.clone(true),1.05,(o,p)=>{const X=a+p*(L+1);o.position.set(X,0,.2);o.scale.set(1,Math.min(1,p*6)*Math.min(1,(1-p)*5)*(1+.06*Math.sin(p*30))+.001,1);if(!calm&&Math.random()<.6)spray(X+1,1.9,.8,'#ffb648',2,1.2,.1)})}
  else if(e.k==='cut')fx(spr(txtTex('차단!','#8af0ff'),x,2.4,1.5,{top:1}),1.4,(o,p)=>{const q=1-(1-Math.min(1,p*4))**3;o.position.y=2+q*.7;o.scale.set(3*q,1.12*q,1);o.material.opacity=Math.min(1,(1-p)*3)}),$('banner').hidden=true;
  else if(e.k==='blast'){puffs(x-1,.8,.6,16,4);for(let i=0;i<5;i++)fx(spr(TX.burst,x-i*2,1,.9,{top:1}),.45,(o,p)=>{o.scale.setScalar(.6+p*3.4);o.material.opacity=1-p*p},i*.07);spray(x-2,1.2,.8,'#ff5a8a',26,2.2,.13)}
  else if(e.k==='boss'||e.k==='hot'||e.k==='new'||e.k==='ult'){const b=$('banner');if(e.k==='new'&&!b.hidden)return;b.innerHTML=e.k==='ult'?`${e.s} 필살기!<small>국물 대포를 쏴서 끊으세요</small>`:e.k==='hot'?'결전의 시간!<small>양쪽 모두 공격력이 올라가요</small>':e.k==='new'?`${e.d.name} 첫 등장${e.d.tip?`<small>${e.d.tip}</small>`:''}`:e.s+' 등장!';b.hidden=false;b.classList.remove('go');void b.offsetWidth;b.classList.add('go');clearTimeout(banT);banT=setTimeout(()=>{b.hidden=true},2200);if(e.k==='boss')puffs((worldLen-BASEX)/U-.5,1.5,.5,9,2.6)}
}
function tickFx(dt){for(let i=fxs.length-1;i>=0;i--){const e=fxs[i];e.t+=dt;if(e.t<0)continue;e.o.visible=true;const p=e.t/e.d;if(p>=1){fxRoot.remove(e.o);if(e.o.userData.own)e.o.material.dispose();fxs.splice(i,1)}else e.f(e.o,p,e.t)}}
let steamT=0;
function steam(dt){steamT-=dt;if(steamT>0||!mart||calm)return;steamT=.28;const x=mart.position.x-.55+(Math.random()-.5)*.5,z=mart.position.z+.6;fx(spr(TX.puff,x,1.9,z),1.7,(o,p)=>{o.position.set(x+Math.sin(p*5)*.15,1.95+p*1.5,z);o.scale.setScalar(.4+p*.8);o.material.opacity=.42*Math.sin(p*3.14)})}

/* ───── 캐릭터 움직임 ───── */
let auraMat;
function addView(u,side,size,z){const o=makeModel(u.d?.key||u.type),b=o.userData;if(u.d?.rar==='L'||u.d?.form===2){const s=new T.Sprite(auraMat||(auraMat=new T.SpriteMaterial({map:TX.glow,blending:T.AdditiveBlending,depthWrite:false,opacity:.75})));s.position.set(0,.7,-.5);s.scale.setScalar(u.d.rar==='L'?3:2.1);o.add(s)}const v={o,side,size,z,l:0,born:0,flash:false,lean:0,ph:Math.random()*6};o.scale.setScalar(.001);o.rotation.y=b.yaw*side;scene.add(o);views.set(u,v);
  if(u.d?.boss){const mk=(c,w,r)=>{const s=new T.Sprite(new T.SpriteMaterial({color:c,depthTest:false}));s.center.set(0,.5);s.scale.set(w,r,1);s.renderOrder=r>.15?6:7;scene.add(s);return s};v.bar=[mk('#4a1f2b',2.3,.22),mk('#ff4a3d',2.2,.13)]}
  return v}
function pose(u,v,dt){
  const o=v.o,P=o.userData.part,t=P.torso,sz=v.size,fly=u.type==='fly'||u.type==='mosq'||u.d.fly||u.d.hover;v.born=Math.min(1,v.born+dt*3.5);if(!(u.stun>0))v.ph+=dt*(u.slow>0?.5:1);
  const walk=u.st==='walk'&&!u.idle&&!v.still&&!(G&&G.over),win=G&&G.over===v.side;
  const b=v.born,pop=b<1?1+1.7*(b-1)**3+.7*(b-1)**2:1;let y=0,lean=0,sq=1,x=0,roll=0;
  const f=v.ph*(4+u.d.speed*.085);
  if(walk){y=Math.abs(Math.sin(f))*.085;roll=Math.sin(f)*.07;lean=.08;sq=1+Math.cos(f*2)*.035}else sq=1+Math.sin(v.ph*3.2)*.022;
  if(win){y=Math.abs(Math.sin(v.ph*6))*.4;sq=1+Math.cos(v.ph*12)*.06}
  if(u.lunge>.1)v.l=1;v.l=Math.max(0,v.l-dt*4);
  if(u.st==='wind'){const p=1-u.tm/u.d.wind;lean=-.3*p;sq=1-.12*p;x=-.12*p}
  if(u.st==='ult'){const p=1-u.tm/ULT.wind;x=Math.sin(clock*70)*.05*p;lean=-.25*p;sq=1+.16*p;if(!calm&&Math.random()<dt*22)spray(u.x/U,.8*sz,v.z+.5,'#ff5a8a',2,1.3,.1)}
  if(v.l>0){const q=Math.sin(v.l*Math.PI*.5);lean=.42*q;x=.28*q;sq=1+.1*q}
  if(u.st==='kb'){const p=1-u.tm/.4;y+=Math.sin(Math.max(0,p)*Math.PI)*.75;lean=-.45}
  let s=sz*Math.max(.001,pop);
  if(u.st==='dead'){const p=1-u.tm/.35;y+=p*1.3;lean=-p*3.2;s*=1-p*.6}
  v.lean+=(lean-v.lean)*Math.min(1,dt*22);
  o.position.set(u.x/U+x*v.side*sz,y*sz+(fly&&u.st!=='dead'?Math.sin(v.ph*5)*.07:0),v.z);o.scale.setScalar(s);
  t.rotation.set(v.lean,0,roll);t.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));
  const sw=walk?Math.sin(f):0,c=walk?Math.cos(f):0;
  for(const [n,d] of [['footL',1],['footR',-1],['footL2',1],['footR2',-1]])if(P[n]){const a=P[n],b0=a.userData.b||(a.userData.b=a.position.clone());a.position.z=b0.z+sw*d*.15;a.position.y=b0.y+Math.max(0,c*d)*.1}
  if(P.arm)P.arm.rotation.x=u.st==='wind'?-.9*(1-u.tm/u.d.wind):v.l>0?1.15*v.l:walk?Math.sin(f)*.2:Math.sin(v.ph*3)*.06;
  animDeco(P,v.ph,walk);
  if(P.wingL){const w=u.d.fly?Math.sin(v.ph*9)*.42:Math.sin(v.ph*55)*.55;P.wingL.rotation.z=-w;P.wingR.rotation.z=w}
  if(P.tail)P.tail.rotation.set(0,Math.sin(v.ph*7)*.18,Math.sin(v.ph*9)*.12+(walk?.1:-.15));
  const fl=u.hit>0?1:u.stun>0?2:0;if(fl!==v.flash){v.flash=fl;for(const m of o.userData.meshes)m.material=fl&&m.userData.m!==MAT.clear?(fl>1?FROST:FLASH):m.userData.m}
  if(v.bar){const Y=sz*1.5,X=u.x/U-1.15;v.bar[0].position.set(X,Y,v.z+1);v.bar[1].position.set(X+.05,Y,v.z+1);v.bar[1].scale.x=Math.max(.001,2.2*u.hp/u.max);v.bar.forEach(q=>q.visible=u.hp>0)}
}
function dropView(u){const v=views.get(u);scene.remove(v.o);v.bar?.forEach(b=>{scene.remove(b);b.material.dispose()});views.delete(u)}
function homeCast(){
  for(const u of [...views.keys()])dropView(u);
  const X=[100,145,190,232,276,320],Zs=[1.35,.1,1.35,.05,1.3,.1];
  save.deck.slice(0,6).forEach((k,i)=>{const d=mine(k),u={type:k,d,x:X[i],st:'walk',idle:true,hp:1,max:1,hit:0},v=addView(u,1,Math.min(1.32,d.size)*1.08,Zs[i]);v.still=true;v.home=true;v.o.rotation.y=v.o.userData.yaw*.35});
}
function drawWorld(dt){
  clock+=dt;bakeOne();
  if(gachaOn()){drawGacha(dt);return}
  if(fxRoot.parent!==scene)scene.add(fxRoot);
  if(G){const live=new Set(G.units);for(const u of [...views.keys()])if(!live.has(u))dropView(u);
    for(const u of G.units){let v=views.get(u);if(!v){v=addView(u,u.side,u.d.size*1.05*(u.mini?.6:1),rowZ(u));puffs(u.x/U,.4,v.z,4,u.d.size)}pose(u,v,dt)}
    for(const s of [1,-1]){const o=s>0?mart:fridge,b=G.base[s];o.rotation.z=b.hp<=0?o.rotation.z+(s*.5-o.rotation.z)*Math.min(1,dt*2.5):b.hit?Math.sin(clock*90)*.022:0;if(b.hp<=0&&!o.userData.boom){o.userData.boom=1;puffs(o.position.x,1.6,.6,14,3.2);spray(o.position.x,2,.6,s>0?'#f4543f':'#8fe0d2',30,2,.16)}else if(b.hp>0)o.userData.boom=0}
  }else for(const [u,v] of views){if(!calm&&Math.random()<dt*.12)v.hop=1;v.hop=Math.max(0,(v.hop||0)-dt*2.2);pose(u,v,dt);v.o.position.y+=Math.sin(v.hop*3.14)*.45}
  while(events.length)play(events.shift());
  steam(dt);tickFx(dt);placeCamera(dt);R3.render(scene,camera);
}
// 느린 기기에서는 화질을 자동으로 낮춘다
let qs=0,qn=0;
function watchQuality(ms){if(!autoQ||Q===0||ms>250)return;qs+=ms;if(++qn<80)return;const a=qs/qn;qs=qn=0;if(a>25){Q--;if(Q===0){sun.castShadow=false;R3.shadowMap.needsUpdate=true}resize()}}
