import {yaw,stagePoint} from './kyoto-kiyomizu-access.mjs';
import {stageHeight} from './kyoto-kiyomizu-route.mjs';
import {frame,hips,parapet,oak,ink,gold,lamp} from './kyoto-kiyomizu-timber.mjs';

const aged='#755138',cedar='#ad7753';
function pillars(p,ground,full){
 // Kake-zukuri. The projecting platform is carried on eighteen zelkova
 // pillars. Sample the slope beneath each one instead of scaling a plinth.
 const xx=[-7.39,-4.43,-1.48,1.48,4.43,7.39],zz=[-.54,-4.36,-8.56];
 const low=(x,z)=>ground(...stagePoint(x,z))-stageHeight;
 function pillar(x,z,r){
  const h=low(x,z);
  p.beam([x,h-.1,z],[x,-.34,z],r,aged,full?8:5);
  if(full){
   p.box(x,h+.01,z,r*2.47,.44,r*2.43,'#817863');
   p.box(x,-.77,z,1.08,.37,1.07,'#906648');
  }
 }
 for(const x of xx){
  for(const z of zz)pillar(x,z,.395);
  for(let i=0;i<5;i++){
   const h=-1.38-i*2.72;
   p.box(x,h,-5.04,.285,.441,10.63,i%2?aged:oak);
  }
 }
 for(const z of zz)for(let i=0;i<5;i++){
  const h=-1.85-i*2.72;
  p.box(0,h,z,16.68,.405,.279,i%2?cedar:'#936446');
 }
 // The side verandas have their own shorter trestles and meet the
 // rocky bank behind the central stage.
 for(const s of [-1,1]){
  for(const z of [-5.82,-10.46,-15.34,-20.16])for(const x of [9.58,13.81,17.95])pillar(x*s,z,.294);
  for(const z of [-5.82,-10.46,-15.34])for(const h of [-1.43,-4.2,-6.97,-9.74]){
   p.box(13.09*s,h,z,11.7,.373,.275,aged);
  }
  for(const x of [9.58,13.81,17.95])for(const h of [-1.03,-3.8,-6.57]){
   p.box(x*s,h,-13.27,.28,.338,16.79,oak);
  }
 }
 if(!full)return;
 for(let i=0;i<32;i++){
  const x=-7.82+i*.505;
  p.box(x,-.493,-5.24,.203,.32,10.83,i%3?aged:cedar);
 }
 for(const x of xx)for(const z of zz){
  for(let i=0;i<4;i++)p.box(x,-1.812-i*2.72,z+.41,.28,.584,.13,'#976444');
 }
}

function veranda(p,full){
 // 15.76 m between the outer edges of the stage. Boards continue under
 // the eave into the adjoining bay. Divide the planks at each bearing.
 p.box(0,-.321,-5.14,15.768,.549,10.28,aged);
 p.box(0,-.321,-21.91,37.45,.549,23.31,aged);
 p.box(-21.84,-.321,-20.18,6.49,.549,12.5,aged);
 for(const s of [-1,1])p.box(13.29*s,-.321,-7.769,10.82,.549,5.022,oak);
 function floor(x,z,w,d,n,shadow){
  for(let i=0;i<n;i++){
   const a=z+i*d/n,b=z+(i+1)*d/n;
   const fade=shadow?Math.min(1,.42+(b-z)/d*.55):.99;
   const tint=['#e0c39b','#d3b491','#dfbf97','#dfbc96','#d4b594','#e4c59e'][i%6];
   const bays=full?Math.max(1,Math.round(w/2.09)):1;
   for(let j=0;j<bays;j++){
    const u=x+j*w/bays,v=x+(j+1)*w/bays;
    p.quad([u,0,b],[v,0,b],[v,0,a],[u,0,a],tint,'planks',fade,fade*.944);
   }
  }
 }
 floor(-7.882,-10.28,15.764,10.28,full?13:3,false);
 floor(-18.7,-15.83,37.4,5.57,full?6:2,true);
 for(const s of [-1,1])floor(s<0?-18.699:7.883,-10.26,10.816,5,full?5:1,false);
 floor(-24.93,-26.42,6.24,12.49,full?10:2,true);
 floor(-18.7,-26.38,7.64,10.56,full?8:2,true);
 floor(13.4,-28.42,5.3,12.58,full?9:2,true);
 parapet(p,-7.78,-.127,7.78,-.127,0,full);
 for(const s of [-1,1]){
  parapet(p,s*7.78,-.14,s*7.78,-5.36,0,full);
  parapet(p,s*7.78,-5.36,s*18.54,-5.36,0,full);
  parapet(p,s*18.54,-5.36,s*18.54,s<0?-14.07:-22.83,0,full);
 }
 parapet(p,-24.66,-14.07,-18.54,-14.07,0,full);
 parapet(p,-24.66,-14.07,-24.66,-20.14,0,full);
}

function sanctuary(p,full){
 p.box(.79,3.17,-26.665,25.41,6.46,27.72,'#51382c');
 p.box(0,3.31,-33.21,35.29,6.76,12.54,'#61432f');
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const z=-28.62-3.04*j;
   p.panel(s*17.67,2.84,z,2.94,4.87,'lattice','#c8af91',s*Math.PI/2);
   p.box(s*17.68,3.04,z+1.48,.37,6.12,.361,aged);
  }
  p.box(s*17.71,5.91,-32.94,.38,.42,12.08,cedar);
 }
 // Open bays look into the dark hall between latticed shutters.
 for(let j=0;j<7;j++){
  const x=-10.49+j*3.51;
  p.panel(x,2.15,-12.753,3.46,4.25,Math.abs(x)>5?'lattice':'altar');
  p.panel(x,5.49,-12.727,3.46,1.64,'bracket','#d8bc8f');
  if(full&&Math.abs(x)<5){
   lamp(p,x,3.48,-11.92,.435);
   p.beam([x,4,-11.92],[x,5.8,-11.92],.043,ink);
   p.box(x,.55,-12.21,3.19,1.1,.83,oak);
   for(let k=0;k<9;k++)p.box(x-1.44+k*.36,1.113,-12.21,.167,.113,.76,aged);
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++)p.panel(s<0?-11.98:13.55,2.53,-14.6-j*3.49,3.44,4.99,'lattice','#bea889',s*Math.PI/2);
  p.box(s*17.97,5.56,-22.95,.46,.77,34.85,oak);
  for(let j=0;j<4;j++){
   const x=s*17.97,z=-9.67-j*3.77;
   p.beam([x,0,z],[x,6.94,z],.324,aged,full?9:5);
  }
 }
 for(let i=0;i<10;i++){
  const x=i===1?-14.41:-17.86+i*3.97;
  for(const z of [-6.12,-12.04]){
   p.beam([x,0,z],[x,6.57,z],.369,z< -10?aged:oak,full?9:5);
   p.box(x,5.35,z,1.08,.361,1.36,oak);
   if(!full)continue;
   p.box(x,5.78,z,1.55,.316,1.81,cedar);
   p.box(x,6.111,z,2.4,.322,2.64,aged);
   p.beam([x,0,z],[x,.15,z],.404,'#40362e',9);
  }
  if(full)p.box(x,6.48,-12.08,.49,.39,15.26,aged);
 }
 for(const z of [-6.12,-12.04])for(const h of [4.75,5.974,6.466]){
  p.box(0,h,z,37.25,h===4.75?.436:.353,.442,h===4.75?oak:aged);
 }
 p.panel(0,4.918,-5.852,5.48,1.41,'gate');
 if(full){
  for(const x of [-14,-6,6,14])lamp(p,x,4.04,-6.1,.401);
  for(const s of [-1,1])p.box(s*2.77,4.95,-5.842,.112,1.485,.17,gold);
  for(let j=0;j<24;j++)p.box(-17.239+j*1.5,6.87,-8.17,.193,.325,7.48,oak);
 }
}
export function mainStage(batch,ground,full){
 const [x,z]=stagePoint(0,0),p=frame(batch,x,stageHeight,z,yaw);
 pillars(p,ground,full);veranda(p,full);sanctuary(p,full);
 hips(frame(p,0,0,-23.16,0),45.3,40.57,7.84,9.93,full,'bark');
 hips(frame(p,-20.61,0,-20.18,Math.PI/2),16.32,14,5.76,2.71,full,'bark');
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
