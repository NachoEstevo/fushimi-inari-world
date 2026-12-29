import test from 'node:test';
import assert from 'node:assert/strict';
import {createStationReflectionReadiness} from './station-reflection-readiness.mjs';

test('station probe is lazy, deduplicated and never recaptured for lighting or quality transitions',async()=>{
 const quality={mode:'balanced'},sun={intensity:2},calls=[];let finish;
 const service=createStationReflectionReadiness({quality,sun,station:{group:{}},createProbe:async()=>{
  calls.push('create');return {stats:{captures:1},prepareBounded:()=>new Promise(r=>finish=r),setEnabled:v=>calls.push(v),dispose:()=>calls.push('dispose')};
 }});
 await service.prepare();assert.deepEqual(calls,[]);
 quality.mode='high';const first=service.prepare(),second=service.prepare();assert.equal(first,second);
 await Promise.resolve();finish();await first;assert.deepEqual(calls,['create',true]);
 sun.intensity=.3;service.sync();assert.equal(service.stats.enabled,false);
 sun.intensity=2;service.sync();assert.equal(service.stats.enabled,true);
 quality.mode='balanced';await service.prepare();assert.equal(service.stats.enabled,false);
 quality.mode='ultra';await service.prepare();assert.deepEqual(calls,['create',true,false,true,false,true]);
 service.dispose();service.dispose();assert.equal(calls.filter(v=>v==='dispose').length,1);
});

test('failed local probe retains fallback and can retry without retaining a failed allocation',async()=>{
 let attempts=0,disposals=0;
 const service=createStationReflectionReadiness({quality:{mode:'high'},sun:{intensity:2},station:{group:{}},createProbe:async()=>({
  stats:{},prepareBounded:async()=>{if(++attempts===1)throw Error('pipeline rejected');},setEnabled(){},dispose(){disposals++;}
 })});
 await service.prepare();assert.match(service.stats.error,/pipeline rejected/);assert.equal(service.stats.enabled,false);assert.equal(disposals,1);
 await service.prepare();assert.equal(service.stats.prepared,true);assert.equal(service.stats.error,null);service.dispose();assert.equal(disposals,2);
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
