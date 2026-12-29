import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt,pathWidth} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {buildKeihanEastParking,KEIHAN_EAST_PARKING_RING} from './keihan-east-parking.mjs';
import {createPublicWalkDomain,createPublicFloorQuery} from './public-walk-domain.mjs';
import {merchantLitPrint,merchantPrintTexture,printBounds} from './keihan-merchant-print.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url))),terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const inside=(x,z,p)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
const distance=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t);};
const root=new THREE.Group(),colliders=[],lights=[],before=JSON.stringify(features);
const market=buildKeihanEastParking(root,features,surfaces,{},colliders,lights);
root.updateMatrixWorld(true);
const [service,aisle,stock,paper]=market.group.children;
const world=new SpatialCollisionWorld();
for(const {type,args}of colliders){
 if(type==='box')world.addBox(...args);else world.addCylinder(...args);
}
test('eleven food stalls replace the inferred parking marks and retain the four-batch limit',()=>{
 assert.equal(market.built,true);assert.equal(market.drawBatches,4);
 assert.ok(market.triangles<15000);
 assert.equal(market.collidersAdded,14);
 assert.deepEqual(market.builtIds,[]);assert.deepEqual(market.ring,KEIHAN_EAST_PARKING_RING);
 assert.equal(buildKeihanEastParking(root,features,surfaces,{},colliders,lights).group,market.group);
 assert.equal(colliders.length,14);assert.equal(lights.length,3);assert.equal(JSON.stringify(features),before);
 assert.equal(new Set(market.stalls).size,11);
 assert.equal(market.sourceDate,'June 2025');assert.match(market.inferred,/not surveyed/);assert.match(market.provenance,/No OSM parking polygon/);
 assert.strictEqual(stock.material.map,merchantPrintTexture(root));
 assert.strictEqual(paper.material,merchantLitPrint(root));
 assert.strictEqual(service.material,aisle.material);
 for(const [i,[x,y,z]]of lights.entries()){
  assert.ok(y>surfaces.height(x,z)+1.8&&y<surfaces.height(x,z)+2.8);
  for(const [u,,v]of lights.slice(i+1))assert.ok(Math.hypot(x-u,z-v)>5);
 }
 root.traverse(o=>{
  assert.ok(!o.isLight);
  if(o.isMesh)for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
 });
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 for(const mesh of market.group.children){
  const p=mesh.geometry.attributes.position;
  for(let j=0;j<p.count;j+=3){
   a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,j+1);c.fromBufferAttribute(p,j+2);
   assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-8,mesh.name);
  }
 }
});

test('both pieces of the former lot follow the ground, outside buildings, rail and mapped public paths',()=>{
 const lots=features.buildings.map(b=>({id:b.id,points:b.points.slice(0,-1).map(p=>[p[0],p[2]])}));
 const paths=[];
 for(const path of features.paths){
  const pad=pathWidth(path.tags)/2;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];
   if(Math.max(a[0],b[0])+pad<-311||Math.min(a[0],b[0])-pad>-297||Math.max(a[2],b[2])+pad<-129||Math.min(a[2],b[2])-pad>-88)continue;
   paths.push({id:path.id,a,b,pad});
  }
 }
 for(const mesh of [service,aisle]){
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),ground=surfaces.terrainHeight(x,z);
   assert.ok(p.getY(i)>=ground+.0249);assert.ok(p.getY(i)<ground+.35);
   assert.ok(x>-311&&x<-297);assert.ok(z>-129&&z<-88);
  }
  for(let triangle=0;triangle<p.count;triangle+=3)for(const weights of [[1,0,0],[0,1,0],[0,0,1],[1/3,1/3,1/3]]){
   const x=weights.reduce((s,w,i)=>s+w*p.getX(triangle+i),0),z=weights.reduce((s,w,i)=>s+w*p.getZ(triangle+i),0);
   for(const b of lots)assert.ok(!inside(x,z,b.points),b.id);
   for(const {a,b,pad,id}of paths)assert.ok(distance(x,z,a,b)>pad-.0001,id+' at '+x+','+z);
  }
 }
 for(const s of surfaces.segments){
  const x=(s.a[0]+s.b[0])/2,z=(s.a[2]+s.b[2])/2;
  if(x<-320||x>-285||z<-135||z>-80)continue;
  const y=(s.ya+s.yb)/2,result=world.resolvePlayer(x,y+1.7,z);
  assert.ok(Math.hypot(result.x-x,result.z-z)<1e-7,s.id);
 }
});

test('from both sides of the station street the actual pavement admits two clear walking lines past every tub',()=>{
 const hit=createPublicFloorQuery(THREE,root,{},surfaces);
 const domain=createPublicWalkDomain({surfaces,isPublicWalkSupport:hit},{sampleSpacing:.017});
 for(const [x,start,end]of [[-307.094,-122.81,-116.85],[-306.28,-120.65,-116.85],[-304.229,-120,-92.17],[-301.98,-118.1,-92.17],[-299.01,-115,-112.07]]){
  const a=[x,31.5,start],b=[x,31.5,end];
  assert.deepEqual(domain.resolveMove(a,b),b);assert.deepEqual(domain.resolveMove(b,a),a);
  let last=surfaces.height(x,start);
  for(let z=start;z<=end;z+=.044){
   const y=hit(x,z)?.point.y??surfaces.sample(x,z)?.height;
   assert.ok(Math.abs(last-y)<.08,x+','+z+' grade '+last+' to '+y);
   const r=world.resolvePlayer(x,y+1.7,z);
   assert.ok(Math.hypot(r.x-x,r.z-z)<1e-6);last=y;
  }
 }
 for(const [x,z]of [[-307,-115.3],[-298,-109.4],[-303.1,-89.3],[-309.33,-112],[-297.64,-102],[-308.3,-119.6]])assert.equal(hit(x,z),null);
 for(let z=-121.4;z<=-88.5;z+=.2){
  const r=world.resolvePlayer(-309.241,31.64,z);
  assert.ok(Math.abs(r.x+309.241)>.1);
 }
 for(const {args:[x,z]}of colliders.filter(c=>c.type==='cylinder')){
  const h=hit(x,z).point.y,r=world.resolvePlayer(x+.08,h+1.7,z);
  assert.ok(Math.hypot(r.x-x,r.z-z)>.5);
 }
});

test('Kobe counter supports the cook on its own work surface and the exterior menus read from the street',()=>{
 const {x,y,z,width,height,depth}=market.grill;
 const ray=new THREE.Raycaster();
 ray.set(new THREE.Vector3(x,y+1.89,z+.93),new THREE.Vector3(0,-1,0));
 assert.ok(Math.abs(ray.intersectObject(stock)[0].point.y-y)<.001);
 for(const dx of [-width*.44,0,width*.44])for(const dz of [.037,depth-.04]){
  ray.set(new THREE.Vector3(x+dx,y+1.89,z+dz),new THREE.Vector3(0,-1,0));
  assert.ok(Math.abs(ray.intersectObject(stock)[0].point.y-y-height)<.001);
 }
 for(const h of [.95,1.36,1.91]){
  ray.set(new THREE.Vector3(x,y+h,z+depth+.04),new THREE.Vector3(0,0,1));
  assert.ok(ray.intersectObject(stock)[0].distance>.79);
 }
 for(const [id,cx,cy,cz]of [['beef',x,y+2.406,z],['yuba',x-2.013,y+2.406,z],['daifuku',-299.2,32.67,-111.74]]){
  const [u,v,r,t]=printBounds(id),hits=[];
  for(const offset of [.37,-.37]){
   ray.set(new THREE.Vector3(cx+offset,cy,cz-2.5),new THREE.Vector3(0,0,1));
   const hit=ray.intersectObjects([stock,paper])[0];
   assert.equal(hit.object.uuid,paper.uuid,id);
   assert.ok(hit.uv.x>u&&hit.uv.x<r&&hit.uv.y>v&&hit.uv.y<t,id);
   hits.push(hit.uv.x);
  }
  assert.ok(hits[1]>hits[0],id);
 }
});

test('missing or moved boundaries fail without scene mutations',()=>{
 const moved=features.buildings.map(b=>b.id==='way/305213542'?{...b,points:b.points.map(p=>[p[0]+1,p[1],p[2]])}:b);
 for(const f of [{...features,buildings:[]},{...features,buildings:moved}]){
  const scene=new THREE.Group(),shapes=[],points=[],r=buildKeihanEastParking(scene,f,surfaces,{},shapes,points);
  assert.equal(r.built,false);assert.equal(scene.children.length,0);assert.equal(shapes.length,0);assert.equal(points.length,0);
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
