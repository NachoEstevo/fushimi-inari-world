import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mappedStationPlacement,mappedStationId} from './station-placement-layout.mjs';
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url),'utf8'));
test('station footprint supplies actual center and long axis with facade facing east',()=>{
 const p=mappedStationPlacement(features);assert.equal(p.id,mappedStationId);assert.ok(Math.abs(p.center[0]+166.7805)<1e-8);assert.ok(Math.abs(p.center[1]-37.370)<1e-8);
 assert.ok(p.longEdge>27.65&&p.longEdge<27.67);
 const localX=[Math.cos(p.yaw),-Math.sin(p.yaw)],edge=[.547,27.652],front=[-Math.sin(p.yaw),-Math.cos(p.yaw)];
 assert.ok(Math.abs(localX[0]*edge[1]-localX[1]*edge[0])<1e-8);assert.ok(front[0]>.999);assert.ok(Math.abs(front[1])<.021);
});
test('station placement does not invent a target without its footprint',()=>assert.equal(mappedStationPlacement({buildings:[]}),null));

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
