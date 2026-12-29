import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makeAzumamaroCourtGrade,makeEntranceGroundMask,makeEntranceGroundFinish,azumamaroLaneDetail} from './entrance-ground.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {buildAzumamaroHouses} from './azumamaro-houses.mjs';
import {buildAzumamaroAnnexes} from './azumamaro-annexes.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {shrineFinish} from './azumamaro-finishes.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';
import {integratedTerrainTriangles} from './terrain-triangles.mjs';
import {forestFloor} from './forest-floor.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const terrain=JSON.parse(fs.readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const romon={target:[-1.878,42.382249,.995],source:[0,0,0],yaw:0};
const raw=(x,z)=>heightAt(terrain,x,z);
const grade=makeAzumamaroCourtGrade(romon,features,raw);
const surfaces=makePathSurfaces(features,(x,z)=>grade(x,z,raw(x,z)));
const newOwners=[305214597,305214840,952687113,305218187,795552678,795552672,795552097,795552673,
 626313856,795552599,795552100,795552602,795552608,795552601,795552623,795552662,795552665,
 795552600,795552605,795552620,795552621,795552624,795552625,795552675,795552677].map(n=>'way/'+n);

function fixture(){
 const root=new THREE.Group(),gate=new THREE.Group(),colliders=[];
 gate.name='Azumamaro roofed timber gate and plaster boundary';root.add(gate);
 const houses=buildAzumamaroHouses(root,features,surfaces.height,{},colliders);
 const report=buildAzumamaroAnnexes(root,features,surfaces,{},colliders);
 return {root,houses,colliders,report,group:root.getObjectByName('Azumamaro courtyard and south service lane')};
}

test('two old owners and twenty-five mapped returns use two finishes and bounded opaque batches',()=>{
 const before=JSON.stringify(features);
 const {root,houses,group,report,colliders}=fixture();
 assert.equal(JSON.stringify(features),before);
 assert.equal(houses.length,2);assert.deepEqual(report.builtIds,newOwners);
 assert.ok(report.triangles<13200);assert.equal(report.meshes,group.children.length);
 assert.ok(JSON.stringify(report).length<650);
 const count=colliders.length;
 assert.equal(buildAzumamaroAnnexes(root,features,surfaces,{},colliders),report);
 assert.equal(colliders.length,count);
 const materials=new Set(),ids=[];
 for(const mesh of [...houses,...group.children]){
  assert.ok(mesh.isMesh&&!mesh.material.transparent);
  if(mesh.userData.sourceFeature)ids.push(mesh.userData.sourceFeature);
  materials.add(mesh.material);
  const {normal,uv}=mesh.geometry.attributes;
  for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite),mesh.name);
  assert.ok(uv.array.every(v=>v>=0&&v<=1));
  for(let i=0;i<normal.count;i++)assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<.001,mesh.name);
 }
 assert.equal(ids.length,new Set(ids).size);
 assert.equal(materials.size,2);assert.ok(materials.has(shrineFinish(root)));
 assert.ok([...materials].some(m=>m.map===merchantPrintTexture(root)));
 assert.ok(batchStaticScene(root).meshes.length<=4);
});

test('missing control points, unsupported levels and absent gate keep the fallback buildings',()=>{
 const root=new THREE.Group(),colliders=[];
 const build=(f,s=surfaces)=>buildAzumamaroAnnexes(root,f,s,{},colliders);
 assert.deepEqual(build({}).builtIds,[]);
 assert.deepEqual(build(features,{height:()=>NaN}).builtIds,[]);
 const buildings=features.buildings.filter(b=>['way/305214840','way/305214597','way/795552672','way/795552602'].includes(b.id));
 const shifted=buildings.map(b=>b.id.startsWith('way/7955')?{...b,points:b.points.map(([x,y,z])=>[x+12,y,z])}:b);
 assert.deepEqual(build({buildings:shifted,paths:features.paths}).builtIds,[]);
 assert.equal(colliders.length,0);assert.equal(root.children.length,0);
});

test('the public worship approach and service lane retain continuous collision clearance',()=>{
 const {colliders}=fixture(),world=new SpatialCollisionWorld();
 for(const box of colliders)world.addBox(...box.args);
 for(const id of ['way/105449706','way/223276650','way/952687108','way/223276783']){
  const points=features.paths.find(p=>p.id===id).points;
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i],w=Math.hypot(u-x,v-z),n=Math.ceil(w/.066);
   for(const side of id==='way/223276650'?[-1.15,0,1.15]:[0]){
    for(let j=0;j<=n;j++){
     const a=x+(u-x)*j/n+(v-z)*side/w,b=z+(v-z)*j/n-(u-x)*side/w;
     const y=surfaces.height(a,b),p=world.resolvePlayer(a,y+1.7,b);
     assert.ok(Number.isFinite(y)&&Math.hypot(a-p.x,b-p.z)<1e-7,id+' '+[a,b]);
    }
   }
  }
 }
 const center=world.resolvePlayer(20.39,44,38.76);
 assert.ok(Math.hypot(center.x-20.39,center.z-38.76)>.28);
});

test('the extra DEM samples keep the service road visible without changing walk support',()=>{
 const lane=features.paths.find(p=>p.id==='way/223276650');
 const detailBounds=azumamaroLaneDetail(features);
 assert.deepEqual(azumamaroLaneDetail({}),[]);
 assert.deepEqual(azumamaroLaneDetail({paths:[{...lane,points:lane.points.toReversed()}]}),[]);
 const positions=integratedTerrainTriangles({xmin:10,zmin:40,step:10,cols:4,rows:6},[],()=>null,surfaces.terrainHeight,{detailBounds});
 assert.ok(positions.length/9<=2200);
 const sample=forestFloor(positions,raw);
 const [a,b]=lane.points;
 for(let z=50;z<85;z+=.25){
  const x=a[0]+(b[0]-a[0])*(z-a[2])/(b[2]-a[2]);
  for(const dx of [-1,0,1])assert.ok(sample(x+dx,z)<surfaces.height(x+dx,z)-.04,'exposed paving '+[x+dx,z]);
 }
 const finish=makeEntranceGroundFinish(romon,features),mask=makeEntranceGroundMask(romon,features);
 assert.ok(finish(21.5,61)>.98);assert.equal(mask(21.5,61),0);
 for(const [x,z]of [[-5,3],[85,65],[24,95],[4,60]])assert.equal(finish(x,z),mask(x,z));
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
