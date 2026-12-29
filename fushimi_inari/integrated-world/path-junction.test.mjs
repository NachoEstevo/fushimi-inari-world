import test from 'node:test';
import assert from 'node:assert/strict';
import {makePathSurfaces} from './path-surfaces.mjs';
const paths=(connected=true)=>[
  {id:'main',tags:{highway:'footway',width:'2'},nodeIds:[1,2,3],points:[[-10,0,0],[0,0,0],[10,0,0]]},
  {id:'branch',tags:{highway:'footway',width:'2'},nodeIds:[connected?2:4,5],points:[[0,0,0],[0,0,10]]},
];
test('a shared OSM node opens the curb at a branch mouth',()=>{
  const s=makePathSurfaces({paths:paths()},()=>0);
  assert.equal(s.edgeCovered(0,1,.14,'main'),true);
  assert.equal(s.edgeCovered(5,1,.14,'main'),false);
});
test('geometric crossings without a shared node do not open curbs',()=>{
  assert.equal(makePathSurfaces({paths:paths(false)},()=>0).edgeCovered(0,1,.14,'main'),false);
});
test('different elevations never open a curb across an overlapping path',()=>{
  assert.equal(makePathSurfaces({paths:paths()},()=>0).edgeCovered(0,1,2,'main'),false);
});
test('sampling and curb openings retain distinct tolerances, tie order and finite coordinates',()=>{
  const network=makePathSurfaces({paths:paths()},()=>0);
  assert.equal(network.sample(0,0).segment.id,'main');
  assert.equal(network.sample(1.08,3).segment.id,'branch');
  assert.equal(network.sample(1.0800001,3),null);
  assert.equal(network.edgeCovered(1.1199999,3,.14,'main'),true);
  assert.equal(network.edgeCovered(1.12,3,.14,'main'),false);
  for(const invalid of [Infinity,-Infinity,NaN]){
    assert.equal(network.sample(invalid,3),null);
    assert.equal(network.edgeCovered(0,3,invalid,'main'),false);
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
