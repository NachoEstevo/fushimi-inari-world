// Keep a light bound to its lamp when the distance ranking changes. For a
// genuinely new lamp, dim the old one first, then change position at zero.
// No allocation per frame. A teleport or time preset starts at the correct
// positions immediately. A walking camera sees a 2 x 180 ms changeover.
export function createRouteLightPool(lights,emitters,gains){
  const active=new Int32Array(3).fill(-1),pending=new Int32Array(3).fill(-1);
  const used=new Uint8Array(3),target=new Float64Array(3);
  let lastX=Infinity,lastY=Infinity,lastZ=Infinity;
  function reset(){
    lastX=Infinity;
    for(const light of lights)light.intensity=0;
    active.fill(-1);pending.fill(-1);target.fill(0);
  }
  function place(slot,index){
    active[slot]=index;
    if(index>=0)lights[slot].position.fromArray(emitters[index]);
  }
  function assign(position,nearest,distances,power){
    const snap=(position.x-lastX)**2+(position.y-lastY)**2+(position.z-lastZ)**2>64;
    lastX=position.x;lastY=position.y;lastZ=position.z;
    used.fill(0);
    for(let i=0;i<3;i++){
      let slot=snap?i:active.indexOf(nearest[i]);
      if(slot<0||used[slot]||nearest[i]<0){
        for(slot=0;slot<3;slot++)if(!used[slot]&&(snap||active[slot]<0||!nearest.includes(active[slot])))break;
      }
      used[slot]=1;
      const index=nearest[i];
      pending[slot]=index;
      target[slot]=index<0?0:power*gains[index]*Math.max(0,Math.min(1,(625-distances[i])/225));
      if(snap){
        place(slot,index);lights[slot].intensity=target[slot];
      }
    }
  }
  function fade(dt,power){
    for(let i=0;i<3;i++){
      const light=lights[i],index=active[i];
      if(index!==pending[i]){
        light.intensity=Math.max(0,light.intensity-dt*power*(gains[index]??1)/.18);
        if(light.intensity===0)place(i,pending[i]);
      }else if(light.intensity!==target[i]){
        const step=dt*power*(gains[index]??1)/.18;
        light.intensity+=Math.max(-step,Math.min(step,target[i]-light.intensity));
      }
    }
  }
  return {reset,assign,fade};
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
