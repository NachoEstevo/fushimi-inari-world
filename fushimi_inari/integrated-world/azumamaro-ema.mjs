import {shrinePanels} from './azumamaro-finishes.mjs';

const wood='#623f30';

// Ema in rows above bundled strands of folded paper. The strings are
// suspended from rails. Each has its own fold, side return and irregular
// tip to preserve the edge from near-parallel walking views.
function cranes(d,x,y,b,w,i){
 const offset=Math.sin(i*4.71)*.048,variation=Math.cos(i*1.62)*.036;
 const c=x+offset,v=.311+variation,l=x-w*.47,r=x+w*.47;
 const name='cranes'+(i*7%5),left=c-w*.345,right=c+w*.42;
 d.quad([left,b,v-.03],[c,b-.042,v+.026],[x,y,v+.027],[l,y-.05,v-.024],'#fff9ed',name,.91,1.02,'#fbf2dc',0,.5);
 d.quad([c,b-.042,v+.026],[right,b+.03,v-.048],[r,y-.025,v-.027],[x,y,v+.027],'#ebdfd4',name,.86,.98,'#fff7ec',.5,1);
 d.quad([l,y-.05,v-.024],[x,y,v+.027],[x,y+.058,.157],[l+.03,y+.058,.157],'#f3e8c5',name);
 d.quad([r,y-.025,v-.027],[right,b+.03,v-.048],[right,b+.073,.193],[r,y-.042,.184],'#e9d3af',name);
 d.triangle([left,b+.009,v-.035],[c,b-.12,v+.017],[c,b-.04,v+.027],i%4===0?'#b7807c':'#e2ded6');
}

// The house plan identifies this roof as the omotemon already modeled
// by azumamaro-architecture. Continue its plaster and timber boundary
// on the shrine side of the lot. Leave the private court behind it open.
export function prayerBoundary(features,surfaces,colliders){
 const gate=features.buildings?.find(p=>p.id==='way/305214597');
 const path=features.paths?.find(p=>p.id==='way/105449706');
 if(!gate||gate.points?.length!==5||!path?.points?.[1])return null;
 const [gx,,gz]=gate.points[3],[ex,,ez]=path.points[0];
 if(Math.hypot(gx-13.647,gz-18.713,ex-15.28,ez-37.882)>.021)return null;
 const x=ex-2.19,z=ez+.146,endX=gx+.012,endZ=gz-.672;
 const w=Math.hypot(z-endZ,endX-x),nx=(z-endZ)/w,nz=(endX-x)/w;
 const floor=surfaces.height(gx,gz);
 if(!Number.isFinite(floor))return null;
 const d=shrinePanels([x,z],[nx,nz],floor);
 d.panel(w/2,1.028,0,w,2.38,'paper','#cabba5');
 d.block(w/2,.415,.017,w,.948,.126,wood,'timber');
 d.block(w/2,2.188,.026,w,.117,.178,'#482b20','timber');
 const bays=9,span=(w-2.57)/bays;
 for(let i=0;i<=bays;i++){
  const start=i*span;
  d.block(start,1.259,.084,.114,2.663,.143,wood,'timber','post');
  if(i===bays)continue;
  const u=start+span/2,n=7;
  d.block(u,1.534,.074,span,1.662,.07,'#43291f','timber');
  for(let j=0;j<5;j++){
   const y=1.416+j*.178;
   d.block(u,y+.064,.149,span,.046,.072,wood,'timber','rail');
   for(const k of [-1,1])d.panel(u+k*span/4,y,.192,span*.477,.195,(j+i)%2?'prayers':'ema');
  }
  d.block(u,.544,.177,span,.085,.082,'#a0321d');
  d.block(u,1.338,.156,span,.06,.119,wood);
  for(let j=0;j<n;j++){
   const c=start+span*(j+.5)/n,index=i*n+j;
   d.block(c,.665,.171,.108,1.276,.11,'#df552a','timber','post');
   const h=i===3||i===4&&j<3?2.235:1.348;
   cranes(d,c,h,.463+.139*Math.sin(i+j*3.86),span/n*(.91+.148*Math.sin(index*8)),index);
   if(h>2)cranes(d,c-.018,1.105,.354+.082*Math.sin(index),span/n,index+3);
  }
  d.block(u,2.347,.253,span,.103,.578,wood,'timber');
 }
 const edge=w-2.326;
 d.quad([-.12,2.572,-.354],[edge,2.572,-.354],[edge,2.445,.664],[-.12,2.445,.664],'#55806d','copper');
 d.quad([-.12,2.389,.664],[edge,2.389,.664],[edge,2.445,.664],[-.12,2.445,.664],'#39574c');
 d.block((w+edge)/2,2.263,.081,w-edge,.121,.474,'#4c5650','copper');
 for(let j=0;j<5;j++)d.block(edge+j*.532,.535,.063,.071,1.09,.113,'#765341','timber');
 for(const s of [-1,1])d.block(edge+.92,1.478+s*.399,.121,.955,.046,.179,wood);
 d.block(edge+.92,1.475,.126,.935,.776,.088,'#876145','timber');
 d.panel(edge+.92,1.477,.174,.807,.661,'notice');
 // The stone case seen at 00:24 stands between the rack and the
 // paved approach. Ground the legs in the shoulder, clear of the path.
 const cx=8.27;
 for(const s of [-1,1]){
  d.block(cx+s*.398,.378,.906,.147,.845,.324,'#a9a293');
  d.block(cx+s*.485,1.009,.906,.105,.681,.467,'#c2b9a6');
 }
 d.block(cx,.722,.906,1.051,.088,.491,'#b8ae9f');
 d.block(cx,1.013,.747,.923,.516,.071,'#49392c');
 d.block(cx,.854,.906,.886,.056,.328,'#765f44');
 for(let i=-4;i<=4;i++)d.block(cx+.09*i,.891,.916,.046,.018,.313,'#a3815c');
 d.block(cx,.946,.813,.82,.061,.073,'#af8963');
 d.block(cx,.917,.954,.091,.047,.195,'#94704c');
 d.block(cx,1.335,.906,1.178,.126,.556,'#bfb8a8');
 d.block(cx,1.409,.906,1.067,.068,.447,'#d0c6b1');
 colliders.push({type:'box',args:[x+nz*cx+nx*.906,z-nx*cx+nz*.906,.529,.237,Math.atan2(nx,nz),
  floor-.08,floor+1.444,'azumamaro_stone_case']});
 colliders.push({type:'box',args:[(x+endX)/2+nx*.131,(z+endZ)/2+nz*.131,w/2,.209,
  Math.atan2(nx,nz),floor-.19,floor+2.45,'azumamaro_ema_boundary']});
 return d.finish();
}

// Kyoto City stone record HU123. The tablet beside the wooden gate is
// 155 x 25 x 25 cm. Its inscription uses 東満, unlike the modern site name.
export function kadaMarker(features,surfaces,colliders){
 const marker=features.pois?.find(p=>p.id==='node/10775168006');
 if(!marker?.point)return null;
 const [x,,z]=marker.point,y=surfaces.height(x,z);
 if(Math.hypot(x-13.912,z-17.666)>.025||!Number.isFinite(y))return null;
 const yaw=Math.PI-.074;
 const d=shrinePanels([x,z],[Math.sin(yaw),Math.cos(yaw)],y);
 d.block(0,.763,0,.25,1.574,.25,'#d6ccb4');
 d.panel(0,.773,-.125,.25,1.554,'paper','#c5bba5');
 d.panel(0,.817,.126,.235,1.413,'historic');
 colliders.push({type:'box',args:[x,z,.125,.125,yaw,y-.024,y+1.55,'kada_residence_marker']});
 return d.finish();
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
