import * as T from 'three';

export function rng(seed=5249) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
const r=rng();
const mat=(color,roughness=1)=>new T.MeshStandardMaterial({color,roughness});
const rockMat=mat(0x655c51), bark=mat(0x4e382b), pineMat=mat(0x344b3b);
const v=(x,y,z)=>new T.Vector3(x,y,z);
function mesh(parent,geo,material,x=0,y=0,z=0) {
  const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;
}
function noise(x,z) {
  return Math.sin(x*.09+Math.cos(z*.13)*1.8)*.48+Math.cos(z*.11+x*.04)*.32+Math.sin(x*.23-z*.19)*.19;
}
export function height(x,z) {
  const plateau=1-T.MathUtils.smoothstep(z,5,28);
  const valley= -2.2+noise(x,z)*2.7;
  return T.MathUtils.lerp(valley,0,plateau);
}
let tex;
function stoneTexture(){
  if(tex)return tex;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const c=canvas.getContext('2d'), rand=rng(44);
  const data=c.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const i=(y*256+x)*4;
    const t=98+39*Math.sin(x*.09+Math.sin(y*.12)*2)+22*Math.sin(y*.17+x*.21)+rand()*38;
    data.data.set([t*1.08,t,t*.88,255],i);
  }
  c.putImageData(data,0,0);tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(7,4);
  return tex;
}
export function makeWorld(scene){
  const land=new T.Group();scene.add(land);
  const g=new T.PlaneGeometry(320,320,180,180);g.rotateX(-Math.PI/2);
  const p=g.attributes.position, colors=[];
  const soil=new T.Color(0x65523e), meadow=new T.Color(0x718355), snow=new T.Color(0xd8e5ed);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);p.setY(i,height(x,z));
    const n=noise(x,z);
    const c=meadow.clone().lerp(snow,T.MathUtils.smoothstep(n,.25,.68));
    if(z<8&&Math.abs(x)<9)c.copy(soil).lerp(snow,T.MathUtils.smoothstep(Math.abs(x),6,10));
    else c.multiplyScalar(.9+r()*.16);
    colors.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const ground=mesh(land,g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));ground.receiveShadow=true;
  // A connected, irregular shell: the entrance stays in exactly the same place.
  const cave=new T.Group();land.add(cave);
  const verts=[],uv=[],idx=[],rings=32,arc=56;
  for(let j=0;j<=rings;j++)for(let i=0;i<=arc;i++){
    const t=i/arc*Math.PI, z=1-j/rings*13;
    const bump=1+.06*Math.sin(t*9+z*.55)+.045*Math.cos(t*17-z*.9);
    const taper=1-.08*j/rings;
    verts.push(Math.cos(t)*6.5*bump*taper,Math.sin(t)*4.9*bump*taper-.18,z);
    uv.push(i/arc,j/rings);
    if(j<rings&&i<arc){
      const a=j*(arc+1)+i,b=a+arc+1;idx.push(a,b,a+1,b,b+1,a+1);
    }
  }
  const caveGeo=new T.BufferGeometry();caveGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));caveGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));caveGeo.setIndex(idx);caveGeo.computeVertexNormals();
  const caveMat=new T.MeshStandardMaterial({color:0xb6a293,map:stoneTexture(),bumpMap:stoneTexture(),bumpScale:.35,roughness:1,side:T.DoubleSide});
  const shell=mesh(cave,caveGeo,caveMat);shell.castShadow=true;shell.receiveShadow=true;
  const boulderGeo=new T.IcosahedronGeometry(1,2);
  const rock=(x,y,z,sx,sy,sz)=>{const m=mesh(cave,boulderGeo,caveMat,x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(r(),r()*6,r());m.castShadow=true;m.receiveShadow=true;return m;};
  for(let i=0;i<45;i++){
    const a=i/44*Math.PI;rock(Math.cos(a)*6.7,Math.sin(a)*5.05-.2,1+r()*.6,.65+r()*.9,.65+r()*.9,1.3+r());
  }
  for(let x=-5.8;x<6;x+=1.8)for(let y=.4;y<5;y+=1.6)rock(x,y,-12,1.6,1.5,1.4);
  for(let j=0;j<45;j++){const z=-12+r()*13,x=(r()>.5?1:-1)*(5.7+r()*2);rock(x,.2,z,.3+r(),.45+r(),.5+r());}
  // Wind-carved ridge surrounds the shelter without obstructing its mouth.
  for(let i=0;i<24;i++){let x=(r()-.5)*23,z=-4-r()*12;rock(x,5.1+r()*2,z,2+r()*4,1+r()*3,2+r()*3);}
  // Alpine ranges: triangulated ridges, altitude-dependent snow.
  for(let band=0;band<3;band++){
    const geo=new T.PlaneGeometry(350,65,100,24);geo.rotateX(-Math.PI/2);
    const a=geo.attributes.position, cs=[];
    for(let i=0;i<a.count;i++){
      let x=a.getX(i),z=a.getZ(i),ridge=1-Math.abs(z)/32.5;
      let peaks=12+22*Math.abs(Math.sin(x*.058+band*1.7))+13*Math.abs(Math.cos(x*.123+band));
      let h=-6+Math.max(0,ridge)**1.2*peaks+noise(x*1.2,z*1.4)*ridge*7+r()*ridge*2;
      a.setY(i,h);let c=new T.Color([0x627581,0x8495a9,0x9baabc][band]).lerp(new T.Color(0xe0eaf4),T.MathUtils.smoothstep(h,12+band*2,26));cs.push(c.r,c.g,c.b);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.computeVertexNormals();
    const mountainMat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1});
    mesh(land,geo,mountainMat,0,-1,74+band*43);
    // Opposite-facing distant ridges give the exterior shot a mountain backdrop.
    const rear=mesh(land,geo,mountainMat,band*9,-3,-61-band*42);rear.rotation.y=Math.PI;
  }
  // River follows the valley; carved-looking banks and flowing highlight bands.
  const riverCurve=z=>18+Math.sin(z*.085)*12+Math.sin(z*.025)*13;
  function strip(width,material,offset=0){
    const pos=[],uvs=[],ind=[];
    for(let i=0;i<=150;i++){
      const z=9+i*.9,x=riverCurve(z);for(let s=-1;s<=1;s+=2){
        const xx=x+s*width;pos.push(xx,height(xx,z)+offset,z);uvs.push((s+1)/2,i/150);
      }
      if(i<150){let a=i*2;ind.push(a,a+2,a+1,a+1,a+2,a+3);}
    }
    const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));ge.setIndex(ind);ge.computeVertexNormals();return mesh(land,ge,material);
  }
  strip(3.1,new T.MeshStandardMaterial({color:0x756e55,side:T.DoubleSide}),.07);
  const waterUniforms={time:{value:0},day:{value:.5}};
  const river=strip(2.45,new T.ShaderMaterial({side:T.DoubleSide,uniforms:waterUniforms,vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float time;uniform float day;varying vec2 vUv;void main(){float a=sin(vUv.y*680.-time*4.+sin(vUv.x*31.)*1.7);float b=sin(vUv.y*340.+vUv.x*61.-time*2.);float f=pow(max(0.,a*b),4.);vec3 c=mix(vec3(.035,.12,.19),vec3(.06,.38,.43),day)+f*.28;gl_FragColor=vec4(c,1.);}`}),.15);
  // Instance trees and grasses to avoid hundreds of independent draw calls.
  const dummy=new T.Object3D(), count=330;
  const trunks=new T.InstancedMesh(new T.CylinderGeometry(.11,.18,1,7),bark,count);
  const needles=new T.InstancedMesh(new T.ConeGeometry(1,1,9),pineMat,count*3);
  for(let i=0;i<count;i++){
    let x,z;do{x=(r()-.5)*144;z=13+r()*112;}while(Math.abs(x-riverCurve(z))<6||(Math.abs(x)<16&&z<49));
    const h=2.6+r()*7,y=height(x,z),rot=r()*6.28;
    dummy.position.set(x,y+h*.48,z);dummy.scale.set(h*.16,h,h*.16);dummy.rotation.set(0,rot,0);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);
    for(let j=0;j<3;j++){dummy.position.set(x,y+h*(.42+j*.21),z);dummy.scale.set(h*(.25-j*.045),h*.53,h*(.25-j*.045));dummy.updateMatrix();needles.setMatrixAt(i*3+j,dummy.matrix);needles.setColorAt(i*3+j,new T.Color().setHSL(.32,.17,.23+r()*.12));}
  }
  land.add(trunks,needles);
  const grass=new T.InstancedMesh(new T.ConeGeometry(.12,.65,3),mat(0x8a9060),1900);
  for(let i=0;i<1900;i++){let x,z;do{x=(r()-.5)*92;z=8+r()*63;}while(Math.abs(x-riverCurve(z))<3.6);let h=.3+r()*.9;dummy.position.set(x,height(x,z)+.12,z);dummy.scale.set(h,h,h);dummy.rotation.set(.12,r()*6.28,.13);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);grass.setColorAt(i,new T.Color().setHSL(.16+r()*.12,.22,.32+r()*.18));}land.add(grass);
  // Sleeping hides, stone tool bench, storage baskets and spears.
  const hide=mat(0x927052), wood=mat(0x65422d), leather=mat(0x574333);
  const bed=mesh(cave,new T.BoxGeometry(2.6,.2,3.1),wood,-3.5,.13,-6);bed.receiveShadow=true;
  for(let i=0;i<20;i++){const f=mesh(cave,new T.SphereGeometry(.54,8,6),i%2?hide:leather,-4.6+(i%5)*.48,.3,-7.2+Math.floor(i/5)*.65);f.scale.set(.78,.28,1.15);}
  mesh(cave,new T.BoxGeometry(2.6,.19,.9),wood,2.8,.86,-9);
  for(const x of [1.85,3.75])mesh(cave,new T.BoxGeometry(.18,.84,.65),wood,x,.42,-9);
  for(let i=0;i<6;i++) {
    const basket=mesh(cave,new T.CylinderGeometry(.36,.26,.48,12),i%2?wood:hide,2+i*.43,.25,-10.1);basket.receiveShadow=true;
    mesh(cave,new T.TorusGeometry(.34,.045,6,16),leather,2+i*.43,.5,-10.1).rotation.x=Math.PI/2;
  }
  for(let i=0;i<5;i++){let spear=mesh(cave,new T.CylinderGeometry(.035,.05,2.5,7),wood,4.15+i*.18,1.2,-6.9+i*.15);spear.rotation.z=-.14;let tip=mesh(cave,new T.ConeGeometry(.12,.38,5),rockMat,4.32+i*.18,2.57,-6.9+i*.15);tip.rotation.z=-.14;}
  return {update(t,day){waterUniforms.time.value=t;waterUniforms.day.value=day;}};
}
