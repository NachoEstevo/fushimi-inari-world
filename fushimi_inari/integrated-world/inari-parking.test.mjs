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
