import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clearHyoteiBamboo,trailShopLaneExclusion} from './trail-shop-lanes.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
test('only inferred torii on the three photographed public shopfront paths are omitted',()=>{
 const omit=trailShopLaneExclusion(features);
 assert.match(omit({x:923.048,z:-189.338}),/suginoya/);
 assert.match(omit({x:977.194,z:-234.838}),/ganriki/);
 assert.match(omit({x:649.252,z:-286.614}),/hyotei/);
 for(const [x,z] of [[923.6,-183.5],[919,-192],[919.841,-187.061],[983.99,-240.539],[650.798,-290.945],[664,-282.14]]){
  assert.equal(omit({x,z}),null);
 }
 const withoutTrail=trailShopLaneExclusion({...features,paths:features.paths.filter(p=>p.id!=='way/60272187')});
 assert.equal(withoutTrail({x:923.048,z:-189.338}),null);
});

test('only paired bamboo rooted in the mapped room is omitted before LOD partition',()=>{
 const mesh=locations=>{
  const array=new Float32Array(16*locations.length);
  locations.forEach(([x,z],i)=>array.set([1,0,0,0,0,1,0,0,0,0,1,0,x,116,z,1],16*i));
  return {count:locations.length,instanceMatrix:{array}};
 };
 const inside=[650.2815,-275.6832],valley=[650,-274],path=[653,-284.92];
 const stems=mesh([inside,valley,path,inside]),sprays=mesh([inside,valley,path,valley]);
 const legacy={foliage:[null,null,null,null,stems,sprays]};
 assert.equal(clearHyoteiBamboo(legacy,{buildings:[]}).removed.length,0);
 assert.deepEqual(clearHyoteiBamboo(legacy,features).removed.map(p=>p.index),[0]);
 for(const {instanceMatrix:m} of [stems,sprays]){
  assert.ok(m.needsUpdate);
  assert.equal(m.array[0],0);assert.equal(m.array[15],1);
  for(const i of [1,2,3])assert.equal(m.array[i*16],1);
 }
 assert.equal(clearHyoteiBamboo(legacy,features).removed.length,0);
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
