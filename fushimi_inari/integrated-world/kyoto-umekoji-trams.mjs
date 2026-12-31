import {shopFrame} from './kyoto-shop-wares.mjs';

const jade='#315e51',mint='#579377',steel='#82908d',dark='#222c2e',bone='#e5ddbc';
const tramX=-2389.27,tramZ=-2256.18;
export const tramSites=[];
// Two tracks either side of the old roof. Four cars are used as shops
// and rest spaces. https://www.kyoto-ga.jp/umekouji/facilities/map/shiden.html
for(const d of [-1,1])for(const s of [-1,1]){
 tramSites.push([tramX+4.25*s,tramZ+6.67*d,d*Math.PI/2,s>0?'shop':'cafe']);
}

function car(p,x,z,y,a,label,body=jade){
 const {box,pt,face,shaft,shelf}=shopFrame(p,{x,z,a},y);
 const width=1.18;
 for(const side of [-1,1]){
  const edge=side*width;
  const patch=(u,h,w,l,tint='white',key='paper',depth=.024)=>face(u,h,edge+depth*side,w,l,tint,key);
  patch(0,1.19,10.91,1.32,body);
  patch(0,2.37,10.91,1.18,bone);
  patch(0,1.71,10.94,.077,body===mint?'#f9de87':'#c99048','paper',.033);
  patch(0,3.04,11.23,.177,body);
  patch(0,.48,9.83,.29,dark);
  for(let j=-4;j<=4;j++){
   const u=j*1.118;
   if(Math.abs(j)===4||j===0){
    patch(u,1.715,1.052,2.412,dark,'paper',.042);
    for(const sign of [-1,1]){
     const cx=u+sign*.247;
     patch(cx,1.709,.468,2.356,body,'paper',.052);
     patch(cx,2.147,.354,1.19,'#d5e0db','glass',.066);
    }
   }else{
    patch(u,2.341,1.013,.975,'#cccabe','glass',.041);
    patch(u,2.566,1.027,.056,bone,'paper',.049);
    if(j%2===0)patch(u,2.714,.89,.144,'#c7ab87','lamp',.057);
   }
  }
  if(label){
   const yaw=a+(side<0?Math.PI:0);
   p.panel(...pt(-2.237,1.243,edge+.092*side),2.98,.676,label,'#fff',yaw);
  }
  const end=d=>pt(side*5.45,2.976,d);
  p.quad(end(width),end(-width),pt(side*5.01,3.314,-1.04),pt(side*5.01,3.314,1.04),steel);
  for(const s of [-1,1]){
   p.quad(pt(side*5.45,.57,s*width),pt(side*5.91,.57,s*.794),pt(side*5.91,3.05,s*.794),end(s*width),body);
   p.quad(pt(side*5.48,1.882,s*1.19),pt(side*5.852,1.882,s*.869),
    pt(side*5.852,2.791,s*.869),pt(side*5.48,2.791,s*1.19),'#bac9cd','glass');
  }
  const front=shopFrame(p,{x:pt(side*5.91,0,0)[0],z:pt(side*5.91,0,0)[2],a:a+side*Math.PI/2},y);
  front.face(0,1.3,0,1.61,1.885,body);
  front.face(0,2.435,.012,1.63,1.468,bone);
  front.face(0,2.387,.023,1.44,.978,'#bacad4','glass');
  front.face(0,1.672,.024,.358,.275,'#efe4ad','lamp');
  front.face(0,1.11,.021,.34,.204,'#fae1b2');
  front.face(0,.57,.021,1.92,.336,dark);
  front.panel(0,2.983,.042,1.16,.258,'kyoto');
  const base=side*3.29;
  box(base,.314,0,2.31,.598,1.76,dark);
 }
 shelf(0,3.064,0,11.76,2.42,steel);
 box(0,3.211,0,10.18,.287,2.087,steel);
 if(label)box(.1,3.476,0,3.79,.263,1.463,'#afb7ab');
 for(const sign of [-1,1]){
  shaft([-1.07,3.604,.523*sign],[.18,4.112,.523*sign],.047,dark,3);
  shaft([.18,4.112,.523*sign],[-.92,4.533,.523*sign],.047,dark,3);
 }
 box(-.92,4.533,0,.083,.095,1.66,dark);
}

export function tramSquare(p,plan,ground){
 const y=ground(tramX,tramZ)+.149;
 const {box,panel,pt}=shopFrame(p,{x:tramX,z:tramZ,a:0},y);
 box(0,-.177,0,12.58,.31,28.53,'#aca598');
 for(const s of [-1,1]){
  for(const d of [-1,1])box(s*4.25+d*.534,.069,0,.082,.16,28.62,steel);
  const side=s*6.19;
  p.quad(pt(0,8.39,14.49),pt(side,6.54,14.49),pt(side,6.54,-14.49),pt(0,8.39,-14.49),'#70513d','slat');
  box(side,6.43,0,.23,.35,29.07,'#4f483a');
  box(s*2.76,5.97,0,.128,.24,28.86,steel);
  for(let i=0;i<6;i++){
   const v=i*5.58-13.94;
   box(s*2.64,3.12,v,.152,6.27,.152,'#58917c');
   p.beam(pt(side,6.51,v),pt(0,8.31,v),.104,bone,4);
   p.beam(pt(s*2.64,4.86,v),pt(s*4.78,6.21,v),.074,'#60958c',3);
   if(i===5)continue;
   box(s*1.95,5.93,v+2.79,.21,.088,1.954,'#cecab8');
  }
 }
 for(let i=0;i<=5;i++)box(0,6.23,i*5.58-13.94,12.17,.157,.19,'#516258');
 box(0,4.72,14.32,4.91,1.22,.12,'#3d514b');
 panel(0,4.72,14.395,4.73,1.075,'trams');
 for(const d of [-1,1])box(2.04*d,5.785,14.32,.049,.967,.051,steel);
 for(const [x,z,a,name] of tramSites)car(p,x,z,y+.15,a,name,a>0?jade:mint);
}

export function parkLine(p,plan,ground){
 for(let i=1;i<plan.tram.length;i++){
  const [x,z]=plan.tram[i-1],[u,v]=plan.tram[i];
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  const q=(j,r,h)=>{
   const a=x+dx*j-dz*r,b=z+dz*j+dx*r;
   return [a,ground(a,b)+h,b];
  };
  const n=Math.ceil(l/4.21);
  for(let j=0;j<n;j++)p.quad(q(l*j/n,-1.38,.06),q(l*j/n,1.38,.06),q(l*(j+1)/n,1.38,.06),q(l*(j+1)/n,-1.38,.06),'#969485','tie');
  for(const d of [-.5335,.5335])p.quad(q(0,d-.046,.122),q(0,d+.046,.122),q(l,d+.046,.122),q(l,d-.046,.122),'#928f82');
 }
 car(p,-2410.73,-2234.93,ground(-2410.73,-2234.93)+.122,.017,null,'#663f2b');
 car(p,-2611.24,-2310.3,ground(-2611.24,-2310.3)+.09,.017,'kiosk',mint);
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
