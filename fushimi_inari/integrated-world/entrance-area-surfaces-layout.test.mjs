import test from 'node:test';
import assert from 'node:assert/strict';
import {clipConvex,subtractConvex,polygonArea} from './entrance-area-surfaces-layout.mjs';
const square=[[0,0],[4,0],[4,4],[0,4]];
test('clips source triangles to exact grid-cell edges',()=>{
  const result=clipConvex([[-1,-1],[5,-1],[-1,5]],[[0,0],[2,0],[2,2],[0,2]]);
  assert.ok(result.every(([x,z])=>x>=0&&x<=2&&z>=0&&z<=2));assert.equal(Math.abs(polygonArea(result)),4);
});
test('subtracts building/path footprint without overlapping remaining pieces',()=>{
  const hole=[[1,1],[3,1],[3,3],[1,3]];
  const pieces=subtractConvex(square,hole);
  assert.equal(pieces.reduce((sum,p)=>sum+Math.abs(polygonArea(p)),0),12);
  assert.ok(pieces.every(p=>clipConvex(p,hole).length===0));
});
test('retains source on disjoint cutout, removes fully covered source and supports reversed winding',()=>{
  assert.equal(subtractConvex(square,[[5,5],[6,5],[6,6],[5,6]]).reduce((s,p)=>s+Math.abs(polygonArea(p)),0),16);
  assert.equal(subtractConvex(square,[[-1,-1],[5,-1],[5,5],[-1,5]].reverse()).length,0);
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
