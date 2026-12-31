import {clamp,nanzenGate,incline,inclineLevel,okazakiPlan} from './kyoto-okazaki-profile.mjs';

const cache=new WeakMap();
export function okazakiTerrain(terrain){
 if(cache.has(terrain))return cache.get(terrain);
 const {step,cols,xmin,zmin}=terrain,heights=terrain.heights.slice();
 const alter=(x0,x1,z0,z1,adapt)=>{
  for(let x=x0;x<=x1;x+=step)for(let z=z0;z<=z1;z+=step){
   const i=(z-zmin)/step*cols+(x-xmin)/step;
   heights[i]=Math.round(adapt(x,z,heights[i])*1000)/1000;
  }
 };
 // Bench the broad gate and the ceremonial court. The terrace and
 // flights are added to this grade by the same function used for walking.
 alter(810,970,-5540,-5330,(x,z,y)=>{
  const k=clamp(Math.min((x-810)/24,(970-x)/24,(z+5540)/32,(-5330-z)/23));
  const base=49.962+.938*clamp((-5390-z)/100);
  return y+(base-y)*k;
 });
 alter(1760,1850,-4960,-4870,(x,z,y)=>{
  const u=nanzenGate.s(x,z),v=Math.abs(nanzenGate.t(x,z));
  const k=clamp(Math.min((x-1760)/19,(1850-x)/16,(45-v)/19));
  const h=61.417+.052*clamp((u-19.3)/16)*16-.043*clamp(-u/25)*25;
  return y+(h-y)*k;
 });
 const out={...terrain,heights};
 cache.set(terrain,out);
 return out;
}

export function heianFloor(x,z,ground){
 const gate=x>875&&x<908?clamp(Math.min((-5366.582-z)/2.079,(z+5385.411)/2.078))*.859:0;
 const terrace=.442*clamp((-5442.484-z)/1.011);
 return ground(x,z)+.114+gate+terrace;
}

export function nanzenFloor(x,z,ground){
 const u=nanzenGate.s(x,z);
 const rise=.598*clamp(Math.min((u+1.853)/1.853,(21.438-u)/2.151));
 const low=clamp(Math.min((-u-15.17)/6.727,(u+42)/11));
 return ground(x,z)+.115+rise-low*.616;
}

// The first two sectors meet at x=324 in the holding basin. There is
// no step in the water or in the cut below it at that district seam.
export function canalY(x,z){
 if(z>-4982.92&&x<900){
  const mouth=43.609+Math.max(0,x-680)*.003339;
  return mouth+clamp((z+4982.92)/360.92)*(42.227918-mouth);
 }
 const first=40.423+Math.min(346,x-324)*.0048;
 const bend=1.526*clamp((z+5392.79)/396.1);
 return first+bend+Math.max(0,x-680)*.003339;
}

export function okazakiGrade(source,ground){
 const plan=okazakiPlan(source);
 return (x,z)=>{
  const h=ground(x,z);
  if(x>1640||z< -5500)return h;
  // Cut the DEM below the water and the railway trench. The adjacent
  // dry faces return to the uncut height via the block's paving batch.
  const port=Math.min((z+5493)/14,(-5358-z)/14,(412-x)/14);
  const west=Math.min((z+5434)/14,(-5351-z)/14,(721-x)/14,(x-343)/14);
  const arm=Math.min((x-637)/14,(723-x)/14,(z+5428)/14,(-4955-z)/14);
  const pool=Math.min((x-648)/14,(1448-x)/14,(z+(x<1070?5041:5081))/14,((x>1353?-4904:-4951)-z)/14);
  let cut=clamp(Math.max(port,west,arm,pool))*3.71;
  if(z>=-4993&&x>=665&&x<=908){
   const r=plan.channelDistance(x,z);
   cut=Math.max(cut,1.927*clamp((23-r)/7));
  }
  if(x>1367&&z> -5000){
   const s=incline.s(x,z),t=Math.abs(incline.t(x,z));
   const k=clamp(Math.min((s+58)/14,(33-t)/14));
   cut=Math.max(cut,k*Math.max(2.487,h-inclineLevel(s)+1.422));
  }
  return h-cut;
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
