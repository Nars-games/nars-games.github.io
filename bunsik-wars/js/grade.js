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
function animDeco(P,t,walk){ // 망토·별·후광 움직임
  if(P.cape)P.cape.rotation.x=(walk?.28:.06)+Math.sin(t*(walk?9:2.4))*(walk?.1:.04);
  if(P.orbit)P.orbit.rotation.y=t*1.3;if(P.ring)P.ring.rotation.y=-t*.7;if(P.halo)P.halo.rotation.z=t*.45;
}
