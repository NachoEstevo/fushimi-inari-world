import test from 'node:test';
import assert from 'node:assert/strict';
import {createActivity} from './activity-state.mjs';
test('an activity cannot stack triggers and can restart after completion',()=>{
  const a=createActivity(1800);
  assert.equal(a.progress(0),1);
  assert.equal(a.start(10),true);assert.equal(a.start(100),false);
  assert.equal(a.progress(910),.5);assert.equal(a.progress(5000),1);
  assert.equal(a.start(5000),true);assert.equal(a.progress(5000),0);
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
