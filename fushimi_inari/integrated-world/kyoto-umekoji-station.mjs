import {shopFrame} from './kyoto-shop-wares.mjs';

const site={x:-2684.1,z:-2341.02,a:.092};
const white='#e9e8df',concrete='#c0bfb4',metal='#59676b',dark='#354249';
const bronze='#a58059',navy='#225788',amber='#e8bf58';

// The two side platforms straddle the existing double-track San'in viaduct.
// Survey way 806686431 encloses the south end and the ground-level gates.
export function nishiStation(p,plan,ground){
 const y=ground(site.x,site.z);
 const f=shopFrame(p,site,y),{box,pt,face,panel}=f;
 box(.18,4.716,-27.66,21.894,.533,55.2,concrete);
 box(.16,4.128,-.185,22.098,.823,.881,white);
 box(-.02,3.604,1.359,21.932,.281,3.658,white);
 box(2.874,1.846,-2.28,15.416,4.261,4.476,concrete);
 for(let i=0;i<6;i++){
  const u=-3.542+i*2.528;
  face(u,1.864,.043,2.474,3.502,'#c1cacc','pane');
  box(u-1.236,1.797,.067,.138,3.717,.144,metal);
  f.shelf(u-4.1,3.457,1.744,1.653,.132,'#fff2c1','lamp');
 }
 box(.17,4.413,.396,22.17,.122,.206,navy);
 box(-4.65,4.101,3.083,8.597,1.707,.238,navy);
 panel(-4.65,4.092,3.228,8.049,1.582,'station');
 for(const u of [-9.51,-8.167,-5.859,-4.527]){
  box(u,.536,-2.809,.294,1.051,1.874,concrete);
  box(u,1.091,-2.795,.326,.183,1.953,navy);
  box(u,1.201,-2.056,.199,.05,.278,'#6ad3a8');
  face(u,.713,-1.861,.207,.174,'#9acd75','lamp');
 }
 for(let j=0;j<4;j++)f.shelf(-7.04,.108,-1.266-j*3.81,.331,3.809,amber,'slat');
 f.shelf(.591,.117,-7.359,14.5,.332,amber,'slat');
 box(.198,2.624,-14.849,21.368,5.819,.677,'#797f7d');
 for(let i=0;i<7;i++)face(-8.91+i*2.988,2.036,-14.453,2.946,3.914,concrete,'pane');
 for(const s of [-1,1]){
  const u=s<0?-10.331:10.898;
  for(let j=0;j<8;j++){
   const v=3.487-j*7.294;
   box(u,2.461,v-3.98,.493,5.487,.583,concrete);
   if(j>=2)f.jamb(u,2.512,v-7.47,5.833,7.348,concrete,'tile');
   f.jamb(u+s*.116,5.821,v-7.469,2.199,7.349,white,'slat');
  }
  const c=s<0?-7.754:8.03;
  box(c,5.866,-.73,5.909,2.449,1.44,white);
  box(c,7.713,-1.097,5.755,1.351,1.999,metal);
  face(c,7.832,-.041,5.358,.889,'#d2d7d3','pane');
  for(let j=0;j<10;j++){
   box(c-2.431+j*.54,6.69,.133,.139,3.623,.47,j%3?bronze:'#c49c6e');
  }
 }
 for(const id of [806684599,806684600])platform(p,plan.rail.find(w=>w.id==='way/'+id),id===806684599?-1:1,ground);
 // Transition piers at the two gaps on the park approach. The walkway
 // turns between them towards the tram stop and the historic museum.
 for(const [x,z] of [[-2673.68,-2292.61],[-2660.06,-2257.06]]){
  const q=shopFrame(p,{x,z,a:.347},ground(x,z));
  q.box(0,2.24,0,1.587,5.087,1.715,concrete);
  q.box(0,4.729,0,7.593,.78,1.591,concrete);
  q.box(0,.349,0,1.831,.934,1.92,'#858b86');
 }
}

function platform(p,way,s,ground){
 const edge=way.points;
 const [x,,z]=edge[s<0?2:6],[u,,v]=edge[s<0?1:0];
 const d=Math.hypot(u-x,v-z),dx=(u-x)/d,dz=(v-z)/d;
 const n=Math.ceil(d/8.76);
 for(let i=0;i<n;i++){
  const a=i*d/n,b=(i+1)*d/n,w=i<10?6.313:2.447;
  const point=(l,k,h)=>{
   const q=x+l*dx-dz*k*s,r=z+l*dz+dx*k*s;
   return [q,ground(q,r)+h,r];
  };
  const strip=(k,h,j,t,c,tile='paper')=>p.quad(point(a,k,h),point(b,k,h),point(b,j,t),point(a,j,t),c,tile);
  strip(0,7.16,w,7.16,concrete);
  strip(.39,7.19,.74,7.19,amber,'slat');
  strip(0,7.16,0,5.122,concrete);
  strip(w,5.056,w,7.512,concrete);
  strip(w,7.512,w,9.797,white,'slat');
  strip(w,9.797,w,10.947,'#c2c7c0','pane');
  strip(w,10.947,w,11.296,white);
  strip(w+.22,11.296,-1.819,11.201,white,'slat');
  strip(-1.819,11.201,-1.819,10.94,metal);
  p.beam(point(a,w-.592,7.137),point(a,w-.592,11.248),.152,metal,4);
  p.beam(point(a,w-.592,10.13),point(a,-.2,11.148),.105,metal,4);
  if(i%3===0)p.panel(...point(a+3.12,w-.101,8.91),2.161,.51,'station','#fff',s<0?1.667:-1.474);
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
