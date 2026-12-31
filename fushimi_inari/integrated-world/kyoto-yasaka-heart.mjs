import {hallLevel} from './kyoto-yasaka-access.mjs';
import {frame,hips,red,deep,ink,oak,white,gold} from './kyoto-kiyomizu-timber.mjs';

const vermilion='#db5229',charcoal='#3e3934',stone='#a39d90';
export const courtYaw=-.081;

// A curved half cylinder only needs three folds from the exterior.
// Adjacent hanging rows share rails and their shadowed rear face.
function lantern(q,x,y,z,w,h,id,full){
 const key='chochin'+(id===1?7:id);
 if(!full){q.panel(x,y,z,w,h,key);return;}
 function pt(i,k){
  const a=(i/3-.5)*Math.PI;
  return [x+w*.5*Math.sin(a),y+k*h*.5,z+w*.49*Math.cos(a)];
 }
 for(let j=0;j<3;j++)q.quad(pt(j,-1),pt(j+1,-1),pt(j+1,1),pt(j,1),
  j===1?'#fff':'#e6ceac',key+'-'+j,.878,1);
}

function tier(p,w,d,top,full){
 const corners=[[w,d],[w,-d],[-w,-d],[-w,d]];
 for(let i=0;i<4;i++){
  const [x,z]=corners[i],[u,v]=corners[(i+1)%4];
  for(const y of [top,top-.317])p.beam([x,y,z],[u,y,v],.107,vermilion);
  const n=full?7:3;
  for(let j=0;j<n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
   p.beam([a,top-.43,b],[a,top+.166,b],.092,red);
  }
 }
}

// Gion's lantern pavilion. Rows hang in staggered groups around the open
// dais, with a gap in the lower row at the centre of every face.
export function maidono(batch,{plots},full){
 const {x,z}=plots.get(105449709);
 const p=frame(batch,x,hallLevel,z,courtYaw);
 p.box(0,.177,0,11.88,.353,10.71,stone);
 p.box(0,.711,0,11.42,.839,10.38,ink);
 p.box(0,1.138,0,11.87,.161,10.79,'#bc8657');
 for(let j=0;j<4;j++){
  const q=frame(p,0,0,0,j*Math.PI/2),w=j%2?5.13:5.67,d=j%2?5.67:5.13;
  q.box(0,.68,d,2*w,.428,.196,red);
  for(let k=0;k<4;k++){
   const u=(k/3*2-1)*w*.893;
   q.beam([u,1.09,d*.884],[u,5.165,d*.884],.206,vermilion,full?9:5);
   q.box(u,4.758,d*.884,.683,.276,.877,deep);
   if(full)q.box(u,4.958,d*.884,.988,.193,1.14,red);
  }
  if(!j)for(let k=0;k<4;k++)q.box(0,1.012-.254*k,d+.539+k*.311,3.413,.246,.395,stone);
  q.box(0,4.991,d,2*w+.388,.28,.321,deep);
  q.panel(0,5.264,d+.221,2*w+.331,.557,'bracket');
  const n=j%2?23:25;
  for(let row=0;row<3;row++){
   const h=4.55-.766*row;
   q.box(0,h+.378,d+.071,2*w+.17,.071,.086,charcoal);
   for(let k=0;k<n;k++){
    if(row===2&&Math.abs(k-(n-1)/2)<3.5)continue;
    const center=k===(n-1)/2;
    const key=center?5:k%10===0?11:((k*7+j*3+row)%11);
    lantern(q,(k-(n-1)/2)*w*2/n,h,d+.132,1.87*w/n,.724,key,full);
   }
  }
 }
 tier(p,5.667,5.111,1.692,full);
 hips(p,14.537,13.77,5.993,3.535,full,'bark');
}

function offerings(p,x,full){
 p.box(x,.468,11.833,3.77,.964,.936,'#523d2e');
 p.box(x,.951,11.841,3.956,.119,1.038,ink);
 p.panel(x,.563,12.314,.752,.396,'lantern','#cea461');
 p.box(x,.212,12.305,3.874,.079,.068,'#937447');
 for(const s of [-1,1]){
  const u=x+s*1.746;
  p.box(u,.503,12.312,.117,.94,.103,'#c9a059');
  if(full)p.box(u,.537,12.371,.051,.648,.043,ink);
 }
 if(!full)return;
 for(let i=-8;i<=8;i++)p.box(x+i*.221,1.07,11.84,.111,.138,.938,oak);
}
function eave(q,full){
 for(let j=-4;j<=4;j++){
  const u=j*3.126;
  q.box(u,2.93,9.62,.321,5.864,.331,vermilion);
  q.box(u,5.37,9.757,.73,.309,1.074,deep);
  if(full){
   q.box(u,5.681,9.88,1.068,.31,1.57,red);
   q.box(u,5.983,9.971,1.878,.287,2.081,vermilion);
  }
  if(j<4){
   q.panel(u+1.563,2.473,9.467,2.947,4.163,Math.abs(u+1.563)<6.34?'lattice':'door');
   q.panel(u+1.563,5.429,9.498,2.991,1.12,'bracket');
  }
 }
 for(const h of [.726,4.342,5.037,6.027])q.box(0,h,9.69,26.13,.31,.391,h===5.037?deep:vermilion);
}
export function honden(batch,{plots},full){
 const {x,z}=plots.get(88108397);
 const q=frame(batch,x,hallLevel,z-1.223,courtYaw);
 // Main and worship halls under one cypress roof. The roof footprint
 // is about 1,050 m² with a 15.53 m crest. Lower skirts shelter the
 // three rear and side aisles, following the official Gion-zukuri section.
 q.box(0,.178,0,30.71,.36,22.48,stone);
 q.box(0,3.41,-.521,25.13,6.355,19.91,deep);
 q.box(0,5.914,0,26.037,.404,20.52,ink);
 eave(q,full);
 for(const x of [-4.074,0,4.074])offerings(q,x,full);
 for(const s of [-1,1]){
  q.box(s*13.981,1.986,0,3.011,3.742,21.99,red);
  q.panel(s*14.083,1.968,11.014,2.786,3.282,'door');
  q.panel(s*14.092,3.748,11.026,3.267,.526,'bracket');
  q.box(s*14.069,4.132,11.081,3.824,.211,1.115,ink);
  const edge=frame(q,s*14.182,0,0,s*Math.PI/2);
  for(let j=0;j<7;j++){
   edge.panel(-9.42+j*3.153,1.988,1.322,2.891,3.314,'door','#e2d6bf');
   edge.box(-10.97+j*3.153,2.11,1.369,.214,4.23,.316,vermilion);
  }
  edge.quad([-11.77,3.96,3.422],[11.77,3.96,3.422],[11.77,5.82,-2.141],[-11.77,5.82,-2.141],'#c6b49c','bark');
  edge.box(0,3.827,3.34,24.06,.27,.279,ink);
  q.box(s*13.217,2.892,-9.812,.412,5.78,.41,red);
 }
 q.quad([-17.3,3.96,-14.51],[17.3,3.96,-14.51],[17.3,5.82,-9.45],[-17.3,5.82,-9.45],'#cfbda8','bark');
 q.box(0,2.121,-11.884,29.19,3.971,3.212,red);
 q.box(0,3.95,-14.38,34.63,.27,.334,ink);
 for(const u of [-6.15,6.15]){
  q.beam([u,.073,12.113],[u,5.59,12.113],.261,red,full?10:6);
  q.box(u,5.083,12.119,1.27,.411,1.368,deep);
  lantern(q,u*.858,4.021,12.163,.682,1.116,5,full);
 }
 q.box(0,5.291,12.111,14.53,.59,.358,red);
 q.box(0,5.176,12.548,3.459,.879,.319,ink);
 q.panel(0,5.159,12.72,3.228,.816,'gate');
 if(full)for(let j=-6;j<=6;j++){
  const x=j*.832,h=4.723+.0061*x*x;
  q.box(x,h,11.828,.168,.517,.067,white,.391);
 }
 hips(frame(q,0,0,11.818,0),15.447,6.67,5.941,2.433,full,'bark');
 hips(q,36.49,28.759,6.977,7.016,full,'bark');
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
