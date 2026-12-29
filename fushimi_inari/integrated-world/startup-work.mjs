// Startup only: bound CPU batches without changing construction order.
let regularTaskAt=-Infinity,yieldAudit=null;
export function startStartupYieldAudit(){yieldAudit={count:0,waitMs:0,worstWaitMs:0};return yieldAudit;}
function observed(work){if(!yieldAudit)return work;const begin=performance.now();return work.then(()=>{const wait=performance.now()-begin;yieldAudit.count++;yieldAudit.waitMs+=wait;yieldAudit.worstWaitMs=Math.max(yieldAudit.worstWaitMs,wait);});}
export function yieldStartupTask(){
 // Loading owns no gameplay frames yet. Batch short continuations together;
 // repeatedly leaving hot construction loops can greatly inflate startup CPU.
 if(performance.now()-regularTaskAt<100)return Promise.resolve();
 const scheduler=globalThis.scheduler;
 if(scheduler?.postTask)return observed(scheduler.postTask(()=>{regularTaskAt=performance.now();},{priority:'user-visible'}));
 return observed(new Promise(resolve=>setTimeout(()=>{regularTaskAt=performance.now();resolve();},0)));
}
export function createStartupCheckpoint({yieldWork=yieldStartupTask,clock=()=>performance.now(),budgetMs=32,onStep}={}){
 let deadline=clock()+budgetMs;
 return label=>{
  if(label)onStep?.(label,clock());
  if(clock()<deadline)return;
  return Promise.resolve(yieldWork()).then(()=>{deadline=clock()+budgetMs;});
 };
}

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
