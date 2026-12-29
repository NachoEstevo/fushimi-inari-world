import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {createMappedBuildingFinishes} from './mapped-building-finishes.mjs';
import {appendInariBackground} from './inari-background.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain'),ground=(x,z)=>heightAt(terrain,x,z);
const ids=[223276603,795552389,795552388,1325600943,795552467,795552371,795552372,795552461,305286256,
 305286280,305286229,795552568,305215306,305215294,305215319,829085587,829085586,829085540];
const south=[795552484,795552384,795552377,795552379,795552457,795552453,795552444,795552443];
const allIds=new Set([...ids,...south]);
const buildings=features.buildings.filter(b=>allIds.has(Number(b.id.slice(4))));
const segments=[{a:[-312,30,-126],b:[-311,30,-122]}];

test('the station and canal bends only add visible faces to existing mineral sectors',()=>{
 const before=JSON.stringify(buildings),result=createMappedBuildingFinishes({buildings,segments,ground});
 assert.equal(buildings.length,ids.length+south.length);
 assert.equal(result.detailedIds.size,0);
 assert.equal(result.stats.inariFaces,59);
 let base=0;
 const original=buildings.filter(b=>ids.includes(Number(b.id.slice(4))));
 assert.equal(appendInariBackground(original,ground,()=>base++,()=>false),47);
 assert.ok(base/3<=3000);
 assert.ok(result.stats.triangles-base/3<=720);
 assert.equal(result.stats.materials,1);
 assert.equal(result.stats.batches,2);
 assert.equal(result.stats.extraLights,0);
 assert.equal(result.stats.perFrameWork,false);
 assert.equal(JSON.stringify(buildings),before);
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 result.group.traverse(m=>{
  if(!m.isMesh)return;
  assert.equal(m.material.name,'Mapped context mineral');
  const {position:p,color,uv}=m.geometry.attributes;
  assert.equal(p.count,color.count);
  assert.equal(p.count,uv.count);
  assert.ok(uv.array.every(Number.isFinite));
  for(let i=0;i<p.count;i+=3){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
   assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-7);
  }
 });
 result.dispose();
});

test('every finish starts beneath the actual grade at both corners and intermediate samples',()=>{
 for(const b of buildings){
  const vertices=[];
  const faces=appendInariBackground([b],ground,(_,p)=>vertices.push(p),()=>false);
  const y=Math.min(...vertices.map(p=>p[1]));
  let footings=0;
  for(let i=0;i<vertices.length;i+=6){
   const [x,v,z]=vertices[i],[a,,c]=vertices[i+2];
   if(v!==y)continue;
   footings++;
   for(let j=0;j<=24;j++){
    assert.ok(y+.06<ground(x+(a-x)*j/24,z+(c-z)*j/24),b.id);
   }
  }
  assert.ok(faces>0);assert.equal(footings,faces);
 }
});

test('a moved shell, a new owner, a changed height or missing station keeps its original treatment',()=>{
 for(const options of [{segments:[]},{maxBuildings:0},{excludesBuilding:()=>true},{omitBuilding:()=>true}]){
  const r=createMappedBuildingFinishes({buildings,segments,ground,...options});
  assert.equal(r.stats.triangles,0);
  assert.equal(r.stats.inariFaces,undefined);
  r.dispose();
 }
 for(const b of buildings){
  const moved={...b,points:b.points.map(([x,y,z])=>[x+.15,y,z])};
  for(const candidate of [moved,{...b,tags:{height:'9.7'}},{...b,tags:{religion:'buddhist'}}]){
   assert.equal(appendInariBackground([candidate],ground,assert.fail,()=>false),0);
  }
  assert.equal(appendInariBackground([b],()=>NaN,assert.fail,()=>false),0);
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
