import test from 'node:test';
import assert from 'node:assert/strict';
import {canopyPalette,validSeason} from './season-palette.mjs';
test('season choice validates persisted values and keeps evergreens green',()=>{
  assert.equal(validSeason('winter'),'spring');assert.equal(validSeason('autumn'),'autumn');
  for(const season of ['spring','autumn'])assert.ok(canopyPalette(season,.3,.4,.5)[0]>.2);
  assert.ok(canopyPalette('autumn',.9,.4,.5)[0]<.15);
  assert.notDeepEqual(canopyPalette('spring',.9,.4,.5),canopyPalette('autumn',.9,.4,.5));
});
test('flowering is an explicit sparse category, not all spring maples',()=>{
  assert.ok(canopyPalette('spring',.9,.4,.5,true)[0]>.9);
  assert.ok(canopyPalette('spring',.9,.4,.5,false)[0]<.4);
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
