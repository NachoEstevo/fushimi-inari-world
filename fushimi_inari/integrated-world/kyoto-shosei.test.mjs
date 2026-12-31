import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {insideRing} from './forest-floor.mjs';
import {centralSurface} from './kyoto-central-ground.mjs';
import {filterSectorBuildings} from './kyoto-sector-buildings.mjs';
import {pondLevel,shoseiPlan,gardenGrade,inWater,nearPath} from './kyoto-shosei-access.mjs';
import {drawShosei,replacesShoseiShell,shoseiLevel,shoseiRoute} from './kyoto-shosei.mjs';
import {planting} from './kyoto-shosei-grove.mjs';
import {lightField} from './kyoto-shosei-terrain.mjs';

const read=id=>JSON.parse(readFileSync(new URL('../geography/kyoto/central/'+id+'.json',import.meta.url)));
const source=read('survey'),ground=(x,z)=>heightAt(source.terrain,x,z);
const plan=shoseiPlan(source),route=shoseiRoute(source.paths),parcels=[];
for(let i=2;i<=3;i++)for(let j=3;j<=4;j++)parcels.push(...read('bldg-'+i+'-'+j));
const replaced=p=>replacesShoseiShell(p.x,p.z);
const close=(a,b,epsilon)=>assert.ok(Math.abs(a-b)<epsilon,a+' differs from '+b);

function site(t){
 const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const blocks=[],cover=[],surface=centralSurface(source);
 function block(x,z,w,d){
  blocks.push({p:[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]});
 }
 const app=drawShosei(group,surface,{material},block,cover,source);
 const release=surface.addWalls(blocks);
 const update=(x=-850.146,z=-2682.199)=>app.update({position:{x,z,y:33.92}});
 const visible=()=>{
  const all=[];
  group.traverseVisible(o=>{if(o.isMesh)all.push(o);});
  return all;
 };
 const prepare=()=>{for(let i=0;i<13;i++)update();};
 t.after(()=>{release();app.dispose();material.dispose();});
 return {app,blocks,cover,group,material,surface,update,visible,prepare};
}

test('the public garden and the replacement shells match the stored survey',()=>{
 assert.equal(plan.trees.length,19);
 assert.equal(plan.buildings.length,33);
 assert.equal(plan.paths.length,64);
 assert.equal(plan.bridges.length,7);
 const matches=parcels.filter(replaced);
 assert.equal(matches.length,15);
 assert.ok(matches.every(({u})=>u==='422'||u==='461'));
 assert.ok(matches.every(({x,z})=>insideRing(x,z,plan.garden)));
 assert.ok(!replacesShoseiShell(-815.42,-2678));
 for(const ring of [plan.garden,plan.pond.outer,...plan.pond.inner,...plan.pools]){
  assert.deepEqual(ring[0],ring.at(-1));
 }
});

test('every public centreline and the walk from the lotus plaza remain open after streaming buildings',t=>{
 const {surface}=site(t);
 const solids=filterSectorBuildings(parcels.filter(p=>!replaced(p)),surface.paths);
 t.after(surface.addWalls(solids));
 assert.deepEqual(route[0],[-1176,-2656]);
 assert.deepEqual(route.at(-1),[-813.282,-2707.234]);
 function walk(points){
  let previous,length=0;
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.16);
   length+=d;
   for(let j=0;j<=n;j++){
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
    assert.ok(surface.contains(a,b),'blocked at '+a+','+b);
    const y=surface.height(a,b);
    if(previous!==undefined)close(y,previous,.069);
    previous=y;
   }
  }
  return length;
 }
 close(walk(route),511.49,.01);
 for(const {line} of plan.paths)walk(line);
});

test('water, the south island, reception walls and private rooms stay off limits',t=>{
 const {surface}=site(t);
 for(const [x,z] of [[-842,-2669],[-836,-2655],[-831,-2626],[-814,-2680],[-907,-2710],
  [-945,-2701],[-907,-2692],[-873.59,-2707.88],[-911,-2715]]){
  assert.equal(shoseiLevel(x,z,ground,source),null);
  assert.equal(surface.contains(x,z),false);
 }
 assert.equal(shoseiLevel(-990,-2693,ground,source),undefined);
 assert.equal(shoseiLevel(-873,-2708,ground,{}),undefined);
 assert.ok(inWater(plan,-836,-2655));
 assert.ok(!inWater(plan,-831,-2626));
});

test('all four islands remain dry with no overlap in the triangulated pond or the two pools',t=>{
 const {group,prepare}=site(t);prepare();
 assert.equal(plan.pond.inner.length,4);
 assert.equal(plan.pools.length,2);
 const area=ring=>Math.abs(ring.slice(1).reduce((s,[x,z],i)=>s+x*ring[i][1]-z*ring[i][0],0))/2;
 const sum=rings=>rings.reduce((s,r)=>s+area(r),0);
 const expected=area(plan.pond.outer)-sum(plan.pond.inner)+sum(plan.pools);
 const water=group.getObjectByName('Shōsei-en · Ingetsu-chi and garden pools');
 const p=water.geometry.attributes.position;
 let total=0;
 for(let i=0;i<p.count;i+=3){
  const x=p.getX(i),z=p.getZ(i),u=p.getX(i+1),v=p.getZ(i+1),a=p.getX(i+2),b=p.getZ(i+2);
  total+=Math.abs((u-x)*(b-z)-(a-x)*(v-z))*.5;
  assert.ok(inWater(plan,(x+u+a)/3,(z+v+b)/3));
  close(p.getY(i),pondLevel,.001);
 }
 close(total,expected,.02);
});

test('the curved and covered timber walks and five stone crossings match the actual decks',t=>{
 const {group,prepare,surface,cover}=site(t);prepare();
 const mesh=group.getObjectByName('Shōsei-en · Shinsetsu-kyō and Kaitōrō');
 const down=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,.4);
 assert.equal(cover.length,3);
 for(const c of cover)assert.ok(c.roofY>c.floor+2.5);
 for(const {spans} of plan.bridges)for(const {a,b} of spans){
  for(let i=1;i<19;i++){
   const x=a[0]+(b[0]-a[0])*i/19,z=a[1]+(b[1]-a[1])*i/19;
   const level=surface.height(x,z);
   assert.ok(surface.contains(x,z));
   down.ray.origin.set(x,level+.21,z);
   const hit=down.intersectObject(mesh,false)[0];
   assert.ok(hit);close(hit.point.y,level,.009);
  }
 }
});

test('planting is deterministic and its contact shadows follow the real trees and pavilions',()=>{
 const grove=planting(plan);
 assert.deepEqual(grove,planting(plan));
 assert.ok(grove.tall.length>120&&grove.clipped.length>120&&grove.rock.length>230);
 const field=lightField(plan,grove);
 for(const {x,z} of grove.tall){
  assert.ok(!nearPath(plan,x,z,.18)&&!inWater(plan,x,z));
  assert.ok(field.shade(x,z)<.6);
 }
 assert.ok(field.shade(-873.585,-2707.85)<.43);
 assert.equal(field.shade(-1200,-3000),1);
 assert.equal(field.map.image.data.byteLength,512*512);
 field.map.dispose();
});

test('tree crowns, stairs, signs and bridge railings leave clearance over every walk',t=>{
 const {surface,visible,prepare}=site(t);prepare();
 const matrix=new THREE.Matrix4(),v=new THREE.Vector3();
 for(const mesh of visible()){
  if(!mesh.geometry.index||mesh.name.includes('moss'))continue;
  const indices=mesh.geometry.index.array,p=mesh.geometry.attributes.position;
  const vertices=new Float64Array(p.count*3);
  for(let k=0;k<(mesh.isInstancedMesh?mesh.count:1);k++){
   if(mesh.isInstancedMesh)mesh.getMatrixAt(k,matrix);else matrix.identity();
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(matrix);
    vertices[i*3]=v.x;vertices[i*3+1]=v.y-gardenGrade(v.x,v.z,ground);vertices[i*3+2]=v.z;
   }
   for(let i=0;i<indices.length;i++){
    const a=indices[i]*3,b=indices[i%3===2?i-2:i+1]*3;
    for(const h of [.16,.46,.91,1.37,1.66,1.98]){
     const e=vertices[a+1]-h,f=vertices[b+1]-h;
     if((e<=0)===(f<=0))continue;
     const t=e/(e-f),x=vertices[a]+(vertices[b]-vertices[a])*t,z=vertices[a+2]+(vertices[b+2]-vertices[a+2])*t;
     // A bowed deck may itself be above this cut through the garden.
     if(!surface.contains(x,z))continue;
     assert.ok(h+gardenGrade(x,z,ground)-surface.height(x,z)<.12,mesh.name+' at '+x+','+z);
    }
   }
  }
 }
});

test('the garden stages one draw at a time and evicts its own buffers and textures only',t=>{
 const {app,group,update,visible,material}=site(t);
 assert.equal(app.remaining,11);
 app.setLight(.89,.71);update(-1121,-2311);
 assert.equal(visible().length,0);assert.equal(app.remaining,0);
 for(let i=1;i<=11;i++){update();assert.equal(visible().length,i);assert.equal(app.remaining,11-i);}
 let bytes=0,triangles=0,disposed=0,shared=0;
 const all=visible(),geometries=all.map(m=>m.geometry),normal=new THREE.Vector3();
 material.addEventListener('dispose',()=>shared++);
 for(const mesh of all){
  const g=mesh.geometry;
  g.addEventListener('dispose',()=>disposed++);
  assert.ok(!mesh.castShadow&&!mesh.receiveShadow);
  if(g.index){
   assert.ok(g.index.array instanceof Uint16Array);
   assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
   bytes+=g.index.array.byteLength;
  }
  triangles+=(g.index?.count??g.attributes.position.count)/3*(mesh.isInstancedMesh?mesh.count:1);
  for(const a of [...Object.values(g.attributes),mesh.instanceMatrix,mesh.instanceColor]){
   if(!a)continue;
   bytes+=a.array.byteLength;assert.ok(a.array.every(Number.isFinite));
  }
  const n=g.attributes.normal;
  if(n)for(let i=0;i<n.count;i++)assert.ok(normal.fromBufferAttribute(n,i).lengthSq()>.99);
 }
 assert.ok(bytes<2800000&&triangles<56000);
 assert.equal(all.filter(m=>m.isInstancedMesh).length,4);
 update(-1286,-2222);assert.equal(visible().length,0);
 update();assert.deepEqual(visible().map(m=>m.geometry),geometries);
 app.dispose();app.dispose();update();
 assert.equal(shared,0);assert.equal(disposed,all.length);assert.equal(group.children.length,0);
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
