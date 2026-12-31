import {column,roof,rail,oak,cedar,shadow,bronze,granite} from './kyoto-honganji-timber.mjs';
import {northWing} from './kyoto-nishi-halls.mjs';
import {compoundWall,sideEntry} from './kyoto-nishi-gates.mjs';
import {terrace as y} from './kyoto-nishi-access.mjs';

const milk='#ddd5c1',teak='#694636';
function wing(p,{x,z,w,d},h,full){
 p.box(x,y+.166,z,d-1.127,1.596,w-1.029,granite);
 p.box(x,y+.38+h*.5,z,d-1.941,h-.64,w-1.921,milk);
 roof(p,x,y+h+.274,z,w,d,h*.464,false);
 const n=Math.ceil(w/3.45);
 for(const s of [-1,1]){
  const u=x+s*(d/2-.931);
  p.box(u,y+h-.437,z,.489,.682,w-1.014,teak);
  for(let i=0;i<n;i++){
   const a=z+(i+.5-n/2)*(w-1.93)/n;
   p.panel(u,y+h*.48,a,(w-1.99)/n-.174,h*.52,'lattice','#f0ceb1',s*Math.PI/2);
   if(full)p.box(u,y+h*.5,a-(w-1.93)/(2*n),.193,h-.111,.221,oak);
  }
 }
 for(const s of [-1,1]){
  const b=z+s*(w/2-.91);
  p.box(x,y+h-.51,b,d-1.056,.593,.467,teak);
  p.panel(x,y+h*.487,b,d-2.73,h*.531,'window','#dbccae',s>0?0:Math.PI);
 }
}

function drum(p,{x,z,w,d},full){
 p.box(x,y+.423,z,d-1.079,1.591,w-1.237,granite);
 p.box(x,y+2.931,z,d-1.591,3.717,w-1.696,milk);
 roof(p,x,y+4.466,z,w,d,2.18,false);
 p.box(x+2.031,y+7.132,z,8.426,5.476,7.684,milk);
 roof(p,x+2.031,y+10.125,z,11.78,11.786,3.383,full);
 for(const s of [-1,1]){
  const a=x+2.031+4.221*s;
  p.box(a,y+7.921,z,.317,2.836,7.974,shadow);
  p.panel(a+s*.176,y+7.923,z,7.812,2.513,'lattice','#dfc9ae',s*Math.PI/2);
  p.panel(x+2.031,y+7.926,z+s*3.881,8.146,2.553,'lattice','#ead8be',s>0?0:Math.PI);
  if(full)for(const k of [-1,1])p.box(a,y+8.117,z+k*3.845,.336,4.227,.346,oak);
  p.box(x+2.031,y+6.521,z+s*4.191,9.624,.213,1.231,oak);
  if(full)rail(p,x+2.031,y+6.648,z+s*4.685,9.041,true);
 }
}

function scripture(p,{x,z,w,d},full){
 // Raised sutra repository with black-and-white lower storey.
 p.box(x,y+.097,z,d-1.868,2.324,w-1.855,granite);
 p.box(x,y+3.083,z,d-3.31,4.751,w-3.32,shadow);
 p.box(x,y+6.11,z,d-3.241,3.861,w-3.275,milk);
 roof(p,x,y+8.289,z,w,d,4.389,full);
 for(const s of [-1,1]){
  const u=x+s*(d-3.221)/2,b=z+s*(w-3.245)/2;
  for(const [h,k,tint] of [[1.29,.127,granite],[4.19,.28,oak],[6.997,.204,oak],[7.586,.426,teak]]){
   p.box(u,y+h,z,.37,k,w-2.96,tint);
   p.box(x,y+h,b,d-2.96,k,.371,tint);
  }
  for(let j=-2;j<=2;j++){
   const v=z+j*2.247,a=x+j*2.247;
   p.panel(u,y+2.76,v,2.103,2.447,'lattice','#989381',s*Math.PI/2);
   p.panel(a,y+2.76,b,2.09,2.447,'lattice','#989381',s<0?Math.PI:0);
   if(full){
    p.box(u,y+4.61,v-1.127,.211,6.32,.19,oak);
    p.box(a-1.121,y+4.61,b,.201,6.321,.206,oak);
   }
  }
 }
 p.box(x,y+2.388,z+w/2-1.49,2.912,3.837,.47,bronze);
 p.panel(x,y+2.562,z+w/2-1.233,2.66,3.108,'lattice');
}

export function northernGrounds(p,{plots},ground,full){
 northWing(p,plots.get(99182275),full);
 drum(p,plots.get(99182469),full);scripture(p,plots.get(99182460),full);
 wing(p,plots.get(99182436),4.34,full);
 sideEntry(p,ground,true,full);
 compoundWall(p,-1827.12,-2852.374,-1826.97,-2843.37,y,2.577,full);
 compoundWall(p,-1826.83,-2838.84,-1825.826,-2775.61,y,2.577,full);
 compoundWall(p,-1929.37,-2861.814,-1911.27,-2861.814,y,2.49,false);
 compoundWall(p,-1902.56,-2861.814,-1827.03,-2861.814,y,2.49,false);
}

export function teaHouse(p,{plots},full){
 wing(p,plots.get(99182498),5.786,full);
 const {x,z,w,d}=plots.get(99182283);
 p.box(x,y+.06,z,d-.891,.187,w-.792,granite);
 for(const s of [-1,1])for(const k of [-1,1]){
  column(p,x+s*(d*.5-1.411),y+.155,z+k*(w*.5-.943),3.767,.216,full);
 }
 roof(p,x,y+4.51,z,w+.714,d+.468,2.018,full);
 // Broad stone Chōzuya basin and bronze spout.
 p.box(x,y+.671,z,d-3.581,1.136,w-3.353,'#908875');
 p.box(x,y+1.273,z,d-3.216,.237,w-3.012,'#b5ae9c');
 p.box(x,y+1.397,z,d-3.572,.019,w-3.556,'#5e9898');
 p.beam([x,y+1.286,z],[x,y+2.194,z],.283,'#355952',7);
 for(const s of [-1,1]){
  p.beam([x,y+2.06,z],[x+s*1.48,y+1.879,z],.156,'#507875',7);
  p.beam([x+s*1.442,y+1.86,z],[x+s*1.442,y+1.413,z],.028,'#b9d4d3',4);
 }
 if(full)for(let i=-4;i<=4;i++){
  p.beam([x+i*.588,y+1.48,z+.76],[x+i*.588,y+1.48,z+2.162],.047,'#c4ae7c',5);
  p.beam([x+i*.588,y+1.41,z+.76],[x+i*.588,y+1.563,z+.76],.171,'#cab47d',7,true);
 }
 compoundWall(p,-1825.64,-2765.01,-1824.92,-2718.39,y,2.714,full);
 compoundWall(p,-1824.871,-2705.12,-1820.41,-2593.561,y,2.714,full);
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
