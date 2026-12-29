import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {locateGardens,siteSurvey} from '../../scripts/kyoto-north-gardens.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';

const gardens=JSON.parse(readFileSync(new URL('../geography/kyoto/gardens.json',import.meta.url)));
const ground=(x,z)=>30+.02*x-.01*z;
const build=sites=>buildNorthGardens({gardens:sites,ground});

test('Hommachi sites are reproducible and clear of roads, buildings, rail and water',()=>{
 const survey=siteSurvey();
 assert.deepEqual(locateGardens(survey),gardens);
 const vending=gardens.filter(v=>v.kind==='vending');
 assert.ok(vending.length>=14&&vending.length<=21);
 for(const [i,{x,z,r,kind,side}] of gardens.entries()){
  const dx=x-survey.axis(z);
  assert.ok(z>=-2000&&z<=-534&&Math.abs(dx)<30);
  assert.ok(survey.clear(x,z,r));
  if(kind==='vending'){
   assert.equal(Math.sign(dx),side);
   assert.ok(r>=.85&&Math.abs(dx)<=5&&survey.facade(x,z));
  }else assert.ok(Math.abs(dx)>3.6+r);
  for(let j=0;j<i;j++){
   const v=gardens[j];
   assert.ok(Math.hypot(v.x-x,v.z-z)>r+v.r);
  }
 }
});

test('street blocks share one cutout map and release it with the last active mesh',()=>{
 const left=build(gardens.slice(0,30)),right=build(gardens.slice(30,90));
 const mesh=left.group.children[0],map=mesh.material.map;
 assert.equal(map,right.group.children[0].material.map);
 let textures=0,geometry=0;
 map.addEventListener('dispose',()=>textures++);
 mesh.geometry.addEventListener('dispose',()=>geometry++);
 left.dispose();left.dispose();
 assert.equal(geometry,1);assert.equal(textures,0);
 right.dispose();assert.equal(textures,1);
 const empty=build(gardens.filter(v=>v.kind==='vending'));
 assert.equal(empty.group.children.length,0);empty.dispose();
});

test('leaf tips stay inside the surveyed clearance and variants survive block changes',()=>{
 const samples=['tree','pot','shrub'].flatMap(k=>gardens.filter(g=>g.kind===k).slice(0,5));
 const batch=build(samples);
 const vertices=batch.group.children[0].geometry.attributes.position.array;
 let cursor=0;
 for(const site of samples){
  const solo=build([site]);
  const p=solo.group.children[0].geometry.attributes.position;
  assert.deepEqual(vertices.subarray(cursor,cursor+p.array.length),p.array);
  cursor+=p.array.length;
  for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i)-site.x,p.getZ(i)-site.z)<site.r);
  solo.dispose();
 }
 batch.dispose();
});

test('each 160 m Hommachi block takes one draw and any five stay under 45,000 triangles',()=>{
 const counts=[];
 for(let k=3;k<=12;k++){
  const {group,stats,dispose}=build(gardens.filter(s=>Math.floor(-s.z/160)===k));
  assert.equal(group.children.length,1);
  const {geometry}=group.children[0];
  assert.ok(geometry.attributes.position.array.every(Number.isFinite));
  assert.ok(geometry.attributes.normal.array.every(Number.isFinite));
  assert.equal(geometry.index.count,stats.triangles*3);
  counts.push(stats.triangles);
  assert.ok(counts.slice(-5).reduce((a,b)=>a+b)<45000);
  dispose();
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
