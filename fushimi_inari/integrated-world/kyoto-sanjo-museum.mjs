import {shopFrame} from './kyoto-shop-wares.mjs';
import {annexX as x,annexFloor as y} from './kyoto-sanjo-access.mjs';
import {bankHall} from './kyoto-sanjo-hall.mjs';

const z=-4624.535,granite='#d9ccae',shade='#aa9882',slate='#565456',bronze='#3d655a',cedar='#543322';
const ink='#352e2a',gold='#c39255';
const pale='#fff4db';

// Projection and hipped corner towers follow the LOD2 breaklines.
// Reference: Museum of Kyoto, "The Annex", the former BoJ branch.
export function bankLimits(block,cover){
 for(const s of [-1,1]){
  block(x+s*10.707,z-1.896,17.43,5.47);
  block(x+s*14.936,z-12.568,8.232,19.88);
  for(const v of [-7.6,-12.4,-17.2])block(x+s*8.41,z+v,.79,.79);
 }
 block(x,z-21.65,37,1.73);
 block(x+14.76,z-26.014,9.01,6.19);
 block(x,z-19.086,11.76,.987);
 block(x-6.048,z-9.787,2.49,.76);
 block(x+6.048,z-9.787,2.49,.76);
 cover.push({id:'Kyoto · Old bank',floor:y-1.262,roofY:y+18.14,
  points:[[x-19,y,z+1.438],[x+19.3,y,z+1.438],[x+19.3,y,z-22.9],[x-19,y,z-22.9]]});
}

// A recessed half-round fanlight sits within real projecting stone
// voussoirs. Its spring line is above head height over the open door.
function arch(f,u,h,v,r,b,full,door=false){
 const {pt,p}=f,n=door?16:full?10:6;
 const at=(i,d,w)=>pt(u+Math.cos(Math.PI*i/n)*d,h+Math.sin(Math.PI*i/n)*d,v+w);
 for(let i=0;i<n;i++){
  const j=i+1,t=door?.303:.149;
  p.tri(pt(u,h,v),at(i,r,0),at(j,r,0),door?'#d3a165':'#52706d','room');
  p.quad(at(i,r,t),at(j,r,t),at(j,r+b,t),at(i,r+b,t),i%2?granite:'#e1d4bc');
  if(full){
   p.quad(at(i,r,0),at(i,r,t),at(j,r,t),at(j,r,0),shade);
   if(door||i%2===0)
    p.quad(at(i,.13,.012),at(i,r,.012),at(i+.12,r,.012),at(i+.12,.13,.012),bronze);
  }
 }
 f.box(u,h+r+b*.48,v+(door?.3:.161),b*1.24,b*1.64,b*.672,granite);
}

function windowBay(f,u,v,full,top){
 const {face,shelf}=f,h=top?8.36:2.84;
 const w=top?1.96:1.863;
 face(u,h,v+.041,w+.425,3.354,granite);
 face(u,h,v+.05,w+.14,3.036,ink);
 face(u,h,v+.071,w,2.903,'#ebeddf','sash');
 if(!full)return;
 if(!top){
  face(u,.27,v+.124,1.271,.488,ink);
  face(u,.277,v+.133,1.169,.396,'#807065','lattice');
 }
 for(const s of [-1,1])f.jamb(u+s*(w*.5+.158),h,v+.1,3.104,.23,shade,'paper');
 face(u,h-1.637,v+.278,w+.738,.169,granite);
 shelf(u,h-1.553,v+.138,w+.738,.28,granite,'paper');
 if(top)arch(f,u,h+1.435,v+.069,w/2,.235,false);
 else{
  face(u,h+1.692,v+.224,w+.529,.241,granite);
  shelf(u,h+1.579,v+.108,w+.529,.224,shade,'paper');
 }
}

function brickBay(f,u,v,w,full,bays,entrance=false){
 const {face,shelf}=f;
 for(let i=0;i<bays;i++){
  const a=u+w*((i+.5)/bays-.5);
  const opening=entrance&&Math.abs(a)<2;
  for(let j=opening?1:0;j<3;j++)face(a,2.27+j*3.674,v,w/bays+.004,3.676,'#fff','brick',.94);
  if(!opening)windowBay(f,a,v,full,false);
  windowBay(f,a,v,full,true);
 }
 if(!entrance)face(u,-.185,v+.08,w,1.83,shade);
 else for(const s of [-1,1])face(s*5.91,-.185,v+.08,7.6,1.83,shade);
 for(const [h,t]of [[.82,.28],[4.844,.18],[5.635,.376],[6.296,.233],[9.84,.205],[11.506,.548]]){
  if(entrance&&h<3){for(const s of [-1,1])face(s*5.91,h,v+.025,7.6,t,granite);}
  else face(u,h,v+.025,w,t,granite);
 }
 face(u,11.983,v+.296,w+.091,.408,granite);
 shelf(u,11.783,v+.132,w+.091,.335,shade,'paper');
 for(const s of [-1,1]){
  face(u+s*(w*.5-.235),6.185,v+.076,.401,10.75,granite);
  if(full)for(let i=0;i<10;i++)face(u+s*(w*.5-.354),1.169+i*1.076,v+.081,.699,.46,granite);
 }
 if(full){
  face(u,5.321,v+.139,w,.096,shade);
  shelf(u,5.368,v+.061,w,.16,granite,'paper');
  for(let i=0;i<bays*4;i++)face(u+w*((i+.5)/(bays*4)-.5),11.632,v+.191,.21,.272,shade);
 }
}

function hip(f,u,v,w,d,base,h,k,full){
 const {pt,p}=f,at=(a,b,t,r)=>pt(u+w*a*r,base+t,v+d*b*r);
 const corners=[[-1,1],[1,1],[1,-1],[-1,-1],[-1,1]];
 for(let i=0;i<4;i++){
  const [a,b]=corners[i],[c,e]=corners[i+1];
  p.quad(at(a,b,0,1),at(c,e,0,1),at(c,e,h,k),at(a,b,h,k),'#e2e7e8','slate',.73);
  if(full)p.beam(at(a,b,0,1),at(a,b,h,k),.09,bronze,4);
 }
 f.shelf(u,base+h,v,w*2*k,d*2*k,slate,'paper');
}

function tower(f,s,full){
 const u=s*14.567,v=-3.313,w=9.775;
 brickBay(f,u,1.455,w,full,3);
 for(const a of [1,-1]){
  const origin=f.pt(u+a*w/2,0,v+.23);
  const corner=shopFrame(f.p,{x:origin[0],z:origin[2],a:a*Math.PI/2},origin[1]);
  brickBay(corner,0,0,9.116,false,3);
 }
 f.box(u,12.292,v,w+.865,.292,w+.692,bronze);
 hip(f,u,v,5.235,5.202,12.38,5.12,.594,full);
 f.box(u,17.61,v,6.393,.244,6.473,'#607f6e');
 hip(f,u,v,3.246,3.272,17.718,3.432,.016,full);
 if(full){
  f.shaft([u,20.661,v],[u,22.106,v],.092,bronze,6);
  f.box(u,21.844,v,.29,.32,.29,gold);
  for(const a of [-1,1]){
   f.box(u+a*1.722,14.156,1.069,1.45,1.868,1.414,slate);
   f.panel(u+a*1.722,14.156,1.81,1.133,1.436,'sash');
   hip(f,u+a*1.722,1.069,.887,.86,15.089,.807,.12,false);
  }
 }
}

function portico(f,full){
 const {box,panel,face,shelf,shaft}=f;
 brickBay(f,0,0,19.361,full,6,true);
 // The entrance must be genuinely open at both LODs.
 arch(f,0,3.768,1.123,1.93,.634,full,true);
 face(0,3.721,1.351,4.134,.193,bronze);
 face(0,4.851,.015,4.115,2.176,shade);
 for(const s of [-1,1]){
  box(s*2.979,1.803,.686,1.909,4.531,1.302,granite);
  box(s*3.182,4.47,.593,1.781,1.225,1.183,granite);
  face(s*2.256,1.834,1.446,.494,3.655,shade);
  box(s*2.913,.452,1.517,.906,.998,.798,shade);
  shaft([s*2.913,.872,1.536],[s*2.913,4.769,1.536],.312,granite,full?10:5);
  for(const [h,w]of [[.947,.814],[1.108,.698],[4.541,.779],[4.727,.927]])box(s*2.913,h,1.53,w,.152,w*.863,granite);
  box(s*2.806,4.987,1.347,1.65,.29,1.416,granite);
  if(full){
   box(s*2.16,.278,2.314,.327,1.234,1.982,granite);
   panel(s*3.693,2.065,1.408,.536,.764,'hall');
   box(s*1.958,1.828,1.195,.182,3.629,.317,bronze);
   f.jamb(s*2.027,1.924,-1.993,4.081,6.589,'#9a6446','lattice');
   shaft([s*4.322,2.299,.157],[s*4.322,2.305,1.042],.069,bronze,5);
   box(s*4.322,2.929,.855,.452,.647,.528,bronze);
   face(s*4.322,2.958,1.134,.342,.469,pale,'lamp');
  }
 }
 box(0,6.51,.907,8.625,.437,2.265,granite);
 box(0,6.866,.86,8.161,.263,1.93,shade);
 face(0,6.062,1.673,4.412,.899,cedar);
 panel(0,6.062,1.69,4.273,.769,'museum');
 shelf(0,.003,-1.946,4.178,6.832,shade,'street');
 shelf(0,3.751,-2.081,4.232,6.944,'#c6ad99','coffer');
 for(let i=0;i<5;i++){
  const h=-.143*i,v=1.469+i*.357;
  shelf(0,h,v+.179,4.267,.364,granite,'paper');
  face(0,h-.092,v+.36,4.267,.185,shade);
 }
}

export function bankExterior(p,full){
 const f=shopFrame(p,{x,z,a:0},y);
 for(const s of [1,-1]){
  tower(f,s,full);
  const side=shopFrame(p,{x:x+19.134*s,z:z-14.953,a:s*Math.PI/2},y);
  brickBay(side,0,0,15.84,full&&s>0,5);
 }
 const back=shopFrame(p,{x,z:z-22.831,a:Math.PI},y);
 brickBay(back,0,0,38.556,false,12);
 f.box(14.637,5.55,-25.935,9.592,13.165,6.3,'#8c4433');
 f.box(14.637,12.164,-25.935,9.714,.293,6.51,bronze);
 f.box(0,12.286,-11.551,39.03,.36,23.523,bronze);
 hip(f,0,-11.548,19.518,11.799,12.38,3.354,.708,full);
 hip(f,0,-14.418,13.41,6.12,15.699,4.601,.791,full);
 portico(f,full);
 if(full)bankHall(f);
 else f.face(0,2.48,-6.143,12,7,cedar);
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
