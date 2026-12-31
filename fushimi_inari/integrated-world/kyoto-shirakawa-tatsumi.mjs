import {nearRow} from './kyoto-shirakawa-current.mjs';

// At the fork of Shinbashi and Shirakawa-minami the small sanctuary
// faces east, with a granite gate and a vermilion tamagaki on two sides.
// https://www.gion.or.jp/around/辰巳大明神
const granite='#c5c3b9',slate='#464542',red='#aa361c',vermilion='#d74b27';
const post='#533126',brass='#b88e49',paper='#fff2dd';
const x=159.885,z=-4293.532;
const lerp=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t);

function stoneGate(p,at){
 for(const sign of [-1,1]){
  const u=1.077*sign;
  p.beam(at(u,.11,0),at(u,.314,0),.229,'#8e8c83',8,true);
  p.beam(at(u,.269,0),at(u*.913,2.591,0),.137,granite,10);
  p.beam(at(u*.913,2.499,0),at(u*.913,2.642,0),.182,slate,8,true);
 }
 p.box(x,at(0,2.123,0)[1],z,.147,.151,2.987,granite);
 for(const s of [-1,1]){
  const t=1.13*s;
  p.box(x,at(0,2.216,0)[1],z-t,.138,.053,.337,'#918e80');
 }
 for(let i=0;i<8;i++){
  const v=i*.424-1.696,w=v+.424;
  const pt=(q,h,d)=>at(q,h+.129*(q/1.696)**2,d);
  function band(h,d,y,a,color){
   p.quad(pt(v,h,d),pt(w,h,d),pt(w,y,a),pt(v,y,a),color,'grit');
  }
  band(2.62,.118,2.62,-.118,'#969388');
  for(const s of [-1,1]){
   band(2.62,.118*s,2.743,.158*s,granite);
   band(2.743,.184*s,2.873,.197*s,'#b6b4a8');
  }
  band(2.873,.197,2.873,-.197,granite);
  if(i===0||i===7){
   const u=i?v+.424:v;
   p.quad(pt(u,2.62,-.118),pt(u,2.62,.118),pt(u,2.873,.197),pt(u,2.873,-.197),slate);
  }
 }
 p.box(x,at(0,2.388,0)[1],z,.186,.592,.329,granite);
 const center=at(0,2.372,.097);
 p.panel(...center,.211,.552,'plaque',paper,Math.PI*.5);
 // A shallow hanging rope with five cut-paper streamers.
 const rope=u=>at(u,1.924+.154*u*u,.048);
 for(let j=0;j<12;j++){
  const q=j/6-1,r=q+1/6;
  p.beam(rope(q),rope(r),.033,'#c79d61',6);
 }
 for(let i=-2;i<=2;i++){
  const [x,y,z]=rope(i*.383);
  for(let k=0;k<4;k++){
   const tip=(a,h)=>[x+.023*k,y-(k+h)*.061,z+(k%2?.042:0)+a];
   p.quad(tip(-.031,0),tip(.031,0),tip(.039,1),tip(-.03,1),paper);
  }
 }
}

function roof(p,at,rise){
 const tilt=(v,h,s)=>at(s*(1.735+.136*v),rise+h+.143*(1-v)**2,-3.04+v*1.418);
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const u=i/6,v=(i+1)/6,h=q=>.492*(1-q)**1.47;
   const a=tilt(u,h(u),-1),b=tilt(u,h(u),1),c=tilt(v,h(v),1),d=tilt(v,h(v),-1);
   if(side<0)p.quad(a,b,c,d,'#c4c8c5','tile');
   const q=tilt(v,h(v),side),r=tilt(u,h(u),side);
   p.beam(q,r,.069,slate,5);
  }
  p.beam(at(1.794*side,rise+.515,-3.031),at(1.797*side,rise-.394,-4.817),.077,post,4);
 }
 for(let k=0;k<35;k++){
  const u=k*.107-1.819;
  const r=u/1.871;
  const end=tilt(1,.003,r),back=tilt(.62,.092,r);
  p.beam(end,back,.057,slate,6,true);
  if(k%2===0)p.beam(at(u*.81,rise-.48,-2.811),at(u,rise-.103,-1.631),.069,red,4);
 }
 p.box(x-1.643,at(0,rise-.092,0)[1],z,.192,.163,3.805,post);
 p.box(x-3.044,at(0,rise+.64,0)[1],z,.272,.168,3.856,slate);
 p.quad(at(-1.721,rise+.565,-3.03),at(1.721,rise+.565,-3.03),
  at(1.719,rise-.218,-4.928),at(-1.719,rise-.218,-4.928),'#acafac','tile');
}

// Approaching from Shinbashi, the first face in view is the back of
// the small honden. The two roofs overlap above the line of the lintel.
function sanctuary(p,at){
 const rear=-7.82,front=-3.816;
 const cap=(q,s,i)=>at(s*(q*2.249),3.599-.815*q+.104*q*q,i);
 for(const side of [-1,1]){
  const face=(d,a,h)=>at(d*side,h,a);
  for(let j=0;j<3;j++){
   const a=rear+j*1.478,b=a+1.478;
   p.quad(face(1.834,a,.465),face(1.834,b,.465),face(1.834,b,2.884),face(1.834,a,2.884),
    '#ac6950','wood',.58,.94);
   p.quad(face(1.85,a+.084,1.348),face(1.85,b-.084,1.348),face(1.85,b-.084,2.417),face(1.85,a+.084,2.417),
    '#c5a279','slat');
   p.beam(face(1.873,a,.41),face(1.873,a,2.852),.105,red,4);
  }
  for(const [h,d]of [[.54,post],[1.269,red],[2.476,red],[2.802,post]]){
   p.beam(face(1.861,rear-.081,h),face(1.861,-3.318,h),.094,d,4,true);
   p.beam(face(0,rear-.052,h),face(1.896,rear-.052,h),.089,d,4);
  }
  for(let j=0;j<3;j++){
   const a=rear-.456+j*1.49,b=a+1.49;
   p.quad(cap(1,side,a),cap(1,side,b),cap(0,side,b),cap(0,side,a),'#aeb5b7','tile',.94,1);
   p.quad(cap(1,side,a),cap(1,side,b),face(2.21,b,2.757),face(2.21,a,2.757),slate);
   for(let k=0;k<6;k++){
    const v=a+k*.248;
    p.beam(face(1.799,v,2.713),face(2.19,v,2.788),.054,post,4);
   }
  }
  p.beam(cap(1,side,rear-.47),cap(0,side,rear-.47),.093,slate,6,true);
  p.tri(face(2.161,rear,2.81),face(0,rear,2.81),face(0,rear,3.552),'#f3e6ce');
  p.quad(face(0,rear,.442),face(1.836,rear,.442),face(1.836,rear,2.852),face(0,rear,2.852),'#b57c54','wood',.72,.91);
  p.quad(face(.138,rear-.026,1.28),face(1.717,rear-.026,1.28),face(1.717,rear-.026,2.449),
   face(.138,rear-.026,2.449),'#dbb395','slat');
 }
 p.beam(at(0,3.61,front),at(0,3.61,rear-.625),.146,slate,6,true);
 p.beam(at(0,.427,rear-.079),at(0,3.541,rear-.079),.116,red,4);
}

function votive(p,at,u,v,y){
 const pt=(q,a,r)=>at(u+r*Math.sin(a*Math.PI/4),y+q,v+r*Math.cos(a*Math.PI/4));
 const color='#f9d1a1';
 for(let i=0;i<8;i++){
  for(const sign of [-1,1]){
   const a=.198*sign,b=.263*sign;
   p.quad(pt(a,i,.176),pt(a,i+1,.176),pt(b,i+1,.108),pt(b,i,.108),color,'glow');
  }
  p.quad(pt(-.198,i,.176),pt(-.198,i+1,.176),pt(.198,i+1,.176),pt(.198,i,.176),color,'glow');
 }
 for(const sign of [-1,1]){
  p.beam(at(u,y+.264*sign,v),at(u,y+.304*sign,v),.124,post,8,true);
 }
 p.panel(...at(u,y,v+.178),.261,.394,'lamp',paper,Math.PI*.5);
}

function altar(p,at){
 const box=(u,y,v,w,h,d,ink)=>p.box(...at(u,y,v),d,h,w,ink);
 const face=(u,y,v,w,h,tile,ink=paper)=>p.panel(...at(u,y,v),w,h,tile,ink,Math.PI*.5);
 box(0,.246,-4.82,4.122,.472,6.124,'#7d796f');
 box(0,1.648,-5.579,3.643,2.346,4.382,post);
 sanctuary(p,at);
 face(0,1.479,-3.38,3.594,1.925,'slat');
 for(let i=-2;i<=2;i++)box(i*.847,1.548,-3.35,.128,2.231,.241,vermilion);
 box(0,.608,-2.967,3.679,.423,1.067,'#8a4529');
 for(let i=0;i<4;i++)box(0,1.094+i*.064,-2.816,3.53,.058,.131,post);
 for(const s of [-1,1]){
  box(s*1.497,1.332,-2.146,.207,2.487,.207,red);
  box(s*1.497,.315,-2.146,.334,.378,.334,granite);
  box(s*1.497,2.382,-2.036,.493,.232,.392,vermilion);
  p.beam(at(s*.964,2.504,-2.138),at(s*.964,1.895,-2.019),.021,slate,5);
  votive(p,at,s*.964,-2.012,1.683);
  face(s*1.511,1.331,-2.035,.171,1.136,'plaque');
 }
 box(0,2.483,-2.097,3.488,.268,.251,red);
 face(0,2.468,-1.943,1.049,.363,'shrineGate');
 p.beam(at(0,2.291,-2.031),at(0,1.113,-1.491),.042,'#bd976d',6);
 p.beam(at(0,1.113,-1.491),at(0,1.006,-1.459),.089,brass,8,true);
 box(0,.753,-1.437,1.119,.592,.684,post);
 face(0,.758,-1.078,1.082,.523,'slat');
 for(let i=-3;i<=3;i++)box(i*.146,1.054,-1.429,.061,.081,.706,'#975733');
 for(let i=0;i<3;i++)box(0,.156+i*.063,-.164-i*.346,1.838,.186,.378,granite);
 roof(p,at,2.842);
}

function fence(p,a,b){
 const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/1.851);
 for(let j=0;j<n;j++){
  const q=lerp(a,b,j/n),r=lerp(a,b,(j+1)/n);
  const lift=(v,h)=>[v[0],v[1]+h,v[2]];
  p.quad(lift(q,.206),lift(r,.206),lift(r,1.26),lift(q,1.26),'#fbe9dc','fence',.61,1);
  p.beam(lift(q,.06),lift(r,.06),.187,slate,4);
  p.beam(lift(q,1.281),lift(r,1.281),.077,red,4);
  for(const t of [0,.5]){
   const u=lerp(q,r,t);
   p.beam(lift(u,.031),lift(u,1.39),.094,vermilion,4,true);
   p.beam(lift(u,1.354),lift(u,1.418),.102,slate,4,true);
  }
 }
}

export function tatsumi(p,plan,rows,ground){
 const y=ground(x,z),at=(u,h,v)=>[x+v,y+h,z-u];
 const base=plan.shrine.map(([u,v])=>[u,ground(u,v)+.07,v]);
 for(const i of [0,3,4])fence(p,base[i],base[(i+1)%base.length]);
 for(const s of [-1,1]){
  fence(p,at(s*1.271,.061,.066),at(s*1.689,.061,.061));
  const u=s*1.464;
  p.box(...at(u,1.417,.168),.15,2.731,.177,vermilion);
  p.box(...at(u,2.768,.168),.22,.128,.244,slate);
  p.panel(...at(u,1.971,.255),.185,.972,'shrine',paper,Math.PI/2);
 }
 stoneGate(p,at);altar(p,at);
 // The poetry marker is on the north bank just west of the bridge.
 const q=nearRow(rows,136.4,-4274.38);
 const a=q.l[0]-.205,b=q.l[1]-.784,h=ground(a,b);
 p.box(a,h+.19,b,1.483,.396,.721,slate,-.29);
 p.box(a,h+.812,b,1.156,1.192,.39,'#85837d',-.29);
 for(const s of [-1,1])p.panel(a-.061*s,h+.844,b+.205*s,1.113,1.054,'verse',paper,(s<0?Math.PI:0)-.29);
 p.beam([a-.582,h+1.408,b-.174],[a+.582,h+1.408,b+.174],.061,'#605e57',4,true);
 const near=nearRow(rows,170.75,-4281.6),far=nearRow(rows,175.61,-4287.66);
 fence(p,[near.l[0],near.y+1.147,near.l[1]-.52],[far.l[0]-.24,far.y+1.147,far.l[1]-.52]);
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
