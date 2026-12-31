import {paving} from './kyoto-shop-hachijo.mjs';
import {shopFrame} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';
import {streetside} from './kyoto-shop-shichijo.mjs';

const concrete='#ae9f8e';
const white='#e0ded5',plinth='#554b42',gold='#d8ab69',iron='#2c3339',marble='#332f2f',warm='#ffdfa6';
const parcel={x:-1530.682,z:-1864.453,a:-3.1154};

// The two vehicle loops cross PLATEAU 403 at (-1529.18, -1836.27).
// Open the court between the hotel wings and keep the service passage
// below the garden-facing block. The tallest roof is at 32.24 m.
// https://www.miyakohotels.ne.jp/kyoto-hachijo/access/
function guestRooms(f,x,z,width,cols,levels=9){
 const {face}=f;
 const step=width/cols;
 for(let j=0;j<levels;j++){
  const y=6.089+j*2.906;
  face(x,y-1.052,z+.019,width,.105,'#b2a797');
  for(let i=0;i<cols;i++){
   const u=x+(i-(cols-1)*.5)*step,lit=(i*19+j*3+(x|0))%13===2;
   face(u,y,z+.032,step*.695,1.472,lit?'#f5d08a':'#c3d1d5',lit?'window':'glass',.63,.986);
  }
 }
 for(let i=0;i<=cols;i+=4){
  const u=x+step*(i-cols*.5);
  face(u,4.68+levels*1.453,z+.042,.133,levels*2.906,'#b2aba3');
 }
 face(x,4.884+levels*2.906,z+.024,width,.291,'#a9a294');
}

function lobby(f,x,z,w,count){
 const {face,shelf,panel}=f;
 face(x,1.526,z,w,5.706,marble);
 const b=w/count;
 for(let i=0;i<count;i++){
  const u=x+(i-(count-1)/2)*b,door=i===count/2-1||i===count/2;
  panel(u,1.962,z+.048,b-.098,3.615,door||i%3?'glass':'window',door?'#fffdf4':'#efe4d3');
  face(u,1.237,z+.058,b-.093,.053,gold,'room');
  face(u,3.272,z+.063,b-.091,.067,iron);
  if(!door)face(u,.24,z+.084,b-.097,.524,plinth);
 }
 shelf(x,3.76,z+.673,w,1.36,'#836b55');
 face(x,3.881,z+1.364,w,.267,marble);
 face(x,3.851,z+1.376,w,.045,gold,'room');
}

function portico(f,solid){
 const {box,face,shelf}=f;
 box(-2.657,4.793,7.328,24.883,.621,15.062,iron);
 box(-2.657,5.191,7.328,25.133,.248,15.283,'#8a7e6f');
 face(-2.657,4.69,14.869,24.885,.146,gold,'room');
 for(const d of [-1,1]){
  const u=-2.657+d*10.488;
  box(u,1.941,10.037,.873,5.109,.922,'#50453c');
  box(u,4.22,10.037,1.354,.51,1.312,marble);
  face(u,2.302,10.507,.318,3.084,'#f7c37f','lamp');
  solid(u,10.037,.88,.94);
 }
 for(let i=0;i<6;i++){
  const u=-12.72+4.041*i;
  shelf(u,4.478,7.33,3.981,14.788,i%2?'#a98765':'#b69472','room',.89,.57);
  for(const v of [2.365,9.982])shelf(u,4.439,v,3.616,.133,warm,'lamp',1,1);
 }
 // Lit bronze crest above the entrance. The full hotel name is
 // already on the roadside plinth and the parapet.
 for(const d of [-1,1])for(let j=0;j<3;j++){
  const k=2.262+.751*j;
  face(-2.657+d*(k+1.019),4.859+j*.094,14.912,k,.034,gold,'lamp');
 }
 box(-2.657,5.124,14.926,1.755,1.699,.261,plinth);
 face(-2.657,5.128,15.072,1.596,1.542,gold,'lamp');
 face(-2.657,5.128,15.089,1.507,1.454,marble);
 for(const d of [-1,1]){
  face(-2.657+d*.543,5.161,15.109,.144,.959,gold,'lamp');
  f.shaft([-2.657+d*.53,5.593,15.129],[-2.657,4.991,15.129],.092,gold,4);
 }
}

// Tall rectangular signs and low clipped beds frame the drive; the
// marked drop-off loop passes behind them in front of the doors.
function arrival(f,solid){
 const {box,face,panel,shelf}=f;
 for(const u of [-15.56,10.192]){
  box(u,.132,24.44,17.251,1.004,2.926,'#887963');
  face(u,.518,25.919,17.287,.099,white);
  face(u,.863,25.591,16.888,.589,'#668345','foliage',.4,.98);
  box(u,.924,24.44,16.941,.618,2.27,'#415934');
  for(let j=-6;j<=6;j++){
   const k=u+j*1.277;
   shelf(k,1.239,24.44,1.266,2.278,j%3?'#7a9860':'#8da455','foliage',.88,1.17);
  }
  solid(u,24.44,17.271,2.933);
 }
 const width=7.79,h=width/signAspect('miyakoHotel');
 box(-15.3,2.36,24.48,width+.39,h+.34,.567,plinth);
 panel(-15.3,2.36,24.779,width,h,'miyakoHotel');
 face(-15.3,3.894,24.783,width+.372,.039,gold,'lamp');
}

export function miyakoHotel(p,ground,solids){
 const y=ground(parcel.x,parcel.z)+.056;
 const f=shopFrame(p,parcel,y),{box,pt,face,panel}=f;
 function solid(u,v,w,d){
  const point=(a,b)=>{const [x,,z]=pt(u+a*w*.5,0,v+b*d*.5);return [x,z];};
  solids.push({p:[point(-1,-1),point(-1,1),point(1,1),point(1,-1)]});
 }
 // Footprints for the elevated returns deliberately exclude the area
 // beneath, as it is part of the mapped footway to the hotel lobby.
 box(-3.033,15.391,-14.336,95.821,33.695,28.672,white);
 solid(-3.033,-14.336,95.821,28.672);
 box(-3.033,32.567,-14.336,96.074,.712,28.716,'#c4bdb0');
 box(-4.264,33.924,-14.445,30.196,2.184,13.442,'#b0aca2');
 lobby(f,-2.611,.044,27.442,14);
 guestRooms(f,-2.611,.063,27.151,8);
 for(const [u,v,w,top]of [[-44.11,20.892,13.626,true],[37.96,19.738,13.795,true],
  [-26.69,9.902,21.166,false],[22.04,9.73,17.968,false]]){
  const floor=top?-1.239:4.339;
  box(u,(32.237+floor)/2,v/2-.035,w,32.237-floor,v+.07,white);
  box(u,32.589,v/2-.039,w+.172,.746,v+.179,'#b9b5ad');
  guestRooms(f,u,v+.013,w-.17,Math.round(w/3.24));
  const d=Math.sign(u);
  // At the entrance the stepped recesses expose both interior returns.
  // Start the inner wings above the covered approach to the porte-cochère.
  const start=top?9.958:.116,span=v-start;
  const [l,,r]=pt(u-d*w/2,0,(v+start)*.5);
  const inside=shopFrame(p,{x:l,z:r,a:parcel.a-d*Math.PI/2},y);
  guestRooms(inside,0,.027,span,3);
  inside.face(-d*(span*.5-.238),18.411,.084,.294,27.614,'#9a958d');
  if(top){
   solid(u,v*.5,w,v);
   lobby(inside,0,.052,span,6);
   const [x,,z]=pt(u+d*w/2,0,v*.5-14.335);
   const side=shopFrame(p,{x,z,a:parcel.a+d*Math.PI/2},y);
   guestRooms(side,0,.035,v+28.472,14);
   lobby(side,0,.051,v+28.461,24);
   lobby(f,u,v+.028,w,6);
  }else{
   lobby(f,u,.024,w,10);
   face(u,4.382,v+.051,w,.293,plinth);
  }
 }
 for(const u of [-32.722,24.218])for(const v of [2.573,8.756]){
  box(u,2.035,v,.739,4.823,.737,marble);
  solid(u,v,.741,.741);
 }
 portico(f,solid);arrival(f,solid);
 paving(p,ground,{...parcel,w:46.511},27.155);
 box(-2.657,31.27,.29,10.33,3.908,.587,plinth);
 panel(-2.657,31.27,.598,9.97,9.97/signAspect('miyakoHotel'),'miyakoHotel');
 // South Wing rises over the narrow covered access lane.
 box(8.086,13.951,-58.93,70.631,18.557,37.411,'#c7b8a9');
 box(8.086,23.379,-58.93,70.966,.417,37.863,white);
 box(8.086,1.531,-48.853,70.631,6.563,17.531,'#8e7865');
 solid(8.086,-48.853,70.631,17.53);
 const [x,,z]=pt(8.086,0,-77.661);
 const rear=shopFrame(p,{x,z,a:parcel.a+Math.PI},y);
 guestRooms(rear,0,0,70.212,19,6);
 for(let i=-4;i<=4;i++)rear.box(i*7.715,1.649,-1.618,.81,6.151,.857,concrete);
 for(const row of [[-1435.555,-1893.865,14.128,-3.11987,'hotel'],
  [-1421.25,-1894.205,12.958,-3.1287,'cafe']])streetside(p,ground,row);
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
