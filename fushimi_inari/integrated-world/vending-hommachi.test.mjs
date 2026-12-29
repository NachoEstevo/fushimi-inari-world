import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildEntranceAreaSurfaces} from './entrance-area-surfaces.mjs';
import {buildInariParking} from './inari-parking.mjs';
import {buildInariStationFrontage} from './inari-station-frontage.mjs';
import {installKeihanStreetCommerce,planKeihanCommerce} from './keihan-street-commerce.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {createVendingOcclusion} from './vending-occlusion.mjs';
import {installDrinkMachineService} from './drink-machine-service.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const network=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const root=new Group(),colliders=[];
const parking=buildEntranceAreaSurfaces(root,read('sources/entrance-surfaces-r54'),features,network.terrainHeight,null,network);
const inariParking=buildInariParking(root,features,parking,read('sources/entrance-barriers'),network,null,colliders);
const inariStationFrontage=buildInariStationFrontage(root,features,network,{},colliders);
const assembly={root,colliders,inariParking,inariStationFrontage,legacy:{interactables:[]}};
const before=colliders.slice();
const commerce=installKeihanStreetCommerce(assembly);
const [blue,white]=commerce.machines;

test('both street anchors are optional and the single white MIO cabinet keeps its collider',()=>{
 assert.deepEqual(planKeihanCommerce({}).machines,[]);
 assert.deepEqual(planKeihanCommerce({inariParking:{drinkMachine:{id:'bad',position:[0,NaN,0],yaw:0}}}).machines,[]);
 assert.deepEqual(commerce.machines.map(m=>m.spec.id),['hommachi-npc-vending','mio-park-vending']);
 assert.equal(installKeihanStreetCommerce(assembly),commerce);
 assert.equal(commerce.stats.collidersAdded,1);
 assert.equal(colliders.length,before.length+1);
 assert.deepEqual(assembly.legacy.interactables,[blue.group,white.group]);
 const [box]=colliders.filter(s=>s.args.at(-1)==='photo_mio_drinks_machine');
 const [x,z,w,d,yaw,base,top]=box.args;
 assert.deepEqual(white.spec.position,[x,base,z]);
 assert.deepEqual([w,d],[.44,.325]);assert.ok(Math.abs(top-base-1.87)<1e-6);
 assert.ok(Math.cos(yaw-white.spec.yaw)<-.999);
 assert.equal(blue.spec.yaw,-Math.PI/2);
 assert.equal(blue.spec.color,'#14399c');
 const [u,y,v]=blue.spec.position;
 assert.ok(Math.hypot(u+153.10,y-34.051,v+12.646)<.003);
});

test('sides fit the concrete pad, MIO has only a front panel, and no extra atlas or light is required',()=>{
 let bytes=0;
 for(const {spec,group} of commerce.machines){
  const mio=!!spec.shell;
  const [x,y,z]=spec.position,s=Math.sin(spec.yaw),c=Math.cos(spec.yaw);
  let near=Infinity,far=-Infinity,base=Infinity,sides=new Set();
  group.traverseVisible(o=>{
   if(!o.isMesh)return;
   const {index,attributes}=o.geometry;
   bytes+=Object.values(attributes).reduce((n,a)=>n+a.array.byteLength,0)+(index?.array.byteLength??0);
   const p=attributes.position,point=new Vector3();
   for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
    const u=(point.x-x)*c-(point.z-z)*s,v=(point.x-x)*s+(point.z-z)*c;
    near=Math.min(near,v);far=Math.max(far,v);base=Math.min(base,point.y-y);
    assert.ok(Math.abs(u)<=(mio?.44:.525));
    assert.ok(point.y-y<=(mio?1.87:1.86)+1e-6,String([o.name,point.y-y]));
    if(!mio&&o.name.endsWith(' · print')&&Math.abs(u)>.52&&point.y-y>1)sides.add(Math.sign(u));
   }
  });
  assert.ok(near>=(mio?.314:-.281)&&far<=(mio?.456:.415),String([spec.id,near,far]));
  if(!mio){
   assert.ok(Math.abs(base)<1e-6);
   assert.equal(sides.size,2);
  }
 }
 assert.ok(bytes<470000,String(bytes));
 assert.equal(commerce.stats.drawBatches,18);
 assert.equal(commerce.stats.pointLights,0);
 assert.equal(commerce.stats.textureAtlases,2);
 assert.ok(commerce.stats.triangles<14500);
});

test('each of the 36 buttons and both trays faces usable pavement, with a separate served drink',()=>{
 const camera=new PerspectiveCamera(64,16/9,.01,300);
 const obstacles=new SpatialCollisionWorld();
 for(const {type,args}of colliders)type==='box'?obstacles.addBox(...args):obstacles.addCylinder(...args);
 const behind=createVendingOcclusion(colliders,commerce.machines);
 const targets=assembly.legacy.interactables;
 const input=createProximityInteractions({targets,camera,obstacles});
 const service=installDrinkMachineService({commerce,camera,walker:{mode:'walk',pause(){}},document:null});
 try{
  for(const m of commerce.machines){
   const {group,spec}=m,normal=new Vector3(Math.sin(spec.yaw),0,Math.cos(spec.yaw));
   const focus=group.userData.interactable.focus;
   const center=new Vector3(...spec.position);
   const position=d=>{
    const eye=camera.position.copy(center).addScaledVector(normal,d);
    eye.y=network.height(eye.x,eye.z)+1.67;
    camera.lookAt(focus.x,focus.y,focus.z);
    camera.updateMatrixWorld();
   };
   position(-1.4);assert.equal(input.find(true),null);
   position(2.31);
   const p=camera.position,q=obstacles.resolvePlayer(p.x,p.y,p.z);
   assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<.001);
   assert.equal(input.find(true),group);
   assert.equal(group.userData.interactable.prompt,'Choose a drink');
   assert.equal(m.productButtons.length,18);
   for(const target of [...m.productButtons,m.collectionTarget]){
    const point=new Vector3(...target.position).applyMatrix4(group.matrixWorld);
    assert.ok(point.distanceTo(p)<3.3);
    assert.equal(behind(p,point,m),false);
    assert.ok(point.sub(center).dot(normal)>.32);
   }
   const drink=m===blue?'coffee':'water';
   assert.equal(service.order(spec.id,drink),true);
   assert.equal(input.find(true).userData.interactable.prompt,'Preparing drink');
   for(let i=0;i<18;i++)service.update(.1);
   assert.equal(input.find(true).userData.interactable.prompt,'Collect drink');
   assert.equal(commerce.machines.filter(m=>m.can.visible).length,1);
   const result=input.run();
   assert.equal(result.event.machineId,spec.id);
   assert.equal(result.event.productId,drink);
   assert.equal(result.event.type,'drink.collected');
   assert.equal(m.can.visible,false);
   assert.equal(service.collect(spec.id),null);
   group.visible=false;assert.equal(input.find(true),null);group.visible=true;
  }
 }finally{service.dispose();}
});

test.after(()=>{
 commerce.dispose();commerce.dispose();
 assert.deepEqual(colliders,before);
 assert.equal(assembly.legacy.interactables.length,0);
 assert.ok(root.children.includes(inariStationFrontage.group));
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
