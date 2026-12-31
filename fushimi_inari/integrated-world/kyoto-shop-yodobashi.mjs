import {shopFrame} from './kyoto-shop-wares.mjs';
import {seasons} from './kyoto-shop-karasuma-prints.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';

// Stone arches and seasonal glazing on the Karasuma elevation. The ends
// turn with the PLATEAU roofline including the rounded north corner.
const sandstone='#cebea5',lintel='#a79275',bronze='#604735',black='#2d2d2c',silver='#aeaba2';
const stone='#d0c9bb',glass='#344953';

function arch(f,u,key){
 const {p,pt,panel,face,jamb,shelf}=f;
 const h=3.499,r=2.452;
 // The curved masonry masks the two upper corners of the painted glass.
 panel(u,h+r*.498,.181,r*2,r,key);
 function point(i,radius){
  const t=(1-i/12)*Math.PI;
  return [u+radius*Math.cos(t),h+radius*Math.sin(t)];
 }
 for(let j=0;j<12;j++){
  const [x,y]=point(j,r),[a,b]=point(j+1,r);
  const [c,d]=point(j,r+.405),[e,g]=point(j+1,r+.405);
  p.quad(pt(c,d,.19),pt(e,g,.19),pt(e,h+2.936,.19),pt(c,h+2.936,.19),lintel);
  p.quad(pt(x,y,.267),pt(a,b,.267),pt(e,g,.267),pt(c,d,.267),j%2?sandstone:'#e0d3bb');
  p.quad(pt(x,y,.177),pt(a,b,.177),pt(a,b,.267),pt(x,y,.267),bronze);
 }
 face(u,h,.219,2*r,.127,bronze);
 const storefront=key==='momiji'?'window':'glass';
 for(let j=0;j<4;j++){
  const x=u+(j-1.5)*r*.5;
  panel(x,1.649,.151,r*.5-.069,3.044,j===0||j===3?storefront:'glass');
  face(x,1.083,.164,r*.5-.067,.052,silver);
  face(x,.216,.174,r*.5-.067,.225,black);
 }
 for(const d of [-1,1]){
  const x=u+d*(r+.213);
  face(x,1.678,.266,.421,3.649,sandstone);
  jamb(x,1.693,.168,3.641,.193,lintel,'paper');
  face(x,3.28,.283,.569,.213,bronze);
  face(x,.272,.286,.539,.51,lintel);
 }
 shelf(u,3.134,.791,5.621,1.388,bronze,'paper');
 face(u,3.082,1.48,5.636,.116,black);
 shelf(u,3.115,1.284,4.628,.092,'#ffd594','lamp',1,1);
}

function optics({box,pt,p,panel,face},u){
 // Lens barrels point out, deliberately above the front edge of the
 // illuminated display shelf. End caps are lit by the existing atlas.
 panel(u,1.872,.184,2.184,2.184/signAspect('camera'),'camera');
 box(u,.671,.232,2.21,.28,.29,bronze);
 face(u,.787,.387,2.193,.043,'#ffeecc','lamp');
 for(let j=-1;j<=1;j++){
  const x=u+j*.589;
  box(x,.971,.249,.391,.286,.166,j===0?silver:black);
  box(x,1.139,.25,.212,.067,.091,black);
  p.beam(pt(x,.969,.312),pt(x,.969,.399),.121,black,8);
  p.beam(pt(x,.969,.397),pt(x,.969,.419),.116,silver,8,true);
  p.beam(pt(x,.969,.417),pt(x,.969,.432),.092,glass,8,true);
 }
}

function turn(p,ground,points){
 for(let i=1;i<points.length;i++){
  const [l,t]=points[i-1],[r,b]=points[i];
  const x=(l+r)/2,z=(t+b)/2,a=Math.atan2(t-b,r-l),w=Math.hypot(r-l,t-b);
  const {face,panel}=shopFrame(p,{x,z,a},ground(x,z)+.063);
  face(0,13.304,.053,w+.113,26.96,stone);
  face(0,3.452,.071,w+.148,6.974,lintel);
  panel(0,1.693,.101,w-.149,3.052,i%2?'window':'glass');
  face(0,3.479,.117,w+.129,.149,bronze);
  face(0,8.628,.135,w+.13,2.821,'#59473b');
  face(0,14.488,.147,w+.09,.246,bronze);
  face(-w*.333,18.511,.092,.144,16.637,bronze);
  face(0,26.622,.117,w+.157,.476,lintel);
 }
}

export function yodobashi(p,ground){
 const row={x:-1191.08,z:-2345.56,a:1.58326};
 const f=shopFrame(p,row,ground(row.x,row.z)+.063);
 const {face,box,panel,jamb}=f;
 const w=56.129,bay=w/9;
 face(0,13.31,.079,w,26.946,stone);
 face(0,3.161,.121,w,6.694,bronze);
 for(let i=0;i<9;i++){
  const u=(i-4)*bay;
  arch(f,u,seasons[i%4]);
  for(const h of [10.721,16.287,21.853]){
   face(u,h,.105,bay-.179,3.327,glass);
   face(u,h+.57,.123,bay-.165,.198,silver);
  }
  for(let j=-1;j<=1;j++){
   const x=u+j*bay/3;
   face(x,16.72,.224,.232,19.28,'#ded6c8');
   jamb(x-.116,16.72,.163,19.28,.126,lintel,'paper');
   jamb(x+.116,16.72,.163,19.28,.126,lintel,'paper');
  }
  if(i===1||i===7)optics(f,u);
  else if(i===4){
   for(const d of [-1,1])box(d*.116,1.214,.219,.048,.636,.092,silver);
   panel(u,2.462,.191,3.57,3.57/signAspect('yodobashi'),'yodobashi');
  }else{
   const print=['cafe','book','bread','cafe','store','book','tea','store','cafe'][i];
   panel(u,2.391,.19,2.742,2.742/signAspect(print),print);
   if(i===2||i===5)panel(u,1.338,.185,1.19,.764,i===5?'books':'bakes');
  }
 }
 box(0,6.684,.136,w+.144,.521,.351,lintel);
 face(0,6.831,.324,w,.067,sandstone);
 for(const h of [13.438,19.03,24.536,26.449])face(0,h,.25,w,.316,bronze);
 box(0,8.17,.234,w,.946,.347,bronze);
 face(0,8.163,.419,w,.037,'#ddb06f');
 for(const [x,h,b] of [[0,8.353,11.164],[-20.681,20.14,11.554]]){
  const t=b/signAspect('yodobashi');
  box(x,h,.41,b+.307,t+.277,.438,black);
  panel(x,h,.637,b,t,'yodobashi');
 }
 turn(p,ground,[[-1197.04,-2311.38],[-1194.99,-2311.75],[-1193.71,-2312.42],[-1192.36,-2313.8],[-1191,-2315.93],[-1190.73,-2317.49]]);
 turn(p,ground,[[-1191.43,-2373.63],[-1191.96,-2376.01],[-1192.86,-2378.1],[-1193.7,-2379.62],
  [-1194.93,-2381.3],[-1196.43,-2382.68],[-1198.72,-2384.28],[-1201.9,-2385.59],[-1205.59,-2386.17]]);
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
