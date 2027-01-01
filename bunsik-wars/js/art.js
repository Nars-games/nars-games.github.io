'use strict';
/* 3D 캐릭터 조각실. 모든 캐릭터는 +z를 보고 서 있고, 발밑이 y=0 */
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),col=h=>new T.Color(h);
const mix=(a,b,t)=>col(a).lerp(col(b),Math.max(0,Math.min(1,t)));
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const noise=(x,y,z)=>(Math.sin(x*1.7+y*2.3)+Math.sin(y*2.9-z*1.9+1.3)+Math.sin(z*2.6+x*2.1+4.1))/3;
function rng(s){return()=>{s=s*16807%2147483647;return s/2147483647}}

const MAT={
  soft: new T.MeshStandardMaterial({vertexColors:true,roughness:.62}),
  gloss:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.28,clearcoat:.8,clearcoatRoughness:.18}),
  clear:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.1,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}),
  glass:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.04,clearcoat:1,transparent:true,opacity:.2,depthWrite:false}),
  glow: new T.MeshBasicMaterial({vertexColors:true}),
  metal:new T.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.85})
};
// 그림자는 단순한 타원체가 대신 드리운다(휴대폰 성능용)
const FROST=new T.MeshPhysicalMaterial({color:'#8fd8ff',emissive:'#3aa0e0',emissiveIntensity:.35,roughness:.12,clearcoat:1});
const PROXY=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),proxyGeo=new T.SphereGeometry(1,14,10);
const FLASH=new T.MeshStandardMaterial({color:'#ffffff',emissive:'#ff9a7a',emissiveIntensity:.75,roughness:.6});

/* 도형 도우미 */
const ball=(r=1,w=18,h=12)=>new T.SphereGeometry(r,w,h);
const caps=(r,l,a=8,b=24)=>new T.CapsuleGeometry(r,l,a,b);
const cyl=(a,b,h,s=28)=>new T.CylinderGeometry(a,b,h,s);
const ring=(r,t,arc=6.2832,a=8,b=24)=>new T.TorusGeometry(r,t,a,b,arc);
const box=(x,y,z,r=.05,s=2)=>new T.RoundedBoxGeometry(x,y,z,s,r);
const tube=(pts,r,n=40,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed),n,r,r>.1?14:7,closed);
const lathe=(pts,s=40)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),s);
function lump(g,f){ // 표면을 울퉁불퉁하게
  g.deleteAttribute('uv');g.deleteAttribute('normal');g=T.mergeVertices(g,1e-4);const p=g.attributes.position,v=V(0,0,0);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const o=f(v.x,v.y,v.z,v);if(typeof o==='number')v.multiplyScalar(o);p.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();return g;
}
// 위에서 흘러내리는 소스. prof(s): 꼭대기에서 잰 거리 → [반지름, 높이], edge(각도): 흘러내린 길이
function drape(prof,edge,thick=.04,seg=56,rows=12){
  const pos=[],idx=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<seg;i++){
    const a=i/seg*Math.PI*2,t=j/rows,s=t*edge(a),[r,y]=prof(s),[r2,y2]=prof(s+.01),l=Math.hypot(r2-r,y2-y)||1;
    const o=thick*Math.sqrt(Math.max(0,1-t**8))-(j===rows?.015:0),R=r-(y2-y)/l*o,Y=y+(r2-r)/l*o;
    pos.push(Math.sin(a)*R,Y,Math.cos(a)*R);
    if(j<rows){const k=j*seg+i,n=j*seg+(i+1)%seg;idx.push(k,k+seg,n,n,k+seg,n+seg)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
const capProf=(r,l,cy)=>s=>{const q=r*Math.PI/2;if(s<q)return[r*Math.sin(s/r),cy+l/2+r*Math.cos(s/r)];return[r,cy+l/2-(s-q)]};

/* 부품을 모아 재질별로 한 덩어리로 합치는 상자 */
class Kit{
  constructor(){this.parts={};this.targets=[]}
  add(g,color,o={}){
    const {mat='soft',p=[0,0,0],r=[0,0,0],s=1,part='body',q,ao=0}=o;
    g=g.index?g.toNonIndexed():g.clone();g.deleteAttribute('uv');
    const sc=Array.isArray(s)?V(...s):V(s,s,s),m=new T.Matrix4().compose(V(...p),q||new T.Quaternion().setFromEuler(new T.Euler(...r)),sc);
    const P0=g.attributes.position,c=[],tmp=new T.Color(),fixed=typeof color!=='function'&&col(color);
    const loc=fixed?null:P0.clone();g.applyMatrix4(m);const P=g.attributes.position;
    for(let i=0;i<P.count;i++){tmp.copy(fixed||color(loc.getX(i),loc.getY(i),loc.getZ(i)));if(ao)tmp.multiplyScalar(1-ao*(1-smooth(0,.55,P.getY(i))));c.push(tmp.r,tmp.g,tmp.b)}
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    const pt=this.parts[part]||(this.parts[part]={});(pt[mat]||(pt[mat]=[])).push(g);
    if(o.base)this.targets.push(new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide})));
    return this;
  }
  hit(o,d){const h=new T.Raycaster(o,d.clone().normalize()).intersectObjects(this.targets)[0];if(!h)return{miss:true,p:o.clone(),n:d.clone().negate()};const n=h.face.normal.clone();if(n.dot(d)>0)n.negate();return{p:h.point,n}}
  front(x,y){return this.hit(V(x,y,6),V(0,0,-1))}
  around(a,y){return this.hit(V(Math.sin(a)*6,y,Math.cos(a)*6),V(-Math.sin(a),0,-Math.cos(a)))}
  from(v,c){return this.hit(c.clone().addScaledVector(v,6),v.clone().negate())}
  stick(h,g,color,o={}){if(h.miss)return this;const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),h.n);if(o.spin)q.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),o.spin));
    const p=h.p.clone().addScaledVector(h.n,o.out||0);return this.add(g,color,{mat:'gloss',...o,p:[p.x,p.y,p.z],q})}
  line(pts,r,color,o={}){pts=pts.filter(h=>!h.miss);if(pts.length<2)return this;const c=pts.map(h=>{const v=h.p.clone().addScaledVector(h.n,(o.out||0));return[v.x,v.y,v.z]});
    this.add(tube(c,r,Math.min(90,pts.length*3)),color,{mat:'gloss',...o});for(const e of [c[0],c[c.length-1]])this.add(ball(r,10,8),color,{mat:'gloss',...o,p:e});return this}
  feet(color,gap=.17,z=.06,s=1){for(const [n,d] of [['footL',-1],['footR',1]])this.add(ball(1,20,14),color,{mat:'gloss',part:n,p:[d*gap,.095*s,z],s:[.125*s,.095*s,.165*s]});return this}
  face(x,y,sp,k=1,mouth='smile'){ // 아군 얼굴
    for(const d of [-1,1]){
      const h=this.front(x+d*sp,y);
      this.stick(h,ball(),'#2a1512',{s:[.07*k,.095*k,.035*k]});
      this.stick(this.front(x+d*sp+.022*k,y+.036*k),ball(1,12,10),'#ffffff',{s:.027*k,out:.03*k,mat:'glow'});
      this.stick(this.front(x+d*sp-.022*k,y-.036*k),ball(1,10,8),'#ffffff',{s:.013*k,out:.031*k,mat:'glow'});
      this.stick(this.front(x+d*(sp+.115*k),y-.095*k),ball(),'#ff8f86',{s:[.065*k,.042*k,.014*k],mat:'soft'});
    }
    if(mouth==='open'){const sh=new T.Shape();sh.moveTo(-.06*k,0);sh.quadraticCurveTo(0,.012*k,.06*k,0);sh.bezierCurveTo(.055*k,-.1*k,-.055*k,-.1*k,-.06*k,0);
      const h=this.front(x,y-.065*k);this.stick(h,new T.ExtrudeGeometry(sh,{depth:.012,bevelSize:.008,bevelThickness:.008,bevelSegments:3,curveSegments:14}),'#7c1d1a',{out:-.002});
      this.stick(this.front(x,y-.115*k),ball(),'#ff7f78',{s:[.032*k,.02*k,.012*k],out:.014})}
    else this.line([-2,-1,0,1,2].map(i=>this.front(x+i*.024*k,y-.1*k+i*i*.008*k)),.0115*k,'#4a211a',{out:.004});
    return this;
  }
  mad(x,y,sp,k=1,lid='#4c6b35',teeth=2){ // 적군 얼굴
    for(const d of [-1,1]){
      const h=this.front(x+d*sp,y);
      this.stick(h,ball(),'#fff8dc',{s:[.115*k,.125*k,.06*k]});
      this.stick(h,ball(),'#2b1023',{s:[.055*k,.065*k,.03*k],out:.045*k});
      this.stick({p:h.p.clone().add(V(.02*k,.03*k,0)),n:h.n},ball(1,10,8),'#ffffff',{s:.02*k,out:.075*k,mat:'glow'});
      this.stick({p:h.p.clone().add(V(0,.1*k,0)),n:h.n},caps(.036*k,.19*k,6,12),lid,{spin:Math.PI/2+d*.42,out:.06*k,mat:'soft'});
    }
    const m=[-3,-2,-1,0,1,2,3].map(i=>this.front(x+i*.032*k,y-.21*k-i*i*.0065*k));this.line(m,.018*k,'#3a1426',{out:.006});
    for(let i=0;i<teeth;i++){const e=this.front(x+(i?1:-1)*.06*k,y-.225*k);this.stick({p:e.p,n:e.n},new T.ConeGeometry(.026*k,.065*k,10),'#fffdf0',{out:.02*k,spin:Math.PI})}
    return this;
  }
  build(pivots={}){ // 부품별 메쉬 묶음
    const root=new T.Group(),body=new T.Group();root.add(body);root.userData.p={};
    for(const [name,mats] of Object.entries(this.parts)){
      const g=new T.Group(),pv=pivots[name]||[0,0,0];g.position.set(...pv);g.name=name;
      for(const [m,list] of Object.entries(mats)){const geo=T.mergeGeometries(list);geo.translate(-pv[0],-pv[1],-pv[2]);const me=new T.Mesh(geo,MAT[m]);me.castShadow=m!=='clear'&&m!=='glass'&&m!=='glow';me.receiveShadow=me.castShadow;me.userData.m=MAT[m];g.add(me)}
      (/^foot/.test(name)?root:body).add(g);
    }
    body.name='torso';const bb=new T.Box3();for(const m of this.targets)bb.expandByObject(m);root.userData.bb=[...bb.min.toArray(),...bb.max.toArray()];return root;
  }
}
const SESAME='#fff2cf';
function sesame(K,n,f,seed=5,c=SESAME){const R=rng(seed);for(let i=0;i<n;i++){const h=f(R);K.stick(h,ball(1,8,6),c,{s:[.016,.028,.01],spin:R()*6,out:.004})}}
function fib(n,f){for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,r=Math.sqrt(1-y*y);f(V(Math.cos(a)*r,y,Math.sin(a)*r),i)}}

const MODEL={
  tteok(){
    const K=new Kit(),r=.36,l=.36,cy=.66;
    K.add(caps(r,l,10,32),(x,y)=>mix('#f6dcc6','#fffaf2',smooth(-.5,0,y)),{mat:'gloss',p:[0,cy,0],base:1});
    const sauce=drape(capProf(r,l,cy),a=>.62+.085*Math.sin(a*3+.5)+.06*Math.sin(a*5+2)+.05*Math.sin(a*8),.042);
    K.add(sauce,(x,y)=>mix('#d3200f','#ff4a22',smooth(.75,1.25,y)),{mat:'gloss'});
    K.face(0,.64,.145,1.08,'open');K.targets.push(new T.Mesh(sauce,new T.MeshBasicMaterial({side:2})));
    sesame(K,22,R=>K.from(V(R()*2-1,.9+R(),R()*2-1).normalize(),V(0,.85,0)));
    for(const [x,z,a] of [[-.1,.1,.3],[.12,.04,1.2],[-.02,-.12,2]]){K.add(ring(.062,.024,6.3,8,18),'#57b845',{mat:'gloss',p:[x,1.235,z],r:[1.45,a*.2,a]});K.add(ring(.03,.012,6.3,6,14),'#c6ec9c',{p:[x,1.24,z],r:[1.45,a*.2,a]})}
    K.feet('#e8452a',.15);
    K.add(ball(.085),'#fff3e6',{mat:'gloss',part:'arm',p:[.44,.5,.12]}).add(ball(.085),'#fff3e6',{mat:'gloss',p:[-.4,.5,.14]});
    K.add(cyl(.022,.022,1.15,10),'#e3b16c',{part:'arm',p:[.46,.72,.17]}).add(new T.ConeGeometry(.022,.09,10),'#c98d48',{part:'arm',p:[.46,1.34,.17]});
    const f=new T.Shape();f.moveTo(0,0);f.lineTo(.3,-.11);f.lineTo(0,-.22);
    K.add(new T.ExtrudeGeometry(f,{depth:.012,bevelSize:.012,bevelThickness:.008}),'#ffcb2e',{part:'arm',p:[.47,1.24,.165],r:[0,-.9,0]});
    return K.build({arm:[.44,.5,.12],footL:[-.15,.1,0],footR:[.15,.1,0]});
  },
  mandu(){
    const K=new Kit();
    const g=lump(ball(1,80,30),(x,y,z,v)=>{const a=Math.atan2(x,z),t=smooth(.15,.95,y),tw=a*11+y*5;const k=1+.055*Math.sin(tw)*t*(1-smooth(.93,1,y));v.x*=k*(1-.1*smooth(.6,1,y));v.z*=k*(1-.1*smooth(.6,1,y));if(y<-.55)v.y=-.55+(y+.55)*.35;v.y+=.16*smooth(.82,1,y)});
    K.add(g,(x,y,z)=>{const t=smooth(.1,.9,y),c=mix('#ecb365','#fff3da',smooth(-.72,-.25,y));return c.multiplyScalar(1-.13*t*(.5-.5*Math.sin(Math.atan2(x,z)*11+y*5)))},{mat:'gloss',p:[0,.58,0],s:[.62,.58,.58],base:1});
    K.add(lump(ball(1,32,20),(x,y,z)=>1+.13*Math.sin(Math.atan2(x,z)*6+y*5)),'#fff0d2',{mat:'gloss',p:[0,1.25,0],s:[.13,.1,.13]});
    K.face(0,.58,.19,1.25);K.feet('#d98b3a',.24,.1,1.15);
    K.add(ball(.1),'#fff0d2',{mat:'gloss',p:[-.62,.5,.15]});
    // 대나무 찜기 뚜껑 방패
    const P=[.6,.5,.42],o={part:'arm',r:[Math.PI/2,0,0]};
    K.add(cyl(.34,.36,.07,40),(x,y,z)=>mix('#d9a55a','#f0cb86',Math.round(x*16)%2?0:1),{...o,p:P});K.add(ring(.35,.045,6.3,10,40),'#b87935',{part:'arm',p:P});
    for(const a of [0,1.571])K.add(box(.62,.055,.03,.012,2),'#b87935',{part:'arm',p:[P[0],P[1],P[2]+.045],r:[0,0,a+.78]});K.add(ball(.06),'#e0453a',{mat:'gloss',part:'arm',p:[P[0],P[1],P[2]+.07]});
    return K.build({arm:[.5,.5,.1],footL:[-.24,.1,0],footR:[.24,.1,0]});
  },
  bung(){
    const K=new Kit(),N=44,M=28,pos=[],idx=[];
    const H=u=>.43*Math.sqrt(Math.max(0,1-((u-.63)/.37)**2))*(u>.63?1:0)+(u<=.63?.09+.34*smooth(.17,.63,u)+.27*(1-smooth(0,.24,u)):0);
    for(let i=0;i<=N;i++){const u=i/N,h=i===0?.02:Math.max(.001,H(u)),d=(i===0?.01:.045+.2*smooth(.1,.55,u))*(u>.63?Math.sqrt(Math.max(0,1-((u-.63)/.37)**2)):1);
      for(let j=0;j<M;j++){const a=j/M*6.2832,cs=Math.cos(a),sn=Math.sin(a),f=(v,e)=>Math.sign(v)*Math.abs(v)**e;
        pos.push(-.78+1.45*u-.2*(1-smooth(0,.2,u))*(Math.abs(cs)-.35),h*f(cs,.9),d*f(sn,.7));if(i<N){const k=i*M+j,n=i*M+(j+1)%M;idx.push(k,n,k+M,n,n+M,k+M)}}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const paint=(x,y,z)=>mix('#b5601d','#f5b455',smooth(.02,.19,Math.abs(z))*.85+.2*noise(x*5,y*5,z));
    K.add(g,paint,{mat:'gloss',p:[0,.62,0],base:1});
    for(const sgn of [1,-1]){const F=(x,y)=>K.hit(V(x,y,6*sgn),V(0,0,-sgn));
      K.line([-.3,-.18,0,.18,.3].map(y=>F(.2-.16*Math.cos(y*4)+.1,.62+y)),.021,'#c9762a',{mat:'soft'});
      for(const [x,y] of [[.02,.17],[.02,-.02],[.02,-.2],[-.15,.1],[-.15,-.1],[-.3,0]])K.line([-1,-.6,0,.6,1].map(t=>F(x-.075*Math.cos(t*1.5),.62+y+t*.085)),.016,'#cf7d2e',{mat:'soft'});
      for(const y of [-.16,0,.16])K.line([F(-.6,.62+y*.7),F(-.8,.62+y*1.5)],.016,'#b5651f',{mat:'soft'});
    }
    K.face(.42,.68,.115,1,'open');
    K.add(ball(),'#4a1c1c',{mat:'gloss',p:[.03,1.06,0],s:[.15,.07,.1]}).add(ball(),'#632626',{mat:'gloss',p:[.1,1.1,.03],s:[.07,.05,.06]});
    // 빨간 스카프
    K.add(tube([[.12,1.02,0],[.12,.97,.13],[.12,.8,.235],[.12,.6,.265],[.12,.4,.235],[.12,.25,.13],[.12,.2,0],[.12,.25,-.13],[.12,.4,-.235],[.12,.6,-.265],[.12,.8,-.235],[.12,.97,-.13]],.045,60,true),'#e63b2e',{mat:'soft'});
    for(const [y,l,c] of [[.1,.5,'#f0483a'],[-.02,.4,'#cf2d22']])K.add(tube([[.1,.86,.25],[-.12,.9+y*.5,.33],[-.1-l*.6,.84+y,.31],[-.1-l,.9+y,.34]],.06,24),c,{part:'tail',s:[1,1,1]});
    K.add(ball(.075),'#ff6a55',{mat:'gloss',p:[.09,.86,.26]});
    K.feet('#c9702a',.15,.02);
    const o=K.build({tail:[.05,.86,.24],footL:[-.15,.1,0],footR:[.15,.1,0]});o.userData.yaw=.28;return o;
  },
  eomuk(){
    const K=new Kit();
    K.add(lathe([[0,.1],[.3,.1],[.33,.13],[.43,.72],[.46,.74],[.47,.77],[.44,.79],[.41,.76],[.38,.6],[0,.6]],64),(x,y,z)=>y>.73?col('#fffaf0'):col(Math.sin(Math.atan2(x,z)*9+1.57)>.0?'#ffffff':'#ef4634'),{mat:'gloss',base:1});
    K.add(cyl(.405,.405,.02,40),'#e9a341',{mat:'gloss',p:[0,.71,0]});
    K.stick(K.front(0,.43),ball(1,32,24),'#fff8ea',{s:[.33,.235,.05],mat:'soft'});K.targets.push(K.targets[0]);
    { const e=new T.Mesh(ball(1,32,24),new T.MeshBasicMaterial({side:2}));const h=K.front(0,.43);e.position.copy(h.p);e.quaternion.setFromUnitVectors(V(0,0,1),h.n);e.scale.set(.33,.235,.05);e.updateMatrixWorld();K.targets.push(e)}
    K.face(0,.46,.135,1.05);
    const sk=(x,z,rx,rz,n,s)=>{const m=new T.Matrix4().compose(V(x,.66,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),V(s,s,s)),A=(g,c,o)=>{const q=new T.Matrix4().compose(V(...(o.p||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),V(1,1,1));g=g.clone().applyMatrix4(m.clone().multiply(q));K.add(g,c,{mat:o.mat||'gloss'})};
      const toast=(px,py)=>mix('#f2c67c','#c9853a',smooth(.1,.2,Math.abs(px))*.65);
      const pts=[];for(let i=0;i<n;i++){const d=i%2?1:-1;pts.push([-.17*d,.1+i*.135,0],[0,.1+i*.135+.01,0],[.17*d,.1+i*.135,0])}
      const c=new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',.55),N=44,pos=[],idx=[],M=14;
      for(let i=0;i<=N;i++){const p=c.getPoint(i/N),t=c.getTangent(i/N),nx=-t.y,ny=t.x,e=i===0||i===N?.3:1;for(let j=0;j<M;j++){const a=j/M*6.2832,f=(v,k)=>Math.sign(v)*Math.abs(v)**k,u=f(Math.cos(a),.6)*.05*e,w=f(Math.sin(a),.45)*.17;pos.push(p.x+nx*u,p.y+ny*u,w);if(i<N){const k=i*M+j,q=i*M+(j+1)%M;idx.push(k,q,k+M,q,q+M,k+M)}}}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
      const k0=g.toNonIndexed(),pp=k0.attributes.position;A(k0,'#efbb6d',{});
      A(cyl(.022,.022,n*.135+.42,10),'#d9a868',{p:[0,n*.07+.12,0],mat:'soft'});A(ball(.03,12,10),'#d9a868',{p:[0,n*.135+.33,0],mat:'soft'})};
    sk(-.17,.1,.1,.16,3,1);sk(.19,.06,.04,-.2,3,1);sk(0,-.14,-.1,0,4,1);
    for(const [x,z] of [[.02,.26],[-.28,.12],[.28,.2]])K.add(ring(.045,.02,6.3,8,16),'#5fbd4c',{mat:'gloss',p:[x,.735,z],r:[1.5,0,0]});
    K.feet('#e0453a',.17);K.add(ball(.08),'#fff3dc',{mat:'gloss',p:[-.45,.42,.1]}).add(ball(.08),'#fff3dc',{mat:'gloss',part:'arm',p:[.45,.42,.12]});
    // 국자
    K.add(tube([[.48,.3,.16],[.5,.7,.2],[.52,1.0,.24]],.024,20),'#cfd6dd',{mat:'metal',part:'arm'}).add(lathe([[0,-.12],[.08,-.1],[.13,-.03],[.14,.02],[.12,.02],[.1,-.03],[0,-.06]],24),'#dfe5ea',{mat:'metal',part:'arm',p:[.52,1.06,.32]}).add(cyl(.115,.115,.01,20),'#f0a63c',{mat:'gloss',part:'arm',p:[.52,1.07,.32]});
    return K.build({arm:[.45,.42,.12],footL:[-.17,.1,0],footR:[.17,.1,0]});
  },
  hotdog(){
    const K=new Kit(),r=.33,l=.42,cy=.68;
    const g=lump(caps(r,l,16,44),(x,y,z)=>1+.022*noise(x*19,y*17,z*19)+.016*noise(x*37,y*33,z*41));
    K.add(g,(x,y,z)=>mix('#a8551a','#eda23f',.55+.4*noise(x*9,y*8,z*9)+.3*smooth(-.5,.5,y)),{p:[0,cy,0],base:1});
    const zig=(off,c,rad)=>{const p=[];for(let i=0;i<=32;i++){const t=i/32;p.push(K.front((Math.abs((t*2.6+.25)%1-.5)*4-1)*.23+off,1.17-t*.36))}K.line(p,rad,c,{out:.012})};
    zig(0,'#dd2413',.034);zig(.015,'#ffc933',.022);
    K.face(0,.66,.14,1.08,'smile');for(const d of [-1,1])K.stick({p:K.front(d*.14,.775).p,n:V(0,0,1)},caps(.018,.1,5,10),'#4a211a',{spin:Math.PI/2+d*.35,out:.02});
    const R=rng(9);for(let i=0;i<46;i++)K.stick(K.around(R()*6.28,.3+R()*.75),box(.022,.022,.022,.004,1),'#fffdf5',{spin:R()*3});
    K.add(cyl(.045,.045,.3,14),'#e6bd80',{p:[0,1.32,0]}).add(ball(.045,14,8),'#e6bd80',{p:[0,1.47,0]});
    // 권투 글러브
    for(const [pt,x,z] of [['arm',.5,.24],['body',-.46,.24]]){const o={mat:'gloss',part:pt};K.add(ball(),'#e5261f',{...o,p:[x,.56,z],s:[.17,.17,.19]}).add(ball(),'#e5261f',{...o,p:[x-.1*Math.sign(x),.64,z+.06],s:[.065,.08,.08]}).add(cyl(.11,.12,.09,24),'#fffaf0',{...o,p:[x,.53,z-.19],r:[1.57,0,0]})}
    K.feet('#8c4416',.16);return K.build({arm:[.42,.56,-.05],footL:[-.16,.1,0],footR:[.16,.1,0]});
  },
  sundae(){
    const K=new Kit(),R=.45,cy=.6;
    const g=lathe([[0,-.82],[.1,-.82],[.28,-.74],[.4,-.6],[R,-.42],[R+.012,-.1],[R,.3],[R,.56],[R-.02,.6],[0,.6]].map(p=>p),56);g.rotateX(Math.PI/2);
    const gg=lump(g,(x,y,z,v)=>{const k=1+.025*noise(x*6,y*6,z*6);v.x*=k;v.y*=k});
    K.add(gg,(x,y,z)=>mix('#3b1a1c','#7a3a33',.5+.5*noise(x*7,y*7,z*5)),{mat:'gloss',p:[0,cy,0],base:1});
    K.add(ball(1,40,20),(x,y,z)=>mix('#c98b66','#e8b88e',.5+.6*noise(x*9,y*9,1)),{p:[0,cy,.58],s:[R-.055,R-.055,.07],base:1});
    K.add(ring(R-.035,.04,6.3,10,48),'#4b2220',{mat:'gloss',p:[0,cy,.6]});
    const Q=rng(21);for(let i=0;i<34;i++){const a=Q()*6.28,r=.2+Q()*.17,x=Math.cos(a)*r,y=Math.sin(a)*r;if(y<.1&&y>-.2&&Math.abs(x)<.3)continue;K.stick(K.front(x,cy+y),caps(.016,.06,4,8),Q()<.55?'#fff1d8':Q()<.5?'#7fae55':'#e8783a',{spin:Q()*6})}
    K.face(0,cy+.03,.15,1.15,'open');
    for(const z of [-.66,-.25,.2])K.add(ring(R*(z<-.6?.8:1.01),.02,6.3,8,40),'#f5e3bd',{p:[0,cy,z]});
    // 장군 투구: 깻잎과 고추
    K.add(lump(ball(1,40,10),(x,y,z,v)=>{const a=Math.atan2(x,z);const k=1+.07*Math.cos(a*9);v.x*=k;v.z*=k}),(x,y,z)=>mix('#2f7d32','#6fbf4a',Math.hypot(x,z)),{mat:'gloss',p:[0,1.06,.16],s:[.36,.045,.36],r:[.12,0,0]});
    K.add(tube([[0,1.08,.16],[.02,1.26,.14],[.1,1.42,.08]],.05,16),'#e5301e',{mat:'gloss'}).add(ball(.05),'#e5301e',{mat:'gloss',p:[.1,1.42,.08]}).add(cyl(.06,.055,.05,16),'#4b9a3b',{p:[0,1.1,.16]});
    for(const [n,x,z] of [['footL',-.25,.34],['footR',.25,.34],['footL2',.25,-.4],['footR2',-.25,-.4]])K.add(ball(),'#5d2b28',{mat:'gloss',part:n,p:[x,.11,z],s:[.14,.12,.17]});
    return K.build({footL:[-.25,.1,.34],footR:[.25,.1,.34],footL2:[.25,.1,-.4],footR2:[-.25,.1,-.4]});
  },
  mold(o={}){
    const K=new Kit(),c1=o.c1||'#4f9a4a',c2=o.c2||'#b9e070',cy=.56;
    K.add(lump(new T.IcosahedronGeometry(1,9),(x,y,z)=>1+.1*noise(x*5,y*5,z*5)+.05*noise(x*11,y*11,z*11)),(x,y,z)=>mix(c1,c2,.35+.5*noise(x*5,y*5,z*5)+.3*y),{p:[0,cy,0],s:.43,base:1,ao:.35});
    fib(90,(v,i)=>{if(v.z>.5&&Math.abs(v.x)<.62&&v.y<.5&&v.y>-.62)return;const h=K.from(v,V(0,cy,0)),l=.07+.07*((i*7)%5)/5;
      K.stick({p:h.p,n:v},(()=>{const g=new T.ConeGeometry(.022,l,4);g.rotateX(Math.PI/2);g.translate(0,0,l/2);return g})(),c1,{mat:'soft'});K.stick({p:h.p,n:v},ball(i%4?.03:.046,7,5),i%3?'#e6f5a4':(o.dot||'#8fd8b2'),{out:l})});
    K.mad(0,cy+.05,.15,1,o.lid||'#2f6334');K.feet(o.foot||'#3b7a45',.16);
    for(const d of [-1,1])K.add(ball(.085),c1,{part:d>0?'arm':'body',p:[d*.5,.44,.18]});
    if(o.more)o.more(K);return K.build({arm:[.42,.5,.05],footL:[-.16,.1,0],footR:[.16,.1,0]});
  },
  fly(){
    const K=new Kit(),y=.92;
    K.add(ball(1,32,24),(x,Y,z)=>mix('#4a2f7d','#a06ad8',.4+.5*Y+(Math.sin(z*12)>.5?-.25:0)),{mat:'gloss',p:[0,y-.05,-.22],s:[.25,.24,.36],r:[-.25,0,0]});
    K.add(ball(1,32,24),'#8a58c4',{mat:'gloss',p:[0,y+.06,.16],s:.3,base:1});
    for(const d of [-1,1]){K.add(ball(1,28,20),(a,b,c)=>mix('#a8122c','#ff5148',.5+.5*b),{mat:'gloss',p:[d*.17,y+.13,.34],s:[.16,.18,.13]}).add(ball(1,10,8),'#ffffff',{mat:'glow',p:[d*.17+.05,y+.21,.45],s:.034});
      K.add(caps(.03,.17,6,10),'#3d2468',{p:[d*.17,y+.3,.4],r:[0,0,1.57+d*.45]});
      K.add(tube([[d*.08,y+.3,.16],[d*.14,y+.48,.2],[d*.24,y+.52,.28]],.014,12),'#3d2468').add(ball(.035,10,8),'#ffcf5a',{mat:'gloss',p:[d*.24,y+.52,.28]});
      const g=ball(1,24,8);g.scale(.19,.02,.4);g.translate(0,0,-.36);K.add(g,(a,b,c)=>mix('#d6f4ff','#ffffff',-c),{mat:'clear',part:d>0?'wingR':'wingL',p:[d*.12,y+.2,-.02],r:[.35,d*-.75,0]})
      for(const z of [-.1,.05])K.add(tube([[d*.14,y-.14,z],[d*.24,y-.26,z],[d*.2,y-.38,z+.05]],.018,10),'#3d2468')}
    K.line([-2,-1,0,1,2].map(i=>K.front(i*.03,y-.06-i*i*.007)),.014,'#2a1040');
    return K.build({wingL:[-.12,y+.2,-.02],wingR:[.12,y+.2,-.02]});
  },
  apple(){
    const K=new Kit();
    const g=lump(ball(1,48,32),(x,y,z,v)=>{const r=Math.hypot(x,z),a=Math.atan2(x,z);v.y=y*.94-(y>0?.34*Math.exp(-r*r*9):-.16*Math.exp(-r*r*9));const k=1+.11*y+.025*Math.cos(a*5)*(1-Math.abs(y));v.x*=k;v.z*=k;if(x>.4&&y<.4){const d=Math.hypot(x-.85,y+.1,z-.4);if(d<.35)v.multiplyScalar(.86+.14*d/.35)}});
    K.add(g,(x,y,z)=>{const c=mix('#8e1d22','#e0533a',.5+.35*y+.4*noise(x*3,y*3,z*3)),d=Math.hypot(x-.85,y+.1,z-.4)+.1*noise(x*8,y*8,z*8);return c.lerp(mix('#4a3320','#8a7437',smooth(.1,.45,d)),1-smooth(.42,.55,d))},{mat:'gloss',p:[0,.6,0],s:[.52,.52,.5],base:1});
    K.add(tube([[0,.92,0],[.02,1.1,0],[.1,1.24,-.02]],.032,14),'#5a3a22');
    K.add(lump(ball(1,20,12),(x,y,z,v)=>{v.x*=1-.5*z*z;v.y+=.5*z*z}),'#98a04a',{p:[.02,1.17,.17],s:[.1,.025,.2],r:[-.2,.9,.2]});
    K.mad(.05,.64,.17,1.18,'#571318');K.feet('#6b2420',.2,.06,1.1);
    // 애벌레
    for(let i=0;i<5;i++)K.add(ball(.075-.004*i),i%2?'#c9e26a':'#a7cf4d',{mat:'gloss',part:'arm',p:[.36+.055*i,.88+.085*i-.007*i*i,.12+.02*i]});
    for(const d of [-1,1])K.add(ball(.02,10,8),'#23130f',{mat:'gloss',part:'arm',p:[.58+d*.03,1.13,.26]});K.add(ball(.02,8,6),'#e0453a',{mat:'gloss',part:'arm',p:[.58,1.09,.27]});
    return K.build({arm:[.36,.85,.1],footL:[-.2,.1,0],footR:[.2,.1,0]});
  },
  milk(){
    const K=new Kit();
    K.add(box(.66,.72,.58,.05,5),(x,y)=>y<-.16?mix('#3a9a8c','#58bba6',y+.9):mix('#dfe3c4','#fbfaea',.5+y),{mat:'gloss',p:[0,.48,0],base:1});
    const s=new T.Shape();s.moveTo(-.28,0);s.lineTo(.28,0);s.lineTo(.03,.27);s.lineTo(-.03,.27);const g=new T.ExtrudeGeometry(s,{depth:.56,bevelSize:.03,bevelThickness:.03,bevelSegments:4});g.translate(0,0,-.28);g.rotateY(Math.PI/2);
    K.add(g,'#4fb09c',{mat:'gloss',p:[0,.84,0]}).add(box(.64,.16,.06,.025),'#f4f3df',{mat:'gloss',p:[0,1.17,0]});
    K.mad(0,.66,.16,1.05,'#1f6b62',2);
    // 상한 우유가 흐른 자국
    const R=rng(4);for(let i=0;i<7;i++){const x=-.27+i*.09,l=.08+R()*.16;K.add(caps(.045,l,6,12),'#d5dd7a',{mat:'gloss',p:[x,.86-l/2,.285],s:[1,1,.55]})}K.add(box(.66,.07,.1,.03),'#d5dd7a',{mat:'gloss',p:[0,.88,.26]});
    for(const [x,y,r] of [[-.2,.25,.07],[.22,.2,.05],[.05,.17,.035]])K.stick(K.front(x,y),ball(1,14,10),'#a8c95b',{s:[r,r,.03],mat:'soft'});
    K.feet('#2b7f74',.18,.06,1.05);K.add(ball(.08),'#f0efd8',{mat:'gloss',p:[-.44,.44,.1]}).add(ball(.08),'#f0efd8',{mat:'gloss',part:'arm',p:[.44,.44,.1]}).add(ball(.13,20,16),'#cfd96a',{mat:'gloss',part:'arm',p:[.5,.6,.2]});
    return K.build({arm:[.44,.44,.1],footL:[-.18,.1,0],footR:[.18,.1,0]});
  },
  king(){
    return MODEL.mold({c1:'#5b3f8f',c2:'#9fd060',dot:'#ff9ad0',lid:'#35205e',foot:'#47307a',more(K){
      const pts=[];K.add(lathe([[.24,0],[.25,0],[.27,.13],[.25,.13],[.24,0]],40),'#ffc52e',{mat:'metal',p:[0,.97,0]});K.add(ring(.25,.028,6.3,10,40),'#ffd75a',{mat:'metal',p:[0,.98,0],r:[1.57,0,0]});
      for(let i=0;i<7;i++){const a=i/7*6.283,x=Math.sin(a)*.26,z=Math.cos(a)*.26;K.add(new T.ConeGeometry(.085,.2,4),'#ffc52e',{mat:'metal',p:[x,1.17,z],r:[0,a+.785,0]}).add(ball(.036,14,10),i%2?'#ff4f6d':'#4fd3ff',{mat:'gloss',p:[x*1.02,1.28,z*1.02]})}
      for(const [x,y,z,s,r] of [[-.37,.78,.1,1,.7],[.4,.74,-.02,.8,-.8],[-.44,.55,-.1,.7,1.1]]){const h=.17*s,dx=-Math.sin(r)*h,dy=Math.cos(r)*h;K.add(cyl(.035*s,.05*s,h*1.4,12),'#f6e6cf',{p:[x+dx*.5,y+dy*.5,z],r:[0,0,r]}).add(lathe([[0,.1],[.07,.085],[.12,.03],[.125,0],[0,.005]].map(p=>[p[0]*s,p[1]*s]),24),'#e8476a',{mat:'gloss',p:[x+dx*1.1,y+dy*1.1,z],r:[0,0,r]});
        for(const q of [-.05,.045])K.add(ball(.02*s,10,8),'#fff6ea',{p:[x+dx*1.1-Math.sin(r)*.075*s+q*Math.cos(r)*s,y+dy*1.1+Math.cos(r)*.075*s+q*Math.sin(r)*s,z+.05*s]})}
    }});
  }
};
const protoCache={};
function withProxy(o){const b=o.userData.bb,m=new T.Mesh(proxyGeo,PROXY);o.traverse(n=>{n.castShadow=false});m.castShadow=true;m.position.set((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2);m.scale.set((b[3]-b[0])*.46,(b[4]-b[1])*.46,(b[5]-b[2])*.46);o.children.find(c=>c.name==='torso').add(m);return o}
function makeModel(type){const p=protoCache[type]||(protoCache[type]=withProxy(dress(MODEL[type](),type))),o=p.clone(true);o.userData={yaw:p.userData.yaw??.72};
  o.userData.meshes=[];o.userData.part={};o.traverse(n=>{if(n.material===PROXY)return;if(n.isMesh){o.userData.meshes.push(n);n.userData={m:n.material}}else if(n.name)o.userData.part[n.name]=n});return o}
