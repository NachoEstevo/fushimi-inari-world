import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {replaceRomonKitsune} from './romon-kitsune.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';

const bronze='MAT_Dark_Bronze_Kitsune',bib='MAT_Kitsune_Red_Bib';
const gilt='MAT_Gold_Kanagu_Leaf',white='MAT_White_Shikku_Plaster';
const figures='Rōmon · bronze foxes';
const triangles=g=>(g.index?.count??g.attributes.position.count)/3;

async function source(){
 const bytes=await readFile(new URL('romon.glb',import.meta.url));
 const loader=new GLTFLoader().register(()=>({
  name:'skip-decoding',loadTexture:()=>Promise.resolve(new THREE.Texture())
 }));
 const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 return gltf.scene;
}

test('Rōmon preserves both plinths, the alcoves and every unrelated mesh, with one extra static draw',async()=>{
 const scene=await source(),previous=new Map();
 scene.traverse(o=>{
  if(o.isMesh)previous.set(o,{geometry:o.geometry,material:o.material,index:o.geometry.index,count:triangles(o.geometry)});
 });
 const original=scene.getObjectByName(bronze).geometry.index.array;
 // Original Blender export has a 108-triangle base before each fox and the
 // two alcove placeholders at the end. Compare the actual retained faces.
 const retained=[...original.slice(0,108*3),...original.slice(764*3,872*3),...original.slice(1528*3)];
 const report=replaceRomonKitsune(scene);
 assert.ok(report.built);
 assert.equal(replaceRomonKitsune(scene),report);
 assert.equal(report.removed,1744);
 assert.ok(report.triangles<=9000);
 assert.equal(report.collidersAdded,0);
 const metal=scene.getObjectByName(figures),cloth=scene.getObjectByName(bib);
 assert.equal(triangles(metal.geometry)+triangles(cloth.geometry),report.triangles);
 assert.deepEqual([...scene.getObjectByName(bronze).geometry.index.array],retained);
 const changes=new Map([[bronze,1312],[gilt,160],[white,136]]);
 for(const [o,old]of previous){
  if(o===cloth)continue;
  assert.equal(o.geometry,old.geometry);
  assert.equal(o.material,old.material);
  if(changes.has(o.name))assert.equal(old.count-triangles(o.geometry),changes.get(o.name));
  else assert.equal(o.geometry.index,old.index);
 }
 const added=[];
 scene.traverse(o=>{if((o.isMesh||o.isLight)&&!previous.has(o))added.push(o);});
 assert.deepEqual(added,[metal]);
 assert.equal(metal.castShadow,scene.getObjectByName(bronze).castShadow);
 const {meshes}=batchStaticScene(scene);
 for(const o of [metal,cloth]){
  assert.ok(meshes.includes(o));
  assert.equal(o.matrixAutoUpdate,false);
 }
});

test('Rōmon accepts split vertex buffers and rejects incomplete exports without partial edits',async()=>{
 const scene=await source();
 const meshes=[gilt,white,bib,bronze].map(n=>scene.getObjectByName(n));
 for(const o of meshes)if(o.geometry.index)o.geometry=o.geometry.toNonIndexed();
 const cloth=scene.getObjectByName(bib),material=cloth.material;
 for(const mesh of meshes){
  const positions=mesh.geometry.attributes.position,original=positions.array.slice();
  positions.array.fill(0);
  assert.equal(replaceRomonKitsune(scene).built,false);
  assert.equal(scene.getObjectByName(figures),undefined);
  assert.equal(cloth.material,material);
  assert.ok(meshes.every(o=>!o.geometry.index));
  positions.array.set(original);
 }
 assert.ok(replaceRomonKitsune(scene).built);
 assert.equal(triangles(scene.getObjectByName(bronze).geometry),320);
 assert.equal(replaceRomonKitsune(new THREE.Group()).built,false);
});

test('Both sculptures have finite indexed surfaces and every paw rests on the retained bronze',async()=>{
 const scene=await source();
 assert.ok(replaceRomonKitsune(scene).built);
 scene.updateMatrixWorld(true);
 const mesh=scene.getObjectByName(figures),cloth=scene.getObjectByName(bib);
 assert.ok(mesh.material.map.isDataTexture);
 assert.ok(mesh.material.map.image.data.byteLength<=65536);
 assert.equal(cloth.material.side,THREE.DoubleSide);
 for(const g of [mesh.geometry,cloth.geometry]){
  for(const a of Object.values(g.attributes)){
   assert.equal(a.count,g.attributes.position.count);
   assert.ok(a.array.every(Number.isFinite));
  }
  const tri=new THREE.Triangle(),p=g.attributes.position;
  for(let i=0;i<g.index.count;i+=3){
   tri.a.fromBufferAttribute(p,g.index.getX(i));
   tri.b.fromBufferAttribute(p,g.index.getX(i+1));
   tri.c.fromBufferAttribute(p,g.index.getX(i+2));
   assert.ok(tri.getArea()>1e-8);
  }
  for(let i=0;i<p.count;i++){
   assert.ok(Math.abs(Math.abs(p.getX(i))-4.95)<.67);
   assert.ok(Math.abs(p.getZ(i)-3.30)<.35);
   assert.ok(p.getY(i)>3.3699&&p.getY(i)<4.8);
  }
 }
 const p=mesh.geometry.attributes.position,base=scene.getObjectByName(bronze);
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
 for(const side of [-1,1]){
  let contacts=0,tail=false;
  for(let i=0;i<p.count;i++){
   if(side*p.getX(i)<0)continue;
   if(side*p.getX(i)>5.26&&p.getY(i)>4.4)tail=true;
   if(p.getY(i)>3.3711)continue;
   ray.ray.origin.set(p.getX(i),3.372,p.getZ(i));
   const hit=ray.intersectObject(base)[0];
   assert.ok(hit&&Math.abs(hit.point.y-3.37)<.00001);
   contacts++;
  }
  assert.ok(contacts>=40&&tail);
 }
 // Rays from the approach hit the bow of the north key and the south jewel.
 const front=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,0,-1));
 for(const [x,y]of [[-4.51,4.41],[-4.935,4.42],[4.704,4.4]]){
  front.ray.origin.set(x,y,5);
  const hit=front.intersectObject(mesh)[0],color=mesh.geometry.attributes.color;
  assert.ok(hit&&color.getX(hit.face.a)>color.getZ(hit.face.a));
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
