import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {entranceNeighborhoodLayout} from './entrance-neighborhood-layout.mjs';
import {approachBuilding} from './omotesando-fronts.mjs';
import {inaKiosk} from './npc-ina-kiosk.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {printBounds} from './keihan-merchant-print.mjs';
import {shopPrints} from './evening-shop-print.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z)),ground=surfaces.terrainHeight;
const {records}=entranceNeighborhoodLayout(features);
const triangles=g=>g.attributes.position.count/3;

test('the tea stand requires both neighbours, the registered road and a finite deck',()=>{
 const solids=[];
 for(const id of ['way/795552055','way/305214940']){
  const changed=records.map(s=>s.id===id?{...s,points:s.points.map(([x,y,z])=>[x+.5,y,z])}:s);
  assert.equal(inaKiosk(changed,features.paths,ground,solids),null);
 }
 assert.equal(inaKiosk(records,[],ground,solids),null);
 assert.equal(inaKiosk(records,features.paths,(x,z)=>x>-140?NaN:ground(x,z),solids),null);
 assert.deepEqual(solids,[]);
});

test('Iina holds a clear counter, level working space and physical access from Honmachi',()=>{
 const solids=[],{geometry,counter}=inaKiosk(records,features.paths,ground,solids);
 const {x,y,z,width,depth,height}=counter;
 assert.deepEqual(counter,{x:-152.432,y:34.067,z:-18.31,width:2.1,depth:.64,height:.91});
 const world=new SpatialCollisionWorld();
 for(const c of solids){
  const [cx,cz,hx,hz]=c.args;
  assert.ok(cx-hx>-154.17&&cz+hz< -14.1&&cz-hz> -22.88,c.args.join());
  world.addBox(...c.args);
 }
 assert.equal(solids.filter(c=>c.args.at(-1)==='ina_kiosk').length,1);
 for(let a=-157.34;a<x-depth/2-.283;a+=.044)for(const delta of [-.59,0,.59]){
  assert.deepEqual(world.resolvePlayer(a,surfaces.height(a,z),z+delta),{x:a,z:z+delta});
 }
 assert.ok(world.resolvePlayer(x,y,z).x<x-depth/2);
 const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 const ray=new THREE.Raycaster();
 for(const offset of [-.44,0,.44]){
  ray.set(new THREE.Vector3(x,y+1.47,z+offset),new THREE.Vector3(0,-1,0));
  assert.ok(Math.abs(ray.intersectObject(mesh)[0].point.y-y-height)<.001);
  ray.set(new THREE.Vector3(x+.612,y+1.84,z+offset),new THREE.Vector3(0,-1,0));
  assert.ok(Math.abs(ray.intersectObject(mesh)[0].point.y-y)<.001);
  ray.set(new THREE.Vector3(x-1.987,y+1.484,z+offset),new THREE.Vector3(1,0,0));
  assert.ok(ray.intersectObject(mesh)[0].distance>3.47);
 }
 const {position,uv}=geometry.attributes;
 geometry.computeBoundingBox();
 assert.ok(geometry.boundingBox.min.x>-154.185&&geometry.boundingBox.max.z< -14.1);
 assert.ok(geometry.boundingBox.min.z> -22.876&&geometry.boundingBox.max.x< -134.02);
 for(let i=0;i<position.count;i++)assert.equal(surfaces.sample(position.getX(i),position.getZ(i)),null);
 assert.ok(triangles(geometry)>1000&&triangles(geometry)<3900);
 for(const id of ['ousu','ujiTea','inaSoft']){
  const [a,b,c,d]=printBounds(id);
  let n=0;
  for(let i=0;i<uv.count;i++)if(uv.getX(i)>a-.00001&&uv.getX(i)<c+.00001&&uv.getY(i)>b-.00001&&uv.getY(i)<d+.00001)n++;
  assert.ok(n>=(id==='inaSoft'?6:60));
 }
 assert.ok(shopPrints.includes('inaSoft')&&!shopPrints.includes('ousu')&&!shopPrints.includes('ujiTea'));
 mesh.material.dispose();geometry.dispose();
});

test('NPC rear finishes retain the measured roof top and the single existing public opening',()=>{
 const ids=[305214940,305215282,305215295,305215313,305215314,795552054,795552055];
 let count=0;
 for(const id of ids){
  const s=records.find(v=>v.id==='way/'+id),study=approachBuilding(s,0);
  assert.equal(study.openEdge,id===305215313?2:null);
  if(id===795552055){
   assert.ok(study.eaveHeight<7);
   assert.equal(s.height,8.6);
   for(const g of study.parts)g.computeBoundingBox();
   assert.ok(Math.abs(Math.max(...study.parts.map(g=>g.boundingBox.max.y))-s.height)<.001);
  }
  for(const g of study.parts){
   assert.ok(g.attributes.uv.array.every(Number.isFinite));
   count+=triangles(g);g.dispose();
  }
 }
 assert.ok(count<3200);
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
