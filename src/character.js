import * as T from 'three';
const m=c=>new T.MeshStandardMaterial({color:c,roughness:.86});
const skin=m(0xb9825d), hair=m(0x39271e), beard=m(0x302219), fur=m(0x8a6848), hide=m(0x554030), bone=m(0xd8c5a0);
function ell(g,material,x,y,z,sx,sy,sz){
  const o=new T.Mesh(new T.SphereGeometry(1,18,12),material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
}
function joint(g,x,y,z){let j=new T.Group();j.position.set(x,y,z);g.add(j);return j;}
export function createAadi(scene){
  const root=joint(scene,-1.8,0,-3.7), body=joint(root,0,1.05,0);
  ell(body,fur,0,.29,0,.43,.55,.28);ell(body,hide,0,-.13,0,.33,.29,.26);
  const head=joint(body,0,.92,0);
  ell(head,skin,0,0,0,.34,.39,.30);
  ell(head,hair,0,.22,-.055,.37,.28,.34);
  ell(head,beard,0,-.19,.13,.31,.23,.22);
  ell(head,skin,0,-.01,.31,.085,.105,.105);
  for(const s of [-1,1]){
    ell(head,skin,s*.33,.01,0,.07,.12,.06);
    ell(head,m(0xfff5dc),s*.12,.065,.266,.088,.081,.045);
    ell(head,m(0x302219),s*.12,.062,.306,.038,.047,.021);
    const brow=ell(head,hair,s*.12,.17,.265,.125,.036,.045);brow.rotation.z=s*.2;
  }
  for(let i=0;i<17;i++){const a=i/17*Math.PI*2;const h=ell(head,hair,Math.cos(a)*.32,.23+Math.sin(i*2)*.055,Math.sin(a)*.25,.10,.22,.095);h.rotation.z=Math.cos(a)*.66;h.rotation.x=Math.sin(a)*.62;}
  for(let i=0;i<9;i++){const a=(i/8-.5)*1.8;ell(body,bone,Math.sin(a)*.36,.61-Math.cos(a)*.13,.28,.038,.08,.036);}
  for(let i=0;i<15;i++){const a=i/15*Math.PI*2;ell(body,i%2?fur:hide,Math.cos(a)*.36,.61+Math.sin(i*4)*.045,Math.sin(a)*.25,.12,.17,.12);}
  const arms=[],legs=[];
  for(const s of [-1,1]){
    let a=joint(body,s*.39,.58,0);ell(a,skin,0,-.20,0,.12,.28,.12);ell(a,hide,0,-.48,0,.105,.16,.11);ell(a,skin,0,-.62,.02,.105,.12,.10);arms.push(a);
    let l=joint(root,s*.19,1.0,0);ell(l,hide,0,-.28,0,.15,.33,.14);ell(l,skin,0,-.64,0,.12,.25,.12);ell(l,hide,0,-.88,.075,.14,.13,.23);legs.push(l);
  }
  const stick=new T.Mesh(new T.CylinderGeometry(.025,.035,2.15,8),hide);stick.position.set(.17,-.25,.17);stick.rotation.z=-.1;arms[1].add(stick);
  let tip=new T.Mesh(new T.ConeGeometry(.092,.28,5),m(0x77736b));tip.position.set(.28,.96,.17);arms[1].add(tip);
  return {root,animate(t,mode){
    const walk=mode==='walk', rest=mode==='rest';
    root.position.set(walk?-2.2+Math.sin(t*.55)*2.3:-1.8,0,walk?-2.7+Math.cos(t*.55)*1.4:-3.7);
    root.rotation.y=walk?Math.atan2(Math.cos(t*.55)*2.3,-Math.sin(t*.55)*1.4):.7;
    body.position.y=rest?.62:1.05+(walk?Math.abs(Math.sin(t*5))*.04:Math.sin(t*2)*.018);
    head.rotation.set(Math.sin(t*1.3)*.035,Math.sin(t*.65)*.14,0);
    arms.forEach((a,i)=>{a.rotation.x=rest?-.65:walk?Math.sin(t*5+i*Math.PI)*.55:Math.sin(t*2+i)*.04;a.rotation.z=(i?1:-1)*.12;});
    legs.forEach((l,i)=>{l.position.y=rest?.60:1;l.rotation.x=rest?-1.2:walk?Math.sin(t*5+i*Math.PI)*.5:0;});
  }};
}
