import test from 'node:test';
import assert from 'node:assert/strict';
import {statueWallShift} from './entrance-statue-clearance-layout.mjs';
test('moves whole pedestal to public side even when its center is behind the wall',()=>{
 const shift=statueWallShift([5,-.3],[[4,-1.3],[6,-1.3],[4,.7],[6,.7]],[{points:[[0,0],[10,0]]}],[5,4]);
 assert.ok(Math.abs(shift[1]-1.69)<1e-8);assert.equal(shift[0],0);
});
test('preserves a clear statue and does not close a wall gap',()=>{
 assert.deepEqual(statueWallShift([5,2],[[4,1],[6,3]],[{points:[[0,0],[10,0]]}],[5,4]),[0,0]);
 assert.deepEqual(statueWallShift([12,0],[[11,-1],[13,1]],[{points:[[0,0],[10,0]]}],[12,4]),[0,0]);
});
test('clears both a wall and a hedge without moving either boundary',()=>{
 const walls=[{points:[[0,0],[10,0]]},{tags:{barrier:'hedge'},points:[[0,2],[10,2]]}],corners=[[4,-1],[6,1]],shift=[0,0];
 for(let i=0;i<3;i++){const step=statueWallShift([5+shift[0],shift[1]],corners.map(p=>[p[0]+shift[0],p[1]+shift[1]]),walls,[5,6]);shift[0]+=step[0];shift[1]+=step[1];}
 assert.ok(corners[0][1]+shift[1]>=2.6-1e-8);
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
