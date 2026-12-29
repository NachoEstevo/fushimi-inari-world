import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {registerSuehiroApproach,suehiroPoint} from './suehiro-terraces.mjs';
import {buildSuehiroSanctuary} from './suehiro-sanctuary.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';

const json=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const paths=json('features').paths.filter(p=>p.id.startsWith('way/127358650'));
const terrain=json('terrain'),ground=(x,z)=>heightAt(terrain,x,z);
function fixture(){
 const root=new THREE.Group(),network=makePathSurfaces({paths},ground),targets=[],colliders=[];
 const materials={entryStoneMat:new THREE.MeshStandardMaterial({map:new THREE.Texture()}),precinctPaving:new THREE.MeshStandardMaterial()};
 const site=registerSuehiroApproach(network),text=[];
 const canvas=()=>({getContext:()=>({fillRect(){},strokeRect(){},fillText(s){text.push(s);}})});
 const report=buildSuehiroSanctuary(root,network,materials,colliders,targets,canvas);
 root.updateMatrixWorld(true);
 const floor=createPublicFloorQuery(THREE,root,materials,network,ground);
 const domain=createPublicWalkDomain({surfaces:network,isPublicWalkSupport:(x,z)=>!!floor(x,z)});
 const world=new SpatialCollisionWorld();
 for(const c of colliders)world[c.type==='box'?'addBox':'addCylinder'](...c.args);
 return {site,root,network,materials,targets,colliders,report,floor,domain,world,text:text.join('')};
}

test('an incomplete staircase or shifted survey leaves all path and scene owners intact',()=>{
 for(const change of [
  s=>{s.id='new';},s=>{s.handrail=false;},s=>{s.a=[...s.a];s.a[0]+=.15;},
  s=>{s.kind='restricted';},s=>{s.ya=NaN;}
 ]){
  const network=makePathSurfaces({paths},ground),root=new THREE.Group();
  change(network.segments.find(s=>s.id==='way/1273586504'));
  const before=structuredClone(network.segments),height=network.height,sample=network.sample;
  assert.equal(registerSuehiroApproach(network),null);
  assert.deepEqual(network.segments,before);
  assert.equal(network.height,height);assert.equal(network.sample,sample);
  assert.equal(buildSuehiroSanctuary(root,network,{},[],[]),null);
  assert.equal(root.children.length,0);
 }
});

test('all twenty surveyed treads reuse the source axes, rails and approach grades',()=>{
 const original=makePathSurfaces({paths},ground);
 const {site,network,colliders}=fixture();
 assert.equal(registerSuehiroApproach(network),site);
 assert.equal(site.rails.length,6);
 assert.equal(colliders.filter(c=>c.args.at(-1)==='suehiro_rail').length,6);
 assert.equal(network.segments.length,original.segments.length);
 for(const [i,s]of network.segments.entries()){
  const source=original.segments[i];
  if(!source.stair){assert.deepEqual(s,source);continue;}
  assert.deepEqual(s.a,source.a);assert.deepEqual(s.b,source.b);
  assert.ok(s.handrail&&s.squareEnds&&network.omitEarthShoulder(s,1));
  assert.equal(s.rise,.166);assert.equal(s.ya,s.yb);assert.equal(s.riserAt,'a');
 }
 for(const [i,suffix] of [5,4,3].entries()){
  const flight=network.segments.filter(s=>s.id==='way/127358650'+suffix);
  assert.equal(flight.length,i===2?6:7);
  assert.ok(Math.abs(flight[0].ya-flight[0].rise-site.levels[i])<1e-6);
  assert.equal(flight.at(-1).yb,site.levels[i+1]);
 }
 for(const [x,z] of [[195,-52],[260,-245],[282,-278]]){
  assert.deepEqual(network.sample(x,z),original.sample(x,z));
  assert.equal(network.height(x,z),original.height(x,z));
 }
});

test('both entries and the left dogleg admit forward and reverse movement on real paving',()=>{
 const {floor,site,domain,network,world}=fixture();
 const last=[[263.337,-250.202],[264.404,-251.237],[266.21,-253.107],[267.561,-254.51],
  [268.727,-255.71],[266.111,-258.316],[266.584,-258.796],[268.017,-260.109],[269.122,-261.348]];
 const first=[[247.874,-247.764],[255.145,-245.003],[256.532,-246.038],[258.748,-247.875]];
 const routes=[[...first,...last],[[259.852,-244.202],last[0]]];
 for(const route of routes)for(const list of [route,[...route].reverse()]){
  for(const [i,b]of list.entries()){
   if(!i)continue;
   const [u,v]=list[i-1],dx=b[0]-u,dz=b[1]-v,d=Math.hypot(dx,dz);
   const width=Math.min(u,b[0])>=263?.305:.081;
   for(const k of [-width,0,width]){
    let previous;
    for(let j=0;j<=96;j++){
     const x=u+dx*j/96+k*dz/d,z=v+dz*j/96-k*dx/d;
     const base=network.height(x,z),hit=floor(x,z,previous);
     const height=hit?Math.max(base,hit.point.y+.025):base;
     assert.ok(domain.contains(x,z));
     if(site.height(x,z)!==null){
      assert.equal(network.sample(x,z).segment.kind,'stone');
      assert.ok(hit||base>site.height(x,z)+.15);
     }
     assert.deepEqual(world.resolvePlayer(x,height+1.7,z),{x,z});
     if(previous!==undefined)assert.ok(Math.abs(height-previous)<.195);
     previous=height;
    }
   }
  }
 }
 for(const [u,v]of [[2.5,3],[.12,9.1],[-6.8,8.3],[-3.71,13.01],[-3.71,15.12]]){
  const [x,,z]=suehiroPoint(u,0,v);
  assert.equal(domain.contains(x,z),false);assert.equal(floor(x,z),null);
 }
});

test('stone work, atlas, landings and evergreen bed share a fixed local budget',()=>{
 const {root,network,materials,targets,colliders,report,text}=fixture();
 assert.equal(buildSuehiroSanctuary(root,network,materials,colliders,targets),report);
 assert.equal(colliders.length,report.colliders);assert.equal(targets.length,1);
 assert.equal(report.opaqueMeshes,3);assert.equal(report.shrubs,23);
 const meshes=root.children[0].children.filter(o=>o.isMesh);
 assert.equal(meshes.length,4);assert.equal(meshes.filter(o=>o.userData.publicWalkSupport).length,1);
 let triangles=0;
 for(const mesh of meshes){
  assert.equal(mesh.material.transparent,false);
  const {attributes,index}=mesh.geometry;
  for(const attribute of Object.values(attributes))assert.ok(attribute.array.every(Number.isFinite));
  triangles+=(index?.count??attributes.position.count)*(mesh.count??1)/3;
 }
 assert.equal(triangles,report.triangles);assert.ok(triangles<27500);
 assert.equal(meshes[0].material.map,materials.entryStoneMat.map);
 assert.equal(meshes[1].material.map.image.width,512);assert.equal(meshes[1].material.map.image.height,256);
 assert.match(text,/末廣大神阿佐田哲也大神福かえる賽銭箱奉納神明大祠七/);
 const p=meshes[1].geometry.attributes.normal;
 for(let i=0;i<p.count;i++){
  const outer=meshes[1].geometry.attributes.position.getX(i)<254;
  const front=outer?-p.getX(i):p.getZ(i)-p.getX(i);
  assert.ok(Math.abs(p.getY(i))<.0001&&front>.87);
 }
 assert.doesNotThrow(()=>JSON.stringify(report));
});

test('the pottery frog inscription reads once, honours cooldown and stays local',()=>{
 const {targets}=fixture(),camera=new THREE.PerspectiveCamera();
 camera.position.set(...suehiroPoint(.542,72.373,-2.924));
 camera.lookAt(targets[0].position);
 let t=0;
 const reading=createProximityInteractions({targets,camera,now:()=>t});
 assert.match(reading.run().message,/福かえる.*frog/);
 assert.equal(reading.run(),null);t+=1201;
 assert.equal(reading.run().object,targets[0]);
 camera.position.set(...suehiroPoint(0,75,4));assert.equal(reading.find(),null);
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
