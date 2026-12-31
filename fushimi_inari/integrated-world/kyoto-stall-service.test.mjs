import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {installStreetFoodService} from './street-food-service.mjs';
import {counterSites,installStalls} from './kyoto-stall-service.mjs';
import {nishikiStall,fanStall} from './kyoto-east-places.mjs';
import {stalls,ekibenStall} from './kyoto-shop-stalls.mjs';

const asset=name=>readFileSync(new URL('../assets/'+name,import.meta.url));
function loadModel(name){
 const bytes=asset('models/visitors/'+name+'.glb');
 return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
}

test('Japanese performances cover all stalls, including the optional answers and handoffs',()=>{
 const lines=JSON.parse(asset('audio/encounters/catalog.json')).packs.flatMap(p=>p.lines);
 for(const {site} of counterSites([...stalls,nishikiStall,fanStall,ekibenStall])){
  const [welcome,,answer]=site.lines;
  for(const text of [welcome,answer,...site.menu.map(item=>site.farewell(item.id))]){
   assert.ok(lines.some(([en,ja])=>en===text&&ja),text);
  }
 }
});

for(const stall of [...stalls,nishikiStall,fanStall,ekibenStall])test(stall.id+' serves each order at the real lip and leaves a portable serving',async t=>{
 const scene=new THREE.Scene(),root=new THREE.Group(),camera=new THREE.PerspectiveCamera();
 scene.add(root);
 const assembly={root,legacy:{interactables:[]}};
 const food=installStreetFoodService({scene,camera,assembly,walker:{mode:'walk',pause(){}}});
 const points=stalls.includes(stall)?stalls:[stall];
 const store=installStalls(assembly,loadModel,points);
 t.after(()=>{store.dispose();food.dispose();});
 assert.equal(food.stats.boundVendors,points.length);
 const {site}=counterSites(points).find(row=>row.site.id===stall.id);
 camera.position.fromArray(stall.approach);camera.position.y+=1.7;
 let time=0;
 function tick(){
  const dt=1/30;
  food.update(dt);store.update(camera,time+=dt);food.afterCamera(dt);scene.updateMatrixWorld(true);
 }
 tick();
 assert.equal((await store.ready).loadedModels,points.length);
 tick();
 const seller=root.getObjectByName('Food attendant · '+site.id);
 assert.ok(seller.visible);
 const actions=seller.userData.interactable;
 const point=new THREE.Vector3(),hand=seller.getObjectByName('FistL');
 const pose=new THREE.Quaternion(),rest=pose.clone();
 assert.ok(hand);
 const limit=new THREE.Vector3().fromArray(site.counterPosition);
 for(const choice of site.menu){
  const serving=root.getObjectByName('Kyoto · '+choice.id);
  assert.ok(food.order(site.id,choice.id));
  assert.equal(food.order(site.id,choice.id),false);
  let lift=0,last;
  for(let i=0;i<60;i++){
   tick();
   hand.getWorldQuaternion(pose).normalize();
   if(last)assert.ok(last.angleTo(pose)<.8,'wrist stays continuous');
   last=pose.clone();
   assert.ok(hand.quaternion.angleTo(rest)<1.33,'no folded wrist');
   if(serving.visible)lift=Math.max(lift,serving.getWorldPosition(point).y-limit.y);
  }
  assert.ok(lift>.2&&lift<.3);
  assert.ok(serving.getWorldPosition(point).distanceTo(limit)<.002);
  assert.equal(actions.prompt,(food.held.group.visible?'Swap for ':'Take ')+choice.name);
  const picked=actions.directAction();
  assert.equal(picked.event.itemId,choice.id);
  assert.equal(food.collect(picked.event),true);
  assert.notEqual(food.held.group.getObjectByName('Kyoto · '+choice.id),serving);
  assert.equal(serving.visible,false);
  for(let n=0;n<40;n++)tick();
 }
 const last=site.menu.at(-1);
 const model=food.held.group.getObjectByName('Kyoto · '+last.id);
 let disposed=0;
 model.children[0].geometry.addEventListener('dispose',()=>disposed++);
 store.dispose();
 assert.equal(assembly.legacy.interactables.length,0);
 assert.equal(food.stats.sites,0);
 assert.equal(disposed,0);
 assert.equal(food.stats.held.carrying,true);
 if(stall===fanStall){
  const {fan}=model.userData;
  const positions=model.children[0].geometry.attributes.position;
  const shut=positions.array.slice();
  assert.equal(food.stats.held.bites,0);
  assert.equal(fan.open,false);
  assert.ok(food.held.eat());assert.equal(fan.open,true);
  for(let i=0;i<16;i++)food.afterCamera(1/30);
  assert.notDeepEqual(positions.array,shut);
  assert.ok(positions.array.every(Number.isFinite));
  const stable=positions.version;
  food.afterCamera(1/30);
  assert.equal(positions.version,stable,'idle fan does not upload');
  assert.ok(food.held.eat());
  for(let i=0;i<16;i++)food.afterCamera(1/30);
  assert.equal(fan.open,false);
  assert.deepEqual(positions.array,shut);
  assert.equal(food.stats.held.consumed,0);
  food.stow();
 }else for(let n=2;n>=0;n--){
  assert.ok(food.held.eat());
  for(let i=0;i<35;i++)food.afterCamera(1/30);
  assert.equal(food.stats.held.bites,n);
 }
 assert.equal(food.stats.held.carrying,false);
 assert.equal(disposed,1);
 food.dispose();
 assert.equal(assembly.mountStreetCounter,undefined);
 assert.equal(root.children.length,0);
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
