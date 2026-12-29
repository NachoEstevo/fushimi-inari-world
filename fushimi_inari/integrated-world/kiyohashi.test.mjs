import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createPublicWalkDomain} from './public-walk-domain.mjs';
import {pathFrame} from './path-frame.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {mountainPathBed} from './mountain-path-bed.mjs';
import {forestFloor} from './forest-floor.mjs';
import {terrainTriangles,terrainSkinDepth} from './terrain-triangles.mjs';
import {registerKiyohashi} from './kiyohashi-grade.mjs';
import {buildKiyohashi} from './kiyohashi.mjs';
import {buildSeimeisha} from './kiyohashi-seimeisha.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const f=read('features'),terrain=read('terrain'),ground=(x,z)=>heightAt(terrain,x,z);
const ids=['way/1270366955','way/1270366956','way/1270366957','way/626313702'];
const source={paths:f.paths.filter(p=>ids.includes(p.id)),water:f.water.filter(p=>p.id==='way/626342315')};

function crossing(){
 const network=makePathSurfaces(source,ground),original=structuredClone(network.segments);
 const plan=registerKiyohashi(source,network),bed=mountainPathBed(network);
 const region={xmin:1070,zmin:-360,step:10,cols:11,rows:10};
 const positions=terrainTriangles(region,()=>true,(x,z)=>bed.height(x,z)-terrainSkinDepth);
 const root=new THREE.Group(),colliders=[];
 network.renderedFloor=forestFloor(positions);
 const report=buildKiyohashi(root,network,{},colliders,f);
 return {network,original,plan,root,colliders,report};
}

test('the boardwalk, water and four connected paths must match before any grading',()=>{
 for(const change of [
  b=>{b.tags.foot='private';},
  b=>{b.tags['bridge:structure']='other';},
  b=>{b.tags['bridge:name']='';},
  (b,s)=>{s.water[0].tags.tunnel='no';},
  (b,s)=>{s.water[0].points[0][0]+=2;},
  (b,s)=>{s.paths=s.paths.filter(p=>p.id!==ids[0]);},
  (b,s)=>{s.paths.find(p=>p.id===ids[1]).points[0][2]-=.3;},
  (b,s)=>{s.paths.find(p=>p.id===ids[3]).tags.access='private';}
 ]){
  const s=structuredClone(source);
  change(s.paths.find(p=>p.id===ids[2]),s);
  const network=makePathSurfaces(s,ground),before=structuredClone(network.segments),height=network.terrainHeight;
  assert.equal(registerKiyohashi(s,network),null);
  assert.equal(network.terrainHeight,height);assert.deepEqual(network.segments,before);
  assert.equal(buildKiyohashi(new THREE.Group(),network,{},[]),null);
 }
});

test('the original earth ribbon stays walkable without moving endpoints or changing the route graph',()=>{
 const sourceCopy=structuredClone(source);
 const {network,original,plan}=crossing();
 assert.equal(registerKiyohashi(source,network),plan);
 assert.equal(network.segments.length,original.length);
 assert.equal(network.segments.filter(s=>s.stair).length,165);
 assert.deepEqual(source,sourceCopy);
 assert.equal(plan.span.length,5);
 assert.ok(plan.span.every(s=>s.ya===plan.deck&&s.yb===plan.deck&&s.kind==='earth'&&s.width===1.3));
 assert.equal(plan.west[0].ya,plan.deck);assert.equal(plan.east[0].ya,plan.deck);
 const step=plan.flight.at(-1);
 assert.ok(Math.abs(step.yb-step.rise-plan.deck)<1e-8);
 for(const [index,s]of network.segments.entries()){
  const {ya,yb,rise,crossing,...current}=s;
  assert.equal(crossing,plan.span.includes(s)||plan.west.includes(s)?true:undefined);
  const {ya:oldY,yb:oldB,rise:oldRise,...before}=original[index];
  assert.deepEqual(current,before);
  if(![...plan.flight,...plan.west,...plan.east,...plan.span].includes(s)){
   assert.deepEqual([ya,yb,rise],[oldY,oldB,oldRise]);
  }
 }
 for(const s of [...plan.west,...plan.east]){
  assert.ok(Math.abs(s.ya-s.yb)/Math.hypot(s.a[0]-s.b[0],s.a[2]-s.b[2])<.271);
 }
 for(const s of plan.flight)assert.ok(s.rise>.13&&s.rise<.185);
 const untouched=makePathSurfaces(source,ground);
 for(const [x,z]of [[1130,-271],[1066,-324],[1146,-318],[1115,-356]]){
  assert.equal(network.terrainHeight(x,z),untouched.terrainHeight(x,z));
 }
});

test('all three arms meet the deck, terrain stays below the paving and the rails stop side motion',()=>{
 const {network,plan,colliders}=crossing();
 const world=new SpatialCollisionWorld(),domain=createPublicWalkDomain({surfaces:network});
 assert.equal(colliders.length,2);
 for(const c of colliders)world.addBox(...c.args);
 for(const s of [...plan.west,...plan.east,...plan.flight,...plan.span]){
  const {startNormal:n,endNormal:m}=pathFrame(network.segments,network.segments.indexOf(s));
  for(let i=0;i<=24;i++)for(let j=-12;j<=12;j++){
   const t=i/24,d=s.width*j/24;
   const x=(s.a[0]+d*n[0])*(1-t)+(s.b[0]+d*m[0])*t;
   const z=(s.a[2]+d*n[1])*(1-t)+(s.b[2]+d*m[1])*t;
   const y=s.ya+(s.yb-s.ya)*t;
   assert.ok(network.renderedFloor(x,z)<y-.022);
   if(Math.abs(d)>.302)continue;
   assert.ok(domain.contains(x,z));assert.ok(Math.abs(network.height(x,z)-y)<.187);
   assert.deepEqual(world.resolvePlayer(x,y+1.7,z),{x,z});
  }
 }
 for(const side of [-1,1]){
  const [x,z]=plan.xy(2,.589*side),p=world.resolvePlayer(x,plan.deck+1.7,z);
  assert.ok(Math.hypot(p.x-x,p.z-z)>.08);
  assert.equal(domain.contains(...plan.xy(2,1.184*side)),false);
 }
});

test('both beam seats reach below all four terrain contacts and draw in one opaque batch',()=>{
 const {network,plan,root,report,colliders}=crossing();
 assert.equal(buildKiyohashi(root,network,{},colliders,f),report);
 assert.equal(colliders.length,2);assert.equal(root.children.length,3);
 assert.equal(report.feet.length,2);assert.equal(report.markers,2);
 const mesh=root.children[0],p=mesh.geometry.attributes.position;
 assert.equal(mesh.material.transparent,false);assert.equal(mesh.userData.publicWalkSupport,undefined);
 assert.equal(report.triangles,p.count/3);assert.ok(report.triangles<3100);
 for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
 for(const seat of report.feet)for(const [x,z]of seat.corners){
  const ground=network.renderedFloor(x,z);
  assert.ok(ground-seat.bottom>.16);
  const ray=new THREE.Raycaster(new THREE.Vector3(x,ground-2,z),new THREE.Vector3(0,1,0));
  // Cast just inside the footing, avoiding ambiguity on a shared vertex.
  const center=seat.corners.reduce((c,[a,b])=>[c[0]+a/4,c[1]+b/4],[0,0]);
  ray.ray.origin.x+=(center[0]-x)*.013;ray.ray.origin.z+=(center[1]-z)*.013;
  const hit=ray.intersectObject(mesh)[0];
  assert.ok(hit&&Math.abs(hit.point.y-seat.bottom)<.001);
 }
 assert.ok(network.renderedFloor(...plan.xy(plan.axis(0),0))<plan.deck-1.49);
 assert.doesNotThrow(()=>JSON.stringify(report));
});

test('one earth deck spans the beam seats and both junctions meet its visible top',()=>{
 const {plan,root,network,report}=crossing();
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,1);
 for(let i=0;i<=40;i++)for(let j=-8;j<=8;j++){
  const [x,z]=plan.xy(.289+i*.124,j*.074);
  ray.ray.origin.set(x,plan.deck+.3,z);
  const hits=ray.intersectObject(root.children[0]);
  const skin=hits.filter(hit=>Math.abs(hit.point.y-plan.deck)<.00015);
  assert.ok(skin.length&&Math.abs(network.height(x,z)-plan.deck)<.013,[i,j,x,z,skin.length,network.height(x,z)].join());
  assert.ok(Math.abs(hits[0].point.y-plan.deck)<.011);
 }
 for(const [i,s]of plan.west.entries()){
  const {startNormal:n,endNormal:m}=pathFrame(plan.west,i);
  for(let j=0;j<12;j++)for(const d of [-.62,0,.62]){
   const t=(j+.5)/12,y=s.ya+(s.yb-s.ya)*t;
   const x=(s.a[0]+n[0]*d)*(1-t)+(s.b[0]+m[0]*d)*t;
   const z=(s.a[2]+n[1]*d)*(1-t)+(s.b[2]+m[1]*d)*t;
   ray.ray.origin.set(x,y+.3,z);
   const hit=ray.intersectObject(root.children[0])[0];
   assert.ok(hit&&Math.abs(hit.point.y-y)<.00015,[i,j,d,x,z,y,hit?.point.y,hit?.faceIndex].join());
  }
 }
 assert.ok(report.bank.plants.length>=15&&report.bank.plants.length<=23);
 assert.ok(report.bank.triangles<=2530);
 for(const {x,z,y}of report.bank.plants){
  assert.equal(y,network.renderedFloor(x,z));
  assert.equal(network.sample(x,z),null);
 }
});

test('Seimeisha retains both mapped roof levels and stays outside the public ascent',()=>{
 const {root,network,report}=crossing();
 assert.deepEqual(report.builtIds,['way/626313706']);
 const house=root.children.find(node=>node.userData.sourceFeature===report.builtIds[0]);
 assert.ok(house);
 const p=house.geometry.attributes.position,heights=[];
 assert.equal(p.count,report.house.triangles*3);
 assert.ok(report.house.triangles<3500);
 for(let i=0;i<p.count;i++){
  assert.equal(network.sample(p.getX(i),p.getZ(i)),null);
  heights.push(p.getY(i));
 }
 assert.ok(Math.abs(Math.max(...heights)-155.292)<.003);
 assert.ok(heights.some(y=>Math.abs(y-146.528)<.003));
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
 for(const [x,z,lo,hi]of [[1130,-304,144.9,146.6],[1138,-305,144.9,146.6],[1152,-297,152,155.3]]){
  ray.ray.origin.set(x,160,z);
  const hit=ray.intersectObject(house)[0];
  assert.ok(hit&&hit.point.y>lo&&hit.point.y<hi,[x,z,hit?.point.y].join());
 }
 const source=f.buildings.find(b=>b.id===report.builtIds[0]),sandbox=new THREE.Group();
 for(const mutate of [s=>{s.tags.name='';},s=>{s.points[3][0]++;},s=>{s.points.pop();}]){
  const b=structuredClone(source);
  mutate(b);assert.equal(buildSeimeisha(sandbox,[b],{},network.renderedFloor),null);
 }
 assert.equal(buildSeimeisha(sandbox,[source],{},()=>null),null);
 assert.equal(sandbox.children.length,0);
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
