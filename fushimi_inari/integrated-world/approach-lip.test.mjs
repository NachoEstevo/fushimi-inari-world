import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makePathSurfaces} from './path-surfaces.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);

test('actual Azumamaro paths share low rendered, terrain and walking levels and open junctions',()=>{
  const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
  const ids=['way/105449706','way/952687108'];
  const network=makePathSurfaces({paths:features.paths.filter(p=>ids.includes(p.id))},()=>42);
  for(const segment of network.segments){
    const x=(segment.a[0]+segment.b[0])/2,z=(segment.a[2]+segment.b[2])/2;
    near(segment.ya,42.02);near(segment.yb,42.02);
    near(network.height(x,z),42.02);
    near(network.sample(x,z).height,42.02);
    const renderedTerrain=network.terrainHeight(x,z)-.06;
    near(network.height(x,z)-renderedTerrain,.08);
    near(segment.ya+segment.curbLip-renderedTerrain,.09);
  }
  const junction=features.paths.find(p=>p.id===ids[1]).points[0];
  assert.equal(network.edgeCovered(junction[0],junction[2],42.02,ids[0]),true);
});

test('ordinary paths and stairs keep their established surface and roadbed profiles',()=>{
  const path=(id,z,tags)=>({id,tags,points:[[0,0,z],[10,0,z]]});
  const ground=x=>x*.1;
  const ordinary=makePathSurfaces({paths:[path('ordinary',0,{highway:'footway'})]},ground);
  near(ordinary.height(5,0),.64);near(ordinary.terrainHeight(5,0),.42);
  assert.equal(ordinary.segments[0].curbLip,.025);
  for(const id of ['way/105449706','way/952687108']){
    const tags={highway:'steps',step_count:'10'};
    const reference=makePathSurfaces({paths:[path('ordinary-stair',0,tags)]},ground);
    const targeted=makePathSurfaces({paths:[path(id,0,tags)]},ground);
    assert.deepEqual(targeted.segments.map(s=>[s.ya,s.yb,s.rise,s.curbLip]),reference.segments.map(s=>[s.ya,s.yb,s.rise,s.curbLip]));
    near(targeted.terrainHeight(5,0),reference.terrainHeight(5,0));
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
