import {shopFrame} from './kyoto-shop-wares.mjs';
import {westCurbs,walkZ} from './kyoto-kawaramachi-plan.mjs';

const metal='#47494a',trim='#756f5e',roof='#a79886',gold='#c8a87a',light='#ffe9bd',stripe='#d7b347';
const keepOpen=[-529,-507,-499.85,-443.35,-417.82,-351.35,-341.05,-272.54,-208.98,-202.06,-183.34];
const between=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const place=(point,ground,t=0)=>[point[0],ground(...point)+t,point[1]];

// The pavement and public canopy share mitered ends including the four
// diagonal corners. Emit one weather polygon per run between two bends.
export function pavementRows(block,cover,ground){
 const strips=[];
 for(const row of westCurbs){
  const {side,line,points}=row,inner=row.edge(-2.555),rail=row.edge(1.902);
  for(const [i,q]of row.segments.entries()){
   const n=Math.max(1,Math.round(q.length/7.18));
   const corners=[inner[i],inner[i+1],points[i+1],points[i]].map(pt=>place(pt,ground));
   const y=corners.map(a=>a[1]);
   cover.push({id:'shijo-west-'+side+'-'+q.x,floor:Math.min(...y)-.24,roofY:Math.max(...y)+4.61,points:corners});
   for(let j=0;j<n;j++){
    const section=a=>[between(a[i],a[i+1],j/n),between(a[i],a[i+1],(j+1)/n)];
    const [a,b]=section(inner),[c,d]=section(points);
    const [x,z]=between(c,d,.5),[u,v]=between(...section(rail),.5);
    const post=q.length>=4.17&&!keepOpen.some(k=>Math.abs(u-k)<2.35)&&v> -4106.32&&v< -4052.03;
    if(post)block(u,v,.22,.225);
    strips.push({x,z,side,a,b,c,d,u,v,post,length:q.length/n,angle:Math.atan2(-q.dz,q.dx)});
   }
  }
 }
 return strips;
}

export function drawPavement(p,ground,strip,full){
 const {a,b,c,d,u,v,angle,post,side,length}=strip;
 const at=(r,t,s)=>place(between(...(r?[b,d]:[a,c]),t),ground,s);
 const band=(t,h,q,k,color,key='paper',lower=.84,upper=1)=>
  p.quad(at(0,t,h),at(1,t,h),at(1,q,k),at(0,q,k),color,key,lower,upper);
 band(0,.151,.951,.151,'#e0d9c5','tiles',.693,1.091);
 band(.951,.148,1,.148,'#aba79e');
 band(1,.148,1,.018,trim);
 band(.568,.163,.634,.163,stripe);
 const dark=side>0?'#665644':'#50433b';
 band(0,4.607,1,4.254,roof,'sky',.77,.595);
 band(1,4.268,1,3.948,dark);
 band(1,3.948,.863,3.948,metal);
 band(.864,3.947,.864,4.316,dark);
 band(1.003,4.084,1.003,4.131,gold);
 band(.322,4.317,.37,4.317,light,'lamp');
 if(full){
  for(let j=0;j<3;j++){
   const t=.576+j*.021;
   band(t,.168,t+.004,.168,'#f7d46d');
  }
  band(.701,4.125,.776,4.125,trim);
  band(.72,4.119,.759,4.119,light,'lamp');
  for(const t of [.268,.368]){
   band(t,4.287,t+.015,4.287,dark);
   band(t,4.287,t,4.532,trim);
  }
  if(length>2.7){
   const w=.097/length;
   p.quad(at(0,.001,4.525),at(0,.884,4.223),
    place(between(between(a,c,.884),between(b,d,.884),w),ground,4.223),place(between(a,b,w),ground,4.525),metal);
  }
 }
 if(!post)return;
 const f=shopFrame(p,{x:u,z:v,a:angle+(side>0?0:Math.PI)},ground(u,v));
 f.box(0,2.045,0,.189,4.165,.217,dark);
 if(!full)return;
 f.box(0,.352,0,.287,.566,.311,metal);
 f.box(0,2.242,0,.198,.048,.232,gold);
 f.box(0,3.93,.408,.211,.157,1.492,dark);
 f.shaft([0,2.947,0],[0,3.891,.996],.085,trim,4);
 f.shelf(0,3.835,.817,.162,.483,light,'lamp');
}

export const shelters=[
 {x:-450.41,s:-1,w:16.3},{x:-400.6,s:-1,w:11.5},
 {x:-466.78,s:1,w:10.76},{x:-382.15,s:1,w:13.46}
];

export function prepareShelter({x,s,w},block,cover,ground){
 const z=walkZ(x,s)-s*3.72,a=(s>0?0:Math.PI)+.0367,y=ground(x,z)+.154;
 const cs=Math.cos(a),sn=Math.sin(a);
 const at=(u,v)=>[x+cs*u+sn*v,y,z+cs*v-sn*u];
 const posts=[-.482,0,.482].map(t=>at(w*t,.746));
 for(const [u,,v]of posts)block(u,v,.144,.158);
 for(const t of [-.228,.228]){
  const [u,,v]=at(t*w,.473);block(u,v,Math.min(3.46,w*.35),.548);
 }
 const [u,,v]=at(w*.38,.427);
 block(u,v,.391,.23);
 cover.push({id:'shijo-bus-'+x,floor:y-.21,roofY:y+2.92,
  points:[at(-w/2,-.98),at(w/2,-.98),at(w/2,.98),at(-w/2,.98)]});
 return {x,z,y,a,w};
}

export function busStop(p,stop,full){
 const {w,y}=stop;
 const f=shopFrame(p,stop,y);
 const {face,shelf,jamb,panel,box}=f;
 shelf(0,2.791,0,w,1.945,'#afc5c2','panes');
 for(const d of [-1,1]){
  face(0,2.734,d*.974,w,.159,'#5a6a69');
  jamb(w/2*d,2.731,0,.155,1.948,'#6a736f');
 }
 for(const q of [-.482,0,.482]){
  box(w*q,1.36,.746,.149,2.91,.136,'#466055');
  if(full)box(w*q,2.641,0,.145,.1,1.853,metal);
 }
 for(const d of [-1,1]){
  const width=Math.min(3.46,w*.35),x=d*w*.228;
  shelf(x,.447,.473,width,.549,'#9e7651');
  face(x,.397,.749,width,.112,trim);
  face(x,.397,.196,width,.115,trim);
  face(x,.665,.754,width,.245,'#9e7651');
  for(const j of [-1,1])jamb(x+j*width*.371,.26,.477,.629,.455,metal);
  if(full){
   for(const t of [-.28,0,.28])box(x+t*width,.475,.447,.042,.05,.468,metal);
   shelf(x,2.683,-.354,w*.391,.216,'#eff4df','lamp');
  }
 }
 box(w*.38,1.206,.427,.082,2.493,.096,metal);
 panel(w*.38,1.367,.485,.472,.659,'brochure');
 panel(w*.38,2.051,.496,1.031,.43,'bus');
 p.panel(...f.pt(w*.38,2.051,.362),1.031,.43,'bus','#fff',stop.a+Math.PI);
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
