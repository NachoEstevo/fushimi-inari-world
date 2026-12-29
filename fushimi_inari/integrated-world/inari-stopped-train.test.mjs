import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {buildInariStationArrival} from './inari-station-arrival.mjs';
import {createTrainArrivalSequence} from './train-arrival-sequence.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
function make(){
 const station=buildInariStationArrival(new THREE.Group(),{},features,{height:()=>33.7});
 station.trainGroup.updateMatrixWorld(true);
 return station;
}

function scan(station,u,v,h,s=1){
 const {train,track}=station.spec;
 const [x,z]=track.local(u,v);
 const ray=new THREE.Raycaster(new THREE.Vector3(x,train.floor+h,z),new THREE.Vector3(s*track.east[0],0,s*track.east[1]),0,1.55-Math.abs(u));
 return ray.intersectObject(station.trainGroup,true);
}

test('all JR local side doors have working glass and a sealed header, including merged leaves',()=>{
 const st=make(),{carCenters,doorOffsets}=st.spec.train;
 for(const center of carCenters)for(const door of doorOffsets)for(const s of [-1,1]){
  for(const half of [-1,1]){
   const at=center+door+half*.178;
   const hits=scan(st,s*1.25,at,1.64,s);
   assert.equal(hits.length,1,'opaque backing or absent door glazing at '+at);
   assert.ok(hits[0].object.material.transparent);
   assert.ok(scan(st,s*1.25,at,.671,s).some(h=>!h.object.material.transparent));
  }
  const lintel=scan(st,1.25*s,center+door,2.151,s);
  assert.ok(lintel.some(h=>!h.object.material.transparent),'gap above door');
 }
});

test('both leaves enter real pockets through a continuous 1.30 m clear aperture',()=>{
 const st=make(),{selectedOffset:v,doorWidth}=st.spec.train;
 for(const progress of [.27,.71,1]){
  st.setDoorOpen(progress);st.trainGroup.updateMatrixWorld(true);
  const clear=Math.min(doorWidth/2,.68*progress);
  for(const side of [-1,1]){
   for(const h of [.094,.712,1.68,2.077]){
    assert.equal(scan(st,0,v+side*(clear-.002),h).length,0,'obstruction in opening');
    assert.ok(scan(st,0,v+side*(clear+.006),h).length,'missing moving edge or jamb');
   }
   const pocket=scan(st,1.21,v+side*.939,1.64);
   const skin=pocket.filter(h=>!h.object.material.transparent).map(h=>h.distance);
   assert.ok(Math.min(...skin)<.13&&Math.max(...skin)>.21,'leaf is not hidden inside the two skins');
  }
 }
});

test('JR arrival keeps both leaves coupled to the car, including a reduced-motion replay',()=>{
 const st=make(),{train,arrival}=st.spec;
 const base=st.trainGroup.position.clone();
 const leaves=[-1,1].map(s=>st.trainGroup.getObjectByName('Car 2 door 4 1 '+s));
 const led=st.trainGroup.getObjectByName('205 · local for Nara via Uji').material;
 assert.ok(led.userData.label.includes('奈良'));
 for(const reducedMotion of [false,true]){
  const run=createTrainArrivalSequence({...arrival,reducedMotion});
  st.setMode(reducedMotion?'night':'day');assert.equal(led.emissiveIntensity,reducedMotion?.8:.2);
  let state=run.start();
  const phases=new Set();
  for(let tick=0;tick<180;tick++){
   phases.add(state.phase);st.setTrainOffset(state.trainOffset);st.setDoorOpen(state.doorProgress);
   assert.equal(st.thresholdGroup.visible,Math.hypot(...state.trainOffset)<.05);
   assert.ok(Math.abs((leaves[1].position.z-leaves[0].position.z)-(.65+state.doorProgress*1.36))<1e-8);
   assert.ok(Math.abs((leaves[1].position.z+leaves[0].position.z)*.5-train.selectedOffset)<1e-8);
   if(!state.active)break;
   state=run.update(.1);
  }
  assert.equal(phases.has('moving'),!reducedMotion);
  for(const name of ['opening','disembarking','closing','complete'])assert.ok(phases.has(name));
  assert.ok(st.trainGroup.position.equals(base)&&state.controlsEnabled);
 }
});

test('single train budget covers all moving leaves, cab glass, lamps, wheels and contact shoe',()=>{
 const st=make(),{train,railTop}=st.spec;
 const bounds=new THREE.Box3(),worldToTrain=st.trainGroup.matrixWorld.clone().invert();
 let count=0,triangles=0,bytes=0,smoked=0,clear=0;
 st.trainGroup.traverse(node=>{
  assert.ok(!node.isLight);
  if(!node.isMesh)return;
  count++;const g=node.geometry;
  assert.equal(g.groups.length,0);
  triangles+=g.index.count/3;bytes+=g.index.array.byteLength;
  for(const a of Object.values(g.attributes))bytes+=a.array.byteLength;
  if(node.material.transparent){
   assert.ok(node.material.forceSinglePass&&node.receiveShadow&&!node.castShadow);
   const tint=g.attributes.color;
   for(let i=0;i<tint.count;i++){
    const opacity=tint.getW(i)*node.material.opacity;
    assert.ok(opacity>.16&&opacity<.68);
    if(opacity>.5)smoked++;else clear++;
   }
  }
  g.computeBoundingBox();
  const transform=worldToTrain.clone().multiply(node.matrixWorld);
  bounds.union(g.boundingBox.clone().applyMatrix4(transform));
 });
 assert.ok(smoked>0&&clear>smoked,'front windscreen film and clear side glass');
 assert.equal(count,st.stats.train.batches);
 assert.equal(triangles,st.stats.train.triangles);
 assert.ok(count<=12&&triangles<=33000&&bytes<2700000,JSON.stringify({count,triangles,bytes}));
 assert.ok(Math.max(-bounds.min.x,bounds.max.x)<=train.bodyHalfWidth+.00001);
 assert.ok(Math.abs(train.floor+bounds.min.y-railTop)<.001);
 assert.ok(Math.abs(train.floor+bounds.max.y-railTop-5.35)<.001);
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
