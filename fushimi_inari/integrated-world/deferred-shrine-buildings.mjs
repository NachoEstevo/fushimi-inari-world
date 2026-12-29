export const shrineBuildingIds=Object.freeze(['romon','gehaiden','naihaiden','honden']);

// Yield a task, not a microtask: input and rendering can run between CPU stages.
export const yieldShrineWork=()=>new Promise(resolve=>setTimeout(resolve,0));

// Streaming owns only visuals. Permanent floor/collision data is built by integration.
export function createDeferredShrineBuildings({anchor,load,prefetch,range=210,prefetchRange=280,report=()=>{},yieldWork=yieldShrineWork}){
 const states=new Map(shrineBuildingIds.map(id=>[id,{status:'deferred',promise:null,prefetchPromise:null,error:null,timings:{}}]));
 const preparationQueue=[],activationQueue=[];let running=false;
 const stats=()=>({range,prefetchRange,buildings:Object.fromEntries([...states].map(([id,s])=>[id,{status:s.status,error:s.error,timings:{...s.timings}}]))});
 // A prepared building must not wait behind every other building's parse,
 // refinement and shader warmup. Keep CPU/GPU preparation serial, but activate
 // ready visuals first at the next yielded task boundary.
 async function runNext(){
  let job;
  try{
   await yieldWork();
   job=activationQueue.shift()??preparationQueue.shift();
   if(job)job.resolve(await job.work());
  }catch(error){
   job??=activationQueue.shift()??preparationQueue.shift();
   job?.reject(error);
  }finally{
   if(activationQueue.length||preparationQueue.length)queueMicrotask(runNext);
   else running=false;
  }
 }
 const enqueue=(work,activate=false)=>new Promise((resolve,reject)=>{
  (activate?activationQueue:preparationQueue).push({work,resolve,reject});
  if(!running){running=true;queueMicrotask(runNext);}
 });
 function stage(id){
  const state=states.get(id);if(state.prefetchPromise)return state.prefetchPromise;
  state.status='prefetch-queued';state.error=null;
  state.prefetchPromise=enqueue(async()=>{
   state.status='prefetching';report(stats());
   const value=await prefetch(id,(name,ms)=>{state.timings[name]=ms;report(stats());});
   state.status='prepared';report(stats());return value;
  }).catch(error=>{state.status='failed';state.error=String(error);state.prefetchPromise=null;report(stats());throw error;});
  report(stats());return state.prefetchPromise;
 }
 async function ensureGrounds(signal){
  signal?.throwIfAborted();
  const ready=Promise.all(shrineBuildingIds.map(id=>ensure(id)));
  if(!signal)return ready;
  // The same buildings may already be loading for a walk. Only release the
  // traveler's wait. Keep the shared promises and their activation queue.
  let cancel;
  const stopped=new Promise((_,reject)=>{
   cancel=()=>reject(signal.reason);
   signal.addEventListener('abort',cancel,{once:true});
  });
  try{return await Promise.race([ready,stopped]);}
  finally{signal.removeEventListener('abort',cancel);}
 }
 function ensure(id){
  if(id===undefined)return ensureGrounds();
  const state=states.get(id);if(!state)return Promise.reject(new Error(`Unknown shrine building: ${id}`));
  if(state.promise)return state.promise;
  state.error=null;
  // Resolve staged work before enqueueing activation to avoid a queue dependency cycle.
  const prepared=prefetch?stage(id):Promise.resolve(undefined);
  state.promise=prepared.then(value=>enqueue(async()=>{
   state.status='loading';report(stats());return load(id,value,(name,ms)=>{state.timings[name]=ms;report(stats());});
  },true)).then(value=>{state.status='ready';report(stats());return value;},error=>{
   state.status='failed';state.error=String(error);state.promise=null;report(stats());throw error;
  });
  report(stats());return state.promise;
 }
 function update(position){
  if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z))return;
  const distance=Math.hypot(position.x-anchor[0],position.z-anchor[2]);
  if(prefetch&&distance<=prefetchRange)for(const [id,state]of states)if(state.status==='deferred')void stage(id).catch(()=>{});
  if(distance>range)return;
  // A failed transfer waits for an explicit retry instead of retrying each frame.
  for(const [id,state]of states)if(state.status!=='failed'&&!state.promise)void ensure(id).catch(()=>{});
 }
 report(stats());return {ensure,ensureGrounds,update,stats,prefetch:(id)=>{
  if(!prefetch)return Promise.resolve();
  if(id===undefined)return Promise.all(shrineBuildingIds.map(stage));
  if(!states.has(id))return Promise.reject(new Error(`Unknown shrine building: ${id}`));
  return stage(id);
 }};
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
