import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {yotsuGrade} from './site-grading.mjs';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
test('forecourt is locally graded without flattening the north or west stair flights',()=>{
  assert.equal(yotsuGrade(799,-216,168),163.9);
  assert.equal(yotsuGrade(810,-240,172),172);
  assert.equal(yotsuGrade(780,-213,158),158);
});
test('Yotsutsuji approaches retain mapped counts and positive, walkable rises',()=>{
  const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
  const terrain=JSON.parse(fs.readFileSync(new URL('../geography/terrain.json',import.meta.url)));
  const ids=['way/1052553392','way/1052553397','way/1372826379'];
  const network=makePathSurfaces({paths:features.paths.filter(p=>ids.includes(p.id))},(x,z)=>yotsuGrade(x,z,heightAt(terrain,x,z)));
  for(const [id,count] of [[ids[0],10],[ids[1],25],[ids[2],60]]){
    const steps=network.segments.filter(s=>s.id===id);
    assert.equal(steps.length,count);
    assert.ok(steps.every(s=>s.rise>.05&&s.rise<.24),id);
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
