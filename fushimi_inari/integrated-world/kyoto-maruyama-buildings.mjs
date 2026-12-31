import {frame,lamp,ink,oak,white} from './kyoto-kiyomizu-timber.mjs';
import {shopRoof} from './kyoto-seiryuen-shops.mjs';

const slate='#444a49',stone='#a79b83',trim='#e1ceb0',copper='#547064',brick='#bd8e5b';
const pair=[-1,1];
function hip(p,w,d,h){
 const top=h+2.431;
 for(const s of pair){
  p.quad([-w,h,s*d],[w,h,s*d],[w*.417,top,0],[-w*.417,top,0],slate,'stone');
  p.tri([s*w,h,-d],[s*w,h,d],[s*w*.417,top,0],slate);
  for(const j of pair)p.beam([s*w,h,j*d],[s*w*.417,top,0],.098,copper);
  p.box(s*w*.519,top-.011,-d*.317,.887,2.601,1.227,brick);
  p.box(s*w*.519,top+1.27,-d*.317,1.097,.249,1.425,trim);
 }
 p.box(0,top,0,w*.878,.214,.351,copper);
}
function windows(q,k,count,full){
 for(let i=0;i<count;i++){
  const x=2*k*((i+.5)/count-.5);
  for(let j=0;j<3;j++){
   if(j===0&&Math.abs(x)<2.681)continue;
   const y=j*4.213+2.394;
   q.panel(x,y,.013,1.732,2.62,'window');
   if(full&&j<2)q.box(x,y-1.327,.089,2.006,.124,.296,trim);
  }
 }
}
function guesthouse(p,w,d,full,annex=false){
 const a=w*.5,b=d*.5;
 p.box(0,-1.317,0,w,3.011,d,stone);
 p.box(0,2.213,0,w,4.416,d,trim);
 p.box(0,8.533,0,w,8.376,d,brick);
 for(const h of [.411,4.418,8.609,12.741])p.box(0,h,0,w+.491,.322,d+.49,trim);
 p.box(0,13.025,0,w+.782,.331,d+.821,slate);
 for(const s of pair){
  for(const north of [true,false]){
   const q=north?frame(p,0,0,s*b,s===1?0:Math.PI):frame(p,s*a,0,0,s*Math.PI/2);
   const k=north?a:b,n=Math.floor(k/2.05);
   for(let i=0;i<2;i++)q.panel(0,6.495+4.146*i,.012,2*k-.06,3.791,'brick');
   windows(frame(q,0,0,.032,0),k,n,full);
   if(full)for(const u of pair){
    q.box(u*(k-.368),6.624,.041,.536,12.496,.323,trim);
    q.box(u*(k-.368),12.236,.067,.822,.461,.438,stone);
   }
  }
 }
 if(annex){shopRoof(p,w+.98,d+1.01,13.466);return;}
 // The east portico has four Ionic columns, an arched entry and
 // pale stone below the yellow upper storeys.
 p.box(0,.283,b+1.193,7.533,.599,2.941,trim);
 p.panel(0,2.209,b+.054,2.628,3.221,'window');
 p.box(0,4.604,b+1.075,7.912,.482,3.299,trim);
 p.box(0,4.86,b+1.075,8.206,.177,3.511,stone);
 for(const x of [-3.171,-2.193,2.193,3.171]){
  p.beam([x,.524,b+2.294],[x,4.46,b+2.294],.229,trim,full?10:6);
  for(const h of [.682,4.148])p.box(x,h,b+2.294,.652,.282,.65,stone);
 }
 for(let j=0;j<9;j++){
  const at=i=>[1.403*Math.cos(i*Math.PI/9),3.123+1.093*Math.sin(i*Math.PI/9),b+.131];
  p.beam(at(j),at(j+1),.156,stone);
 }
 p.panel(0,4.562,b+2.737,1.741,.521,'frieze');
 hip(p,a+.471,b+.466,13.172);
}

// Wall materials and doorway detail are described by Chōrakukan.
// https://chourakukan.co.jp/goods/goods-1316/
// https://chourakukan.co.jp/goods/goods-1319/
export function villa(p,grade,full){
 guesthouse(frame(p,678.72,grade(678.72,-4003.2),-4003.2,Math.PI*.5+.041),17.321,26.674,full);
 guesthouse(frame(p,653.62,grade(653.62,-4005.86),-4005.86,.117),20.574,12.535,false,true);
}
function teahouse(q,w,d,full){
 const k=d*.5;
 q.box(0,-1.02,0,w,2.241,d,stone);
 q.box(0,1.614,0,w,3.049,d,oak);
 const n=Math.max(1,Math.round(w/2.017));
 for(let j=0;j<n;j++){
  const x=w*((j+.5)/n-.5);
  q.panel(x,1.528,k+.012,w/n-.024,2.63,'lattice');
  if(full)q.box(x-w/(2*n),1.553,k+.031,.11,3.106,.107,ink);
 }
 q.box(0,.547,k+.317,w+.146,.938,.711,oak);
 q.box(0,1.049,k+.349,w+.208,.092,.766,'#c09d6c');
 for(const sign of pair){
  const x=sign*w*.438;
  q.box(x,1.566,k+.731,.144,3.211,.136,oak);
  if(full)lamp(q,.88*x,2.191,k+.775,.245);
 }
 q.panel(0,2.77,k+.843,1.487,.482,'hall');
 shopRoof(q,w+1.098,d+2.072,3.373);
}
export const stalls=[
 [699.09,-4027.163,Math.PI+.136,14.112,17.524],[713.31,-4031.13,Math.PI+.083,9.317,11.123],
 [747.35,-4081.09,Math.PI-.109,4.44,4.85],[619.84,-4075.16,.222,4.492,3.422],
 [647.93,-4108.14,-.195,5.077,4.921]
];
export function stores(p,grade,full){
 for(const [x,z,a,w,d] of stalls)teahouse(frame(p,x,grade(x,z),z,a),w,d,full);
}
function gallery(p,w,h,full){
 const k=5.691;
 p.box(0,-1.051,0,w,2.579,k*2,stone);
 p.box(0,h*.536,0,w,h-.311,k*2,'#734834');
 p.box(0,h-.031,0,w+.49,.381,k*2+.568,ink);
 const n=Math.ceil(w/2.875);
 for(let i=0;i<n;i++){
  const u=w*((i+.5)/n-.5);
  p.panel(u,2.114,k+.014,w/n-.12,3.718,'lattice');
  p.panel(u,5.71,k+.014,w/n-.12,2.231,'lattice');
  if(full)p.box(u-w/(2*n),3.618,k+.074,.14,6.983,.179,oak);
 }
 shopRoof(p,w+1.266,12.991,h+.252);
 const a=w*.51;
 p.quad([-a,4.133,k+1.62],[a,4.133,k+1.62],[a,4.827,k],[-a,4.827,k],white,'kawara');
 p.box(0,4.111,k+1.584,2*a,.193,.192,ink);
 p.panel(0,3.635,k+.316,2.114,.776,'amida');
 if(full)for(const s of pair)lamp(p,s*2.353,3.354,k+.899,.33);
}
export function westHall(p,grade,full){
 for(const x of [636.857,667.49]){
  const z=-4026.147-.157*(x-652.124);
  gallery(frame(p,x,grade(x,z),z,Math.PI+.156),30.372,7.233,full);
 }
}
export function buildingBounds(block,cover,plan){
 for(const [x,z,a,w,d] of stalls){
  block(x,z,Math.max(w,d*.719),d);
  const floor=plan.grade(x,z),c=Math.cos(a),s=Math.sin(a);
  const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w*c/2+v*d*s/2,floor,z+v*d*c/2-u*w*s/2]);
  cover.push({id:'maruyama-'+x,floor,roofY:floor+2.911,points});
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
