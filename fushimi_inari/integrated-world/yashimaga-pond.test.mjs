import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {heightAt,pathWidth} from '../geography/geo-core.mjs';
import {buildYashimagaPond} from './yashimaga-pond.mjs';
import {polygonArea} from './entrance-area-surfaces-layout.mjs';
import {insideRing,segmentDistance} from './forest-floor.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';

const terrain=JSON.parse(fs.readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const terrainHeight=(x,z)=>heightAt(terrain,x,z)-.06;
function fixture(){
 const positions=[],root=new THREE.Group(),surfaces={terrainHeight};
 for(let x=90;x<210;x+=10)for(let z=-160;z< -50;z+=10){
  for(const [u,v]of [[0,0],[0,10],[10,0],[10,0],[0,10],[10,10]]){
   positions.push(x+u,terrainHeight(x+u,z+v),z+v);
  }
 }
 const pond=buildYashimagaPond(root,features,surfaces,{},positions);
 return {positions,root,surfaces,pond};
}
function area(vertices){
 let area=0;
 for(let i=0;i<vertices.length;i+=9){
  area+=Math.abs(polygonArea([0,3,6].map(j=>[vertices[i+j],vertices[i+j+2]])));
 }
 return area;
}

test('horizontal Yashimaga clips precisely the mapped water and leaves the walking sampler intact',async()=>{
 const {positions,root,surfaces,pond}=fixture(),input=positions.slice();
 assert.deepEqual(pond.builtIds,['way/301527735']);
 assert.equal(buildYashimagaPond(root,features,surfaces,{},positions),pond);
 const water=root.getObjectByName('Yashimaga level water');
 const bank=root.getObjectByName('Yashimaga basin and shoreline liner');
 const batched=batchStaticScene(root);
 assert.ok(batched.meshes.includes(water)&&batched.meshes.includes(bank));
 const clipped=pond.clipTerrain(positions),{ring,waterLevel,minRenderedRim}=pond.ponds[0];
 assert.ok(Math.abs(area(input)-area(clipped)-Math.abs(polygonArea(ring)))<.0001);
 assert.deepEqual(positions,input);assert.equal(surfaces.terrainHeight,terrainHeight);
 const p=water.geometry.attributes.position;
 for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getY(i)-waterLevel)<.00001);
 assert.ok(waterLevel<minRenderedRim-.038);
 const stats=JSON.stringify(pond),old=bank.geometry.attributes.position.array.slice();
 assert.deepEqual(await pond.clipTerrainAsync(positions),clipped);
 assert.equal(JSON.stringify(pond),stats);
 assert.deepEqual(bank.geometry.attributes.position.array,old);
 const perimeter=ring.reduce((sum,[x,z],i)=>{
  const b=ring[(i+1)%ring.length];
  return sum+Math.hypot(x-b[0],z-b[1]);
 },0);
 assert.ok(Math.abs(pond.shore.perimeter-perimeter)<.0001);
 assert.ok(pond.shore.stones>80&&pond.shore.tufts>100&&pond.shore.triangles<10000);
});

test('bank planting is supported by dry DEM vertices and respects the approach, paths and bridge',()=>{
 const {pond}=fixture(),{ring}=pond.ponds[0];
 const paths=features.paths.flatMap(p=>p.points.slice(1).map((b,j)=>({
  a:[p.points[j][0],p.points[j][2]],b:[b[0],b[2]],width:pathWidth(p.tags??{})
 }))).filter(({a,b})=>Math.max(a[0],b[0])>98&&Math.min(a[0],b[0])<195
  &&Math.max(a[1],b[1])> -153&&Math.min(a[1],b[1])< -64);
 assert.ok(pond.garden.trees>=20&&pond.garden.shrubs>60);
 for(const {x,y,z,low,r:radius}of pond.garden.roots){
  assert.ok(!insideRing(x,z,ring));assert.ok(low<y-.099);
  assert.ok(Math.abs(y-terrainHeight(x,z))<.00001);
  for(const p of paths)assert.ok(segmentDistance(x,z,p.a,p.b)>radius+p.width/2+.30);
 }
});

test('the five PLATEAU footprints have one static draw and vegetation stays within a bounded budget',()=>{
 const {pond,root,positions}=fixture();pond.clipTerrain(positions);
 assert.deepEqual(pond.buildings.records.map(b=>b.height),[3.39,6.61,8.22,6.78,4.81]);
 assert.equal(pond.buildings.builtIds.length,5);
 assert.equal(root.getObjectsByProperty('name','Yashimaga west and north mapped buildings').length,1);
 let draws=0,triangles=0;
 root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  draws++;triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)*(mesh.count??1)/3;
  for(const attr of Object.values(mesh.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
 });
 assert.equal(draws,5);assert.ok(triangles<40000);
 assert.ok(pond.garden.batches===2&&pond.buildings.triangles<2500);
});

test('a missing pond does not remove any ordinary building or create a substitute garden',()=>{
 const root=new THREE.Group(),pond=buildYashimagaPond(root,{...features,water:[]},{terrainHeight});
 assert.deepEqual(pond.builtIds,[]);assert.deepEqual(pond.buildings.builtIds,[]);assert.equal(root.children.length,0);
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
