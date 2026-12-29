import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {buildReception,refineEntranceObjects} from './entrance-refinements.mjs';
import {receptionBounds,receptionCells,receptionFinishes} from './reception-finishes.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const ground=(x,z)=>42.382249+Math.min(1,Math.max(0,(x-36)/8))*1.6077;
const root=new THREE.Group(),surfaces={},boxes=[];
const hall=buildReception(root,features,ground,surfaces,boxes);
const reception=root.getObjectByName('Mapped shrine reception');
const trim=receptionFinishes(surfaces);
root.updateMatrixWorld(true);
function localRay(point,direction,distance){
 const origin=reception.localToWorld(new THREE.Vector3(...point));
 const vector=new THREE.Vector3(...direction).applyQuaternion(reception.quaternion);
 return new THREE.Raycaster(origin,vector,0,distance).intersectObject(reception,true);
}

function west(){
 const g=new THREE.Group();
 function box(w,h,d,x,y){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial());
  mesh.position.set(x,y,0);g.add(mesh);return mesh;
 }
 const body=box(4.8,3.4,8.8,0,1.7),counter=box(.6,1.05,8.2,2.4,.55),roof=box(6,.65,9.8,0,3.65);
 g.rotation.y=-Math.PI/2+.06;g.position.set(16.670569,42.382249,-16.297569);
 counter.userData.interactable={title:'Juyosho'};g.updateMatrixWorld(true);
 return {g,counter,body,roof};
}

test('the service windows remain recesses and the paper has exactly one support surface',()=>{
 assert.equal(hall.id,'way/105449708');assert.equal(boxes.length,3);
 assert.equal(buildReception(root,{buildings:[]},ground,surfaces,boxes),null);
 assert.equal(boxes.length,3);
 assert.deepEqual(boxes.map(o=>o.args.slice(2,4)),[[5.8,3.9],[8.86,3.9],[5.8,1.93]]);
 for(const x of [1.66,1.99,2.25,2.54,2.742]){
  const opening=localRay([x,1.764,12.56],[0,0,-1],3);
  assert.ok(opening.length&&opening[0].distance>1.9,'keep the attendant in front of the cupboards');
 }
 const vertical=(x,z)=>localRay([x,1.45,z],[0,-1,0],.25);
 for(const [x,z]of [[2.139,12.02],[2.25,12.04],[2.32,11.981]]){
  const hits=vertical(x,z);assert.ok(hits.length);
  assert.ok(Math.abs(1.45-hits[0].distance-(1.275-.006))<1e-5);
 }
 for(const [x,z]of [[1.926,12.124],[2.589,12.132],[6.072,12.119]]){
  const hits=vertical(x,z).filter(h=>Math.abs(h.distance-1.45+1.2575)<1e-5);
  assert.equal(hits.length,1,'a single countertop plane avoids depth shimmer');
 }
 const upper=localRay([16.019,1.73+hall.levels.rise,8.3],[0,0,-1],3);
 assert.ok(upper.length&&upper[0].distance>1.26);
});

test('display cells have padding and the header faces the visitor with readable lettering',()=>{
 const cells=[...receptionCells.keys()];
 for(const [i,id]of cells.entries()){
  const [u,v,r,t]=receptionBounds(id);
  assert.ok(0<u&&u<r&&r<1&&0<v&&v<t&&t<1,id);
  for(const previous of cells.slice(0,i)){
   const [x,y,z,w]=receptionBounds(previous);
   assert.ok(x>r||z<u||y>t||w<v,id+' overlaps '+previous);
  }
 }
 const [u,v,r,t]=receptionBounds('books');
 let last=u;
 for(const x of [1.65,2.02,2.49,2.86]){
  const hit=localRay([x,2.855,13],[0,0,-1],3)[0];assert.ok(hit);
  assert.ok(hit.object.material===trim.indoor);
  assert.ok(last<hit.uv.x&&hit.uv.x<r&&v<hit.uv.y&&hit.uv.y<t);
  last=hit.uv.x;
 }
 const sign=localRay([26.72,2.84+hall.levels.rise,9.08],[0,0,-1],3)[0];
 const [x,y,z,w]=receptionBounds('goshuin');
 assert.ok(sign.uv.x>x&&sign.uv.x<z&&sign.uv.y>y&&sign.uv.y<w);
});

test('the visible pixels of each reception heading follow the shape of its board',()=>{
 for(const [id,width,height]of [['goshuin',2.35,.491],['prayers',2.35,.572],['lots',1.61,.491],['charms',1.84,.572],['books',1.35,.491]]){
  const [,,w,h]=receptionCells.get(id);
  const aspect=(w-8)/(h-8); // four pixels inset on each edge
  assert.ok(Math.abs(aspect*height/width-1)<.06,id);
 }
});

test('three spaced emissions share the day and night controls without any new light objects',()=>{
 assert.equal(hall.merchantEmitters.length,3);
 for(const [i,p]of hall.merchantEmitters.entries()){
  assert.ok(p.every(Number.isFinite));
  for(const q of hall.merchantEmitters.slice(0,i))assert.ok(Math.hypot(q[0]-p[0],q[2]-p[2])>=5);
 }
 const original=trim.indoor.emissiveIntensity;
 hall.setMode('night');assert.ok(trim.indoor.emissiveIntensity>original);
 hall.setMode('day');assert.equal(trim.indoor.emissiveIntensity,original);
 assert.ok(trim.stock.map===trim.indoor.map&&trim.stock.map===trim.indoor.emissiveMap);
 assert.ok(JSON.stringify(hall).length<550);
 root.traverse(o=>assert.ok(!o.isLight));
});

test('only the authored three-piece west counter is refined and its interaction is retained',()=>{
 const {g,body,counter,roof}=west();
 const before=counter.matrixWorld.clone();
 g.remove(roof);refineEntranceObjects(g,surfaces);assert.ok(body.parent===g);
 g.add(roof);refineEntranceObjects(g,surfaces);g.updateMatrixWorld(true);
 assert.ok(body.parent===null&&roof.parent===null);
 assert.ok(counter.parent===g&&before.equals(counter.matrixWorld));
 assert.equal(counter.userData.interactable.title,'Juyosho');
 assert.ok(g.getObjectByName('West Juyosho display').userData.counterGoods.pouches>0);
 const count=g.children.length;
 refineEntranceObjects(g,surfaces);assert.equal(g.children.length,count);
 const all=new THREE.Group();
 buildReception(all,features,ground,surfaces,[]);all.add(g);
 const batches=batchStaticScene(all,new Set([counter]));
 assert.ok(counter.parent===g&&before.equals(counter.matrixWorld));
 assert.ok(batches.meshes.length<=5);
 let triangles=12;
 for(const mesh of batches.meshes){
  const p=mesh.geometry.attributes.position;
  assert.ok(p.array.every(Number.isFinite));triangles+=p.count/3;
  if(mesh.material.map)assert.ok(mesh.material.map===trim.stock.map);
 }
 assert.ok(triangles<15300);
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
