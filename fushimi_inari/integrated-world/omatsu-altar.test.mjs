import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {buildOmatsuAltar,omatsuAltarId} from './omatsu-altar.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {terrainTriangles} from './terrain-triangles.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

const json=file=>JSON.parse(readFileSync(new URL('../geography/'+file,import.meta.url)));
const features=json('features.json'),terrain=json('terrain.json');
const surfaces={height:(x,z)=>heightAt(terrain,x,z)};
const materials=Object.fromEntries(['entryStoneMat','stoneMat','vermilionMat','blackNemakiMat']
 .map(key=>[key,new THREE.MeshStandardMaterial()]));
const site=features.buildings.find(b=>b.id===omatsuAltarId);
function inFootprint(x,z){
 let inside=false;
 for(let i=1;i<site.points.length;i++){
  const a=site.points[i-1],b=site.points[i];
  if((a[2]>z)!==(b[2]>z)&&x<a[0]+(b[0]-a[0])*(z-a[2])/(b[2]-a[2]))inside=!inside;
 }
 return inside;
}

test('the gourd altar and all of its solids stay inside the Ōmatsu footprint opposite Hyōtei',()=>{
 const root=new THREE.Group(),colliders=[];
 const result=buildOmatsuAltar(root,features,surfaces,materials,colliders);
 assert.equal(result.osm,site.id);
 assert.ok(result.batches<=5&&result.triangles<5250);
 assert.equal(result.offerings,9);assert.equal(result.guardians,2);
 const model=root.children[0],local=new THREE.Vector3();
 model.updateMatrixWorld(true);
 model.traverse(o=>{
  if(!o.isMesh)return;
  const pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   local.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
   assert.ok(inFootprint(local.x,local.z));
  }
 });
 const gate=colliders.filter(c=>c.args.at(-1)==='omatsu_stone_gate');assert.equal(gate.length,2);
 for(const c of colliders){
  const [x,z]=c.args;
  assert.ok(inFootprint(x,z));
  assert.ok(Math.hypot(x-result.road[0],z-result.road[1])>2.6);
 }
 for(const {args:[x,z,r,lo,hi]} of gate)assert.ok(lo<surfaces.height(x,z)&&hi>surfaces.height(x,z)+1.75&&r<.13);
 const before=colliders.length;
 assert.equal(buildOmatsuAltar(root,features,surfaces,materials,colliders),result);assert.equal(colliders.length,before);
});

test('the altar uses the same facing for either winding and declines a missing site or road',()=>{
 const build=f=>buildOmatsuAltar(new THREE.Group(),f,surfaces,materials,[]);
 const reversed={...site,points:[...site.points].reverse()};
 assert.ok(Math.abs(build({...features,buildings:[reversed]}).gateYaw-build(features).gateYaw)<.002);
 assert.equal(build({...features,paths:[]}),null);assert.equal(build({...features,buildings:[]}),null);
});

test('Ōmatsu footings bury every corner in the rendered bank without moving the original solids',()=>{
 const network=makePathSurfaces(features,surfaces.height);
 const terrainPositions=terrainTriangles({xmin:640,zmin:-300,cols:3,rows:3,step:10},()=>true,
  (x,z)=>network.terrainHeight(x,z)-.06);
 const rendered=makeShoulderTriangleHeight(terrainPositions),solids=[],expected=[];
 const bare=buildOmatsuAltar(new THREE.Group(),features,network,materials,expected);
 const root=new THREE.Group(),previous=globalThis.document;
 globalThis.document={createElement:()=>({width:512,height:256,getContext:()=>new Proxy({},{get:()=>()=>{}})})};
 try{
  const entryStoneMat=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(document.createElement('canvas'))});
  const oldTexture=entryStoneMat.map;
  const result=buildOmatsuAltar(root,features,network,{...materials,entryStoneMat},solids,{terrainPositions});
  assert.deepEqual(solids,expected);assert.deepEqual(result.center,bare.center);
  assert.equal(entryStoneMat.map,oldTexture);assert.equal(entryStoneMat.vertexColors,false);
  assert.equal(result.batches,5);assert.ok(result.triangles<5250);
  const model=root.children[0],point=new THREE.Vector3(),corners=new Set();
  model.updateMatrixWorld(true);
  for(const mesh of model.children){
   const {position:p,normal,uv}=mesh.geometry.attributes;
   assert.equal(mesh.material.transparent,false);
   assert.ok(normal.array.every(Number.isFinite)&&uv.array.every(Number.isFinite));
   if(mesh.material.vertexColors)assert.equal(p.count,mesh.geometry.attributes.color.count);
   for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
    assert.ok(inFootprint(point.x,point.z),'all reliefs, guardian details and foliage stay in the footprint');
    const x=p.getX(i),z=p.getZ(i);
    if(Math.abs(Math.abs(Math.abs(x)-.86)-.157)>.001||Math.abs(Math.abs(z-.99)-.1575)>.001)continue;
    if(point.y<rendered(point.x,point.z)-.05)corners.add([x,z].join(','));
   }
  }
  assert.equal(corners.size,8,'the two granite feet are seated on all four sides');
 }finally{
  if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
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
