import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeWorld} from './world.js';
import {createAadi} from './character.js';
import {createEffects} from './effects.js';
import './style.css';

const app=document.querySelector('#app');
app.innerHTML=`
  <header><div class="brand"><span class="mark">A</span><div><b>ADS 3D STUDIO</b><small>Aadi · The Prehistoric World</small></div></div><div class="header-right"><button id="capture">Capture frame</button><button id="full">Fullscreen</button></div></header>
  <main><div class="viewport" id="viewport"><div class="view-label"><span id="shotLabel">Cave overlook</span><small id="status">Loading 3D world</small></div><div class="hint">Drag to orbit · Scroll to zoom · Right drag to pan</div><div id="error" role="alert" hidden></div></div>
  <aside><h2>Scene</h2>
  <div class="field"><label for="shot">Camera</label><select id="shot"><option value="overview">Cave overlook</option><option value="inside">Inside shelter</option><option value="valley">Valley vista</option><option value="aadi">Aadi close-up</option></select>
  <button id="cinema" class="accent">Play cinematic flythrough</button></div>
  <div class="field"><label for="day">Time of day</label><select id="day"><option value="dawn">Dawn</option><option value="day">Daylight</option><option value="sunset" selected>Golden hour</option><option value="night">Moonlight</option></select>
  <label for="weather">Weather</label><select id="weather"><option value="clear">Clear</option><option value="snow">Snowfall</option><option value="fog">Mountain fog</option></select></div>
  <div class="field"><label for="action">Aadi</label><select id="action"><option value="idle">Idle</option><option value="walk">Walk</option><option value="rest">Rest</option></select><label class="check"><input type="checkbox" id="showAadi" checked> Show character</label></div>
  <div class="field"><label for="quality">Preview quality</label><select id="quality"><option value="low">Low</option><option value="medium" selected>Balanced</option><option value="high">High</option></select><button id="reset">Reset scene</button></div>
  <small class="note">Procedural world · Aadi is a stylized prototype.</small></aside></main>
  <footer><button id="play" aria-label="Pause animation">Pause</button><button id="restart">Restart</button><input id="seek" aria-label="Timeline" type="range" min="0" max="24" step=".05" value="0"><span id="time">00.0 / 24s</span></footer>`;
const $=id=>document.getElementById(id);
const view=$('viewport');
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(53,1,.1,480);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:false});}
catch(e){$('error').hidden=false;$('error').textContent='WebGL could not start. Enable browser hardware acceleration and reload.';$('status').textContent='WebGL unavailable';throw e;}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.11;renderer.outputColorSpace=T.SRGBColorSpace;
view.prepend(renderer.domElement);renderer.domElement.setAttribute('aria-label','Interactive prehistoric mountain scene');
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=.7;controls.maxDistance=160;controls.maxPolarAngle=Math.PI*.97;
const world=makeWorld(scene),effects=createEffects(scene),aadi=createAadi(scene);
const ambient=new T.HemisphereLight(0xffe0b3,0x514b3c,1.5);scene.add(ambient);
const sun=new T.DirectionalLight(0xffd0a0,2.3);sun.position.set(16,19,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.5,far:65});sun.shadow.normalBias=.04;scene.add(sun);
const skyUniforms={top:{value:new T.Color()},horizon:{value:new T.Color()}};
const sky=new T.Mesh(new T.SphereGeometry(250,32,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyUniforms,vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 top;uniform vec3 horizon;varying vec3 dir;void main(){float v=pow(max(0.,normalize(dir).y),.48);gl_FragColor=vec4(mix(horizon,top,v),1.); #include <colorspace_fragment> }`.replace(' #include','\n#include').replace('fragment> }','fragment>\n}')}));
sky.renderOrder=-100;scene.add(sky);
const moods={
 dawn:{top:0x375b8e,horizon:0xe9ae96,sun:0xffbe88,p:[-18,9,28],light:2.1,ambient:1.1,d:.65},
 day:{top:0x2e77bc,horizon:0xbacdde,sun:0xfff3da,p:[-18,36,16],light:2.5,ambient:1.9,d:1},
 sunset:{top:0x385983,horizon:0xf1ac72,sun:0xffb36a,p:[-14,15,14],light:2.6,ambient:1.35,d:.72},
 night:{top:0x071324,horizon:0x2b405f,sun:0x97baff,p:[12,25,22],light:.65,ambient:.55,d:.08}
};
let day=.72;
function mood(){let p=moods[$('day').value];day=p.d;skyUniforms.top.value.set(p.top);skyUniforms.horizon.value.set(p.horizon);scene.fog=new T.FogExp2(p.horizon,$('weather').value==='fog'?.023:.0048);sun.color.set(p.sun);sun.position.set(...p.p);sun.intensity=p.light;ambient.intensity=p.ambient;}
const shots={overview:{p:[14,7,18],t:[0,2,-2],name:'Cave overlook'},inside:{p:[.8,2.2,1.4],t:[-.7,1.3,-7],name:'Inside shelter'},valley:{p:[0,2.3,-6.3],t:[6,3,65],name:'Valley vista'},aadi:{p:[.35,2.0,-.5],t:[-1.8,1.35,-3.7],name:'Aadi close-up'}};
const cp=Object.values(shots).map(s=>new T.Vector3(...s.p)),ct=Object.values(shots).map(s=>new T.Vector3(...s.t));
// Separate cuts avoid moving the lens through solid cave walls.
let t=0,playing=true,cinema=false,previous=performance.now(),duration=24;
function setShot(key){const s=shots[key];camera.position.set(...s.p);controls.target.set(...s.t);controls.update();$('shotLabel').textContent=s.name;}
function resize(){let w=view.clientWidth,h=view.clientHeight;if(w<1||h<1)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}
function quality(){let q=$('quality').value;renderer.setPixelRatio(Math.min(devicePixelRatio,q==='high'?2:q==='low'?1:1.35));renderer.shadowMap.enabled=q!=='low';sun.shadow.mapSize.set(q==='high'?2048:1024,q==='high'?2048:1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}resize();}
function stopCinema(){cinema=false;controls.enabled=true;$('cinema').textContent='Play cinematic flythrough';}
function animateCinema(){const index=Math.min(3,Math.floor(t/6)),u=(t%6)/6;camera.position.copy(cp[index]).add(new T.Vector3(.4*Math.sin(u*Math.PI),.14*u,-.8*u));controls.target.copy(ct[index]);camera.lookAt(controls.target);$('shotLabel').textContent=Object.values(shots)[index].name;}
$('shot').addEventListener('change',()=>{stopCinema();setShot($('shot').value);});
$('cinema').addEventListener('click',()=>{if(cinema){stopCinema();return;}cinema=true;controls.enabled=false;t=0;playing=true;$('cinema').textContent='Stop flythrough';syncPlay();});
for(const id of ['day','weather'])$(id).addEventListener('change',mood);
$('quality').addEventListener('change',quality);
$('showAadi').addEventListener('change',()=>{aadi.root.visible=$('showAadi').checked;});
function syncPlay(){$('play').textContent=playing?'Pause':'Play';$('play').setAttribute('aria-label',playing?'Pause animation':'Play animation');}
$('play').addEventListener('click',()=>{playing=!playing;syncPlay();});
$('restart').addEventListener('click',()=>{t=0;});
$('seek').addEventListener('input',()=>{t=Number($('seek').value);playing=false;syncPlay();});
$('reset').addEventListener('click',()=>{stopCinema();$('day').value='sunset';$('weather').value='clear';$('action').value='idle';$('showAadi').checked=true;aadi.root.visible=true;$('shot').value='overview';$('quality').value='medium';t=0;playing=true;mood();quality();setShot('overview');syncPlay();});
$('capture').addEventListener('click',()=>{renderer.render(scene,camera);renderer.domElement.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='aadi-scene.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png');});
$('full').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await view.requestFullscreen();}catch{$('status').textContent='Fullscreen not supported';}});
window.addEventListener('keydown',e=>{if(['INPUT','SELECT','BUTTON'].includes(document.activeElement?.tagName))return;const k=Object.keys(shots)[Number(e.key)-1];if(k){stopCinema();$('shot').value=k;setShot(k);}});
new ResizeObserver(resize).observe(view);
mood();quality();setShot('overview');$('status').textContent='Live preview';
renderer.setAnimationLoop(now=>{
 const dt=Math.min(.05,(now-previous)/1000);previous=now;if(playing)t=(t+dt)%duration;
 if(cinema)animateCinema();else controls.update();
 world.update(t,day);effects.update(t,day,$('weather').value);aadi.animate(t,$('action').value);
 $('seek').value=t;$('time').textContent=t.toFixed(1).padStart(4,'0')+' / 24s';
 renderer.render(scene,camera);
});
