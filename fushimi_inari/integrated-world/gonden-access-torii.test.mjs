import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gondenAccessToriiLayout} from './gonden-access-torii-layout.mjs';
const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url),'utf8'));
test('single access gate uses the lower mapped stair endpoint and crosses its axis',()=>{
 const layout=gondenAccessToriiLayout(features),path=features.paths.find(p=>p.id===layout.sourcePath),a=path.points[0],b=path.points[1];
 assert.deepEqual(layout.center,[75.725,-33.708]);assert.ok(a[1]<b[1]);
 const ux=Math.cos(layout.yaw),uz=-Math.sin(layout.yaw),dx=b[0]-a[0],dz=b[2]-a[2];
 assert.ok(Math.abs(ux*dx+uz*dz)<1e-8);assert.ok(layout.pillarSpan>Number(path.tags.width)+1);
 assert.match(layout.placementStatus,/not an individually mapped/);assert.match(layout.dimensionsStatus,/Estimated/);
});
test('missing or degenerate mapped stair prevents unsupported gate placement',()=>{
 assert.equal(gondenAccessToriiLayout({paths:[]}),null);
 assert.equal(gondenAccessToriiLayout({paths:[{id:'way/105449693',points:[[1,2,3],[1,2,3]]}]}),null);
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
