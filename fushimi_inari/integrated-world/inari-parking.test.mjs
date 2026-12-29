import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {buildEntranceAreaSurfaces} from './entrance-area-surfaces.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildInariParking} from './inari-parking.mjs';
import {entranceAt} from './inari-parking-entry.mjs';
import {visitorParkingLayout} from './inari-parking-bays.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';
import {parkingVehicleSizes} from './jr-parked-vehicles.mjs';
import {SpatialCollisionWorld} from './collision.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const barriers=read('sources/entrance-barriers'),paving=read('sources/entrance-surfaces-r54');
const root=new THREE.Group(),network=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const lot=buildEntranceAreaSurfaces(root,paving,features,network.terrainHeight,null,network);
const ground=makeShoulderTriangleHeight(lot.geometry.attributes.position.array);
const solids=[],park=buildInariParking(root,features,lot,barriers,network,null,solids);

test('parking follows both measured parcels, refuses an unknown layout and avoids side effects on rejection',()=>{
 const parent=new THREE.Group(),boxes=[];
 const moved=structuredClone(barriers);
 moved.ways.find(w=>w.id==='way/1158581157').points[2][0]-=1;
 assert.equal(buildInariParking(parent,features,lot,moved,network,null,boxes),null);
 assert.equal(buildInariParking(parent,features,null,barriers,network,null,boxes),null);
 assert.equal(visitorParkingLayout((x,z)=>z<0?undefined:ground(x,z)),null);
 assert.equal(parent.children.length,0);
 assert.equal(boxes.length,0);
});

test('the first three metres follow Hommachi with no lip and regain the surveyed grade smoothly',()=>{
 const parts=network.segments.filter(s=>s.id==='way/626313863'&&s.distance<13.48);
 assert.equal(parts.length,9);
 for(const part of parts.slice(0,2))assert.equal(part.yb,parts[0].ya);
 for(let i=1;i<parts.length;i++){
  assert.equal(parts[i].ya,parts[i-1].yb);
  const {a,b,ya,yb}=parts[i];
  assert.ok(Math.abs(yb-ya)/Math.hypot(a[0]-b[0],a[2]-b[2])<.045);
 }
 for(let i=0;i<15;i++)assert.ok(Math.abs(network.height(...entranceAt(.2*i,0))-parts[0].ya)<.007);
});

test('all car corners land on asphalt and the mixed fleet stays batched under the street budget',()=>{
 const {places}=visitorParkingLayout(ground);
 assert.equal(park.report.stalls,108);
 assert.equal(places.length,11);
 assert.equal(park.report.vehicles.batches,3);
 assert.ok(park.report.draws<=9&&park.report.triangles<65000);
 for(const obj of park.group.children){
  assert.ok(obj.isMesh&&!obj.isLight);
  for(const attribute of Object.values(obj.geometry.attributes))assert.ok(attribute.array.every(Number.isFinite));
 }
 for(const {x,z,yaw,kind}of places){
  const [w,d]=parkingVehicleSizes[kind];
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
   assert.ok(Number.isFinite(ground(x+c*u+s*v,z-s*u+c*v)),kind+' outside its lot');
  }
 }
});

test('vehicles and walls stop pedestrians without obstructing paths or the ticket hall approach',()=>{
 const world=new SpatialCollisionWorld();
 for(const {type,args}of solids){
  if(type==='box')world.addBox(...args);
  else {assert.equal(type,'cylinder');world.addCylinder(...args);}
 }
 for(const {x,z}of visitorParkingLayout(ground).places){
  const after=world.resolvePlayer(x,ground(x,z)+1.65,z);
  assert.ok(Math.hypot(after.x-x,after.z-z)>.75);
 }
 let samples=0;
 for(const {a,b,ya,yb,id}of network.segments){
  if(a[0]<=-180||a[0]>=-4||a[2]<=-26||a[2]>=78)continue;
  for(let i=0;i<=10;i++){
   const t=i/10,x=a[0]*(1-t)+b[0]*t,z=a[2]*(1-t)+b[2]*t;
   const q=world.resolvePlayer(x,ya*(1-t)+yb*t+1.65,z);
   assert.ok(Math.hypot(q.x-x,q.z-z)<.002,id+' obstructed');
   samples++;
  }
 }
 assert.ok(samples>6500);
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
