import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {buildNorthCourtAnnexes} from './north-court-annexes.mjs';
import {buildNorthCourtBuildings} from './north-court-buildings.mjs';
import {buildPrecinctNorthContext} from './precinct-north-context.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {makeNorthCourtGrade,makeEntranceGroundMask,makeEntranceGroundFinish} from './entrance-ground.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {merchantPrintTexture} from './keihan-merchant-print.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';
import {officeApproach,officeBorder} from './gonden-office-terrace.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const terrain=JSON.parse(fs.readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const target=[0,42.382249,0],grade=makeNorthCourtGrade({target},features);
const surfaces=makePathSurfaces(features,(x,z)=>grade(x,z,heightAt(terrain,x,z)));
const ids=['way/305214357','way/305214370','way/305214361','way/1263632487'];

function precinct(){
 const root=new THREE.Group(),colliders=[],materials={entryStoneMat:new THREE.MeshStandardMaterial()};
 buildNorthCourtBuildings(root,features,surfaces,materials,colliders);
 buildPrecinctNorthContext(root,features,surfaces,materials,colliders);
 const report=buildNorthCourtAnnexes(root,features,surfaces,materials,colliders);
 root.updateMatrixWorld(true);
 return {root,report,colliders,group:root.getObjectByName('North court annexes')};
}

test('four mapped court shells and two trims share one static print batch and retain unique ownership',()=>{
 const {root,report,colliders,group}=precinct(),count=colliders.length;
 assert.deepEqual(report.builtIds,ids);
 assert.ok(report.stock&&report.portal);
 assert.ok(report.triangles>1000&&report.triangles<5000);
 assert.equal(report.meshes,6);
 assert.equal(report.collidersAdded,32);
 assert.equal(buildNorthCourtAnnexes(root,features,surfaces,{},colliders),report);
 assert.equal(colliders.length,count);
 assert.deepEqual(JSON.parse(JSON.stringify(report)),report);
 for(const id of ids)assert.equal(group.children.filter(o=>o.userData.sourceFeature===id).length,1);
 for(const mesh of group.children){
  assert.ok(mesh.isMesh&&mesh.castShadow&&mesh.receiveShadow&&!mesh.material.transparent);
  assert.equal(mesh.material.map,merchantPrintTexture(root));
  for(const name of ['position','normal','color','uv']){
   const a=mesh.geometry.attributes[name];
   assert.ok(a.array.every(Number.isFinite),mesh.name);
  }
 }
 assert.equal(batchStaticScene(group,new Set()).meshes.length,1);
});

test('unavailable rings, passage endpoints and ground defer to other owners',()=>{
 const root=new THREE.Group(),colliders=[];
 const build=(input,s=surfaces)=>buildNorthCourtAnnexes(root,input,s,{},colliders);
 assert.deepEqual(build({}).builtIds,[]);
 assert.deepEqual(build(features,{height:()=>NaN}).builtIds,[]);
 const buildings=features.buildings.filter(b=>ids.includes(b.id));
 const changed=buildings.map(b=>b.id===ids[1]?{...b,points:b.points.toReversed()}:b);
 const owner=new THREE.Group();owner.userData.sourceFeature=ids[0];root.add(owner);
 assert.equal(colliders.length,0);assert.equal(root.children.length,1);
 const report=build({buildings:changed,paths:[]});
 assert.deepEqual(report.builtIds,[ids[3]]);
 assert.equal(report.collidersAdded,4);
 assert.ok(!report.portal&&!report.stock);
});

test('both mapped endpoints have full-height visible openings and public paths remain walkable',()=>{
 const {root,group,colliders}=precinct(),world=new SpatialCollisionWorld();
 for(const c of colliders)world.addBox(...c.args);
 for(const [id,end,width]of [['way/105449689',0,2.3],['way/1133052425',1,2],['way/105449712']]){
  const points=features.paths.find(p=>p.id===id).points;
  let previous;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.05);
   for(let j=0;j<=steps;j++){
    const x=a[0]+(b[0]-a[0])*j/steps,z=a[2]+(b[2]-a[2])*j/steps,y=surfaces.height(x,z);
    assert.ok(Number.isFinite(y));
    assert.ok(previous==null||Math.abs(y-previous)<.1,'continuous walking grade '+id);
    previous=y;
    const solved=world.resolvePlayer(x,y+1.7,z);
    assert.ok(Math.hypot(solved.x-x,solved.z-z)<1e-7,'clear path '+id);
   }
  }
  if(end===undefined)continue;
  const a=points[end],b=points[1-end],u=new THREE.Vector3(b[0]-a[0],0,b[2]-a[2]).normalize();
  for(let i=-20;i<=20;i++)for(const height of [.25,1,1.8,2.28]){
   const x=a[0]+u.z*width*i/40,z=a[2]-u.x*width*i/40;
   const p=new THREE.Vector3(x,surfaces.height(a[0],a[2])+height,z).addScaledVector(u,.65);
   const ray=new THREE.Raycaster(p,u.clone().negate(),0,1.3);
   // The existing office lintel follows its own terrain samples. Check
   // the whole scene to head height and the new trim above that as well.
   assert.equal(ray.intersectObject(height>1.8?group:root,true).length,0,'clear opening '+id+' at '+[x,z,height]);
  }
  if(id==='way/105449689'){
   const eye=new THREE.Vector3(a[0],surfaces.height(a[0],a[2])+1.62,a[2]);
   for(const side of [-1,1]){
    const direction=new THREE.Vector3(-u.x+side*u.z*.405,0,-u.z-side*u.x*.405).normalize();
    const ray=new THREE.Raycaster(eye,direction,4.7,5.9);
    assert.ok(ray.intersectObject(group,true).length,'conceal the private interior behind the screen');
   }
  }
 }
});

test('apron relief follows the registered shutter edge and protects rear land, stairs and neighboring approaches',()=>{
 const original=44.68,paths=features.paths.filter(p=>p.id!=='way/105449712');
 const previous=makeNorthCourtGrade({target},{...features,paths});
 for(const [x,z]of [[15.6,-30.96],[18,-31.1],[21,-31.36],[23.4,-31.5]]){
  assert.equal(grade(x,z,original),target[1]);
  assert.equal(grade(x,z-1.75,original),previous(x,z-1.75,original));
  assert.equal(grade(x,-28,original),previous(x,-28,original));
 }
 const stairs={tags:{highway:'steps'},points:[[17,0,-31.18],[23,0,-31.18]]};
 assert.equal(makeNorthCourtGrade({target},{...features,paths:[...features.paths,stairs]})(21,-31.18,original),original);
 assert.equal(previous(21,-31.18,original),original);
 assert.equal(grade(33,-34.65,original),target[1]+.76);
 assert.equal(grade(33,-36.6,original),original);
 assert.equal(grade(41.461,-37.27,original),original);
});

test('mineral finishes affect terrain colour independently of public footway admission',()=>{
 const romon={target,source:[0,0,0],yaw:0};
 const mask=makeEntranceGroundMask(romon,features),finish=makeEntranceGroundFinish(romon,features);
 const x=33,z=-34.46;
 assert.equal(mask(x,z),0);
 assert.equal(finish(x,z),1);
 // The Honden apron now meets this point. Its surface remains separate
 // from the walk domain, just like the northern office front.
 assert.equal(finish(60,10),1);
 assert.ok(mask(60,10)<.04);
 for(const [x,z]of [[10,-20],[33,-41],[60,19],[73,-41],[110,20]])assert.equal(finish(x,z),mask(x,z));
 const sparse={paths:[]};
 assert.equal(makeEntranceGroundFinish(romon,sparse)(x,z),makeEntranceGroundMask(romon,sparse)(x,z));
});

test('the north landing meets the office and Chōja on a common grade and leaves the gate stair alone',()=>{
 const office=officeApproach(features);
 assert.equal(officeApproach({...features,paths:features.paths.filter(p=>p.id!=='way/626177623')}),null);
 const crossing=grade(62.078,-33.351,44.668);
 for(const id of ['way/105449689','way/626177623']){
  const lane=surfaces.segments.filter(s=>s.id===id&&s.a[2]<-33.35);
  assert.ok(lane.length>5);
  for(const {ya,yb}of lane)for(const h of [ya,yb])assert.ok(Math.abs(h-crossing-.14)<.04);
 }
 for(const id of ['way/105449693','way/1133055114','way/1133055115']){
  for(const [x,,z]of features.paths.find(p=>p.id===id).points){
   assert.equal(office(x,z),0);
   assert.equal(grade(x,z,48.683),48.683);
  }
 }
 for(const [x,z]of [[71,-24],[61,-65],[41.461,-37.27],[61,-20.7],[80,-43]])assert.equal(office(x,z),0);
 const finish=makeEntranceGroundFinish({target,source:[0,0,0],yaw:0},features);
 assert.equal(finish(61.43,-49),1);
 assert.equal(grade(61.43,-56,47),grade(61.43,-56,44));
});

test('the south counter projects in front of the sliding panes and stays behind the crossing',()=>{
 const {group,colliders}=precinct();
 const id='way/1263632487',mesh=group.children.find(m=>m.userData.sourceFeature===id);
 const [,a,b]=features.buildings.find(f=>f.id===id).points;
 const center=new THREE.Vector3((a[0]+b[0])/2,0,(a[2]+b[2])/2);
 const side=new THREE.Vector3(b[0]-a[0],0,b[2]-a[2]).normalize();
 const normal=new THREE.Vector3(-side.z,0,side.x);
 const floor=surfaces.height(center.x,center.z)+.027;
 function depth(h){
  const origin=center.clone().addScaledVector(normal,2).addScaledVector(side,.67);
  origin.y=floor+h;
  const hit=new THREE.Raycaster(origin,normal.clone().negate(),0,2).intersectObject(mesh,false)[0];
  assert.ok(hit);
  return 2-hit.distance;
 }
 const table=depth(.75);
 assert.ok(table>.70&&table<.74);
 assert.ok(depth(1.73)<.1);
 assert.ok(depth(3.116)>.86);
 const front=colliders.find(c=>c.args.at(-1)==='north_annex_1263632487'&&c.args[3]>.3);
 const [x,z,halfWidth,halfDepth]=front.args;
 const reach=halfDepth+Math.hypot(center.x-x,center.z-z);
 assert.ok(reach>=table&&reach<.77&&halfWidth>5.8);
 assert.equal(surfaces.sample(center.x,center.z+reach),null);
});

test('the planted return follows final ground in two batches and does not admit another footpath',()=>{
 const root=new THREE.Group(),floor=(x,z)=>44.54+.03*(x-67)-.001*(z+47);
 assert.equal(officeBorder(root,{},features),undefined);
 assert.equal(officeBorder(root,{renderedFloor:()=>NaN},features),undefined);
 assert.equal(root.children.length,0);
 const report=officeBorder(root,{renderedFloor:floor},features);
 assert.ok(report.plants>10&&report.triangles<3500);
 assert.equal(root.children.length,2);
 for(const mesh of root.children){
  assert.ok(!mesh.userData.publicWalkSupport);
  const p=mesh.geometry.attributes.position;
  assert.ok(p.array.every(Number.isFinite));
  if(mesh.isInstancedMesh)continue;
  let contacts=0;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i);
   if(p.getY(i)<=floor(x,z))contacts++;
   assert.equal(surfaces.sample(x,z),null);
  }
  assert.ok(contacts>25);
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
