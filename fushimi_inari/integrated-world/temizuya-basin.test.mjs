import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {refineEntranceObjects} from './entrance-refinements.mjs';
import {refineTemizuyaDetails} from './temizuya-details.mjs';
import {installPrecinctLife} from './precinct-life.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';

function fixture(){
 const root=new THREE.Group(),g=new THREE.Group(),legacy={interactables:[]};
 g.position.set(-11.9,40.78,-14.04);g.rotation.y=-1.51;
 g.userData.zone='temizuya';root.add(g);
 const basin=new THREE.Mesh(new THREE.BoxGeometry(2.2,.86,1.25));
 basin.position.y=.65;basin.userData.interactable={title:'Temizuya'};legacy.interactables.push(basin);
 const water=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.98));
 water.rotation.x=-Math.PI/2;water.position.y=1.09;g.add(basin,water);
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
 try{
  assert.equal(refineEntranceObjects(g,{}),basin);
  const details=refineTemizuyaDetails(g);
  assert.equal(refineTemizuyaDetails(g),details);
 }finally{
  if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
 }
 return {root,g,legacy,basin,water,ladles:g.children.filter(o=>o.userData.ladle)};
}

test('ladles rest on the rack and remain operable through both cups and the basin',()=>{
 const {root,g,legacy,basin,ladles}=fixture();
 let splashes=0;
 const life=installPrecinctLife(root,legacy,{water:()=>splashes++});
 assert.equal(life.stats.ladles,2);
 assert.deepEqual(legacy.interactables,[basin,...ladles]);
 for(const ladle of ladles){
  assert.equal(ladle.parent,g);
  assert.ok(ladle.getObjectByName('rolled-ladle-rim')&&ladle.getObjectByName('ladle-handle-ferrule'));
  const handle=ladle.children.find(o=>o.geometry.parameters.depth===.85);
  assert.ok(Math.abs(ladle.position.y-handle.geometry.parameters.height/2-(1.174+.036))<.002);
  assert.match(ladle.userData.interactable.actions[0].run(),/pouring/);
 }
 assert.match(basin.userData.interactable.actions[0].label,/pour/);
 assert.equal(splashes,2);
});

test('the shared spun bowls stay open to the water and each ladle uses three meshes',()=>{
 const {root,ladles}=fixture();
 root.updateMatrixWorld(true);
 const cups=ladles.map(l=>l.getObjectByName('rolled-ladle-rim'));
 assert.equal(cups[0].geometry,cups[1].geometry);
 assert.equal(cups[0].material,cups[1].material);
 for(const cup of cups){
  assert.equal(cup.parent.children.length,3);
  const hit=(x,z)=>{
   const from=cup.localToWorld(new THREE.Vector3(x,.1,z));
   const ray=new THREE.Raycaster(from,new THREE.Vector3(0,-1,0));
   const first=ray.intersectObject(cup.parent)[0];
   assert.equal(first.object,cup);
   return cup.worldToLocal(first.point).y;
  };
  assert.ok(Math.abs(hit(.01,.05)+.072)<.0001,'base of the cup');
  assert.ok(hit(.005,.089)<-.07,'no ferrule or grip inside the cup');
  assert.ok(hit(.001,.107)>.005,'lip above the water line');
 }
});

test('local stream and impact stay aligned after late spatial batching',()=>{
 const {root,g,legacy,water,ladles}=fixture();
 const retained=new Set(legacy.interactables);
 for(const ladle of ladles)ladle.traverse(o=>retained.add(o));
 const mouth=g.getObjectByName('bamboo-inlet-mouth').getWorldPosition(new THREE.Vector3());
 batchStaticScene(root,retained);
 assert.equal(water.parent,g);
 assert.equal(water.position.y,.96);
 const materials=[];
 root.traverse(o=>{if(o.material?.userData.waterAppearance)materials.push(o.material);});
 assert.deepEqual(materials,[water.material]);
 const points=water.geometry.attributes.position;
 const centre=first=>{
  const sum=new THREE.Vector3();
  for(let i=first;i<first+8;i++)sum.add(new THREE.Vector3().fromBufferAttribute(points,i));
  return sum.multiplyScalar(1/8);
 };
 assert.ok(water.localToWorld(centre(points.count-88)).distanceTo(mouth)<.002);
 assert.ok(centre(points.count-8).distanceTo(new THREE.Vector3(.68,.11,-.003))<1e-6);
 assert.ok(water.geometry.index.count/3<800);
 const {version}=water.material;
 for(const mode of ['night','gold','day']){
  water.material.userData.waterAppearance.setMode(mode);
  water.material.userData.waterAppearance.update(37);
  assert.equal(water.material.version,version);
 }
});

test('dressed stone lip surrounds the open wash area and receives the water plane',()=>{
 const {basin,water}=fixture();
 basin.geometry.computeBoundingBox();const bounds=basin.geometry.boundingBox;
 assert.ok(bounds.getSize(new THREE.Vector3()).distanceTo(new THREE.Vector3(2.2,.86,1.25))<1e-6);
 basin.updateWorldMatrix(true,false);
 const hit=x=>{
  const origin=basin.localToWorld(new THREE.Vector3(x,1,0));
  const result=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0)).intersectObject(basin,false)[0];
  return basin.worldToLocal(result.point).y+basin.position.y;
 };
 assert.ok(hit(1.01)>water.position.y+.11);
 assert.ok(hit(0)<water.position.y-.5);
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
