import {frame} from './kyoto-kiyomizu-timber.mjs';
import {taxi} from './kyoto-cab.mjs';

const zinc='#9aa19e',cream='#e9e4d8',dark='#333e42',gold='#e3b14a';

// Tile the approaches on the local DEM. The yellow guidance strip is
// part of the same opaque mesh and stays below the player's eye level.
export function concourse(parts,grade,x,z,w,d,yaw,n,m,tint,strip=false){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const point=(u,v,h)=>{
  const a=x+c*u+s*v,b=z+c*v-s*u;
  return [a,grade(a,b)+h,b];
 };
 for(let j=0;j<m;j++){
  const b=d*(j/m-.5),t=b+d/m;
  for(let i=0;i<n;i++){
   const a=w*(i/n-.5),r=a+w/n;
   parts.quad(point(a,t,.012),point(r,t,.012),point(r,b,.012),point(a,b,.012),tint,'tiles',1,.978);
  }
  if(strip){
   parts.quad(point(-.187,t,.024),point(.187,t,.024),point(.187,b,.024),point(-.187,b,.024),gold);
  }
 }
}

export function tickets(p,full){
 p.box(0,1.492,-.379,4.481,3.165,.671,'#667171');
 p.panel(0,2.254,-.034,1.988,1.244,'map');
 p.panel(-1.548,2.279,-.021,1.058,.625,'way');
 for(const x of [-1.45,-.41,.47,1.409]){
  p.box(x,.793,.279,.856,1.697,.647,cream);
  p.panel(x,.804,.613,.814,1.564,'machine');
  p.box(x,1.571,.644,.867,.127,.084,x< -1?'#33866b':'#2b6894');
  if(full){
   p.box(x,.632,.707,.744,.181,.198,zinc);
   p.box(x,.733,.753,.271,.034,.084,dark);
   p.box(x+.231,.754,.716,.142,.049,.127,gold);
  }
 }
 p.box(0,3.094,.344,4.634,.199,1.032,'#758282');
 p.panel(1.566,2.291,.013,1,.557,'sub');
}

export function ticketGates(p,count,full){
 for(let j=0;j<count;j++){
  const x=(j-(count-1)/2)*1.052;
  p.box(x,.442,0,.276,.901,1.422,zinc);
  p.box(x,.879,0,.303,.069,1.481,dark);
  p.box(x,.719,.725,.29,.217,.06,'#303537');
  p.panel(x,.717,.76,.171,.079,'beacon',j===0?'#ee6658':'#7af5b5');
  if(!full)continue;
  p.box(x,.935,.477,.223,.058,.211,'#4d878f');
  p.box(x,.964,.481,.138,.016,.134,'#77c1e4');
  if(j<count-1)p.box(x+.281,.564,-.021,.334,.423,.063,'#364b54');
 }
}
export function busStop(p,full){
 p.box(0,.049,0,.536,.186,.439,'#6e7266');
 p.beam([0,.085,0],[0,2.847,0],.075,'#4a5559',6);
 p.box(0,2.511,0,1.217,.471,.123,'#3a6852');
 p.panel(0,2.511,.071,1.176,.443,'bus');
 if(full){
  p.box(0,1.497,.023,.714,.921,.117,cream);
  p.panel(0,1.671,.091,.686,.449,'map');
  p.panel(0,1.258,.099,.492,.168,'way');
 }
}

function arcade(p,w,h,n,full){
 p.box(0,h*.437,-.672,w,h*1.121,1.086,'#6b6760');
 for(let i=0;i<n;i++){
  const x=w*((i+.5)/n-.5),dx=w/n;
  p.panel(x,1.762,-.112,dx-.082,3.477,i%4===2?'shop':'glass');
  if(h>5.73)p.panel(x,5.444,-.121,dx-.134,2.722,'glass');
  p.box(x-dx/2,3.44,-.032,.147,7.139,.27,cream);
  if(full&&i%2){
   p.box(x,1.343,-.058,dx,.103,.144,zinc);
   p.box(x+.611,1.18,.018,.069,.747,.065,'#c4c7bf');
  }
 }
 p.box(0,3.751,.157,w+.121,.593,.983,'#7c6551');
 p.box(0,7.307,-.007,w+.231,.644,.626,cream);
 if(full)for(let i=0;i<n;i+=2)p.panel((i+.5-n*.5)*w/n,3.746,.659,2.617,.26,'beacon','#fff1d3');
}

// JR West identifies the NK building as an eight-storey mixed-use
// block. Retain the measured two-storey podium and step the apartments
// back over its eastern wing. https://www.jrwd.co.jp/tenant/search/?p=271
export function eastShops(parts,grade,full){
 const p=frame(parts,-2785.975,grade(-2785.975,-4908.77),-4908.77,-.0354);
 p.box(0,3.431,-6.987,48.791,8.015,13.58,'#beaea1');
 p.box(15.863,3.394,-20.856,17.01,8.071,15.751,'#c4b9ac');
 arcade(p,48.78,7.65,14,full);
 p.box(-2.161,5.411,-15.421,10.494,4.28,4.131,zinc);
 p.panel(-9.47,4.049,.706,5.958,1.156,'side');
 const tower=frame(p,15.402,7.41,-13.78,0);
 tower.box(0,9.492,0,16.651,19.804,24.531,'#a69c90');
 for(let i=0;i<6;i++){
  const h=i*3.211;
  for(const s of [1,-1]){
   for(let j=-2;j<=2;j++)tower.panel(j*3.217,h+1.472,s*12.289,3.064,2.268,'glass');
   tower.box(0,h+.479,s*12.966,16.638,1.039,.194,cream);
   tower.box(0,h+.014,s*12.604,16.824,.216,1.219,zinc);
   if(full)for(let j=-2;j<=2;j++)tower.panel(s*8.346,h+1.495,j*4.671,2.917,1.778,'glass','#d1d7d4',s*Math.PI/2);
  }
 }
 tower.box(1.94,19.934,-6.157,5.375,1.752,6.841,'#ada18d');
}
export function westShops(parts,grade,full){
 const p=frame(parts,-2869.881,grade(-2869.881,-4849.119),-4849.119,Math.PI+.0174);
 p.box(0,13.147,-49.278,60.086,28.17,98.016,'#d5c8b7');
 p.box(0,17.316,-1.836,60.257,18.697,3.651,'#a08b79');
 arcade(p,59.873,7.517,15,full);
 for(const s of [-1,1]){
  p.box(25.772*s,15.427,.139,1.571,23.347,.744,'#d8b08c');
  p.panel(30.184*s,21.417,-10.488,12.44,5.078,'annex','#fff',Math.PI*s/2);
 }
 for(let i=0;i<5;i++){
  const h=9.821+3.7*i;
  p.box(0,h+.173,.094,49,2.563,.198,'#43484d');
  if(full)for(let j=-6;j<=6;j++)p.panel(3.758*j,h+.153,.207,3.667,2.231,'glass');
 }
 p.box(0,22.616,.566,17.078,7.622,.718,dark);
 p.panel(0,22.616,.936,16.88,7.343,'annex');
}

// The forecourt follows the inside of the two one-way loops. The free
// pedestrian passage and the cycle lane on the east side remain open.
export function forecourt(parts,grade,full){
 const p=frame(parts,-2806.665,grade(-2806.665,-4892.583),-4892.583,Math.PI/2-.028);
 p.box(0,3.047,0,10.481,.23,3.692,'#9faaa5');
 for(const x of [-4.528,0,4.528]){
  p.box(x,1.411,0,.139,3.174,.127,dark);
  p.box(x,2.761,0,.153,.233,3.643,cream);
  p.beam([x,.3,0],[x,2.724,-.958],.052,dark);
 }
 p.panel(0,2.728,1.856,1.34,.412,'taxi');
 busStop(frame(parts,-2804.352,grade(-2804.352,-4874.901),-4874.901,Math.PI/2),full);
 if(!full)return;
 for(const [x,z,t,s] of [[-2800.78,-4889.084,-1.573,1],[-2800.81,-4883.561,-1.571,-1],
  [-2786.792,-4895.72,Math.PI-.052,1],[-2849.984,-4880.574,1.464,-1]]){
  taxi(frame(parts,x,grade(x,z)-.022,z,t),0,0,0,s);
 }
 p.box(0,.494,-.61,5.441,.147,.426,'#744934');
 for(const x of [-2.361,2.361])p.box(x,.226,-.611,.197,.484,.452,zinc);
 for(const [x,z] of [[-2803.199,-4864.95],[-2775.524,-4899.079],[-2777.4,-4861.342],[-2841.058,-4874.293]]){
  const q=frame(parts,x,grade(x,z),z,.047);
  q.beam([0,-.153,0],[0,6.222,0],.095,'#55585a',6);
  q.box(0,6.211,0,1.767,.136,.508,zinc);
  q.quad([-.711,6.135,-.196],[.712,6.135,-.196],[.712,6.135,.196],[-.711,6.135,.196],cream,'beacon');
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
