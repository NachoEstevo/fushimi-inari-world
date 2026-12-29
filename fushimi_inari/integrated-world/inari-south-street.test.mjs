import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createInariStationArrivalSpec} from './inari-station-arrival-spec.mjs';
import {southRailSpec} from './nara-south-alignment.mjs';
import {suspendNaraWires} from './nara-wires.mjs';
import {appendInariBackground} from './inari-background.mjs';
import {southStreet} from './inari-south-street.mjs';
import {buildEntranceNeighborhood} from './entrance-neighborhood.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';
import {mapShopLight} from './evening-street.mjs';
import {letteringBox} from './evening-shop-print.mjs';
import {printBounds} from './keihan-merchant-print.mjs';

const read=n=>JSON.parse(readFileSync(new URL('../geography/'+n+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const floor=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z)),ground=floor.terrainHeight;
const station=createInariStationArrivalSpec(features,floor),spec=southRailSpec(station,floor);
const lot=id=>features.buildings.find(b=>b.id==='way/'+id);
const joins=[223276603,795552467,795552371,795552372,1325600943,305286229,795552484,795552462].map(lot);
const count=parts=>parts.reduce((sum,g)=>sum+g.attributes.position.count/3,0);
const inside=([u,v,s,t],a,i)=>a.getX(i)>=u-.00002&&a.getX(i)<=s+.00002&&a.getY(i)>=v-.00002&&a.getY(i)<=t+.00002;

test('south and avenue share one material but keep independent bounds and evening UV sets',()=>{
 const root=new THREE.Group(),stone=new THREE.MeshStandardMaterial();
 buildEntranceNeighborhood(root,features,ground,{entryStoneMat:stone},[],floor);
 const {meshes}=batchStaticScene(root);
 const south=meshes.find(m=>m.geometry.boundingSphere.center.z>175);
 const avenue=meshes.find(m=>m!==south&&m.material===south.material);
 for(const [mesh,x,z,radius]of [[south,-2,1,65],[avenue,-1,0,100]]){
  const sphere=mesh.geometry.boundingSphere;
  assert.equal(Math.floor(sphere.center.x/128),x);
  assert.equal(Math.floor(sphere.center.z/128),z);
  assert.ok(sphere.radius<radius);
  assert.ok(mapShopLight(mesh)>20);
  assert.equal(mesh.geometry.attributes.uv1.count,mesh.geometry.attributes.uv.count);
 }
 assert.notEqual(avenue.geometry.attributes.uv1,south.geometry.attributes.uv1);
 for(const m of meshes)m.geometry.dispose();
 for(const material of new Set(meshes.map(m=>m.material)))material.dispose();
});

test('nine rear returns close seventeen more faces in the same 256 metre sector',()=>{
 const extra=[305286275,795552482,795552462,795552376,795552452,795552387,795552386,795552382,305286242].map(lot);
 const vertices=[];
 assert.equal(appendInariBackground(extra,ground,(_,p)=>vertices.push(p),()=>false),17);
 assert.ok(vertices.length/3<490);
 for(const [x,y,z]of vertices){
  assert.ok(x<0&&x>-256&&z<256&&z>156);
  if(y-ground(x,z)<2.2)assert.equal(floor.sample(x,z),null);
 }
 const behind=[795552676,795552099,795552098,795552617,795552616].map(lot);
 let all=0,parking=0,north=0;
 assert.equal(appendInariBackground(behind,ground,()=>parking++,()=>false),11);
 assert.ok(parking/3<=490);
 // Separate the northern Hommachi faces from the distant canal and JR
 // groups so all three budgets remain live in the complete fixture.
 assert.equal(appendInariBackground(features.buildings,ground,(_,[,,z])=>{
  all++;
  if(z< -120&&z> -220)north++;
 },()=>false),76+11+18);
 assert.ok(north>0&&north/3<1000);
 assert.ok((all-parking-north)/3<=3454);
});

test('the static shop sheet has no degenerate faces or intrusions on either track or the walking lane',()=>{
 const colliders=[],parts=southStreet(features.buildings,ground,colliders);
 assert.ok(count(parts)<=6000);
 assert.equal(colliders.length,10);
 for(const {type,args:[x,z,r]}of colliders){
  assert.equal(type,'cylinder');
  for(let i=0;i<16;i++)assert.equal(floor.sample(x+Math.cos(i*Math.PI/8)*(r+.26),z+Math.sin(i*Math.PI/8)*(r+.26)),null);
 }
 const a=new THREE.Vector3(),b=a.clone(),c=a.clone();
 const {origin,direction}=station.track;
 const poles=[];
 const metal={box(){},beam(q,t,r){if(r===.158)poles.push(q);}};
 // Use the open line offsets from buildNaraSouth outside the platform.
 suspendNaraWires(spec,ground,()=>metal,{start:87,finish:230,portals:[132,164,196],reserve:()=>[2.68,2.68]});
 assert.equal(poles.length,6);
 for(const g of parts){
  const {position:p,normal,color,uv}=g.attributes;
  for(const buffer of [normal,color,uv,p]){
   assert.equal(buffer.count,p.count);
   assert.ok(buffer.array.every(Number.isFinite));
  }
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const v=(x-origin[0])*direction[0]+(z-origin[1])*direction[1];
   if(y-ground(x,z)<2.2)assert.equal(floor.sample(x,z),null);
   for(const rail of spec.tracks){
    const {position:[u,,w],direction:[dx,dz]}=rail.at(v);
    assert.ok(Math.abs((x-u)*dz-(z-w)*dx)>2.32);
   }
   for(const [u,t,w]of poles)assert.ok(Math.hypot(x-u,z-w)>(y<t+.2?.379:.213));
   if(i%3)continue;
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
   assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-7);
  }
  g.dispose();
 }
});

test('the street signs use the shared night map and only a subset of the long view windows light up',()=>{
 const parts=southStreet(features.buildings,ground,[]),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const displays=parts.map(g=>new THREE.Mesh(g,material));
 const expected={seven:3,sevenStripe:4,cerema:2};
 let panes=0,lit=0;
 for(const mesh of displays){
  const g=mesh.geometry,{uv,position,normal}=g.attributes;
  mapShopLight(mesh);
  const {uv1}=g.attributes;
  for(let i=0;i<uv.count;i+=3){
   for(const id of Object.keys(expected)){
    if(!inside(printBounds(id),uv,i))continue;
    expected[id]-=.5;
    for(let k=i;k<i+3;k++)assert.ok(inside(letteringBox(id),uv1,k),id);
    if(uv.getX(i)>uv.getX(i+1))continue;
    // Read the two flanks to avoid the small badge on the striped canopy.
    const point=k=>new THREE.Vector3().fromBufferAttribute(position,i+k);
    const n=new THREE.Vector3().fromBufferAttribute(normal,i);
    const mid=point(0).lerp(point(2),.5);
    const side=n.clone().cross(new THREE.Vector3(0,1,0)).multiplyScalar(point(0).distanceTo(point(1))*.231);
    const hits=[1,-1].map(sign=>{
     const eye=mid.clone().addScaledVector(side,sign).addScaledVector(n,.54);
     const hit=new THREE.Raycaster(eye,n.clone().negate(),0,.64).intersectObjects(displays,false)[0];
     assert.equal(hit?.object===mesh,true,id);
     assert.ok(Math.abs(hit.distance-.54)<.001,id);
     return hit.uv.x;
    });
    assert.ok(hits[1]>hits[0],id);
   }
   if(!inside(printBounds('window'),uv,i)&&!inside(printBounds('glass'),uv,i))continue;
   panes++;
   if(uv1.getY(i)<.13)lit++;
  }
 }
 for(const g of parts)g.dispose();
 assert.deepEqual(expected,{seven:0,sevenStripe:0,cerema:0});
 assert.ok(lit>25&&lit<panes*.9);
 material.dispose();
});

test('a moved or reclassified building cannot inherit its old lettering or roadside pole',()=>{
 for(const b of joins){
  const shifted={...b,points:b.points.map(([x,y,z])=>[x+.27,y,z])};
  for(const candidate of [shifted,{...b,tags:{height:'9.7'}},{...b,tags:{religion:'buddhist'}}]){
   assert.deepEqual(southStreet([candidate],ground,[]),[]);
  }
  assert.deepEqual(southStreet([b],()=>NaN,[]),[]);
 }
 const colliders=[];
 const changed=joins.map(b=>({...b,tags:{building:'yes','building:levels':b.tags['building:levels']}}));
 const parts=southStreet(changed,ground,colliders);
 assert.equal(colliders.length,0);
 for(const g of parts){
  const {uv}=g.attributes;
  for(let i=0;i<uv.count;i+=3)for(const id of ['seven','sevenStripe','cerema'])assert.ok(!inside(printBounds(id),uv,i));
  g.dispose();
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
