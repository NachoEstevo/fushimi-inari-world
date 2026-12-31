import {red,lacquer,oxblood,gold,jade,pine,cream,granite,ink,frame,
 palaceRoof,post,capitals,inscription,pendant,balcony,ashlar} from './kyoto-okazaki-timber.mjs';
import {heianFloor} from './kyoto-okazaki-grade.mjs';

const south=-Math.PI/2;
const sides=[-1,1];

function doors(q,side,full){
 const x=side*3.551;
 for(const z of [-8.593,8.593]){
  q.box(side*2.186,2.264,z,2.495,4.527,4.004,cream);
  q.panel(x,2.428,z,3.87,3.939,'latticeRed',cream,-south*side);
  q.box(x,1.264,z,.217,.184,3.97,red);
  q.box(x,3.841,z,.317,.236,3.97,lacquer);
 }
 if(!full)return;
 for(const z of [-4.402,0,4.402])for(const j of sides){
  const v=z+j*1.911;
  q.box(side*1.311,2.15,v,2.369,4.265,.165,lacquer);
  for(const y of [.379,1.295,3.041,3.982]){
   q.box(side*1.31,y,v,2.423,.143,.207,pine);
   q.box(side*.219,y,v, .229,.187,.237,gold);
  }
 }
}

// Bronze lanterns and the coffered ceiling continue through the three
// clear passageways. The two outer bays are closed, not walkable portals.
export function otenmon(p,full){
 const q=frame(p,891.753,50.935,-5375.997,south);
 const columns=[-10.599,-6.591,-2.201,2.201,6.591,10.599];
 for(const s of sides){
  doors(q,s,full);
  for(const v of columns){
   post(q,s*3.44,v,0,4.684,.314,full);
   capitals(q,s*3.44,4.732,v,.664,s,full);
  }
  for(const v of [-6.591,-2.201,2.201,6.591])if(full)post(q,s*.616,v,0,4.56,.282,false);
  for(const h of [4.213,4.714,5.289])q.box(s*(3.49+(h-4)*.799),h,0,.373,.287,22.921,red);
  for(const v of [-8.593,-4.401,0,4.401,8.593]){
   const w=Math.abs(v)>7?3.995:4.364;
   q.panel(s*3.939,4.934,v,w,.832,'latticeRed',cream,-south*s);
   if(v!==0||s<0)pendant(q,s*4.694,4.161,v,full,.292);
   if(full){
    q.panel(s*4.059,4.481,v,.489,.489,'kiku',gold,-south*s);
    const a=v-w/2,b=v+w/2;
    q.quad([0,4.921,a],[s*3.702,4.921,a],[s*3.702,4.921,b],[0,4.921,b],cream,'soffit');
    q.box(0,4.588,v,7.375,.169,.14,red);
   }
  }
 }
 q.box(0,5.238,0,7.844,.59,21.493,oxblood);
 for(const z of columns)q.box(0,4.557,z,10.89,.45,.382,lacquer);
 for(const s of sides){
  q.box(0,4.984,s*10.599,10.693,.713,.395,red);
  q.box(0,2.537,s*10.524,6.458,4.999,.294,cream);
 }
 palaceRoof(q,0,6.31,0,26.419,14.675,2.394,full);
 q.box(0,7.99,0,8.363,1.464,18.328,red);
 q.box(0,8.758,0,9.332,.355,19.297,oxblood);
 q.box(0,10.477,0,5.557,3.216,15.897,cream);
 for(const s of sides){
  balcony(q,s*4.516,8.936,0,19.094,full);
  for(const j of [-2,-1,0,1,2]){
   const v=j*3.155;
   q.panel(s*2.808,10.419,v,2.969,2.849,'latticeRed',cream,-south*s);
   if(full&&j!==0)pendant(q,s*3.967,11.167,v,true);
  }
  for(const v of [-7.875,-4.725,-1.575,1.575,4.725,7.875]){
   post(q,s*3.009,v,8.942,2.728,.197,false);
   capitals(q,s*3.009,11.645,v,.56,s,full);
  }
  q.box(s*3.125,11.525,0,.323,.223,16.491,red);
  q.box(s*3.723,12.226,0,.39,.256,17.741,red);
  q.panel(0,10.465,s*7.996,5.413,2.997,'latticeRed',cream,s===1?0:Math.PI);
  q.box(0,9.715,s*9.46,9.102,.158,.126,red);
 }
 inscription(q,4.238,10.597,0,1.192,3.025,'oten');
 palaceRoof(q,0,12.866,0,21.573,13.241,4.229,full,true);
}

function stair(q,x,z,w,h,n,full){
 const run=n*.31;
 for(let i=1;i<=n;i++){
  const u=x+run-(i-.5)*.31;
  q.box(u,i*h/n-.162,z,.319,.324,w,i%2?granite:'#c0bcad');
  if(full)q.box(u+.145,i*h/n-.032,z,.041,.046,w,'#e2dccb');
 }
 for(const s of sides){
  const v=z+s*w/2;
  q.beam([x,h,v],[x+run,.059,v],.182,granite,4,true);
  q.beam([x,h+.842,v],[x+run,.901,v],.077,red,6);
  for(const i of [0,.5,1]){
   const a=x+i*run,y=(1-i)*h;
   q.box(a,y+.439,v,.132,.971,.122,red);
   q.box(a,y+.973,v,.173,.129,.169,gold);
  }
 }
}

export function daigokuden(p,ground,full){
 const x=889.614,z=-5497.294;
 const q=frame(p,x,heianFloor(x,z,ground),z,south);
 ashlar(q,0,0,.939,40.793,18.61);
 for(const v of [-10.569,0,10.569])stair(q,9.299,v,v?3.913:7.918,.939,6,full);
 q.box(0,3.714,0,10.972,5.514,35.817,cream);
 q.box(0,6.775,0,14.467,.92,37.515,oxblood);
 for(const s of sides){
  q.box(s*8.194,1.055,0,1.561,.241,39.872,red);
  q.box(s*7.827,6.481,0,.451,.318,39.973,red);
  q.box(s*7.194,5.327,0,.457,.388,39.19,lacquer);
  q.box(0,3.859,s*18.046,12.746,5.539,.475,lacquer);
  for(let j=-4;j<=4;j++){
   const v=j*3.932;
   q.panel(s*5.532,3.326,v,3.832,4.23,Math.abs(j)<=2?'shutter':'latticeRed',cream,-south*s);
   q.panel(s*6.793,5.916,v,3.932,.804,'latticeRed',cream,-south*s);
   if(s<0)continue;
   if(j!==0)pendant(q,8.592,5.393,v,full,.293);
   if(full){
    q.panel(7.43,5.326,v,.593,.593,'kiku',gold,-south);
    q.quad([5.588,5.221,v-1.937],[8.211,5.221,v-1.937],[8.211,5.221,v+1.937],
     [5.588,5.221,v+1.937],cream,'soffit');
    if(Math.abs(j)<3){
     q.box(6.983,1.987,v,1.486,.798,3.172,pine);
     q.box(6.983,2.399,v,1.585,.11,3.333,ink);
     for(let k=-3;k<=3;k++)q.box(7.763,2.005,v+k*.39,.067,.75,.058,gold);
    }
   }
  }
  for(let j=-4.5;j<=4.5;j++){
   const v=j*3.932;
   post(q,s*7.137,v,1.114,4.523,.31,s>0&&full);
   capitals(q,s*7.137,5.702,v,.783,s,full&&s>0);
  }
  for(const v of [5.5,16.347])balcony(q,9.156,.941,s*v,v===5.5?3.694:7.339,full);
  for(const u of [-4.334,0,4.334])post(q,u,s*18.328,.946,5.402,.276,false);
 }
 palaceRoof(q,0,7.652,0,43.002,22.138,5.776,full,true);
 inscription(q,9.021,6.301,0,4.036,1.415,'great');
}

// The paired Byakkorō and Sōryūrō towers each have a central upper room
// and four smaller projecting corner roofs over the lower gallery.
export function cornerPavilion(p,ground,x,z,full){
 const q=frame(p,x,heianFloor(x,z,ground),z,south);
 ashlar(q,0,0,.69,15.68,15.99);
 q.box(0,3.218,0,10.104,5.142,10.186,cream);
 q.box(0,6.827,0,6.129,4.398,6.109,red);
 palaceRoof(q,0,5.177,0,15.502,15.529,2.947,full);
 for(const s of sides){
  for(const j of sides){
   const u=s*5.613,v=j*5.619;
   q.box(u,2.496,v,4.557,3.593,4.549,lacquer);
   q.panel(u+s*2.299,2.475,v,3.342,2.492,'latticeRed',cream,s*-south);
   q.panel(u,2.471,v+j*2.297,3.342,2.492,'latticeRed',cream,j>0?0:Math.PI);
   post(q,u+s*2.21,v+j*2.21,.697,3.241,.209,full);
   palaceRoof(q,u,4.372,v,5.616,5.679,1.577,false);
  }
  q.panel(5.142*s,2.506,0,6.071,3.371,'shutter',cream,-south*s);
  q.panel(3.105*s,7.754,0,5.684,2.207,'latticeRed',cream,-south*s);
  q.panel(0,7.754,3.105*s,5.684,2.207,'latticeRed',cream,s===1?0:Math.PI);
  balcony(q,s*3.981,6.739,0,7.873,full);
  q.box(0,7.478,s*3.912,7.902,.136,.126,red);
  for(const v of [-3,-1,1,3])post(q,s*3.096,v,6.734,2.219,.167,false);
 }
 palaceRoof(q,0,9.444,0,9.613,9.217,3.016,full,true);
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
