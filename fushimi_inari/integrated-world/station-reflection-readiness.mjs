import {createStationReflectionStudy} from './webgpu-station-reflections.mjs';

// One optional station probe, prepared before a quality change completes. Never
// capture on proximity transitions, during arrival, or from the world scene.
export function createStationReflectionReadiness({renderer,scene,station,quality,sun,createProbe=createStationReflectionStudy}){
 let probe=null,preparing=null,disposed=false,active=false;
 const stats={prepared:false,preparing:false,enabled:false,error:null,probe:null};
 const wanted=()=>quality.mode!=='balanced'&&sun.intensity>.5;
 function sync(){
  const next=!disposed&&stats.prepared&&wanted();
  if(probe&&next!==active){probe.setEnabled(next);active=next;}
  stats.enabled=active;stats.probe=probe?.stats??null;
 }
 function prepare(){
  if(disposed||!station?.group||!wanted()) {sync();return Promise.resolve(stats);}
  if(stats.prepared){sync();return Promise.resolve(stats);}
  if(preparing)return preparing;
  stats.preparing=true;stats.error=null;
  preparing=(async()=>{
   const candidate=await createProbe({renderer,scene,station});
   if(disposed){candidate.dispose();return stats;}
   probe=candidate;
   try{
    await candidate.prepareBounded();
    if(!disposed){stats.prepared=true;sync();}
   }catch(error){
    stats.error=String(error);candidate.dispose();if(probe===candidate)probe=null;active=false;
   }
   return stats;
  })().catch(error=>{stats.error=String(error);return stats;}).finally(()=>{stats.preparing=false;preparing=null;});
  return preparing;
 }
 return {stats,prepare,sync,dispose(){if(disposed)return;disposed=true;probe?.dispose();probe=null;active=false;stats.enabled=false;}};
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
