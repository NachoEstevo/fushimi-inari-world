import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {heightAt,pathWidth} from '../geography/geo-core.mjs';
import {terrainTriangles} from './terrain-triangles.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';
import {buildOchayaPrecinct} from './ochaya-precinct.mjs';
import {segmentDistance,woodlandExclusion} from './forest-floor.mjs';

const terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const terrainHeight=(x,z)=>heightAt(terrain,x,z)-.06;
const positions=terrainTriangles({cols:10,rows:10,xmin:10,zmin:10,step:10},(i,j)=>i<5&&j<6,terrainHeight);
const rendered=makeShoulderTriangleHeight(positions);
const fixture=()=>{
 const root=new THREE.Group(),map=new THREE.Texture();
 const materials={architecturalSurfaceLibrary:{getMaps(kind){assert.equal(kind,'plaster');return {map};}}};
 const record=buildOchayaPrecinct(root,features,{terrainHeight},materials,positions);
 return {root,record,map};
};

test('Ochaya retains the nine OSM wall rings, leaves Kaguraden and the public buildings alone',()=>{
 const before=JSON.stringify(features.buildings),{root,record}=fixture();
 assert.deepEqual(record.builtIds,[305214846,305214826,305214833,305214836,305214834,305214841,
  305214843,626313853,1180597726].map(n=>'way/'+n));
 assert.equal(JSON.stringify(features.buildings),before);
 assert.doesNotThrow(()=>JSON.stringify(record));
 const p=root.getObjectByName('Ochaya framed plaster, tiled crowns and timberwork').geometry.attributes.position;
 const nodes=new Set();
 for(let i=0;i<p.count;i++)nodes.add([p.getX(i),p.getY(i),p.getZ(i)].map(n=>n.toFixed(3)).join('/'));
 for(const {id,base,floor,peak,roofs}of record.records){
  const b=features.buildings.find(b=>b.id===id);
  for(const [x,,z]of b.points){
   assert.ok(nodes.has([x,base,z].map(n=>n.toFixed(3)).join('/')),id);
   assert.ok(base<rendered(x,z));
  }
  assert.ok(peak-floor<6.5);
  if(id==='way/305214846'){
   assert.equal(roofs,3);
   assert.ok(peak-floor>4.5&&peak-floor<5.5);
  }
 }
});

test('emitted terrain, walking lanes and mapped walls constrain the garden',()=>{
 const {record:{garden}}=fixture();
 assert.ok(garden.trees>=12&&garden.shrubs>=22);
 const blocked=woodlandExclusion(features.buildings,.74);
 for(const {x,y,z,h,bottom}of garden.plants){
  assert.ok(!blocked(x,z));assert.ok(Math.abs(rendered(x,z)-y)<1e-6&&bottom<y-.1);
  const r=h>2?.26:.72;
  for(const path of features.paths){
   const clearance=pathWidth(path.tags??{})/2+r+.25;
   for(let i=1;i<path.points.length;i++){
    const [ax,,az]=path.points[i-1],[bx,,bz]=path.points[i];
    assert.ok(segmentDistance(x,z,[ax,az],[bx,bz])>=clearance);
   }
  }
 }
});

test('static timberwork reuses the plaster map, trees fit one foliage draw and all normals are finite',()=>{
 const {root,map,record}=fixture();
 assert.equal(record.batches,2);assert.ok(record.triangles<19000);
 const batch=batchStaticScene(root);assert.equal(batch.meshes.length,1);
 assert.strictEqual(batch.meshes[0].material.map,map);
 const trees=root.getObjectByName('Ochaya garden evergreen screens');assert.ok(trees.isInstancedMesh);
 const lane=record.garden.plants.filter(p=>p.x<28&&p.h>2);
 assert.deepEqual(lane.map(({x,z})=>[x,z]),[[27.11,36.82],[20.12,43.52],[18.65,50.86],[15.39,79.64]]);
 assert.equal(trees.count,3*(record.garden.trees-lane.length)+lane.length+record.garden.shrubs);
 let count=0;
 for(const mesh of [trees,batch.meshes[0]]){
  const {normal,position}=mesh.geometry.attributes;
  assert.ok(position.array.every(Number.isFinite));
  for(let i=0;i<normal.count;i++)assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<.001);
  count+=position.count/3*(mesh.count??1);
 }
 assert.equal(record.triangles,count);
});

test('missing, moved or unsupported outlines stay with the fallback owner',()=>{
 const b=features.buildings.find(o=>o.id==='way/305214846');
 for(const [buildings,height]of [
  [[],terrainHeight],[[b],()=>NaN],[[{...b,points:b.points.map(([x,y,z])=>[x+22,y,z])}],terrainHeight]
 ]){
  const root=new THREE.Group(),record=buildOchayaPrecinct(root,{buildings},{terrainHeight:height});
  assert.deepEqual(record.builtIds,[]);assert.equal(root.children.length,0);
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
