import {slate,granite,roof} from './kyoto-honganji-timber.mjs';
import {buildings,terrace,galleryX} from './kyoto-sanjusangendo-access.mjs';
import {gable} from './kyoto-sanjusangendo-reception.mjs';

const red='#b64326',dark='#743320',coral='#c94c2a',cream='#f9ebd2';
function post(p,x,y,z,h,r){
 p.box(x,y+.04,z,r*2.65,.39,r*2.65,'#938d81');
 p.beam([x,y+.21,z],[x,y+h,z],r,red,8);
 p.beam([x,y+.17,z],[x,y+.5,z],r*1.044,'#582925',8);
 p.box(x,y+h-.47,z,r*2.73,.34,r*2.77,dark);
 p.box(x,y+h-.24,z,r*3.08,.21,r*3.1,coral);
 p.box(x,y+h-.064,z,r*2.18,.24,r*4.69,red);
}

// The large Momoyama gate straddles two live streets. All three rows
// of supports keep both mapped passages open, including the side door.
// https://www.sanjusangendo.jp/precincts/nandaimon/
export const gatePosts=[-38.12,-33.37,-27.39,-23.02];
function nandaimon(p,ground){
 const [x,z]=buildings.nandaimon,y=ground(x,z);
 gable(p,x,y+8.44,z,23.1,14.13,4.29,true);
 for(const a of gatePosts){
  for(const b of [z-3.37,z,z+3.37]){
   post(p,a,ground(a,b)+.09,b,y+7.04-ground(a,b),.425);
  }
  for(let j=0;j<4;j++){
   p.box(a,y+7.09+j*.23,z,1.02-j*.126,.265,8.02+j*1.02,j%2?red:dark);
  }
 }
 for(const s of [-1,1]){
  const b=z+3.37*s;
  for(const h of [5.37,6.16,7.31,7.82])p.box(x+.98,y+h,b,17.5,h<7?.37:.26,.46,red);
  for(let i=0;i<43;i++){
   const a=x-10.33+i*.49;
   p.beam([a,y+7.61,b],[a,y+8.08,z+s*6.84],.095,i%3?dark:coral,4,true);
  }
  p.box(x+.98,y+5.77,b,15.04,.427,.19,cream);
  p.box(-25.23,y+2.67,b,4.28,5.17,.34,red);
  p.panel(-25.23,y+2.42,b+s*.188,3.37,4.47,'door','#e6af8d',s<0?Math.PI:0);
 }
 for(const a of [-38.12,-23.02]){
  p.box(a,y+2.86,z,.53,5.7,6.82,red);
  p.box(a,y+3.16,z,.68,3.91,5.91,'#f9dfbd');
  for(const t of [-1,1])p.box(a,y+3.16,z+t*2.97,.71,3.91,.19,coral);
 }
}

// 92 m of rammed earth in 29 timber bays along Shiokōji.
// https://www.sanjusangendo.jp/precincts/taikoubei/
function taikoWall(p,ground){
 const z=-2206.94,left=-130.12;
 const a=ground(left,z),b=ground(left+92,z);
 const corner=(t,d,h)=>[left+92*t,a+(b-a)*t+h,z+d];
 p.beam(corner(0,0,5.11),corner(1,0,5.11),.167,slate);
 for(const s of [-1,1]){
  p.beam(corner(0,s*.72,4.18),corner(1,s*.72,4.18),.184,dark);
  p.beam(corner(0,s*.6,1.14),corner(1,s*.6,1.14),.16,'#898579');
 }
 for(let j=0;j<29;j++){
  const t=j/29,u=(j+1)/29;
  for(const s of [-1,1]){
   const face=(v,d,h)=>corner(v,d*s,h);
   p.quad(face(t,.6,-.82),face(u,.6,-.82),face(u,.6,1.14),face(t,.6,1.14),'#968f81','grain');
   p.quad(face(t,.49,1.14),face(u,.49,1.14),face(u,.49,4.41),face(t,.49,4.41),'#d76746','grain');
   p.quad(face(t,1.23,4.47),face(u,1.23,4.47),face(u,0,5.13),face(t,0,5.13),'#f5f4ee','kawara');
   p.quad(face(t,1.23,4.27),face(u,1.23,4.27),face(u,1.23,4.47),face(t,1.23,4.47),'#f2f2ef','endTiles');
   p.beam(face(t,.52,1.1),face(t,.52,4.43),.173,red);
   p.beam(face(t,.54,3.64),face(t,1.13,4.41),.115,red);
  }
 }
}

function eastGallery(p,full){
 const [x,z]=buildings.east,y=terrace;
 roof(p,x,y+5.05,z,22.62,12.23,2.93);
 for(const s of [-1,1]){
  const u=x+s*2.94;
  for(const b of [-8.03,-3.04,3.04,8.03])if(full)post(p,u,y,z+b,4.76,.286);else p.box(u,y+2.3,z+b,.51,4.6,.51,red);
  p.box(u,y+4.17,z,.42,.27,17.66,red);
  p.box(u,y+4.65,z,.49,.18,19.74,dark);
  p.panel(u+s*.221,y+4.49,z,16.82,.39,'bracket','#f6cba4',s*Math.PI/2);
  for(const t of [-1,1]){
   p.box(u,y+2.16,z+t*5.56,.27,4.24,4.78,red);
   p.box(u,y+2.33,z+t*5.56,.3,2.82,4.41,'#e7c49f');
   if(full)for(let j=-5;j<=5;j++)p.box(u,y+2.33,z+t*5.56+j*.39,.361,2.82,.16,red);
   p.box(u,y+1.08,z+t*5.56,.417,.17,4.88,dark);
  }
 }
 p.box(x,y+1.97,z,.47,4.37,16.16,red);
 for(const s of [-1,1])p.panel(x+s*.244,y+2.07,z,5.8,4.09,'door','#dbb093',s*Math.PI/2);
 for(const [a,b] of [[-2382.54,z-8.03],[z+8.03,-2220.29]]){
  const n=Math.ceil((b-a)/3.66);
  const at=(t,d,h)=>[galleryX(a+(b-a)*t)+d,y+h,a+(b-a)*t];
  p.beam(at(0,0,4.12),at(1,0,4.12),.176,slate);
  for(const s of [-1,1]){
   p.beam(at(0,s*1.45,2.91),at(1,s*1.45,2.91),.162,red);
   p.beam(at(0,s*.19,2.59),at(1,s*.19,2.59),.154,coral);
  }
  for(let i=0;i<n;i++){
   const t=i/n,u=(i+1)/n;
   for(const s of [-1,1]){
    const pt=(v,d,h)=>at(v,d*s,h);
    p.quad(pt(t,.14,-.27),pt(u,.14,-.27),pt(u,.14,3.25),pt(t,.14,3.25),'#d66041','grain');
    p.quad(pt(t,2.15,3.28),pt(u,2.15,3.28),pt(u,0,4.12),pt(t,0,4.12),'#e1e8ed','kawara');
    p.quad(pt(t,2.15,3.135),pt(u,2.15,3.135),pt(u,2.15,3.28),pt(t,2.15,3.28),'#dedddd','endTiles');
    p.quad(pt(t,2.15,3.135),pt(u,2.15,3.135),pt(u,0,3.135),pt(t,0,3.135),dark,'grain');
    if(full)p.beam(pt(t,1.44,.02),pt(t,1.44,3.21),.184,red,6);
    else p.quad(pt(t,1.44,.02),pt(t+.002,1.44,.02),pt(t+.002,1.44,3.21),pt(t,1.44,3.21),red);
    if(full)p.beam(pt(t,.34,.98),pt(t,.34,3.18),.124,dark);
    if(full)p.beam(pt(t,1.44,2.6),pt(t,2.13,3.171),.11,coral);
    p.quad(pt(t,1.78,-.5),pt(u,1.78,-.5),pt(u,1.78,.21),pt(t,1.78,.21),'#9e9787','grain');
    p.quad(pt(t,1.78,.21),pt(u,1.78,.21),pt(u,0,.21),pt(t,0,.21),'#bab4a6','grain');
   }
  }
 }
}

export function southGate(p,ground,full=true){
 if(full){nandaimon(p,ground);taikoWall(p,ground);return;}
 const [x,z]=buildings.nandaimon,y=ground(x,z);
 gable(p,x,y+8.44,z,23.1,14.13,4.29,true);
 for(const a of gatePosts)p.box(a,y+3.26,z,.87,7,6.65,red);
 p.box(x,y+6.82,z,17.37,2.72,7.2,red);
 p.box(-25.22,y+2.76,z,4.34,5.57,6.7,dark);
 for(const [h,dy,ink] of [[1.1,-1,granite],[4.35,1.1,red],[5.11,4.35,slate]]){
  const point=(u,h)=>[u,ground(u,-2206.94)+h,-2206.94];
  p.quad(point(-130.12,dy),point(-38.12,dy),point(-38.12,h),point(-130.12,h),ink);
 }
}

export function gates(p,ground,full=true){
 eastGallery(p,full);
 for(const [key,w,d,h] of [['north',5.9,7,4.08],['office',5.28,5.6,3.12],
  ['store',5,8,3.06],['guard',4.16,3,2.65]]){
  const [x,z]=buildings[key],y=ground(x,z);
  p.box(x,y+h*.5-.15,z,w,h+.3,d,key==='north'?red:cream);
  roof(p,x,y+h+.17,z,d+1.35,w+1.08,key==='north'?2.25:1.06,false);
  for(const s of [-1,1])p.panel(x+s*(w*.5+.018),y+h*.44,z,d*.77,h*.85,'door','#eac4a1',s*Math.PI/2);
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
