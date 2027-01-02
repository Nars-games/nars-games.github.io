'use strict';
/* 등급별 꾸밈: 위로 갈수록 화려함이 쌓인다
 N 무광 맨몸 → R 윤기 + 짧은 파란 망토 → SR 진주광 + 긴 보라 망토(은테) → SSR 왕실 망토(금테) + 도는 별 + 금빛 발판 → L 후광 + 도는 구슬 + 오라 */
const shine=(r,cc,ir,o={})=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:r,clearcoat:cc,clearcoatRoughness:.15,iridescence:ir,iridescenceIOR:1.5,...o});
const TIER={
  N:{mat:shine(.6,.08,0)},
  R:{mat:MAT.gloss,cape:{len:.34,c:['#1f5fb8','#4da3f0'],trim:'#dbe9f7'}},
  SR:{mat:shine(.2,1,.45),cape:{len:.62,c:['#5a1fa8','#a866f0'],trim:'#eef0fa'}},
  SSR:{mat:shine(.16,1,.75),cape:{len:.74,c:['#a30f24','#f0453f'],trim:'#ffc52e'},star:1,ring:'#ffc93a'},
  L:{mat:shine(.12,1,1,{emissive:'#ff7a2a',emissiveIntensity:.07}),halo:1,orb:1,ring:'#ff5f9a'}
};
function dress(o,type){
  const d=ALLIES[type];if(!d)return o;
  const t=TIER[d.rar],b=o.userData.bb,w=Math.min(1.3,b[3]-b[0]),h=b[4]-b[1],cx=(b[0]+b[3])/2,cz=(b[2]+b[5])/2,back=cz-b[2],K=new Kit(),pv={};
  o.traverse(m=>{if(m.isMesh&&m.material===MAT.gloss)m.material=t.mat});
  if(t.cape){const {len,c,trim}=t.cape,L=h*len,top=b[1]+h*.74;
    const g=lump(new T.BoxGeometry(2,1,.04,28,12,1),(x,y,z,v)=>{const q=.5-y,a=x*(1.0+.12*q),R=1.1+.42*q;v.x=cx+Math.sin(a*1.25)*w*.5*R;v.z=cz-Math.cos(a*1.25)*back*R-.03-z+.035*q*Math.sin(x*11);v.y=top-q*L+.05*q*Math.cos(x*5.5)});
    K.add(g,(x,y)=>y<top-L*.86?col(trim):mix(c[0],c[1],smooth(top-L,top,y)),{mat:'soft',part:'cape'});
    for(const s of [-1,1])K.add(ball(.055),trim,{mat:d.rar==='R'?'gloss':'metal',part:'cape',p:[cx+s*Math.sin(1.25)*w*.55,top,cz-Math.cos(1.25)*back*1.05]});pv.cape=[cx,top,b[2]]}
  if(t.star)for(let i=0;i<3;i++){const a=i/3*6.283;K.add(starG(.1,.03),'#ffd23e',{mat:'glow',part:'orbit',p:[cx+Math.sin(a)*w*.85,b[1]+h*(.98+.07*i),cz+Math.cos(a)*w*.85],r:[0,a,0]})}
  if(t.orb)for(let i=0;i<4;i++){const a=i/4*6.283;K.add(ball(.085),i%2?'#ff7ab0':'#ffe45c',{mat:'glow',part:'orbit',p:[cx+Math.sin(a)*w*.95,b[1]+h*(.96+.06*i),cz+Math.cos(a)*w*.95]}).add(ball(.13),'#fff3d0',{mat:'glass',part:'orbit',p:[cx+Math.sin(a)*w*.95,b[1]+h*(.96+.06*i),cz+Math.cos(a)*w*.95]})}
  if(t.star||t.orb)pv.orbit=[cx,0,cz];
  if(t.halo){const r=Math.min(.78,w*.72),y=b[1]+h*.72,z=Math.min(b[2],-.3)-.12;K.add(ring(r,.035,6.3,10,56),'#ffcb3a',{mat:'metal',part:'halo',p:[cx,y,z]}).add(ring(r*.84,.016,6.3,8,48),'#ffe9a0',{mat:'glow',part:'halo',p:[cx,y,z]});
    for(let i=0;i<12;i++){const a=i/12*6.283,l=i%2?.16:.3;K.add(new T.ConeGeometry(.055,l,4),'#ffd75a',{mat:'metal',part:'halo',p:[cx+Math.sin(a)*(r+l*.5),y+Math.cos(a)*(r+l*.5),z],r:[0,0,-a]})}pv.halo=[cx,y,z]}
  if(t.ring){const r=w*.78;K.add(ring(r,.022,6.3,6,56),t.ring,{mat:'glow',part:'ring',p:[cx,.02,cz],r:[1.571,0,0]});for(let i=0;i<8;i++){const a=i/8*6.283;K.add(d.rar==='L'?starG(.09,.01):ball(.04),d.rar==='L'?'#ffe45c':t.ring,{mat:'glow',part:'ring',p:[cx+Math.sin(a)*r,.02,cz+Math.cos(a)*r],r:[1.571,0,0]})}pv.ring=[cx,0,cz]}
  const torso=o.children.find(c=>c.name==='torso');
  for(const g of [...K.build(pv).children[0].children])(g.name==='ring'?o:torso).add(g);
  return o;
}
/* 진화·각성 모습: 색조를 바꾸고, 진화는 금빛 어깨 갑옷, 각성은 빛의 날개와 떠 있는 왕관을 더한다 */
const EGLOW={M:'#ff8a3a',B:'#ffe04a',H:'#63dcff',G:'#ff7ad8'};
const KEEP=['#ff8f86','#7c1d1a','#ff7d78'].map(c=>col(c)); // 볼터치와 입은 그대로 둔다
function recolor(o,[deg=0,li=1,sa=1,pale]){
  const c=new T.Color(),d=new T.Color(),h={},done=new Set(),tint=pale&&col(pale);
  o.traverse(m=>{if(!m.isMesh||m.material===MAT.glow||done.has(m.geometry))return;done.add(m.geometry);const a=m.geometry.attributes.color;if(!a)return;
    for(let i=0;i<a.count;i++){c.setRGB(a.getX(i),a.getY(i),a.getZ(i));if(KEEP.some(k=>Math.abs(k.r-c.r)+Math.abs(k.g-c.g)+Math.abs(k.b-c.b)<.012))continue;
      d.copy(c).convertLinearToSRGB();const mx=Math.max(d.r,d.g,d.b),ch=mx-Math.min(d.r,d.g,d.b),w=smooth(.24,.42,ch);
      if(tint&&w<1&&mx>.72){d.copy(c).multiply(tint);c.lerp(d,1-w)}
      if(w>0){c.getHSL(h);d.setHSL((h.h+deg/360+2)%1,Math.min(1,h.s*sa),Math.min(.86,h.l*li));c.lerp(d,w)}a.setXYZ(i,c.r,c.g,c.b)}});
  return o;
}
function buildAlly(key){
  const [k,f0]=key.split('@'),f=+f0||0;if(!f)return dress(MODEL[k](),k);
  const o=recolor(MODEL[k](),EVO[k][1+f]);o.updateMatrixWorld(true);
  const b=o.userData.bb,h=b[4]-b[1],cx=(b[0]+b[3])/2,cz=(b[2]+b[5])/2,torso=o.children.find(c=>c.name==='torso'),body=torso.children.filter(c=>c.isMesh||c.name==='body'),K=new Kit(),pv={},gl=EGLOW[ALLIES[k].ty];
  const ray=(p,d)=>new T.Raycaster(p,d).intersectObjects(body.length?body:[torso],true)[0]?.point;
  const y=b[1]+h*(f>1?.56:.54),xs=[-1,1].map(s=>{const p=ray(V(s*5,y,cz),V(-s,0,0));return p?p.x:cx+s*.32});
  const top=(ray(V((xs[0]+xs[1])/2,6,cz),V(0,-1,0))||V(0,b[4],0)).y,mx=(xs[0]+xs[1])/2,w=xs[1]-xs[0];
  [-1,1].forEach((s,i)=>{const X=xs[i];
    K.add(ball(1,24,16),f>1?'#fff1c4':'#ffc838',{mat:'metal',p:[X,y+.02,cz],s:[.13,.115,.15]}).add(ring(.12,.022,6.3,8,28),f>1?gl:'#d98a14',{mat:f>1?'glow':'metal',p:[X+s*.015,y-.045,cz],r:[1.45,0,0]}).add(ball(.042,14,10),gl,{mat:'glow',p:[X+s*.075,y+.055,cz+.09]});
    if(f>1)K.add(new T.ConeGeometry(.045,.19,5),'#fff1c4',{mat:'metal',p:[X+s*.1,y+.13,cz],r:[0,0,-s*.6]})});
  if(f>1){
    const cr=Math.min(.24,w*.3),cy=top+.17;K.add(ring(cr,.03,6.3,10,40),'#ffd23e',{mat:'metal',part:'crown',p:[mx,cy,cz],r:[1.571,0,0]});
    for(let i=0;i<6;i++){const a=i/6*6.283,x=mx+Math.sin(a)*cr,z=cz+Math.cos(a)*cr;K.add(new T.ConeGeometry(.055,.19,4),'#ffd23e',{mat:'metal',part:'crown',p:[x,cy+.1,z],r:[0,a+.785,0]}).add(ball(.032,12,8),gl,{mat:'glow',part:'crown',p:[x,cy+.2,z]})}
    pv.crown=[mx,cy,cz];
    const fe=new T.Shape();fe.moveTo(0,0);fe.quadraticCurveTo(.13,.3,0,1);fe.quadraticCurveTo(-.11,.3,0,0);const fg=new T.ExtrudeGeometry(fe,{depth:.012,bevelSize:.01,bevelThickness:.008,bevelSegments:1,curveSegments:8});
    for(const s of [-1,1]){const P=s<0?'evoL':'evoR',px=mx+s*w*.3,py=b[1]+h*.5,pz=Math.min(cz-.12,b[2]+.02);pv[P]=[px,py,pz];
      for(let i=0;i<5;i++){const a=.35+i*.33,l=.78-.1*Math.abs(i-1);K.add(fg,(x,yy)=>mix(gl,'#ffffff',.15+.75*(1-yy)),{mat:'glow',part:P,p:[px,py,pz-.012*i],r:[0,0,-s*a],s:[1,l,1]})}}
    const rr=Math.max(.5,w*.85);K.add(ring(rr,.02,6.3,6,48),gl,{mat:'glow',part:'rune',p:[cx,.025,cz],r:[1.571,0,0]});for(let i=0;i<6;i++){const a=i/6*6.283;K.add(new T.OctahedronGeometry(.055),gl,{mat:'glow',part:'rune',p:[cx+Math.sin(a)*rr,.05,cz+Math.cos(a)*rr]})}pv.rune=[cx,0,cz];
  }
  const add=[...K.build(pv).children[0].children],bb=o.userData.bb;dress(o,k);o.userData.bb=f>1?[Math.min(bb[0],mx-.72),bb[1],bb[2],Math.max(bb[3],mx+.72),Math.max(bb[4],top+.4),bb[5]]:bb;
  for(const g of add)(g.name==='rune'?o:torso).add(g);return o;
}
function animDeco(P,t,walk){ // 망토·별·후광 움직임
  if(P.cape)P.cape.rotation.x=(walk?.28:.06)+Math.sin(t*(walk?9:2.4))*(walk?.1:.04);
  if(P.orbit)P.orbit.rotation.y=t*1.3;if(P.ring)P.ring.rotation.y=-t*.7;if(P.halo)P.halo.rotation.z=t*.45;
  if(P.crown){P.crown.rotation.y=t*.9;const w=Math.sin(t*3.2)*.13+(walk?.1:0);P.evoL.rotation.y=.35+w;P.evoR.rotation.y=-.35-w}if(P.rune)P.rune.rotation.y=-t*.9;
}
