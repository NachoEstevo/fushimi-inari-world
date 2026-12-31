import {roof,rail} from './kyoto-honganji-timber.mjs';

export const dark='#392922',oak='#76523b',deep='#503a2c',end='#aa8464',copper='#697264';
export const stone='#b7b3a8',paper='#fff4de',accent='#d3b478',tile='#4a4b49';

// Batch plumb woodwork in the local frame of each surveyed frontage.
// Curved roofs and parapet profiles are shared with Higashi Hongan-ji.
export function frame(p,x,y,z,yaw){
 const a=Math.cos(yaw),b=Math.sin(yaw);
 const at=(u,h,v)=>[x+u*a+v*b,y+h,z+v*a-u*b];
 return {
  at,
  box:(u,h,v,w,d,l,t,r=0)=>p.box(...at(u,h,v),w,d,l,t,yaw+r),
  panel:(u,h,v,w,d,t,ink,r=0)=>p.panel(...at(u,h,v),w,d,t,ink,yaw+r),
  quad:(a,b,c,d,...args)=>p.quad(at(...a),at(...b),at(...c),at(...d),...args),
  tri:(a,b,c,...args)=>p.tri(at(...a),at(...b),at(...c),...args),
  beam:(a,b,...args)=>p.beam(at(...a),at(...b),...args)
 };
}

// Infer horizontal extent from the eaves, including asymmetric entry
// porches. Positive local X faces out of the selected edge.
export function footprint(plan,id,i,j){
 const ring=plan.outlines.get(id);
 const [x,z]=ring[i],[u,v]=ring[j];
 const a=Math.atan2(v-z,u-x);
 const n=Math.sin(a),k=Math.cos(a);
 const project=([s,t])=>(s-x)*k+(t-z)*n;
 const depth=([s,t])=>(t-z)*k-(s-x)*n;
 const across=ring.map(project),back=ring.map(depth);
 const l=Math.min(...across),r=Math.max(...across),f=Math.max(...back),b=Math.min(...back);
 const w=r-l,d=f-b,mid=(r+l)/2,h=(b+f)/2;
 const side=h<=0?1:-1;
 return {x:x+k*mid-n*h,z:z+n*mid+k*h,yaw:-a-Math.PI*.5*side,w,d};
}
export function lotFrame(p,plan,id,i,j,ground,lift=.099){
 const site=footprint(plan,id,i,j);
 const {x,z,yaw}=site,y=ground(x,z)+lift;
 return {...site,y,q:frame(p,x,y,z,yaw)};
}
export function pillar(q,x,z,b,h,r,rich=false){
 q.box(x,b+.122,z,r*2.78,.251,r*2.78,stone);
 q.beam([x,b+.211,z],[x,b+h,z],r,oak,rich?10:6);
 q.beam([x,b+.214,z],[x,b+r+.318,z],r*1.063,dark,rich?10:6);
 if(rich){
  q.beam([x,b+.216,z],[x,b+.275,z],r*1.116,copper,10);
  q.beam([x,b+r+.302,z],[x,b+r+.344,z],r*1.079,'#9e8254',10);
  q.box(x,b+h-.262,z,r*2.81,.196,r*2.97,deep);
 }
 q.box(x,b+h-.067,z,r*3.133,.233,r*3.138,oak);
}

export function bracket(q,x,y,z,r,dir=1,layers=3){
 for(let i=0;i<layers;i++){
  const a=dir*(i+.49)*r,h=y+i*r*.646;
  q.box(x+a,h,z,2.171*r,r*.469,.78*r,i%2?oak:deep);
  q.box(x+a+.547*r*dir,h+r*.298,z,.6*r,.331*r,(i*.66+1.613)*r,end);
  q.box(x+a+.842*r*dir,h-.074*r,z,.426*r,.334*r,.441*r,oak);
 }
}

export function spandrel(q,x,y,z,w,h,side=1){
 const n=Math.max(1,Math.ceil(w/4.339));
 for(let i=0;i<n;i++){
  q.panel(x,y,z+w*((i+.5)/n-.5),w/n,h,'bracket','#bda47f',side*Math.PI/2);
 }
}
export function sign(q,x,y,z,w,h,label,side=1){
 q.box(x,y,z,.078,h+.118,w+.127,dark);
 q.panel(x+.049*side,y,z,w,h,label,paper,side*Math.PI/2);
 for(const s of [-1,1]){
  q.box(x+.041*side,y+(h*.5+.041)*s,z,.055,.035,w+.128,accent);
 }
}
export function cornice(q,x,y,z,w,d,rise,full=false){
 roof(q,x,y,z,w,d,rise,full);
 const n=Math.max(3,Math.round(w/4.27)),curl=Math.min(1.71,d*.063);
 const point=(x,t,drop)=>[x,y+curl*Math.abs(t)**3-drop,z+t*w*.5];
 for(const side of [-1,1]){
  for(let i=0;i<n;i++){
   const a=2*i/n-1,b=2*(i+1)/n-1,g=Math.min(.49,.016*d+.12);
   const at=(t,h)=>point(x+side*d*.498,t,h);
   q.quad(at(a,g+.173),at(b,g+.173),at(b,g),at(a,g),'#9f7352','grain',.45,.93);
  }
 }
}

export function rowRail(q,x,y,z,w,full=false){
 if(full){rail(q,x,y,z,w);return;}
 for(const h of [.32,.819])q.box(x,y+h,z,.114,.121,w,oak);
 for(const s of [-1,1])q.box(x,y+.453,z+w*s*.459,.131,.966,.13,deep);
}
export function paperLamp(q,x,y,z,r=.19){
 q.beam([x,y-.296,z],[x,y+.296,z],r,'#e7c590',8);
 for(const a of [-1,1]){
  q.beam([x,y+.292*a,z],[x,y+.376*a,z],r*.991,dark,8,true);
  q.panel(x+a*(r+.007),y,z,r*1.898,.17,'lamp',paper,a*Math.PI/2);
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
