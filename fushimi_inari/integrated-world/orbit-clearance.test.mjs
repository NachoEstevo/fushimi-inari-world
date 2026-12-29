import test from 'node:test';
import assert from 'node:assert/strict';
import {orbitFloor,protectOrbit} from './orbit-clearance.mjs';

test('orbit eye clears sloping terrain and its near-plane footprint',()=>{
  const height=(x,z)=>180+x*2+z;
  assert.ok(Math.abs(orbitFloor(10,5,height)-208)<1e-9);
  const camera={position:{x:10,y:184,z:5},lookAt(target){this.aim=target;}};
  const target={x:0,y:183,z:0};
  const result=protectOrbit(camera,{target},height);
  assert.ok(Math.abs(camera.position.y-208)<1e-9);assert.ok(Math.abs(result.correction-24)<1e-9);
  assert.equal(camera.aim,target);
  assert.equal(protectOrbit(camera,{target},height).correction,0);
});
test('overview height is preserved and missing samples never poison the camera',()=>{
  const camera={position:{x:0,y:1700,z:0},lookAt(){throw Error('should not turn');}};
  assert.equal(protectOrbit(camera,{target:{}},()=>100).correction,0);
  assert.equal(protectOrbit(camera,{target:{}},()=>NaN).correction,0);
  assert.equal(camera.position.y,1700);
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
