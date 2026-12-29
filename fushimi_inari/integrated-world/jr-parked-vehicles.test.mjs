import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {carUV} from './jr-parked-vehicles-art.mjs';
import {buildParkedVehicles,parkingVehicleSizes} from './jr-parked-vehicles.mjs';

const types=Object.keys(parkingVehicleSizes);
function place(kind='kei',seed=0){
 return {kind,seed,x:0,z:0,yaw:0,ground:()=>0};
}
function build(places){
 const root=new THREE.Group();
 const stats=buildParkedVehicles(root,places);
 return {stats,meshes:root.children};
}

test('An empty parking area consumes no meshes or atlas',()=>{
 const {stats,meshes}=build([]);
 assert.equal(meshes.length,0);assert.equal(stats.textureBytes+stats.geometryBytes,0);
});

test('Eleven vehicles, even all the largest, share three indexed draws and one atlas',()=>{
 for(const type of [...types,'mixed']){
  const places=Array.from({length:11},(_,i)=>({
   ...place(type==='mixed'?types[i%3]:type,i),x:-200+i*2.56,z:47,yaw:Math.PI*(i%2)
  }));
  const {stats,meshes}=build(places);
  assert.equal(stats.batches,3);assert.equal(meshes.length,3);
  let bytes=0,triangles=0;
  for(const mesh of meshes){
   const {geometry:g,material:m}=mesh;
   triangles+=g.index.count/3;bytes+=g.index.array.byteLength;
   for(const attr of Object.values(g.attributes)){
    const padded=attr.itemSize===3&&attr.array.BYTES_PER_ELEMENT===2;
    bytes+=attr.array.byteLength+(padded?2*attr.count:0);
   }
   assert.ok(g.index.array instanceof Uint16Array);
   assert.ok(g.boundingSphere.radius<17&&g.boundingSphere.radius>12);
   assert.ok(mesh.frustumCulled);
   if(m.transparent)assert.ok(m.forceSinglePass&&!m.depthWrite&&!mesh.castShadow);
   else assert.ok(mesh.castShadow&&mesh.receiveShadow);
  }
  assert.equal(stats.triangles,triangles);assert.ok(triangles<=22000);
  assert.ok(stats.geometryBytes<=bytes);
  assert.ok(stats.textureBytes>0&&stats.textureBytes+bytes<=3*1024*1024);
 }
});

for(const kind of types){
 test(kind+' fits the folded envelope with wheels seated on a cambered bay after yaw',()=>{
  const [w,l]=parkingVehicleSizes[kind],center={x:-293.16,z:49.013},yaw=-1.393;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const local=(x,z)=>[c*(x-center.x)-s*(z-center.z),s*(x-center.x)+c*(z-center.z)];
  const level=(x,z)=>32.4+.022*(x-center.x)-.036*(z-center.z)+.0025*(x-center.x)*(z-center.z);
  const ground=(x,z)=>{
   const [u,v]=local(x,z);
   assert.ok(Math.abs(u)<=w/2+.2&&Math.abs(v)<=l/2+.2);
   return level(x,z);
  };
  const {meshes}=build([{...place(kind),...center,yaw,ground}]);
  const contact=new Set();
  for(const mesh of meshes){
   const pos=mesh.geometry.attributes.position,shadow=mesh.material.isMeshBasicMaterial;
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),[u,v]=local(x,z);
    const h=pos.getY(i)-level(x,z);
    assert.ok(Number.isFinite(h)&&h>=-.00004);
    if(shadow){
     assert.ok(h>.004&&h<.007);continue;
    }
    assert.ok(Math.abs(u)<=w/2+.00003&&Math.abs(v)<=l/2+.00003);
    if(h<.001)contact.add([Math.sign(u),Math.sign(v)].join());
   }
  }
  assert.equal(contact.size,4);
 });
 test(kind+' has distinct, reproducible finishes with real transparent glazing',()=>{
  const colors=new Set();
  for(let seed=0;seed<6;seed++){
   const {meshes}=build([place(kind,seed)]);
   const [body,glass]=meshes;
   assert.equal(body.material.map,glass.material.map);
   const tint=body.geometry.attributes.color;
   colors.add(tint.array.reduce((v,x)=>Math.imul(v^x,16777619),2166136261));
   const alpha=glass.geometry.attributes.color;
   for(let j=0;j<alpha.count;j++)assert.ok(alpha.getW(j)>.5&&alpha.getW(j)<.97);
  }
  assert.equal(colors.size,6);
  const bodyColor=()=>build([place(kind,2)]).meshes[0].geometry.attributes.color.array;
  assert.deepEqual(bodyColor(),bodyColor());
 });
}

// Inspect the lamp surfaces in isolation. Previously the rounded fender
// swallowed the outer lens and the grille crossed its inner corner.
test('Wrapped headlamps stay clear of the body and grille from both sides',()=>{
 for(const kind of types){
  const {meshes:[body]}=build([place(kind)]);
  const {position,uv}=body.geometry.attributes,index=body.geometry.index.array;
  const [u,v,w,h]=carUV[{kei:'round',sedan:'head',van:'projector'}[kind]];
  const lamp=i=>uv.getX(i)>=u-.00002&&uv.getX(i)<=u+w+.00002&&uv.getY(i)>=v-.00002&&uv.getY(i)<=v+h+.00002;
  const point=i=>new THREE.Vector3().fromBufferAttribute(position,index[i]);
  const sides=new Set();
  for(let i=0;i<index.length;i+=3){
   if(!lamp(index[i]))continue;
   const a=point(i),b=point(i+1),c=point(i+2),s=Math.sign(a.x);
   sides.add(s);
   for(const t of [.2,.6]){
    const p=a.clone().multiplyScalar(t).addScaledVector(b,.2).addScaledVector(c,.8-t);
    for(const angle of [0,.81]){
     const ray=new THREE.Raycaster(p,new THREE.Vector3(s*angle,0,1).normalize(),.00005,.08);
     assert.equal(ray.intersectObject(body).length,0,kind+' blocked lens');
    }
   }
  }
  assert.equal(sides.size,2);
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
