import {horikawaPlan} from './kyoto-horikawa-access.mjs';

const steel='#769485',trim='#a4bca4',dark='#475e58',walk='#bfbaa8',stripe='#f1cf66';
const lamp='#f7f4d9',base='#989b97';

// Metal stringers and the sheltered side of the pale green footbridge.
// The walking support follows the pitch line half a riser above the toe.
function floor(p,s){
 const {h,d,r,steps,treads}=s;
 // Lap coincident cut edges by a few millimetres. Otherwise independently
 // rounded float vertices can leave narrow light leaks across a landing.
 const at=(u,v,y)=>s.at(u<.001?-.004:u>d-.001?d+.004:u,v,y);
 const depth=steps?.299:.583;
 let before=s.h0;
 for(const [start,end,y] of treads){
  p.quad(at(start,r,y),at(start,-r,y),at(end,-r,y),at(end,r,y),walk);
  if(Math.abs(before-y)>.002){
   p.quad(at(start,r,before),at(start,-r,before),at(start,-r,y),at(start,r,y),'#bec5bc','room',.54,1.13);
   if(before===s.h0||y===s.h1||Math.abs(y-(s.h0+s.h1)*.5)<.102)
    p.quad(at(start,r-.119,y+.009),at(start,-r+.119,y+.009),
    at(start+.041,-r+.119,y+.009),at(start+.041,r-.119,y+.009),stripe);
  }
  before=y;
 }
 const n=Math.ceil(d/4.42);
 if(!steps)for(let j=0;j<n;j++){
  const a=d*j/n,b=d*(j+1)/n;
  p.quad(at(a,r,h(a)),at(a,-r,h(a)),at(b,-r,h(b)),at(b,r,h(b)),walk,'paving');
 }
 for(const [a,b] of slopes(s)){
  const low=h(a)-depth,high=h(b)-depth;
  p.quad(at(a,r,low),at(a,-r,low),at(b,-r,high),at(b,r,high),dark);
  const lip=steps?.091:.012;
  for(const v of [-r,r]){
   p.quad(at(a,v,low),at(b,v,high),at(b,v,h(b)+lip),at(a,v,h(a)+lip),steel,'paper',.61,1);
   if(!steps)p.quad(at(a,v,low),at(b,v,high),at(b,v*1.077,high),at(a,v*1.077,low),trim);
  }
 }
}

function slopes(s){
 const {steps,cut0,cut1,d,treads}=s;
 if(steps!==38){
  const points=[0];
  if(cut0>.408)points.push(cut0);
  if(cut1>.408)points.push(d-cut1);
  return [...points,d].slice(1).map((u,i)=>[points[i],u]);
 }
 const [a,b]=treads[20];
 return [[0,cut0],[cut0,a],[a,b],[b,d-cut1],[d-cut1,d]];
}

// Rail openings are cut by the neighbouring walks, including the split
// middle landings. A handrail must not cross a continuing staircase.
function boundary(s,at,others){
 const [x,y,z]=at;
 for(const b of others){
  if(b===s)continue;
  const u=x-b.a[0],v=z-b.a[1],t=u*b.dx+v*b.dz;
  if(t<-.14||t>b.d+.14||Math.abs(b.h(t)-y)>.774)continue;
  if(Math.abs(u*b.dz-v*b.dx)<b.r+.122)return false;
 }
 return true;
}

function balustrade(p,s,a,b,v){
 const {at,h}=s;
 const x=h(a),z=h(b);
 const trimLine=(lo,hi,c)=>p.quad(at(a,v,x+lo),at(b,v,z+lo),at(b,v,z+hi),at(a,v,x+hi),c);
 trimLine(.391,.456,dark);
 trimLine(.968,1.063,trim);
 p.quad(at(a,v,x+1.063),at(b,v,z+1.063),at(b,v*.907,z+1.063),at(a,v*.907,x+1.063),trim);
 const n=Math.ceil((b-a)/1.61);
 for(let i=0;i<=n;i++){
  const u=a+(b-a)*i/n,y=x+(z-x)*i/n;
  p.quad(at(u-.042,v,y-.013),at(u+.042,v,y-.013),at(u+.042,v,y+1.013),at(u-.042,v,y+1.013),steel);
 }
}

function railings(p,s,sections){
 const {r,d,h,at}=s;
 for(const v of [-r+.022,r-.022]){
  for(const [a,b] of slopes(s)){
   const n=Math.max(1,Math.ceil((b-a)/.21));
   let start;
   for(let i=0;i<=n;i++){
    const u=a+(b-a)*i/n,mid=u+(b-a)/n*.5;
    const active=i<n&&!(h(0)<30&&mid<Math.max(.461,s.cut0))&&boundary(s,at(mid,v,h(mid)),sections);
    if(active)start??=u;
    if(!active&&start!==undefined){
     if(u-start>.135)balustrade(p,s,start,u,v);
     start=undefined;
    }
   }
  }
 }
}

// A straight cut at the ends of two strips leaves the outside corner of
// a turn open. Bridge that wedge at the shared landing elevation. There
// is no exposed wedge at the three-way splits.
function turns(p,sections){
 const ends=new Map();
 for(const s of sections)for(const dir of [-1,1]){
  const [x,z]=dir>0?s.a:s.b,y=dir>0?s.h0:s.h1;
  if(y<30)continue;
  const key=x+','+z;
  if(!ends.has(key))ends.set(key,[]);
  ends.get(key).push({x,y,z,dx:s.dx*dir,dz:s.dz*dir,r:s.r});
 }
 for(const legs of ends.values()){
  if(legs.length!==2)continue;
  const [a,b]=legs,{x,y,z}=a;
  const turn=a.dx*b.dz-a.dz*b.dx,side=Math.sign(turn);
  if(Math.abs(turn)<.012)continue;
  const mid=Math.atan2(-a.dz-b.dz,-a.dx-b.dx);
  const r=Math.min(a.r,b.r);
  const left=[x+side*a.dz*a.r,y,z-side*a.dx*a.r];
  const right=[x-side*b.dz*b.r,y,z+side*b.dx*b.r];
  const tip=[x+Math.cos(mid)*r,y,z+Math.sin(mid)*r];
  const at=([x,y,z],h)=>[x,y+h,z];
  p.quad([x,y-.011,z],left,tip,right,walk);
  for(const [u,v]of [[left,tip],[tip,right]]){
   p.quad(at(u,-.294),at(v,-.294),v,u,steel);
   if(Math.abs(turn)>.54)p.quad(at(u,.975),at(v,.975),at(v,1.062),at(u,1.062),trim);
  }
 }
}

function support(p,ground,[x,z],h){
 const y=ground(x,z);
 p.beam([x,y-.171,z],[x,h-.201,z],.307,steel,4);
 p.box(x,y+.233,z,.604,.676,.604,base);
 p.box(x,h-.613,z,1.231,.322,1.231,steel);
}

export function drawHorikawa(p,ground,source){
 const plan=horikawaPlan(source,ground);
 if(!plan)return;
 const {sections,posts}=plan;
 for(const s of sections){
  if(!s.steps&&s.h0<30)continue;
  floor(p,s);
  railings(p,s,sections);
 }
 turns(p,sections);
 for(const [pt,h]of posts)support(p,ground,pt,h);
 for(const j of [1,2,3]){
  const {d,h,r,at}=sections[j];
  for(const side of [-1,1]){
   const s=d*(side<0?.275:.725);
   const u=side*(r-.083),y=h(s);
   p.beam(at(s,u,y),at(s,u,y+3.776),.061,dark,4);
   p.beam(at(s,u,y+3.708),at(s,.38*u,y+3.783),.044,dark,3);
   p.quad(at(s-.185,.566*u,y+3.711),at(s+.185,.566*u,y+3.711),
    at(s+.185,.188*u,y+3.783),at(s-.185,.188*u,y+3.783),steel);
   const t=.368*u;
   p.quad(at(s-.164,t+.17,y+3.704),at(s+.164,t+.17,y+3.704),
    at(s+.164,t-.17,y+3.704),at(s-.164,t-.17,y+3.704),lamp);
  }
 }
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
