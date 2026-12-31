import {shopFrame} from './kyoto-shop-wares.mjs';
import {aspect} from './kyoto-sanjo-paint.mjs';

// Former Tatsuike Primary School. The listed wings, café and the
// footprint of the lawn have independent PLATEAU/OSM outlines.
// https://kyotomm.jp/en/info/
const school='#d3a866',stone='#c6ae8b',pale='#f1dfb9',frame='#47443e',cream='#fff3d7';
const wood='#755239',gold='#f7ce48',dark='#282627',red='#ae3d34';
const gate=-4974.285;
const benches=[[-1223.67,-4931.16,0],[-1212.64,-4931.21,0],[-1206.6,-4945.52,-Math.PI/2],
 [-1226.31,-4966.272,Math.PI/2],[-1226.31,-4971.52,Math.PI/2],[-1212.369,-4956.45,-.24]];
const trees=[[-1202.4,-4933.95],[-1202.52,-4939.76],[-1202.36,-4948.92],[-1202.49,-4954.03],
 [-1202.24,-4959.81],[-1202.06,-4967.3],[-1216.28,-4975.46],[-1221.05,-4977.54]];
export const schoolTrees=trees.map(([x,z],i)=>({x,z,r:1.82+i*5%7*.135,s:10698152+i,kind:'tree'}));

export function schoolLimits(block,cover){
 for(const [x,z,a]of benches)block(x,z,a<-1||a>1?.729:2.637,a<-1||a>1?2.636:.729);
 for(const [x,z]of trees)block(x,z,.535,.535);
 for(const s of [-1,1])block(-1201.341,gate+s*1.935,.701,.579);
 block(-1201.016,-4949.318,.182,43.792);
 block(-1202.13,-4929.03,.471,.612);
 block(-1229.842,-4942.475,2.31,9.541);
 block(-1229.618,-4952.1,2.943,6.042);
 block(-1229.161,-4964.791,1.083,6.925);
 block(-1210.067,-4965.312,.492,11.331);
 block(-1222.986,-4975.47,12.503,.401);
 cover.push({id:'manga-gate',floor:42.4,roofY:47.82,
  points:[[-1202.63,43.8,gate-2.6],[-1199.892,43.8,gate-2.6],
   [-1199.892,43.8,gate+2.6],[-1202.63,43.8,gate+2.6]]});
}

function schoolWing(f,width,bays,full){
 const {panel,face,shelf,jamb}=f;
 const b=width/bays;
 face(0,4.143,0,width,10.13,school);
 for(let i=0;i<bays;i++){
  const u=b*(i+(1-bays)*.5);
  for(const h of [1.739,4.912,7.811]){
   face(u,h,.047,b-.349,2.116,pale);
   panel(u,h,.07,b-.466,1.971,'glass',i%5===3?'#c4bb9c':'#cfd3cb');
   if(!full)continue;
   face(u,h-.976,.149,b-.191,.134,stone);
   for(const s of [-1,1])jamb(u+s*(b/2-.206),h,.112,1.919,.097,frame,'paper');
  }
  face(u-b/2+.193,4.731,.192,.359,8.785,'#eac087');
 }
 face(0,.263,.118,width,.868,'#ae9071');
 for(const h of [3.267,6.418,9.278]){
  face(0,h,.231,width+.059,.247,pale);
  shelf(0,h-.119,.128,width+.059,.221,stone,'paper');
 }
 face(0,9.492,.226,width+.129,.196,frame);
}

function entrance(f,full){
 const {face,shelf,panel,box}=f;
 const name='京都国際マンガミュージアム';
 face(0,2.226,.394,6.623,4.538,stone);
 for(const s of [-1,1]){
  box(2.733*s,2.132,.813,.911,4.325,1.514,stone);
  face(2.733*s,2.241,1.588,.654,2.786,'#ead4ab');
  panel(s*.994,2.18,.598,1.926,2.711,'glass');
  panel(2.733*s,2.284,1.613,.569,.532,'manga');
  face(1.23*s,2.133,.619,.058,.826,gold);
  box(2.062*s,3.834,1.478,.422,.332,2.249,school);
  box(2.062*s,3.589,1.172,.416,.227,1.657,stone);
  box(2.061*s,3.398,.963,.382,.151,1.044,school);
  box(2.368*s,.324,1.556,.371,1.053,2.923,stone);
 }
 box(0,4.172,1.394,7.564,.479,2.956,'#e3c482');
 face(0,4.479,2.875,7.573,.169,frame);
 const w=6.024;
 face(0,3.416,2.763,w+.211,.994,dark);
 panel(0,3.416,2.784,w,w/aspect(name),name);
 for(let i=0;i<5;i++){
  const h=.723-i*.143,v=1.062+i*.435;
  shelf(0,h,v,4.46,.444,pale,'paper');
  face(0,h-.099,v+.216,4.481,.197,stone);
 }
 if(full){
  for(const s of [-1,1])shelf(1.414*s,3.902,2.326,.966,.133,cream,'lamp');
  face(0,6.112,.311,2.61,2.53,dark);
  panel(0,6.112,.345,2.511,2.36,'manga');
 }
}

function atrium(f,full){
 const {panel,face,shelf,box}=f;
 for(let i=-2;i<3;i++){
  const u=i*3.446;
  for(const h of [1.668,4.767,7.876])panel(u,h,.211,3.437,3.104,'glass','#d8f3f8');
  face(u-1.665,4.665,.249,.094,9.551,frame);
 }
 for(const h of [3.186,6.331,9.36])face(0,h,.297,17.178,.156,frame);
 shelf(0,9.446,-4.858,17.256,10.216,frame,'vault');
 box(0,3.113,.769,17.277,.148,1.143,frame);
 if(!full)return;
 for(const i of [-1,1])panel(i*5.017,4.951,.322,1.922,3.322,i>0?'film2':'film');
}

function grass(p,ground){
 const at=(x,z)=>[x,ground(x,z)+.071,z];
 for(let i=0;i<6;i++)for(let j=0;j<9;j++){
  const x=-1231.52+4.709*i,z=-4975.63+5.312*j;
  const u=x+4.714,v=z+5.317;
  p.quad(at(x,z),at(u,z),at(u,v),at(x,v),'#80a54b','paper',.93,.93);
  for(let k=0;k<5;k++){
   const a=x+(i*23+j*33+k*17)%45*.099,b=z+(i*13+j*23+k*9)%50*.103;
   const y=ground(a,b)+.094;
   p.tri([a,y,b],[a+.108,y,b+.053],[a+.193,y,b+.018],k%2?'#6b9645':'#97ae5c');
  }
 }
 const line=(x,z,u,v)=>{
  const corner=(a,b)=>[a,ground(a,b)+.105,b];
  p.quad(corner(x,z),corner(u,z),corner(u,v),corner(x,v),'#cdbaa2','street');
 };
 for(let i=0;i<12;i++)line(-1231.543,-4976.1+4*i,-1227.97,-4972.1+4*i);
 for(let i=0;i<7;i++)line(-1228+4*i,-4975.878,-1224+4*i,-4972.776);
}

function wallOfBooks(f){
 const {face,shelf,jamb}=f;
 const inks=[red,'#38627c','#cb7428','#4e4b47',pale,'#65a29b'];
 face(0,1.141,0,6.876,2.18,wood);
 for(let i=-2;i<=2;i++){
  face(i*1.32,1.216,.043,1.204,1.644,cream,'shelf_paper');
  face(i*1.32,.438,.069,1.211,.042,wood);
  face(i*1.32,1.252,.069,1.211,.059,wood);
  if(i%2===0){
   for(let j=0;j<14;j++){
    const u=i*1.32+j*.083-.535;
    face(u,1.549,.075,.074,.418,inks[(7*j+i+14)%6],'room');
    face(u,1.672,.086,.068,.073,pale,'room');
   }
  }else f.panel(i*1.32,1.639,.115,.387,.658,i>0?'film':'film2');
 }
 for(const s of [-1,1])jamb(3.417*s,1.19,.172,2.344,.563,wood);
 shelf(0,2.297,.166,6.919,.717,wood,'paper');
 face(0,2.266,.537,6.924,.146,dark);
 shelf(0,2.174,.253,6.621,.096,warm,'lamp');
}
const warm='#ffdf99';

export function mangaSchool(p,ground,full){
 const place=(x,z,a=0)=>shopFrame(p,{x,z,a},ground(x,z)+.089);
 const east=Math.PI/2;
 grass(p,ground);
 schoolWing(place(-1231.429,-4942.64,east),31.557,10,full);
 schoolWing(place(-1216.823,-4979.872),31.384,10,full);
 entrance(place(-1231.364,-4952.072,east),full);
 atrium(place(-1231.411,-4966.778,east),full);
 const portal=place(-1201.341,gate,east),name='京都国際マンガミュージアム';
 for(const s of [-1,1]){
  portal.box(s*1.912,1.663,0,.568,3.617,.578,stone);
  portal.panel(s*1.912,1.691,.304,.459,.447,'manga');
 }
 portal.box(0,3.567,0,5.823,.311,2.617,frame);
 for(const s of [-1,1]){
  p.panel(...portal.pt(0,3.399,1.352*s),5.619,5.619/aspect(name),name,'#fff',s*east);
 }
 const cafe=place(-1209.474,-4965.156,-east);
 cafe.face(0,1.985,.004,13.144,4.262,'#654b36');
 for(let j=-2;j<=2;j++)cafe.panel(j*2.526,1.735,.142,2.422,2.87,'glass');
 cafe.face(0,3.445,.793,13.19,.411,frame);
 cafe.shelf(0,3.296,.396,13.246,.827,pale,'paper');
 cafe.panel(0,3.497,.834,2.005,2.005/aspect('喫茶室'),'喫茶室');
 const fence=place(-1201.016,-4949.326,east);
 fence.box(0,.191,0,43.553,.576,.213,stone);
 for(let j=-8;j<=8;j++)fence.box(j*2.647,.765,0,.099,1.229,.129,frame);
 for(let i=0;i<3;i++)fence.box(0,.635+i*.334,0,42.377,.059,.065,frame);
 const plaque=place(-1202.13,-4929.03,east);
 plaque.box(0,.837,0,.621,1.784,.468,frame);
 plaque.panel(0,1.156,.243,.478,.453,'manga');
 {
  wallOfBooks(place(-1229.373,-4964.791,east));
  for(const [x,z,a]of benches){
   const f=place(x,z,a);
   for(const d of [-1,1])f.box(d*.931,.181,0,.148,.456,.477,frame);
   for(let i=-1;i<=1;i++)f.box(0,.398,i*.184,2.613,.083,.171,wood);
   f.shelf(.213,.448,0,.266,.402,cream,x< -1220?'film':'film2');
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
