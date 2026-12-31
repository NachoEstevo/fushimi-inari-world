import {shopFrame,vessel} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';
import {paving} from './kyoto-shop-hachijo.mjs';

const charcoal='#2a3235',glass='#809a9f',stone='#c3bfb5',ivory='#ede9d9',pearl='#f9f6f1';
const bronze='#957753',marble='#493c35',silver='#a5aaa7',red='#c53c2b',gold='#d6ad67',warm='#fff1c4';

// OSM service 965482754 and the parking stub near 798538983 graze
// PLATEAU's L-shaped post office. Trim only those corners. Hankyu also
// steps back from footway 569146422 and the lane on its west side.
function wing(p,ground,solids,row,d,h,tint){
 const {x,z,w}=row,y=ground(x,z)+.061;
 const f=shopFrame(p,row,y),{pt,box}=f;
 box(0,h*.5-.539,-d/2,w,h+1.078,d,tint);
 box(0,h-.394,-d/2,w+.073,.943,d+.219,stone);
 solids.push({p:[[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(([u,v])=>{
  const [l,,r]=pt(u,0,v);return [l,r];
 })});
 return f;
}

function endWall(f,a,side,w,d){
 const [x,y,z]=f.pt(side*w*.5,0,-d*.5);
 return shopFrame(f.p,{x,z,a:a+side*Math.PI/2},y);
}

// Recessed bands of glazing, outlined with pale cast concrete. A few
// offices retain their lights after closing. The entrance wall faces east.
function bands(f,x,z,w,n,style){
 const {face,panel}=f,b=w/n,hotel=style==='hotel',front=style==='front';
 const floors=hotel?8:7,step=hotel?3.12:3.668;
 const lo=hotel?7.066:5.161;
 face(x,lo+floors*step*.5,z,w,floors*step,hotel?ivory:front?charcoal:'#c0bdb5');
 for(let j=0;j<floors;j++){
  const y=lo+(j+.5)*step;
  const height=hotel?2.347:front?3.04:2.21;
  for(let i=0;i<n;i++){
   const u=x+(i+.5-n*.5)*b,lit=(i*3+j*5+Math.round(w))%17===7;
   const width=b*(hotel?.703:front?.946:.872);
   if(lit){
    face(u,y,z+.039,width,height,'#e3c98f','room',.54,.98);
    face(u,y,z+.047,.072,height,charcoal);
    face(u,y+height*.36,z+.051,width,.058,charcoal);
   }else panel(u,y,z+.039,width,height,'glass',front?'#b2c2c2':'#94aaaa');
   if(hotel){
    const a=y+height*.5,l=u-width*.5,r=u+width*.5;
    f.p.tri(f.pt(l,a,z+.053),f.pt(l+.343,a,z+.053),f.pt(l,a-.353,z+.053),ivory);
    f.p.tri(f.pt(r,a,z+.053),f.pt(r-.343,a,z+.053),f.pt(r,a-.353,z+.053),ivory);
   }
  }
  face(x,y-height*.5-.077,z+.064,w,.148,hotel?stone:silver);
  if(front)face(x,y+height*.5+.135,z+.053,w,.33,stone);
 }
 for(let j=0;j<=n;j+=hotel?2:4){
  const k=x+(j-n*.5)*b;
  face(k,lo+floors*step*.5,z+.106,.133,floors*step,hotel?stone:front?silver:'#b1a99b');
  f.jamb(k+.067,lo+floors*step*.5,z+.074,floors*step,.067,hotel?ivory:charcoal,'paper');
 }
}

function postMark(f,u,h,d,w,tint){
 for(const y of [.36,.086])f.face(u,h+w*y,d,w,w*.138,tint,'room');
 f.face(u,h-w*.19,d,w*.162,w*.529,tint,'room');
}

function letterbox(f,u){
 const {face,box}=f;
 vessel(f,u,0,.67,[[0,.257],[.107,.257,charcoal],[.151,.213,silver],[1.262,.214,red],
  [1.284,.246,'#972419'],[1.372,.246,red],[1.433,.171,red],[1.455,.068,'#e84e36']],red,10);
 box(u,.953,.871,.334,.421,.085,red);
 face(u,1.089,.922,.264,.063,charcoal);
 face(u,1.154,.929,.284,.031,pearl);
 face(u,.883,.924,.221,.208,pearl);
 for(let j=0;j<3;j++)face(u,.835+j*.051,.933,.173,.022,j?charcoal:red);
 postMark(f,u,.596,.901,.247,pearl);
}

// Japan Post, 843-12 Higashishiokōjichō. The main entrance and the
// cylindrical postbox sit against the plaza frontage, clear of the crossing.
function postOffice(p,ground,solids){
 const row={x:-1394.681,z:-2152.275,w:53.821,a:1.5975},depth=66.92;
 const f=wing(p,ground,solids,row,depth,32.47,stone);
 const {box,face,panel,shelf}=f;
 bands(f,0,.021,row.w-.084,16,'front');
 box(3.208,34.604,-30.162,32.191,4.527,42.95,'#b3afa9');
 box(21.131,37.49,-34.656,12.611,6.306,30.922,silver);
 for(const side of [-1,1]){
  const wall=endWall(f,row.a,side,row.w,depth);
  bands(wall,side*11.761,.024,42.644,12,'office');
  wall.face(0,2.317,.02,depth,5.59,'#857d72');
  for(let i=0;i<9;i++)wall.panel(side*(30-i*6.491),2.738,.048,4.13,1.863,'glass');
 }
 face(0,2.381,.039,row.w,6.537,charcoal);
 for(let j=-14;j<=14;j++){
  const u=j*1.844,door=Math.abs(j+1)<4;
  panel(u,1.932,.061,1.773,3.723,'glass',door?'#f1f4e6':'#bfd0ce');
  face(u,1.102,.076,1.773,.071,silver);
  if(!door)face(u,.306,.104,1.78,.548,stone);
  if(j%4===0){
   face(u,2.044,.253,.492,5.61,silver);
   f.jamb(u+.246,2.044,.154,5.61,.198,charcoal,'paper');
  }
 }
 // The long lower light is under the fascia, shielding the written faces.
 box(-1.764,4.237,.794,24.979,.392,1.79,charcoal);
 face(-1.764,4.32,1.704,24.932,.09,stone);
 for(let j=-4;j<=4;j++)shelf(-1.763+j*2.697,4.011,1.41,2.397,.126,warm,'lamp');
 face(-1.764,5.884,.35,20.74,3.05,'#273136');
 for(const [key,y,w] of [['postJa',6.551,9.83],['postEn',5.214,10.131]])panel(-1.764,y,.375,w,w/signAspect(key),key);
 for(const d of [-1,1]){
  const u=d*8.376-1.764;
  box(u,5.937,.391,2.111,2.108,.163,red);
  postMark(f,u,5.967,.489,1.48,pearl);
 }
 letterbox(f,-9.441);
 box(8.93,1.013,.448,1.417,2.075,.807,red);
 panel(8.93,1.505,.863,1.31,.733,'rows');
 face(8.93,1.13,.879,1.274,.058,warm,'lamp');
 face(8.93,.271,.884,1.14,.202,charcoal);
 box(9.219,.829,.861,.46,.29,.071,charcoal);
 face(9.224,.871,.913,.258,.034,pearl);
 paving(p,ground,row,2.474);

 const north={x:-1477.413,z:-2216.086,w:65.615,a:-3.11486};
 const g=wing(p,ground,solids,north,44.21,32.464,'#b8b4aa');
 bands(g,0,.021,north.w,20,'office');
 bands(endWall(g,north.a,1,north.w,44.21),0,.024,43.973,12,'office');
 g.face(0,2.318,.045,north.w,5.729,stone);
 g.box(0,4.788,.503,north.w,.476,.987,silver);
 g.face(0,4.81,1.014,north.w,.199,red);
 for(let j=-6;j<=6;j++){
  const u=j*4.936,service=j< -3;
  g.face(u,2.06,.071,4.442,4.201,service?'#787a75':charcoal);
  if(service)for(let i=0;i<12;i++)g.face(u,.172+.342*i,.085,4.299,.048,stone);
  else{
   for(const d of [-1,1])g.panel(u+d*1.087,2.157,.089,2.097,3.457,'glass');
   g.face(u,1.142,.126,4.269,.089,silver);
  }
  g.shelf(u,4.532,.846,2.535,.124,warm,'lamp');
 }
 g.box(7,4.864,1.036,6.964,1.21,.157,red);
 postMark(g,4.277,4.883,1.14,.821,ivory);
 g.panel(7.673,4.877,1.134,5.143,5.143/signAspect('postJa'),'postJa');
}

function canopy(f){
 const {p,pt}=f;
 const arch=(angle,y)=>pt(-.61+8.71*Math.cos(angle),y,.501+3.736*Math.sin(angle));
 for(let j=0;j<16;j++){
  const a=j*Math.PI/16,b=a+Math.PI/16;
  p.quad(arch(a,4.098),arch(b,4.098),arch(b,4.683),arch(a,4.683),marble);
  p.tri(arch(a,4.105),arch(b,4.105),pt(-.61,4.105,.501),bronze,'room');
  p.tri(arch(a,4.675),arch(b,4.675),pt(-.61,4.675,.501),stone);
  p.beam(arch(a,4.099),arch(b,4.099),.035,warm,3);
 }
}

// Kyoto New Hankyu Hotel, surveyed 32 m street wall and 44.7 m plant room.
// https://www.hankyu-hotel.com/hotel/hh/kyotoshh/info
function hankyu(p,ground,solids){
 const row={x:-1355.468,z:-2246.044,w:44.862,a:.00484};
 const f=wing(p,ground,solids,row,20.973,32.287,ivory);
 const {box,face,panel,shelf}=f;
 bands(f,0,.039,row.w,14,'hotel');
 for(const d of [-1,1]){
  const wall=endWall(f,row.a,d,row.w,20.973);
  bands(wall,0,.017,20.891,6,'hotel');
  wall.face(0,2.431,.027,20.935,6.527,marble);
  for(let j=-4;j<=4;j++)wall.panel(j*2.279,2.32,.042,2.168,3.891,'glass');
 }
 box(-12.183,17.428,-32.282,17.198,32.885,22.643,stone);
 box(-.044,33.052,-11.858,43.541,1.848,13.843,stone);
 box(-7.612,38.996,-12.881,10.289,11.137,15.616,'#d5c8b6');
 for(let i=0;i<6;i++)face(-7.612,39.84+i*.456,-5.049,9.083,.142,'#a49a8a');
 face(0,2.873,.074,row.w,7.913,marble);
 for(let i=-12;i<=12;i++){
  const u=i*1.782;
  panel(u,2.084,.101,1.699,3.896,i%4||Math.abs(i)<3?'glass':'window');
  face(u,1.296,.116,1.697,.087,gold,'room');
  if(i%4===0)face(u-.871,2.467,.223,.219,5.713,bronze);
  shelf(u,4.07,1.271,1.571,.132,warm,'lamp');
 }
 box(0,4.328,.721,row.w,.424,1.482,bronze);
 face(0,5.723,.086,row.w,2.371,marble);
 for(const y of [4.826,6.596])face(0,y,.137,row.w,.071,gold,'room');
 const w=12.99;
 panel(-.613,5.702,.203,w,w/signAspect('hankyu'),'hankyu');
 canopy(f);
 paving(p,ground,row,2.84);
}

// Small island outside the east wall, on the existing PLATEAU lot.
// Wrap its glass on the return as the walking approach is oblique.
function information(p,ground){
 const center={x:-1388.103,z:-2163.551,a:.01684};
 const y=ground(center.x,center.z)+.058;
 const body=shopFrame(p,center,y);
 body.box(0,2.465,0,2.886,5.775,9.082,charcoal);
 body.box(0,5.38,0,3.182,.324,9.426,bronze);
 body.box(0,6.457,0,2.715,1.981,8.993,glass);
 const ridge=body.pt(0,7.772,0);
 for(const d of [-1,1]){
  const a=body.pt(1.57*d,7.342,-4.801*d),b=body.pt(1.57*d,7.342,4.801*d);
  const c=body.pt(-1.57*d,7.342,4.801*d);
  p.tri(a,b,ridge,marble);p.tri(b,c,ridge,marble);
 }
 for(let j=0;j<4;j++){
  const a=center.a+j*Math.PI/2,r=j%2?1.453:4.555,n=j%2?5:2,w=j%2?9.064:2.824;
  const {face,panel}=shopFrame(p,{...center,a},y);
  for(let i=0;i<n;i++){
   const u=(i+.5-n*.5)*w/n;
   panel(u,1.475,r,w/n-.13,2.705,'glass');
   face(u,1.223,r+.031,w/n-.132,.067,ivory);
   face(u,3.572,r,w/n-.131,1.194,'#677775');
  }
  const l=j%2?3.496:1.48;
  face(0,4.467,r+.046,l,.246,bronze);
  panel(0,3.581,r+.036,1.412,.945,'map');
  face(0,2.921,r+.049,w-.084,.064,warm,'lamp');
 }
}

export function shioLandmarks(p,ground,solids){
 information(p,ground);
 postOffice(p,ground,solids);
 hankyu(p,ground,solids);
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
