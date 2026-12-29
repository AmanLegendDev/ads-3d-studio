import * as T from 'three';
import {rng} from './world.js';
const r=rng(818);
function spriteTexture(){
  const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');
  const grad=ctx.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'rgba(255,255,255,1)');grad.addColorStop(.28,'rgba(255,255,255,.85)');grad.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);return new T.CanvasTexture(c);
}
export function createEffects(scene){
  const fire=new T.Group();fire.position.set(0,0,-2.5);scene.add(fire);
  const stone=new T.MeshStandardMaterial({color:0x746659,roughness:1,flatShading:true}),wood=new T.MeshStandardMaterial({color:0x3b2419,roughness:1});
  for(let i=0;i<13;i++){let a=i/13*Math.PI*2;const o=new T.Mesh(new T.IcosahedronGeometry(.24+r()*.13,1),stone);o.position.set(Math.cos(a)*.93,.19,Math.sin(a)*.93);o.scale.set(1.3,.76,1);o.castShadow=true;fire.add(o);}
  for(let i=0;i<5;i++){const o=new T.Mesh(new T.CylinderGeometry(.12,.15,1.4,8),wood);o.rotation.set(Math.PI/2,0,i*.64);o.position.y=.18;fire.add(o);}
  const tex=spriteTexture();
  function particles(n,color,size,opacity,add=true) {
    const geo=new T.BufferGeometry(),xyz=new Float32Array(n*3);geo.setAttribute('position',new T.BufferAttribute(xyz,3));
    const o=new T.Points(geo,new T.PointsMaterial({color,size,map:tex,opacity,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,sizeAttenuation:true}));o.frustumCulled=false;return {o,xyz,n};
  }
  const flame=particles(135,0xff9829,.42,.67),core=particles(72,0xffe4a0,.22,.82),embers=particles(85,0xff991e,.055,.95),smoke=particles(40,0x8f8b83,.75,.13,false);
  fire.add(flame.o,core.o,embers.o,smoke.o);
  const light=new T.PointLight(0xff913c,42,16,2);light.position.set(0,1.1,-2.5);light.castShadow=true;light.shadow.mapSize.set(512,512);light.shadow.bias=-.001;scene.add(light);
  const moon=new T.Mesh(new T.SphereGeometry(2.8,32,24),new T.MeshBasicMaterial({color:0xe4edff}));moon.position.set(30,37,75);scene.add(moon);
  const starsGeo=new T.BufferGeometry(),sv=[];
  for(let i=0;i<650;i++){let a=r()*Math.PI*2,y=.1+r()*.9,g=Math.sqrt(1-y*y);sv.push(Math.cos(a)*g*210,y*210,Math.sin(a)*g*210);}
  starsGeo.setAttribute('position',new T.Float32BufferAttribute(sv,3));
  const stars=new T.Points(starsGeo,new T.PointsMaterial({color:0xd7e4ff,size:.36,transparent:true,opacity:.75,depthWrite:false}));scene.add(stars);
  const snow=particles(750,0xffffff,.105,.7,false),positions=[];
  for(let i=0;i<snow.n;i++)positions.push([(r()-.5)*86,r()*18,-2+r()*75,r()*.9+.4]);
  scene.add(snow.o);
  function rise(sys,t,height,spread,speed){
    for(let i=0;i<sys.n;i++){const age=(t*speed+i*.6180339)%1,angle=i*2.399963;const w=spread*(1-age*.58);
      sys.xyz[i*3]=Math.cos(angle+t*.5)*w*Math.sin(i*8.8)+Math.sin(age*7+t)*.13*age;
      sys.xyz[i*3+1]=.22+age*height;
      sys.xyz[i*3+2]=Math.sin(angle)*w*Math.cos(i*4.2)+Math.sin(age*4+t*.8)*.12*age;
    }sys.o.geometry.attributes.position.needsUpdate=true;
  }
  return {light,update(t,day,weather){
    rise(flame,t,1.45,.57,1.8);rise(core,t,.9,.31,2.2);rise(embers,t,3.0,.54,.47);rise(smoke,t,4.0,.42,.23);
    light.intensity=42+Math.sin(t*9.2)*5+Math.sin(t*16.3)*3;
    moon.visible=day<.26;stars.material.opacity=(1-day)*.85;stars.visible=day<.45;
    snow.o.visible=weather==='snow';
    if(snow.o.visible){for(let i=0;i<snow.n;i++){const [x,y,z,s]=positions[i];snow.xyz[i*3]=x+Math.sin(t*.7+i)*.7;snow.xyz[i*3+1]=((y-t*s)%18+18)%18;snow.xyz[i*3+2]=z;}snow.o.geometry.attributes.position.needsUpdate=true;}
  }};
}
