import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {createPrewarmFrameBudget} from './prewarm-frame-budget.mjs';
test('idle preparation gets headroom while movement and a drained queue render immediately',()=>{
 const camera=new PerspectiveCamera(),budget=createPrewarmFrameBudget();
 assert.equal(budget.shouldRender(0,camera,true),true);assert.equal(budget.shouldRender(6,camera,true),true);
 assert.equal(budget.shouldRender(400,camera,true),true);assert.equal(budget.shouldRender(406,camera,true),false);assert.equal(budget.shouldRender(417,camera,true),true);
 camera.rotation.y=.01;assert.equal(budget.shouldRender(423,camera,true),true);assert.equal(budget.shouldRender(429,camera,true),true);
 assert.equal(budget.shouldRender(800,camera,true),true);assert.equal(budget.shouldRender(806,camera,false),true);
 camera.position.x+=.01;assert.equal(budget.shouldRender(807,camera,true),true);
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
