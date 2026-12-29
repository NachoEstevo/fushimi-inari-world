import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {SpatialCollisionWorld} from './collision.mjs';
import {nearPrecinctShrineRowIds,nearPrecinctShrineRowPlan,buildNearPrecinctShrineRow} from './near-precinct-shrine-row.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const fixture=()=>({root:new THREE.Group(),surfaces:{height:()=>49},colliders:[]});
const plan=nearPrecinctShrineRowPlan(features);
const shrine=(f,id)=>f.root.getObjectByName('Mapped subsidiary shrine '+id);
const build=(f,materials={})=>buildNearPrecinctShrineRow(f.root,features,f.surfaces,materials,f.colliders);

test('four distinct mapped footprints preserve their axes and documented west-to-east facade order',()=>{
 assert.deepEqual(plan.map(p=>p.id),nearPrecinctShrineRowIds);
 assert.deepEqual(plan.map(p=>p.bays),[1,1,5,2]);
 assert.deepEqual(plan.map(p=>p.dark),[false,false,false,true]);
 for(const [i,p]of plan.entries()){
  assert.ok(p.width>1.7&&p.width<2.5&&p.depth>1.3&&p.depth<1.8);
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  for(const [x,z]of p.ring){
   const u=x-p.center[0],v=z-p.center[1];
   assert.ok(Math.abs(u*c-v*s)<p.width/2+.031);
   assert.ok(Math.abs(u*s+v*c)<p.depth/2+.031);
  }
  assert.ok(p.eaves>=p.width&&p.eaves<p.width+2);
  if(i)assert.ok(p.center[0]-plan[i-1].center[0]>(p.eaves+plan[i-1].eaves)/2+.438);
 }
 assert.ok(plan[2].eaves/plan[1].eaves>1.74);
});

test('each opaque shrine batch stays inside its eave span and original mapped depth',()=>{
 const f=fixture(),r=build(f);
 assert.equal(r.builtIds.length,4);assert.equal(f.colliders.length,8);
 assert.ok(r.records.reduce((n,row)=>n+row.triangles,0)<9000);
 for(const [i,row]of r.records.entries()){
  const group=shrine(f,row.id);
  assert.equal(group.children.length,1);
  const mesh=group.children[0];
  assert.equal(mesh.material.transparent,false);
  const p=mesh.geometry.attributes.position;
  assert.equal(p.count,row.triangles*3);
  const v=new THREE.Vector3(),w=new THREE.Vector3(),u=new THREE.Vector3();
  for(let k=0;k<p.count;k++){
   assert.ok(Math.abs(p.getX(k))<=plan[i].eaves/2+1e-6);
   assert.ok(Math.abs(p.getZ(k))<=plan[i].depth/2+.001);
   assert.ok(Number.isFinite(p.getY(k))&&p.getY(k)<=row.height+.001);
   if(k%3)continue;
   v.fromBufferAttribute(p,k);u.fromBufferAttribute(p,k+1);w.fromBufferAttribute(p,k+2);
   assert.ok(u.sub(v).cross(w.sub(v)).lengthSq()>1e-18,'non-degenerate geometry');
  }
 }
});

test('the cypress ridges span local X above a deeper frontal eave, with crossed ends only on the last roof',()=>{
 const f=fixture();build(f);
 for(const p of plan){
  const mesh=shrine(f,p.id).children[0];
  const y=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,5,z),new THREE.Vector3(0,-1,0)).intersectObject(mesh)[0].point.y;
  const ridge=p.dark?0:-p.depth*.184;
  for(const side of [-1,1]){
   const x=side*p.eaves*.307;
   const high=y(x,ridge),front=y(x,p.depth*.49),rear=y(x,-p.depth*.49);
   assert.ok(high>front+.65&&high>rear+.65);
   assert.ok(Math.abs(front-p.eave)<.05);
   if(!p.dark)assert.ok(y(x,ridge+.39)>y(x,ridge-.39));
  }
  mesh.geometry.computeBoundingBox();
  assert.equal(mesh.geometry.boundingBox.max.y>y(.02,ridge)+.32,p.dark);
 }
});

test('generated solid colliders match row centres and idempotent ownership',()=>{
 const f=fixture(),r=build(f);
 for(const row of r.records){
  const p=f.colliders.find(c=>c.args.at(-1)==='near_row_plinth_'+row.id);
  assert.deepEqual(p.args.slice(0,2),row.center);assert.equal(p.args[4],row.yaw);
  assert.ok(p.args[5]<row.floor);assert.equal(p.args[6],row.floor+.28);
 }
 assert.equal(build(f),r);assert.equal(f.colliders.length,8);
});

test('source-feature owners and absent footprints are preserved without duplicate landscaping',()=>{
 const f=fixture(),existing=new THREE.Group();existing.userData.sourceFeature=nearPrecinctShrineRowIds[0];f.root.add(existing);
 const partial={buildings:features.buildings.filter(b=>b.id!==nearPrecinctShrineRowIds[3])};
 const r=buildNearPrecinctShrineRow(f.root,partial,f.surfaces,{},f.colliders);
 assert.equal(r.records.length,2);assert.equal(r.skipped[0].id,nearPrecinctShrineRowIds[0]);
 assert.equal(existing.parent,f.root);assert.equal(r.bank,null);
});

test('nonfinite or unresolved terrace grade never creates floating architecture',()=>{
 for(const surfaces of [{height:()=>NaN},{height:x=>x*2},{height:()=>49,renderedFloor:()=>NaN}]){
  const f=fixture();f.surfaces=surfaces;
  assert.equal(build(f).records.length,0);assert.equal(f.colliders.length,0);
 }
});

test('steep west cut reaches rendered terrain while the landing stays passable',()=>{
 const f=fixture();
 const segments=[];
 for(const path of features.paths.filter(p=>['way/1133055114','way/1133055110','way/1133055115'].includes(p.id))){
  for(let i=1;i<path.points.length;i++)segments.push({a:path.points[i-1],b:path.points[i],width:2});
 }
 f.surfaces.segments=segments;
 f.surfaces.renderedFloor=(x,z)=>Math.min(49,48.37+(x-82.3)*.169-(z+43)*.095);
 const r=build(f,{gravelMat:new THREE.MeshStandardMaterial()});
 assert.equal(r.bank.hedge.shrubs,9);assert.equal(r.bank.hedge.stones,21);
 assert.equal(r.bank.lanterns,3);assert.equal(r.bank.signs,4);
 assert.ok(r.bank.plants.length>10&&r.bank.details+r.bank.paving+r.bank.foliage<7200);
 const world=new SpatialCollisionWorld();
 for(const {args}of f.colliders)world.addBox(...args);
 for(const row of r.records){
  const mesh=shrine(f,row.id);mesh.updateMatrix();
  const p=mesh.children[0].geometry.attributes.position;
  let corners=0;
  for(let i=0;i<p.count;i++){
   const v=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrix);
   if(Math.abs(v.y-row.base)>1e-5)continue;
   assert.ok(v.y<=f.surfaces.renderedFloor(v.x,v.z)-.1);corners++;
  }
  assert.ok(corners>=4);
 }
 for(const {a,b}of segments)for(let j=0;j<=45;j++)for(const lane of [-.85,0,.85]){
  const dx=b[0]-a[0],dz=b[2]-a[2],scale=lane/Math.hypot(dx,dz);
  const x=a[0]+dx*j/45+dz*scale,z=a[2]+dz*j/45-dx*scale;
  const moved=world.resolvePlayer(x,50.77,z);
  assert.ok(Math.hypot(moved.x-x,moved.z-z)<1e-6,'walkway clear');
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
