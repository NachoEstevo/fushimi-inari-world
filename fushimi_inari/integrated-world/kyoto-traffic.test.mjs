import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {roadLanes,lanePoint} from './kyoto-traffic-paths.mjs';
import {lampState,signalCycle,trafficLights} from './kyoto-traffic-lights.mjs';
import {advanceLane,populateLane,streetTraffic} from './kyoto-traffic.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {signal} from './kyoto-kawabata.mjs';
import {cityUV} from './kyoto-central-prints.mjs';

const survey=JSON.parse(readFileSync(new URL('../geography/kyoto/central/survey.json',import.meta.url)));
const lanes=roadLanes(survey.paths);
const districtLanes=['west','gojo'].flatMap(name=>{
 const {paths,traffic}=JSON.parse(readFileSync(new URL('../geography/kyoto/'+name+'/survey.json',import.meta.url)));
 return roadLanes(paths,traffic);
});
const away={x:0,y:38,z:0};

test('signals run in the original mesh with two clearance intervals per cycle',()=>{
 const control=trafficLights(),group=new THREE.Group(),p=railParts(cityUV);
 signal(p,0,0,0,0,true);signal(p,1,0,0,0,false);
 const material=new THREE.MeshBasicMaterial(),mesh=p.flush(group,material,'paired lights');
 control.attach(mesh,p);
 const color=mesh.geometry.attributes.color;
 assert.equal(p.lenses.length,10);
 for(let i=0;i<signalCycle;i++){
  const green=lampState(i),cross=lampState(i,false);
  assert.ok(green===2||cross===2);
  for(const {primary,index,start,end}of p.lenses){
   const lit=(primary?green:cross)===index;
   for(let j=start;j<end;j++)assert.equal(Math.max(color.getX(j),color.getY(j))>1,lit);
  }
  control.advance(1,i);
  control.advance(1,i); // A second active district reports the same frame.
 }
 assert.equal(control.clock,0);
 assert.equal(color.version,6);
 assert.equal(group.children.length,1);
 mesh.geometry.dispose();material.dispose();
 assert.equal(control.batches,0);
});

test('both directions follow their stop lines and maintain braking distance through four cycles',()=>{
 const all=[...lanes,...districtLanes];
 assert.deepEqual(all.map(l=>l.id),Array.from({length:16},(_,i)=>i));
 for(const lane of all){
  const fleet=populateLane(lane),{cars}=fleet;
  const previous=cars.map(c=>c.s),speeds=cars.map(c=>c.speed);
  let passed=0,waited=0;
  for(let j=0;j<4*signalCycle*20;j++){
   const time=j/20;
   advanceLane(fleet,.05,time,away);
   for(let i=0;i<cars.length;i++){
    const c=cars[i],lead=cars[(i+1)%cars.length];
    const gap=(lead.s-c.s+lane.length)%lane.length-lead.half-c.half;
    assert.ok(gap>2.19);
    assert.ok(c.speed>=0&&c.speed<=7.4&&speeds[i]-c.speed<.159);
    if(!c.speed)waited++;
    for(const {s,main} of lane.stops)if(previous[i]+c.half<s&&c.s+c.half>=s){
     assert.notEqual(lampState(time,main),2);
     passed++;
    }
    previous[i]=c.s;speeds[i]=c.speed;
   }
  }
  assert.ok(waited>0&&passed>10);
 }
});

test('a pedestrian at street level stops a vehicle, the same XZ on an upper floor does not',()=>{
 const lane=lanes[0],fleet=populateLane(lane),car=fleet.cars[0];
 const eye=lanePoint(lane,car.s+24,{y:31.7});
 car.y=30;
 for(let j=0;j<220;j++)advanceLane(fleet,.05,j*.05,eye);
 assert.equal(car.speed,0);
 const clearance=Math.hypot(car.x-eye.x,car.z-eye.z)-car.half;
 assert.ok(clearance>2&&clearance<2.5);
 eye.y+=7.5;
 for(let j=0;j<50;j++)advanceLane(fleet,.05,12+j*.05,eye);
 assert.ok(car.speed>3);
});

test('moving models are instanced, pause with the viewer and release their buffers',()=>{
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
 const signals=trafficLights(),material=new THREE.MeshBasicMaterial();
 const traffic=streetTraffic(scene,survey,()=>30,{material,signals});
 camera.position.set(-1309,31.77,-1865.2);
 traffic.update(camera,0);traffic.update(camera,.1);
 assert.ok(scene.children.length>0&&scene.children.length<=3);
 let released=0;
 for(const mesh of scene.children){
  assert.ok(mesh.isInstancedMesh&&!mesh.castShadow);
  mesh.geometry.addEventListener('dispose',()=>released++);
 }
 const frames=()=>scene.children.map(o=>o.instanceMatrix.array.slice(0,16*o.count));
 const initial=frames();
 traffic.update(camera,5,{blocked:true});traffic.update(camera,7,{reducedMotion:true});
 assert.deepEqual(frames(),initial);
 traffic.update(camera,8);traffic.update(camera,8.1);
 assert.notDeepEqual(frames(),initial);
 const n=scene.children.length;
 traffic.dispose();material.dispose();
 assert.equal(released,n);
 assert.equal(scene.children.length,0);
});

test('night headlights share one road batch and release the texture when the district unloads',()=>{
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
 const signals=trafficLights(),material=new THREE.MeshBasicMaterial();
 const traffic=streetTraffic(scene,survey,()=>30,{material,signals});
 const first=populateLane(lanes[0]).cars[0];
 camera.position.set(first.x,31.7,first.z+11);
 traffic.setLight(.12,0);traffic.update(camera,0);
 assert.equal(scene.getObjectByName('Kyoto · light on the road'),undefined);
 traffic.setLight(.96,1);traffic.update(camera,.04);
 const pool=scene.getObjectByName('Kyoto · light on the road');
 assert.ok(pool.isInstancedMesh&&pool.count>0&&scene.children.length<=4);
 assert.ok(pool.instanceMatrix.array.every(Number.isFinite));
 assert.equal(pool.material.depthWrite,false);
 let disposed=0;pool.material.map.addEventListener('dispose',()=>disposed++);
 traffic.setLight(.12,0);traffic.update(camera,.08);
 assert.equal(pool.visible,false);
 traffic.dispose();material.dispose();
 assert.equal(disposed,1);
 assert.equal(scene.children.length,0);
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
