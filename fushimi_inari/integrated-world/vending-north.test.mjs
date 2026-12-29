import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildKeihanUrasando} from './keihan-urasando.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {installKeihanStreetCommerce} from './keihan-street-commerce.mjs';
import {installDrinkMachineService} from './drink-machine-service.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createVendingOcclusion} from './vending-occlusion.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const paths=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const root=new Group(),colliders=[];
buildKeihanUrasando(root,features,paths,{},colliders);
const keihanStreetContext=buildKeihanStreetContext(root,features,paths,{},colliders);
const assembly={root,colliders,keihanStreetContext,legacy:{interactables:[]}};
const initial=colliders.slice();
const commerce=installKeihanStreetCommerce(assembly);
const [north,south]=commerce.machines;

test('the two dark Hommachi cabinets share only fixed hardware and their culling group',()=>{
 assert.deepEqual(commerce.machines.map(m=>m.spec.id),['hommachi_north','hommachi_south']);
 assert.deepEqual(assembly.legacy.interactables,[north.group,south.group]);
 assert.notEqual(north.lamp,south.lamp);assert.notEqual(north.can,south.can);
 assert.equal(commerce.detailGroups.length,1);
 const bank=commerce.detailGroups[0];
 assert.ok(north.group.parent===bank&&south.group.parent===bank);
 const centres=commerce.machines.map(m=>m.group.getWorldPosition(new Vector3()));
 assert.ok(Math.abs(centres[0].distanceTo(centres[1])-1.178)<1e-4);
 assert.equal(commerce.stats.foodCounters,0);
 assert.equal(commerce.stats.collidersAdded,2);
 assert.equal(commerce.stats.pointLights,0);
 assert.equal(commerce.stats.textureAtlases,2);
 assert.ok(commerce.stats.drawBatches<=10);
 assert.ok(commerce.stats.triangles<=15500,String(commerce.stats.triangles));
 let bytes=0;const offset=new Vector3();
 bank.traverseVisible(o=>{
  if(!o.isMesh)return;
  const {index,attributes}=o.geometry;
  bytes+=Object.values(attributes).reduce((n,a)=>n+a.array.byteLength,0)+(index?.array.byteLength??0);
  const p=attributes.position;
  for(let i=0;i<p.count;i++){
   offset.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
   const m=commerce.machines[Number(offset.distanceToSquared(centres[0])>offset.distanceToSquared(centres[1]))];
   m.group.worldToLocal(offset);
   assert.ok(Math.abs(offset.x)<.523&&offset.y>=-1e-5&&offset.y<1.86&&Math.abs(offset.z*.8)<.415);
  }
 });
 assert.ok(bytes<470000,String(bytes));
});

test('either shelf can be selected from the same pavement without looking through its neighbor',()=>{
 const camera=new PerspectiveCamera(45,16/9,.2,1000),obstacles=new SpatialCollisionWorld();
 for(const {type,args}of colliders)type==='box'?obstacles.addBox(...args):obstacles.addCylinder(...args);
 const blocked=createVendingOcclusion(colliders,commerce.machines);
 const input=createProximityInteractions({targets:assembly.legacy.interactables,camera,obstacles});
 const service=installDrinkMachineService({commerce,camera,walker:{mode:'walk',pause(){}},document:null});
 try{
  const eye=camera.position.copy(commerce.detailGroups[0].position);eye.x-=2.31;
  eye.y=paths.height(eye.x,eye.z)+1.67;
  const q=obstacles.resolvePlayer(eye.x,eye.y,eye.z);
  assert.ok(Math.hypot(q.x-eye.x,q.z-eye.z)<.001);
  for(const m of commerce.machines){
   const focus=m.group.userData.interactable.focus;
   camera.lookAt(focus.x,focus.y,focus.z);camera.updateMatrixWorld();
   assert.equal(input.find(true)?.name,m.spec.id);
   assert.equal(m.productButtons.length,18);
   for(const t of [...m.productButtons,m.collectionTarget]){
    const target=m.group.localToWorld(new Vector3(...t.position));
    assert.ok(target.distanceTo(eye)<3.3);
    assert.equal(blocked(eye,target,m),false);
   }
   const drink=m===north?'green-tea':'coffee';
   assert.ok(service.order(m.spec.id,drink));
   for(let i=0;i<18;i++)service.update(.1);
   assert.ok(m.can.visible&&!(m===north?south:north).can.visible);
   assert.equal(input.find(true).userData.interactable.prompt,'Collect drink');
   const {event}=input.run();
   assert.equal(event.machineId,m.spec.id);assert.equal(event.productId,drink);
   assert.ok(!m.can.visible);
  }
  commerce.detailGroups[0].visible=false;
  assert.equal(input.find(true),null);
 }finally{service.dispose();}
});

test('a lone valid Hommachi anchor still owns its display when its neighbor is absent',()=>{
 const slot=keihanStreetContext.hommachiMachines[0],invalid={...slot,id:'blocked',position:[0,NaN,0]};
 const scene={root:new Group(),colliders:[],legacy:{interactables:[]},keihanStreetContext:{hommachiMachines:[invalid,slot,slot]}};
 const one=installKeihanStreetCommerce(scene);
 try{
  assert.equal(one.machines.length,1);
  assert.equal(one.detailGroups.length,1);
  assert.equal(one.machines[0].group,one.detailGroups[0]);
  assert.equal(one.machines[0].spec.id,slot.id);
  assert.equal(scene.colliders.length,1);
  assert.equal(scene.legacy.interactables.length,1);
 }finally{one.dispose();}
 assert.equal(scene.colliders.length,0);
 assert.equal(scene.legacy.interactables.length,0);
});

test.after(()=>{
 commerce.dispose();commerce.dispose();
 assert.deepEqual(assembly.colliders,initial);
 assert.equal(assembly.legacy.interactables.length,0);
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
