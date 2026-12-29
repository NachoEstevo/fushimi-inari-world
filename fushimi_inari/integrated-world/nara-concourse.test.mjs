import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {createRecordedSoundEvents} from './recorded-sound-events.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildInariStationArrival} from './inari-station-arrival.mjs';
import {installNaraGates} from './nara-fare-gates.mjs';
import {concourseUV} from './nara-concourse-art.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const floor=makePathSurfaces(features,()=>33.7);
const station=buildInariStationArrival(new THREE.Group(),{},features,floor);
const {spec,group}=station;
const world=new SpatialCollisionWorld();
for(const c of station.colliders)world.addBox(...c.args);
group.updateMatrixWorld(true);
function point(u,v,h=1.7){
 const [x,z]=spec.local(u,v);
 return new THREE.Vector3(x,spec.publicFloor+h,z);
}

test('one atlas and one fitted batch for the descent, without overlapping prints',()=>{
 const mesh=group.getObjectByName('JR Inari · ticket hall fittings and descent');
 assert.ok(mesh.isMesh&&mesh.geometry.index.count/3<4300);
 assert.equal(mesh.geometry.index.count/3,station.stats.concourse.triangles);
 const tiles=Object.entries(concourseUV);
 for(let i=0;i<tiles.length;i++){
  const [id,[a,b,c,d]]=tiles[i];
  assert.ok(a>0&&a<c&&c<1&&b>0&&b<d&&d<1,id);
  for(const [k,[x,y,s,t]]of tiles.slice(0,i)){
   assert.ok(x>c||s<a||y>d||t<b,k+' overlaps '+id);
  }
 }
 assert.ok(mesh.geometry.attributes.uv.array.every(n=>n>=0&&n<=1));
 const before=mesh.material.emissiveIntensity;
 station.setMode('night');assert.ok(mesh.material.emissiveIntensity>before);
 station.setMode('day');assert.equal(mesh.material.emissiveIntensity,before);
});

test('both approaches see the correct face of one board, and only the hands move with the light',()=>{
 const board=group.getObjectByName('JR Inari · ticket hall fittings and descent');
 for(const [u,id]of [[2.7,'departures'],[-3.4,'exit']]){
  const eye=point(u,.93,2.684),dir=point(.28,.93,2.684).sub(eye).normalize();
  const hit=new THREE.Raycaster(eye,dir).intersectObject(group,true)[0];
  const [a,b,c,d]=concourseUV[id];
  assert.equal(hit?.object.id,board.id,id+' obscured by '+hit?.object.name);
  assert.ok(hit.uv.x>a&&hit.uv.x<c&&hit.uv.y>b&&hit.uv.y<d);
 }
 station.setMode('gold');
 const gates=installNaraGates(station),hands=group.getObjectByName('JR Inari · departure clock hands');
 const positions=hands.geometry.attributes.position;
 const pose=()=>Array.from(positions.array);
 const gold=pose(),before=gates.leaves.instanceMatrix.version;
 station.setMode('day');const day=pose();station.setMode('night');const night=pose();
 assert.notDeepEqual(day,night);assert.notDeepEqual(day,gold);assert.notDeepEqual(night,gold);
 station.setMode('gold');assert.deepEqual(pose(),gold);
 assert.equal(gates.leaves.instanceMatrix.version,before);
 for(let i=0;i<positions.count;i++)assert.ok(new THREE.Vector3().fromBufferAttribute(positions,i).length()<.25);
 station.setMode('day');gates.dispose();assert.equal(hands.parent,null);
});

test('the actual tread tops meet the P2 sampler, while all three gate lanes are clear',()=>{
 const down=new THREE.Vector3(0,-1,0);
 let count=0;
 for(let u=-8.78;u<-4.24;u+=.047)for(const v of [-1,-.21,0,.24,1]){
  const o=point(u,v),y=station.surfaceHeight(o.x,o.z);
  const hit=new THREE.Raycaster(o,down,0,1.73).intersectObject(group,true)[0];
  assert.ok(hit&&Math.abs(hit.point.y-y)<.0001,'walking tread '+u+', '+v);
  count++;
 }
 assert.ok(count>450);
 for(let u=-2.34;u<2.65;u+=.061)for(const c of [-1.5,0,1.5])for(const v of [c-.224,c,c+.224]){
  const {x,y,z}=point(u,v),target=world.resolvePlayer(x,y,z,.28);
  assert.ok(Math.hypot(target.x-x,target.z-z)<.00001,'narrow gate '+u+', '+v);
 }
});

test('walking either way opens just the approached lane, with one recorded tap per pass',()=>{
 const gates=installNaraGates(station),events=createRecordedSoundEvents();
 assert.equal(gates,installNaraGates(station));assert.equal(gates.leaves.count,6);
 let t=0,plays=0;
 function step(u,v,h=1.7,paused=false){
  const p=point(u,v,h);
  gates.update(p,.05,paused);t+=.05;
  const sounds=events.update({position:p.toArray(),gate:gates,gateState:gates.state,time:t,paused});
  plays+=sounds.filter(s=>s==='gate').length;
 }
 for(const h of [0,1.7]){
  assert.equal(gates.canMove(point(-.4,0,h).toArray(),point(.6,0,h).toArray()),false);
 }
 step(-1,0,4.8);step(-1,0,1.7,true);
 assert.equal(gates.state.sequence,0);
 let passages=0;
 for(const dir of [1,-1])for(const [i,v]of [-1.5,0,1.5].entries()){
  for(let d=-2.28;d<=2.9;d+=.09){
   const u=.15+dir*d;step(u,v);
   assert.ok(gates.state.open.every((n,l)=>n>=0&&n<=1&&(i===l||!n)));
   const ok=gates.canMove(point(u,v).toArray(),point(u+.09*dir,v).toArray());
   assert.ok(ok);
   if(Math.abs(d)<.22)assert.equal(gates.state.open[i],1);
  }
  passages++;
  assert.equal(gates.state.sequence,passages);assert.equal(plays,passages);
  assert.deepEqual(gates.state.open,[0,0,0]);
 }
 const version=gates.leaves.instanceMatrix.version;
 for(let n=0;n<600;n++)step(88,-112);
 assert.equal(gates.leaves.instanceMatrix.version,version);
 gates.dispose();gates.dispose();assert.equal(gates.leaves.parent,null);
});

test('approach hysteresis allows hesitation without repeating the gate sound',()=>{
 const gates=installNaraGates(station);
 const go=u=>gates.update(point(u,0),.08,false);
 go(-1.3);go(-1.8);go(-1.2);go(-1.3);
 assert.equal(gates.state.sequence,1);
 assert.equal(gates.state.open[1],1);
 go(1.92);go(1.8);go(2.13);go(1.68);
 assert.equal(gates.state.sequence,1);
 go(3.4);go(4.47);go(5);go(.19);
 assert.equal(gates.state.open[1],1);assert.equal(gates.state.sequence,2);
 gates.dispose();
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
