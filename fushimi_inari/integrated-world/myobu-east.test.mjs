import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {terrainTriangles} from './terrain-triangles.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';
import {buildYashimagaPond} from './yashimaga-pond.mjs';
import {forestFloor} from './forest-floor.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {pathFootprint} from './path-frame.mjs';
import {makeOmotesandoShoulderExclusion,makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {buildMyobuEast} from './myobu-east.mjs';
import {jikkokuPlan} from './jikkoku-stream.mjs';
import {buildJikkokuBridge} from './jikkoku-bridge.mjs';

const terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const ground=(x,z)=>heightAt(terrain,x,z),surfaces=makePathSurfaces(features,ground);
const plan=jikkokuPlan(features,surfaces,surfaces.terrainHeight);
const positions=terrainTriangles({cols:10,rows:9,xmin:120,zmin:-100,step:10},()=>true,(x,z)=>plan.terrainHeight(x,z)-.06);
const rendered=forestFloor(positions,ground);
surfaces.renderedFloor=rendered;
const root=new THREE.Group(),colliders=[],materials={entryStoneMat:new THREE.MeshStandardMaterial()};
const houses=buildMyobuEast(root,features,surfaces,materials,plan);
const bridge=buildJikkokuBridge(root,plan,surfaces,materials,colliders);
root.updateMatrixWorld(true);
const floor=createPublicFloorQuery(THREE,root,materials,surfaces,ground);
const domain=createPublicWalkDomain({surfaces,isPublicWalkSupport:floor});
const world=new SpatialCollisionWorld();
for(const c of colliders)world[c.type==='box'?'addBox':'addCylinder'](...c.args);

test('only the two anonymous surveyed footprints are replaced and the level sills bridge the actual slope',()=>{
 assert.deepEqual(houses.builtIds,['way/305214600','way/305214606']);
 assert.equal(houses.records[0].top,59.88);
 assert.equal(houses.records[1].top-houses.records[1].floor,3);
 for(const {id,base,floor}of houses.records){
  const [a,b,,d]=features.buildings.find(p=>p.id===id).points;
  for(let i=0;i<=30;i++)for(let j=0;j<=30;j++){
   const q=k=>a[k]+(b[k]-a[k])*i/30+(d[k]-a[k])*j/30;
   const h=rendered(q(0),q(2));
   assert.ok(base<h&&h<floor);
  }
 }
 assert.ok(houses.stones>35);
 const near=makeOmotesandoShoulderExclusion({...features,water:[]},[122,198,-86,-31]);
 assert.ok(houses.plants.length>35);
 for(const {x,z,y,height}of houses.plants){
  assert.equal(y,rendered(x,z));
  assert.ok(!near(x,z,height>3.7?.52*height:.8*height));
 }
 assert.deepEqual(buildMyobuEast(new THREE.Group(),{},surfaces,materials).builtIds,[]);
});

test('a bridge requires the public footway, both open connecting lanes and the mapped stream',()=>{
 for(const id of ['way/301527751','way/301527763','way/301527756']){
  const paths=features.paths.map(p=>p.id===id?{...p,tags:{...p.tags,access:'private'}}:p);
  assert.equal(jikkokuPlan({...features,paths},surfaces,surfaces.terrainHeight),null);
 }
 assert.equal(jikkokuPlan({...features,water:[]},surfaces,surfaces.terrainHeight),null);
 assert.deepEqual(buildJikkokuBridge(root,null,surfaces,materials,colliders),{built:false});
 assert.equal(bridge.id,'way/301527751');
 assert.equal(bridge.waterId,'way/301527773');
 assert.equal(bridge.width,2);
 assert.equal(root.children.filter(o=>o.userData.publicWalkSupport).length,1);
 for(const id of ['way/1392883299','way/1385049749']){
  const points=features.paths.find(p=>p.id===id).points;
  for(const [x,,z]of points){
   assert.equal(floor(x,z),null);
   assert.equal(domain.contains(x,z),!!surfaces.sample(x,z));
  }
 }
});

test('walking both diagonals and both directions across Jikkoku gives continuous height and clear railings',()=>{
 for(const sign of [-1,1])for(const [a,b]of [[0,0],[-.53,.53],[.53,-.53],[.55,.55],[-.55,-.55]]){
  let previous=null;
  for(let i=0;i<=400;i++){
   const f=sign===1?i/400:1-i/400,s=plan.length*f,t=a+(b-a)*f,[x,z]=plan.xy(s,t);
   assert.ok(domain.contains(x,z),'paving or an existing path');
   const hit=floor(x,z,previous??ground(x,z));
   const height=Math.max(surfaces.height(x,z),hit?hit.point.y+.025:0);
   assert.ok(Math.abs(plan.deck(s,t)-height)<.15);
   if(previous!==null)assert.ok(Math.abs(height-previous)<.12);
   previous=height;
   const result=world.resolvePlayer(x,height+1.65,z);
   assert.ok(Math.hypot(result.x-x,result.z-z)<1e-6);
  }
 }
 for(const sign of [-1,1])for(let i=0;i<100;i++){
  const s=plan.start+(plan.end-plan.start)*i/100,[x,z]=plan.xy(s,1.4*sign);
  assert.ok(!domain.contains(x,z));
  const [u,v]=plan.xy(s,.91*sign),result=world.resolvePlayer(u,plan.deck(s,sign)+1.65,v);
  assert.ok(Math.hypot(result.x-u,result.z-v)>.065);
 }
});

test('the bed follows the crossing only and the deck remains above the triangulated terrain',()=>{
 for(let i=0;i<150;i++){
  const t=(i/150-.5)*11.8;
  assert.ok(rendered(...plan.xy(plan.axis(t),t))<plan.level(t)-.2);
 }
 for(let i=0;i<172;i++)for(let j=-18;j<=18;j++){
  const s=i*plan.length/172,t=j/18;
  const [x,z]=plan.xy(s,t);
  assert.ok(rendered(x,z)<plan.deck(s,t));
  if(Math.abs(t)<1)assert.ok(domain.contains(x,z));
 }
 for(let x=140;x<=219;x+=.5)for(let z=-79;z<=-30;z+=.5){
  if(x<175||x>194||z< -61||z> -41)assert.equal(plan.terrainHeight(x,z),surfaces.terrainHeight(x,z));
 }
});

test('static scenery stays within two garden and three crossing batches without new environment maps',()=>{
 assert.equal(root.children.length,5);
 assert.ok(houses.triangles<12500);
 assert.ok(bridge.triangles<6400);
 assert.ok(JSON.stringify({houses,bridge}).length<17000);
 let total=0;
 for(const o of root.children){
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  assert.ok(!o.material.envMap);
  total+=(o.count??1)*o.geometry.attributes.position.count/3;
 }
 assert.equal(total,houses.triangles+bridge.triangles);
});

test('stream and pond retain separate meshes but share one clock after static batching and shoreline clipping',()=>{
 const scene=new THREE.Group();
 const pond=buildYashimagaPond(scene,features,surfaces,{},positions);
 const stream=buildJikkokuBridge(scene,plan,surfaces,materials,[]);
 const water=scene.getObjectByName('Yashimaga level water');
 const channel=scene.getObjectByName('Jikkoku · stream below the bridge');
 const original=channel.geometry;
 assert.equal(channel.material,water.material);
 const batched=batchStaticScene(scene);
 assert.ok(batched.meshes.includes(water)&&batched.meshes.includes(channel));
 pond.clipTerrain(positions.slice());
 assert.notEqual(water.geometry,channel.geometry);
 assert.equal(channel.geometry,original);
 assert.equal(channel.geometry.attributes.position.count/3,stream.water);
 assert.ok(channel.material.vertexColors);
 const controller=channel.material.userData.waterAppearance;
 controller.update(33);controller.setMode('night');
 assert.equal(water.material.userData.waterAppearance.mode,'night');
});

test('both paving fans clear the four path ribbons at the oblique junctions',()=>{
 const deck=makeShoulderTriangleHeight(root.children.find(o=>o.userData.publicWalkSupport).geometry.attributes.position.array);
 for(const [id,far]of [['way/301527756',true],['way/60272179',true],['way/301527746',false],['way/301527763',false]]){
  const triangles=[];
  for(const [index,segment]of surfaces.segments.entries()){
   if(segment.id!==id||segment.distance>3)continue;
   const points=pathFootprint(surfaces.segments,index);
   for(const i of [0,1,2,0,2,3])triangles.push(points[i][0],i===0||i===3?segment.ya:segment.yb,points[i][1]);
  }
  const walk=makeShoulderTriangleHeight(triangles);
  let samples=0;
  for(let i=0;i<=110;i++)for(let j=-48;j<=48;j++){
   const [x,z]=plan.xy(far?plan.length-i*.01:i*.01,j*.02);
   const a=deck(x,z),b=walk(x,z);
   if(!Number.isFinite(a)||!Number.isFinite(b))continue;
   assert.ok(a>b&&a-b<.105,id);
   samples++;
  }
  assert.ok(samples>90,id);
 }
});

test('the two houses, planks and rails merge only after floor indexing and stay separate from the water and crowns',()=>{
 const local=new THREE.Group(),map=new THREE.Texture();
 const library={architecturalSurfaceLibrary:{getMaps:()=>({map})}};
 buildMyobuEast(local,features,surfaces,library,plan);
 buildJikkokuBridge(local,plan,surfaces,library,[]);
 const top=createPublicFloorQuery(THREE,local,materials,surfaces,ground);
 const result=batchStaticScene(local);
 assert.equal(result.mergedBatches,1);
 assert.equal(local.children.length,3);
 assert.equal(result.meshes.filter(o=>o.material.map===map).length,1);
 assert.ok(top(...plan.xy(7.5,.6)));
 assert.equal(top(...plan.xy(7.5,1.33)),null);
});

test('site material reuse follows the actual texture and never joins other owners',()=>{
 const owners=new THREE.Group(),first={},second={};
 const maps={map:new THREE.Texture()};
 const emit=site=>{
  const panels=precinctPanels(site);
  panels.box(130,55,-22,1,1,1,0x777777);
  panels.finish(owners,{architecturalSurfaceLibrary:{getMaps:()=>maps}},'Probe');
  return owners.children.at(-1).material;
 };
 const initial=emit(first);
 maps.map.image={width:1024,height:1024};
 assert.equal(emit(first),initial);
 assert.notEqual(emit(second),initial);
 assert.notEqual(emit(),emit());
 maps.map=new THREE.Texture();
 assert.notEqual(emit(first),initial);
 const different=batchStaticScene(owners);
 assert.equal(different.mergedBatches,1);
 assert.equal(different.meshes.length,5);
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
