import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {buildKeihanUrasando} from './keihan-urasando.mjs';
import {buildKeihanStreetContext} from './keihan-street-context.mjs';
import {merchantPrintTexture,printBounds} from './keihan-merchant-print.mjs';
import {appendInariBackground} from './inari-background.mjs';
import {northHeight} from './hommachi-north.mjs';

const read=key=>JSON.parse(readFileSync(new URL('../geography/'+key+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),ground=(x,z)=>heightAt(terrain,x,z);
const surfaces=makePathSurfaces(features,ground),root=new THREE.Group(),colliders=[];
const entry=buildKeihanUrasando(root,features,surfaces,{},colliders);
const street=buildKeihanStreetContext(root,features,surfaces,{},colliders);
root.updateMatrixWorld(true);

test('the north survey reuses both cloth batches, preserves the wall edges and has a bounded cost',()=>{
 const spans=new Map([[295577529,12.34],[295577530,7.21],[295577532,7.08],[295577539,9.96],[295577540,10.62],
  [305218189,9.79],[305218200,8.59],[305218194,7.14]]);
 for(const [id,span]of spans){
  const records=street.records.filter(s=>s.id==='way/'+id);
  assert.equal(records.length,1);
  const {points,height}=records[0];
  assert.equal(height,span);
  assert.equal(colliders.filter(c=>c.args.at(-1)==='keihan_context_'+id).length,points.length);
  assert.equal(northHeight({id:'way/'+id,tags:{height:'11'}},points),null);
  assert.equal(northHeight({id:'way/'+id},points.map(([x,y,z])=>[x+.2,y,z])),null);
 }
 assert.ok(street.northTriangles>2000&&street.northTriangles<3200);
 assert.equal(entry.drawBatches,8);assert.equal(street.drawBatches,7);
 assert.ok(entry.triangles<18000);
 const atlas=merchantPrintTexture(root);
 for(const owner of [entry,street])assert.ok(owner.group.children.some(m=>m.material?.map===atlas));
 const without=buildKeihanStreetContext(new THREE.Group(),features,
  {...surfaces,segments:surfaces.segments.filter(s=>s.id!=='way/57832384')});
 assert.equal(without.northTriangles,0);
 assert.equal(without.records.filter(r=>r.center[0]>=-160).length,0);
});

test('glass, timber and named signs face the pedestrian, including the senbei poster on the corner return',()=>{
 for(const [id,edge,x,y,key]of [
  [295577539,3,.096,2.938,'nakanoAwning'],[305214377,0,-1.944,2.941,'terakoya'],
  [305214377,0,-3.001,1.463,'senbeiPoster'],[296201563,3,3.089,1.59,'entryRound']
 ]){
  const f=[...entry.frontages,...street.records].find(b=>b.id==='way/'+id);
  const [a,,b]=f.points[edge],[u,,v]=f.points[(edge+1)%f.points.length],w=Math.hypot(u-a,v-b);
  const n=new THREE.Vector3((v-b)/w,0,(a-u)/w);
  const ray=i=>new THREE.Raycaster(new THREE.Vector3((a+u)/2+n.z*(x+i),f.floor+y,
   (b+v)/2-n.x*(x+i)).addScaledVector(n,1.27),n.clone().negate(),0,1.285).intersectObject(root,true)[0];
  const left=ray(-.11),right=ray(.11),[l,d,r,t]=printBounds(key);
  assert.ok(left&&right&&left.uv.x>=l&&left.uv.x<right.uv.x&&right.uv.x<=r&&left.uv.y>=d&&left.uv.y<=t,key);
 }
});

test('the vending pair seats on the measured plinth with two separate service approaches',()=>{
 const slots=street.hommachiMachines;
 assert.deepEqual(slots.map(s=>s.id),['hommachi_north','hommachi_south']);
 assert.ok(new THREE.Vector3(...slots[0].position).distanceTo(new THREE.Vector3(...slots[1].position))>1.15);
 for(const {position:[x,y,z],yaw,existingCollider}of slots){
  assert.ok(Math.abs(yaw+Math.PI/2)<.03);
  assert.equal(existingCollider,false);
  for(const side of [-.53,0,.53])for(const reach of [-.37,0,.37]){
   const u=x+side*Math.cos(yaw)+reach*Math.sin(yaw),v=z-side*Math.sin(yaw)+reach*Math.cos(yaw);
   const hit=new THREE.Raycaster(new THREE.Vector3(u,y+1.91,v),new THREE.Vector3(0,-1,0),0,1.93).intersectObject(root,true)[0];
   assert.ok(hit&&Math.abs(hit.point.y-y)<.0001,'clear cabinet volume above the plinth');
  }
 }
});

test('the original northbound centreline and walking shoulders remain clear at 10 cm intervals',()=>{
 const world=new SpatialCollisionWorld();
 for(const c of colliders)c.type==='box'?world.addBox(...c.args):world.addCylinder(...c.args);
 let count=0;
 for(const {id,a,b}of surfaces.segments){
  if(id!=='way/57832384'||a[2]<-146)continue;
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz),n=Math.ceil(length/.1);
  for(let i=0;i<n;i++)for(const offset of [-2.3,-1.15,0,1.15,2.3]){
   const x=a[0]+dx*i/n-dz/length*offset,z=a[2]+dz*i/n+dx/length*offset;
   const q=world.resolvePlayer(x,surfaces.height(x,z)+1.7,z);
   assert.ok(Math.hypot(q.x-x,q.z-z)<1e-7,[x,z].join(', '));count++;
  }
 }
 assert.ok(count>2980);
});

test('the distant north returns follow the mapped owner mask with a sub-thousand triangle budget',()=>{
 const ids=[305218192,305218191,768795456,768795459,768795452,829085428,829085466,829085468,829085491,776488804,776487513];
 const selected=features.buildings.filter(b=>ids.includes(Number(b.id.slice(4))));
 assert.equal(selected.length,ids.length);
 assert.equal(appendInariBackground(selected,ground,assert.fail,()=>true),0);
 const vertices=[];
 assert.equal(appendInariBackground(selected,ground,(mat,p)=>{
  assert.equal(mat,'mineral');vertices.push(new THREE.Vector3(...p));
 },()=>false),18);
 assert.ok(vertices.length/3<1000);
 for(let i=0;i<vertices.length;i+=3){
  const [a,b,c]=vertices.slice(i,i+3);
  assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-7);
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
