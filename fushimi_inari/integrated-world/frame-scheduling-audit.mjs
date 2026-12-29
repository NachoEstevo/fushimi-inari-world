// Opt-in scheduling evidence only: no renderer hooks, GPU waits or DOM writes.
// Attach recent heartbeat times to slow RAFs so a rendering gap can be compared
// with tasks that the main thread did (or did not) execute during that interval.
export function installFrameSchedulingAudit({now=()=>performance.now(),setTimer=(callback,delay)=>setTimeout(callback,delay),clearTimer=id=>clearTimeout(id),
 heartbeatMs=50,thresholdMs=50,limit=120}={}){
 const interval=Number.isFinite(heartbeatMs)&&heartbeatMs>0?heartbeatMs:50,threshold=Number.isFinite(thresholdMs)&&thresholdMs>=0?thresholdMs:50;
 const size=Math.max(1,Math.min(1000,Math.floor(limit)||120)),recent=[],heartbeatHistory=[];
 let timer=null,disposed=false,generation=0,lastFrame=null,heartbeats,frames;
 const append=event=>{recent.push(event);if(recent.length>size)recent.shift();};
 function schedule(){
  const epoch=generation,expectedTimeMs=now()+interval;
  timer=setTimer(()=>{
   if(disposed||epoch!==generation)return;timer=null;
   const timeMs=now(),driftMs=Math.max(0,timeMs-expectedTimeMs),beat={timeMs,expectedTimeMs,driftMs};
   heartbeats.count++;heartbeats.maxDriftMs=Math.max(heartbeats.maxDriftMs,driftMs);heartbeats.lastTimeMs=timeMs;
   heartbeatHistory.push(beat);if(heartbeatHistory.length>8)heartbeatHistory.shift();
   if(driftMs>=threshold)append({kind:'heartbeat',...beat});
   schedule();
  },interval);
 }
 function reset(){
  if(disposed)return;generation++;if(timer!==null)clearTimer(timer);timer=null;
  recent.length=0;heartbeatHistory.length=0;lastFrame=null;
  heartbeats={count:0,maxDriftMs:0,lastTimeMs:null};frames={count:0,maxEntryLagMs:0,maxGapMs:0,lastEntryMs:null};schedule();
 }
 function noteFrame(timestamp){
  if(disposed||!Number.isFinite(timestamp))return;
  const timeMs=now(),entryLagMs=Math.max(0,timeMs-timestamp),gapMs=lastFrame===null?0:Math.max(0,timestamp-lastFrame);
  lastFrame=timestamp;frames.count++;frames.lastEntryMs=timeMs;frames.maxEntryLagMs=Math.max(frames.maxEntryLagMs,entryLagMs);frames.maxGapMs=Math.max(frames.maxGapMs,gapMs);
  if(entryLagMs>=threshold||gapMs>=threshold)append({kind:'frame',timeMs,timestamp,entryLagMs,gapMs,heartbeats:heartbeatHistory.map(beat=>({...beat}))});
 }
 reset();
 return {noteFrame,reset,get stats(){return {heartbeatMs:interval,thresholdMs:threshold,heartbeats:{...heartbeats},frames:{...frames},heartbeatHistory:heartbeatHistory.map(beat=>({...beat})),
  recent:recent.map(event=>({...event,...(event.heartbeats?{heartbeats:event.heartbeats.map(beat=>({...beat}))}:{})}))};},
  dispose(){if(disposed)return;disposed=true;generation++;if(timer!==null)clearTimer(timer);timer=null;}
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
