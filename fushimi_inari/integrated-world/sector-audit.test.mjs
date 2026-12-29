import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeSpatial} from './spatial.mjs';
import {auditSectorConnections,sectorConnections} from './sector-audit.mjs';
import {toriiPosts,toriiClearsPaths} from './torii-clearance.mjs';
import {pathClearance} from './spatial.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const spatial=makeSpatial(read('../geography/terrain.json'),read('../geography/features.json'),read('./anchors.json'));

test('review itinerary covers every architectural anchor without inventing connections',()=>{
  const ids=new Set(sectorConnections.flat());
  for(const a of spatial.anchors)assert.ok(ids.has(a.id),a.id);
  const audit=auditSectorConnections(spatial);
  assert.equal(audit.length,24);
  for(const r of audit){assert.equal(r.topology,'connected',`${r.from} → ${r.to}`);assert.equal(r.fidelity,'unverified');assert.ok(r.snapGaps.every(Number.isFinite));}
});

test('physical audit reports obstructions and discontinuities separately from graph connectivity',()=>{
  const blocked={resolvePlayer:(x,y,z)=>({x:x+1,z})};
  const audit=auditSectorConnections(spatial,(x,z)=>Math.floor(x/2)*2,blocked);
  assert.ok(audit.every(r=>r.walking==='inspect'));
  assert.ok(audit.some(r=>r.directions.some(d=>d.maxJump>.4)));
  assert.ok(audit.every(r=>r.directions.length===2&&r.directions.every(d=>d.blocked>0)));
});

test('straight torii corridor stays open but a post across a side branch is rejected',()=>{
  const posts=toriiPosts(0,0,0,1.2,1.2,1.45);
  const main={points:[[0,0,-10],[0,0,10]]};
  assert.equal(toriiClearsPaths(posts,pathClearance([main])),true);
  assert.equal(toriiClearsPaths(posts,pathClearance([main,{points:[[0,0,0],[8,0,0]]} ])),false);
  assert.equal(toriiClearsPaths(toriiPosts(0,4,0,1.2,1.2,1.45),pathClearance([main,{points:[[0,0,0],[8,0,0]]}])),true);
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
