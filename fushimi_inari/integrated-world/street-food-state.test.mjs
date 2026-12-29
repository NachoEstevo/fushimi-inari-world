import test from 'node:test';
import assert from 'node:assert/strict';
import {createStreetFoodOrder,STREET_FOOD_MENUS} from './street-food-state.mjs';
test('an order completes only after preparation and can be collected exactly once',()=>{
 const s=createStreetFoodOrder('soft-serve');assert.equal(s.order('missing'),false);assert.equal(s.collect(),null);
 assert.equal(s.order('matcha'),true);assert.equal(s.order('tofu'),false);assert.equal(s.collect(),null);
 s.update(2,{paused:true});assert.equal(s.phase,'preparing');
 for(let i=0;i<12;i++)s.update(.1);assert.equal(s.phase,'served');assert.equal(s.item.id,'matcha');
 assert.equal(s.collect().id,'matcha');assert.equal(s.collect(),null);assert.equal(s.phase,'ready');assert.equal(s.collected,1);
 assert.equal(s.order('tofu'),true);assert.equal(STREET_FOOD_MENUS['soft-serve'].length,2);
});
test('invalid time and a long tab stall cannot instantly prepare a snack',()=>{
 const s=createStreetFoodOrder('senbei');s.order('fox-senbei');for(const dt of [-1,NaN,Infinity])s.update(dt);assert.equal(s.elapsed,0);
 s.update(60);assert.equal(s.phase,'preparing');assert.equal(s.elapsed,.1);assert.equal(createStreetFoodOrder('unknown').order('fox-senbei'),false);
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
