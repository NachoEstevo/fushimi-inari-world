import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createSunShadowSchedule} from './sun-shadow-schedule.mjs';
function fixture(quality='high'){
 const sun=new THREE.DirectionalLight(),position=new THREE.Vector3(10,20,30),offset=new THREE.Vector3(40,80,20);
 const schedule=createSunShadowSchedule({sun,quality});
 return {sun,position,offset,schedule,renderShadow:()=>{sun.shadow.needsUpdate=false;}};
}
for(const [quality,movingMs,idleMs] of [['high',1000/30,100],['balanced',1000/15,200]]){
 test(`${quality} moving cadence preserves atlas projection`,()=>{
  const {sun,position,offset,schedule,renderShadow}=fixture(quality);
  schedule.update(0,position,offset);renderShadow();
  const first=sun.position.clone(),target=sun.target.position.clone();
  position.x++;assert.equal(schedule.update(movingMs-1,position,offset),false);
  assert.ok(sun.position.equals(first));assert.ok(sun.target.position.equals(target));
  position.x++;assert.equal(schedule.update(movingMs,position,offset),true);
  assert.equal(sun.target.position.x,12);assert.equal(sun.target.position.y,18.3);
  assert.ok(sun.position.equals(sun.target.position.clone().add(offset)));
 });
 test(`${quality} idle dynamic casters refresh within maximum age`,()=>{
  const {position,offset,schedule,renderShadow}=fixture(quality);
  schedule.update(0,position,offset);renderShadow();
  assert.equal(schedule.update(idleMs-1,position,offset),false);
  assert.equal(schedule.update(idleMs,position,offset),true);renderShadow();
  assert.equal(schedule.update(idleMs*2,position,offset),true);
 });
}
test('external invalidations, light offsets, teleports and clock restarts refresh immediately',()=>{
 const {sun,position,offset,schedule,renderShadow}=fixture();
 schedule.update(100,position,offset);renderShadow();
 sun.shadow.needsUpdate=true;assert.equal(schedule.update(101,position,offset),true);renderShadow();
 schedule.invalidate();assert.equal(schedule.update(102,position,offset),true);renderShadow();
 offset.x+=0.01;assert.equal(schedule.update(103,position,offset),true);renderShadow();
 position.x+=9;assert.equal(schedule.update(104,position,offset),true);renderShadow();
 assert.equal(schedule.update(0,position,offset),true);
});
test('quality changes invalidate without resizing the fixed atlas',()=>{
 const {sun,position,offset,schedule,renderShadow}=fixture();sun.shadow.mapSize.set(2048,2048);
 schedule.update(0,position,offset);renderShadow();schedule.setQuality('balanced');
 assert.equal(schedule.update(1,position,offset),true);assert.equal(schedule.stats.intervalMs,200);
 assert.deepEqual(sun.shadow.mapSize.toArray(),[2048,2048]);
 assert.throws(()=>schedule.setQuality('unknown'),RangeError);
});
test('dispose restores ownership and stops updates',()=>{
 const {sun,position,offset,schedule}=fixture();assert.equal(sun.shadow.autoUpdate,false);
 schedule.dispose();schedule.dispose();assert.equal(sun.shadow.autoUpdate,true);
 assert.equal(sun.shadow.needsUpdate,true);assert.equal(schedule.update(0,position,offset),false);
});

for(const offset of [[-45,65,35],[-65,4.5,35],[-72,25,21]]){
 test('stationary architecture stays on the same texel grid for rays '+offset,()=>{
  const sun=new THREE.DirectionalLight(),shadow=sun.shadow;
  Object.assign(shadow.camera,{left:-40,right:40,bottom:-40,top:40,near:1,far:200});
  shadow.mapSize.set(2048,1024);
  const schedule=createSunShadowSchedule({sun});
  const position=new THREE.Vector3(800,164,-215),direction=new THREE.Vector3(...offset);
  const fixed=new THREE.Vector3(791,166,-216),clip=new THREE.Vector3();
  function project(t){
    assert.equal(schedule.update(t,position,direction),true);
    sun.target.updateMatrixWorld();sun.updateMatrixWorld();shadow.updateMatrices(sun);
    shadow.needsUpdate=false;
    clip.copy(fixed).project(shadow.camera);
    return [(clip.x+1)*1024,(clip.y+1)*512];
  }
  const start=project(0);
  for(let i=1;i<55;i++){
    position.x-=.123;position.z+=.035;position.y+=.018;
    const at=project(i*75);
    for(const [axis,value]of at.entries()){
      const delta=value-start[axis];
      assert.ok(Math.abs(delta-Math.round(delta))<1e-7);
    }
    assert.ok(Math.abs(shadow.camera.left+40)<=40/2048+1e-8);
    assert.ok(Math.abs(shadow.camera.top-40)<=40/1024+1e-8);
  }
  schedule.dispose();
  assert.equal(shadow.camera.left,-40);assert.equal(shadow.camera.top,40);
 });
}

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
