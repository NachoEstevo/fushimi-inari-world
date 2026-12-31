import {frame,bracket,spandrel,pillar,cornice,rowRail,
 dark,oak,deep,stone,paper,copper} from './kyoto-chionin-timber.mjs';
import {axis,nanzenGate} from './kyoto-okazaki-profile.mjs';
import {nanzenFloor} from './kyoto-okazaki-grade.mjs';
import {stoneSteps,footway} from './kyoto-okazaki-stone.mjs';

const sides=[-1,1],west=Math.PI+nanzenGate.yaw;
const pillars=[-11.986,-7.384,-2.611,2.611,7.384,11.986];
const cedar='#694f39',lead='#484741';
const center=nanzenGate.at(nanzenGate.d/2);

// A low stair tower at either end of the gate, and a short gallery
// leading to the closed upper floor. Only the central bays are public.
function wing(q,sign,full){
 const v=sign*19.367-.739;
 q.box(.16,.034,v,8.117,1.416,8.724,stone);
 q.box(.13,3.746,v,7.275,6.652,7.488,deep);
 for(const s of sides){
  const x=.13+3.694*s;
  q.panel(x,3.689,v,7.394,6.418,'grain','#bdab96',s*Math.PI/2);
  q.panel(.13,3.727,v+s*3.772,7.218,6.164,'lattice','#cbba9e',s>0?0:Math.PI);
  q.box(x,6.337,v,.306,.431,7.919,oak);
  if(full){
   for(const t of [-3.474,0,3.474]){
    q.box(x,3.529,v+t,.327,6.289,.331,cedar);
    bracket(q,x,6.343,v+t,.413,s,2);
   }
   q.panel(x+s*.192,2.784,v,2.729,4.031,'door',paper,s*Math.PI/2);
  }
 }
 q.box(.17,6.964,v,7.85,.81,8.481,dark);
 cornice(q,.13,7.518,v,10.611,9.862,2.412,false);
}

function gohoro(q,full){
 q.box(0,9.677,0,14.932,.582,25.673,deep);
 q.box(0,12.278,0,9.555,5.221,20.229,paper);
 for(const s of sides){
  rowRail(q,7.317*s,9.968,0,25.416,full);
  q.box(0,10.742,s*12.634,14.782,.123,.121,oak);
  for(let k=-3;k<=3;k++)q.box(k*2.422,10.429,s*12.634,.128,1.063,.128,deep);
  for(let i=-2;i<=2;i++){
   const v=i*4.036;
   q.panel(s*4.812,11.906,v,3.956,3.592,'lattice','#ddd2bb',s*Math.PI/2);
   q.box(s*4.873,13.546,v,.196,.242,4.036,cedar);
   if(full)q.panel(s*4.997,13.551,v,3.381,.201,'frieze',paper,s*Math.PI/2);
  }
  for(let i=-2.5;i<=2.5;i++){
   q.box(s*4.95,11.916,i*4.036,.397,4.102,.366,deep);
   if(full)bracket(q,s*4.931,13.823,i*4.036,.589,s,3);
  }
  q.box(s*5.791,14.361,0,2.149,1.367,22.02,dark);
  spandrel(q,s*6.898,14.467,0,21.916,.963,s);
  for(const u of [-3.123,0,3.123])q.panel(u,11.938,s*10.154,3.107,3.896,'lattice','#bcb59e',s>0?0:Math.PI);
  q.box(0,14.253,s*10.397,10.771,1.012,1.148,oak);
 }
 cornice(q,0,15.784,0,28.584,17.656,5.739,full);
}

// 1628 Sanmon at Nanzen-ji. Preserve the uninterrupted depth through
// the posts, including the transverse tie beams visible from the stairs.
// https://www.nanzenji.or.jp/equipment/sanmon
export function sanmon(p,ground,full){
 const [x,z]=center,y=nanzenFloor(x,z,ground),q=frame(p,x,y,z,west);
 for(const v of pillars){
  q.box(0,5.668,v,12.21,.669,.615,dark);
  q.box(0,6.643,v,13.294,.438,.524,oak);
  for(const s of sides){
   pillar(q,s*4.673,v,0,5.729,.448,full);
   if(Math.abs(v)<9) pillar(q,s*1.514,v,0,5.69,.409,full);
   if(full)bracket(q,s*4.61,5.938,v,.608,s,3);
   else q.box(s*5.217,6.496,v,1.875,1.511,.816,oak);
  }
 }
 for(const s of sides){
  wing(q,s,full);
  q.box(s*4.673,5.444,0,.63,.647,25.896,deep);
  q.box(s*5.545,6.441,0,1.211,.939,26.487,dark);
  spandrel(q,s*6.181,6.387,0,26.31,.898,s);
  q.box(s*6.504,7.191,0,1.715,.511,27.638,oak);
  q.box(0,6.688,s*11.731,12.901,1.361,1.015,dark);
  for(const v of [-9.716,9.716]){
   q.box(s*3.906,2.822,v,.323,5.305,4.651,deep);
   q.panel(s*4.079,2.941,v,4.189,4.053,'door',paper,s*Math.PI/2);
   q.box(s*4.029,1.039,v,.569,.309,4.275,copper);
  }
  q.box(0,2.943,s*11.912,8.149,5.707,.357,cedar);
  for(let i=0;i<5;i++){
   const l=pillars[i],r=pillars[i+1];
   q.quad([0,6.058,l],[0,6.058,r],[s*4.866,6.058,r],[s*4.866,6.058,l],paper,'soffit',.681,.863);
  }
 }
 q.box(0,6.901,0,10.331,.786,23.711,dark);
 cornice(q,0,7.896,0,31.171,19.277,3.141,full);
 gohoro(q,full);
}

export function lowerGate(p,ground,open){
 const x=open?1730.837:1731.367,z=open?-4889.846:-4916.655;
 const q=frame(p,x,ground(x,z)+.094,z,open?Math.PI-.016:west);
 const w=open?9.651:15.063,d=open?7.319:9.455,h=open?4.38:5.703;
 for(const s of sides){
  for(const t of sides){
   const u=d*.234*t,v=(open?2.317:3.486)*s;
   pillar(q,u,v,0,h,.277,true);
   bracket(q,u,h,v,.428,t,2);
   q.box(u,h-.228,0,.37,.412,w*.732,deep);
  }
  q.box(0,h-.089,(open?2.317:3.486)*s,d*.823,.382,.438,oak);
  if(open){
   q.box(-.327,1.983,s*2.195,2.671,3.947,.114,cedar);
   q.box(0,1.813,s*3.581,1.727,3.888,2.521,paper);
   q.box(0,3.785,s*3.544,2.39,.249,2.857,dark);
  }else{
   q.box(0,2.783,s*2.477,.296,5.741,4.954,dark);
   q.panel(.17,2.683,s*2.477,4.867,5.112,'door',paper,Math.PI/2);
   for(const h of [1.034,2.499,4.257])q.box(.261,h,s*2.477,.163,.189,4.972,lead);
   q.box(0,3.819,s*4.621,3.617,3.404,.687,cedar);
  }
 }
 q.box(0,h+.358,0,d*.593,.864,w*.838,deep);
 cornice(q,0,h+1.152,0,w,d,open?2.392:3.101,true);
 if(open){
  q.box(2.739,1.74,-4.387,.397,3.653,.562,stone);
  q.panel(2.957,1.979,-4.387,.499,1.949,'nanzen',paper,Math.PI/2);
 }
}

export function sanmonPaving(p,{ground}){
 const level=(x,z)=>nanzenFloor(x,z,ground);
 const leg=(a,b)=>axis(...nanzenGate.at(a),...nanzenGate.at(b));
 stoneSteps(p,leg(-21.898,-15.171),level,9.834,8,true);
 footway(p,leg(-15.181,-1.845),level,4.929);
 stoneSteps(p,leg(-1.854,0),level,15.429,3);
 stoneSteps(p,leg(21.438,nanzenGate.d),level,15.361,4);
 const t=nanzenGate.d/7;
 for(let i=0;i<7;i++)for(let j=-5;j<5;j++){
  const pt=(a,b)=>{
   const [x,z]=nanzenGate.at((a+i)*t,(b+j)*2.62);
   return [x,level(x,z),z];
  };
  p.quad(pt(0,0),pt(0,1),pt(1,1),pt(1,0),'#c9c0ab','paver',.96,1);
 }
 for(const s of sides)for(const k of [0,nanzenGate.d]){
  const pt=(t,b)=>{
   const [x,z]=nanzenGate.at(k,s*t);
   return [x,level(x,z)+b,z];
  };
  p.quad(pt(7.791,-1.883),pt(13.101,-1.883),pt(13.101,0),pt(7.791,0),stone,'granite');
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
