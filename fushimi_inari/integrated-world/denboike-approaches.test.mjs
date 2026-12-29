import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';
import {WALKING_EYE_HEIGHT} from './walking-motion.mjs';
import {buildDenboikeApproaches} from './denboike-approaches.mjs';
import {buildDenboikeWorshipCourts,denboikeSites} from './denboike-worship-courts.mjs';
import {mountainPathBed} from './mountain-path-bed.mjs';
import {terrainTriangles} from './terrain-triangles.mjs';
import {forestFloor} from './forest-floor.mjs';

const data=file=>JSON.parse(readFileSync(new URL('../geography/'+file+'.json',import.meta.url)));
const terrain=data('terrain'),features=data('features');
const ground=(x,z)=>heightAt(terrain,x,z),surfaces=makePathSurfaces(features,ground);
const pathBed=mountainPathBed(surfaces);
const floor=terrainTriangles({xmin:290,zmin:-50,step:10,cols:6,rows:5},()=>true,(x,z)=>pathBed.height(x,z)-.06);
surfaces.renderedFloor=forestFloor(floor,ground);
const materials=Object.fromEntries(['entryStoneMat','roofMat','vermilionMat','blackNemakiMat'].map(key=>[key,new THREE.MeshStandardMaterial()]));
const visits=[
  {from:[304,-34.55],to:[314.92,-32.71],prompt:'Light the candles'},
  {from:[302,-27.766],to:[310.63,-26.01],prompt:'Offer tangerines'}
];

function setup(){
  const root=new THREE.Group(),colliders=[],targets=[],obstacles=new SpatialCollisionWorld();
  const paving=buildDenboikeApproaches(root,features,surfaces,materials);
  root.updateMatrixWorld(true);
  const floor=createPublicFloorQuery(THREE,root,materials,surfaces,ground);
  const domain=createPublicWalkDomain({surfaces,isPublicWalkSupport:(x,z)=>!!floor(x,z)});
  const walkHeight=(x,z,prev)=>Math.max(surfaces.height(x,z),(floor(x,z,prev)?.point.y??-Infinity)+.025);
  const shrine=buildDenboikeWorshipCourts(root,features,materials,walkHeight,colliders,targets);
  for(const c of colliders)obstacles[c.type==='box'?'addBox':'addCylinder'](...c.args);
  root.updateMatrixWorld(true);
  return {root,paving,shrine,domain,floor,walkHeight,targets,obstacles};
}

test('both offerings can be reached from the mapped paths in both directions, with passing clearance',()=>{
  const {paving,domain,floor,walkHeight,obstacles}=setup();
  for(const {from,to} of visits){
    const [a,b]=from,dx=to[0]-a,dz=to[1]-b,len=Math.hypot(dx,dz);
    const samples=Math.ceil(len/.045);
    for(const u of [-.31,0,.31])for(const direction of [-1,1]){
      let prev;
      for(let i=0;i<=samples;i++){
        const t=direction===1?i/samples:1-i/samples;
        const x=a+dx*t+u*dz/len,z=b+dz*t-u*dx/len,y=walkHeight(x,z,prev?.[1]);
        assert.ok(domain.contains(x,z),'missing support at '+[x,z]);
        if(!surfaces.sample(x,z)){
          assert.ok(floor(x,z));
          const ray=new THREE.Raycaster(new THREE.Vector3(x,y+.2,z),new THREE.Vector3(0,-1,0));
          const top=ray.intersectObject(paving)[0]?.point.y;
          assert.ok(top>=surfaces.renderedFloor(x,z)-.01,'buried paving at '+[x,z]);
          assert.ok(Math.abs(y-top)<.09,'height disagreement at '+[x,y,z,top]);
        }
        if(prev){
          const accepted=domain.resolveMove(prev,[x,y,z]);
          assert.ok(accepted&&Math.hypot(accepted[0]-x,accepted[2]-z)<.001);
          assert.ok(Math.abs(y-prev[1])<.24,'tread rise at '+[x,z]);
        }
        const hit=obstacles.resolvePlayer(x,(prev?.[1]??y)+WALKING_EYE_HEIGHT,z);
        assert.ok(Math.hypot(hit.x-x,hit.z-z)<.001,'obstruction at '+[x,z]);
        prev=[x,y,z];
      }
    }
  }
  for(const [x,z] of [[313,-31.8],[313,-34.26],[309.9,-27.47],[310.2,-24.8],[317.2,-32.45]]){
    assert.ok(!domain.contains(x,z),'decorative surface granted access at '+[x,z]);
  }
});

test('offers once per visit session, only from the front, and keeps the original altar draws after sector batching',()=>{
  const {root,targets,walkHeight,obstacles}=setup();
  assert.equal(targets.length,2);
  const retained=new Set(targets);
  const {residencyEntries}=batchStaticScene(root,retained,128,retained);
  const camera=new THREE.PerspectiveCamera(45,16/9,.1,2000);
  const actions=createProximityInteractions({camera,targets,obstacles});
  for(const {from,to,prompt} of visits){
    const eye=([x,z])=>camera.position.set(x,walkHeight(x,z)+WALKING_EYE_HEIGHT,z);
    eye(from);camera.lookAt(to[0],camera.position.y,to[1]);assert.equal(actions.find(),null);
    eye(to);camera.lookAt(from[0],camera.position.y,from[1]);assert.equal(actions.find(),null);
    camera.lookAt(to[0]+to[0]-from[0],camera.position.y,to[1]+to[1]-from[1]);
    const target=actions.find();
    assert.equal(target?.userData.interactable.prompt,prompt);
    assert.ok(residencyEntries.some(entry=>entry.object===target));
    const g=target.geometry,n=g.attributes.position.count;
    assert.ok(g.drawRange.count>0&&g.drawRange.count<n);
    assert.ok(actions.run().message.length>15);
    assert.equal(g.drawRange.count,n);
    assert.equal(actions.find(),null);
  }
});

test('only matched spurs receive paving and the decorative planting stays outside the floor query',()=>{
  const {paving,root,shrine,targets}=setup();
  assert.equal(buildDenboikeApproaches(root,features,surfaces,materials),paving);
  const verge=root.getObjectByName('Denboike · gravel margins and understory');
  assert.equal(verge.userData.publicWalkSupport,undefined);
  assert.equal(verge.castShadow,false);
  assert.equal(paving.userData.publicWalkSupport,true);
  assert.equal(paving.material.map,materials.entryStoneMat.map);
  assert.ok(shrine.stats.batches<=20&&shrine.stats.triangles<7000);
  assert.ok(paving.geometry.attributes.position.count/3<=360);
  assert.ok(verge.geometry.attributes.position.count/3<3000);
  assert.ok(targets.every(t=>!t.castShadow));
  const empty=new THREE.Group();
  assert.equal(buildDenboikeApproaches(empty,{...features,buildings:[]},surfaces,materials),null);
  assert.equal(buildDenboikeApproaches(empty,features,{...surfaces,segments:[]},materials),null);
  assert.equal(empty.children.length,0);
});

test('understory leaves gaps behind each plinth and opens towards eye height',()=>{
  for(const site of denboikeSites(features,surfaces.height)){
    const root=new THREE.Group(),buildings=features.buildings.filter(b=>b.id===site.building);
    buildDenboikeApproaches(root,{...features,buildings},surfaces,materials);
    const mesh=root.getObjectByName('Denboike · gravel margins and understory');
    assert.ok(!mesh.material.transparent&&!mesh.material.alphaTest&&mesh.receiveShadow);
    const back=site.kind==='daiyashiro'?-4.91:-2.72;
    const ray=new THREE.Raycaster();ray.far=5;
    ray.ray.direction.set(-Math.sin(site.yaw),0,-Math.cos(site.yaw));
    // Sample two bands across the back of the altar, 64 rays each.
    let low=0,high=0;
    for(let i=0;i<16;i++){
      const [x,z]=site.world((i-7.5)*.34,back);
      for(let j=0;j<8;j++){
        ray.ray.origin.set(x,surfaces.renderedFloor(x,z)+.19+.22*j,z);
        const hit=ray.intersectObject(mesh,false)[0];
        if(!hit)continue;
        assert.ok(hit.distance>.4,'shoot intersects the plinth clearance');
        if(j<4)low++;else high++;
      }
    }
    assert.ok(low>8&&low<44,'leave openings between the shoots');
    assert.ok(high<low&&high<16,'keep the view into the grove');
  }
});

test('Tsukihi candles sit on the stone shelf and the lit tips clear the roof',()=>{
 const {targets}=setup();
 const votives=targets.find(o=>o.userData.interactable.prompt==='Light the candles');
 const stone=votives.parent.children.filter(o=>o.isMesh&&o!==votives);
 votives.userData.interactable.directAction();
 const p=votives.geometry.attributes.position;
 for(const x of [-.98,.98]){
  const support=direction=>{
   const eye=votives.localToWorld(new THREE.Vector3(x,.024,0));
   const ray=new THREE.Raycaster(eye,new THREE.Vector3(0,direction,0));
   const hit=ray.intersectObjects(stone)[0];
   assert.ok(hit);
   return votives.worldToLocal(hit.point).y;
  };
  const ys=[];
  for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<.15)ys.push(p.getY(i));
  assert.ok(Math.abs(Math.min(...ys)-support(-1))<.0001);
  assert.ok(support(1)-Math.max(...ys)>.035);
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
