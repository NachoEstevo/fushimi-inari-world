import test from 'node:test';
import assert from 'node:assert/strict';
import {flightDisplacement as move} from './flight-motion.mjs';
test('flight ascends and descends independently of terrain',()=>{
 assert.deepEqual(move([0,0,-1],0,0,1,.1,15),[0,1.5,0]);
 assert.deepEqual(move([0,0,-1],0,0,-1,.1,15),[0,-1.5,0]);
});
test('flight follows camera pitch and normalizes diagonal boost',()=>{
 const d=move([0,.6,-.8],1,1,1,.1,15,true);
 assert.ok(d[0]>0&&d[1]>0&&d[2]<0);assert.ok(Math.abs(Math.hypot(...d)-4.5)<1e-9);
});
test('flight bounds stale frames and invalid speed',()=>{
 assert.equal(Math.hypot(...move([0,0,-1],1,0,0,100,40)),4);
 assert.ok(move([0,0,-1],1,0,0,NaN,15).every(v=>v===0));
 assert.ok(move([0,0,-1],1,0,0,.1,NaN).every(Number.isFinite));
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
