'use strict';
/* 뽑기 캐릭터 25종. 조각 도구는 art.js의 Kit */
const puck=(r,d,e=.07,seg=44)=>{const p=[[0,-d/2]];for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;p.push([r-e+Math.sin(a)*e,-d/2+e-Math.cos(a)*e])}for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;p.push([r-e+Math.cos(a)*e,d/2-e+Math.sin(a)*e])}p.push([0,d/2]);const g=lathe(p,seg);g.rotateX(Math.PI/2);return g};
const ext=(draw,d=.05,b=.02,n=12)=>{const s=new T.Shape();draw(s);const g=new T.ExtrudeGeometry(s,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:n});g.translate(0,0,-d/2);return g};
const starG=(r,d=.05)=>ext(s=>{for(let i=0;i<10;i++){const q=i%2?r*.48:r,a=i*Math.PI/5;s[i?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}s.closePath()},d,.025);
const heartG=(r)=>ext(s=>{s.moveTo(0,-r);s.bezierCurveTo(-r*1.7,0,-r*.9,r*1.1,0,r*.4);s.bezierCurveTo(r*.9,r*1.1,r*1.7,0,0,-r)},.05,.025);
const G_={mat:'gloss'};
const hands=(K,c,x=.44,y=.48,z=.12,r=.085)=>K.add(ball(r),c,{...G_,part:'arm',p:[x,y,z]}).add(ball(r),c,{...G_,p:[-x,y,z]});
const done=(K,gap=.17,arm)=>K.build({footL:[-gap,.1,0],footR:[gap,.1,0],...(arm?{arm}:{})});
const berry=(K,x,y,z,s,base,part='body')=>{K.add(lump(ball(1,32,20),(X,Y,Z,v)=>{const k=1-.2*smooth(.1,-1,Y);v.x*=k;v.z*=k}),(X,Y)=>mix('#c40f26','#ff4a4f',.5+Y*.6),{...G_,part,p:[x,y,z],s:[s,s*1.08,s],base});
  fib(34,v=>{if(Math.abs(v.y)>.85||(base&&v.z>.45&&v.y<.5))return;const k=1-.2*smooth(.1,-1,v.y);K.add(ball(1,6,5),'#ffe08a',{...G_,part,p:[x+v.x*s*k*1.0,y+v.y*s*1.08,z+v.z*s*k*1.0],s:[s*.045,s*.07,s*.045]})})};
const leaf=(w,l,c=.5)=>lump(ball(1,16,10),(x,y,z,v)=>{v.x*=(1-.55*z*z);v.y+=c*z*z});
const bowlP=(r,h)=>[[0,.1],[r*.5,.1],[r*.55,.14],[r*.82,.14+h*.35],[r,.14+h*.8],[r*1.02,.14+h],[r*.95,.14+h],[r*.9,.14+h*.8],[0,.14+h*.75]];

Object.assign(MODEL,{
  ppeong(){const K=new Kit();
    K.add(lump(puck(.46,.17,.08),(x,y,z)=>1+.035*noise(x*13,y*13,z*9)),(x,y,z)=>mix('#e3bb7c','#fff0cb',.55+.6*noise(x*9,y*9,z)-.5*smooth(.33,.46,Math.hypot(x,y))),{p:[0,.6,0],base:1});
    const R=rng(6);for(let i=0;i<26;i++){const a=R()*6.28,r=.3+R()*.12;K.stick(K.front(Math.cos(a)*r,.6+Math.sin(a)*r),ball(1,8,6),'#d9a95f',{mat:'soft',s:[.025,.02,.01]})}
    K.face(0,.6,.14,1.08,'open');hands(K,'#ffe9bd',.5,.48);K.feet('#d08a3c',.15);return done(K,.15,[.48,.48,.1])},
  danmuji(){const K=new Kit();
    K.add(puck(.43,.3,.1),(x,y)=>mix('#fff07a','#ffcd12',smooth(.1,.42,Math.hypot(x,y))),{...G_,p:[0,.56,0],base:1});
    for(let i=0;i<14;i++){const a=i/14*6.283;K.stick(K.front(Math.cos(a)*.33,.56+Math.sin(a)*.33),caps(.01,.05,4,6),'#f2b705',{spin:a+1.57})}
    K.face(0,.5,.14,1.05);
    K.add(box(.82,.11,.36,.05),'#2b3358',{p:[0,.74,0]}).add(puck(.07,.03,.01,20),'#dfe5ea',{mat:'metal',p:[0,.74,.19]});
    for(const a of [.25,-.1])K.add(box(.34,.08,.03,.012),'#2b3358',{part:'tail',p:[-.55,.76+a*.3,-.05],r:[0,.3,a]});
    hands(K,'#ffd92e',.48,.44);K.add(starG(.13,.02),'#cdd5dd',{mat:'metal',part:'arm',p:[.52,.52,.24]});K.feet('#2b3358',.15);
    return K.build({tail:[-.4,.76,0],arm:[.46,.46,.1],footL:[-.15,.1,0],footR:[.15,.1,0]})},
  egg(){const K=new Kit(),cy=.66;
    K.add(lump(ball(1,40,28),(x,y,z,v)=>{const k=1-.14*y;v.x*=k;v.z*=k}),(x,y)=>mix('#eadfd2','#ffffff',.6+y*.5),{...G_,p:[0,cy,0],s:[.44,.55,.42],base:1});
    K.stick(K.front(0,.58),ball(1,32,24),(x,y)=>mix('#ff9d1c','#ffc93c',.5+y*.6),{s:[.285,.27,.07]});const t=new T.Mesh(ball(1,32,24));t.material.side=2;const h=K.front(0,.58);t.position.copy(h.p);t.quaternion.setFromUnitVectors(V(0,0,1),h.n);t.scale.set(.285,.27,.07);t.updateMatrixWorld();K.targets.push(t);
    K.face(0,.6,.125,1);
    K.add(drape(s=>{const a=s/.52;return[.42*Math.sin(a)*(1-.08*Math.cos(a)),cy+.57*Math.cos(a)]},a=>.5+.07*Math.abs(((a*9/6.2832)%1)*2-1),.035,72,10),(x,y)=>mix('#d79a63','#f5cfa0',smooth(.8,1.25,y)),{p:[0,.02,0]});
    hands(K,'#ffffff',.47,.48);K.add(cyl(.02,.03,.5,10),'#dfe5ea',{mat:'metal',part:'arm',p:[.5,.62,.2]}).add(ball(1,18,12),'#dfe5ea',{mat:'metal',part:'arm',p:[.5,.95,.2],s:[.11,.15,.04]});
    K.feet('#e79a4f',.16);return done(K,.16,[.45,.48,.1])},
  samgak(){const K=new Kit();
    K.add(lump(ext(s=>{s.moveTo(-.42,-.3);s.quadraticCurveTo(-.5,-.3,-.45,-.2);s.lineTo(-.1,.42);s.quadraticCurveTo(0,.56,.1,.42);s.lineTo(.45,-.2);s.quadraticCurveTo(.5,-.3,.42,-.3)},.22,.1,10),(x,y,z)=>1+.012*noise(x*40,y*40,z*30)),'#fffdf6',{p:[0,.52,0],base:1});
    const R=rng(8);for(let i=0;i<60;i++)K.stick(K.front(-.4+R()*.8,.5+R()*.5),caps(.013,.03,3,6),'#ffffff',{spin:R()*6,mat:'gloss'});
    K.add(box(.42,.34,.47,.04),(x,y)=>mix('#16301f','#2d5138',.5+y),{...G_,p:[0,.3,0]});
    K.face(0,.68,.13,1,'smile');K.add(ball(.07),'#e23350',{...G_,p:[0,1.12,.0]}).add(leaf(),'#4fae47',{...G_,p:[.07,1.18,0],s:[.05,.015,.09],r:[0,1.2,.5]});
    hands(K,'#fffdf6',.55,.4);K.add(puck(.12,.04,.015,24),'#ff8f4d',{...G_,part:'arm',p:[.57,.48,.2]});K.feet('#24452f',.19);return done(K,.19,[.5,.42,.1])},
  goguma(){const K=new Kit();
    K.add(lump(ball(1,48,36),(x,y,z,v)=>{const k=(1-.32*y*y)*(1+.05*noise(x*6,y*7,z*6));v.x*=k;v.z*=k}),(x,y,z)=>{const e=-.28+.13*Math.sin(Math.atan2(x,z)*6)+.05*Math.sin(Math.atan2(x,z)*13);return y>e?mix('#f59a1e','#ffdc6a',.45+.5*noise(x*8,y*8,z*8)+y*.3):mix('#5f1f3d','#a04468',.5+.5*noise(x*9,y*9,z*9))},{...G_,p:[0,.68,0],s:[.45,.6,.42],base:1});
    K.face(0,.72,.145,1.1,'open');for(const [x,z,r] of [[-.14,.05,.5],[.1,-.05,-.4],[0,.12,.1]])K.add(lump(ball(1,16,10),(X,Y,Z,v)=>{v.y*=1;v.x*=1-.3*Y}),'#8c3459',{p:[x*2.6,.37,z*2.8+.05],s:[.13,.16,.05],r:[.5,x*5,r]});
    hands(K,'#8c3459',.48,.5);K.feet('#6b2746',.17);return done(K,.17,[.46,.5,.1])},
  gimbap(){const K=new Kit();
    K.add(puck(.5,.46,.08,52),(x,y,z)=>mix('#10261a','#28523a',.5+.5*noise(x*9,y*9,z*9)),{...G_,p:[0,.62,0]});
    K.add(lump(puck(.43,.5,.05,48),(x,y,z)=>1+.012*noise(x*36,y*36,z*9)),'#fffdf4',{p:[0,.62,0],base:1});
    for(const [x,y,s,c] of [[-.2,.84,.1,'#ff8433'],[0,.92,.1,'#ffd836'],[.2,.84,.1,'#f2708a'],[-.07,.79,.065,'#4fae47'],[.09,.77,.06,'#a8653a']])K.stick(K.front(x,y),puck(1,.5,.2,20),c,{s:[s,s,.08]});
    K.face(0,.55,.155,1.15,'smile');for(const d of [-1,1])K.stick({p:K.front(d*.155,.67).p,n:V(0,0,1)},caps(.018,.1,5,10),'#10261a',{spin:Math.PI/2+d*.35,out:.02});
    hands(K,'#fffdf4',.57,.46,.14,.12);K.add(ring(.1,.035),'#ffd04a',{mat:'metal',part:'arm',p:[.57,.46,.08]});K.feet('#1c3a29',.19,.06,1.15);return done(K,.19,[.5,.5,.1])},
  shrimp(){const K=new Kit();
    K.add(lump(caps(.29,.5,16,44),(x,y,z,v)=>{const k=1+.05*noise(x*16,y*14,z*16)+.03*noise(x*34,y*31,z*37);v.x*=k*(1-.25*smooth(0,.55,y));v.z*=k*(1-.25*smooth(0,.55,y))}),(x,y,z)=>mix('#e0892a','#ffdb86',.5+.5*noise(x*10,y*10,z*10)),{p:[0,.66,0],base:1});
    for(const [x,r] of [[-.12,.5],[.12,-.5],[0,0]])K.add(ball(1,18,12),(a,b)=>mix('#d92d1c','#ff8a5c',.3+b*.5),{...G_,p:[x*1.3,1.33+(r?0:.05),0],s:[.1,.2,.045],r:[0,0,r]});
    K.add(ring(.15,.05),'#e8432f',{...G_,p:[0,1.15,0],r:[1.57,0,0]});
    K.face(0,.62,.13,1.05,'open');hands(K,'#ffcf7a',.41,.48);
    K.add(cyl(.02,.03,1.2,10),'#e3b16c',{part:'arm',p:[.44,.52,.42],r:[1.45,0,0]}).add(lathe([[0,.3],[.05,.12],[.11,0],[0,0]],18),'#ffe08a',{mat:'metal',part:'arm',p:[.44,.58,.98],r:[1.45,0,0]});
    for(const a of [.15,-.15])K.add(box(.34,.09,.03,.012),'#3fa0e8',{part:'tail',p:[-.38,.9+a*.5,-.06],r:[0,.3,a]});K.add(ring(.25,.045),'#3fa0e8',{p:[0,.9,0],r:[1.57,0,0]});K.feet('#e8432f',.14);
    return K.build({tail:[-.25,.9,0],arm:[.41,.5,.1],footL:[-.14,.1,0],footR:[.14,.1,0]})},
  yogurt(){const K=new Kit();
    K.add(lathe([[0,.1],[.3,.1],[.34,.15],[.35,.5],[.31,.56],[.31,.62],[.35,.68],[.34,.86],[.24,1.0],[.24,1.06],[0,1.06]],48),(x,y)=>mix('#f2b98a','#ffe9d2',smooth(.1,.8,y)),{...G_,base:1});
    K.add(cyl(.27,.27,.06,32),'#38b56a',{...G_,p:[0,1.08,0]}).add(box(.13,.045,.04,.015),'#ffffff',{p:[0,1.0,.255]}).add(box(.045,.13,.04,.015),'#ffffff',{p:[0,1.0,.255]});
    K.add(lathe([[.2,0],[.27,0],[.3,.15],[.22,.19],[0,.19]],32),'#ffffff',{p:[0,1.1,0]}).add(box(.15,.05,.04,.015),'#f0344c',{p:[0,1.2,.29]}).add(box(.05,.15,.04,.015),'#f0344c',{p:[0,1.2,.29]});
    K.face(0,.42,.14,1.05,'smile');hands(K,'#ffe3c6',.43,.42);K.add(cyl(.022,.022,.6,10),'#ffffff',{part:'arm',p:[.47,.62,.18]}).add(heartG(.14),'#ff5f86',{...G_,part:'arm',p:[.47,1.0,.18],r:[0,-.3,0]});K.feet('#38b56a',.15);return done(K,.15,[.42,.42,.1])},
  hotteok(){const K=new Kit();
    K.add(lump(puck(.52,.34,.16,52),(x,y,z)=>1+.03*noise(x*7,y*7,z*7)),(x,y,z)=>mix('#f3bb62','#b5651f',.3+.55*noise(x*6,y*6,2)+.5*smooth(.25,.05,Math.abs(Math.hypot(x,y)-.34))),{...G_,p:[0,.64,0],base:1});
    for(const [x,l] of [[-.4,.16],[-.28,.3],[-.14,.14],[.05,.22],[.2,.12],[.36,.26]]){const y=.64+Math.sqrt(.5*.5-x*x)*.92;K.add(caps(.055,l,6,12),'#7a3408',{...G_,p:[x,y-l*.45,.17]}).add(ball(1,16,10),'#9a4a10',{...G_,p:[x,y,.05],s:[.12,.07,.17]})}
    K.face(0,.55,.155,1.15,'open');const R=rng(3);for(let i=0;i<14;i++)K.stick(K.front(-.4+R()*.8,.78+R()*.28),ball(1,8,6),i%2?'#5fa344':'#ffe7b0',{s:[.03,.02,.012],spin:R()*6});
    hands(K,'#e9a94f',.58,.5);K.add(ball(.15),'#8f430d',{...G_,part:'arm',p:[.62,.6,.2]}).add(caps(.04,.18,6,10),'#8f430d',{...G_,part:'arm',p:[.64,.42,.24]});K.feet('#a4581c',.2,.06,1.1);return done(K,.2,[.55,.5,.1])},
  dakkochi(){const K=new Kit(),meat=(y,h,w,sd,base)=>K.add(lump(box(w,h,w*.86,.1,6),(x,y2,z)=>1+.06*noise(x*8+sd,y2*8,z*8)),(x,y2,z)=>mix('#8f3a12','#e58a3a',.5+.6*noise(x*9+sd,y2*9,z*9)),{...G_,p:[0,y,0],r:[0,sd*.2,0],base});
    K.add(cyl(.025,.025,1.55,10),'#e0b06a',{p:[0,.85,0]});meat(.28,.28,.5,1);meat(.66,.48,.66,2.5,1);
    for(const x of [-.14,0,.14])K.add(cyl(.085,.085,.5,16),(a,b)=>mix('#e8f5c8','#58a83f',smooth(-.25,.25,b)),{...G_,p:[x*1.1,.98,0],r:[1.57,0,0]});meat(1.18,.24,.46,4);
    K.face(0,.68,.145,1.08);for(const d of [-1,1])K.stick({p:K.front(d*.145,.8).p,n:V(0,0,1)},caps(.017,.09,5,8),'#401505',{spin:Math.PI/2+d*.3,out:.02});
    sesame(K,16,R=>K.front(-.28+R()*.56,.5+R()*.4));hands(K,'#e58a3a',.47,.52);
    K.add(ring(.42,.035,Math.PI,8,28),'#7a4522',{part:'arm',p:[.5,.55,.16],r:[0,-1.57,-1.57+1.57]}).add(cyl(.018,.018,.75,8),'#e0b06a',{part:'arm',p:[.5,.62,.32],r:[1.57,0,0]});
    K.feet('#7a3312',.16);return done(K,.16,[.47,.52,.1])},
  corn(){const K=new Kit();
    K.add(lump(ball(1,72,44),(x,y,z,v)=>{const a=Math.atan2(x,z),f=smooth(.5,.8,Math.abs(a)+Math.abs(y+.1)*.9);return 1+.055*f*Math.abs(Math.sin(a*8))*Math.abs(Math.sin(y*12))-.02*f}),(x,y,z)=>mix('#f0a80f','#ffe55a',.35+.65*Math.abs(Math.sin(Math.atan2(x,z)*8))*Math.abs(Math.sin(y*12))+.25*(1-smooth(.5,.8,Math.abs(Math.atan2(x,z))+Math.abs(y)))),{...G_,p:[0,.72,0],s:[.38,.6,.36],base:1});
    for(let i=0;i<5;i++){const a=.95+i*1.1;K.add(leaf(),(x,y,z)=>mix('#b7dd6a','#3f9a3a',.5+z*.5),{...G_,p:[Math.sin(a)*.36,.42,Math.cos(a)*.34],s:[.2,.05,.38],q:new T.Quaternion().setFromEuler(new T.Euler(-1.25,a,0,'YXZ'))})}
    for(let i=0;i<9;i++){const a=i*.7;K.add(tube([[0,1.28,0],[Math.sin(a)*.1,1.42,Math.cos(a)*.1],[Math.sin(a)*.24,1.4,Math.cos(a)*.22]],.014,8),'#e9a04a')}
    K.face(0,.7,.135,1.08,'open');hands(K,'#ffdc4a',.45,.48);
    K.add(cyl(.12,.1,.42,24),'#e63b2e',{...G_,part:'arm',p:[.5,.56,.34],r:[1.45,0,0]}).add(ring(.12,.03),'#fff3da',{...G_,part:'arm',p:[.5,.58,.55]});for(const [x,y,z] of [[0,0,0],[.07,.05,-.02],[-.06,.05,.01],[.01,-.06,0]])K.add(ball(.065,12,8),'#fff6d5',{part:'arm',p:[.5+x,.58+y,.58+z]});
    K.feet('#3f9a3a',.15);return done(K,.15,[.44,.5,.1])},
  ramyeon(){const K=new Kit();
    K.add(lathe(bowlP(.56,.62),56),(x,y)=>y>.66?col('#fff1d6'):mix('#b31d16','#f04a32',smooth(.1,.7,y)),{...G_,base:1}).add(cyl(.52,.52,.03,40),'#f08a28',{...G_,p:[0,.68,0]});
    const R=rng(12);for(let i=0;i<15;i++){const a=i*2.4,r=.12+R()*.22,x=Math.cos(a)*r,z=Math.sin(a)*r;const q=[];for(let k=0;k<7;k++){const t=k/6*5;q.push([x+Math.cos(t+a)*.13,.72+R()*.07+i*.008,z+Math.sin(t+a)*.13])}K.add(tube(q,.03,26),i%2?'#ffe07a':'#ffd157',G_)}
    K.add(ball(1,24,16),'#ffffff',{...G_,p:[-.22,.86,.14],s:[.19,.1,.16],r:[.5,0,.2]}).add(ball(1,18,12),'#ffa51f',{...G_,p:[-.21,.9,.2],s:[.1,.07,.09],r:[.5,0,0]});
    K.add(puck(.14,.05,.02,28),'#ffffff',{...G_,p:[.2,.9,.16],r:[-.5,.2,0]}).add(ring(.06,.018,4.6),'#ff6f9a',{...G_,p:[.2,.92,.195],r:[-.5,.2,0]}).add(box(.34,.42,.02,.01),'#173323',{...G_,p:[.1,1.0,-.26],r:[-.25,0,-.15]});
    for(const [x,z] of [[0,.3],[.1,0],[-.06,-.08],[.34,-.02]])K.add(ring(.045,.02,6.3,6,14),'#5fbd4c',{...G_,p:[x,.88,z],r:[1.3,0,0]});
    K.face(0,.45,.155,1.15,'smile');
    hands(K,'#ffd9a0',.58,.45);for(const d of [-.03,.03])K.add(cyl(.018,.024,1.15,10),'#8a3b1c',{...G_,part:'arm',p:[.62+d,.78,.2],r:[.1,0,d*1.5]});K.feet('#a81f18',.2,.06,1.1);return done(K,.2,[.56,.45,.1])},
  bingsu(){const K=new Kit();
    K.add(lathe(bowlP(.5,.36),48),(x,y)=>mix('#4aa7e0','#c9f0ff',smooth(.1,.5,y)),{...G_}).add(lump(ball(1,44,32),(x,y,z)=>1+.05*noise(x*9,y*9,z*9)+.025*noise(x*21,y*21,z*21)),(x,y)=>mix('#cfeaf8','#ffffff',.5+y),{p:[0,.72,0],s:[.45,.44,.43],base:1});
    K.add(drape(s=>{const a=s/.44;return[.45*Math.sin(a),.73+.44*Math.cos(a)]},a=>.36+.07*Math.sin(a*4)+.05*Math.sin(a*7),.05,56,10),(x,y)=>mix('#4d1420','#8c2c3a',smooth(.9,1.2,y)),G_);
    const R=rng(5);for(let i=0;i<16;i++){const a=R()*6.28,r=R()*.22;K.add(ball(1,12,8),'#7a2230',{...G_,p:[Math.cos(a)*r,1.18-r*.35,Math.sin(a)*r],s:[.06,.045,.045],r:[0,a,0]})}
    for(const [x,z,c] of [[-.2,.16,'#fff3f0'],[.22,.12,'#ffc2d4'],[.02,-.24,'#c4e6a0']])K.add(box(.13,.13,.13,.035),c,{...G_,p:[x,1.14,z],r:[.3,x*4,.2]});K.add(ball(.09),'#f0213f',{...G_,p:[0,1.31,.02]}).add(tube([[0,1.38,.02],[.03,1.5,0],[.1,1.56,0]],.014,10),'#4b8a2f');
    K.face(0,.66,.145,1.1,'open');hands(K,'#e9f8ff',.53,.5);K.add(cyl(.022,.028,.75,10),'#dfe5ea',{mat:'metal',part:'arm',p:[.57,.72,.2]}).add(ball(1,18,12),'#dfe5ea',{mat:'metal',part:'arm',p:[.57,1.15,.2],s:[.12,.17,.045]});K.feet('#3f93cf',.18);return done(K,.18,[.52,.5,.1])},
  tanghulu(){const K=new Kit();K.add(cyl(.03,.03,1.7,10),'#e6c084',{p:[0,.95,0]});
    berry(K,0,.5,0,.4,1);berry(K,0,1.02,0,.25);berry(K,0,1.36,0,.18);
    for(const [y,s] of [[.88,.3],[1.24,.2],[1.53,.15]])for(let i=0;i<6;i++){const a=i*1.047;K.add(leaf(),'#57b845',{...G_,p:[Math.sin(a)*s*.45,y,Math.cos(a)*s*.45],s:[s*.2,s*.06,s*.45],r:[.25,a,0]})}
    K.face(0,.5,.14,1.1);for(const d of [-1,1])K.stick({p:K.front(d*.14,.62).p,n:V(0,0,1)},caps(.018,.1,5,8),'#5a0814',{spin:Math.PI/2+d*.4,out:.03});
    hands(K,'#ff6a6a',.48,.46);K.add(cyl(.022,.022,1.1,10),'#e6c084',{part:'arm',p:[.52,.85,.2]});for(let i=0;i<4;i++)K.add(ball(.11-.012*i),['#ffb31f','#ff7a2e','#8fd04a','#b06be0'][i],{...G_,part:'arm',p:[.52,.78+i*.19,.2]});K.feet('#c21830',.16);return done(K,.16,[.48,.46,.1])},
  chicken(){const K=new Kit();
    K.add(lump(ball(1,56,40),(x,y,z,v)=>{const k=(1-.3*smooth(.1,1,y))*(1+.05*noise(x*8,y*8,z*8)+.025*noise(x*19,y*19,z*19));v.x*=k;v.z*=k}),(x,y,z)=>mix('#8f1d08','#f0561f',.5+.6*noise(x*6,y*6,z*6)),{...G_,p:[0,.66,0],s:[.5,.58,.47],base:1});
    K.add(cyl(.085,.1,.4,18),'#fff3df',{...G_,p:[0,1.32,0]});for(const d of [-1,1])K.add(ball(.105),'#fff8ea',{...G_,p:[d*.085,1.55,0]});
    sesame(K,40,R=>K.from(V(R()*2-1,R()*1.3-.2,R()*2-1).normalize(),V(0,.7,0)),7);K.face(0,.74,.15,1.15,'open');for(const d of [-1,1])K.stick({p:K.front(d*.15,.87).p,n:V(0,0,1)},caps(.02,.11,5,8),'#3d0c05',{spin:Math.PI/2+d*.4,out:.02});
    K.add(ring(.47,.06,6.3,10,44),'#2f2440',{...G_,p:[0,.4,0],r:[1.57,0,0],s:[1,.95,1.2]}).add(puck(.16,.06,.02,28),'#ffc52e',{mat:'metal',p:[0,.4,.5]}).add(starG(.09,.02),'#ff4f4f',{...G_,p:[0,.4,.55]});
    hands(K,'#f0561f',.58,.54,.16,.13);K.feet('#a32a0c',.2,.06,1.2);return done(K,.2,[.5,.56,.1])},
  bibim(){const K=new Kit();
    K.add(lathe(bowlP(.6,.56),56),(x,y)=>mix('#a8701c','#ffd76a',smooth(.1,.75,y)),{...G_,base:1}).add(ring(.6,.035,6.3,10,52),'#ffe59a',{...G_,p:[0,.7,0],r:[1.57,0,0]});
    const C=['#ff8433','#5fae3f','#fff3da','#8c5230','#ffd23e','#2f7d3a','#f2ead2'],R=rng(4);for(let s=0;s<7;s++)for(let i=0;i<7;i++){const a=(s+R()*.85)/7*6.283,r=.24+R()*.26;K.add(caps(.03,.16,4,8),C[s],{...G_,p:[Math.sin(a)*r,.74+R()*.1+(.5-r)*.25,Math.cos(a)*r],r:[1.3+R()*.5,a+R()*.6,0]})}
    K.add(lump(ball(1,32,14),(x,y,z,v)=>{const k=1+.08*Math.sin(Math.atan2(x,z)*5);v.x*=k;v.z*=k}),'#ffffff',{...G_,p:[0,.88,0],s:[.3,.07,.3]}).add(ball(1,24,16),'#ffb01f',{...G_,p:[0,.94,.01],s:[.14,.11,.14]}).add(ball(1,16,10),'#d9200f',{...G_,p:[.2,.95,.2],s:[.13,.08,.11]});
    K.face(0,.45,.165,1.2,'open');hands(K,'#ffcf6a',.63,.44,.14,.11);
    K.add(cyl(.03,.036,1.0,12),'#ffe08a',{mat:'metal',part:'arm',p:[.68,.75,.2]}).add(ball(1,20,14),'#ffe08a',{mat:'metal',part:'arm',p:[.68,1.32,.2],s:[.19,.24,.06]});K.feet('#9a6416',.22,.06,1.2);return done(K,.22,[.6,.45,.1])},
  soda(){const K=new Kit();
    K.add(lathe([[0,.1],[.26,.1],[.33,.18],[.33,.98],[.27,1.08],[.27,1.12],[0,1.1]],48),(x,y)=>y<.3||y>.86?mix('#0f8f4d','#3fd07a',y):col('#f5fff8'),{...G_,base:1}).add(ring(.27,.025,6.3,8,36),'#e6edf0',{mat:'metal',p:[0,1.12,0],r:[1.57,0,0]}).add(cyl(.25,.25,.02,32),'#cfd8dd',{mat:'metal',p:[0,1.1,0]});
    K.add(tube([[.1,1.05,0],[.1,1.45,0],[.2,1.6,.04],[.34,1.62,.08]],.035,20),(x,y)=>Math.sin(y*40)>0?col('#ff5a4d'):col('#ffffff'),G_);
    for(const [x,y,z,s] of [[-.1,1.25,.05,.09],[-.2,1.42,0,.06],[.0,1.52,.08,.05],[-.06,1.68,0,.035]])K.add(ball(s,14,10),'#d9f6ff',{mat:'clear',p:[x,y,z]});
    K.add(cyl(.338,.338,.5,48),'#f6fff9',{...G_,p:[0,.55,0],base:1}).add(cyl(.34,.34,.05,48),'#ffd23e',{...G_,p:[0,.3,0]});K.face(0,.55,.135,1.08,'smile');K.add(box(.5,.13,.07,.05),'#1c2b33',{...G_,p:[0,.8,.31]});for(const d of [-1,1])K.add(puck(.085,.07,.02,24),'#5fd6ff',{...G_,p:[d*.12,.8,.34]});
    hands(K,'#3fd07a',.43,.48);K.add(cyl(.05,.06,.9,16),'#2f3b45',{mat:'metal',part:'arm',p:[.47,.56,.5],r:[1.5,0,0]}).add(box(.12,.16,.34,.04),'#0f8f4d',{...G_,part:'arm',p:[.47,.55,.18]}).add(cyl(.035,.035,.26,12),'#5fd6ff',{...G_,part:'arm',p:[.47,.69,.26],r:[1.57,0,0]});K.feet('#0c7a42',.15);return done(K,.15,[.44,.5,.1])},
  samgye(){const K=new Kit();
    K.add(lathe(bowlP(.6,.46),52),(x,y)=>mix('#2c201f','#7a4a3a',smooth(.1,.62,y)),{...G_}).add(ring(.6,.05,6.3,10,48),'#8c5a44',{...G_,p:[0,.6,0],r:[1.57,0,0]});for(const d of [-1,1])K.add(ring(.12,.05),'#4a302b',{...G_,p:[d*.64,.45,0]});
    K.add(lump(ball(1,48,32),(x,y,z,v)=>{const k=1-.16*y;v.x*=k;v.z*=k;return undefined}),(x,y)=>mix('#eebd85','#fff0d6',.5+y*.6),{...G_,p:[0,.9,0],s:[.47,.48,.44],base:1}).add(cyl(.53,.53,.03,40),'#f5dfa6',{...G_,p:[0,.57,0]});
    for(const d of [-1,1])K.add(ball(1,20,14),'#f6d2a0',{...G_,p:[d*.42,.78,.2],s:[.16,.22,.15],r:[0,0,d*.5]});
    K.face(0,.92,.15,1.15,'smile');for(const d of [-1,1])K.stick({p:K.front(d*.15,1.05).p,n:V(0,0,1)},caps(.022,.11,5,8),'#6b4526',{spin:Math.PI/2+d*.35,out:.02});
    K.add(lathe([[.36,0],[.38,.03],[.3,.2],[.14,.3],[0,.33]],36),(x,y)=>mix('#8c1f1a','#e2392b',y*3),{...G_,p:[0,1.24,0]}).add(ring(.37,.04),'#ffc52e',{mat:'metal',p:[0,1.26,0],r:[1.57,0,0]}).add(new T.ConeGeometry(.05,.2,12),'#ffc52e',{mat:'metal',p:[0,1.64,0]}).add(ball(.08),'#c4213a',{...G_,p:[0,1.36,.33]});for(const d of [-1,1])K.add(leaf(),'#4fa83f',{...G_,p:[d*.13,1.64,0],s:[.07,.02,.17],r:[0,d*1.57,0]});
    hands(K,'#fff0d6',.66,.66,.18,.11);K.add(tube([[.7,.25,.26],[.72,.8,.26],[.7,1.3,.26]],.045,16),'#e9c88f',{part:'arm'}).add(lump(ball(1,20,14),(x,y,z)=>1+.1*noise(x*6,y*6,z*6)),'#f2d9a4',{part:'arm',p:[.7,1.42,.26],s:[.12,.22,.11]});for(const [a,b] of [[.16,.3],[-.15,.2],[.05,.34]])K.add(tube([[.7,1.5,.26],[.7+a,1.6,.27],[.7+a*1.6,1.5+b,.26]],.02,10),'#e9c88f',{part:'arm'});
    K.feet('#3a2522',.23,.06,1.25);return done(K,.23,[.62,.66,.1])},
  sinseon(){const K=new Kit();
    K.add(lathe([[0,.14],[.3,.14],[.34,.2],[.22,.3],[.3,.38],[.56,.52],[.62,.78],[.64,.82],[.58,.82],[.54,.74],[0,.74]],56),(x,y)=>mix('#b06a10','#ffd868',smooth(.1,.8,y)),{...G_,base:1}).add(lathe([[.2,.7],[.2,1.0],[.15,1.12],[.16,1.3],[.2,1.34],[.14,1.34],[.12,1.1],[0,1.05]],32),(x,y)=>mix('#c27d18','#ffe08a',smooth(.7,1.3,y)),G_);
    for(const d of [-1,1])K.add(ring(.13,.035),'#ffe08a',{mat:'metal',p:[d*.7,.68,0]});
    const C=['#ff8433','#ffffff','#5fae3f','#ffd23e','#e23350','#8c5230'];for(let i=0;i<18;i++){const a=i/18*6.283;K.add(i%3?box(.15,.07,.24,.03):ball(.085),C[i%6],{...G_,p:[Math.sin(a)*.38,.82,Math.cos(a)*.38],r:[.12,a,0]})}
    for(const [x,z,h,c] of [[0,0,.55,'#ff5a1c'],[.05,.03,.42,'#ff9a1f'],[-.04,.05,.3,'#ffe45c']])K.add(lump(ball(1,18,16),(X,Y,Z,v)=>{const k=1-.75*smooth(-.1,1,Y);v.x*=k;v.z*=k;v.x+=.16*Y*Y}),c,{mat:'glow',p:[x,1.32+h*.5,z],s:[h*.27,h*.6,h*.27]});
    K.face(0,.63,.16,1.12,'open');hands(K,'#ffd868',.68,.5,.16,.1);K.add(cyl(.12,.15,.6,24),'#d99a2b',{...G_,part:'arm',p:[.72,.56,.42],r:[1.4,0,0]}).add(ring(.125,.035),'#ffe08a',{mat:'metal',part:'arm',p:[.72,.61,.72]}).add(ball(.09,14,10),'#ff6a1f',{mat:'glow',part:'arm',p:[.72,.61,.73]});K.feet('#a8651a',.2,.06,1.15);return done(K,.2,[.66,.5,.1])},
  burger(){const K=new Kit(),bun=(x,y)=>mix('#c9711f','#ffc46a',.5+y*.6);
    K.add(ball(1,40,20),bun,{...G_,p:[0,.3,0],s:[.6,.2,.58]}).add(lump(cyl(.62,.62,.07,80),(x,y,z,v)=>{const a=Math.atan2(x,z);if(Math.hypot(x,z)>.3)v.y+=.045*Math.sin(a*13)}),(x,y,z)=>mix('#8fd04a','#3f9a3a',Math.hypot(x,z)),{...G_,p:[0,.47,0]});
    K.add(lump(cyl(.58,.58,.16,48),(x,y,z)=>1+.03*noise(x*14,y*14,z*14)),(x,y,z)=>mix('#3f1a0c','#8c4520',.5+.5*noise(x*12,y*12,z*12)),{...G_,p:[0,.58,0]}).add(box(.92,.05,.92,.02),'#ffc021',{...G_,p:[0,.68,0],r:[0,.78,0]});for(const [a,l] of [[.1,.14],[1.7,.1],[-1.5,.12]])K.add(caps(.06,l,6,10),'#ffc021',{...G_,p:[Math.sin(a)*.59,.62,Math.cos(a)*.57]});
    K.add(cyl(.56,.56,.07,40),'#e8392b',{...G_,p:[0,.74,0]}).add(ball(1,52,32),bun,{...G_,p:[0,.86,0],s:[.63,.52,.6],base:1});sesame(K,44,R=>K.from(V(R()*2-1,.55+R(),R()*2-1).normalize(),V(0,.9,0)),9);
    K.face(0,1.0,.175,1.25,'smile');for(const d of [-1,1])K.stick({p:K.front(d*.175,1.14).p,n:V(0,0,1)},caps(.024,.13,5,8),'#5a2608',{spin:Math.PI/2+d*.4,out:.02});
    for(const [pt,d] of [['arm',1],['body',-1]])K.add(caps(.085,.16,8,14),'#9aa7b3',{mat:'metal',part:pt,p:[d*.68,.66,.05],r:[0,0,d*.6]}).add(box(.3,.3,.32,.09,4),'#e5392b',{...G_,part:pt,p:[d*.82,.5,.2]}).add(box(.32,.07,.34,.03),'#ffd04a',{...G_,part:pt,p:[d*.82,.6,.2]});
    for(const d of [-1,1])K.add(box(.28,.18,.38,.07,4),'#8a97a3',{mat:'metal',part:d<0?'footL':'footR',p:[d*.26,.1,.07]});return done(K,.26,[.66,.66,.05])},
  galbi(){const K=new Kit();
    K.add(lump(box(.98,.86,.66,.2,8),(x,y,z)=>1+.04*noise(x*6,y*6,z*6)),(x,y,z)=>mix('#9a3c18','#e07a3a',.5+.6*noise(x*5,y*7,z*5)),{...G_,p:[0,.66,0],base:1});
    K.add(lump(box(.9,.13,.68,.05,4),(x,y,z)=>1+.04*noise(x*8,y*8,z*8)),'#ffe2c0',{...G_,p:[0,.98,0]});
    for(const d of [-1,1]){K.add(tube([[d*.3,1.0,0],[d*.42,1.3,0],[d*.64,1.52,.02]],.085,16),'#fff3df',G_).add(ball(.11),'#fffaf0',{...G_,p:[d*.6,1.58,.02]}).add(ball(.1),'#fffaf0',{...G_,p:[d*.72,1.5,.02]})}
    for(const x of [-.36,.3])for(const q of [0,.1])K.line([K.front(x+q-.05,.42),K.front(x+q+.03,.9)],.018,'#4a1a0a',{mat:'soft'});for(const z of [-.2,0,.2])for(const d of [-1,1])K.line([.4,.55,.7,.85].map(y=>K.hit(V(d*6,y,z),V(-d,0,0))),.02,'#4a1a0a',{mat:'soft'});
    K.face(0,.66,.17,1.25,'open');for(const d of [-1,1])K.stick({p:K.front(d*.17,.81).p,n:V(0,0,1)},caps(.028,.14,5,8),'#2b0c05',{spin:Math.PI/2+d*.45,out:.03});
    sesame(K,24,R=>K.front(-.4+R()*.8,.3+R()*.65),11);for(let i=0;i<5;i++)K.add(ring(.05,.02,6.3,6,14),'#5fbd4c',{...G_,p:[-.3+i*.15,1.07,.15*(i%2)],r:[1.4,0,0]});
    K.add(box(1.04,.1,.72,.04),'#3a2440',{...G_,p:[0,.3,0]}).add(puck(.11,.06,.02,24),'#ffc52e',{mat:'metal',p:[0,.3,.37]});
    hands(K,'#c9592a',.64,.52,.16,.13);K.add(cyl(.065,.05,1.05,16),'#fff3df',{...G_,part:'arm',p:[.72,.95,.22]});for(const [x,z] of [[-.1,0],[.1,0],[0,.1]])K.add(ball(.14),'#fffaf0',{...G_,part:'arm',p:[.72+x,1.5,.22+z]});K.feet('#5a2210',.24,.06,1.3);return done(K,.24,[.6,.55,.1])},
  cone(){const K=new Kit();
    K.add(lathe([[0,.1],[.16,.1],[.2,.13],[.36,.56],[.42,.58],[.43,.68],[0,.68]],56),(x,y,z)=>{const a=Math.atan2(x,z)*9;return Math.abs(Math.sin(a+y*16))<.22||Math.abs(Math.sin(a-y*16))<.22?col('#b8691f'):col('#f2b860')},{...G_});
    const ic=(x,y)=>mix('#bfe6ff','#ffffff',.5+y*2.5);K.add(ball(1,36,24),'#eef9ff',{...G_,p:[0,.84,0],s:[.44,.3,.43],base:1});for(const [y,r,t] of [[1.08,.24,.14],[1.28,.15,.115],[1.43,.08,.09]])K.add(lump(ring(r,t,6.3,14,40),(X,Y,Z)=>1+.02*Math.sin(Math.atan2(X,Y)*5)),(x,y2,z)=>mix('#cdeaff','#ffffff',.5+z*3),{...G_,p:[0,y,0],r:[-1.45,0,0]});K.add(lump(new T.ConeGeometry(.1,.3,20,6),(x,y,z,v)=>{v.x+=.25*(y+.15)*(y+.15)}),'#ffffff',{...G_,p:[0,1.6,0]});
    K.face(0,.85,.15,1.12,'smile');const R=rng(13);for(let i=0;i<24;i++){const a=R()*6.28,y=1.05+R()*.38,r=.37-(y-1.05)*.62;K.add(caps(.014,.05,3,6),['#ff5f86','#ffd23e','#5fc6ee','#8fd04a'][i%4],{...G_,p:[Math.sin(a)*r,y,Math.cos(a)*r],r:[R()*3,a,R()*3]})}
    K.add(ring(.4,.05),'#7a4fd0',{p:[0,.66,0],r:[1.57,0,0]}).add(starG(.1,.03),'#ffd23e',{mat:'metal',p:[0,.62,.45]});
    hands(K,'#eef9ff',.53,.52);K.add(cyl(.025,.03,.95,10),'#7a4fd0',{...G_,part:'arm',p:[.57,.75,.2]}).add(starG(.2,.06),'#7fe3ff',{mat:'glow',part:'arm',p:[.57,1.34,.2],r:[0,-.3,0]}).add(ring(.24,.02),'#ffd23e',{mat:'metal',part:'arm',p:[.57,1.34,.2],r:[0,-.3,0]});K.feet('#7a4fd0',.15);return done(K,.15,[.52,.52,.1])},
  dragon(){const K=new Kit(),red=(x,y,z)=>mix('#a81408','#ff5a2e',.5+.5*noise(x*5,y*5,z*5)+y*.2);
    const c=new T.CatmullRomCurve3([[0,.95,.22],[0,.62,.3],[0,.36,.08],[.05,.34,-.3],[.28,.5,-.62],[.2,.9,-.82],[-.1,1.2,-.78]].map(p=>V(...p))),n=26;
    for(let i=0;i<=n;i++){const t=i/n,p=c.getPoint(t),r=.33*(1-t*.78);K.add(ball(1,20,14),red,{...G_,p:[p.x,p.y,p.z],s:[r,r,r]});if(i%2===0&&i>3)K.add(leaf(),(x,y,z)=>mix('#f7f3c8','#4fa83f',smooth(-.4,.9,z)),{...G_,p:[p.x,p.y+r*.95,p.z-.02],s:[r*.55,.03,r*.9],r:[-.9,t*2,0]})}
    K.add(ball(1,18,12),'#fff3c0',{p:[0,.55,.44],s:[.2,.3,.2]});
    K.add(lump(ball(1,44,30),(x,y,z)=>1+.02*noise(x*8,y*8,z*8)),red,{...G_,p:[0,1.12,.3],s:[.4,.36,.38],base:1}).add(ball(1,28,18),'#ff7a4a',{...G_,p:[0,.99,.6],s:[.25,.15,.19]});for(const d of [-1,1])K.add(ball(.03,10,8),'#5a0c06',{p:[d*.09,1.07,.75]});
    const M=[[-.3,-1],[.3,1]];for(let i=0;i<13;i++){const a=i/13*6.283;K.add(lump(ball(1,18,10),(x,y,z,v)=>{v.y+=.35*z*z+.12*Math.sin(x*9);v.x*=1+.25*z}),(x,y,z)=>mix('#fffbe0',i%3?'#58ad42':'#e2452b',smooth(-.2,1,z)),{...G_,p:[Math.sin(a)*.36,1.12+Math.cos(a)*.34,.1],s:[.17,.035,.3],q:new T.Quaternion().setFromUnitVectors(V(0,0,1),V(Math.sin(a),Math.cos(a),-.45).normalize())})}
    for(const d of [-1,1]){K.add(tube([[d*.16,1.4,.25],[d*.24,1.62,.18],[d*.4,1.74,.08]],.055,16),'#3f9a3a',G_).add(new T.ConeGeometry(.055,.16,12),'#3f9a3a',{...G_,p:[d*.45,1.79,.05],r:[-.3,0,-d*.95]});K.add(tube([[d*.2,1.0,.66],[d*.42,.94,.74],[d*.58,1.06,.72],[d*.72,.98,.68]],.02,18),'#ffd23e',G_);
      const h=K.front(d*.16,1.2);K.stick(h,ball(),'#fff8dc',{s:[.1,.115,.05]}).stick(h,ball(),'#2a0d12',{s:[.055,.075,.03],out:.035}).stick({p:h.p.clone().add(V(.02,.035,0)),n:h.n},ball(1,10,8),'#ffffff',{s:.024,out:.065,mat:'glow'}).stick({p:h.p.clone().add(V(0,.1,0)),n:h.n},caps(.032,.16,6,10),'#7a0d06',{spin:Math.PI/2+d*.4,out:.04});
      K.add(new T.ConeGeometry(.03,.09,10),'#ffffff',{...G_,p:[d*.13,.87,.72],r:[3.14,0,0]})}
    hands(K,'#ff5a2e',.42,.62,.42,.1);K.add(ball(.15,24,18),'#ffd75a',{mat:'glow',part:'arm',p:[.5,.78,.5]}).add(ball(.19,20,14),'#fff3b0',{mat:'clear',part:'arm',p:[.5,.78,.5]});K.feet('#8c1208',.22,.16,1.2);
    const o=done(K,.22,[.42,.62,.4]);return o},
  tiger(){const K=new Kit(),fur=(x,y,z)=>mix('#d9a04a','#ffe3a6',.55+.55*noise(x*8,y*8,z*8)),st=(x,y,z)=>mix('#d9a04a','#ffe3a6',.55+.55*noise(x*8,y*8,z*8));
    K.add(lump(box(.74,.62,.9,.16,7),(x,y,z)=>1+.012*noise(x*26,y*26,z*26)),fur,{p:[0,.55,-.28],base:1});
    K.add(lump(box(.96,.8,.66,.2,8),(x,y,z)=>1+.012*noise(x*26,y*26,z*26)),fur,{p:[0,.84,.32],base:1});
    const B={mat:'soft'},side=(d,y,z)=>K.hit(V(d*6,y,z),V(-d,0,0)),top=(x,z)=>K.hit(V(x,6,z),V(0,-1,0));
    K.line([K.front(0,1.02),K.front(0,1.1),K.front(0,1.17)],.028,'#6b3a17',B);for(const d of [-1,1]){K.line([K.front(d*.1,1.06),K.front(d*.11,1.17)],.024,'#6b3a17',B);for(const y of [.72,.84])K.line([K.front(d*.43,y+.01),K.front(d*.36,y),K.front(d*.31,y-.02)],.024,'#6b3a17',B);
      for(const z of [.12,.3,.48])K.line([side(d,1.12,z),side(d,1.0,z+.02),side(d,.86,z)],.03,'#6b3a17',B);for(const z of [-.16,-.34,-.52])K.line([side(d,.78,z),side(d,.62,z+.03),side(d,.46,z)],.032,'#6b3a17',B)}
    for(const z of [.12,.3,.48])K.line([-.28,-.1,.1,.28].map(x=>top(x,z)),.03,'#6b3a17',B);
    for(const d of [-1,1])K.add(ball(1,20,14),'#e0a850',{p:[d*.34,1.28,.25],s:[.16,.17,.09]}).add(ball(1,16,10),'#ff9f9a',{p:[d*.34,1.28,.32],s:[.09,.1,.04]});
    for(const d of [-1,1])K.stick(K.front(d*.085,.7),ball(),'#fff8e6',{mat:'soft',s:[.13,.1,.07]});K.stick(K.front(0,.77),ball(),'#5a2416',{s:[.065,.045,.05],out:.05});
    for(const d of [-1,1]){const h=K.front(d*.23,.9);K.stick(h,ball(),'#ffd23e',{s:[.1,.11,.04]}).stick(h,ball(),'#1f0f0a',{s:[.06,.085,.03],out:.025}).stick({p:h.p.clone().add(V(.02,.035,0)),n:h.n},ball(1,10,8),'#ffffff',{s:.026,out:.055,mat:'glow'}).stick({p:h.p.clone().add(V(0,.13,0)),n:h.n},caps(.03,.15,6,10),'#5a2c10',{spin:Math.PI/2+d*.35,out:.03});
      for(const y of [-.02,.05])K.add(cyl(.008,.008,.3,6),'#fff8e6',{p:[d*.4,.68+y,.7],r:[0,d*.3,1.57+d*y*4]});K.add(new T.ConeGeometry(.032,.1,10),'#ffffff',{...G_,p:[d*.1,.57,.73],r:[3.14,0,0]})}
    K.add(ring(.37,.07,6.3,10,40),'#d92a2a',{p:[0,.5,.14],r:[.5,0,0],s:[1.05,.95,1]}).add(ball(.11),'#ffc52e',{mat:'metal',p:[0,.36,.55]});
    K.add(tube([[0,.6,-.7],[.05,.7,-.98],[.1,1.05,-1.08],[0,1.35,-.95],[-.08,1.45,-.8]],.085,30),(x,y,z)=>Math.sin(y*22)>.3?col('#6b3a17'):col('#eec06c'),{part:'tail'});
    for(const [n,x,z] of [['footL',-.27,.38],['footR',.27,.38],['footL2',.25,-.58],['footR2',-.25,-.58]])K.add(ball(),'#ffe3a6',{part:n,p:[x,.14,z],s:[.17,.15,.2]});
    return K.build({tail:[0,.6,-.7],footL:[-.27,.1,.38],footR:[.27,.1,.38],footL2:[.25,.1,-.58],footR2:[-.25,.1,-.58]})},
  phoenix(){const K=new Kit(),y0=.95,flame=(x,y,z)=>mix('#ff3d12','#ffe45c',smooth(.9,-.9,z));
    K.add(lump(ball(1,44,32),(x,y,z)=>1+.035*noise(x*13,y*13,z*13)),(x,y,z)=>mix('#d97a12','#ffe070',.55+.5*noise(x*8,y*8,z*8)+y*.2),{...G_,p:[0,y0,0],s:[.42,.46,.46],base:1}).add(ball(1,24,16),'#fff3c0',{...G_,p:[0,y0-.13,.14],s:[.31,.31,.35],base:1});
    K.face(0,y0+.1,.145,1.1,'x');K.targets.length=1;K.add(new T.ConeGeometry(.095,.2,20),'#ff7a1a',{...G_,p:[0,y0-.0,.56],r:[1.75,0,0],s:[1,1,.75]});
    for(const [x,r,l] of [[0,0,.34],[-.11,.45,.26],[.11,-.45,.26]])K.add(lump(ball(1,16,14),(X,Y,Z,v)=>{const k=1-.7*smooth(0,1,Y);v.x*=k;v.z*=k}),(X,Y)=>mix('#ff3d12','#ffe45c',.4+Y*.6),{mat:'glow',p:[x*1.3,y0+.5+l*.4,0],s:[.08,l,.06],r:[0,0,r]});
    for(const d of [-1,1]){const pt=d>0?'wingR':'wingL';for(let i=0;i<7;i++){const a=.95-i*.3,l=.62-.045*Math.abs(i-2);K.add(leaf(),(x,y,z)=>mix('#ffdc5a',i%2?'#ff5a1c':'#f09a1a',smooth(-.5,1,z)),{...G_,part:pt,p:[d*(.38+Math.cos(a)*l*.62),y0+.1+Math.sin(a)*l*.62,-.1-i*.015],s:[.11,.03,l*.62],q:new T.Quaternion().setFromUnitVectors(V(0,0,1),V(d*Math.cos(a),Math.sin(a),-.15).normalize())})}K.add(ball(.15),'#ffcf4a',{...G_,part:pt,p:[d*.42,y0+.1,-.06]})}
    for(let i=-2;i<=2;i++){K.add(tube([[i*.06,y0-.2,-.35],[i*.18,y0-.35,-.75],[i*.3,y0-.1,-1.1],[i*.36,y0+.25,-1.2]],.045,22),(x,y,z)=>mix('#ffd23e','#ff3d12',smooth(-.4,-1.15,z)),{...G_,part:'tail'}).add(ball(.1,16,12),i%2?'#ff5a8a':'#ffe45c',{mat:'glow',part:'tail',p:[i*.36,y0+.3,-1.2]})}
    for(const d of [-1,1])K.add(tube([[d*.13,y0-.42,.05],[d*.15,y0-.6,.07]],.03,8),'#ff7a1a',G_).add(ball(1,14,10),'#ff7a1a',{...G_,p:[d*.15,y0-.63,.11],s:[.08,.04,.12]});
    return K.build({wingL:[-.36,y0+.1,-.06],wingR:[.36,y0+.1,-.06],tail:[0,y0-.2,-.3]})}
});
