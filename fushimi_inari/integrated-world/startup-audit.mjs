// Explicit loadAudit=1 diagnostics; no observer or timer in ordinary visits.
export function installStartupAudit(body,{clock=()=>performance.now(),Observer=globalThis.PerformanceObserver,
 watch=globalThis.MutationObserver,schedule=setInterval,cancel=clearInterval}={}){
 const started=clock(),tasks=[],focusAtStart=body.ownerDocument?.hasFocus?.()??null;let count=0,totalBlockingMs=0,worstMs=0,heartbeatLagMs=0,expected=started+100,finished=false;
 const collect=entries=>{for(const entry of entries){
  if(entry.duration<50)continue;count++;worstMs=Math.max(worstMs,entry.duration);totalBlockingMs+=Math.max(0,entry.duration-50);
  tasks.push({startMs:entry.startTime,durationMs:entry.duration});tasks.sort((a,b)=>b.durationMs-a.durationMs);if(tasks.length>64)tasks.length=64;
 }};
 let observer=null;
 if(Observer?.supportedEntryTypes?.includes('longtask')){
  observer=new Observer(list=>collect(list.getEntries()));observer.observe({type:'longtask',buffered:true});
 }
 const timer=schedule(()=>{const now=clock();heartbeatLagMs=Math.max(heartbeatLagMs,now-expected);expected=now+100;},100);
 function finish(){
  if(finished)return;finished=true;collect(observer?.takeRecords?.()??[]);observer?.disconnect();mutation?.disconnect();cancel(timer);
  const now=clock();heartbeatLagMs=Math.max(heartbeatLagMs,now-expected);
  let steps=[];try{steps=JSON.parse(body.dataset.startupSteps??'[]');}catch{}
  let stages=[];try{stages=JSON.parse(body.dataset.loadingStages??'[]');}catch{}
  const phase=ms=>{for(let i=stages.length-1;i>=0;i--)if(stages[i].ms<=ms)return stages[i].message;return 'Module loading and setup';};
  body.dataset.startupAudit=JSON.stringify({elapsedMs:now-started,readyMs:Number(body.dataset.loadReadyMs)||null,
   focusAtStart,focusAtEnd:body.ownerDocument?.hasFocus?.()??null,longTasks:count,totalBlockingMs,worstMs,heartbeatLagMs:Math.max(0,heartbeatLagMs),
   worstTasks:tasks.map(task=>({...task,phase:phase(task.startMs),step:(steps.find(entry=>entry.ms>=task.startMs&&entry.ms<=task.startMs+1)??steps.findLast(entry=>entry.ms<=task.startMs))?.message})),stages,steps,
   note:'CPU main-thread tasks and event-loop delay; not GPU execution time'});
 }
 const mutation=watch?new watch(()=>{if(body.dataset.loadReadyMs)finish();}):null;
 mutation?.observe(body,{attributes:true,attributeFilter:['data-load-ready-ms']});
 return {finish,dispose(){if(finished)return;finished=true;observer?.disconnect();mutation?.disconnect();cancel(timer);}};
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
