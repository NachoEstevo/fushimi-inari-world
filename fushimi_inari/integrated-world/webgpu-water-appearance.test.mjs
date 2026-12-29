import test from 'node:test';
import assert from 'node:assert/strict';
import {REVISION,Vector3,Mesh,PlaneGeometry} from 'three';

test('r180 water keeps stable node controls, authored levels and Shin-ike optics',{skip:!['180','186','187'].includes(REVISION)},async()=>{
 const {createWaterAppearance,createBasinWaterAppearance}=await import('./webgpu-water-appearance.mjs');
 for(const kind of ['pond','lake','shinike']){
  const material=createWaterAppearance({kind}),control=material.userData.waterAppearance,time=control.uniforms.uWaTime;
  assert.ok(material.isNodeMaterial);assert.ok(material.normalNode);assert.equal(material.positionNode,null);
  for(const mode of ['gold','night','day']){control.setMode(mode);control.update(12);assert.equal(control.uniforms.uWaTime,time);assert.equal(time.value,12);}
  assert.throws(()=>control.update(-1),/nonnegative/);assert.throws(()=>control.setMode('invalid'),/day, gold or night/);
  assert.equal(material.transparent,kind==='shinike');
  if(kind==='shinike'){assert.equal(material.ior,1.333);assert.ok(material.opacityNode);assert.ok(material.roughnessNode);assert.equal(material.depthWrite,false);}
 }
 const basin=createBasinWaterAppearance(null);assert.ok(basin.positionNode);assert.ok(basin.normalNode);
 basin.userData.waterAppearance.setMode('night');assert.equal(basin.envMapIntensity,.08);
});

test('r180 Shin-ike probe preserves bounded appearance caching and releases old output',{skip:!['180','186','187'].includes(REVISION)},async()=>{
 const {createWaterAppearance}=await import('./webgpu-water-appearance.mjs');
 const {installShinikeReflections}=await import('./webgpu-shinike-reflections.mjs');
 const material=createWaterAppearance({kind:'shinike'}),water=new Mesh(new PlaneGeometry(5,5),material);
 let captures=0,disposed=0,time=0;
 const reflection=installShinikeReflections({water,now:()=>time},()=>{captures++;return {texture:{},dispose(){disposed++;}};});
 reflection.update(new Vector3(1000,0,0),'day');assert.equal(captures,0);
 reflection.update(new Vector3(),'day');time=1000;reflection.update(new Vector3(),'day');assert.equal(captures,1);
 reflection.update(new Vector3(),'night');time=2000;reflection.update(new Vector3(),'night');assert.equal(captures,2);assert.equal(disposed,1);
 reflection.dispose();reflection.dispose();assert.equal(disposed,2);assert.equal(material.envMap,null);
});

test('native probe retains one generator and two alternating textures until disposal',{skip:!['180','186','187'].includes(REVISION)},async()=>{
 const THREE=await import('three/webgpu');
 const {createWaterAppearance}=await import('./webgpu-water-appearance.mjs');
 const {installShinikeReflections}=await import('./webgpu-shinike-reflections.mjs');
 const original=THREE.PMREMGenerator.prototype.fromScene,generators=new Set(),targets=new Set(),environments=[];let releases=0;
 THREE.PMREMGenerator.prototype.fromScene=function(scene,sigma,near,far,{renderTarget}){
  if(REVISION==='187'){
   this._setSize(256);const native=this._allocateTarget();
   try{
    assert.equal(renderTarget.constructor,native.constructor);assert.equal(renderTarget.width,native.width);assert.equal(renderTarget.height,native.height);assert.equal(renderTarget.depthBuffer,native.depthBuffer);
    for(const key of ['mapping','type','minFilter','magFilter','generateMipmaps','colorSpace','isPMREMTexture'])assert.equal(renderTarget.texture[key],native.texture[key],key);
    assert.deepEqual(renderTarget.texture.mipmaps,native.texture.mipmaps);
   }finally{native.dispose();}
  }
  environments.push(scene.environment);generators.add(this);if(!targets.has(renderTarget)){targets.add(renderTarget);renderTarget.addEventListener('dispose',()=>releases++);}return renderTarget;
 };
 const renderer={xr:{enabled:false},shadowMap:{autoUpdate:true,needsUpdate:false},autoClear:true,
  getRenderTarget:()=>null,getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,getClearColor:v=>v,getClearAlpha:()=>1,
  getViewport:v=>v,getScissor:v=>v,getScissorTest:()=>false,setClearColor(){},setRenderTarget(){},setViewport(){},setScissor(){},setScissorTest(){}};
 const water=new THREE.Mesh(new THREE.PlaneGeometry(5,5),createWaterAppearance({kind:'shinike'})),scene=new THREE.Scene();scene.environment=new THREE.Texture();const environment=scene.environment;scene.add(water);
 let centered=false,restores=0;
 const sky={centerForCapture(point){
  assert.equal(centered,false);assert.ok(Math.abs(point.y-.12)<1e-7);centered=true;
  return ()=>{centered=false;restores++;};
 }};
 let time=0;const reflection=installShinikeReflections({renderer,scene,water,sky,now:()=>time});
 try{
  const textures=[],nodes=[];
  for(const key of ['day','gold','night','day']){
   water.material.userData.waterAppearance.setMode(key);
   reflection.update(new Vector3(),key);time+=1000;reflection.update(new Vector3(),key);
   textures.push(water.material.envMap);nodes.push(water.material.envNode);
   assert.equal(centered,false);
   assert.equal(water.material.envNode.value,water.material.envMap);
   assert.equal(water.material.envMapIntensity,key==='night'?1.86:1.15);
  }
  assert.equal(new Set(nodes).size,1);assert.equal(restores,4);
  assert.ok(environments.every(value=>value===environment));assert.equal(scene.environment,environment);
  assert.equal(reflection.stats.error,null);assert.equal(reflection.stats.captures,4);assert.equal(generators.size,1);assert.equal(targets.size,2);
  assert.equal(textures[0],textures[2]);assert.equal(textures[1],textures[3]);assert.notEqual(textures[0],textures[1]);assert.equal(releases,0);
  THREE.PMREMGenerator.prototype.fromScene=()=>{throw new Error('No probe');};
  reflection.update(new Vector3(),'unavailable');time+=1000;reflection.update(new Vector3(),'unavailable');
  assert.equal(centered,false);assert.equal(restores,5);assert.equal(reflection.stats.error,'No probe');
  assert.equal(scene.environment,environment);assert.equal(water.material.envNode.value,textures.at(-1));
  reflection.dispose();assert.equal(releases,2);assert.equal(water.material.envNode,null);
 }finally{reflection.dispose();THREE.PMREMGenerator.prototype.fromScene=original;}
});


test('Shin-ike capture coalesces stale looks until nearby and settled',{skip:!['180','186','187'].includes(REVISION)},async()=>{
 const {createWaterAppearance}=await import('./webgpu-water-appearance.mjs');
 const {installShinikeReflections}=await import('./webgpu-shinike-reflections.mjs');
 const water=new Mesh(new PlaneGeometry(5,5),createWaterAppearance({kind:'shinike'}));
 let time=0,captures=0;
 const reflection=installShinikeReflections({water,now:()=>time},()=>{captures++;return {texture:{},dispose(){}};});
 const update=(t,x,key)=>{time=t;reflection.update(new Vector3(x,0,0),key);};
 update(0,91,'day');update(1500,91,'day');assert.equal(captures,0);
 update(1600,20,'day');update(1700,19,'gold');update(2000,18,'night');
 update(3000,17,'night');assert.equal(captures,0);
 update(3299,17,'night');assert.equal(captures,0);
 update(3300,17,'night');assert.equal(captures,1);
 const previous=water.material.envMap;
 update(3400,17,'gold');assert.equal(water.material.envMap,previous);
 update(4100,17,'day');update(4400,17,'day');assert.equal(captures,1);
 update(5100,17,'day');assert.equal(captures,2);
 reflection.dispose();
});

test('Shin-ike failed stable capture does not retry every frame',{skip:!['180','186','187'].includes(REVISION)},async()=>{
 const {createWaterAppearance}=await import('./webgpu-water-appearance.mjs');
 const {installShinikeReflections}=await import('./webgpu-shinike-reflections.mjs');
 const water=new Mesh(new PlaneGeometry(5,5),createWaterAppearance({kind:'shinike'}));
 let time=0,captures=0;
 const reflection=installShinikeReflections({water,now:()=>time},()=>{captures++;throw Error('capture failed');});
 reflection.update(new Vector3(),'day');time=1000;reflection.update(new Vector3(),'day');
 time=10000;reflection.update(new Vector3(),'day');assert.equal(captures,1);
 assert.equal(reflection.stats.error,'capture failed');assert.equal(water.material.envMap,null);
 reflection.dispose();
});


test('Shin-ike does not capture during normal per-frame walking',{skip:!['180','186','187'].includes(REVISION)},async()=>{
 const {createWaterAppearance}=await import('./webgpu-water-appearance.mjs');
 const {installShinikeReflections}=await import('./webgpu-shinike-reflections.mjs');
 const water=new Mesh(new PlaneGeometry(5,5),createWaterAppearance({kind:'shinike'}));
 let time=0,captures=0;
 const reflection=installShinikeReflections({water,now:()=>time},()=>{captures++;return {texture:{},dispose(){}};});
 const position=new Vector3();reflection.update(position,'day');
 for(let frame=1;frame<=120;frame++){
  time=frame*16;position.x=frame*.05;reflection.update(position,'day');
 }
 assert.equal(captures,0,'small frame displacements still represent continuous walking');
 time+=299;reflection.update(position,'day');assert.equal(captures,0);
 time+=1;reflection.update(position,'day');assert.equal(captures,1);
 reflection.dispose();
});

test('the reflected tree line encloses translated and rotated water with 2.4 metres of bank clearance',{skip:REVISION!=='187'},async()=>{
 const {pondProbeHull}=await import('./webgpu-shinike-reflections.mjs');
 const water=new Mesh(new PlaneGeometry(35,57).rotateX(-Math.PI/2));
 water.rotation.y=.35;water.position.set(550,65,-100);water.updateMatrixWorld();
 const center=water.position.clone();center.y+=.12;
 const {nx,nz,distance}=pondProbeHull(water,center);
 const p=water.geometry.attributes.position,v=new Vector3();
 for(let k=0;k<4;k++){
  let nearest=Infinity;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(water.matrixWorld).sub(center);
   nearest=Math.min(nearest,(distance[k]-v.x*nx[k]-v.z*nz[k])/Math.hypot(nx[k],nz[k]));
  }
  assert.ok(Math.abs(nearest-2.4)<1e-6);
 }
 water.geometry.dispose();water.material.dispose();
});

test('a prepared checkpoint warms the pond on arrival once, distant destinations and later idle frames do not recapture',{skip:REVISION!=='187'},async()=>{
 const {createWaterAppearance}=await import('./webgpu-water-appearance.mjs');
 const {installShinikeReflections}=await import('./webgpu-shinike-reflections.mjs');
 const water=new Mesh(new PlaneGeometry(50,30),createWaterAppearance({kind:'shinike'}));
 let time=0;
 const events=[],select=()=>events.push('select');
 const probe=installShinikeReflections({water,now:()=>time},()=>{
  events.push('capture');
  return {texture:{},dispose(){}};
 });
 const nearby=new Vector3(5,1,1);
 assert.equal(probe.arrive(nearby,'day',select),false);
 await probe.prepare();events.length=0;
 assert.equal(probe.arrive(new Vector3(200,2,0),'day',select),false);
 assert.equal(probe.arrive(nearby,'day',select),true);
 assert.equal(probe.arrive(nearby,'day',select),false);
 probe.update(nearby,'day');time=1500;probe.update(nearby,'day');
 assert.deepEqual(events,['select','capture']);
 assert.equal(probe.arrive(nearby,'gold',select),true);
 probe.dispose();
 assert.equal(probe.arrive(nearby,'night',select),false);
 assert.deepEqual(events,['select','capture','select','capture']);
 water.geometry.dispose();water.material.dispose();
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
