import test from 'node:test';
import assert from 'node:assert/strict';
import {okushaCourtGrade} from './okusha-court.mjs';
test('both Senbon exits and Okusha arrival share a level rather than the hillside DEM',()=>{
  const h=62.394978;
  for(const [x,z] of [[250.274,69.742],[250.337,67.504],[257.517,71.489],[265.799,67.12],[273.782,61.393]])assert.equal(okushaCourtGrade(x,z,70,h),h);
  assert.equal(okushaCourtGrade(200,20,58,h),58);
});
test('terrace releases continuously into the surrounding hillside',()=>{
  let previous=okushaCourtGrade(278,69,70,62.4);
  for(let x=278.05;x<287;x+=.05){const y=okushaCourtGrade(x,69,70,62.4);assert.ok(Math.abs(y-previous)<.12);previous=y;}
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
