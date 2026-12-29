import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildKumatakaTakeyaFrontage} from './kumataka-takeya-frontage.mjs';
import {buildTakeyaKeepsakes} from './takeya-keepsakes.mjs';
import {halfGofukumochi,coffeeService} from './takeya-counter-goods.mjs';
import {textureTierURL} from './texture-streaming.mjs?v=repair-20261025b';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
function fixture(){
 const root=new THREE.Group(),materials={stoneMat:new THREE.MeshStandardMaterial()},colliders=[],interactables=[];
 const surfaces={height:()=>66.31,terrainHeight:()=>66.31};
 const frontage=buildKumatakaTakeyaFrontage(root,features,surfaces,materials,colliders);
 return {root,materials,colliders,interactables,frontage};
}
test('photo-inspired products occupy the registered shop recess and leave paths and colliders intact',()=>{
 const f=fixture(),before=JSON.stringify(f.colliders),r=buildTakeyaKeepsakes(f.root,f.frontage,f.materials,f.interactables);
 assert.equal(r.built,true);assert.equal(r.toriiMagnets,6);assert.equal(r.mochi,2);assert.equal(r.coffeeServices,1);assert.equal(r.cutHalves,2);assert.equal(r.basketPackets,15);assert.equal(r.servingPlates,2);assert.equal(r.shelfParcels,16);assert.equal(r.baskets,3);
 assert.equal(r.extraLights,0);assert.equal(r.extraColliders,0);assert.ok(r.batches<=8);assert.ok(r.triangles<3866);
 assert.equal(JSON.stringify(f.colliders),before);assert.equal(f.interactables.length,1);
 const group=f.interactables[0];group.updateWorldMatrix(true,true);
 const {a,b,length,inward:[nx,nz],openingCenter,openingWidth}=f.frontage.frontage;
 const ux=(b[0]-a[0])/length,uz=(b[2]-a[2])/length,v=new THREE.Vector3();
 group.traverse(o=>{if(!o.isMesh)return;assert.equal(o.castShadow,false);const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);assert.ok(v.toArray().every(Number.isFinite));
   const s=(v.x-a[0])*ux+(v.z-a[2])*uz,d=(v.x-a[0])*nx+(v.z-a[2])*nz;
   assert.ok(s>openingCenter-openingWidth/2&&s<openingCenter+openingWidth/2);
   assert.ok(d>.20&&d<1.06,'products stay behind the facade, inside the existing display recess');
   assert.ok(v.y>=f.frontage.floor-.001&&v.y<f.frontage.floor+2);
  }
 });
 assert.equal(buildTakeyaKeepsakes(f.root,f.frontage,f.materials,f.interactables),r);assert.equal(f.interactables.length,1);
 assert.ok(group.userData.interactable.directAction().length<100);
});
test('both tiers fetch the same small atlas and the four counter surfaces share its texture',()=>{
 const f=fixture();buildTakeyaKeepsakes(f.root,f.frontage,f.materials,f.interactables);
 const group=f.interactables[0],materials=group.children.map(o=>o.material);
 const names=['Takeya printed packets','Takeya split bamboo weave','Takeya powdered and cut mochi','Takeya wheel-thrown saucers'];
 const maps=names.map(name=>materials.find(m=>m.name===name)?.map);
 assert.ok(maps[0]);assert.ok(maps.every(m=>m===maps[0]));
 const wanted=new URL('../assets/textures/takeya-counter-v1.webp',import.meta.url).href;
 const balanced=textureTierURL(wanted,'balanced');assert.equal(balanced,textureTierURL(wanted,'high'));
 const payload=fs.readFileSync(new URL(balanced));
 assert.equal(payload.subarray(8,12).toString(),'WEBP');assert.ok(payload.length<28*1024);
});

test('the counter borrows the architectural cedar and runs its grain along the top boards',()=>{
 const root=new THREE.Group(),targets=[],map=new THREE.Texture();
 const frontage={floor:0,frontage:{a:[0,0,0],b:[6,0,0],length:6,inward:[0,1],openingCenter:3,openingWidth:3}};
 const library={getMaps:kind=>{assert.equal(kind,'timber');return {map};}};
 buildTakeyaKeepsakes(root,frontage,{architecturalSurfaceLibrary:library},targets);
 const wood=targets[0].children.find(o=>o.material.name==='Takeya oiled counter boards');
 assert.equal(wood.material.map,map);
 const {position,normal,uv}=wood.geometry.attributes;
 const top=[];
 for(let i=0;i<position.count;i++){
  if(normal.getY(i)>.99&&Math.abs(position.getY(i)-.79)<1e-5)top.push(i);
 }
 assert.equal(top.length,6);
 const left=top.reduce((a,b)=>position.getX(a)<position.getX(b)?a:b);
 const right=top.find(i=>position.getX(i)>position.getX(left)+1&&Math.abs(position.getZ(i)-position.getZ(left))<1e-5);
 assert.ok(Math.abs(uv.getX(right)-uv.getX(left))<1e-5);
 assert.ok(uv.getY(right)>uv.getY(left)+1);
});

test('scoop lips rise toward the shop, shelf prints face the path and basket packets face up',()=>{
 for(const direction of [-1,1]){
  const root=new THREE.Group(),targets=[],frontage={floor:0,frontage:{a:[0,0,0],b:[6,0,0],length:6,inward:[0,direction],openingCenter:3,openingWidth:3}};
  buildTakeyaKeepsakes(root,frontage,{},targets);const group=targets[0];group.updateWorldMatrix(true,true);
  const packets=group.children.find(o=>o.material.name==='Takeya printed packets');
  const p=packets.geometry.attributes.position,n=packets.geometry.attributes.normal,uv=packets.geometry.attributes.uv;
  const basketSlots=new Set(),shelfSlots=new Set();
  for(let i=0;i<p.count;i++){
   if(p.getY(i)<.94){
    assert.ok(n.getY(i)>.5,'printing on the laid packets is visible from above');basketSlots.add(Math.floor(uv.getX(i)*4));
   }else{
    assert.ok(direction*n.getZ(i)<-.5,'shelf packet faces the public opening');shelfSlots.add(Math.floor(uv.getX(i)*4));
   }
  }
  assert.deepEqual([...basketSlots].sort(),[0,1,2]);assert.deepEqual([...shelfSlots].sort(),[0,1,2,3]);
  const scoop=group.children.find(o=>o.material.name==='Takeya split bamboo weave').geometry.attributes.position;
  let front=0,rear=0;
  for(let i=0;i<scoop.count;i++){
   const d=(scoop.getZ(i)+group.position.z)*direction;
   if(d<.37)front=Math.max(front,scoop.getY(i));
   if(d>.59)rear=Math.max(rear,scoop.getY(i));
  }
  assert.ok(front>.79&&rear>front+.04,'scoops open toward the visitor');
 }
});

test('the exposed bean face meets the edge of the cut dough and faces out of the half',()=>{
 const {body,section}=halfGofukumochi(),bp=body.attributes.position,sp=section.attributes.position,normal=section.attributes.normal;
 const border=new Set();
 for(let i=0;i<bp.count;i++)if(Math.abs(bp.getZ(i))<1e-6)border.add([bp.getX(i),bp.getY(i)].map(x=>Math.round(x*1e5)).join());
 for(let i=1;i<sp.count;i++){
  assert.ok(border.has([sp.getX(i),sp.getY(i)].map(x=>Math.round(x*1e5)).join()));
  assert.ok(normal.getZ(i)<-.99);assert.equal(sp.getZ(i),0);
 }
});
test('the photographed coffee cup has an open ceramic lip, inset crema and a separate curved handle',()=>{
 const {porcelain:[,cup,handle],coffee}=coffeeService();
 cup.computeBoundingBox();coffee.computeBoundingBox();handle.computeBoundingBox();
 assert.ok(cup.boundingBox.max.y-coffee.boundingBox.max.y>.006);
 assert.ok(coffee.boundingBox.max.x<cup.boundingBox.max.x-.003);
 assert.ok(handle.boundingBox.max.x>cup.boundingBox.max.x+.020);
 const normal=coffee.attributes.normal;assert.ok(normal.getY(0)>.99);
});
test('missing frontage adds no invented store or interaction',()=>{
 const root=new THREE.Group(),targets=[];assert.equal(buildTakeyaKeepsakes(root,null,{},targets).built,false);
 assert.equal(root.children.length,0);assert.equal(targets.length,0);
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
