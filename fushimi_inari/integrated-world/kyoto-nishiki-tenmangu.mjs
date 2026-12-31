import {nishikiCourt} from './kyoto-nishiki-court.mjs';
import {shopFrame} from './kyoto-shop-wares.mjs';
import {marketZ} from './kyoto-nishiki-plan.mjs';
import {marketAspect} from './kyoto-nishiki-paint.mjs';

const granite='#ada899',ash='#7b776d',bronze='#5c513b',patina='#434637',plaster='#ebe0c5';
const black='#251c18',cedar='#683b25',red='#ad3024',ring='#a87636',gold='#f3c05f',warm='#ffe9b2';
const tile='#44484b',hemp='#c6a267',violet='#46354c';

function shimenawa(f,w,h,v){
 const {pt,p,shaft}=f;
 const at=t=>h+.194*(t*t-.9);
 for(let j=-3;j<3;j++)shaft([w*j/3,at(j/3),v],[w*(j+1)/3,at((j+1)/3),v],.046,hemp,4);
 for(let i=-2;i<=2;i++){
  const u=i*w*.385,y=at(i*.385)-.027;
  for(let j=0;j<3;j++){
   const x=u+j%2*.074,g=y-j*.078;
   p.quad(pt(x-.039,g,v+.028),pt(x+.054,g,v+.028),
    pt(x+.039,g-.091,v+.03),pt(x-.054,g-.091,v+.03),plaster,'room');
  }
 }
}

// The unusual stone lintel actually extends into the adjoining buildings.
// https://www.kyoto-kawaramachi.or.jp/history/nishikitenmangu/
function torii(p,ground){
 const x=-520.527,z=marketZ(x);
 const f=shopFrame(p,{x,z,a:-1.524},ground(x,z)+.062);
 const {shaft,box,face,panel,pt}=f;
 for(const side of [-1,1]){
  const a=side*1.367;
  shaft([a,-.149,0],[a*.914,3.897,0],.183,granite,10);
  shaft([a,-.064,0],[a,.324,0],.227,ash,8);
  shaft([a,.322,0],[a,.376,0],.242,granite,8);
  shaft([a*.914,3.597,0],[a*.914,3.901,0],.257,granite,8);
  box(side*1.677,3.128,0,.151,.358,.25,ash);
 }
 box(0,3.183,0,4.258,.186,.223,granite);
 box(0,3.813,0,5.69,.186,.373,ash);
 box(0,3.961,0,4.484,.211,.433,granite);
 for(const d of [-1,1]){
  const u=1.681*d,v=3.193*d;
  const a=pt(u,4.056,.212),b=pt(v,4.354,.212);
  p.quad(pt(u,3.817,.212),pt(v,4.125,.212),b,a,granite);
  p.quad(a,b,pt(v,4.354,-.212),pt(u,4.056,-.212),ash);
  p.quad(pt(u,3.817,-.212),pt(v,4.125,-.212),pt(v,4.354,-.212),pt(u,4.056,-.212),granite);
 }
 box(0,3.569,.157,.628,1.038,.197,ash);
 p.tri(pt(-.381,4.071,.292),pt(.381,4.071,.292),pt(0,4.262,.292),granite);
 face(0,3.567,.263,.516,.993,black);
 panel(0,3.569,.275,.325,.884,'tenma','#edc667');
 shimenawa(f,1.308,3.026,.129);
}

function lantern(f,x,y,z,mark,full){
 const {p,pt,panel}=f;
 if(!full){
  f.face(x,y,z,.322,.452,warm,'lamp');
  f.panel(x,y,z+.016,.124,.341,mark);
  return;
 }
 const n=8;
 const at=(j,h,r)=>pt(x+Math.sin((j+.5)*Math.PI*2/n)*r,y+h,z+Math.cos((j+.5)*Math.PI*2/n)*r);
 for(let j=0;j<n;j++){
  const a=at(j,-.156,.189),b=at(j+1,-.156,.189),c=at(j+1,.164,.189),d=at(j,.164,.189);
  p.quad(a,b,c,d,warm,'lamp',.94,1.19);
  p.quad(d,c,at(j+1,.239,.092),at(j,.239,.092),warm,'lamp',1.12,.82);
  p.quad(at(j,-.24,.099),at(j+1,-.24,.099),b,a,warm,'lamp',.74,1);
 }
 const v=z+(full?.178:.137);
 panel(x,y,v,mark==='plum'?.195:.125,mark==='plum'?.201:.354,mark);
 if(full){
  f.face(x,y-.242,z,.206,.043,black);
  f.face(x,y+.241,z,.194,.048,black);
 }
}

function gate(p,ground,full){
 const x=-496.709,z=-4216.594;
 const f=shopFrame(p,{x,z,a:-Math.PI/2},ground(x,z)+.089);
 const {box,panel,face,jamb,shelf}=f;
 for(const d of [-1,1]){
  const u=d*1.539;
  box(u,1.906,-.09,.254,4.105,.298,cedar);
  box(u,.148,-.09,.329,.432,.411,ash);
  box(u,2.831,-.11,.474,.291,.728,black);
  box(d*2.234,1.324,-.868,.432,2.926,1.921,cedar);
  jamb(d*2.122,1.508,-2.641,3.095,5.262,cedar,'lattice');
  if(full){
   face(u,1.663,.082,.204,.844,black);
   panel(u,1.669,.089,.193,.547,'tenma','#f6c15e');
   for(let j=0;j<4;j++)lantern(f,d*1.857,.838+j*.568,.273,j===2?'plum':'donor',true);
   box(d*1.854,1.611,.082,.048,2.496,.069,black);
  }
 }
 for(const y of [2.868,3.426,3.998,4.548]){
  box(0,y,.036,5.349,.088,.133,black);
  face(0,y+.024,.113,5.197,.024,ring);
 }
 box(0,3.174,-.208,5.215,1.91,.261,cedar);
 panel(0,2.573,-.041,1.829,1.829/marketAspect('shrine'),'shrine');
 for(const d of [-1,1]){
  face(d*1.192,2.678,-.039,.353,.053,gold);
  face(d*1.192,2.472,-.039,.353,.053,gold);
 }
 face(0,2.234,-.037,3.042,.051,gold);
 for(let j=0;j<3;j++)for(let i=-5;i<=5;i++){
  const mark=j===1&&i%3===0?'plum':i%2?'tenma':'donor';
  lantern(f,i*.449,3.138+j*.569,.263,mark,full);
 }
 box(0,4.642,-.47,5.412,.151,1.86,tile);
 box(0,4.781,-.63,5.139,.141,1.382,black);
 box(0,2.797,-2.633,4.576,.264,5.256,cedar);
 if(full){
  for(const h of [-.688,-2.581,-4.581])shelf(0,2.656,h,2.146,.132,warm,'lamp');
  for(const d of [-1,1])for(const t of [-1.402,-2.843,-4.281]){
   box(d*1.843,1.406,t,.234,2.987,.208,red);
   lantern(f,d*1.342,2.292,t,'plum',true);
  }
 }
}

// Main hall and hanging offerings. https://nishikitenmangu.or.jp/grounds/
function hall(p,ground,full){
 const x=-485.71,z=-4216.667,w=8.324;
 const f=shopFrame(p,{x,z,a:-Math.PI/2},ground(x,z)+.088);
 const {pt,box,shelf,face,panel}=f;
 box(0,2.107,-3.779,w,4.531,7.582,cedar);
 box(0,.196,-3.144,w+.161,.689,8.866,ash);
 face(0,2.101,.036,w-.285,3.471,black);
 for(const i of [-2,-1,1,2])panel(i*1.463,1.69,.084,1.319,2.217,'lattice');
 face(0,1.692,.087,1.38,2.224,black);
 for(const d of [-1,1]){
  face(d*.627,1.738,.106,.097,2.228,ring);
  face(d*.452,1.758,.123,.041,1.874,woodColor);
 }
 face(0,1.505,.15,1.248,.114,ring);
 face(0,2.288,.15,1.268,.054,gold);
 for(const u of [-3.761,-2.269,2.269,3.761]){
  box(u,2.134,.613,.203,3.699,.201,red);
  box(u,3.655,.863,.451,.216,1.426,cedar);
  face(u,3.651,1.587,.164,.16,gold);
 }
 box(0,3.533,.977,w+.322,.281,1.519,cedar);
 box(0,3.763,1.778,w+.91,.149,.251,black);
 const ridge=pt(0,6.571,-3.718);
 for(const d of [1,-1]){
  const u=d*(w*.5+.728),a=pt(u,4.213,2.047),b=pt(u,4.213,-8.365);
  p.tri(a,b,ridge,tile);
  p.tri(d>0?a:b,pt(-u,4.213,d>0?2.047:-8.365),ridge,tile);
  p.quad(pt(u,3.814,2.047),pt(u,3.814,-8.365),b,a,black);
 }
 box(0,4.054,-3.172,w+1.376,.381,10.437,tile);
 box(0,6.39,-3.678,.513,.472,.561,bronze);
 for(let i=-2;i<=2;i++){
  face(i*.849,2.969,1.041,.817,.812,violet,'room');
  face(i*.849,2.661,1.055,.803,.036,warm);
  if(i%2===0)panel(i*.849,3.072,1.067,.332,.331,'plum');
 }
 box(0,1.059,1.147,2.881,.762,.811,woodColor);
 box(0,1.421,1.155,3.043,.099,.912,black);
 face(0,.924,1.563,2.686,.044,gold);
 face(0,1.265,1.563,2.686,.044,gold);
 panel(0,3.933,2.11,1.841,1.841/marketAspect('shrine'),'shrine');
 if(!full)return;
 // Mirror behind the animated suzu.
 for(let i=0;i<12;i++){
  const disk=(q,r,v)=>pt(Math.sin(q*Math.PI/6)*r,1.934+Math.cos(q*Math.PI/6)*r,v);
  p.tri(pt(0,1.934,.187),disk(i,.243,.187),disk(i+1,.243,.187),i%3?'#b2c8b9':'#e4d4a6','room');
  p.quad(disk(i,.247,.187),disk(i+1,.247,.187),disk(i+1,.295,.187),disk(i,.295,.187),gold,'lamp');
 }
 for(let j=-8;j<=8;j++)shelf(j*.16,1.48,1.146,.083,.731,ring,'room');
 for(const d of [-1,1]){
  lantern(f,2.502*d,2.802,1.584,'tenma',true);
  f.shaft([2.502*d,3.03,1.584],[2.502*d,3.574,1.584],.024,black,3);
 }
 shimenawa(f,2.316,3.507,1.697);
 for(let j=0;j<3;j++)box(0,.386-j*.135,1.392+j*.302,3.246,.173,.346,granite);
}
const woodColor='#995a32';

export function templeLimits(ground,block,cover){
 const y=ground(-496.7,-4216.59);
 cover.push({id:'nishiki-tenmangu',floor:y-.12,roofY:y+2.668,points:[
  [-497.12,y,-4218.61],[-491.515,y,-4218.61],[-491.515,y,-4214.518],[-497.12,y,-4214.518]
 ]});
 block(-482.26,-4216.667,10.721,8.31);
 block(-489.712,-4218.682,2.058,1.084);
 block(-489.623,-4214.67,1.451,.939);
 for(const d of [-1,1]){
  block(-496.51,-4216.594+d*1.836,1.552,.863);
  block(-520.528,-4217.361+d*1.376,.422,.426);
 }
}

export function drawTenmangu(p,ground,full){
 torii(p,ground);gate(p,ground,full);hall(p,ground,full);
 if(full)nishikiCourt(p,ground);
 for(const [start,end,w,n]of [[-525.797,-503.103,1.791,5],[-497.738,-487.176,1.342,4]]){
  const at=(j,d)=>{
   const x=start+(end-start)*j/n,z=(x< -500?marketZ(x):-4216.659)+d*w;
   return [x,ground(x,z)+.128,z];
  };
  for(let i=0;i<n;i++)p.quad(at(i,1),at(i+1,1),at(i+1,-1),at(i,-1),'#d7d3c8','floor');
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
