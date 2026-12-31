import {column,oak,cedar,bronze,shadow,slate,granite} from './kyoto-honganji-timber.mjs';
import {bridges,approach,terrace} from './kyoto-nishi-access.mjs';

const gold='#bd9748',black='#322c27',clay='#c7ad88',east=Math.PI/2;
// A pitched gable with an exposed lattice, a rolled tile end and
// curved bargeboards. The two great portals have different finishes.
function gateRoof(p,x,y,z,w,d,r,decor,full){
 const n=full?8:4;
 const at=(s,t,u,h)=>[x+s*(1-t)*d/2,y+h+t*r*(.51+.49*t)+u**6*.61*(1-t),z+u*w/2];
 for(const s of [-1,1]){
  for(let i=0;i<n;i++){
   const a=i*2/n-1,b=(i+1)*2/n-1;
   for(const t of [0,.5]){
    p.quad(at(s,t,a,0),at(s,t,b,0),at(s,t+.5,b,0),at(s,t+.5,a,0),'#e5e5e2','kawara');
    p.quad(at(s,t,a,-.379),at(s,t,b,-.379),at(s,t+.5,b,-.379),at(s,t+.5,a,-.379),'#ceac93','soffit',.93,.57);
   }
   p.quad(at(s,0,a,-.378),at(s,0,b,-.378),at(s,0,b,0),at(s,0,a,0),'#f0e7dc','endTiles');
  }
  for(const v of [-1,1])for(const t of [0,.5]){
   p.beam(at(s,t,v,-.02),at(s,t+.5,v,-.02),.221,slate,5);
   p.beam(at(s,t,v,-.426),at(s,t+.5,v,-.426),.21,decor?gold:cedar);
  }
  const a=z+s*(w*.5-1.05);
  p.tri([x-d*.459,y-.08,a],[x+d*.459,y-.08,a],[x,y+r-.33,a],clay);
  p.box(x,y-.015,a,d-.55,.42,.48,decor?black:shadow);
  p.box(x,y+r*.435,a,.419,r,.479,oak);
  if(full)for(const k of [-1,1])p.box(x+k*d*.183,y+r*.219,a,.267,r*.46,.392,oak);
 }
 p.box(x,y+r+.22,z,.524,.548,w+.689,slate);
 p.box(x,y-.733,z,d*.653,.21,w*.781,shadow);
 for(const s of [-1,1]){
  const a=z+s*(w*.5+.17);
  p.box(x,y+r+.463,a,.593,.799,.421,slate);
  for(const k of [-1,1])p.beam([x,y+r+.53,a],[x+.37*k,y+r+1.02,a],.116,slate);
 }
}

function portal(p,plot,gate,ground,full){
 const {x,w,d}=plot,{r,z}=gate,amida=gate===bridges[1];
 const h=amida?5.751:6.63,y=approach(x,z,ground,gate),u=d*.235;
 const body=amida?black:oak,trim=amida?gold:cedar;
 gateRoof(p,x,y+h,z,w,d,amida?3.82:4.73,amida,full);
 for(const s of [-1,1]){
  const a=z+s*(r+.452),b=z+s*(w*.5-2.131);
  const side=Math.abs(a-b),m=(a+b)*.5;
  p.box(x,y+1.992,m,.63,4.997,side,body);
  p.box(x,y+.22,m,1.23,1.272,side,granite);
  p.box(x-1.63,y+1.904,a,2.77,4.341,.232,amida?black:shadow);
  for(const k of [-1,1]){
   const v=x+k*u;
   if(s>0)p.box(v,y+h-1.192,z,.464,.631,w-3.221,body);
   p.panel(x+.336*k,y+2.443,m,side-.191,3.192,'lattice',amida?'#a8926f':'#d7af84',k*east);
   for(const e of [a,b]){
    column(p,v,y-.316,e,h-1.12,.349,full&&e===a);
    p.box(v,y+h-1.31,e,1.04,.38,1.46,trim);
    if(!full)continue;
    p.box(v+.223*k,y+h-.976,e,1.67,.306,.96,body);
    p.box(v+.891*k,y+h-.997,e,.45,.381,.592,trim);
    p.box(v+.94*k,y+h-.713,e,1.63,.196,1.161,body);
    p.beam([v,y+h-2.03,e],[v,y+h-1.36,e-s*.968],.186,trim);
    p.beam([v,y+h-2.13,e],[v+k*1.11,y+h-.969,e],.176,body);
   }
   if(!full)continue;
   p.box(v+k*.291,y+h-1.525,m,.218,.112,side+.513,trim);
   p.panel(v+k*.253,y+h-1.143,m,side-.497,.411,amida?'frieze':'bracket','#ddceab',k*east);
   for(let j=0;j<4;j++){
    const a=z+(j-1.5)*r*.483;
    p.box(v+.24*k,y+h-1.121,a,.292,.38,.126,trim);
   }
  }
  if(full){
   p.box(x,y+h-1.332,a,d*.623,.57,.53,body);
   p.box(x,y+h-1.034,b,d*.601,.358,.48,oak);
   for(let i=0;i<4;i++)p.box(x-1.63,y+.58+i*1.07,a-s*.151,2.88,.173,.104,amida?gold:bronze);
   for(let j=-2;j<=2;j++)p.box(x+.48*j,y+3.86,a-s*.151,.046,.919,.099,trim);
  }
 }
 p.box(x,y+h-1.16,z,d*.287,1.094,2*r+.643,shadow);
 p.panel(x+u+.286,y+h-1.148,z,r*1.633,.563,'frieze','#f7e9c6',east);
 p.panel(x-u-.286,y+h-1.148,z,r*1.633,.563,'frieze','#dfcea6',-east);
}

function smallGate(p,x,y,z,w,d,r,full){
 const base=y+4.269;
 gateRoof(p,x,base,z,w,d,2.157,false,false);
 for(const s of [-1,1]){
  const a=z+s*(r+.37),b=z+s*(w/2-1.341),m=(a+b)/2;
  const run=Math.abs(a-b);
  p.box(x,y+1.591,m,.428,4.26,run,shadow);
  for(const k of [-1,1]){
   const v=x+k*d*.217;
   column(p,v,y-.19,a,3.777,.236);
   p.box(v,y+3.275,z,.399,.446,w-1.399,oak);
   p.panel(x+k*.228,y+1.731,m,run-.04,2.548,'lattice','#dec5a9',k*east);
   if(full)column(p,v,y-.16,b,3.691,.198);
  }
 }
}

function outerGate(p,ground,full){
 // Somon stands across Horikawa over the public Shōmen-dōri passage.
 const z=-2711.36,x=-1776.43,y=ground(x,z)+.078;
 smallGate(p,x,y,z,12.28,6.592,2.267,full);
 if(!full)return;
 for(const s of [-1,1]){
  const a=z+s*3.664;
  p.box(x-2.89,y+.284,a,2.71,1.03,1.89,granite);
  p.box(x-2.91,y+1.33,a,.468,2.124,.448,oak);
  p.beam([x-3.12,y+1.46,a],[x-1.18,y+2.86,a],.157,oak);
 }
}

function screen(p,{x,z,w},full){
 const y=terrace;
 p.box(x,y+.359,z,1.249,1.173,w-1.07,'#a69f8f');
 p.box(x,y+1.956,z,.628,2.51,w-.46,clay);
 p.box(x,y+3.239,z,1.559,.282,w,shadow);
 for(const s of [-1,1]){
  const u=x+s*1.06;
  for(let i=-2;i<=2;i++){
   const a=z+i*w/5,b=w/10;
   p.quad([u,y+3.256,a-b],[u,y+3.256,a+b],[x,y+3.934,a+b],[x,y+3.934,a-b],'#d6d5cf','kawara');
   p.panel(x+s*.321,y+2.091,a,w/5-.093,1.89,'grain','#846244',s*east);
   if(full)p.box(x+s*.328,y+2.046,a-b,.11,2.626,.103,shadow);
  }
 }
 p.box(x,y+3.956,z,.429,.296,w+.416,slate);
 p.box(x+.419,y+2.012,z,.175,1.496,4.637,shadow);
 p.panel(x+.514,y+2.012,z,4.483,1.339,'gate','#fff',east);
 if(full){
  p.box(x+.447,y+1.823,z-3.893,.142,1.416,2.071,bronze);
  p.panel(x+.533,y+1.823,z-3.893,1.904,1.281,'plan','#fff',east);
 }
}

export function eastEntrances(p,{plots},ground,full){
 for(const gate of bridges.slice(0,2))portal(p,plots.get(gate.id),gate,ground,full);
 screen(p,plots.get(99182224),full);outerGate(p,ground,full);
}

export function sideEntry(p,ground,north,full){
 const gate=bridges[north?2:3];
 if(north)smallGate(p,-1834.87,terrace,gate.z,6.93,4.96,gate.r,full);
 else smallGate(p,-1820.37,ground(-1820.37,-2590.22)+.117,gate.z,10.41,8.091,gate.r,full);
}

// Tsuijibei. Light clay over a battered stone base, with five narrow
// pale courses and a shallow, continuous tiled cap.
export function compoundWall(p,x,z,u,v,y,h,full){
 const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
 const n=Math.ceil(length/(full?4.86:11));
 const at=(i,w,d)=>[x+i*(u-x)/n+dz*w,y+d,z+i*(v-z)/n-dx*w];
 for(let i=0;i<n;i++){
  for(const s of [-1,1]){
   const wall=(a,b,lo,hi,tint,key)=>p.quad(at(i,a*s,lo),at(i+1,a*s,lo),at(i+1,b*s,hi),at(i,b*s,hi),tint,key);
   wall(.697,.538,-1.37,.593,'#aeaba3','stone');
   wall(.461,.461,.588,h,clay);
   wall(.784,.784,h-.171,h+.073,'#b5b7b9','endTiles');
   wall(.842,0,h,h+.472,'#e1dfd9','kawara');
   if(full)for(let j=0;j<5;j++)wall(.467,.467,h-.406-j*.16,h-.337-j*.16,'#f7eed9');
  }
 }
 p.beam(at(0,0,h+.48),at(n,0,h+.48),.172,slate);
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
