import {shopFrame,vessel} from './kyoto-shop-wares.mjs';
import {seiganCourt as y,seiganStep as rise} from './kyoto-sanjo-access.mjs';

const z=-4477.32,granite='#d4c4af',sand='#b7a38b',ash='#7c7869',gold='#dba859',rose='#c16f62';
const bronze='#695342',dark='#40342c',slate='#47474c',paper='#fff2d0',vermillion='#aa3929';

export function seiganLimits(block,cover){
 block(-467.04,z-1.981,.231,.157);
 block(-467.04,z+1.981,.231,.157);
 block(-472.24,-4479.48,.42,.38);
 block(-472.24,-4475.17,.42,.38);
 block(-472.19,-4473.31,.471,1.47);
 block(-471.81,-4471.16,1.18,1.564);
 cover.push({id:'seiganji-eaves',floor:y-.416,roofY:y+7.592,
  points:[[-463,y,z-2.372],[-466.951,y,z-2.372],[-466.951,y,z+2.372],[-463,y,z+2.372]]});
}

function eave(f,u,h,v,w,d,k){
 const {p,pt,face,shelf}=f;
 for(let i=-3;i<3;i++){
  const a=i*w/6,b=a+w/6,r=i*i*.029,q=(i+1)*(i+1)*.029;
  p.quad(pt(u+a,h+r,v),pt(u+b,h+q,v),pt(u+b*.88,h+k,v-d),pt(u+a*.88,h+k,v-d),'#b7bbbe','slate');
  p.quad(pt(u+a,h+r-.168,v),pt(u+b,h+q-.168,v),pt(u+b,h+q,v),pt(u+a,h+r,v),slate);
  p.quad(pt(u+a,h+r-.167,v),pt(u+b,h+q-.167,v),pt(u+b*.88,h-.27,v-d),pt(u+a*.88,h-.27,v-d),dark);
 }
 face(u,h-.31,v-d*.412,w*.869,.193,rose);
 shelf(u,h-.261,v-d*.582,w*.856,d*.786,granite,'paper');
}

function fanTomb(f){
 const {pt,p,box}=f;
 box(0,.257,0,1.535,.578,.874,ash);
 box(0,.55,0,1.721,.14,1.009,sand);
 for(let i=0;i<13;i++){
  const a=i*.184-1.196,b=a+.184;
  const at=(t,r,v)=>pt(Math.sin(t)*r,.683+Math.cos(t)*r,v);
  p.quad(at(a,.26,.14),at(b,.26,.14),at(b,1.139,.14),at(a,1.139,.14),i%2?sand:granite);
  p.tri(pt(0,.676,.16),at(a,.992,.16),at(a+.019,.992,.16),bronze);
 }
 box(0,.671,.166,.127,.094,.03,gold);
}

export function seiganji(p,full){
 const base=-462.788;
 const f=shopFrame(p,{x:base,z,a:-Math.PI/2},y);
 const {box,face,shelf,panel,shaft}=f;
 // The short public stair on OSM 862874100 meets a second flight
 // through the central gate. The main hall remains on its survey lot.
 shelf(0,0,6.94,4.164,4.026,granite,'street');
 for(let i=0;i<2;i++){
  shelf(0,-i*.148,9.099+i*.305,4.116,.307,granite,'paper');
  face(0,-i*.148-.088,9.252+i*.305,4.13,.179,sand);
 }
 for(let j=0;j<9;j++){
  const v=4.993-j*.352,h=(j+1)*rise/9;
  shelf(0,h,v-.176,4.125,.357,granite,'paper');
  face(0,h-.086,v,4.133,.176,sand);
  if(full)face(0,h-.016,v+.008,4.135,.023,granite);
 }
 shelf(0,rise,1.01,4.195,1.774,granite,'street');
 face(0,4.326,.029,12.7,8.881,'#e8bda9');
 for(const s of [-1,1]){
  face(s*4.213,3.117,.141,3.251,6.725,granite);
  panel(s*4.221,3.413,.164,2.891,3.063,'lattice','#ac7963');
  face(s*4.155,1.709,.297,3,.244,rose);
  box(s*3.317,3.499,.4,.372,6.39,.361,rose);
  face(s*4.433,.685,.187,3.444,1.821,sand);
  box(s*2.269,.432,5.195,.269,1.317,8.124,granite);
  box(s*2.273,1.092,5.175,.36,.144,8.218,ash);
 }
 face(0,4.34,.089,5.104,6.748,rose);
 box(0,4.992,.416,4.852,2.956,.386,granite);
 face(0,3.343,.624,3.935,3.613,dark);
 panel(0,2.971,.639,3.361,2.798,'lattice','#c18e64');
 panel(0,5.019,.644,.544,1.331,'seigan');
 for(let j=-1;j<=1;j++)face(1.703*j,3.1,.68,.129,3.15,rose);
 for(const s of [-1,1]){
  box(s*2.16,2.778,.999,.43,5.471,.461,rose);
  box(s*2.16,.513,1.212,.553,1.061,3.966,granite);
  box(s*2.032,3.57,3.619,.324,5.198,.332,rose);
  box(s*2.032,1.23,3.619,.472,.87,.49,sand);
  box(s*2.032,5.784,3.619,.858,.257,.703,rose);
  shaft([s*1.981,.763,4.927],[s*1.981,2.336,1.795],.044,bronze,6);
  shaft([s*1.981,.054,4.421],[s*1.981,1.004,4.421],.042,bronze,5);
  const a=s*2.158;
  box(a,.868,9.452,.362,2.742,.362,ash);
  face(a,.999,9.646,.298,2.148,granite);
  panel(a,1.729,9.656,.266,.663,'seigan');
  if(full){
   const u=s*1.162;
   shaft([u,5.31,2.716],[u,5.74,2.716],.036,bronze);
   vessel(f,u,4.331,2.716,[[0,.11],[.094,.177,dark],[.255,.254,paper,'lamp'],
    [.842,.237,paper,'lamp'],[.971,.154,dark]],gold,8);
   face(u,4.793,2.973,.127,.162,vermillion);
  }
 }
 eave(f,0,6.357,4.214,5.817,3.836,1.545);
 eave(f,0,7.473,1.277,12.966,1.772,.941);
 f.jamb(-2.403,2.876,5.593,6.056,7.144,'#c59883');
 for(let j=0;j<5;j++){
  f.jamb(-2.345,3.926,2.97+j*1.206,1.894,1.016,'#976557','lattice');
  f.jamb(-2.334,1.791,2.97+j*1.206,.738,1.016,'#9c594e','lattice');
 }
 shelf(-2.403,5.416,5.719,.851,7.418,ash,'slate');
 f.jamb(-1.979,5.319,5.683,.189,7.495,slate,'paper');
 box(0,5.634,3.529,4.307,.339,.437,rose);
 for(let i=0;i<5;i++){
  const u=i*.617-1.235;
  face(u,5.339,3.593,.605,.54,['#49716d','#fff2ca','#c3523d','#eeba57','#63415f'][i],'room');
 }
 box(4.018,.953,9.398,1.538,1.57,.2,bronze);
 panel(4.018,1.048,9.508,1.126,1.182,'seiganBoard');
 eave(f,4.018,1.881,9.686,1.959,.531,.295);
 fanTomb(shopFrame(p,{x:-471.81,z:-4471.16,a:-Math.PI/2},y-.184));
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
