import {gateLevel,gateAngle,sanmon} from './kyoto-chionin-access.mjs';
import {frame,lotFrame,cornice,bracket,spandrel,sign,pillar,rowRail,
 dark,oak,deep,end,stone,paper,accent,tile,copper} from './kyoto-chionin-timber.mjs';

// The three open passages occupy the central bays. The two side stair
// towers bring the gate to about 50 m overall. The upper hall is closed.
// https://www.chion-in.or.jp/en/highlight/building/sanmon.php
const axis=[-13.3,-8.081,-2.775,2.775,8.081,13.3];

function wing(q,s,full){
 const a=20.891*s;
 q.box(-.63,.091,a,7.961,1.29,9.247,'#837966');
 q.box(-.63,3.138,a,7.336,5.913,8.814,deep);
 for(const dir of [-1,1]){
  const x=-.63+3.71*dir,t=dir*Math.PI*.5;
  q.panel(x,3.185,a,8.774,5.903,'door','#b49882',t);
  q.panel(-.63,3.118,a+dir*4.442,7.19,5.762,'door','#c3a18a',dir<0?Math.PI:0);
  q.box(x,5.844,a,.37,.347,9.312,oak);
  if(!full)continue;
  for(const v of [-4.25,0,4.25]){
   q.box(x,3.39,a+v,.288,6.211,.292,oak);
   bracket(q,x,5.985,a+v,.482,dir,2);
  }
  for(const v of [-1,1]){
   q.box(x+.191*dir,3.028,a+v*1.832,.092,4.89,.099,deep);
   q.box(x+.239*dir,2.56,a+v*.103,.071,.548,.061,copper);
  }
 }
 q.box(-.63,6.53,a,8.568,1.258,9.245,dark);
 cornice(q,-.63,6.997,a,11.32,10.61,2.273,false);
}

function openDoors(q,full){
 for(const s of [-1,1]){
  // Leaves fold into the two side passages. The middle opening is kept
  // clear all the way from the lower flight to the foot of Otokozaka.
  for(const k of [2.78,8.079]){
   const v=(k+(k<5?-.372:.372))*s;
   q.box(-2.66,3.365,v,5.341,6.409,.283,deep);
   q.panel(-2.66,3.37,v+s*.148,5.253,6.318,'door',paper,s>0?0:Math.PI);
   q.panel(-2.66,3.37,v-s*.148,5.253,6.318,'door',paper,s>0?Math.PI:0);
   if(!full)continue;
   for(let i=0;i<4;i++)q.box(-2.679,1.011+i*1.313,v,5.328,.168,.411,dark);
   q.beam([-4.753,1.841,v],[-4.753,1.841,v-.313*s],.151,accent,8,true);
  }
  for(const d of [-1,1]){
   const x=5.893*d,v=s*10.711;
   q.box(x,3.207,v,.493,6.841,5.183,dark);
   q.panel(x+.261*d,3.637,v,4.85,5.585,'lattice','#b4a08e',d*Math.PI/2);
   q.panel(x-.261*d,3.637,v,4.85,5.585,'lattice','#938572',-d*Math.PI/2);
   q.box(x,.652,v,.876,.872,5.28,deep);
   q.box(x,5.898,v,.806,.326,5.28,oak);
   q.panel(x+.414*d,5.899,v,4.899,.324,'frieze','#bfb1a3',d*Math.PI/2);
  }
  q.box(.037,3.292,13.196*s,12.139,6.68,.288,dark);
  q.panel(.03,3.524,13.371*s,11.924,5.763,'lattice','#c3b7ac',s<0?Math.PI:0);
  for(const d of [-1,1])pillar(q,d*1.934,s*8.093,.024,6.583,.389);
 }
}

function gallery(q,full){
 q.box(0,10.873,0,18.416,.627,28.848,deep);
 q.box(0,13.779,0,11.478,5.91,23.798,dark);
 for(const side of [-1,1]){
  const x=8.916*side,yaw=side*Math.PI/2;
  rowRail(q,x,11.211,0,28.486,full);
  spandrel(q,x*.982,10.619,0,28.458,.524,side);
  q.box(0,11.642,14.167*side,17.978,.088,.127,oak);
  q.box(0,12.033,14.167*side,17.978,.124,.127,oak);
  for(let i=-3;i<=3;i++)q.box(2.932*i,11.71,14.167*side,.144,1.042,.157,deep);
  for(let i=-2;i<=2;i++){
   const z=i*4.723;
   q.panel(5.774*side,13.314,z,4.711,3.943,'lattice','#d6c7ae',yaw);
   if(full){
    q.box(5.98*side,14.482,z,.404,.282,4.579,deep);
    q.panel(6.201*side,14.474,z,4.64,.281,'frieze',paper,yaw);
   }
  }
  for(let i=-2.5;i<=2.5;i++){
   const z=i*4.691;
   q.box(5.871*side,13.669,z,.358,5.234,.367,oak);
   if(full)bracket(q,5.888*side,15.22,z,.577,side,3);
  }
  q.box(6.041*side,15.764,0,1.017,.897,24.414,deep);
  spandrel(q,6.577*side,15.842,0,24.297,1.087,side);
  q.box(7.34*side,16.319,0,1.133,.562,27.328,oak);
  for(const x of [-3.864,0,3.864]){
   q.panel(x,13.633,11.93*side,3.877,4.762,'lattice','#cbbb9a',side<0?Math.PI:0);
   q.panel(x,15.849,12.363*side,3.879,1.061,'bracket','#af987c',side<0?Math.PI:0);
  }
 }
 sign(q,-6.302,13.097,0,5.182,1.821,'seal',-1);
 cornice(q,0,16.984,0,37.86,23.54,6.483,full);
}

export function mainGate(p,full){
 const [x,z]=sanmon,q=frame(p,x,gateLevel,z,gateAngle);
 openDoors(q,full);
 for(const s of [-1,1]){
  wing(q,s,full);
  for(const v of axis){
   pillar(q,5.931*s,v,0,6.834,.486,full);
   if(full)bracket(q,5.961*s,6.806,v,.707,s,3);
   else q.box(6.212*s,7.619,v,2.527,1.66,1.197,oak);
   if(s>0)q.box(0,6.48,v,13.729,.694,.555,deep);
  }
  q.box(5.986*s,6.597,0,.898,.733,28.761,oak);
  q.box(6.672*s,7.371,0,1.394,1.046,29.384,deep);
  spandrel(q,7.383*s,7.496,0,29.353,1.092,s);
  q.box(7.992*s,8.329,0,1.559,.574,31.992,oak);
  q.panel(7.689*s,6.688,0,27.86,.314,'frieze','#d8c6ab',s*Math.PI/2);
  // A coffered soffit is seen from the centre walk in both directions.
  for(let i=-2;i<=2;i++){
   const a=(i-.5)*5.351,b=a+5.351;
   q.quad([0,7.119,a],[0,7.119,b],[6*s,7.119,b],[6*s,7.119,a],'#b59672','soffit');
  }
 }
 q.box(0,7.278,0,14.664,.274,27.621,dark);
 for(let i=-3;i<=3;i++)q.box(i*1.549,6.831,0,.293,.591,26.722,oak);
 if(full)for(let i=-6;i<=6;i++)q.box(0,6.951,i*2.161,12.833,.389,.122,end);
 cornice(q,0,8.945,0,37.682,24.375,3.685,full);
 gallery(q,full);
}

function smallGate(p,plan,ground,id,i,j,h){
 const {q,w,d}=lotFrame(p,plan,id,i,j,ground);
 for(const s of [-1,1]){
  q.box(0,1.694,s*w*.343,d*.684,h-.159,.162,deep);
  for(const t of [-1,1]){
   q.panel(0,h*.468,s*(w*.343+t*.09),d*.681,h-.362,'door','#e6d6b4',s*t>0?0:Math.PI);
   pillar(q,d*.288*t,w*.34*s,-.164,h+.206,.199,true);
   bracket(q,d*.288*t,h-.06,w*.34*s,.426,t,2);
  }
  q.box(s*d*.282,h-.167,0,.372,.368,w*.878,oak);
  q.box(s*d*.289,h+.285,0,.741,.59,w*.832,deep);
  spandrel(q,s*(d*.289+.386),h+.263,0,w*.818,.56,s);
 }
 cornice(q,0,h+.88,0,w+.21,d+.481,h*.394,false);
 return q;
}

export function southGate(p,plan,ground){
 const q=smallGate(p,plan,ground,88108403,2,4,3.64);
 sign(q,2.396,3.897,0,1.651,.528,'gate');
}
export function upperGate(p,plan,ground){
 smallGate(p,plan,ground,429300322,2,3,2.989);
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
