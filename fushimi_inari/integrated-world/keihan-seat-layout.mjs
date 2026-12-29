// Shared by the emitted Keihan carriage geometry and its return-camera plan.
// These are the existing appearance dimensions, not surveyed railway metrics.
export const KEIHAN_SEATING=Object.freeze({
 vestibuleHalf:.65,cushionX:.98,cushionY:.47,cushionWidth:.48,cushionHeight:.16,
 backX:1.18,backY:.80,backWidth:.115,backHeight:.54,backTilt:.08,
 capX:.99,capY:.568,capWidth:.40,capHeight:.025,cushionGap:.024,capGap:.04
});

export function keihanCarSeatSpans(train,center=0,seating=true){
 if(!Number.isFinite(train?.carLength)||train.carLength<=0||!Array.isArray(train.doorOffsets)||!train.doorOffsets.every(Number.isFinite)||!Number.isFinite(center))return [];
 const edges=[-train.carLength/2,...train.doorOffsets.flatMap(v=>[v-KEIHAN_SEATING.vestibuleHalf,v+KEIHAN_SEATING.vestibuleHalf]),train.carLength/2],spans=[];
 for(let i=0;i<edges.length-1;i+=2){
  const lo=edges[i],hi=edges[i+1],span=hi-lo,mid=(lo+hi)/2,count=seating&&span>1?Math.max(1,Math.floor((span-.30)/.46)):0,pitch=count?(span-.30)/count:0;
  const seats=Array.from({length:count},(_,k)=>center+lo+.15+pitch*(k+.5));spans.push({lo,hi,span,mid,count,pitch,seats});
 }
 return spans;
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
