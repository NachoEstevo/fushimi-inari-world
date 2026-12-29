import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {buildHommachiShops} from './hommachi-shops.mjs';
import {buildHommachiBoundary} from './hommachi-boundary.mjs';
import {shutteredAnnex} from './hommachi-workshop.mjs';
import {districtTrace} from './hommachi-lanes.mjs';
import {lotFinish} from './inari-parking-art.mjs';
import {SpatialCollisionWorld} from './collision.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/'+id+'.json',import.meta.url)));
const terrain=read('terrain'),features=read('features');
const paths=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const trace=districtTrace(features,paths);
const root=new THREE.Group(),solids=[];
const parking={group:new THREE.Group(),pools:[],streetMaterial:lotFinish()};
const fleet=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({map:new THREE.Texture()}));
fleet.name='JR Inari · parked cars';parking.group.add(fleet);
const street=buildKeihanStreetContext(root,features,paths,{},solids);
const shops=buildHommachiShops(root,features,paths,street,parking,solids);
const prior=solids.length;
const district=buildHommachiBoundary(root,features,paths,shops,parking,solids);
const group=root.children.find(o=>o.userData===district);

test('boundary frontages leave the original 25 and the independent Tanka workshop intact',()=>{
 const all=new Set([...shops.builtIds,...district.builtIds]);
 assert.equal(shops.builtIds.length,25);
 assert.equal(district.builtIds.length,20);
 assert.equal(all.size,45);
 assert.ok(all.has('way/776271273'));
 assert.ok(!all.has('way/626177626'));
 assert.equal(district.annex,'bldg_4676fcc4-1208-402c-b43e-54aab7f27c71_annex');
 assert.equal(buildHommachiBoundary(root,features,paths,shops,parking,solids),district);
 assert.equal(solids.length,prior+district.collidersAdded);
 assert.equal(solids.slice(prior).filter(c=>c.args.at(-1)==='hommachi_car').length,4);
 const material=root.children.find(o=>o.userData===shops).children[0].material;
 assert.equal(group.children.filter(o=>o.material===material).length,2);
});

test('source drift at either cross street or a newly mapped house suppresses the corresponding fill',()=>{
 for(const [id,index] of [['way/57832384',3],['way/57832384',6],['way/223276772',1]]){
  const pathsCopy=features.paths.map(p=>p.id===id?structuredClone(p):p);
  pathsCopy.find(p=>p.id===id).points[index][0]+=.7;
  assert.equal(districtTrace({paths:pathsCopy},paths),undefined);
 }
 const buildings=features.buildings.concat({points:[[-174,36,-372],[-171,36,-371],[-174,36,-370]]});
 assert.equal(shutteredAnnex({buildings},trace,paths.terrainHeight),undefined);
 const loose=new THREE.Group(),pending=[];
 assert.equal(buildHommachiBoundary(loose,features,paths,{},parking,pending).built,false);
 assert.equal(loose.children.length+pending.length,0);
});

test('the six near batches and the distant road have independent geometry budgets',()=>{
 assert.ok(district.drawBatches<=7&&district.triangles-district.distant<23000);
 assert.ok(district.distant>0&&district.distant<2500);
 const a=new THREE.Vector3(),b=a.clone(),c=a.clone();
 for(const o of group.children){
  const {attributes,index}=o.geometry;
  for(const attr of Object.values(attributes))assert.ok(attr.array.every(Number.isFinite),o.name);
  const point=(v,i)=>v.fromBufferAttribute(attributes.position,index?index.getX(i):i);
  for(let i=0;i<(index??attributes.position).count;i+=3){
   point(a,i);point(b,i+1);point(c,i+2);
   assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-17,o.name+' '+i);
  }
 }
});

test('two opposing gutters allow a continuous walk and side roads join the crown without a step',()=>{
 const world=new SpatialCollisionWorld();
 for(const c of solids)c.type==='box'?world.addBox(...c.args):world.addCylinder(...c.args);
 for(let i=0;i<2710;i++){
  const z=-259.71-.1*i,[x,y]=trace.axis(z);
  for(const dx of [-2.3,-1.12,0,1.12,2.3]){
   const q=world.resolvePlayer(x+dx,y+1.7,z);
   assert.ok(Math.hypot(q.x-x-dx,q.z-z)<.00001);
   assert.ok(Math.abs(y-paths.height(x+dx,z))<.006);
  }
 }
 for(const [x,z,dx,dz] of [[-157.024,-264.428,1,.0334],[-155.61,-317.895,-1,-.092861]]){
  const crown=paths.height(x,z);
  let previous=crown;
  for(let i=1;i<=140;i++){
   const y=paths.height(x+i*.1*dx,z+i*.1*dz);
   if(i<=30)assert.ok(Math.abs(y-crown)<.003);
   assert.ok(Math.abs(y-previous)<.006);
   previous=y;
  }
 }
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
