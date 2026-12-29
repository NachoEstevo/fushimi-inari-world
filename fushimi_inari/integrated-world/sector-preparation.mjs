// Serialize preparation: renderer compilation and material uploads must not
// compete with another destination. Only the latest request may move the player.
export function createSectorPreparation({prepare,prepareSources,commit,run=action=>action(),onBusy=()=>{},report=()=>{},now=()=>performance.now()}){
 let serial=Promise.resolve(),generation=0,busy=false;
 const history=[];
 function request(destination){
  const token=++generation;busy=true;onBusy(true);
  const work=serial.then(async()=>{
   if(token!==generation)return false;
   const record={id:destination.id,status:'preparing',stages:[],started:now()};
   history.push(record);if(history.length>16)history.shift();
   const emit=()=>report({busy,history:history.map(r=>({...r,stages:[...r.stages]}))});
   const stage=async(name,action)=>{const start=now();record.stage=name;emit();try{return await action();}finally{record.stages.push({name,ms:Math.round((now()-start)*10)/10});emit();}};
   try{
    const isCurrent=()=>token===generation&&!destination.signal?.aborted;
    // Deferred sources can finish with their own queued renderer preparation.
    // Await those outside renderer ownership to avoid a nested queue deadlock.
    if(isCurrent()&&prepareSources)await prepareSources(destination,stage,isCurrent);
    if(!isCurrent()){record.status='superseded';return false;}
    return await run(async()=>{
     if(!isCurrent()){record.status='superseded';return false;}
     await prepare(destination,stage,isCurrent);
     if(!isCurrent()){record.status='superseded';return false;}
     const moved=await commit(destination);record.status=moved===false?'blocked':'ready';return moved!==false;
    });
   }catch(error){
    if(destination.signal?.aborted&&error===destination.signal.reason){record.status='superseded';return false;}
    record.status='failed';record.error=String(error);throw error;
   }
   finally{record.ms=Math.round(now()-record.started);delete record.stage;if(token===generation){busy=false;onBusy(false);}emit();}
  });
  serial=work.catch(()=>{});return work;
 }
 return {request,get busy(){return busy;}};
}

// All preparation shares one queue. Walking prewarm yields as soon as work
// is queued, even when detached shader preparation can coexist with frames.
export function createRenderPreparationQueue({onBusy=()=>{}}={}){
 let serial=Promise.resolve(),pending=0,detachedActive=false;
 function enqueue(action,detached){
  pending++;if(pending===1)onBusy(true);
  const work=serial.then(async()=>{
   detachedActive=detached;
   try{return await action();}
   finally{detachedActive=false;pending--;if(pending===0)onBusy(false);}
  });
  serial=work.catch(()=>{});return work;
 }
 return {
  run:action=>enqueue(action,false),
  runDetached:action=>enqueue(action,true),
  get busy(){return pending>0;},
  get blocksRendering(){return pending>0&&!detachedActive;},
  get pending(){return pending;},
  async awaitIdle(){let observed;do{observed=serial;await observed;}while(observed!==serial);}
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
