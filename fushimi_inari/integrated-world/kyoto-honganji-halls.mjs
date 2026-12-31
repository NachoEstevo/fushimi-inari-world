import {bronze,cedar,clay,column,granite,oak,plaster,rail,roof,shadow} from './kyoto-honganji-timber.mjs';
import {buildings,walkSurface} from './kyoto-honganji-access.mjs';

// The temple gives the Goei-dō as 76 × 58 × 38 m and Amida-dō as
// 52 × 47 × 29 m. The porches project toward the surveyed gravel apron.
// https://www.higashihonganji.or.jp/worship/midokoro/
function porch(p,x,y,z,main){
 const span=main?29.73:21.29,height=main?1.97:1.65,bays=main?6:4;
 const count=main?13:11;
 for(let i=0;i<count;i++){
  const h=height/count;
  p.box(x-i*.368,y+(i+.5)*h,z,.382,h,span,i%4?'#acaaa0':'#b9b7ad');
 }
 for(const d of [-1,1]){
  p.box(x-2.31,y+.5,z+d*span*.5,5.04,.61,.35,granite);
  for(let i=0;i<=bays;i++){
   const u=i/bays;
   p.box(x-u*4.58,y+.53+height*u,z+d*span*.5,.12,1.06,.115,bronze);
  }
  p.beam([x+.18,y+1,z+d*span*.5],[x-4.78,y+height+1,z+d*span*.5],.082,bronze);
 }
 const high=main?7.58:8.31;
 for(let i=0;i<=bays;i++){
  const dz=z+(i/bays-.5)*span;
  column(p,x-4.71,y+height,dz,high-height,.23,false);
  p.box(x-4.48,y+high-.48,dz,2.97,.36,.48,cedar);
 }
 p.box(x-4.31,y+high,z,2.83,.66,span+2.18,shadow);
 p.box(x-4.14,y+high-.57,z,2.07,.31,span+1.33,oak);
 const n=Math.ceil(span/5);
 for(let i=0;i<n;i++){
  const dz=z+span*((i+.5)/n-.5);
  p.panel(x-2.86,y+high,dz,span/n,.58,'bracket','#e7ceb9',Math.PI/2);
 }
 // Shallow front gable over the centre stair.
 for(const sign of [-1,1]){
  for(let i=0;i<5;i++){
   const at=(j,u)=>[x-2.1-u*8,y+high+.48+u*.97+(1-j/5)**1.6*2.18,z+sign*j*(span+3)*.1];
   p.quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),'#eae7e1','kawara');
   p.beam(at(i,0),at(i+1,0),.19,oak);
   p.tri(at(i,0),at(i+1,0),[x-2.14,y+high+.26,z],clay);
  }
 }
 p.box(x-1.87,y+high+.88,z,.19,1.17,2.91,bronze);
 p.panel(x-1.746,y+high+.88,z,2.73,1,'paper','#211e1d',Math.PI/2);
 p.panel(x-1.712,y+high+.88,z,2.7,.94,main?'hall':'amida','#fff',Math.PI/2);
}

export function hall(p,ground,main){
 const [x,z]=main?buildings.main:buildings.amida,y=walkSurface(x,z,ground);
 const w=main?76:52,d=main?58:47,base=main?1.97:1.65,eave=main?8.16:10.21;
 const front=x+d*.5,axis=front-5.46,span=w-7.6,n=main?15:11;
 p.box(x,y+base*.47,z,d-1.46,base,span+1.96,granite);
 p.box(x,y+base-.18,z,d-.83,.36,span+2.6,oak);
 p.box(x,y+(base+eave)*.5,z,d-11,eave-base,span-.22,shadow);
 for(let j=0;j<n;j++){
  const b=z+span*(j+.5)/n-span*.5;
  p.panel(axis+.044,y+base+(eave-base)*.47,b,span/n-.15,(eave-base)*.94,
   j%3?'lattice':'door',j%4?'#d8bdad':'#b8a596',Math.PI/2);
  p.panel(front-1.21,y+eave-1.05,b,span/n-.04,1.36,'bracket','#f6e8d3',Math.PI/2);
 }
 for(let j=0;j<=n;j++){
  const b=z+span*(j/n-.5);
  column(p,front-2.21,y+base,b,eave-base-.83,.294);
  p.box(front-2.31,y+eave-1.55,b,4.02,.29,.38,oak);
 }
 p.box(front-2.49,y+eave-1.49,z,1.75,.39,span+2.41,oak);
 p.box(front-2.26,y+eave-.83,z,2.01,.76,span+2.41,shadow);
 for(const s of [-1,1]){
  const side=z+s*span*.5;
  p.box(x,y+(base+eave)*.5,side,d-6,eave-base,.33,cedar);
  for(let j=0;j<7;j++){
   p.panel(x+(j-3)*(d-8)/7,y+(base+eave)*.5,side+s*.18,(d-9.3)/7,eave-base-1.22,'lattice','#c6b39b');
  }
  const length=main?17.91:10.51;
  rail(p,front-.72,y+base,z+s*(span*.5-length*.5),length);
 }
 porch(p,main?-1258.91:-1269.31,y,z,main);
 if(main){
  roof(p,x,y+eave,z,76.4,59,7.54);
  p.box(x,y+11.21,z,49.44,7.21,65.71,oak);
  for(let j=-6;j<=6;j++){
   p.panel(x+24.78,y+12.58,z+j*4.98,4.68,3.12,'lattice','#d1c4b0',Math.PI/2);
   p.panel(x+26.06,y+14.43,z+j*5.13,5.07,1.14,'bracket','#ac947f',Math.PI/2);
  }
  p.box(x+25.18,y+14.51,z,1.63,1.31,67.5,shadow);
  roof(p,x,y+15.51,z,w,d,21.32);
 }else roof(p,x,y+eave,z,w,d,17.62);
}

export function gallery(p,ground){
 const [x,z]=buildings.gallery,y=ground(x,z);
 p.box(x,y+2.69,z,18.71,5.74,22.81,plaster);
 p.box(x,y+.65,z,18.9,1.32,22.92,oak);
 for(let j=-2;j<=2;j++){
  const a=z+4.42*j;
  p.panel(x-9.39,y+2.89,a,4.19,3.96,'lattice','#c0ac9b',-Math.PI/2);
  p.box(x-9.54,y+2.83,a+2.16,.3,5.72,.28,cedar);
 }
 p.box(x-9.76,y+4.88,z,1.74,.58,23,oak);
 roof(p,x,y+5.72,z,24.28,22.16,5.47,false);
 // The covered crossing in the gap between the two halls, seen from
 // the public gravel path. Retain the surveyed roof up to each veranda.
 const [u,v]=buildings.passage,h=ground(u,v);
 p.box(u,h+3.95,v,9.17,8.14,17.7,shadow);
 p.box(u,h+1.04,v,9.59,2.19,17.8,granite);
 for(let i=-2;i<=2;i++){
  p.panel(u+4.62,h+4.85,v+i*3.48,3.49,5.26,'lattice','#d5c7b8',Math.PI/2);
  p.box(u+4.84,h+4.83,v+i*3.48+1.73,.35,6.1,.31,cedar);
 }
 p.box(u+4.95,h+7.35,v,1.22,.41,17.9,oak);
 roof(p,u,h+8.28,v,19.11,12.29,3.06,false);
 northFront(p,ground);
}

function northFront(p,ground){
 const [x,z]=buildings.northCourt,y=ground(x,z);
 p.box(x,y+1.94,z,25.48,4.07,8.49,plaster);
 p.box(x,y+.53,z,25.64,1.26,8.64,oak);
 p.box(x,y+3.6,z+4.37,25.73,.39,.51,shadow);
 for(let i=-3;i<=3;i++){
  const u=x+i*3.63;
  p.panel(u,y+2.31,z+4.29,3.48,2.36,'lattice','#c2b3a3');
  p.box(u+1.81,y+1.92,z+4.47,.21,4.07,.31,oak);
 }
 for(const s of [-1,1]){
  const at=(j,t)=>[x+j*(27.12-5.38*t),y+4.12+2.17*t,z+s*5.03*(1-t)];
  for(let j=0;j<5;j++){
   const a=j/5-.5,b=(j+1)/5-.5;
   p.quad(at(a,0),at(b,0),at(b,1),at(a,1),'#e4e3de','kawara');
  }
  p.tri(at(.5*s,0),at(.5*s,1),[x+13.56*s,y+4.12,z-s*5.03],'#63676a');
  p.box(x,y+4,z+4.96*s,27.03,.31,.32,shadow);
 }
 p.box(x,y+6.37,z,22.14,.27,.39,'#4f5657');
 // Short clay-and-tile screens behind the public gravel perimeter. Leave
 // the surveyed service footways clear, including the narrow north bend.
 for(const [a,b,v] of [[-1298,-1271.52,-2709.05],[-1268.37,-1261.78,-2709.05],
  [-1243.52,-1217.02,-2715.56],[-1213.79,-1199.14,-2715.56],[-1290,-1232.77,-2537.59]]){
  const u=(a+b)*.5,w=b-a,h=ground(u,v),n=Math.ceil(w/5.34);
  p.box(u,h+1.28,v,w,2.71,.84,clay);
  p.box(u,h+.34,v,w,.81,.98,granite);
  p.box(u,h+2.56,v,w,.16,1.19,shadow);
  for(let j=0;j<n;j++){
   const l=a+j*w/n,r=a+(j+1)*w/n;
   for(const s of [-1,1]){
    p.quad([l,h+2.67,v+s*.82],[r,h+2.67,v+s*.82],[r,h+3.14,v],[l,h+3.14,v],'#dedfdc','kawara');
   }
  }
  p.box(u,h+3.17,v,w,.22,.21,'#474e50');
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
