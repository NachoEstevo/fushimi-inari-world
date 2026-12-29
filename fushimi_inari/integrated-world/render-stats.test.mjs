import test from 'node:test';
import assert from 'node:assert/strict';
import {renderStats} from './render-stats.mjs';
test('FPS uses frame intervals, reports stalls, and resets after tab visibility changes',()=>{
 const previous={document:globalThis.document,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight};
 const label={dataset:{}},body={dataset:{}};
 Object.assign(globalThis,{document:{hidden:false,visibilityState:'visible',body,getElementById:()=>label},innerWidth:800,innerHeight:600});
 try{
  const record=renderStats({info:{render:{drawCalls:20,triangles:1000},memory:{geometries:10,textures:5}},getPixelRatio:()=>1});
  record(0,1);for(let t=20;t<=1000;t+=20)record(t,1);
  assert.equal(JSON.parse(body.dataset.renderStats).fps,50);
  record(3000,2);assert.equal(JSON.parse(body.dataset.renderStats).worstMs,2000);assert.equal(label.dataset.health,'stall');
  record.reset();record(10000,1);for(let t=10020;t<=11000;t+=20)record(t,1);
  assert.equal(JSON.parse(body.dataset.renderStats).fps,50);assert.match(label.textContent,/50 FPS/);
 }finally{Object.assign(globalThis,previous);}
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
