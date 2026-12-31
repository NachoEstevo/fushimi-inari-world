import {frame} from './kyoto-kiyomizu-timber.mjs';
import {roof,cedar,ash,plaster,charcoal,ridge,frontage} from './kyoto-kenninji-timber.mjs';
import {lantern} from './kyoto-kenninji-halls.mjs';
import {axis,terrace} from './kyoto-kodaiji-access.mjs';
import {lamps,steps} from './kyoto-kodaiji-grounds.mjs';

const dark='#453128',lacquer='#723721',gold='#cda04f';
function portal(parts,plots,id,full){
 const north=id===541086517,{x,z}=plots.get(id),p=frame(parts,x,terrace,z,axis+(north?0:-Math.PI/2));
 const half=north?1.219:1.134;
 for(const s of [-1,1]){
  const u=s*half;
  p.box(u,.064,0,.371,.263,.659,ash);
  p.beam([u,.186,0],[u,2.783,0],.163,cedar,full?7:4);
  p.box(u,2.49,0,.212,.148,1.719,charcoal);
  p.box(u+.119*s,1.123,0,.167,2.233,1.417,dark);
 }
 p.box(0,2.313,0,half*2+.463,.199,.28,cedar);
 roof(p,3.781,north?2.891:2.348,2.851,1.149,full,'gable');
}

export function kaizando(parts,plots,full){
 const {x,z}=plots.get(541086536),p=frame(parts,x,terrace,z,axis);
 p.box(0,.199,0,11.906,1.072,13.366,'#afa994');
 p.box(0,.716,0,12.244,.159,13.649,'#cabfab');
 p.box(0,2.614,0,9.293,4.337,10.676,plaster);
 frontage(p,9.418,10.753,.787,3.682,3,3,full);
 roof(p,13.758,15.248,4.859,4.691,full,'shingle');
 const porch=frame(p,0,0,5.77,0);
 for(const s of [-1,1]){
  p.beam([4.87*s,.731,5.641],[4.87*s,4.434,5.641],.244,cedar,full?8:5);
  p.beam([1.77*s,.731,5.884],[1.77*s,4.426,5.884],.223,cedar,full?8:5);
  p.box(1.77*s,3.913,5.932,.848,.218,1.171,cedar);
  p.panel(3.239*s,2.178,5.391,2.521,2.594,'shoji','#d3c4a2');
 }
 p.box(0,3.843,5.974,7.211,.219,.238,dark);
 p.panel(0,3.592,6.143,1.781,.684,'hall');
 roof(porch,6.145,4.346,4.615,1.533,false,'gable');
 for(let i=0;i<4;i++)p.box(0,.018+i*.181,7.508-.243*i,3.79,.214,.285,i%2?'#a09b88':ash);
 for(const id of [541086517,664765012])portal(parts,plots,id,full);
 if(full)for(const [x,z] of lamps.slice(7,11))lantern(parts,x,z,terrace,.862);
}

// The covered gallery climbs from Kaisandō to the sanctuary. Build
// the pitched roof and supporting legs along the measured diagonal
// rather than rotating a rigid building into the banks of the pond.
export function garyoro(parts,grade,full){
 const p=frame(parts,829.417,0,-3767.417,-.129);
 const n=full?12:8,length=30.118;
 function y(t){return 76.202+5.186*t+.172*Math.sin(6.283*t);}
 function at(j,h,z){return [length*j/n,y(j/n)+h,z];}
 for(let j=0;j<n;j++){
  const a=(h,z)=>at(j,h,z),b=(h,z)=>at(j+1,h,z);
  p.quad(a(0,-1.351),b(0,-1.351),b(0,1.351),a(0,1.351),'#deba92','square');
  for(const s of [-1,1]){
   p.quad(a(2.618,2.078*s),b(2.618,2.078*s),b(3.684,0),a(3.684,0),'#cab899','bark');
   p.quad(a(2.412,2.074*s),b(2.412,2.074*s),b(2.618,2.078*s),a(2.618,2.078*s),cedar,'grain');
   p.quad(a(-.411,1.363*s),b(-.411,1.363*s),b(.043,1.363*s),a(.043,1.363*s),dark,'grain');
   p.beam(a(2.286,1.278*s),b(2.286,1.278*s),.147,charcoal);
   p.beam(a(.771,1.278*s),b(.771,1.278*s),.074,cedar);
   const bottom=74.487-y(j/n);
   p.beam(a(bottom,1.233*s),a(2.66,1.233*s),.139,cedar);
   if(full){
    p.beam(a(.378,1.261*s),b(.378,1.261*s),.055,cedar);
    p.beam(a(-.363,1.234*s),b(-1.882,1.234*s),.092,dark);
    p.box(...a(2.184,1.236*s),.611,.141,.659,cedar);
    for(let i=1;i<4;i++)p.box(...at(j+i*.25,.364,1.26*s),.064,.731,.066,cedar);
   }
  }
  p.beam(a(3.699,0),b(3.699,0),.141,ridge);
 }
 if(full)for(const [x,z] of lamps.slice(11,13)){
  const y=grade(x,z);
  parts.box(x,y-.193,z,.78,.437,.78,'#66634e');
  lantern(parts,x,z,y,.889);
 }
}

export function otamaya(parts,plots,full){
 const {x,z}=plots.get(541086532),p=frame(parts,x,81.39,z,axis);
 p.box(0,-2.217,0,11.79,4.116,10.879,'#827965');
 for(const s of [-1,1]){
  const wall=frame(p,0,0,0,s<0?-Math.PI/2:0);
  const d=s<0?5.921:5.468,w=s<0?10.862:11.79;
  for(let i=0;i<4;i++)wall.panel(w*((i+.5)/4-.5),-1.847,d,w*.25,3.285,'stone','#8e8b7e');
 }
 p.box(0,-.176,0,12.044,.31,11.036,ash);
 p.box(0,1.613,0,8.349,3.716,8.271,dark);
 frontage(p,8.486,8.411,0,3.942,3,3,full);
 roof(p,13.412,13.75,4.227,4.914,full,'shingle');
 for(const s of [-1,1]){
  p.box(s*1.793,1.831,4.873,.226,3.736,.227,lacquer);
  p.box(s*1.793,3.31,4.873,.891,.269,.753,cedar);
  p.box(s*1.793,1.067,4.873,.239,.079,.234,gold);
  p.panel(s*.762,1.774,4.286,1.465,3.211,'door','#b68558');
  p.panel(s*.762,2.066,4.292,.481,.48,'drape');
  p.box(s*2.28,.792,4.953,.122,1.604,.134,lacquer);
  p.box(s*3.681,.815,4.953,2.88,.119,.138,lacquer);
  if(full)for(let i=0;i<6;i++)p.box(s*(2.626+i*.421),.36,4.967,.082,.759,.082,cedar);
 }
 p.panel(0,3.124,5.014,1.475,.639,'amida');
 p.box(0,3.494,4.883,5.993,.266,.24,lacquer);
 roof(frame(p,0,0,5.098,Math.PI/2),4.261,6.178,3.892,1.934,full,'gable');
 for(let i=0;i<10;i++)p.box(0,-.227*i-.226,5.147+i*.17,3.772,.47,.193,i%2?'#a79e8c':'#b2a995');
}

function kasatei(p,full){
 // Low thatched canopy over an umbrella-like ring of bamboo rafters.
 p.box(0,1.037,0,3.683,2.874,3.887,'#b59769');
 const n=full?12:8;
 const edge=(j,h)=>[2.49*Math.cos(2*Math.PI*j/n),h,2.565*Math.sin(2*Math.PI*j/n)];
 for(let j=0;j<n;j++){
  const a=edge(j,2.426),b=edge(j+1,2.426);
  p.quad(edge(j,2.197),edge(j+1,2.197),b,a,'#695134','grain');
  p.tri(a,b,[0,4.671,0],j%2?'#90714c':'#836243');
  if(full)p.beam(edge(j,2.239),[0,4.654,0],.048,'#baa171');
 }
 p.panel(-.91,1.153,1.973,1.676,1.992,'lattice');
 p.panel(.91,1.126,1.981,1.349,1.413,'shoji');
 p.panel(-1.854,1.231,0,1.772,1.173,'shoji','#e8c68e',-Math.PI/2);
 const side=frame(p,1.851,0,0,Math.PI/2);
 side.panel(-.743,1.194,.041,1.379,1.67,'lattice','#ecd7b3');
 side.panel(.845,1.362,.04,1.601,1.19,'shoji','#fff1d4');
 for(const u of [-1.897,-.038,1.888])side.box(u,.973,.026,.136,2.831,.163,cedar);
 for(const y of [.172,.713,2.071])side.box(0,y,.06,3.831,.106,.172,cedar);
 if(full)for(let j=0;j<12;j++){
  const u=-1.814+j*.329;
  side.beam([u,-.271,.082],[u,.699,.082],.042,'#99733c');
 }
}
export function teaHouses(parts,plots,grade,paths,full){
 steps(parts,paths,grade,false);
 const kas=plots.get(522959927),shi=plots.get(542345560);
 kasatei(frame(parts,kas.x,89.643,kas.z,axis-.11),full);
 const p=frame(parts,shi.x,90.927,shi.z,axis);
 p.box(0,.651,0,4.942,3.128,3.943,'#b3986b');
 frontage(p,5.046,4.005,.083,2.288,3,2,false,'shoji');
 p.box(0,2.569,0,5.752,.22,4.138,charcoal);
 for(const u of [-2.466,0,2.466])for(const v of [-1.811,1.811])p.box(u,3.562,v,.163,2.16,.157,cedar);
 p.box(0,3.081,1.891,5.113,.103,.114,charcoal);
 p.panel(0,3.642,-1.872,4.983,2.146,'shoji','#c6aa8b');
 roof(p,6.476,5.317,4.681,1.923,full,'shingle');
 const link=frame(parts,910.967,90.329,-3726.318,Math.PI/2+axis);
 link.box(0,1.036,0,7.25,2.932,1.456,'#85623b');
 for(const x of [-2.751,-.916,.916,2.751]){
  link.panel(x,1.406,.735,1.72,1.681,'lattice','#ead9b7');
  link.box(x-.873,.992,.77,.124,3.157,.127,cedar);
 }
 link.box(0,.53,.764,7.332,.153,.216,'#49301e');
 roof(link,7.763,1.993,2.469,.676,false,'gable');
 if(full)for(const [x,z] of lamps.slice(13))lantern(parts,x,z,grade(x,z),.753);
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
