// The broad, lifted eave at Ichinomine has no projecting gable. The two
// lower shrines have a slatted gable and deeper rafters above their plaques.
// references/real_photos_upper_trail/10, 11, 12 and Aerial Current 12:36–13:59.
const umber=0x544139,cedar=0x795640,cut=0xb79672,shadow=0x382e29;
const zinc=0x525457,edge=0x99908a;

function eave({face,box},{summit,h,px,pz}){
 const w=summit?3.36:2.85,d=summit?2.49:2.225;
 const rise=summit?.93:1.17;
 const ridge=h+rise+.49;
 const hip=summit?.985:.38;
 const span=t=>w-hip*(1-t);
 const kick=summit?.389:.271;
 const point=(x,t,dy=0)=>[x,ridge-rise*(1.44*Math.abs(t)-.44*t*t)+kick*(Math.abs(x)/w)**4+dy,d*t];
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const t=i/5,u=(i+1)/5;
   const a=span(t),b=span(u);
   const g=(x,z,dy)=>point(x,z*side,dy);
   for(let j=0;j<8;j++){
    const l=j/4-1,r=l+.25;
    face([g(l*a,t),g(r*a,t),g(r*b,u),g(l*b,u)],i%2?zinc:0x5b5c60);
    face([g(l*a,t,-.17),g(r*a,t,-.17),g(r*b,u,-.17),g(l*b,u,-.17)],i%2?shadow:umber);
   }
   for(const s of [-1,1]){
    face([g(s*a,t),g(s*b,u),g(s*b,u,-.17),g(s*a,t,-.17)],umber);
   }
  }
  // Three stepped fascia strips, with separate rafter ends below.
  const end=(x,y,z)=>{const p=point(x,side,y);p[2]+=side*z;return p;};
  for(let i=0;i<14;i++){
   const l=w*(i/7-1),r=w*((i+1)/7-1);
   for(const [top,bottom,offset,tint] of [[.015,-.027,.02,edge],[-.027,-.118,.02,cedar],[-.118,-.196,.02,umber]]){
    face([end(l,top,offset),end(r,top,offset),end(r,bottom,offset),end(l,bottom,offset)],tint);
   }
   face([end(l,.015,.02),end(r,.015,.02),end(r,.006,-.05),end(l,.006,-.05)],edge);
   face([end(l,-.196,.02),end(r,-.196,.02),end(r,-.17,-.017),end(l,-.17,-.017)],shadow);
  }
  const n=summit?21:19;
  for(let i=0;i<n;i++){
   const x=(2*i+1-n)*(w-.13)/n;
   const p=(sign,t,y)=>point(x+sign*.054,t*side,y);
   const A=(sign,y)=>p(sign,.97,y),B=(sign,y)=>p(sign,.56,y);
   face([A(-1,-.155),A(1,-.155),A(1,-.282),A(-1,-.282)],cut);
   face([A(-1,-.282),A(1,-.282),B(1,-.282),B(-1,-.282)],cedar);
   for(const sign of [-1,1])face([A(sign,-.158),A(sign,-.282),B(sign,-.282),B(sign,-.158)],umber);
  }
  box(0,h+.08,pz*side,px*2+.68,.25,.26,umber);
  box(0,h+.27,pz*side,px*2+.92,.143,.34,cedar);
  box(0,h+.405,pz*side,px*2+1.05,.16,.29,shadow);
  box(side*px,h+.13,0,.28,.23,pz*2+.67,cedar);
  // Recess the attic above the plaques so all three characters show.
  box(0,h+.514,pz*side,px*2+.76,.139,.243,0x9d7951);
  for(const sign of [-1,1]){
   const x=sign*px,z=side*pz;
   box(x,h-.149,z,.39,.216,.38,cedar);
   box(x,h-.244,z,.45,.071,.43,0x977053);
   box(x,h+.33,z+side*.26,.28,.195,.74,umber);
   box(x,h+.325,z+side*.63,.211,.15,.028,cut);
   box(x,h+.542,z+side*.201,.346,.295,.42,shadow);
  }
 }
 // A rounded ridge tile and raised end caps span just the ridge, not the eave.
 const l=span(0);
 box(0,h+.563,0,px*2+.35,.084,pz*2+.113,shadow);
 box(0,ridge+.075,0,l*2+.14,.202,.34,0x4a4946);
 box(0,ridge+.195,0,l*2+.24,.048,.345,edge);
 for(const side of [-1,1]){
  box(side*l,ridge+.07,0,.171,.352,.446,0x686666);
  box(side*l,ridge+.267,0,.193,.055,.468,edge);
 }
}

function gable({face,box},h){
 const w=1.61,z=2.339,base=h+.478;
 const rise=x=>.908*(1-Math.abs(x)/w)**1.58;
 const g=(x,y,d=0)=>[x,base+rise(x)+y,z+d];
 for(let j=0;j<16;j++){
  const l=w*(j/8-1),r=w*((j+1)/8-1);
  face([g(l,.09),g(r,.09),g(r,.09,-1.08),g(l,.09,-1.08)],zinc);
  face([g(l,-.105),g(r,-.105),g(r,-.105,-.497),g(l,-.105,-.497)],shadow);
  face([g(l,.09),g(r,.09),g(r,-.105),g(l,-.105)],umber);
  face([g(l,.103,.014),g(r,.103,.014),g(r,.072,.014),g(l,.072,.014)],edge);
  face([g(l,-.027,.009),g(r,-.027,.009),g(r,-.065,.009),g(l,-.065,.009)],0x92694b);
  const basePoint=x=>[x,base-.10,z-.169];
  face([basePoint(l),basePoint(r),g(r,-.056,-.169),g(l,-.056,-.169)],shadow);
 }
 box(0,base-.09,z-.16,3.21,.115,.18,cedar);
 for(let j=-9;j<=9;j++){
  const x=j*.121,y=rise(x)-.032;
  face([[x-.027,base-.042,z-.081],[x+.027,base-.042,z-.081],[x+.027,base+y,z-.081],[x-.027,base+y,z-.081]],j%2?cut:0xa37c59);
 }
 box(0,base+.33,z-.043,.161,.748,.07,cedar);
 box(0,base+.954,z-.345,.116,.137,.85,zinc);
}

export function peakCanopy(panels,spec){
 eave(panels,spec);
 if(!spec.summit)gable(panels,spec.h);
 peakPosts(panels,spec);
}

function peakPosts({box,face},{h,px,pz}){
 for(const side of [-1,1]){
  for(const s of [-1,1]){
   const x=side*px,z=s*pz;
   box(x,.099,z,.406,.198,.406,0x888275);
   box(x,.218,z,.374,.066,.374,0xb2ab99);
   box(x,(h+.144)*.5,z,.298,h-.321,.298,0x735640);
   box(x,.344,z,.311,.191,.311,0x50413a);
   for(let i=-1;i<=1;i++){
    const dx=x+i*.076;
    face([[dx-.003,.458,z+.151],[dx+.003,.458,z+.151],[dx+.002,h-.23,z+.151],[dx-.002,h-.23,z+.151]],i?0x886a53:0x61442d);
   }
  }
  // The slatted bamboo blind is suspended behind the offerings.
  box(0,h-.619,-.827,px*2,.124,.153,umber);
  for(let i=0;i<5;i++)box(side*(i+.5)*px/5,h-.841,-.793,.018,.414,.031,0x544239);
  for(let j=0;j<5;j++){
   const x=side*(j+.5)*px/5,a=x-px/10+.008,b=x+px/10-.008;
   face([[a,h-1.03,-.816],[b,h-1.03,-.816],[b,h-.648,-.816],[a,h-.648,-.816]],j%2?0x9d794b:0xb18a54);
  }
 }
 box(0,h-1.035,-.816,px*2,.055,.053,cedar);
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
