import {clamp} from './kyoto-gojo-kamo-profile.mjs';

// A flight has a walking surface, a centreline and mitered outer edges.
// The two Kamo districts use different elevations along the floodplain.
export function bankFlight(line,{east,lo=0,hi=0,r=1.193,ramp=false,low,landing}){
  const end=line.length-1-hi;
  const toe=line[lo],head=line[end],spans=[];
  let run=0;
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(u-x,v-z);
   const dx=(u-x)/d,dz=(v-z)/d;
   const start=run;
   if(i>lo&&i<=end)run+=d;
   spans.push({x,z,u,v,d,dx,dz,start,stop:run});
  }
  const x0=Math.min(...line.map(p=>p[0]))-r,x1=Math.max(...line.map(p=>p[0]))+r;
  const z0=Math.min(...line.map(p=>p[1]))-r,z1=Math.max(...line.map(p=>p[1]))+r;
  function turn(a,b){
   if(!a||!b)return 0;
   return (a.dx*b.dz-a.dz*b.dx)/Math.max(.39,1+a.dx*b.dx+a.dz*b.dz);
  }
  for(const [i,q] of spans.entries()){
   q.begin=turn(spans[i-1],q);q.end=-turn(q,spans[i+1]);
  }
  const pad=landing??Math.min(.83,run*.105);
  function height(ground,s){
   const y=low(toe[1],east);
   return y+(ground(...head)+.09-y)*clamp((s-pad)/(run-2*pad));
  }
  return {low,east,line,toe,head,run,pad,r,spans,height,x0,x1,z0,z1,ramp};
}

export function stairHeight(stair,x,z,ground){
 let best=Infinity,along;
 for(const q of stair.spans){
  const dx=x-q.x,dz=z-q.z,w=q.dx*dz-q.dz*dx;
  if(Math.abs(w)>stair.r-.184)continue;
  const span=q.d+(q.end-q.begin)*w;
  if(span<.04)continue;
  const k=(dx*q.dx+dz*q.dz-q.begin*w)/span;
  const s=clamp(k);
  const dist=w*w+((k-s)*span)**2;
  if(dist<best){best=dist;along=q.start+s*(q.stop-q.start);}
  if(k>=0&&k<=1)return stair.height(ground,q.start+k*(q.stop-q.start));
 }
 if(best<(stair.r-.201)**2)return stair.height(ground,along);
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
