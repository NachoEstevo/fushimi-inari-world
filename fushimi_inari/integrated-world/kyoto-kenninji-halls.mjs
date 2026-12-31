import {frame,parapet} from './kyoto-kiyomizu-timber.mjs';
import {position,tilt} from './kyoto-kenninji-access.mjs';
import {roof,frontage,cappedWall,cedar,charcoal,plaster,iron,ash} from './kyoto-kenninji-timber.mjs';

function centred(p,plots,id,y,extra=0){
 const {u,v}=plots.get(id),[x,z]=position(u,v);
 return frame(p,x,y,z,tilt+extra);
}
const bronze='#595e4f';
export function lantern(p,x,z,h,r=1){
 const q=frame(p,x,h,z,0);
 q.box(0,.133*r,0,.907*r,.31*r,.907*r,ash);
 q.beam([0,.224*r,0],[0,1.073*r,0],.173*r,'#969281',6);
 q.box(0,1.166*r,0,.695*r,.237*r,.695*r,ash);
 q.box(0,1.507*r,0,.518*r,.537*r,.518*r,'#e9d7a7');
 for(const s of [-1,1])for(const t of [-1,1])q.box(.249*s*r,1.503*r,.249*t*r,.106*r,.57*r,.106*r,ash);
 q.box(0,1.827*r,0,.923*r,.117*r,.923*r,'#8f8b79');
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2;
  const edge=t=>[(Math.cos(t)+Math.sin(t))*.492*r,1.875*r,(Math.sin(t)-Math.cos(t))*.492*r];
  q.tri(edge(a),edge(a+Math.PI/2),[0,2.159*r,0],'#7d8372');
 }
 q.beam([0,2*r,0],[0,2.306*r,0],.129*r,'#aca58f',6,true);
}

// The mokoshi is an outer pent roof around a single-storey, five by
// four bay Dharma hall. Its upper window course is set behind the skirt.
export function hatto(parts,plots,full){
 const {w,d}=plots.get(338084496);
 const p=centred(parts,plots,338084496,39.66);
 p.box(0,-.057,0,w-.68,1.11,d-.71,'#8c877a');
 p.box(0,.465,0,w-.28,.27,d-.28,'#c2bdae');
 for(let i=-4;i<=4;i++)p.panel(i*3.231,.128,d*.5-.344,3.231,.579,'stone','#d8d7cc');
 frontage(p,24.6,20.12,.6,4.79,5,4,full);
 p.box(0,5.03,0,23.679,3.89,19.393,charcoal);
 frontage(p,19.48,15.317,7.319,3.55,5,4,false);
 roof(p,w,d,5.84,2.53,full,'skirt');
 roof(p,26.67,22.125,10.63,7.489,full);
 for(const side of [-1,1]){
  const q=frame(p,0,0,0,side===1?0:Math.PI);
  for(let i=0;i<6;i++){
   const u=(i-2.5)*4.927;
   q.beam([u,.586,10.368],[u,5.21,10.368],.359,cedar,full?8:5);
   q.box(u,.787,10.368,.819,.397,.803,iron);
   q.box(u,4.473,10.518,1.461,.334,1.389,cedar);
   if(full){
    q.box(u,4.923,10.773,2.353,.521,1.64,charcoal);
    q.box(u,5.05,11.118,.52,.624,1.743,cedar);
    for(const t of [-1,1])q.beam([u,4.027,10.424],[u+t*1.345,4.71,10.427],.159,cedar);
   }
  }
  q.panel(0,4.173,10.674,2.91,1.081,'hall');
  for(let i=0;i<6;i++){
   const step=5-i;
   q.box(0,.458-.158*step,d/2+.243+.423*step,7.517,.259,.468,i%2?ash:'#beb6a3');
  }
  for(const edge of [-1,1]){
   const v=3.962*edge;
   q.beam([v,.53,d/2],[v,-.427,d/2+2.873],.31,ash);
   if(full)lantern(q,edge*5.628,d/2+1.648,-.229,1.168);
  }
 }
}

function bell(p){
 for(const u of [-1,1])for(const v of [-1,1])p.beam([u,-.12,1.229*v],[u,3.12,1.229*v],.168,cedar,6);
 roof(p,3.907,4.257,3.343,1.765,false,'gable');
 p.box(0,2.691,0,2.656,.315,.383,charcoal);
 p.beam([0,2.639,0],[0,2.041,0],.079,iron,6);
 p.beam([0,.621,0],[0,2.092,0],.495,bronze,11,true);
 for(const h of [.618,.774,1.685,1.937])p.beam([0,h,0],[0,h+.081,0],h<.775?.553:.512,iron,11);
 p.beam([-.764,1.073,.79],[.936,1.073,.79],.107,charcoal,7,true);
}
export function secondHalls(parts,plots,grade,full,south=false){
 for(const id of south?[356318684,356318690]:[356056331,356313008]){
  const {u,v,w,d}=plots.get(id),p=centred(parts,plots,id,grade(u,v));
  if(id===356056331){bell(p);continue;}
  const bath=id===356318684,small=id===356318690;
  const h=bath?4.67:small?1.751:3.695;
  p.box(0,h*.391,0,w*.78,h*.964,d*.791,plaster);
  if(!small){
   p.box(0,.247,0,w*.819,.894,d*.831,'#6b6254');
   frontage(p,w*.787,d*.797,.47,h-.621,3,2,false);
  }
  roof(p,w,d,h,bath?5.6:small?.87:2.83,false,small?'gable':'tile');
 }
 if(south)return;
 const p=frame(parts,93.414,39.66,-3738.331,tilt);
 cappedWall(p,70.83,21.36,17.2,2.06,full);
 cappedWall(p,60.03,31.08,20.84,2.07,full,true);
 for(const [x,z,w,d] of [[42.76,7.19,4.13,3.28],[50.67,9.29,7.35,6.28],[47.03,-16.68,3.1,6.5]]){
  const q=frame(p,x,grade(x,z)-39.66,z,0);
  q.box(0,1.383,0,w-.831,3.2,d-.827,plaster);
  q.panel(0,1.332,d*.5-.402,w*.557,2.67,'lattice');
  roof(q,w,d,2.873,1.719,false,'gable');
 }
}

// Two levels, three openings, subsidiary stair bays at both ends.
export function sanmon(parts,plots,full){
 const p=centred(parts,plots,356056565,39.572);
 for(const u of [-5.476,-1.879,1.879,5.476])for(const sign of [-1,1]){
  const z=2.251*sign;
  p.box(u,.085,z,.829,.461,.873,ash);
  p.beam([u,.193,z],[u,4.97,z],.371,cedar,full?8:5);
  p.box(u,.558,z,.697,.489,.694,'#433932');
  for(let j=0;j<(full?3:1);j++){
   p.box(u,4.034+.37*j,z+.067*sign,1.079+.495*j,.252,.787+.32*j,cedar);
   if(full)p.box(u,4.166+.37*j,z+.177*sign,.519,.219,1.19+.238*j,charcoal);
  }
 }
 for(const s of [-1,1]){
  p.box(0,3.537,2.251*s,12.347,.284,.328,charcoal);
  p.box(0,4.838,2.605*s,13.347,.237,.815,cedar);
  p.panel(0,4.519,2.863*s,12.32,.948,'bracket','#d5b896');
  const q=frame(p,s*8.079,0,0,0);
  q.box(0,1.467,0,2.537,3.48,3.526,plaster);
  q.panel(0,1.435,1.778,1.875,2.718,'door');
  roof(q,3.793,4.508,3.224,1.461,false,'gable');
  if(full){
   q.beam([0,3,-1.85],[-s*2.147,5.073,-1.85],.427,cedar);
   for(let i=0;i<5;i++)q.box(-s*(i+.5)*.428,3.194+.394*i,-1.844,.425,.197,1.365,charcoal);
  }
 }
 p.box(0,5.07,0,13.058,.342,7.544,charcoal);
 if(full)for(let j=0;j<2;j++){
  const q=frame(p,0,0,0,j*Math.PI);
  parapet(q,-6.4,3.579,6.4,3.579,5.186,true,cedar);
  parapet(q,-6.4,-3.579,-6.4,3.579,5.186,false,cedar);
 }
 frontage(p,10.828,4.578,5.24,3.137,3,2,full);
 roof(p,15.083,9.598,8.502,3.927,full);
 p.box(0,7.278,2.617,2.656,1.135,.156,charcoal);
 p.panel(0,7.278,2.702,2.59,.987,'gate');
 for(const sign of [-1,1]){
  const [u,v]=[4.384*sign,4.908];
  p.beam([u,-.26,v],[u,.898,v],.104,cedar);
 }
 p.beam([-4.384,.658,4.908],[4.384,.658,4.908],.031,'#d6c097');
}

export function imperial(parts,plots,full){
 const {w,d}=plots.get(356056650),p=centred(parts,plots,356056650,39.39);
 for(const sign of [-1,1]){
  for(const v of [-2.3,0,2.3]){
   const x=sign*2.152;
   p.box(x,.11,v,.828,.488,.828,ash);
   p.beam([x,.189,v],[x,4.471,v],v?.237:.389,cedar,full?8:5);
  }
  p.beam([sign*2.152,3.8,-3.288],[sign*2.152,3.8,3.288],.241,charcoal);
  p.box(sign*2.921,1.897,0,1.057,4.062,.456,charcoal);
  p.panel(0,1.931,.296*sign,4.294,4.029,'door','#ebd6bd');
  cappedWall(p,sign*12.811,0,19.063,2.48,full);
 }
 p.box(0,4.226,0,6.932,.691,.52,cedar);
 roof(p,w,d,4.872,2.674,full,'copper');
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
