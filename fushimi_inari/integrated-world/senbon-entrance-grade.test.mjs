import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {makeSpatial} from './spatial.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const terrain=read('../geography/terrain.json'),features=read('../geography/features.json'),spatial=makeSpatial(terrain,features,read('./anchors.json'));
const ground=(x,z)=>heightAt(terrain,x,z),surfaces=makePathSurfaces(features,ground);
test('real twin fork has a shared mouth grade, continuous blend and unchanged later DEM',()=>{
 const height=(branch,d)=>{const p=branch.at(d/branch.total).point;return surfaces.height(p[0],p[2]);};
 for(const d of [0,5,7.5,10])assert.ok(Math.abs(height(spatial.twins[0],d)-height(spatial.twins[1],d))<.03);
 for(const branch of spatial.twins){
  for(const d of [31,40]){const p=branch.at(d/branch.total).point;assert.ok(Math.abs(height(branch,d)-(ground(p[0],p[2])+.14))<.03);}
 }
 for(const id of ['way/260121328','way/377968455']){
  const segments=surfaces.segments.filter(s=>s.id===id);
  for(let i=1;i<segments.length;i++)assert.ok(Math.abs(segments[i-1].yb-segments[i].ya)<1e-8,'adjacent paving segments meet');
  for(const s of segments){const run=Math.hypot(s.b[0]-s.a[0],s.b[2]-s.a[2]);assert.ok(Math.abs(s.yb-s.ya)/run<.25,'no severe segment slopes');}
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
