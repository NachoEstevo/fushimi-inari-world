// Event edges use the assembled gate, never a timer that beeps near a station.
export function createRecordedSoundEvents(){
 let previous=null,phase=null,lastGate=-Infinity,lastSequence=0;
 return {reset(){previous=null;phase=null;lastGate=-Infinity;},update({position,gate,gateState,arrivalPhase,time,enabled=true,paused=false}){
  const events=[];
  if(!enabled||paused){previous=null;phase=arrivalPhase;lastSequence=gateState?.sequence??0;return events;}
  if(arrivalPhase!==phase){
   if(arrivalPhase==='closing')events.push('doors');
   phase=arrivalPhase;
  }
  if(gateState){if(gateState.sequence>lastSequence)events.push('gate');lastSequence=gateState.sequence;}
  if(!gateState&&previous&&gate&&time-lastGate>2){
   const distance=Math.hypot(...position.map((v,i)=>v-previous[i]));
   const dz=position[2]-previous[2],t=dz?(gate.center[2]-previous[2])/dz:-1;
   if(distance<5&&t>0&&t<=1){
    const x=previous[0]+(position[0]-previous[0])*t,y=previous[1]+(position[1]-previous[1])*t;
    if(Math.abs(x-gate.center[0])<gate.width/2&&Math.abs(y-gate.center[1]-1.7)<.7){events.push('gate');lastGate=time;}
   }
  }
  previous=[...position];return events;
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
