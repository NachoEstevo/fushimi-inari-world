import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {receptionLevels} from './reception-levels.mjs';
const f=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url))).buildings.find(b=>b.id==='way/105449708');
const a=f.points[1],b=f.points[2],yaw=-Math.atan2(b[2]-a[2],b[0]-a[0]);
test('upper reception body clears rising terrace while lower counter datum stays fixed',()=>{
 const ground=(x,z)=>42.382249+1.6*Math.max(0,Math.min(1,(x-36)/8));
 const result=receptionLevels(a,yaw,ground);
 assert.equal(result.base,ground(a[0],a[2]));assert.ok(Math.abs(result.rise-1.6)<1e-9);
 for(const x of [12,20,29.32])for(const z of [0,3.9,7.8])assert.ok(result.base+result.rise>=ground(a[0]+Math.cos(yaw)*x+Math.sin(yaw)*z,a[2]-Math.sin(yaw)*x+Math.cos(yaw)*z));
});
test('flat or descending context never lowers the building and invalid grades fail visibly',()=>{
 assert.equal(receptionLevels(a,yaw,()=>42).rise,0);
 assert.equal(receptionLevels(a,yaw,x=>50-x*.01).rise,0);
 assert.throws(()=>receptionLevels(a,yaw,()=>NaN),/Invalid reception/);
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
