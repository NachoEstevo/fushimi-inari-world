import nodeTest from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {registeredZenShelters} from './zen-shelter-metadata.mjs';
import {buildMappedRoofCanopies} from './mapped-roof-canopies.mjs';
import {buildOkushaMappedSheltersR102} from './okusha-mapped-shelters-r102.mjs';
import {buildYotsutsujiContextR95} from './yotsutsuji-context-r95.mjs';
import {createSuehiroyaSummit} from './suehiroya-summit.mjs';
import {buildKeihanFrontages} from './keihan-frontages.mjs';
import {buildKeihanUrasando} from './keihan-urasando.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {heightAt} from '../geography/geo-core.mjs';
import {buildYotsutsuji} from './yotsutsuji.mjs';
import {yotsuGrade} from './site-grading.mjs';
const modern=Number(THREE.REVISION)>=180;
const {createZenWeather,zenShelters,shelterAt}=modern?await import('./zen-weather.mjs'):{};
const test=(name,run)=>nodeTest(name,{skip:!modern},run);

const station={built:true,spec:{platformFloor:31,publicExit:{position:[-301,30.1,-124.745]}}};
function fixture(options={}){
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();camera.position.set(50,10,50);
 const assembly={keihanStation:station,zenShelters:[{id:'authored-canopy',points:[[40,0,40],[44,0,40],[44,0,44],[40,0,44]],floor:8,roofY:12}]};
 let quality='balanced';const weather=createZenWeather({scene,camera,assembly,getQuality:()=>quality,...options});
 return {scene,camera,assembly,weather,setQuality:value=>quality=value};
}

test('shelters derive from built owners and require a position below their actual roof',()=>{
 assert.equal(zenShelters({}).length,0);
 const shelters=zenShelters({keihanStation:station});
 assert.equal(shelterAt({x:-302.4,y:32.7,z:-176.7},shelters)?.id,'keihan-platform-south');
 assert.equal(shelterAt({x:-302.4,y:35,z:-176.7},shelters),null);
 assert.equal(shelterAt({x:-295,y:32.7,z:-176.7},shelters),null);
 assert.equal(shelterAt({x:-302.4,y:20,z:-176.7},shelters),null);
 assert.equal(zenShelters({keihanStation:{built:false,spec:station.spec}}).length,0);
 const f=fixture();assert.equal(shelterAt({x:42,y:10,z:42},zenShelters(f.assembly)).id,'authored-canopy');f.weather.dispose();
 assert.equal(zenShelters({zenShelters:[{id:'bad-roof',points:[[1,0,1],[1,0,1],[1,0,1],[1,0,1]],floor:0,roofY:3}]}).length,0);
});

test('rain has fixed geometry, quality-bounded counts and does no scene traversal while moving',()=>{
 const f=fixture(),rain=f.weather.group.getObjectByName('Quiet drizzle');assert.equal(f.weather.stats.particles,700);
 const geometry=rain.geometry,material=rain.material,version=geometry.attributes.position.version;
 f.scene.traverse=()=>{throw Error('frame scene traversal');};f.weather.setMode('drizzle');
 for(let i=0;i<100;i++){f.camera.position.x+=.3;f.weather.update(.016,i*.016);}
 assert.equal(rain.geometry,geometry);assert.equal(rain.material,material);assert.equal(geometry.attributes.position.version,version);assert.equal(rain.castShadow,false);
 f.setQuality('high');f.weather.update(.1,2);assert.equal(f.weather.stats.particles,1400);assert.equal(geometry.drawRange.count,2800);
 f.setQuality('balanced');f.weather.update(.1,2.1);assert.equal(geometry.drawRange.count,1400);assert.equal(f.weather.stats.draws,1);
 f.weather.dispose();assert.equal(f.weather.group.parent,null);
});

test('shelter and umbrella state follow the camera and clear weather stops the visual layer',()=>{
 const f=fixture();f.weather.setMode('drizzle');f.camera.position.set(42,10,42);f.weather.update(.1,1);
 assert.equal(f.weather.sheltered,true);assert.equal(f.weather.stats.shelter,'authored-canopy');
 f.weather.setUmbrella(true);f.weather.update(.1,1.1);assert.equal(f.weather.stats.umbrella,true);assert.equal(f.weather.stats.draws,3);
 const umbrella=f.weather.group.getObjectByName('Held rain umbrella');assert.equal(umbrella.visible,true);assert.deepEqual(umbrella.position.toArray(),f.camera.position.toArray());
 f.camera.position.set(50,10,50);f.weather.update(.1,1.2);assert.equal(f.weather.sheltered,false);
 f.weather.setMode('clear');for(let i=0;i<30;i++)f.weather.update(.1,2+i*.1);
 assert.equal(f.weather.stats.draws,0);assert.equal(umbrella.visible,false);assert.equal(f.weather.stats.mode,'clear');f.weather.dispose();
});

test('paused weather discards elapsed time and disposal is idempotent',()=>{
 const f=fixture();f.weather.setMode('drizzle');f.weather.update(10,1000);assert.equal(f.weather.stats.elapsed,.1);
 f.weather.update(1000,2000,{blocked:true});assert.equal(f.weather.stats.elapsed,.1);
 f.weather.update(NaN,NaN);assert.equal(f.weather.stats.elapsed,.1);
 f.weather.dispose();f.weather.dispose();assert.equal(f.scene.children.length,0);f.weather.update(.1,4);assert.equal(f.weather.stats.disposed,true);
});

test('a train or weather preview can animate muted rain without overriding reduced motion',t=>{
 const previous=globalThis.AudioContext,gains=[];
 const node=()=>({connect(){return this;},disconnect(){},start(){},stop(){}});
 globalThis.AudioContext=class {
  state='running';sampleRate=100;currentTime=0;
  createBuffer(){return {getChannelData:()=>new Float32Array(400)};}
  createBufferSource(){return node();}
  createBiquadFilter(){return {...node(),frequency:{setTargetAtTime(){}},Q:{}};}
  createGain(){const gain={setTargetAtTime(value){this.value=value;}};gains.push(gain);return {...node(),gain};}
 };
 t.after(()=>{if(previous)globalThis.AudioContext=previous;else delete globalThis.AudioContext;});
 const {weather}=fixture(),preview={blocked:true,animateWeather:true};
 t.after(()=>weather.dispose());
 weather.setMode('drizzle');weather.setUmbrella(true);assert.equal(weather.setAudioEnabled(true),true);
 weather.update(.1,1,preview);assert.equal(weather.stats.elapsed,.1);
 assert.ok(gains.every(gain=>gain.value===0));
 weather.update(.1,1.1,{blocked:true});assert.equal(weather.stats.elapsed,.1);
 weather.setReducedMotion(true);weather.update(.1,1.2,preview);
 assert.equal(weather.stats.elapsed,.1);assert.equal(weather.stats.draws,2);
 weather.setReducedMotion(false);weather.update(.1,1.3,{animateWeather:false});
 assert.equal(weather.stats.elapsed,.2);assert.ok(gains.every(gain=>gain.value>0));
});

test('the sky eases through a menu change and a reversal while motion is paused or reduced',()=>{
 const {weather}=fixture(),rain=weather.group.getObjectByName('Quiet drizzle');
 assert.equal(weather.intensity,0);
 weather.setMode('drizzle');weather.update(.1,1,{blocked:true});
 const first=weather.intensity;assert.ok(first>0&&first<.5);
 weather.setMode('clear');weather.update(.1,1.1,{blocked:true});
 assert.ok(weather.intensity>0&&weather.intensity<first);
 weather.setMode('drizzle');weather.setReducedMotion(true);weather.setUmbrella(true);
 for(let i=0;i<30;i++)weather.update(.1,1.2+i*.1,{blocked:i<10});
 assert.equal(weather.intensity,1);assert.equal(weather.stats.elapsed,0);
 assert.equal(rain.visible,false);assert.equal(weather.stats.draws,2,'the held canopy stays usable');
 weather.setReducedMotion(false);weather.update(.1,5);
 assert.equal(rain.visible,true);assert.equal(weather.stats.elapsed,.1);
 weather.setMode('clear');
 for(let i=0;i<30;i++)weather.update(.1,6+i*.1,{blocked:true});
 assert.equal(weather.intensity,0);assert.equal(weather.stats.elapsed,.1);
 assert.equal(weather.stats.draws,0);weather.dispose();
});

test('rain strokes have a shared world seed per pair and fade from a bright tip to a short trail',async()=>{
 const {weather,scene,camera}=fixture(),rain=weather.group.getObjectByName('Quiet drizzle');
 const {position:p,rainStroke:s}=rain.geometry.attributes;
 const speeds=new Set();
 for(let i=0;i<s.count;i+=2){
  for(const field of ['getX','getY','getZ'])assert.equal(p[field](i),p[field](i+1));
  assert.equal(s.getX(i),s.getX(i+1));assert.equal(s.getY(i),s.getY(i+1));
  assert.equal(s.getZ(i),0);assert.ok(s.getZ(i+1)>0&&s.getZ(i+1)*s.getY(i)<.25);
  assert.ok(s.getW(i)>s.getW(i+1));speeds.add(s.getY(i));
 }
 assert.ok(speeds.size>100);
 // Exercise the actual TSL path without opening a GPU device.
 const {WebGPURenderer}=await import('three/webgpu');
 for(const forceWebGL of [false,true]){
  const renderer=new WebGPURenderer({canvas:{width:1,height:1},forceWebGL});
  renderer.hasFeature=()=>false;renderer.backend.renderer=renderer;
  renderer._bindings={getSharedBindGroup:group=>group};
  const builder=renderer.backend.createNodeBuilder(rain,renderer);
  builder.scene=scene;builder.camera=camera;builder.build();
  assert.match(builder.vertexShader,/fract\(/);assert.match(builder.vertexShader,/vRainOpacity/);
  assert.doesNotMatch(builder.fragmentShader,/textureSample|textureLoad|texture\(|fract\(/);
  assert.match(builder.fragmentShader,/v_positionWorld/);
 }
 weather.dispose();
});

test('umbrella cloth and its shaft meet above eye level without another draw',()=>{
 const {weather,camera}=fixture();
 weather.setMode('drizzle');weather.setUmbrella(true);weather.update(.1,1);
 const umbrella=weather.group.getObjectByName('Held rain umbrella');umbrella.updateMatrixWorld(true);
 assert.equal(umbrella.children.length,2);
 const [cloth,shaft]=umbrella.children;
 assert.equal(cloth.geometry.attributes.position.count,cloth.geometry.attributes.color.count);
 assert.ok(cloth.geometry.attributes.position.count/3<=500);
 for(const r of [.09,.39,.675]){
  // Through the centre of a paper panel, clear of the strut below it.
  const origin=camera.position.clone().add(new THREE.Vector3(.3+r*Math.sin(Math.PI/24),0,-.16-r*Math.cos(Math.PI/24)));
  const ray=new THREE.Raycaster(origin,new THREE.Vector3(0,1,0));
  const hit=ray.intersectObject(cloth)[0];
  assert.ok(hit&&Math.abs(hit.distance-(.735-.23*r/.70))<.01);
 }
 shaft.geometry.computeBoundingBox();
 assert.ok(shaft.position.y+shaft.geometry.boundingBox.max.y>=.735);
 weather.dispose();
});

test('preparation compiles hidden weather once through the caller guard and restores visibility',async()=>{
 const f=fixture();let calls=0;
 await f.weather.prepare(()=>{calls++;assert.ok(f.weather.group.getObjectByName('Quiet drizzle').visible);assert.ok(f.weather.group.getObjectByName('Held rain umbrella').visible);return Promise.resolve();});
 assert.equal(calls,1);assert.equal(f.weather.group.getObjectByName('Quiet drizzle').visible,false);assert.equal(f.weather.group.getObjectByName('Held rain umbrella').visible,false);
 f.weather.dispose();
});

test('weather changes retain the same GPU material graph and failed preparation releases visibility',async()=>{
 const f=fixture(),rain=f.weather.group.getObjectByName('Quiet drizzle'),material=rain.material;
 const version=material.version,position=material.positionNode,opacity=material.opacityNode;
 for(const mode of ['drizzle','clear','drizzle','clear']){f.weather.setMode(mode);f.weather.setUmbrella(mode==='drizzle');f.weather.update(.1,1);assert.equal(material.version,version);assert.equal(material.positionNode,position);assert.equal(material.opacityNode,opacity);}
 for(let i=0;i<30;i++)f.weather.update(.1,i);
 await assert.rejects(f.weather.prepare(()=>Promise.reject(Error('compile'))),/compile/);
 assert.equal(rain.visible,false);assert.equal(f.weather.group.getObjectByName('Held rain umbrella').visible,false);f.weather.dispose();
});

test('the real selected carriage roof remains dry as the existing train model departs',()=>{
 const trainGroup=new THREE.Group();trainGroup.position.set(0,10,0);
 const station={built:true,trainGroup,spec:{platformFloor:10,track:{origin:[0,0],east:[1,0],direction:[0,1]},train:{floor:10,carWidth:2.8,carLength:18,carCenters:[0],selectedCar:0}}};
 const f=fixture({assembly:{keihanStation:station}});f.weather.setMode('drizzle');f.camera.position.set(0,11.7,0);f.weather.update(.1,1);
 assert.equal(f.weather.stats.shelter,'keihan-selected-car');
 trainGroup.position.z=12;f.camera.position.z=12;f.weather.update(.1,1.1);assert.equal(f.weather.stats.shelter,'keihan-selected-car');
 f.camera.position.z=0;f.weather.update(.1,1.2);assert.equal(f.weather.sheltered,false);f.weather.dispose();
});

test('canonical mountain covers classify from emitted metadata with the fixed four-mask shader budget',()=>{
 const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url))),root=new THREE.Group(),colliders=[];
 const materials={entryStoneMat:new THREE.MeshStandardMaterial(),plasterMat:new THREE.MeshStandardMaterial()};
 const mitsurugi=buildMappedRoofCanopies(root,features,{height:()=>183},{},colliders),okusha=buildOkushaMappedSheltersR102(root,features,materials,()=>62.56,colliders);
 const owner=new THREE.Group();owner.name='Yotsutsuji mapped tea houses';root.add(owner);const yotsutsuji=buildYotsutsujiContextR95(root,features,{});
 const metadata=registeredZenShelters({features,colliders,mitsurugi,okusha,yotsutsuji}),shop=createSuehiroyaSummit({buildings:features.buildings,ground:()=>229,walkHeight:()=>231,materials});
 const f=fixture({assembly:{zenShelters:metadata},shop});f.weather.setMode('drizzle');
 const masks=zenShelters({zenShelters:metadata},shop);assert.ok(masks.some(s=>s.id==='suehiro-front-roof'));
 for(const id of ['mitsurugi-canopy','okusha-temizuya','yotsutsuji-annex-canopy','suehiro-front-roof']){
  const m=masks.find(s=>s.id===id),x=m.points.reduce((n,p)=>n+p[0]/4,0),z=m.points.reduce((n,p)=>n+p[2]/4,0);
  f.camera.position.set(x,m.floor+1.7,z);f.weather.update(.1,1);assert.equal(f.weather.stats.shelter,id);
  f.camera.position.y=m.roofY+.2;f.weather.update(.1,2);assert.notEqual(f.weather.stats.shelter,id);
 }
 assert.equal(f.weather.stats.shelterMaskSlots,4);assert.equal(f.weather.stats.draws,1);f.weather.dispose();shop.dispose();
});

test('street row shelter masks retain the actual gaps between the three emitted bay awnings',()=>{
 const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url))),terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
 const root=new THREE.Group(),surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z)),frontages=buildKeihanFrontages(root,features,surfaces),masks=zenShelters({keihanFrontages:frontages});root.updateMatrixWorld(true);
 for(const s of frontages.storefronts.filter(s=>s.kind.endsWith('-row'))){
  const a=s.points[s.edge],at=(u,v)=>[a[0]+s.t[0]*u+s.n[0]*v,a[2]+s.t[1]*u+s.n[1]*v],bay=s.width/3;
  if(s.kind==='red-awning-row')for(const boundary of [bay,bay*2])for(const offset of [-.07,0,.07]){
   const [x,z]=at(boundary+offset,.25),hits=new THREE.Raycaster(new THREE.Vector3(x,s.floor+4,z),new THREE.Vector3(0,-1,0),0,2).intersectObject(root,true);
   assert.equal(hits.length,0,'the real cloth roof leaves an open gap between bays');
   assert.equal(shelterAt({x,y:s.floor+1.7,z},masks),null,'a gap cannot grant rain cover');
  }
  for(let i=0;i<3;i++)for(const v of [.06,.25,.38]){
   const [x,z]=at(bay*(i+.5),v),hits=new THREE.Raycaster(new THREE.Vector3(x,s.floor+4,z),new THREE.Vector3(0,-1,0),0,2).intersectObject(root,true);
   assert.ok(hits.length,'bay interior has a real emitted roof');assert.ok(shelterAt({x,y:s.floor+1.7,z},masks));
  }
  assert.equal(masks.filter(m=>m.id.startsWith('shop-awning-'+s.id+'-bay-')).length,3);
 }
});

test('the market stays dry under its actual eaves and tea room, with rain just outside',()=>{
 const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url))),terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
 const root=new THREE.Group(),surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
 const lane=buildKeihanUrasando(root,features,surfaces);
 const masks=zenShelters({keihanUrasando:lane});root.updateMatrixWorld(true);
 assert.equal(masks.length,14);
 for(const s of lane.frontages){
  const point=v=>new THREE.Vector3(s.a[0]+s.t[0]*s.width*.42+s.n[0]*v,s.floor+1.7,s.a[2]+s.t[1]*s.width*.42+s.n[1]*v);
  for(const v of s.kind==='sando-chaya'?[.53,-1.21]:[.53]){
   const p=point(v),ray=new THREE.Raycaster(p,new THREE.Vector3(0,1,0),0,10);
   assert.ok(ray.intersectObject(root,true).length>0,s.id+' needs a physical cover');
   assert.equal(shelterAt(p,masks)?.id,'urasando-'+s.id);
  }
  assert.equal(shelterAt(point(.78),masks),null);
 }
 assert.deepEqual(zenShelters({keihanUrasando:{...lane,built:false}}),[]);
});

test('canonical Yotsutsuji public refuge has an actual overhead cover and current shelter metadata',()=>{
 const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url))),terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
 const root=new THREE.Group(),colliders=[],material=new THREE.MeshStandardMaterial(),legacy={materials:Object.fromEntries(['vermilionMat','roofMat','plasterMat','stoneMat','entryStoneMat','flagstoneMat','blackNemakiMat'].map(key=>[key,material])),torii:{fresh:material,weathered:material,geometry:new THREE.BoxGeometry(.01,.01,.01),blackGeometry:new THREE.BoxGeometry(.01,.01,.01)}};
 const ground=(x,z)=>x>790&&x<808&&z>-226&&z<-207?yotsuGrade(x,z,heightAt(terrain,x,z)):heightAt(terrain,x,z),surfaces=makePathSurfaces(features,ground);
 buildYotsutsuji(root,legacy,features,ground,colliders,surfaces);root.updateMatrixWorld(true);
 const position=new THREE.Vector3(800.5131902050628,165.94914999999995,-209.91984868909097);
 const hits=new THREE.Raycaster(position,new THREE.Vector3(0,1,0),0,1).intersectObject(root,true);
 assert.ok(hits.some(hit=>hit.point.y>position.y),'the manually reached pose is already under the original emitted tea-house cover');
 const report=buildYotsutsujiContextR95(root,features,legacy.materials),metadata=registeredZenShelters({yotsutsuji:report});
 const f=fixture({assembly:{zenShelters:metadata}});f.weather.setMode('drizzle');f.camera.position.copy(position);f.weather.update(.1,1);
 assert.equal(f.weather.stats.shelter,'yotsutsuji-annex-canopy');assert.equal(f.weather.sheltered,true);assert.equal(f.weather.stats.shelterMaskSlots,4);f.weather.dispose();
});

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
