import {ribbon,serviceRun} from './keihan-merchant-crossing.mjs';
import {gardenPot,turnedDish} from './hommachi-stock.mjs';

const zinc='#8d9290',wood='#5a4739',bronze='#372e27';

// A helical cylinder stays striped when seen from either street, including
// the narrow end faces. Clip the four colours where they enter the sockets.
function barberPole(d,x,y,z,s){
 const n=10,bands=['#32508e','#f6f2de','#cc3935','#f5eddb'];
 const row=(i,t,r=.118)=>[x+Math.sin(i*2*Math.PI/n)*r*s,y+t*s,z+Math.cos(i*2*Math.PI/n)*r*s];
 const height=(i,j)=>Math.min(1.32,Math.max(0,(i/n*4+j)*.165));
 for(let i=0;i<n;i++){
  for(let j=-4;j<8;j++){
   const a=height(i,j),b=height(i+1,j),c=height(i+1,j+1),e=height(i,j+1);
   if(a===e&&b===c)continue;
   const color=bands[(j+4)%4];
   if(a===e)d.triangle(row(i,a),row(i+1,b),row(i+1,c),color);
   else if(b===c)d.triangle(row(i,a),row(i+1,b),row(i,e),color);
   else d.quad(row(i,a),row(i+1,b),row(i+1,c),row(i,e),color,'paper',.97,1.05);
  }
  for(const v of [-1,1]){
   const u=v<0?-.074:1.32;
   d.quad(row(i,u,.131),row(i+1,u,.131),row(i+1,u+.074,.131),row(i,u+.074,.131),zinc,'paper',.58,1);
   const a=v<0?i+1:i,b=v<0?i:i+1;
   d.triangle(row(a,u+(v>0?.074:0),.131),row(b,u+(v>0?.074:0),.131),row(i,u+(v>0?.077:-.003),0),bronze);
  }
 }
 for(const v of [-.041,1.361])d.block(x,y+s*v,z/2,.078*s,.072*s,z,bronze);
}

function barber(d,w,h){
 // Street-facing bay and narrow brick planter at the south corner.
 const lo=-w/2;
 ribbon(d,.419,4.491,w*.63,1.479,3,true);
 d.block(0,3.137,.23,w,.177,.604,wood,'board');
 d.panel(0,3.283,.244,w,.294,'kyotoTile','#bdbab5',.283);
 d.block(-.304,2.612,.091,3.81,.493,.202,bronze,'board');
 d.panel(-.318,2.613,.196,1.621,.472,'hie');
 d.block(-.552,1.274,.063,3.344,2.212,.133,wood,'board','post');
 for(const u of [-1.624,-.57,.606]){
  d.panel(u,1.429,.143,.982,1.636,'glass','#aebecd');
  d.panel(u,.797,.154,.977,.337,'reed','#dcdbd5');
  d.panel(u,1.742,.155,.982,.026,'paper','#f1e5cb');
  d.block(u,.417,.116,.987,.304,.073,'#b2a69b','brickField');
 }
 d.block(.296,1.321,.196,.035,.338,.064,zinc);
 d.block(-1.113,.252,.104,2.19,.211,.257,wood,'board');
 d.panel(1.824,1.385,.028,1.032,1.821,'slats',wood);
 d.block(1.778,2.386,.137,1.29,.063,.37,bronze);
 serviceRun(d,w/2-.098,h-.21,false);
 barberPole(d,lo+.28,1.366,.317,1.047);
 d.block(lo+.521,.168,.209,.93,.337,.429,'#a65742','brickField');
 gardenPot(d,lo+.492,.336,.237,.206,'#b77659');
 gardenPot(d,1.771,.012,.254,.223,'#8f6951');
}

export function barberReturn(lot,d){
 ribbon(d,-.023,1.559,1.199,1.324,2,true);
 d.block(-.044,2.318,.214,1.672,.101,.51,wood,'board');
 d.block(-.057,.553,.11,1.663,1.059,.235,'#a46c58','brickField');
 barberPole(d,.671,1.339,.398,.643);
 d.block(-.534,lot.h-.383,.081,.065,.733,.179,zinc);
}

function cornerStore(d,w,h){
 const u=w*.5;
 // Recess between two warm tile piers and the fascia of the old kiosk.
 d.panel(0,3.88,.014,w-.051,2.473,'bakedClay','#dcc9be');
 ribbon(d,-.166,4.112,w*.621,1.091,3,true);
 for(const x of [-u+.19,u-.19])d.block(x,1.355,.055,.333,2.61,.113,'#9b8976','brickField','post');
 d.block(0,1.22,.024,w-.715,2.465,.076,'#352926','board','post');
 for(let i=0;i<4;i++){
  const x=(i-1.5)*1.327;
  d.panel(x,1.29,.074,1.278,1.993,i===1?'lattice':i===0?'bottles':'shelf','#7f7671');
  d.block(x-.648,1.208,.09,.057,2.422,.065,wood,'board','post');
  d.panel(x,2.341,.129,1.267,.153,'slats','#886450');
 }
 // Scalloped canvas, including a darker underside and a fine tension bar.
 d.panel(0,2.695,.516,w-.079,.583,'linen','#826651',.453);
 d.block(0,2.449,.952,w-.076,.051,.056,bronze);
 d.noren(0,2.464,.978,w-.115,.139,27,'#6b5039');
 d.block(-1.441,.481,.207,2.518,.897,.308,'#8f7a65','board');
 d.panel(-1.427,.558,.369,2.301,.611,'paper','#392e27');
 for(let j=0;j<3;j++)for(let i=0;i<13;i++){
  const x=-2.487+i*.176,y=.371+j*.188;
  const tint=['#b15640','#ba9f66','#cec2ac','#6a817a'][(i*7+j*2)%4];
  d.panel(x,y,.376,.151,.164,'paper',tint);
  d.panel(x,y+.018,.379,.148,.042,'paper','#dfd1b1');
  d.panel(x,y-.021,.381,.092,.013,'paper','#594439');
 }
 d.block(-1.428,.951,.25,2.655,.053,.437,'#b4a990','board');
 d.blade(1.963,2.862,'kiosk',.366,1.023);
 d.block(-1.426,.547,.393,.881,.41,.043,wood,'board');
 d.panel(-1.426,.547,.416,.845,.369,'kiosk');
 d.panel(.837,1.521,.092,.327,.495,'paper','#eadfc6');
 d.panel(.837,1.691,.096,.227,.052,'paper','#ab4a36');
 for(let j=0;j<5;j++)d.panel(.817,1.606-.049*j,.098,j===2?.155:.209,.015,'paper','#776349');
 serviceRun(d,u-.117,h-.17,false);
}

function hairSalon(d,w,h){
 ribbon(d,0,4.756,w*.724,1.417,3,true);
 d.panel(0,1.271,.038,w-.397,2.521,'brickField','#9d866d');
 const bay=w*.503;
 ribbon(d,-.851,1.434,bay,1.92,3);
 d.block(1.655,1.158,.119,1.445,2.337,.207,wood,'board');
 d.panel(1.654,1.339,.227,1.233,1.792,'glass');
 d.panel(1.645,1.329,.235,1.219,.497,'reed','#a2c4be');
 d.block(1.164,1.225,.261,.036,.326,.073,zinc);
 d.panel(0,2.967,.578,w-.024,.612,'linen','#427679',.539);
 d.noren(0,2.681,1.119,w-.05,.17,20,'#274345');
 d.blade(-w/2+.249,3.67,'miki',2.138,.336);
 serviceRun(d,w*.476,h-.152,false);
 gardenPot(d,-2.169,.006,.429,.296,'#bc7659');
}

function smallPractice(d,w,h){
 ribbon(d,.007,h-1.689,w-.793,1.345,2);
 ribbon(d,-.815,1.581,1.693,1.266,2,true);
 d.panel(.964,1.102,.042,1.257,2.161,'glass');
 for(const u of [.361,.962,1.569])d.block(u,1.112,.104,.05,2.22,.224,'#d6cebc');
 d.panel(.963,1.168,.219,1.148,.211,'paper','#eae0cd');
 d.block(0,2.573,.218,w+.019,.391,.667,'#28716a');
 d.panel(0,2.573,.557,1.48,.391,'hanai');
 d.block(-1.375,.18,.304,.508,.357,.484,'#9e8a6b','tile');
 gardenPot(d,-1.351,.358,.309,.169,'#b0825f');
 serviceRun(d,w/2-.096,h-.128,false);
}

export function districtFront(d,{kind,w,h,tint}){
 const draw=kind==='barber'?barber:kind==='cornerStore'?cornerStore:kind==='dentist'?smallPractice:kind==='salon'?hairSalon:null;
 if(!draw)return false;
 for(let i=0;i<2;i++){
  const a=(h+.79)*i/2-.79,b=(h+.79)*(i+1)/2-.79;
  d.quad([-w/2,a,0],[w/2,a,0],[w/2,b,0],[-w/2,b,0],tint,'limewash',i?.956:.414,i?.768:.956);
 }
 d.block(0,h-.098,.084,w,.17,.264,wood,'board','rail');
 d.panel(0,.125,.016,w,.283,'tile','#958474');
 draw(d,w,h);
 return true;
}

export function cautionCones(d,axis,pending){
 for(const z of [-314.191,-312.248]){
  const [x,y]=axis(z),a=x-2.823;
  pending.push({type:'cylinder',args:[a,z,.156,y-.129,y+.66,'hommachi_cone']});
  d.block(a,y+.051,z,.308,.053,.309,'#372f25');
  turnedDish(d,a,y+.079,z,[[.136,0],[.031,.564]],'#df532e',7);
  turnedDish(d,a,y+.29,z,[[.099,0],[.08,.062]],'#efe0cb',7);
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
