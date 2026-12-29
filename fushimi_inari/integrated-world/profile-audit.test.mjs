import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {mappedTreads} from './stair-profile.mjs';

test('both real paths falsely rejected by sampling retain their mapped totals',()=>{
  const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
  const terrain=JSON.parse(fs.readFileSync(new URL('../geography/terrain.json',import.meta.url)));
  for(const [id,count] of [['way/439990448',15],['way/1276691447',7]]){
    const path=features.paths.find(p=>p.id===id);
    const treads=mappedTreads(path.points,(x,z)=>heightAt(terrain,x,z),count);
    assert.equal(treads?.length,count,id);
    assert.ok(treads.every(t=>t.rise<=.24&&Math.hypot(t.b[0]-t.a[0],t.b[2]-t.a[2])>=.18),id);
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
