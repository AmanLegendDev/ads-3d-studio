import assert from 'node:assert/strict';
import * as T from 'three';
import {makeWorld,height,rng} from '../src/world.js';
import {createAadi} from '../src/character.js';
import {createEffects} from '../src/effects.js';
// Canvas texture stubs let Node exercise all real Three.js scene geometry.
globalThis.document={createElement(){return {width:0,height:0,getContext(){return {createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(){},createRadialGradient(){return {addColorStop(){}}},fillRect(){}}}}}};
let a=rng(17),b=rng(17);for(let i=0;i<100;i++)assert.equal(a(),b());
assert.equal(height(0,0),0);
const scene=new T.Scene(),world=makeWorld(scene),character=createAadi(scene),effects=createEffects(scene);
for(let mode of ['idle','walk','rest'])for(let t=0;t<=24;t+=.25){character.animate(t,mode);world.update(t,.7);effects.update(t,.7,'snow');assert.ok(character.root.position.toArray().every(Number.isFinite));}
let count=0;scene.traverse(o=>{if(o.geometry){count++;let pos=o.geometry.getAttribute('position');if(pos)assert.ok(pos.array.every(Number.isFinite),o.type);}});
assert.ok(count>100);console.log('PASS: deterministic world, scene geometry, three character states, effects, finite coordinates; '+count+' geometry objects.');
