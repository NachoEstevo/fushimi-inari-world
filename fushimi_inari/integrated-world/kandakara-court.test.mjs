import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {WALKING_EYE_HEIGHT} from './walking-motion.mjs';
import {mountainPathBed} from './mountain-path-bed.mjs';
import {terrainTriangles} from './terrain-triangles.mjs';
import {forestFloor} from './forest-floor.mjs';
import {buildKandakaraShrine,kandakaraStepHeight} from './kandakara-shrine.mjs';
import {buildKandakaraCourt} from './kandakara-court.mjs';
import {shelterAt,zenShelters} from './zen-weather.mjs';

const data=file=>JSON.parse(readFileSync(new URL('../geography/'+file+'.json',import.meta.url)));
const terrain=data('terrain'),features=data('features');
const ground=(x,z)=>heightAt(terrain,x,z),surfaces=makePathSurfaces(features,ground);
const pathBed=mountainPathBed(surfaces);
const triangles=terrainTriangles({xmin:350,zmin:40,step:10,cols:6,rows:6},()=>true,(x,z)=>pathBed.height(x,z)-.06);
surfaces.renderedFloor=forestFloor(triangles,ground);
function setup(input=features){
 const root=new THREE.Group(),targets=[],colliders=[],sounds=[];
 const materials={entryStoneMat:new THREE.MeshStandardMaterial()};
 const hall=buildKandakaraShrine(root,input,surfaces,materials,targets);
 const build=()=>buildKandakaraCourt(root,input,surfaces,materials,colliders,targets,s=>sounds.push(s),hall);
 const report=build(),obstacles=new SpatialCollisionWorld();
 for(const c of colliders)obstacles.addBox(...c.args);
 root.updateMatrixWorld();
 const floor=createPublicFloorQuery(THREE,root,materials,surfaces,ground);
 const domain=createPublicWalkDomain({surfaces,isPublicWalkSupport:(x,z)=>!!floor(x,z)});
 const height=(x,z)=>kandakaraStepHeight(hall.approach,x,z)??Math.max(surfaces.height(x,z),(floor(x,z)?.point.y??-Infinity)+.025);
 return {root,targets,colliders,sounds,report,build,obstacles,domain,height};
}

test('the two office branches and existing main path stay clear in both directions',()=>{
 const {report,build,domain,height,obstacles}=setup();
 assert.deepEqual(report.builtIds,['way/626313680','way/626313673']);
 assert.equal(build(),report);
 assert.ok(report.triangles<14800&&report.batches<=5,JSON.stringify(report));
 for(const [a,b] of [
  [[370,67.58],[382.23,67.09]],[[379.13,67.21],[382.22,73.57]],
  [[379.26,67.2],[378.8,64.23]],[[382.48,74.22],[386.12,74.14]],
 ]){
  for(const dir of [1,-1])for(const offset of [-.33,0,.33]){
   let prev;
   const dx=b[0]-a[0],dz=b[1]-a[1],dist=Math.hypot(dx,dz);
   for(let i=0;i<=160;i++){
    const f=dir>0?i/160:1-i/160,x=a[0]+dx*f-offset*dz/dist,z=a[1]+dz*f+offset*dx/dist;
    const y=height(x,z),moved=obstacles.resolvePlayer(x,y+WALKING_EYE_HEIGHT,z);
    assert.ok(domain.contains(x,z),'unsupported '+[x,z,y]);
    assert.ok(Math.hypot(moved.x-x,moved.z-z)<.001,'collision '+[x,z]);
    if(prev)assert.ok(Math.abs(prev-y)<.24,'rise '+[x,z,prev,y]);
    prev=y;
   }
  }
 }
 assert.ok(!domain.contains(378.65,62.1));
 assert.ok(!domain.contains(386.9,74.17));
});

test('the paper wish is available at the serving bay and not from the main path',()=>{
 const {height,targets,obstacles,sounds}=setup();
 const camera=new THREE.PerspectiveCamera(57,16/9,.05,100);
 const interactions=createProximityInteractions({targets,obstacles,camera});
 for(const [x,z,active] of [[379.26,67.2,false],[378.8,64.33,true]]){
  camera.position.set(x,height(x,z)+WALKING_EYE_HEIGHT,z);camera.lookAt(378.658,82.72,63.35);
  assert.equal(interactions.find()?.name,active?targets[1].name:undefined);
 }
 assert.match(interactions.run().message,/paper doll/);
 assert.deepEqual(sounds,['paper']);
 assert.equal(interactions.find(),null);
});

test('shelter stops at the roof edges and cannot survive removal of its mapped owner',()=>{
 const {height,report}=setup(),shelters=zenShelters({zenShelters:[report.shelter]});
 const cover=(x,z)=>shelterAt({x,y:height(x,z)+WALKING_EYE_HEIGHT,z},shelters);
 assert.equal(cover(385.6,74.2)?.id,'kandakara-rest');
 assert.equal(cover(383.63,74.2),null);
 const altered=setup({...features,buildings:features.buildings.filter(b=>b.id!=='way/626313673')});
 assert.equal(altered.report.shelter,undefined);
 assert.deepEqual(altered.report.builtIds,['way/626313680']);
 assert.equal(setup({...features,buildings:[]}).colliders.length,0);
});

test('a visitor at the counter can see the newly hung paper figure',()=>{
 const {targets}=setup(),mesh=targets[1];
 const initial=mesh.geometry.drawRange.count;
 mesh.userData.interactable.directAction();
 const direction=new THREE.Vector3(0,0,-1).transformDirection(mesh.matrixWorld);
 for(const x of [-.025,0,.025]){
  const eye=mesh.localToWorld(new THREE.Vector3(x,1.24,1.22));
  const hit=new THREE.Raycaster(eye,direction).intersectObject(mesh)[0];
  assert.ok(hit&&hit.faceIndex*3>=initial,'the counter frame hides the offering');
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
