import {shopFrame} from './kyoto-shop-wares.mjs';
import {signAspect} from './kyoto-avenue-prints.mjs';

const steel='#b2babb',iron='#35474a',stone='#c8bfa9',gold='#e2b04a';
export const landingCeiling=29.968;

// Geometry and movement share each tread, including the mid-flight rest
// on exit 4. Upper flights belong to the street mesh, so a cut in a road
// is never visible for a frame without its guard rails, steps and casing.
export function stairFlight(p,s){
 const {at,L,w,v,treads,floor,end,mouth}=s;
 const top=mouth?Math.max(floor,end)+.918:landingCeiling;
 let last=floor;
 for(const [a,b,h]of treads){
  const lip=floor<end?b-.031:a;
  if(last!==h)p.quad(at(a,-w,last),at(a,w,last),at(a,w,h),at(a,-w,h),'#766952','room');
  const tone=(h-24)*.037+.668;
  p.quad(at(a,-w,h),at(a,w,h),at(b,w,h),at(b,-w,h),stone,'room',tone*.82,tone);
  p.quad(at(lip,-w,h+.005),at(lip,w,h+.005),at(lip+.031,w,h+.005),at(lip+.031,-w,h+.005),gold);
  // Ochre center markings stay on the real treads, including the rest.
  const strip=b-a>.71?'tactile':'guide';
  p.quad(at(a,-.152,h+.009),at(b,-.152,h+.009),at(b,.152,h+.009),at(a,.152,h+.009),
   mouth?'#fff5d6':gold,mouth?strip:'paper',1.11,1.11);
  if(last!==h){
   p.quad(at(a-.003,-.152,last),at(a-.003,.152,last),at(a-.003,.152,h),at(a-.003,-.152,h),gold,'room');
  }
  last=h;
 }
 for(const d of [-1,1]){
  const outside=d*w,inside=d*(w-.087);
  p.quad(at(0,outside,Math.min(floor,end)-.209),at(L,outside,Math.min(floor,end)-.209),
   at(L,outside,top),at(0,outside,top),stone,'room',.262,1);
  if(mouth){
   p.beam(at(0,outside,top),at(L,outside,top),.065,iron,4);
   for(const h of [.296,.351]){
    const u=outside-.014*d;
    p.quad(at(0,u,floor+h),at(L,u,end+h),at(L,u,end+h+.03),at(0,u,floor+h+.03),'#966b48','room');
   }
   for(const j of [1,3,5]){
    const t=L*j/6,u=outside-.017*d,h=s.level(...s.point(t))+1.03;
    if(h+.092>=top)continue;
    p.quad(at(t-.27,u,h),at(t+.27,u,h),at(t+.27,u,h+.067),at(t-.27,u,h+.067),'#fff1bd','lamp');
   }
  }
  // A level segment at the landing, rather than a diagonal shortcut.
  const rail=[[0,floor]];
  for(const [a,b,y]of treads)if(b-a>.76)rail.push([a,y],[b,y]);
  rail.push([L,end]);
  for(let i=1;i<rail.length;i++){
   const [a,h]=rail[i-1],[b,k]=rail[i];
   p.beam(at(a,inside,h+.865),at(b,inside,k+.865),.043,steel,5);
   p.beam(at(a,inside,h+.129),at(b,inside,k+.129),.021,iron,3);
  }
  for(let j=0;j<5;j++){
   const u=L*(.033+.234*j),h=s.level(...s.point(u));
   p.beam(at(u,inside,h-.129),at(u,inside,h+.903),.024,steel,4);
  }
 }
 if(mouth){
  const t=floor<end?0:L;
  const ceiling=s.i===0?29.78:landingCeiling;
  p.quad(at(t,-w,ceiling),at(t,w,ceiling),at(t,w,top),at(t,-w,top),iron);
 }else{
  p.quad(at(0,-w,top),at(0,w,top),at(L,v,top),at(L,-v,top),stone);
  p.quad(at(.31,-.12,top-.032),at(.31,.12,top-.032),at(L-.31,.12,top-.032),at(L-.31,-.12,top-.032),'#fff3cc','lamp');
 }
}

function stairSign({box,face,panel,p,pt},h,showNumber){
 const color='#1f4947';
 box(0,h,0,2.561,.829,.134,color);
 panel(-.049,h,.076,1.758,1.758/signAspect('karasuma'),'karasuma');
 // The stair pictogram faces the approach even from beyond the first
 // streamed section. Keep the entrance numbers separate from bus route 4.
 for(let i=0;i<3;i++){
  face(-1.184+.095*i,h-.111+.078*i,.079,.125,.033,'#fff0c4','lamp');
  face(-1.135+.095*i,h-.069+.078*i,.078,.029,.087,'#fff0c4','lamp');
 }
 if(showNumber){
  face(1.051,h,.08,.323,.408,gold);
  face(1.103,h,.088,.048,.301,iron);
  face(1.048,h-.033,.089,.238,.042,iron);
  p.quad(pt(.939,h-.046,.089),pt(.98,h-.046,.089),pt(1.127,h+.149,.089),pt(1.079,h+.149,.089),iron);
 }else{
  face(1.046,h,.09,.043,.269,'#fff0c4','lamp');
  p.tri(pt(.938,h-.051,.09),pt(1.166,h-.051,.09),pt(1.046,h-.171,.09),'#fff0c4','lamp');
 }
}

function portaCanopy(f,L){
 const {pt,p,box,shelf}=f;
 for(const d of [-1,1]){
  for(const u of [.144,L*.5,L-.144])box(d*1.343,1.534,-u,.098,3.24,.109,iron);
  box(d*1.373,3.005,-L*.5,.168,.263,L+.29,iron);
  box(d*1.459,2.979,-L*.5,.026,.046,L+.29,steel);
  shelf(d*.92,3.024,-L*.5,.128,L-.412,'#ffeec5','lamp',1,1);
  for(let j=0;j<4;j++){
   const u=.36*j,t=u+.361,h=3.563-.211*u*u,b=3.563-.211*t*t;
   p.quad(pt(d*u,h,.17),pt(d*t,b,.17),pt(d*t,b,-L-.17),pt(d*u,h,-L-.17),j%2?'#3a6568':'#49797a');
  }
 }
 for(const v of [.16,-L-.16])box(0,3.264,v,2.857,.502,.063,iron);
}

function approach(p,well,ground){
 const {point,id}=well;
 const links=id==='4'?[[-1208.63,-2211.23],[-1208.711,-2213.555],point(-.31)]:
  [[-1193.258,-2473.686],[-1190.229,-2473.909],point(-.31)];
 function paint([x,z],[u,v],key,width,h){
  const length=Math.hypot(u-x,v-z),rx=(v-z)/length*width/2,rz=(x-u)/length*width/2;
  const pt=(a,b,d)=>[a+d*rx,ground(a+d*rx,b+d*rz)+h,b+d*rz];
  p.quad(pt(x,z,-1),pt(u,v,-1),pt(u,v,1),pt(x,z,1),'#fff',key,1.14,1.14);
 }
 for(let i=1;i<links.length;i++)paint(links[i-1],links[i],'guide',.352,.139);
 for(const [x,z]of links.slice(0,2))paint([x-.307,z],[x+.307,z],'tactile',.606,.158);
 for(let j=-1;j<=1;j++)paint(point(-.579,j*.531),point(-.044,j*.531),'tactile',.523,.142);
}

export function undergroundEntrance(p,k,plan,ground){
 const well=plan?.wells.find(w=>w.cell===k);
 if(!well)return;
 const south=well.id==='4',flight=south?plan.sections[0]:plan.sections.at(-1);
 stairFlight(p,flight);
 approach(p,well,ground);
 const {x,z,level,L}=well,[u,v]=well.point(L),a=Math.atan2(x-u,z-v);
 const f=shopFrame(p,{x,z,a},level);
 if(south)portaCanopy(f,L);
 stairSign(f,south?2.791:2.548,south);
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
