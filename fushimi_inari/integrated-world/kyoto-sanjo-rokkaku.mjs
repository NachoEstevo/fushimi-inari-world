import {aisleX,shinkyogoku} from './kyoto-sanjo-access.mjs';
import {aspect} from './kyoto-sanjo-paint.mjs';
import {shopFrame} from './kyoto-shop-wares.mjs';

const brown='#54341d',coal='#4d5253',stone='#c4b59f',white='#f7ead3',ochre='#cc8b39',red='#b14432';
const channel='#47807e',metal='#547c7d';

// Compass pavement at the Mishima-tei end of Teramachi. All points
// sample the same terrain diagonal as the player, including the rim.
export function compass(p,ground){
 const point=(i,r)=>{
  const x=-520.601+r*Math.sin(Math.PI*i/16),z=-4608.361-r*Math.cos(Math.PI*i/16);
  return [x,ground(x,z)+.168,z];
 };
 const center=point(0,0);
 const tip=i=>point(i,i%2?.65:i%8===0?2.68:i%4===0?2.07:1.423);
 for(let i=0;i<32;i++){
  const outer=point(i,2.788),end=point(i+1,2.788);
  const a=point(i,3.152),b=point(i+1,3.152);
  p.tri(center,tip(i),tip(i+1),i%2?coal:i%8===0?red:ochre);
  p.quad(tip(i),tip(i+1),end,outer,i%4>1?'#d5d0c2':'#b7b7ad');
  p.quad(outer,end,b,a,i%2?coal:white);
  p.quad(a,b,point(i+1,3.242),point(i,3.242),coal);
 }
}

const plants=[[-503.05,-4472.63,2.37],[-492.56,-4477.85,2.485],[-502.02,-4477.54,2.191],[-468.85,-4472.29,1.719]];
export const rokkakuTrees=plants.map(([x,z,r],i)=>({x,z,r,s:52872547+i,kind:'tree'}));
const seats=[
 [-500.935,-4473.536,1.992,.293],[-499.458,-4476.645,2.084,.013],[-490.623,-4476.382,2.146,-.443],
 [-489.474,-4473.515,2.143,-.197],[-492.118,-4468.551,2.03,-.532],[-495.885,-4468.713,1.654,.49]
];
const columns=[[-4475.09,-1],[-4470.03,1],[-4464.96,-1]];
export function rokkakuLimits(block){
 for(const [z,s]of columns)block(aisleX(shinkyogoku,z)+s*2.487,z,.265,.261);
 block(-493.603,-4483.614,29.586,.474);
 for(const [x,z,r]of plants)block(x,z,r*.548,r*.548);
 for(const [x,z,w,a]of seats)block(x,z,w*.882,.698+Math.abs(a));
 block(-506.55,-4476.78,1.13,1.124);
 block(-494.7,-4463.274,1.165,.326);
}

function mosaic(p,ground){
 const at=(i,j)=>{
  const z=-4478.607+i*3.051,x=-511.117+(z+4478.607)*.988+(1-i/6)*j*4.532;
  return [x,ground(x,z)+.112,z];
 };
 for(let i=0;i<5;i++)for(let j=0;j<7;j++){
  p.quad(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),'#d6c7b7','street');
 }
 for(let j=0;j<7;j++)p.tri(at(5,j),at(5,j+1),at(6,j),'#c5bca9');
}

// Tiny bridge 547209767 spans the shallow stone channel. Keep both
// S-shaped footways and the entrances through the narrow tips free.
function brook(p,ground){
 const x=-493.747,z=-4472.261,a=-.308;
 const at=(u,h,v)=>{
  const px=x+Math.cos(a)*u+Math.sin(a)*v,pz=z+Math.cos(a)*v-Math.sin(a)*u;
  return [px,ground(px,pz)+h,pz];
 };
 for(let i=-6;i<7;i++){
  const j=i+1;
  p.quad(at(i,.144,.49),at(j,.144,.49),at(j,.144,-.49),at(i,.144,-.49),i%2?channel:'#497878','room');
  for(const s of [-1,1]){
   const u=s*.451,v=s*.568;
   p.quad(at(i,.143,u),at(j,.143,u),at(j,.217,u),at(i,.217,u),coal);
   p.quad(at(i,.217,u),at(j,.217,u),at(j,.217,v),at(i,.217,v),stone);
  }
  for(let k=0;k<5;k++){
   const u=i+(k*11+i*i)%18*.042,v=Math.sin(k*8+i)*.357;
   p.quad(at(u,.151,v),at(u+.216,.151,v),at(u+.146,.151,v-.025),at(u+.05,.151,v-.025),k%2?'#7ba397':'#a1c4b2','room');
  }
 }
 for(let i=0;i<7;i++){
  const u=i*.296-1.026;
  p.quad(at(-.927,.235,u),at(.927,.235,u),at(.927,.235,u+.29),at(-.927,.235,u+.29),i%2?brown:'#855b36');
 }
 for(const s of [-1,1]){
  p.quad(at(-.927,.235,s*1.031),at(.927,.235,s*1.031),at(.927,.122,s*1.031),at(-.927,.122,s*1.031),brown);
 }
}

// South wing of Hotel Gracery. The ground-floor dining room and
// entrance face the stools on the far bank of the watercourse.
function southWing(p,ground){
 const x=-493.603,z=-4483.934;
 const f=shopFrame(p,{x,z,a:.0094},ground(x,z)+.09);
 const {face,panel,shelf,jamb}=f;
 face(0,2.487,.108,30.411,6.177,brown);
 for(let i=-5;i<=5;i++){
  const u=i*2.717;
  panel(u,1.563,.253,2.543,2.94,'glass','#ebdcc8');
  if(Math.abs(i)>1){
   panel(u,1.09,.277,2.505,1.658,'lattice','#ba966a');
   face(u,2.941,.293,2.527,.072,'#ffe7bc','lamp');
  }
  jamb(u+1.297,2.344,.482,5.199,.663,brown);
  face(u+1.297,2.291,.827,.108,5.379,brown);
 }
 for(const [u,name]of [[-8.019,'ボンサルーテ'],[.124,'Hotel Gracery']]){
  const w=aspect(name)*.712;
  face(u,3.723,.564,w+.276,.921,brown);
  panel(u,3.723,.578,w,.712,name);
 }
 shelf(0,4.469,.718,30.42,1.408,coal,'paper');
 face(0,4.469,1.423,30.4,.248,coal);
 face(0,4.368,1.427,30.4,.036,ochre);
 shelf(0,3.057,.76,7.812,1.483,coal,'paper');
 face(0,3.077,1.515,7.826,.174,brown);
}

export function rokkaku(p,ground){
 southWing(p,ground);
 for(const [z,s]of columns){
  const x=aisleX(shinkyogoku,z)+s*2.487,h=ground(x,z),t=ground(x-s*2.487,z)+6.817;
  p.beam([x,h,z],[x,t,z],.139,coal,6);
  p.beam([x,h+5.183,z],[x-s*1.38,t+.809,z],.094,coal,4);
  p.box(x,h+.291,z,.408,.491,.408,stone);
 }
 mosaic(p,ground);brook(p,ground);
 for(const [x,z,w,a]of seats){
  const f=shopFrame(p,{x,z,a},ground(x,z)+.113);
  f.box(0,.181,0,w-.143,.398,.504,coal);
  f.box(0,.385,0,w,.147,.653,stone);
  f.shelf(0,.464,0,w-.026,.624,'#dad4c7','street');
 }
 const x=-506.55,z=-4476.78;
 const mon=shopFrame(p,{x,z,a:.613},ground(x,z)+.106);
 mon.box(0,.19,0,1.098,.449,1.098,coal);
 for(let i=0;i<11;i++)mon.box(0,.532+i*.203,0,.792,.194,.706,i%2?stone:metal);
 mon.box(0,2.734,0,.887,.212,.794,stone);
 const info=shopFrame(p,{x:-494.71,z:-4463.28,a:-.144},ground(-494.71,-4463.28)+.106);
 for(const s of [-1,1])info.box(s*.613,.986,0,.087,2.742,.099,metal);
 info.box(0,1.592,0,1.466,1.696,.267,metal);
 info.panel(0,2.154,.141,1.363,.352,'park');
 info.face(0,1.396,.146,1.232,1.047,white,'room');
 for(let i=0;i<5;i++){
  info.face((i-2)*.216,1.407,.153,.046,.985,i===3?red:metal);
  info.face(0,.997+i*.206,.157,1.119,.029,i===1?ochre:metal);
 }
 info.face(.205,1.581,.163,.107,.109,red);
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
