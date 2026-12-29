import test from 'node:test';
import assert from 'node:assert/strict';
import {settleRenderer} from './renderer-settle.mjs';

test('settling awaits the submitted WebGPU queue work with its receiver',async()=>{
 let finish,settled=false,calls=0;
 const queue={onSubmittedWorkDone(){assert.equal(this,queue);calls++;return new Promise(resolve=>{finish=resolve;});}};
 const renderer={hasInitialized:()=>true,backend:{isWebGPUBackend:true,device:{queue}},waitForGPU(){throw Error('removed renderer method');}};
 const pending=settleRenderer(renderer).then(result=>{settled=true;return result;});
 assert.equal(calls,1);await Promise.resolve();assert.equal(settled,false);
 finish();assert.equal(await pending,true);assert.equal(settled,true);
});

test('the legacy WebGL fence remains awaited without using a renderer stub',async()=>{
 let finish,settled=false;
 const backend={isWebGLBackend:true,waitForGPU(){assert.equal(this,backend);return new Promise(resolve=>{finish=resolve;});}};
 const pending=settleRenderer({backend,waitForGPU(){throw Error('renderer stub');}}).then(result=>{settled=true;return result;});
 await Promise.resolve();assert.equal(settled,false);finish();assert.equal(await pending,true);
});

test('unavailable backends report false and never invoke a removed renderer method',async()=>{
 const removed=()=>{throw Error('removed renderer method');};
 for(const backend of [undefined,{isWebGPUBackend:true},{isWebGLBackend:true},
  {isWebGPUBackend:true,waitForGPU:removed},{waitForGPU:removed}]){
  assert.equal(await settleRenderer({backend,waitForGPU:removed}),false);
 }
});

test('settling does not initialize a renderer or submit any new work',async()=>{
 let touched=false;
 const renderer={hasInitialized:()=>false,init(){touched=true;},backend:{device:{queue:{onSubmittedWorkDone(){touched=true;}}}}};
 await assert.rejects(settleRenderer(renderer),/Initialize the renderer/);assert.equal(touched,false);
});

test('queue and legacy fence failures propagate to preparation callers',async()=>{
 const failure=new Error('device lost');
 for(const backend of [{isWebGPUBackend:true,device:{queue:{onSubmittedWorkDone:()=>Promise.reject(failure)}}},
  {isWebGLBackend:true,waitForGPU:()=>Promise.reject(failure)}]){
  await assert.rejects(settleRenderer({backend}),error=>error===failure);
 }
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
