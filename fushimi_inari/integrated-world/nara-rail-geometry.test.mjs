import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createInariStationArrivalSpec,inariTrainPlatformGap} from './inari-station-arrival-spec.mjs';
import {createKeihanJrCrossingSpec,buildKeihanJrCrossingDetail} from './keihan-jr-crossing-detail.mjs';
import {suspendNaraWires,southWires} from './nara-wires.mjs';
import {buildNaraSouth} from './nara-south-track.mjs';
import {passingRailGain} from './recorded-audio.mjs';

const read=n=>JSON.parse(readFileSync(new URL('../geography/'+n+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const floor=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const station=createInariStationArrivalSpec(features,floor);
const spec=createKeihanJrCrossingSpec(features,floor,station);
const build=()=>buildKeihanJrCrossingDetail(new THREE.Group(),features,floor,[],{spec});
function uv([x,z]){
 const {origin,direction,east}=station.track;
 return [east,direction].map(d=>d[0]*(x-origin[0])+d[1]*(z-origin[1]));
}
function innerEdge(poly,v,index){
 let edge=index?Infinity:-Infinity;
 for(const [j,[x,a]]of poly.entries()){
  const [y,b]=poly[(j+1)%poly.length];
  if((a>v)===(b>v))continue;
  const p=x+(y-x)*(v-a)/(b-a);
  edge=(index?Math.min:Math.max)(edge,p);
 }
 return edge;
}

test('P1 moves toward Kyoto, P2 remains for Nara and both axes clear the entire platform',()=>{
 for(const [i,track]of spec.tracks.entries()){
  const poly=(i?station.platform2:station.platform1).points.map(uv);
  for(let d=48;d<209;d+=.12){
   const [x,,z]=track.at(d).position,[u,v]=uv([x,z]);
   const edge=innerEdge(poly,v,i);
   assert.ok((i?edge-u:u-edge)>1.60,'track clearance at '+v);
  }
 }
 for(let d=spec.train.initialFront-spec.train.length;d<spec.train.endFront;d+=.3){
  const pt=spec.running.at(d),next=spec.running.at(d+.05);
  assert.ok(pt.direction[1]<0&&next.position[2]<pt.position[2]);
 }
 assert.ok(spec.running.at(spec.train.initialFront).position[2]>spec.crossing[2]);
 assert.ok(spec.running.at(spec.train.endFront).position[2]<spec.crossing[2]);
 assert.equal(station.platform2.sourcePoints.length,10);
 for(let v=-29.74;v<49.75;v+=.05)assert.ok(inariTrainPlatformGap(station,v)>.1599);
});

test('the continuation meets both mapped Jizo road nodes at grade with a continuous station seam',()=>{
 const controls=[[-147.089888,146.385130],[-145.219792,141.208774]];
 for(const [i,t]of spec.south.tracks.entries()){
  const {section}=spec.south;
  const [x,,z]=section(t,t.cross)(0);
  assert.ok(Math.hypot(x-controls[i][0],z-controls[i][1])<.00001);
  assert.ok(Math.abs(section(t,0)(0)[1]-station.railTop)<.00001);
  assert.deepEqual(t.at(0).position,[spec.tracks[i].join[0],station.railTop,spec.tracks[i].join[1]]);
  for(const u of [-1.1,-.5335,0,.5335,1.1]){
   let previous;
   for(let v=t.cross-21;v<t.cross+21;v+=.05){
    const y=section(t,v)(u)[1];
    if(previous!==undefined)assert.ok(Math.abs(y-previous)<.003,'abrupt change at skew edge '+v);
    previous=y;
   }
  }
  let count=0;
  for(let v=0;v<=247;v+=.10)for(const u of [-.5335,.5335]){
   const [x,y,z]=section(t,v)(u);
   assert.ok(y>floor.terrainHeight(x,z));
   if(!floor.sample(x,z))continue;
   count++;
   assert.ok(Math.abs(y-floor.height(x,z)-.016)<.001);
  }
  assert.ok(count>150);
 }
 const root=new THREE.Group(),colliders=[];
 const stats=buildNaraSouth(root,spec.south,null,colliders);
 assert.ok(stats.batches<=18&&stats.triangles<36000);
 assert.equal(colliders.filter(c=>c.type==='cylinder').length,3);
 assert.ok(colliders.filter(c=>c.type==='box').length<=44);
 const world=new SpatialCollisionWorld();
 for(const c of colliders)c.type==='box'?world.addBox(...c.args):world.addCylinder(...c.args);
 let samples=0;
 for(const {id,a,b}of floor.segments){
  if(!['way/58060491','way/1271640939','way/944841272','way/118026947'].includes(id))continue;
  if(a[2]>185||a[2]<71)continue;
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
  for(let i=0;i<=16;i++)for(const d of [-.31,0,.31]){
   const x=a[0]+dx*i/16-dz*d/l,z=a[2]+dz*i/16+dx*d/l;
   const point=world.resolvePlayer(x,floor.height(x,z)+1.7,z);
   assert.ok(Math.hypot(point.x-x,point.z-z)<.00001,id+' obstructed at '+x+', '+z);
   samples++;
  }
 }
 assert.ok(samples>4000);
 root.traverse(o=>{
  if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
 });
});

test('all forty catenary feet leave the mapped road and alley surfaces clear',()=>{
 let feet=0;
 const sink={
  beam(){},
  box(x,y,z,w,h,d){
   feet++;
   for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2]){
    const path=floor.sample(x+dx,z+dz);
    assert.ok(!path,path?.segment.id+' obstructed by catenary at '+x+', '+z);
   }
  }
 };
 suspendNaraWires(spec,floor.terrainHeight,()=>sink);
 suspendNaraWires(spec.south,floor.terrainHeight,()=>sink,southWires);
 assert.equal(feet,40);
});

test('the local shadows follow moving cars, remain bounded, and the lamps face the road',()=>{
 const api=build(),contact=api.group.getObjectByName('Inari · carriage contact');
 assert.equal(contact.visible,false);
 api.controller.state.phase='passing';api.controller.state.front=12;
 api.update([-217,35,-86],3);
 assert.equal(contact.visible,true);
 assert.equal(contact.castShadow,false);
 const {position}=contact.geometry.attributes;
 assert.ok(position.array.every(Number.isFinite));
 const before=position.getZ(0);
 api.controller.state.front=13;api.update([-217,35,-86],3.05);
 assert.ok(position.getZ(0)<before);
 for(const n of [0,1]){
  const {position,normal}=api.group.getObjectByName('Inari · paired red lenses '+n).geometry.attributes;
  let east=0,west=0;
  for(let i=0;i<normal.count;i++){
   if(position.getX(i)<-210.8&&normal.getX(i)<-.99)west++;
   if(position.getX(i)>-199.06&&normal.getX(i)>.99)east++;
  }
  assert.ok(west>0&&east>0);
 }
 assert.ok(api.stats.tracks.batches<=16);
});

test('one moving recording follows both ends and fades as the formation slows',()=>{
 const api=build(),v=spec.train.speed;
 function listen(i,speed){
  const {x,y,z}=api.trainGroup.children[i].position;
  return passingRailGain([x+3,y+1,z],api,{speed});
 }
 assert.ok(listen(0,v)>.85);
 assert.ok(listen(3,v)>.85);
 assert.equal(listen(0,0),0);
 assert.ok(listen(0,v/2)<listen(0,v));
 assert.equal(passingRailGain([700,40,0],api,{speed:v}),0);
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
