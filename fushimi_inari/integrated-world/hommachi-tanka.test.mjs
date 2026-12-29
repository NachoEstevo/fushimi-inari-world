import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';
import {createPublicFloorQuery,createPublicWalkDomain} from './public-walk-domain.mjs';
import {districtTrace} from './hommachi-lanes.mjs';
import {buildHommachiTanka} from './hommachi-tanka.mjs';
import {tankaUV} from './hommachi-tanka-print.mjs';

const read=key=>JSON.parse(readFileSync(new URL('../geography/'+key+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),ground=(x,z)=>heightAt(terrain,x,z);
const surfaces=makePathSurfaces(features,ground),{axis}=districtTrace(features,surfaces);
const parcel=features.buildings.find(b=>b.id==='way/626177626');

function fixture(records=features){
 const root=new THREE.Group(),street=new THREE.Group(),source=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide});
 const shops=street.userData={built:true,builtIds:[]},parking={pools:[]},solids=[];
 street.add(new THREE.Mesh(new THREE.BoxGeometry(),source));root.add(street);
 const result=buildHommachiTanka(root,records,surfaces,shops,parking,solids);
 root.updateMatrixWorld(true);
 const owner=root.children.find(g=>g.userData===result);
 return {root,owner,source,shops,parking,solids,result};
}

test('a single surveyed Tanka owns its exterior and the two cases only',()=>{
 const {root,owner,shops,parking,solids,result}=fixture();
 assert.deepEqual(result.builtIds,[parcel.id]);assert.equal(solids.length,6);
 assert.equal(parking.pools.length,2);
 assert.equal(buildHommachiTanka(root,features,surfaces,shops,parking,solids),result);
 assert.equal(solids.length,6);assert.equal(parking.pools.length,2);
 const moved=structuredClone(parcel);moved.points[0][2]+=.104;
 for(const records of [{...features,paths:[]},{...features,buildings:[moved]}]){
  const f=fixture(records);
  assert.equal(f.result.built,false);
  assert.equal(f.root.children.length,1);
  assert.equal(f.solids.length+f.parking.pools.length,0);
 }
 owner.removeFromParent();shops.builtIds.push(parcel.id);
 assert.equal(buildHommachiTanka(root,features,surfaces,shops,parking,solids).built,false);
});

test('the noren, tablet and rounded painted faces sit between the street and the back wall',()=>{
 const {owner}=fixture();
 const check=(z,y,key)=>{
  const [l,b,r,t]=tankaUV(key);
  const origin=new THREE.Vector3(-160,38.34,z);
  const depth=key==='valance'?-162.598:key==='tablet'?-162.662:key==='curtain'?-162.735:-163.176;
  const direction=new THREE.Vector3(depth,y,z).sub(origin).normalize();
  const ray=new THREE.Raycaster(origin,direction,0,6).intersectObject(owner);
  const ok=ray.find(h=>h.object.name.endsWith('pigments')&&h.uv.x>=l&&h.uv.x<=r&&h.uv.y>=b&&h.uv.y<=t);
  assert.ok(ok,key+' '+z);
  return {ok,ray};
 };
 const c=check(-362.253,38.148,'curtain');
 assert.ok(c.ok===c.ray[0]);
 const board=check(-363.857,38.181,'tablet');
 assert.ok(board.ray[0]===board.ok);
 // Look up from the street past the gutter. The fascia must not obscure
 // either character on the narrow red valance beneath it.
 for(const y of [39.002,39.134]){
  const {ray,ok}=check(-363.865,y,'valance');
  assert.ok(ray[0]===ok,[y,ray[0].object.name,ray[0].distance,ok.distance].join(' '));
 }
 for(const [z,y,key]of [[-360.227,38.256,'cat'],[-360.83,38.379,'lady'],[-365.466,38.292,'lady'],[-367.464,38.181,'fox']]){
  const {ok,ray}=check(z,y,key);
  assert.ok(ray[0].object.material.transparent&&ray[0].distance+.04<ok.distance,key);
  assert.ok(ray.find(h=>!h.object.material.transparent)===ok);
 }
});

test('the small Tanka print has distinct padded rectangles, including both animal faces',()=>{
 const cells=['curtain','valance','tablet','cat','fox','elder','smile','lady','fan','bib','plum'].map(tankaUV);
 for(const [i,[left,base,right,top]]of cells.entries()){
  assert.ok(left>0&&base>0&&top<1&&right<1&&left<right&&base<top);
  for(const [l,b,r,t]of cells.slice(i+1))assert.ok(right<l||top<b||base>t||left>r);
 }
});

test('the visible strip alone admits walking from Hommachi and keeps the building closed',()=>{
 const {owner,solids}=fixture();
 const materials={entryStoneMat:new THREE.MeshBasicMaterial()};
 const hit=createPublicFloorQuery(THREE,owner,materials,surfaces,ground);
 const world=new SpatialCollisionWorld();
 for(const s of solids)world.addBox(...s.args);
 const domain=createPublicWalkDomain({surfaces,isPublicWalkSupport:(x,z)=>!!hit(x,z)});
 for(const z of [-360.05,-360.79,-362.18,-362.45,-363.6,-364.44,-365.65,-367.55]){
  const [cx,cy]=axis(z),end=-162.99+(z+367.922)*.164/8.126;
  assert.equal(domain.contains(end-.08,z),false);
  assert.ok(!hit(cx-2.999,z));
  let top=cy;
  for(let x=cx-2.99;x>end+.544;x-=.018){
   assert.ok(domain.contains(x,z),[x,z].join(', '));
   const p=hit(x,z,top);
   const next=p?p.point.y+.025:surfaces.height(x,z);
   assert.ok(Math.abs(next-top)<.08);
   const u=world.resolvePlayer(x,next+1.7,z);
   assert.ok(Math.abs(u.x-x)<.0001&&Math.abs(u.z-z)<.0001);
   top=next;
  }
  const resolved=world.resolvePlayer(end+.31,cy+1.7,z);
  assert.ok(resolved.x>end+.53&&resolved.x<end+.547,'unexpected clearance at '+z);
 }
 for(const z of [-367.99,-359.64])assert.equal(domain.contains(-162.132,z),false);
 for(let z=-358;z>=-370;z-=.075){
  const q=world.resolvePlayer(-159.6,38.32,z);
  assert.equal(q.x,-159.6);assert.ok(domain.contains(q.x,q.z));
 }
});

test('the clay shop fits three static batches after floor detection and preserves the district material',()=>{
 const {root,source,owner,result}=fixture();
 assert.ok(result.triangles<5300,String(result.triangles));assert.equal(result.drawBatches,4);
 assert.equal(owner.children.filter(m=>m.material===source).length,2);
 for(const m of owner.children){
  assert.ok(m.isMesh&&!m.isLight);
  const {attributes:g,index}=m.geometry;
  for(const a of Object.values(g))assert.ok(a.array.every(Number.isFinite),m.name);
  const at=i=>new THREE.Vector3().fromBufferAttribute(g.position,index?index.getX(i):i);
  for(let i=0;i<(index??g.position).count;i+=3){
   const a=at(i);
   assert.ok(at(i+1).sub(a).cross(at(i+2).sub(a)).lengthSq()>1e-17,m.name+' '+i+' '+a.toArray());
  }
 }
 const {meshes}=batchStaticScene(root);
 assert.equal(meshes.length-1,3);
 assert.equal(meshes.filter(m=>m.material===source).length-1,1);
 assert.equal(meshes.filter(m=>m.material.transparent).length,1);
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
