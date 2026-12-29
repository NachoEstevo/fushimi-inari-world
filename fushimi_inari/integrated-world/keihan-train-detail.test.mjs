import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {boardingWindowTrim,carriageSide,detailKeihanCar,detailKeihanDoor,keihanServiceMaterial,keihanDisplayPlane} from './keihan-train-detail.mjs';

test('cream lining replaces the inner face on both sides without changing triangle counts',()=>{
 for(const x of [-1.396,0,1.396]){
  const faces=[];
  const parts={put:(g,m)=>{
   const {index,attributes:{position,normal}}=g;
   for(let i=0;i<index.count;i+=3){
    const j=index.getX(i);
    faces.push({x:position.getX(j),nx:normal.getX(j),m});
   }
   g.dispose();
  }};
  carriageSide(parts,.06,.22,1.6,x,1.19,0,'enamel',true,'lining');
  assert.equal(faces.length,8);
  const side=x<0?-1:1;
  for(const {x:at,nx,m}of faces){
   assert.equal(m,nx===-side?'lining':'enamel');
   if(nx)assert.ok(Math.abs(at-x-nx*.03)<1e-6);
  }
 }
});

test('rounded window trim faces both passengers and platform without closing the glass',()=>{
 const atlas=new THREE.MeshBasicMaterial(),panels=[];
 boardingWindowTrim({put:(g,m,metric)=>{assert.equal(metric,false);panels.push(new THREE.Mesh(g,m));}},atlas);
 assert.equal(panels.length,1);
 const mesh=panels[0],g=mesh.geometry;
 assert.equal(mesh.material,atlas);
 assert.ok(g.attributes.uv.array.every(v=>v>=0&&v<=1));
 assert.ok(g.index.count/3<=112);
 for(const side of [-1,1]){
  const hits=(z,y)=>new THREE.Raycaster(new THREE.Vector3(side,y,z),new THREE.Vector3(-side,0,0),0,1).intersectObject(mesh);
  for(const z of [-.23,0,.23])assert.equal(hits(z,1.66).length,0);
  for(const z of [-.231,.231])for(const y of [1.23,2.09]){
   const edge=hits(z,y);
   assert.equal(edge.length,1);
   assert.ok(edge[0].face.normal.x*side>.9);
  }
 }
 g.dispose();atlas.dispose();
});

test('shared service atlas preserves explicit inferred provenance and panel UVs',()=>{
 const m=keihanServiceMaterial(),panels=[];
 assert.match(m.userData.provenance,/Interpretive/);assert.match(m.userData.provenance,/not an observed/);
 const parts={put:(g,material,metricUV)=>panels.push({g,material,metricUV})};
 keihanDisplayPlane(parts,m,{x:1,y:2,z:3,width:1,height:.3,side:1});
 keihanDisplayPlane(parts,m,{x:-1,y:2,z:3,width:1,height:.3,side:-1,identity:true});
 for(const [i,p] of panels.entries()){
  assert.equal(p.material,m);assert.equal(p.metricUV,false);
  assert.equal(Math.min(...Array.from({length:4},(_,k)=>p.g.attributes.uv.getX(k))),i*.5);
  assert.equal(Math.max(...Array.from({length:4},(_,k)=>p.g.attributes.uv.getX(k))),(i+1)*.5);
  assert.equal(Math.min(...Array.from({length:4},(_,k)=>p.g.attributes.uv.getY(k))),i===0?.25:0);
  assert.equal(Math.max(...Array.from({length:4},(_,k)=>p.g.attributes.uv.getY(k))),i===0?.75:1);
  assert.ok(Math.sign(p.g.attributes.normal.getX(0))===(i===0?1:-1));p.g.dispose();
 }
 m.dispose();
});

test('close carriage seating retains vestibule clearance and far car detail stays bounded',()=>{
 const spec={train:{carWidth:2.792,carLength:18.7,selectedCar:0,doorOffsets:[-6.2,0,6.2]}},boxes=[],seatBounds=[];
 const p=Object.fromEntries(['dark','metal','cream','seat','yellow'].map(k=>[k,k]));
 let triangles=0;const parts={box:(w,h,d,x,y,z,material)=>{boxes.push({w,h,d,x,y,z,material});triangles+=12;},beam:()=>{triangles+=24;},put:(g,material)=>{
  if(material==='seat'){
   g.computeBoundingBox();const b=g.boundingBox;
   if(b.min.y>.38&&b.max.y<1.1)seatBounds.push(b.clone());
   const uv=g.attributes.uv;assert.ok(uv.array.every(value=>value>=0&&value<=1));
  }
  triangles+=(g.index?.count??g.attributes.position.count)/3;g.dispose();
 }};
 const close=detailKeihanCar(parts,spec,p,0,0),closeTriangles=triangles;
 assert.ok(close.seats>30);assert.equal(close.dividers,16);assert.ok(close.windows>8);
 assert.equal(seatBounds.length,close.seats*2,'each seat includes a shaped cushion and a back');
 for(const b of seatBounds)for(const door of spec.train.doorOffsets)
  assert.ok(b.max.z<=door-.65||b.min.z>=door+.65,'seat stays outside clear vestibule');
 boxes.length=0;const far=detailKeihanCar(parts,spec,p,1,19);
 assert.equal(far.seats,0);assert.equal(far.dividers,0);assert.ok(triangles-closeTriangles<closeTriangles/3);
 assert.ok(boxes.every(b=>[b.w,b.h,b.d,b.x,b.y,b.z].every(Number.isFinite)));
});

test('door trim uses leaf-local coordinates and leaves the existing glass opening uncovered',()=>{
 for(const side of [-1,1]){
  const boxes=[];detailKeihanDoor((w,h,d,x,y,z,material)=>boxes.push({w,h,d,x,y,z,material}),{dark:'rubber',metal:'metal'},side);
  assert.ok(boxes.some(b=>b.material==='metal'&&Math.sign(b.x)===-side));
  for(const b of boxes)assert.ok(!(Math.abs(b.y-1.66)<b.h/2&&Math.abs(b.z)<b.d/2),'no added panel across window center');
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
