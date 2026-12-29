import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {boardingTileCorners} from './keihan-boarding.mjs';
import {buildKeihanStation} from './keihan-station.mjs';
import {buildKeihanStationDetailPolish} from './keihan-station-detail-polish.mjs';
import {posterZ,wallX,wallYaw,platformRows,platformSeats} from './keihan-station-platform.mjs';
import {postLines,postX} from './keihan-platform-canopy.mjs';
import {postPlate} from './keihan-station-art.mjs';
import {caseArt} from './keihan-platform-cases.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url),'utf8'));
const station=buildKeihanStation(new THREE.Group(),{},features,{height:()=>30.03});
const detail=buildKeihanStationDetailPolish({keihanStation:station});
const {spec,group}=station;
group.updateMatrixWorld(true);

test('boarding guide has continuous mitres all the way to the ramp grooves',()=>{
 const tiles=boardingTileCorners(spec.gate);
 const signedArea=([x,z],[X,Z],[a,b])=>(X-x)*(b-z)-(a-x)*(Z-z);
 for(const [i,[a,b,c,d]]of tiles.entries()){
  assert.ok(signedArea(a,b,c)>.04&&signedArea(b,d,c)>.04,'both front faces visible');
  if(i)assert.deepEqual([a,c],[tiles[i-1][1],tiles[i-1][3]]);
 }
 const {rampHead:h,rampFoot:f}=spec.gate;
 const dx=f[0]-h[0],dz=f[2]-h[2],length=Math.hypot(dx,dz);
 for(const [k,u]of [[1,.84],[3,.72]]){
  const [x,z]=tiles.at(-1)[k];
  assert.ok(Math.abs((x-h[0])*dx+(z-h[2])*dz)<1e-8);
  assert.ok(Math.abs(((x-h[0])*dz-(z-h[2])*dx)/length/2.5+.5-u)<1e-8);
 }
});

function seenFrom(origin,destination){
 const eye=new THREE.Vector3(...origin),direction=destination.clone().sub(eye).normalize();
 return new THREE.Raycaster(eye,direction,0,24).intersectObject(group,true).find(h=>!h.object.material.transparent);
}

test('KH34 column plates face both walking directions without overlapping the straps',()=>{
 const [u,v,w,h]=postPlate;
 for(const [i,z]of postLines.entries())if(i%2){
  for(const side of [-1,1])for(const dy of [-.325,0,.325]){
   const x=postX(z),y=spec.platformFloor+1.595+dy;
   const hit=seenFrom([x,y,z+side],new THREE.Vector3(x,y,z));
   assert.equal(hit?.object.material.name,'Keihan platform prints and ceiling');
   assert.ok(Math.abs(hit.point.z-z)<.165,'less than 1 cm proud of lacquer');
   assert.ok(Math.abs(hit.uv.x*1536-u-w/2)<.01);
   assert.ok(Math.abs((1-hit.uv.y)*768-v-h/2+dy*(h-3)/.756)<.01,'upright both ways');
  }
 }
});

test('car numbers and identity plates clear the door pockets on both faces of all seven cars',()=>{
 const {trainGroup}=station,{train}=spec;
 for(const [i,center]of train.carCenters.entries())for(const side of [-1,1]){
  const at=(y,z)=>{
   const start=trainGroup.localToWorld(new THREE.Vector3(side*2,y,center+z));
   const direction=new THREE.Vector3(-side,0,0).transformDirection(trainGroup.matrixWorld);
   const hit=new THREE.Raycaster(start,direction,0,1).intersectObject(trainGroup,true)[0];
   assert.ok(hit?.object.material.userData.carIdentifier);
   return hit.uv;
  };
  const number=at(2.725,train.doorOffsets.at(-1)-.86);
  assert.equal(Math.floor(number.x*16),i);
  assert.ok(number.y>.75,'number sits above the destination strip in the atlas');
  assert.ok(at(1.181,train.doorOffsets[0]+.99).x>.5,'operator name on the right half of the atlas');
 }
});

test('platform-side trim on the last car frames the windows without blocking the view',()=>{
 const {trainGroup}=station,{train}=spec;
 const direction=new THREE.Vector3(-1,0,0).transformDirection(trainGroup.matrixWorld);
 for(const door of train.doorOffsets)for(const edge of [-1,1]){
  const hit=u=>{
   const start=new THREE.Vector3(2,1.66,train.carCenters.at(-1)+door+edge*u);
   return new THREE.Raycaster(trainGroup.localToWorld(start),direction,0,1).intersectObject(trainGroup,true)[0];
  };
  assert.ok(hit(.325).object.material.transparent);
  assert.match(hit(.575).object.material.name,/carriage fittings/);
  assert.ok(hit(.65).distance<2-train.carWidth/2-.04);
 }
});

test('all edges of the exit and east entrance prints remain legible through the full detail layer',()=>{
 const front=spec.arrival.platformPose.position;
 for(const [name,origin]of [
  ['2  淀屋橋・中之島方面  Osaka',[-302.2,spec.platformFloor+1.62,-165]],
  ['出口  Exit  →',front],
  ['SENBONINARI  千本いなり',[-301.48,spec.platformFloor+.84,-125.8]],
  ['KEIHAN  京阪電車  伏見稲荷駅',[-301.48,spec.platformFloor+.84,-125.8]],
  ['伏見稲荷  Fushimi-inari',[-302.6,spec.platformFloor+1.7,-155.73]]
 ]){
  const sign=group.getObjectByName(name),{width,height}=sign.geometry.parameters;
  for(const u of [-.48,0,.48])for(const v of [-.46,0,.46]){
   const point=sign.localToWorld(new THREE.Vector3(u*width,v*height,0));
   assert.ok(seenFrom(origin,point)?.object===sign,name+' clear at '+u+', '+v);
  }
 }
 for(const z of posterZ)for(const u of [-.54,0,.54])for(const y of [1.163,1.721,2.324]){
  const point=new THREE.Vector3(wallX(z)-.157+u*Math.cos(wallYaw),spec.platformFloor+y,z-u*Math.sin(wallYaw));
  assert.ok(seenFrom(front,point)?.object.material===station.passengerPrint,'all three cases clear the canopy uprights');
 }
});

test('all four rows of platform seats offer the original support plane and a matching obstacle',()=>{
 const rows=station.colliders.filter(c=>c.args.at(-1)==='keihan-platform-seats');
 assert.equal(rows.length,4);assert.equal(platformRows.length*platformSeats.length,8);
 for(const [z]of platformRows)for(const x of platformSeats){
  assert.ok(rows.some(({args})=>Math.abs(args[0]-x)<=args[2]&&Math.abs(args[1]-z)<=args[3]));
  const hit=seenFrom([x,spec.platformFloor+1.05,z],new THREE.Vector3(x,spec.platformFloor,z));
  assert.ok(Math.abs(hit.point.y-spec.platformFloor-.54)<.0001);
 }
});

test('ramp, opposite platform and station signage share seven nearby meshes, bounded geometry and no lights',()=>{
 assert.equal(detail.group.userData.detailRadius,70);assert.equal(detail.stats.colliders,0);
 const meshes=[];detail.group.traverse(o=>{assert.ok(!o.isLight);if(o.isMesh)meshes.push(o);});
 assert.equal(meshes.length,7);assert.ok(meshes.some(m=>m.material===station.passengerPrint));
 let triangles=0;
 for(const mesh of meshes){
  const g=mesh.geometry;triangles+=(g.index?.count??g.attributes.position.count)/3;
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
 }
 assert.ok(triangles<11000,triangles+' nearby triangles');
});

test('both door leaves slide into opaque pockets on opening without appearing across the adjacent windows',()=>{
 const {track,train}=spec;
 for(const openness of [.42,1]){
  station.setDoorOpen(openness);group.updateMatrixWorld(true);
  for(const side of [-1,1])for(const u of [.95,2.28]){
   const v=train.selectedV+side*(.66+.3*openness);
   const [ox,oz]=track.local(u,v),[x,z]=track.local(train.carWidth/2,v),y=train.floor+1.66;
   const hit=seenFrom([ox,y,oz],new THREE.Vector3(x,y,z));
   assert.equal(hit?.object.parent,station.trainGroup,'the pocket is in front of the moving leaf');
   assert.ok(hit.distance<.96);
  }
 }
 station.setDoorOpen(0);group.updateMatrixWorld(true);
});

test('all fifteen locker doors clear the last chair and the quarter-turned print reads upright',()=>{
 const bank=station.colliders.find(c=>c.args.at(-1)==='keihan-platform-lockers').args;
 const seat=station.colliders.filter(c=>c.args.at(-1)==='keihan-platform-seats').map(c=>c.args).sort((a,b)=>a[1]-b[1])[0];
 assert.ok(seat[1]-seat[3]-(bank[1]+bank[3])>.5,'first door can be used without reaching over the seat');
 const [u,v,w,h]=caseArt.lockers;
 for(let row=0;row<3;row++)for(let col=0;col<5;col++){
  const z=bank[1]+(col-2)*3.222/5,y=spec.platformFloor+.988+(1-row)*1.827/3;
  const hit=seenFrom([-301.7,y,z],new THREE.Vector3(bank[0],y,z));
  assert.equal(hit.object.material.name,'Keihan platform prints and ceiling');
  assert.ok(Math.abs(hit.uv.x*1536-u-1.5-(Math.abs(w)-3)*(row+.5)/3)<.02);
  assert.ok(Math.abs((1-hit.uv.y)*768-v-1.5-(h-3)*(4.5-col)/5)<.02);
 }
});

test('the column switch and the panorama share the print sheet and face arriving passengers',()=>{
 const eye=spec.platformFloor+1.7;
 const stop=seenFrom(spec.arrival.platformPose.position,new THREE.Vector3(postX(-179.03),spec.platformFloor+1.376,-179.264));
 const image=seenFrom([-306.13,eye,-181.95],new THREE.Vector3(wallX(-176)-.211,spec.platformFloor+1.742,-176));
 for(const [hit,[u,v,w,h]]of [[stop,caseArt.stop],[image,caseArt.panorama]]){
  assert.equal(hit.object.material.name,'Keihan platform prints and ceiling');
  const x=hit.uv.x*1536,y=(1-hit.uv.y)*768;
  assert.ok(x>u&&x<u+Math.abs(w)&&y>v&&y<v+h);
 }
 assert.ok(stop.uv.y>1-(caseArt.stop[1]+45)/768,'red label above the push switch');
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
