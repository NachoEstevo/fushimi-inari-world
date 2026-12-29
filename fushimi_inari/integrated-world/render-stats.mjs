export function renderStats(renderer){
  let previous=null,intervals=[],total=0,elapsed=0;
  const reset=()=>{previous=null;intervals=[];total=0;elapsed=0;};
  const record=(time,submitMs)=>{
    if(document.hidden){reset();return;}
    if(previous===null){previous=time;return;}
    const delta=time-previous;previous=time;
    if(delta<=0)return;
    intervals.push(delta);total+=submitMs;elapsed+=delta;
    if(elapsed<1000)return;
    const sorted=[...intervals].sort((a,b)=>a-b),mean=elapsed/intervals.length;
    const stats={fps:Number((1000/mean).toFixed(1)),frameMs:Number(mean.toFixed(1)),
      worstMs:Number(sorted.at(-1).toFixed(1)),p95Ms:Number(sorted[Math.ceil(sorted.length*.95)-1].toFixed(1)),
      submitMs:Number((total/intervals.length).toFixed(2)),
      calls:renderer.info.render.drawCalls??renderer.info.render.calls,triangles:renderer.info.render.triangles,
      geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,
      width:innerWidth,height:innerHeight,pixelRatio:renderer.getPixelRatio(),visibility:document.visibilityState,
      time:new Date().toISOString()};
    document.body.dataset.renderStats=JSON.stringify(stats);
    const label=document.getElementById('render-stats');
    if(label){label.textContent=`${Math.round(stats.fps)} FPS · ${stats.frameMs} ms · peak ${stats.worstMs} ms`;
      label.dataset.health=stats.worstMs>100?'stall':stats.fps<30?'slow':'steady';
      label.title=`Worst frame in the last sample. CPU submission took ${stats.submitMs} ms for ${stats.calls} draw calls.`;}
    intervals=[];total=0;elapsed=0;
  };
  record.reset=reset;return record;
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
