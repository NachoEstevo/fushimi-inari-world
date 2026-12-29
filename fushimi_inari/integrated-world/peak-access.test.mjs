import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makeSpatial} from './spatial.mjs';
import {legacyFixture} from './legacy-fixture.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {refineIchinomine} from './ichinomine-refinements.mjs';
import {buildPeakAccess} from './peak-access.mjs';

const read=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)));
const terrain=read('../geography/terrain.json'),features=read('../geography/features.json');
const {byId}=makeSpatial(terrain,features,read('anchors.json'));
// Registered bearings from the full scene. Lower shrines have a further
// quarter-turn on their original groups, which must be retained.
const angles={sannomine:-1.7979613808411419,ninomine:-.8540757421807381,summit:.09937929079709808};
const peaks=Object.keys(angles).map(zone=>byId[zone]);
function ground(x,z){
 const y=heightAt(terrain,x,z);
 for(const {target:[u,h,v],radius} of peaks){
  const distance=Math.hypot(x-u,z-v)/radius;
  if(distance<=1.3)return THREE.MathUtils.lerp(h,y,THREE.MathUtils.smoothstep(distance,.7,1.3));
 }
 return y;
}
const paths=features.paths.filter(p=>p.points.some(([x,,z])=>peaks.some(({target:[u,,v]})=>Math.hypot(x-u,z-v)<24)));
const surfaces=makePathSurfaces({paths},ground);
const root=new THREE.Group(),{scene,materials}=await legacyFixture();
materials.entryStoneMat=new THREE.MeshStandardMaterial({map:new THREE.Texture()});
const createCanvas=()=>({getContext:()=>new Proxy({},{get:(obj,k)=>obj[k]??(()=>({addColorStop(){}}))})});
for(const a of peaks){
 const group=scene.children.find(o=>o.isGroup&&o.userData.zone===a.id);
 a.yaw=angles[a.id];
 group.rotation.y+=a.yaw;group.position.set(...a.target);
 refineIchinomine(group,materials,{createCanvas});
 root.add(group);
}
root.updateMatrixWorld(true);
const colliders=[],build=()=>buildPeakAccess(root,surfaces,materials,byId,colliders);
const report=build(),world=new SpatialCollisionWorld();
for(const c of colliders)world.addBox(...c.args);
const query=createPublicFloorQuery(THREE,root,materials,surfaces,ground);
const domain=createPublicWalkDomain({surfaces,isPublicWalkSupport:(x,z)=>!!query(x,z)});

test('the oblique Ninomine link only extends stone support over its actual footprint',()=>{
 assert.equal(report.ninomine.steps,4);
 assert.ok(report.ninomine.rise>.17&&report.ninomine.rise<.18);
 assert.ok(report.ninomine.triangles<=320);
 assert.equal(surfaces.sample(1042.3,-6).segment.id,'way/1271063748');
 assert.equal(domain.contains(1040,-5),false);
 assert.equal(surfaces.height(1040,-5),ground(1040,-5));
 assert.equal(report.sannomine,true);
 assert.equal(report.stairs,12);
 assert.equal(report.colliders,33);
 assert.equal(build(),report);
 assert.equal(colliders.length,report.colliders);
});

test('stone finish shares its maps and the new stair faces have valid normals',()=>{
 let granite=0,plazas=0;
 root.traverse(mesh=>{
  if(!mesh.userData.publicWalkSupport||!mesh.isMesh)return;
  if(mesh.material.map===materials.entryStoneMat.map)granite++;
  if(mesh.material.map===materials.flagstoneMat.map)plazas++;
  const {normal,uv}=mesh.geometry.attributes;
  assert.ok(uv.array.every(Number.isFinite));
  for(let i=0;i<normal.count;i++)assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99);
 });
 assert.ok(granite>=14);
 assert.equal(plazas,3);
});

for(const [zone,px,pz,tx,tz] of [
 ['sannomine',879.24,-74.2,882.88,-85.36],
 ['sannomine',880.278,-74.107,882.88,-85.36],
 ['ninomine',1042.127,-4.141,1038.98,-16.75],
 ['summit',1171.575,15.89,1170.47,4.79]
])test(zone+' from x='+px+' has continuous public support up to the offerings and back',()=>{
 const point=t=>[px+(tx-px)*t,0,pz+(tz-pz)*t];
 const start=point(0),stop=point(.95);
 assert.deepEqual(domain.resolveMove(start,stop),stop);
 assert.deepEqual(domain.resolveMove(stop,start),start);
 let previous;
 for(let i=0;i<=456;i++){
  const [x,,z]=point(Math.min(i,456-i)/240);
  const base=surfaces.height(x,z),hit=query(x,z,previous);
  const y=hit?Math.max(base,hit.point.y+.025):base;
  if(i)assert.ok(Math.abs(previous-y)<=.24,'excess rise at '+[x,z]);
  const moved=world.resolvePlayer(x,y+1.7,z);
  assert.ok(Math.hypot(x-moved.x,z-moved.z)<.001,'blocked at '+[x,z]);
  if(i===228){
   assert.ok(y-byId[zone].target[1]>.83);
   assert.equal(world.blocksSight({x,y:y+1.7,z},{x:tx,y:y+1.8,z:tz}),false);
   const limit=world.resolvePlayer(tx,y+1.7,tz);
   assert.ok(Math.hypot(limit.x-tx,limit.z-tz)>.1);
  }
  previous=y;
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
