import {axis,incline,inclineLevel} from './kyoto-okazaki-profile.mjs';
import {inclineApproach} from './kyoto-okazaki-access.mjs';
import {footway,stoneSteps} from './kyoto-okazaki-stone.mjs';
import {deck} from './kyoto-okazaki-canal.mjs';
import {frame} from './kyoto-okazaki-timber.mjs';
import {canopy} from './kyoto-okazaki-gardens.mjs';
import {railEdge} from './kyoto-okazaki-inlay.mjs';

const steel='#686660',rust='#764632';
function track(p,o,start,end,full){
 const {ground}=o,trees=[];
 const count=Math.ceil((end-start)/3.722);
 const edge=(s,t)=>Math.min(s,incline.d-t*incline.dx/incline.dz);
 const pt=(s,t,h=0)=>{
  const u=edge(s,t),[x,z]=incline.at(u,t);
  return [x,inclineLevel(u)+h,z];
 };
 for(let i=0;i<count;i++){
  const a=start+(end-start)*i/count,b=start+(end-start)*(i+1)/count;
  for(const j of [-1,1]){
   const t=j*railEdge;
   p.quad(pt(a,0,-.056),pt(a,t,-.056),pt(b,t,-.056),pt(b,0,-.056),'#e0d5be','railBed');
   const upper=s=>{
    const u=pt(s,t);
    return [u[0],ground(u[0],u[2])+.047,u[2]];
   };
   p.quad(pt(a,t,-.315),pt(b,t,-.315),upper(b),upper(a),'#ada898','granite',.543,.949);
   p.beam(upper(a),upper(b),.126,'#9c988b');
   for(const k of [-1,1]){
    const r=1.849*j+1.214*k;
    p.beam(pt(a,r),pt(b,r),.068,rust,4);
    p.beam(pt(a,r,.042),pt(b,r,.042),.043,steel);
   }
   const ties=full?5:2;
   for(let n=0;n<ties;n++){
    const s=a+(b-a)*(n+.5)/ties,l=1.849*j-1.548,r=l+3.096;
    p.quad(pt(s-.113,l,-.011),pt(s-.113,r,-.011),pt(s+.113,r,-.011),pt(s+.113,l,-.011),
     '#a99079','grain');
   }
   if(i%2===0&&a>=35&&a<incline.d-6){
    const [x,z]=incline.at(a,t+j*.674),y=ground(x,z),r=3.116+.437*Math.sin(x);
    trees.push([x,z,r,y,y+r+1.94,Math.round(z*61),true]);
   }
  }
 }
 return canopy(p,o,trees,full,'Keage trackside '+start);
}

function head(p,o){
 const {plan,ground}=o;
 deck(p,plan.bridges[16],ground);
 for(const line of plan.climbs){
  const h=(x,z)=>inclineApproach(line,line.s(x,z),ground);
  const steps=line.id===267446911||line.id===267446899||line.id===267446896;
  if(steps)stoneSteps(p,line,h,2.414,Math.ceil(line.d/1.099));
  else footway(p,line,h,1.119,'paver','#bab29e');
  if(line.id===267446912)continue;
  for(const side of [-1,1]){
   const n=Math.ceil(line.d/2.146);
   const point=(i,h)=>{
    const s=line.d*i/n,[x,z]=line.at(s,side*1.122);
    return [x,inclineApproach(line,s,ground)+h,z];
   };
   for(let i=0;i<n;i++){
    p.quad(point(i,-3.981),point(i+1,-3.981),point(i+1,-.031),point(i,-.031),'#aaa692','granite');
    if(i===0||i===n-1)continue;
    p.beam(point(i,-.061),point(i,.908),.052,'#49453c');
    p.beam(point(i,.899),point(i+1,.899),.041,'#4c493f',5);
   }
  }
 }
 // Close the outside corners where adjacent landings change direction.
 for(const k of [0,1,2,3,4,5,9,10]){
  const leg=plan.climbs[k],h=inclineApproach(leg,0,ground);
  p.box(leg.x,h-.123,leg.z,2.091,.149,2.094,'#b5aba1',leg.yaw);
 }
 const q=frame(p,incline.x,0,incline.z,incline.yaw);
 for(const s of [-1,1]){
  q.box(11.447,inclineLevel(11.447)+1.939,s*5.263,.423,4.556,.818,'#7c7669');
  q.box(29.651,inclineLevel(29.651)+1.839,s*5.263,.451,4.417,.811,'#7c7669');
 }
 q.box(10.431,49.923,0,.291,.923,10.342,'#685344');
 q.panel(10.271,49.961,0,2.477,.774,'keage','#f9f4de',-Math.PI/2);
}

function works(p,{ground}){
 for(const [x,z,l,h]of [[1479.61,-4724.49,36.772,8.844],[1406.33,-4780.89,48.612,11.302]]){
  const q=frame(p,x,ground(x,z),z,.531);
  q.box(0,h/2-1.93,0,18.121,h+4.131,l,'#8f6654');
  q.box(0,h,0,18.793,.786,l+.861,'#5a5a55');
  const n=Math.ceil(l/4.126);
  for(const j of [-1,1])for(let i=0;i<n;i++){
   const v=l*((i+.5)/n-.5);
   for(let y=-3;y<h-.63;y+=1.673)q.panel(j*9.079,y,v,l/n,1.678,'brick','#fff5db',j*Math.PI/2);
   q.panel(j*9.103,h*.527,v,l/n*.682,h*.661,'sash','#e5daba',j*Math.PI/2);
   q.box(j*9.174,h*.883,v,.514,.286,l/n*.774,'#d4c4a8');
  }
 }
}

function lane(p,o){
 const {ground,plan}=o;
 for(let i=1;i<plan.street.length;i++){
  const leg=axis(...plan.street[i-1],...plan.street[i]);
  const a=leg.at(0,-2.528),b=leg.at(leg.d,-2.528);
  footway(p,axis(...a,...b),(x,z)=>ground(x,z)+.101,.846);
 }
}

export function keageSite(o){
 const sections=[
  ['Incline foot',1408,-4945,31,33,97,p=>head(p,o)],
  ['Power stations',1446,-4759,68,44,128,p=>works(p,o)],
  ['Nanzenji-dōri',1578,-4905,152,27,73,p=>lane(p,o)]
 ];
 for(let i=0;i<3;i++){
  const a=i?120*i:-5.017,b=i===2?incline.d+3.53:120*(i+1),[x,z]=incline.at((a+b)*.5);
  sections.push(['Incline '+i,x,z,42,62,141,(p,full)=>track(p,o,a,b,full),62]);
 }
 return sections;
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
