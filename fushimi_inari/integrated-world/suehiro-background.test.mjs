import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {appendSuehiroBackground} from './suehiro-background.mjs';
import {createMappedBuildingFinishes} from './mapped-building-finishes.mjs';

const {buildings,paths}=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const ground=(x,z)=>64+.11*x+.04*z;

test('only the reviewed hillside faces receive the mineral finish, preserving the existing solids',()=>{
 const counts={},original=JSON.stringify(buildings);
 let vertices=0;
 for(const b of buildings){
  const fn=(type,point,uv,rgb)=>{
   assert.equal(type,'mineral');
   assert.ok([...point,...uv].every(Number.isFinite));
   assert.ok(rgb.length===3&&rgb.every(n=>n>=0&&n<=255&&Number.isInteger(n)));
   const levels=b.points.map(([x,,z])=>ground(x,z));
   assert.ok(point[1]>=Math.min(...levels)-1e-6&&point[1]<=Math.max(...levels)+6.64);
   vertices++;
  };
  const faces=appendSuehiroBackground([b],ground,fn,()=>false);
  if(faces)counts[b.id]=faces;
 }
 assert.equal(Object.keys(counts).length,18);
 assert.equal(Object.values(counts).reduce((n,m)=>n+m),43);
 assert.equal(counts['way/626313838'],5);
 assert.equal(counts['way/718038132'],4);
 assert.equal(counts['way/718038149'],2);
 assert.equal(counts['way/718056020'],undefined);
 assert.ok(vertices/3<5900);
 assert.equal(JSON.stringify(buildings),original);
});

test('owner exclusions, changed footprints, heights and the display budget suppress the overlay',()=>{
 const main=buildings.find(b=>b.id==='way/718038132');
 const moved=structuredClone(main);moved.points[0][0]+=.14;
 const changed=[moved,...[{height:'5'},{'building:levels':'3'},{building:'temple'}].map(tags=>({...main,tags:{...main.tags,...tags}}))];
 const fail=()=>assert.fail('foreign facade');
 assert.equal(appendSuehiroBackground(changed,ground,fail,()=>false),0);
 assert.equal(appendSuehiroBackground([main],ground,fail,()=>true),0);
 assert.equal(appendSuehiroBackground([main],()=>NaN,fail,()=>false),0);
 const shelter=buildings.find(b=>b.id==='way/1273586509');
 const segments=[{a:[247.874,69.179,-247.764],b:[255.145,69.405,-245.003]}];
 const options={buildings:[main,shelter],ground,segments};
 for(const overrides of [{segments:[]},{maxBuildings:0},{omitBuilding:b=>b===main},{excludesBuilding:b=>b===main},{buildings:[main]}]){
  const r=createMappedBuildingFinishes({...options,...overrides});
  assert.equal(r.stats.suehiroFaces,undefined);assert.equal(r.stats.triangles,0);r.dispose();
 }
 const r=createMappedBuildingFinishes(options);
 assert.equal(r.stats.suehiroFaces,4);assert.equal(r.stats.materials,1);
 assert.equal(r.stats.perFrameWork,false);assert.equal(r.stats.extraLights,0);
 assert.equal(r.detailedIds.has(main.id),false);
 r.dispose();
});

test('the ring gate stays beyond the public footway and disappears with a changed survey',()=>{
 const shrine=buildings.find(b=>b.id==='way/626313838');
 const road=paths.find(p=>p.id==='way/626342299');
 const surfaces=makePathSurfaces({paths:[road]},ground);
 assert.ok(surfaces.sample(298.203,-196.624));
 function front(b){
  let arch=0;
  const add=(kind,[x,,z],uv,[r,g])=>{
   assert.equal(surfaces.sample(x,z),null);
   if(r>200&&g<16)arch++;
  };
  const result=appendSuehiroBackground([b],ground,add,()=>false);
  return [result,arch>0];
 }
 assert.deepEqual(front(shrine),[5,true]);
 assert.deepEqual(front({...shrine,tags:{building:'yes'}}),[4,false]);
 const moved=structuredClone(shrine);
 moved.points[6][0]+=.19;
 assert.deepEqual(front(moved),[4,false]);
 // A genuine detailed owner wins, even on the photographed facade.
 const shelter=buildings.find(b=>b.id==='way/1273586509');
 const r=createMappedBuildingFinishes({buildings:[shrine,shelter],ground,segments:surfaces.segments});
 assert.equal(r.detailedIds.has(shrine.id),true);
 assert.equal(r.stats.suehiroFaces,undefined);
 r.dispose();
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
