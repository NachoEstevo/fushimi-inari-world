import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildNaihaidenKitsune} from './naihaiden-kitsune.mjs';
import {buildPrayerApproach} from './sanctuary-access.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';

const base={x:5.2,y:3.638,z:-19.8};
const foxes='Naihaiden · bronze foxes',bibs='Naihaiden · folded bibs';

test('Naihaiden adds two bounded static meshes for the pair and reuses them on a second call',()=>{
 const group=new THREE.Group(),report=buildNaihaidenKitsune(group,base);
 assert.ok(report.built);
 assert.equal(buildNaihaidenKitsune(group,base),report);
 assert.equal(group.children.length,2);
 assert.equal(report.collidersAdded,0);
 assert.ok(report.triangles<=9000);
 const metal=group.getObjectByName(foxes),cloth=group.getObjectByName(bibs);
 assert.equal((metal.geometry.index.count+cloth.geometry.index.count)/3,report.triangles);
 assert.ok(metal.material.map.isDataTexture);
 assert.ok(metal.material.map.image.data.byteLength<=65536);
 assert.equal(cloth.material.side,THREE.DoubleSide);
 for(const {geometry:g} of [metal,cloth]){
  const p=g.attributes.position,tri=new THREE.Triangle();
  for(const a of Object.values(g.attributes)){
   assert.equal(a.count,p.count);
   assert.ok(a.array.every(Number.isFinite));
  }
  for(let i=0;i<g.index.count;i+=3){
   tri.a.fromBufferAttribute(p,g.index.getX(i));
   tri.b.fromBufferAttribute(p,g.index.getX(i+1));
   tri.c.fromBufferAttribute(p,g.index.getX(i+2));
   assert.ok(tri.getArea()>1e-8);
  }
  for(let i=0;i<p.count;i++){
   assert.ok(Math.abs(Math.abs(p.getX(i))-base.x)<.72);
   assert.ok(Math.abs(p.getZ(i)-base.z)<.72);
   assert.ok(p.getY(i)>base.y-.0001&&p.getY(i)<5.27);
  }
 }
 const {meshes}=batchStaticScene(group);
 assert.ok(meshes.includes(metal)&&meshes.includes(cloth));
 assert.ok(!metal.matrixAutoUpdate&&!cloth.matrixAutoUpdate);
});

test('The eight paws and the two curled tails rest on the actual bronze sockets of the prayer steps',()=>{
 const anchor={source:[0,0,0],target:[0,0,0],yaw:0},colliders=[];
 const materials={entryStoneMat:new THREE.MeshStandardMaterial(),precinctPaving:new THREE.MeshStandardMaterial()};
 const group=buildPrayerApproach(new THREE.Group(),anchor,materials,colliders);
 assert.equal(colliders.filter(c=>c.args.at(-1)==='naihaiden_kitsune').length,2);
 const support=group.children.find(o=>o.material.name==='Naihaiden · cast bronze plinths');
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
 const p=group.getObjectByName(foxes).geometry.attributes.position;
 group.updateMatrixWorld(true);
 for(const side of [-1,1]){
  let contacts=0,tail=0;
  const paws=new Set();
  for(let i=0;i<p.count;i++){
   if(side*p.getX(i)<0||p.getY(i)>base.y+.0011)continue;
   ray.ray.origin.set(p.getX(i),base.y+.002,p.getZ(i));
   const hit=ray.intersectObject(support)[0];
   assert.ok(hit&&Math.abs(hit.point.y-base.y)<1e-5);
   const x=side*p.getX(i)-base.x;
   if(x>.43)tail++;
   if(Math.abs(p.getY(i)-base.y)<1e-5){
    paws.add((x<-.2?'front':'rear')+(p.getZ(i)>base.z?'left':'right'));
   }
   contacts++;
  }
  assert.equal(paws.size,4);
  assert.ok(contacts>=65&&tail>0);
 }
});

test('From the approach both tails have gilded jewels, and only the left fox has hanging rice',()=>{
 const group=new THREE.Group();buildNaihaidenKitsune(group,base);
 const metal=group.getObjectByName(foxes),cloth=group.getObjectByName(bibs);
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,0,-1));
 function seesGold(x,y){
  ray.ray.origin.set(x,y,-18);
  const hit=ray.intersectObjects([metal,cloth])[0];
  if(hit?.object!==metal)return false;
  const {color}=metal.geometry.attributes;
  return color.getX(hit.face.a)>color.getZ(hit.face.a)*2;
 }
 for(const side of [-1,1]){
  assert.ok(seesGold(side*5.675,4.34));
  assert.equal(seesGold(side*4.975,4.745),side<0);
 }
 const {color,position}=metal.geometry.attributes;
 for(let i=0;i<position.count;i++){
  if(position.getX(i)>0&&position.getY(i)>4.5)assert.ok(color.getX(i)<color.getZ(i));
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
