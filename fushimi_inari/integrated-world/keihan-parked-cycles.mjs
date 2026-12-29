import {streetBeam} from './keihan-rail-parts.mjs';

const tyre='#282c2b',rim='#5a6060';

// Two cycles and planted boxes at HTO's stair foot. The road looks at the
// near cheeks of the tyres. Leave the back and hidden rim faces open.
export function bicycle(d,x,y,z,yaw,paint,basket){
 const dx=Math.cos(yaw),dz=Math.sin(yaw);
 const point=(u,v,w=0)=>[x+u*dx-w*dz,y+v,z+u*dz+w*dx];
 const tube=(a,b,r=.016,tint=paint)=>streetBeam(d.quad,d.triangle,point(...a),point(...b),r,tint,3);
 for(const t of [-.513,.513]){
  const at=(j,r,a)=>point(t+r*Math.cos(j*Math.PI/6),.313+r*Math.sin(j*Math.PI/6),a);
  const patch=(j,r)=>point(t+Math.cos(j*Math.PI/3)*.217*r,.003,-Math.sin(j*Math.PI/3)*.12*r);
  for(let j=0;j<6;j++)d.quad(patch(j+1,.18),patch(j,.18),patch(j,1),patch(j+1,1),'#393530','paper',.54,.91,'#8d8b81');
  for(let j=0;j<12;j++){
   const a=at(j,.313,.023),b=at(j+1,.313,.023);
   d.quad(a,b,at(j+1,.268,.023),at(j,.268,.023),tyre,'paper',.58,1,'#545a58');
   d.quad(at(j,.313,-.023),at(j+1,.313,-.023),b,a,tyre);
  }
  for(let j=0;j<6;j+=1.5){
   d.quad(at(j,.28,0),at(j+.107,.28,0),at(j+6,.28,0),at(j+6.107,.28,0),rim);
  }
 }
 const rear=[-.513,.313,.026],hub=[-.092,.311,.031],seat=[-.241,.827,.018];
 const head=[.301,.735,.018],grip=[.25,1.011];
 tube(rear,hub,.044,'#5d615e');tube(rear,seat);tube(hub,seat,.026);
 tube(hub,[.3,.613],.024);tube(seat,head,.021);
 tube([.513,.313,.03],head,.021);tube(head,grip,.022,rim);
 tube([.25,1.011,-.213],[.25,1.011,.213],.024,tyre);
 tube([-.337,.866],[-.142,.866],.049,tyre);
 tube([-.394,.31],[-.548,.004,.118],.018,rim);
 tube(hub,[.026,.195,.073],.021,rim);
 tube([.026,.195,.073],[.026,.195,.176],.034,tyre);
 if(basket){
  tube([.513,.313],[.51,.721],.013,rim);
  const edge=[[.326,.153],[.663,.153],[.663,-.153],[.326,-.153]];
  const bottom=edge.map(([u,w])=>point(.496+(u-.496)*.87,.72,w*.85));
  d.quad(...bottom,tyre);
  for(let i=0;i<4;i++){
   const j=(i+1)%4,[u,v]=edge[i],[r,s]=edge[j];
   const a=point(u,.932,v),b=point(r,.932,s);
   d.quad(bottom[i],bottom[j],b,a,'#707279','lattice');
   d.quad(a,b,point(r,.964,s),point(u,.964,v),tyre);
  }
 }
}

// Estimated small plinth tied to the same stair datum. Its bottom passes
// through the sloping ground and the wheels meet the upper lip.
export function parkedCycles(d){
 const y=-.26;
 d.block(1.599,y-.203,1.95,3.061,.406,1.29,'#8d8b81','tile');
 bicycle(d,2.179,y,1.628,.114,'#874139',false);
 bicycle(d,1.022,y,2.253,-.119,'#5b8083',true);
 for(const x of [-2.201,-1.429]){
  d.block(x,y+.042,1.704,.731,.411,.497,'#816858','board');
  d.block(x,y+.256,1.704,.779,.067,.531,'#b6aa97','tile');
  d.quad([x-.333,y+.294,1.922],[x+.333,y+.294,1.922],[x+.333,y+.294,1.486],[x-.333,y+.294,1.486],'#594434');
  for(let j=0;j<7;j++){
   const a=x+(j-3)*.092,h=y+.511+.123*Math.sin(j*4+x);
   const u=a+(j-3)*.029,z=1.779-.152*Math.sin(j),leaf=j%2?'#537345':'#839858';
   const left=[u-.066,h,z],right=[u+.075,h+.038,z-.031];
   d.quad([a-.035,y+.267,1.73],[a+.035,y+.267,1.74],right,left,leaf,'paper',.29,1.05);
   d.triangle(left,right,[u+(j-3)*.048,h+.149,z+.109],leaf);
  }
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
