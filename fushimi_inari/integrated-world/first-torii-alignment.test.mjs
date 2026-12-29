import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mappedFirstToriiPlacement} from './first-torii-alignment-layout.mjs';
import {firstToriiSource} from './first-torii-source.mjs';
const raw=JSON.parse(readFileSync(new URL('../geography/sources/osm.json',import.meta.url),'utf8'));
const manifest=JSON.parse(readFileSync(new URL('../geography/manifest.json',import.meta.url),'utf8'));
test('first torii source retains both actual raw OSM way endpoints, not first-point POI',()=>{
 const way=raw.elements.find(p=>p.type==='way'&&p.id===359847609);assert.deepEqual(way.nodes,firstToriiSource.nodeIds);
 for(const [i,id]of way.nodes.entries()){
  const node=raw.elements.find(p=>p.type==='node'&&p.id===id),o=manifest.origin,x=(node.lon-o.lon)*Math.PI/180*6378137*Math.cos(o.lat*Math.PI/180),z=-(node.lat-o.lat)*Math.PI/180*6378137;
  assert.ok(Math.abs(x-firstToriiSource.endpoints[i][0])<1e-8);assert.ok(Math.abs(z-firstToriiSource.endpoints[i][1])<1e-8);
 }
});
test('gate retains mapped midpoint and heading while narrowing the over-wide visual span',()=>{
 const p=mappedFirstToriiPlacement();assert.ok(Math.abs(p.center[0]+138.295876)<.00001);assert.ok(Math.abs(p.center[1]-10.764595)<.00001);assert.ok(Math.abs(p.sourceSpan-11.5102)<.001);
 for(const [i,side]of [-1,1].entries()){
  const x=p.center[0]+side*4.4*p.scaleX*Math.cos(p.yaw),z=p.center[1]-side*4.4*p.scaleX*Math.sin(p.yaw),endpoint=firstToriiSource.endpoints[i];const expected=[p.center[0]+.8*(endpoint[0]-p.center[0]),p.center[1]+.8*(endpoint[1]-p.center[1])];assert.ok(Math.hypot(x-expected[0],z-expected[1])<1e-8);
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
