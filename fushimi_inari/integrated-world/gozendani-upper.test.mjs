import {batchStaticScene} from './spatial-static-batches.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {makeKitodenGrade,gozendaniUpper} from './gozendani-upper.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {journalDiscoveryForInteraction} from './journey-journal.mjs';

const terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const grade=makeKitodenGrade(features),raw=(x,z)=>heightAt(terrain,x,z);
const ground=(x,z)=>grade.height(x,z,raw(x,z));
const surfaces=makePathSurfaces(features,ground);
surfaces.renderedFloor=(x,z)=>surfaces.terrainHeight(x,z)-.06;
const root=new THREE.Group(),colliders=[],interactables=[];
const materials={entryStoneMat:new THREE.MeshStandardMaterial()};
const upper=gozendaniUpper(root,features,surfaces,{materials,interactables},colliders,new THREE.MeshStandardMaterial());
root.updateMatrixWorld(true);
const floor=createPublicFloorQuery(THREE,root,materials,surfaces,ground);
const domain=createPublicWalkDomain({surfaces,isPublicWalkSupport:floor});
const world=new SpatialCollisionWorld();
for(const c of colliders)world[c.type==='box'?'addBox':'addCylinder'](...c.args);

test('the Kitōden pad levels the prayer front without shifting any point on the surrounding paths',()=>{
 const [l,r,b,f]=grade.bounds;
 const {center:[cx,,cz],yaw}=upper.kitoden;
 let samples=0,high=0,low=0,steepest=0;
 for(let x=l;x<r;x+=.08)for(let z=b;z<f;z+=.08){
  const y=ground(x,z),delta=y-raw(x,z);
  if(surfaces.sample(x,z)){assert.equal(delta,0);samples++;}
  if(!delta)continue;
  high=Math.max(high,delta);low=Math.min(low,delta);
  const derivative=Math.hypot(ground(x+.02,z)-y,ground(x,z+.02)-y)/.02;
  steepest=Math.max(steepest,derivative);
  const dx=x-cx,dz=z-cz;
  const u=dx*Math.cos(yaw)-dz*Math.sin(yaw),v=dx*Math.sin(yaw)+dz*Math.cos(yaw);
  if(Math.abs(u)<1.67&&Math.abs(v)<1.59)assert.ok(Math.abs(y-grade.level)<.128);
  if(floor(x,z))assert.ok(derivative<.585);
 }
 assert.ok(samples>7000&&high>.4&&low<-.4);
 assert.ok(steepest<.87);
 assert.equal(makeKitodenGrade({buildings:[]}),null);
});

test('the original fork, stair and new landing admit continuous walking to the prayer curtain in both directions',()=>{
 const points=[[1001.84,-258.906],[1007.27,-257.68],[1013.54,-253.93],[1026.4,-257.58],
  [1025.54,-259.57],[1027.864,-261.036],[1030.935,-262.942],[1031.613,-262.45]];
 for(const path of [points,[...points].reverse()]){
  let previous=null;
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i];
   const n=Math.ceil(Math.hypot(u-x,v-z)/.05);
   for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
    assert.ok(domain.contains(a,b),'every step has a trail or paving support');
    const y=Math.max(surfaces.height(a,b),floor(a,b)?.point?.y+.025||-Infinity);
    const hit=world.resolvePlayer(a,y+1.65,b);
    assert.ok(Math.hypot(hit.x-a,hit.z-b)<1e-5);
    if(previous!==null)assert.ok(Math.abs(y-previous)<.19);
    previous=y;
   }
  }
 }
 const camera=new THREE.PerspectiveCamera();
 camera.position.set(1031.613,151.456,-262.45);camera.lookAt(1032.92,151.69,-259.739);
 assert.equal(interactables.length,1);
 const pick=createProximityInteractions({targets:interactables,camera});
 assert.match(pick.run().message,/three sacred peaks/);
 assert.equal(journalDiscoveryForInteraction(interactables[0].userData.interactable),'shrine');
 camera.position.set(1035.3,153.7,-254.5);camera.lookAt(1032.92,151.69,-259.739);
 assert.equal(pick.find(),null,'the hall cannot be activated from its rear wall');
});

test('each mapped owner is singular, bounded and opaque, including the unlabelled house on the return',()=>{
 assert.deepEqual(upper.builtIds,['way/626313696','way/626313690','way/626313693','way/1268939061','way/626313704']);
 assert.deepEqual(JSON.parse(JSON.stringify(upper)),upper);
 assert.ok(upper.kitoden.triangles<5100&&upper.kitoden.batches<=3);
 assert.ok(upper.okumura.triangles+upper.rikimatsu.triangles<2800);
 assert.ok(upper.residence.triangles<1450&&upper.residence.batches===1);
 let supports=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  if(o.userData.publicWalkSupport)supports++;
  assert.ok(!o.material.transparent);
  for(const p of o.geometry.attributes.position.array)assert.ok(Number.isFinite(p));
 });
 assert.equal(supports,3);
 const missing={...features,buildings:[]};
 assert.deepEqual(gozendaniUpper(new THREE.Group(),missing,surfaces,{materials,interactables:[]},[]).builtIds,[]);
});

test('the house and covered posts clear the return trail and its two accessible sides',()=>{
 let samples=0;
 for(const {a,b,width,id} of surfaces.segments){
  if(id!=='way/60272187'||Math.hypot(a[0]-1102,a[2]+264)>22&&Math.hypot(a[0]-1000,a[2]+262)>9)continue;
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),half=width/2-.28;
  for(const side of [-half,0,half])for(let j=0;j<=12;j++){
   const x=a[0]+dx*j/12+dz*side/length,z=a[2]+dz*j/12-dx*side/length;
   const hit=world.resolvePlayer(x,surfaces.height(x,z)+1.65,z);
   assert.ok(Math.hypot(hit.x-x,hit.z-z)<1e-5,`blocked near ${x}, ${z}`);
   samples++;
  }
 }
 assert.ok(samples>1000);
});

test('Okumura and Rikimatsu have separate paved approaches and unobstructed altar fronts',()=>{
 const stone=root.children.find(o=>o.name==='kito · cedar bank and stone rows trunks').geometry.attributes.position;
 const shrubs=root.children.find(o=>o.name==='kito · cedar bank and stone rows'&&o.isInstancedMesh);
 for(const [shrine,distance,id]of [[upper.okumura,9.01,'way/1445308954'],[upper.rikimatsu,7,'way/1106589428']]){
  const {center:[x,,z],yaw}=shrine,c=Math.cos(yaw),s=Math.sin(yaw);
  const axisAt=v=>[x+s*v,z+c*v],local=(a,b)=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c];
  assert.equal(surfaces.sample(...axisAt(distance)).segment.id,id);
  for(let d=distance;d>=1.75;d-=.04){
   const [a,b]=axisAt(d);assert.ok(domain.contains(a,b));
   const hit=world.resolvePlayer(a,surfaces.height(a,b)+1.65,b);
   assert.ok(Math.hypot(hit.x-a,hit.z-b)<1e-5);
  }
  for(let i=0;i<stone.count;i++){
   const [u,v]=local(stone.getX(i),stone.getZ(i));
   assert.ok(Math.abs(u)>.889||v<1||v>distance,'a votive stone overlaps the paved approach');
  }
  const matrix=new THREE.Matrix4();
  for(let i=0;i<shrubs.count;i++){
   shrubs.getMatrixAt(i,matrix);
   const m=matrix.elements,[u,v]=local(m[12],m[14]);
   assert.ok(Math.abs(u)>1.46||Math.abs(v)>1.2,'a shrub grows through the altar');
  }
 }
});

test('Kitoden shares the grove finish but respects the sector seam and the neighbouring altars',()=>{
 const scene=new THREE.Group(),map=new THREE.Texture();
 const legacy={materials:{...materials,architecturalSurfaceLibrary:{getMaps:()=>({map})}},interactables:[]};
 gozendaniUpper(scene,features,surfaces,legacy,[],new THREE.MeshStandardMaterial());
 const hall=scene.getObjectByName('Gozendani · kitoden structure');
 const grove=scene.getObjectByName('kito · cedar bank and stone rows trunks');
 assert.equal(hall.material,grove.material);
 for(const name of ['okumura','rikimatsu'])assert.notEqual(hall.material,scene.getObjectByName('Gozendani · '+name+' structure').material);
 const retained=new Set(legacy.interactables);
 const batches=batchStaticScene(scene,retained);
 // The two centres straddle z = -256. Retain independent culling.
 assert.ok(batches.meshes.includes(hall)&&batches.meshes.includes(grove));
 const sector=o=>Math.floor(o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld).z/128);
 assert.deepEqual([sector(hall),sector(grove)],[-3,-2]);
 for(const interactive of retained)assert.ok(interactive.parent);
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
