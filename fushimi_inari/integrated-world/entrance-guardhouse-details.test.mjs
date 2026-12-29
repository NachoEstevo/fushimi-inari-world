import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {buildEntranceGuardhouseDetails,entranceGuardhouseId} from './entrance-guardhouse-details.mjs';
import {buildEntranceNeighborhood} from './entrance-neighborhood.mjs';
import {buildEntranceMappedTrees} from './entrance-mapped-trees.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {guardhousePines} from './omotesando-guardhouse-garden.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url),'utf8'));
const features=read('features'),terrain=read('terrain');
const surface=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const root=new THREE.Group(),colliders=[],materials={entryStoneMat:new THREE.MeshStandardMaterial()};
const {group}=buildEntranceGuardhouseDetails(root,features,surface,materials,colliders);
root.updateMatrixWorld(true);

test('closed south panels sit behind the stone and the tiled hood clears the walking height',()=>{
 const p=features.buildings.find(b=>b.id===entranceGuardhouseId).points;
 const [x,,z]=p[11],angle=Math.atan2(p[8][2]-z,p[8][0]-x),c=Math.cos(angle),s=Math.sin(angle);
 const point=(u,v,y)=>new THREE.Vector3(x+c*u-s*v,y,z+s*u+c*v);
 const y=surface.height(p[10][0],p[10][2]);
 const ray=(u,height)=>new THREE.Raycaster(point(u,2,y+height),new THREE.Vector3(s,0,-c),0,4).intersectObject(group,true)[0];
 for(const u of [3.47,4.12,4.58]){
  const hit=ray(u,1.56);
  assert.ok(hit.distance>2.32&&hit.distance<2.412);
  assert.equal(hit.object.material.map,merchantPrintTexture(root));
 }
 assert.ok(ray(4.94,1.56).distance<1.74);
 const hood=new THREE.Raycaster(point(4.12,.818,y),new THREE.Vector3(0,1,0),0,3).intersectObject(group,true)[0];
 assert.ok(hood.distance>2.36&&hood.distance<2.71);
 const sill=new THREE.Raycaster(point(3.384,.569,y+.22),new THREE.Vector3(0,-1,0),0,.35).intersectObject(group,true)[0];
 assert.ok(Math.abs(sill.point.y-(y-.018))<1e-4);
});

test('the clipped border and two pruned pines keep the entire path clear through the last bend',()=>{
 const trees=guardhousePines(features);
 assert.equal(trees.length,2);
 assert.deepEqual(guardhousePines({...features,paths:[]}),[]);
 assert.deepEqual(guardhousePines({...features,buildings:[]}),[]);
 const conflict={id:'fixture',points:[[-34.3,0,-15],[-34.3,0,-8]],tags:{width:'2'}};
 assert.deepEqual(guardhousePines({...features,paths:[...features.paths,conflict]}),[]);
 const all=new SpatialCollisionWorld(),original=new SpatialCollisionWorld();
 const walls=colliders.filter(c=>c.args.at(-1)==='guardhouse_mapped_wall');
 assert.equal(walls.length,12);assert.equal(colliders.length,walls.length+5);
 for(const w of colliders){
  if(w.type==='box')all.addBox(...w.args);
  else all.addCylinder(...w.args);
 }
 for(const w of walls)original.addBox(...w.args);
 for(const p of trees)all.addCylinder(...p.root,.25);
 const path=features.paths.find(p=>p.id==='way/1133052437').points;
 for(let j=1;j<path.length;j++)for(let i=0;i<=100;i++){
  const a=path[j-1],b=path[j],t=i/100;
  const x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t,y=surface.height(x,z)+1.66;
  assert.deepEqual(all.resolvePlayer(x,y,z),original.resolvePlayer(x,y,z));
  if(j===path.length-1&&i===100)assert.ok(all.blocksSight({x,y,z:z+.6},{x,y,z:z-.6}));
 }
});

test('guardhouse and returned siding have solid surfaces, finite UVs and five existing local batches',()=>{
 const count=member=>{
  let triangles=0;
  member.traverse(m=>{
   assert.ok(!m.isLight);
   if(!m.isMesh)return;
   const {position,normal,uv}=m.geometry.attributes;
   for(const a of [position,normal,uv])assert.ok(a.array.every(Number.isFinite));
   for(let i=0;i<position.count;i++)assert.ok(new THREE.Vector3().fromBufferAttribute(normal,i).lengthSq()>.99);
   triangles+=position.count/3;
  });
  return triangles;
 };
 assert.equal(group.children.length,5);assert.ok(count(group)<4700);
 const buildings=features.buildings.filter(b=>b.id==='way/260121332');
 const {group:shop}=buildEntranceNeighborhood(root,{...features,buildings},surface.terrainHeight,materials,[]);
 assert.equal(shop.userData.roofDetails.length,1);
 assert.ok(shop.userData.roofDetails[0].footprintClipped);
 assert.ok(count(shop)<9800);
});

test('two pruned pines reuse the mapped trunks, collision and three vegetation batches',()=>{
 const old=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
 try{
  const data=read('sources/entrance-context-r55'),trees=new THREE.Group(),records=[],solids=[];
  const original=new THREE.Group();
  const baseline=buildEntranceMappedTrees(original,data,{...features,buildings:[]},surface,solids);
  const now=buildEntranceMappedTrees(trees,data,features,surface,records);
  assert.equal(now.drawBatches,3);assert.equal(now.drawBatches,baseline.drawBatches);
  assert.deepEqual(records,solids);
  assert.equal(now.pineClusters-baseline.pineClusters,30);
  assert.ok(now.triangles<baseline.triangles);
  for(const {id,root:[x,z]}of guardhousePines(features)){
   const one=now.trees.filter(t=>t.id===id);
   assert.equal(one.length,1);assert.equal(one[0].species,'unspecified');
   assert.match(one[0].appearance,/inferred pruned pine/);
   assert.deepEqual(one[0].root,[x,surface.terrainHeight(x,z),z]);
  }
  for(const mesh of trees.children[0].children)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
  const leaf=group=>group.getObjectByName('Mapped tree leafy crowns and open pine tiers');
  for(const state of ['instanceMatrix','instanceColor']){
   const a=leaf(trees)[state],b=leaf(original)[state];
   assert.deepEqual(a.array.slice(-7*a.itemSize),b.array.slice(-7*b.itemSize));
  }
 }finally{globalThis.document=old;}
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
