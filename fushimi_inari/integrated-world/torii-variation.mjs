// Stable replacement cohorts, not per-frame randomness. These are artistic
// variations informed by references; no individual gate is claimed surveyed.
function noise(seed,index){
  let n=Math.imul(seed^index,1597334677);
  n=Math.imul(n^(n>>>16),2246822507);
  return ((n^(n>>>13))>>>0)/4294967296;
}
export function toriiVariation(seed,index,wear=.38){
  const cohort=noise(seed,Math.floor(index/9)+900);
  return {
    weathered:noise(seed,index*7)<Math.max(.12,Math.min(.72,wear+(cohort-.5)*.3)),
    width:.98+noise(seed,index*7+1)*.04,
    height:.965+noise(seed,index*7+2)*.07,
    depth:.94+noise(seed,index*7+3)*.12,
    yaw:(noise(seed,index*7+4)-.5)*.012,
    tint:.88+noise(seed,index*7+5)*.12,
    pigment:noise(seed,index*7+6),
  };
}
export function spacedGateStations(length,{spacing=.57,minimum=.43,margin=.65,seed=91}={}){
  if(!Number.isFinite(length)||length<=margin*2)return [];
  if(!(minimum>0&&spacing>=minimum&&margin>=0))throw new RangeError('Invalid torii spacing');
  const stations=[];
  for(let d=margin,i=0;d<length-margin;i++){
    stations.push(d);
    // Small construction/replacement groups with occasional breathing room.
    d+=Math.max(minimum,spacing*(.82+noise(seed,i)*.36))+(i%17===16?.25:0);
  }
  return stations;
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
