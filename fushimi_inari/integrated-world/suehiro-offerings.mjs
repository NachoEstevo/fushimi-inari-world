import {turnedBands} from './peak-worship.mjs';
import {shide} from './mountain-landmarks-geometry.mjs';

// The chipped tablet beside the last flight and the small sheltered
// vermilion front seen behind it are visible from below in this series.
// https://hayabusa8823.hatenablog.com/entry/2021/04/16/173000
export function sevenShrinesStone({face,box,letter},base){
 const x=-1.931,v=10.167;
 const p=(u,h,d=0)=>[x+u,base+h,v+d];
 const ring=[[-.514,.142],[.534,.142],[.547,.369],[.489,1.295],[.417,1.449],
  [.221,1.527],[.014,1.734],[-.156,1.796],[-.394,1.64],[-.468,1.492],[-.445,1.23],[-.537,.878]];
 box(x,base+.088,v+.153,1.221,.197,.629,0x96917e);
 for(const [i,a] of ring.entries()){
  const b=ring[(i+1)%ring.length],tone=i%3?0xa99d88:0xaea18c;
  face([p(...a),p(...b),p(...b,.329),p(...a,.329)],tone,.851);
  face([p(...a),p(...b),p(.031,1.173)],tone);
  face([p(...a,.329),p(...b,.329),p(.031,1.173,.329)],tone);
 }
 const label=(u,y)=>p(u,y,-.009);
 letter('seven',[label(-.371,.266),label(.371,.266),label(.371,1.453),label(-.371,1.453)]);
 const crack=[[-.329,1.036],[-.231,1.096],[-.067,.927],[.141,.876],[.25,.798],[.329,.773]];
 for(let i=1;i<crack.length;i++){
  const [u,h]=crack[i-1],[a,b]=crack[i];
  face([p(u,h,-.031),p(a,b,-.031),p(a,b+.009,-.028),p(u,h+.012,-.028)],0x635649);
  face([p(u,h,-.031),p(a,b,-.031),p(a,b-.012,-.012),p(u,h-.015,-.012)],0xe2d4b5);
 }
}

function sakaki(face,x,y,z,s){
 const p=(u,h,v)=>[x+u*s,y+h*s,z+v*s];
 for(const side of [-1,1]){
  const u=side*.113;
  face([p(-.012,.04,0),p(.012,.04,0),p(u+.008,.58,.024),p(u-.008,.58,.024)],0x594634);
  for(let i=0;i<8;i++){
   const a=2.51*i+side,b=.215+i*.05,l=u*(b-.04)/.54;
   const dx=Math.sin(a),dz=Math.cos(a);
   const bud=p(l,b,0),tip=p(l+.121*dx,b+.115,.137*dz);
   const pt=t=>p(l+.063*dx+.047*t*dz,b+.08,.071*dz-.037*t*dx);
   face([bud,pt(-1),tip,pt(1)],i%2?0x578042:0x427146);
  }
 }
}

export function votiveFront(d,x,y,z,s){
 const {face,box}=d;
 const p=(u,h,v)=>[x+u*s,y+h*s,z+v*s];
 const block=(u,h,v,w,t,r,c)=>box(...p(u,h,v),w*s,t*s,r*s,c);
 const red=0xc13821,shade=0x7b241c,gold=0xd6a35d,brass=0xa07948;
 const black=0x38312b,wood=0x846547,tile=0x44413a;
 // A closed votive cabinet under a small gabled shelter. The back and
 // internal fittings cannot be seen from the trail and are inferred.
 block(0,1.387,-.094,1.043,1.278,.372,shade);
 block(0,1.345,-.298,.911,.983,.074,red);
 for(const t of [.799,1.062,1.779,1.9])block(0,t,-.357,1.144,.071,.076,red);
 for(const k of [-1,1]){
  block(k*.513,1.371,-.331,.106,1.28,.123,red);
  block(k*.503,.85,-.34,.124,.169,.132,black);
  block(k*.216,1.449,-.339,.349,.492,.024,0x3d2119);
  for(let i=0;i<5;i++)block(k*(.077+i*.07),1.455,-.362,.026,.497,.037,red);
  for(let i=0;i<3;i++)block(k*.219,1.27+i*.179,-.369,.409,.026,.029,shade);
  block(k*.039,1.148,-.383,.052,.113,.05,brass);
  block(k*.039,1.148,-.416,.038,.043,.034,gold);
  block(k*.608,1.803,-.288,.211,.117,.314,shade);
  block(k*.621,1.928,-.297,.273,.119,.446,red);
 }
 for(const k of [-1,1]){
  const point=(u,t,v)=>p(k*u,2.361-.411*u+t,v);
  face([point(0,0,-.59),point(.834,0,-.59),point(.834,0,.45),point(0,0,.45)],tile);
  face([point(0,-.079,-.59),point(.834,-.079,-.59),point(.834,-.079,.45),point(0,-.079,.45)],wood);
  face([point(0,-.08,-.59),point(.834,-.08,-.59),point(.834,0,-.59),point(0,0,-.59)],black);
  face([point(.834,-.08,-.59),point(.834,-.08,.45),point(.834,0,.45),point(.834,0,-.59)],black);
  for(let i=0;i<=6;i++){
   const u=.074+.117*i;
   block(k*u,2.264-.411*u,-.394,.051,.061,.266,wood);
  }
 }
 face([p(-.622,2.017,-.284),p(.622,2.017,-.284),p(0,2.282,-.284)],red);
 block(0,2.36,-.058,.134,.113,1.143,black);
 block(0,1.88,-.418,.214,.284,.067,0x503729);
 for(const k of [-1,1]){
  block(.093*k,1.88,-.456,.012,.26,.014,gold);
  block(0,1.88+.125*k,-.456,.186,.012,.014,brass);
 }
 // Each paper fold turns in depth. Reuse the shide profile from the
 // mountain shrines and append both triangles to the opaque stone batch.
 const strip={sheet(vertices,color){
  for(let i=0;i<18;i+=9)face([vertices.slice(i,i+3),vertices.slice(i+3,i+6),vertices.slice(i+6,i+9)],color);
 }};
 const cord=(u,h)=>p(u,1.698+.47*u*u+h,-.468);
 for(let i=0;i<16;i++){
  const u=(i-8)*.072,w=u+.072;
  face([cord(u,-.021),cord(w,-.021),cord(w,.022),cord(u,.022)],i%2?brass:0xe1b569);
 }
 for(const u of [-.409,-.205,0,.205,.409])shide(strip,...cord(u-.018,0),.265*s,0xf5f0df);
 for(const k of [-1,1]){
  const [u,h,v]=p(k*.42,.772,-.41);
  turnedBands(face,u,v,[[h,.064*s,brass],[h+.043*s,.051*s,black],[h+.246*s,.071*s,gold],
   [h+.27*s,.077*s,shade],[h+.27*s,0]],8);
  sakaki(face,u,h+.209*s,v,s);
 }
 block(0,.727,-.628,.33,.179,.224,wood);
 block(0,.824,-.638,.421,.029,.284,0xd39962);
 block(0,.724,-.744,.055,.058,.024,black);
 for(const k of [-1,1]){
  const [u,h,v]=p(k*.091,.841,-.631);
  turnedBands(face,u,v,[[h,.041*s,0xe1d9bf],[h+.042*s,.073*s,0xf9f4e7],[h+.059*s,.066*s,0xfff9e3],[h+.109*s,0]],8);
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
