import test from 'node:test';
import assert from 'node:assert/strict';
import {toriiVariation,spacedGateStations} from './torii-variation.mjs';
test('spacing leaves beam clearance instead of packing a historical count',()=>{
  const stations=spacedGateStations(65);
  assert.ok(stations.length>90&&stations.length<140);
  const gaps=stations.slice(1).map((d,i)=>d-stations[i]);
  assert.ok(Math.min(...gaps)>=.43);
  assert.ok(Math.max(...gaps)-Math.min(...gaps)>.1);
  assert.deepEqual(stations,spacedGateStations(65));
  assert.deepEqual(spacedGateStations(.5),[]);
});
test('each corridor keeps both original finishes and bounded independent dimensions',()=>{
  const gates=Array.from({length:200},(_,i)=>toriiVariation(133742,i));
  const worn=gates.filter(g=>g.weathered).length;
  assert.ok(worn>30&&worn<140);
  assert.ok(new Set(gates.map(g=>g.height)).size>180);
  for(const g of gates){
    assert.ok(g.width>=.98&&g.width<=1.02);
    assert.ok(g.height>=.965&&g.height<=1.035);
    assert.ok(Math.abs(g.yaw)<=.006);
  }
  assert.deepEqual(gates[50],toriiVariation(133742,50));
  assert.notDeepEqual(gates[50],toriiVariation(134251,50));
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
