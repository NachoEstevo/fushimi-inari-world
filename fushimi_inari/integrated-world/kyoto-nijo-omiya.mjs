import * as THREE from 'three';
import {frame} from './kyoto-kiyomizu-timber.mjs';
import {concourse,tickets,ticketGates,busStop} from './kyoto-nijo-plaza.mjs';
import {tramCar} from './kyoto-nijo-services.mjs';

const ivory='#eee8db',concrete='#bbb5a9',steel='#58676d',charcoal='#36353a',wine='#75243a',yellow='#d5a744';
const theta=Math.PI-.7189;
const atStop=(parts,grade)=>frame(parts,-2193.72,grade(-2193.72,-4033.155),-4033.155,theta);
const shape=(source,id)=>source.nijoStations.find(t=>t.id==='way/'+id).points.slice(0,-1);

function cap(p,ring,y,tint){
 const points=ring.map(([x,,z])=>new THREE.Vector2(x,z));
 const top=j=>[ring[j][0],y,ring[j][2]];
 for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(points,[]))p.tri(top(c),top(b),top(a),tint);
}

// Keep Hankyu's rounded entrance corner on the original surveyed curve.
// The train is underground. Only the glazed street vestibule is visible.
// https://www.hankyu.co.jp/station/omiya_map.html
export function hankyu(parts,grade,full,source){
 const ring=shape(source,162041368),y=grade(-2142,-4077.36);
 cap(parts,ring,y+17.65,concrete);
 for(const [j,[x,,z]]of ring.entries()){
  const [u,,v]=ring[(j+1)%ring.length],a=Math.hypot(u-x,v-z),bend=j<27;
  const n=bend?1:Math.ceil(a/2.898),dx=(u-x)/a,dz=(v-z)/a;
  const at=(t,h,d=0)=>[x+(u-x)*t-dz*d,y+h,z+(v-z)*t+dx*d];
  function band(h,k,tint,d=0,print='paper',count=1){
   for(let i=0;i<count;i++){
    const aa=(off)=>at(i/count,off,d),bb=(off)=>at((i+1)/count,off,d);
    parts.quad(aa(h),bb(h),bb(k),aa(k),tint,print,.784,.996);
   }
  }
  const entry=j>=7&&j<=19;
  band(-1.047,3.67,entry?'#66787b':'#b8cbd3',entry?1.062:0,'glass',n);
  if(entry){
   parts.quad(at(0,3.665),at(1,3.665),at(1,3.665,1.063),at(0,3.665,1.063),steel);
   if(j%3===1)parts.beam(at(0,-.089,.421),at(0,3.77,.421),.132,ivory,6);
   if(j===7||j===19){
    const k=j===7?0:1;
    parts.quad(at(k,-.2),at(k,-.2,1.068),at(k,3.68,1.068),at(k,3.68),concrete);
   }
  }
  band(3.661,4.093,wine,-.117);
  band(4.09,6.58,'#e0cdb4');band(6.57,6.911,'#775844',-.083);
  for(let i=0;i<3;i++){
   const h=6.904+3.413*i;
   band(h,h+2.266,i===1?'#a19486':'#afa190',0,'glass',n);
   band(h+2.263,h+3.425,'#e2d3bb');
   if(full&&bend&&j%3===0)parts.beam(at(0,h,-.036),at(0,h+2.263,-.036),.074,ivory);
  }
  band(17.138,17.65,'#744938',-.096);
 }
 const q=frame(parts,-2153.091,y,-4081.73,-.798);
 q.box(0,5.306,.12,10.711,2.203,.614,wine);
 q.panel(0,5.318,.447,10.538,2.056,'side');
 q.box(0,3.924,.063,12.214,.301,1.991,ivory);
 if(full){
  for(const s of [-1,1])q.panel(4.656*s,2.204,-.891,1.447,.936,'map');
  q.panel(0,2.827,-.378,2.434,.777,'way');
 }
}

export function koban(parts,grade,full){
 const p=frame(parts,-2197.036,grade(-2197.036,-4082.248),-4082.248,.032);
 p.box(0,3.322,0,5.062,8.092,9.127,'#adad9c');
 for(const yaw of [0,Math.PI/2]){
  const q=frame(p,0,0,0,yaw),z=yaw?2.566:4.616,w=yaw?8.959:4.918;
  q.panel(0,1.45,z,w,2.981,'glass','#a1b6b5');
  q.panel(0,5.144,z,w*.816,1.654,'glass','#98b3b3');
  q.box(0,3.338,z,w+.177,.341,.756,'#727678');
  q.panel(0,3.491,z+.394,2.025,.849,'annex');
  if(full)q.panel(0,3.992,z+.411,.227,.218,'beacon','#ed4d28');
 }
 p.box(0,7.412,0,5.449,.295,9.434,steel);
 p.beam([0,7.421,0],[0,10.39,0],.056,steel);
 busStop(frame(parts,-2175.225,grade(-2175.225,-4082.062),-4082.062,.038),full);
}

// Keifuku's two track stubs meet the three original boarding platforms.
// Leave a continuous route around the buffers to each apron.
// https://www.keifuku.co.jp/cms/wp-content/uploads/a127ddb400d27d6ddee79639c08870c4.pdf#page=5
export function randen(parts,grade,full,source){
 const p=atStop(parts,grade),y=grade(-2193.72,-4033.155);
 for(const id of [1281420023,1281420024,1281420025]){
  const ring=shape(source,id);
  cap(parts,ring,y+.142,'#c7c1af');
  for(const [j,[x,,z]] of ring.entries()){
   const [u,,v]=ring[(j+1)%ring.length];
   parts.quad([x,y-.296,z],[u,y-.296,v],[u,y+.142,v],[x,y+.142,z],steel);
  }
 }
 for(const x of [-3.958,-1.063,1.178,4.071]){
  p.box(x,.152,-17.934,.225,.025,36.074,yellow);
 }
 for(const s of [-1,1]){
  const u=2.732*s;
  p.box(u,-.041,-17.849,2.292,.131,36.381,'#635955');
  for(const k of [-1,1]){
   p.box(u+k*.717,.047,-17.864,.084,.079,36.266,'#909595');
   p.box(u+k*.634,.455,-.111,.127,.915,.127,charcoal);
  }
  p.box(u,.795,-.077,1.821,.199,.235,'#a45134');
  p.beam([u,4.84,-.012],[u,4.84,-36.37],.044,charcoal);
  if(full)for(let j=0;j<42;j++)p.box(u,.019,-j*.848,2.178,.042,.184,'#55453e');
 }
 p.box(1.587,5.346,-16.018,16.411,.679,41.516,steel);
 p.box(-6.389,2.233,-12.061,.369,5.697,33.143,ivory);
 p.box(6.241,2.371,-15.725,.385,5.351,31.73,ivory);
 for(let j=0;j<=5;j++){
  const v=-5.452*j;
  p.box(0,4.884,v,12.726,.343,.271,ivory);
  for(const s of [-1,1]){
   p.box(5.634*s,2.423,v,.243,5.082,.283,steel);
   p.panel(s*5.471,2.403,v-2.52,2.736,1.808,'map',ivory,-s*Math.PI/2);
   p.panel(s*1.531,4.359,v-.34,2.483,.607,'beacon','#ffedcc');
  }
 }
 concourse(parts,grade,-2191.996,-4035.143,12.031,5.04,theta,5,2,'#e3dfd1');
 tickets(frame(p,8.894,0,2.769,0),full);
 ticketGates(frame(p,8.372,0,.092,0),3,full);
 tramCar(frame(p,-2.752,.062,-12.121,0),full);
}

export function randenOffice(parts,grade,full){
 const p=atStop(parts,grade);
 p.box(10.753,2.066,-.791,9.009,6.226,5.816,'#504943');
 p.box(4.512,5.173,4.177,22.444,2.639,1.239,'#493d37');
 p.box(4.512,4.735,5.02,22.773,2.246,.447,charcoal);
 p.panel(1.342,4.727,5.267,9.04,2.066,'station');
 p.panel(8.958,4.762,5.267,3.416,1.034,'way');
 for(const s of [-5.981,6.182,15.034])p.box(s,1.931,4.196,.594,4.871,.788,concrete);
 p.box(4.503,3.733,5.03,22.831,.176,.684,ivory);
 p.box(4.569,18.519,-4.599,22.152,25.469,18.214,'#b5aea3');
 const left=frame(p,-6.526,0,-4.328,-Math.PI/2);
 for(let i=0;i<7;i++){
  const h=6.087+3.436*i;
  for(const [q,w,z,n]of [[p,21.76,4.542,7],[left,17.726,.053,6]]){
   const x=q===p?4.568:0;
   q.box(x,h+.146,z,w,.98,.141,'#d9d6c9');
   for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5);
    q.panel(u,h+1.776,z+.094,w/n-.103,2.149,'glass','#a7b6bc');
    if(full&&i<4)q.box(u-w/(2*n),h+1.729,z+.098,.117,2.24,.189,ivory);
   }
  }
 }
 p.box(4.58,30.761,4.596,22.114,.817,.312,ivory);
 p.box(2.768,31.803,-5.664,7.076,1.601,6.334,steel);
 const back=frame(parts,-2221.59,grade(-2221.59,-4041.844),-4041.844,-.029);
 back.box(0,12.422,0,38.664,25.996,11.193,'#b7aca4');
 for(let i=0;i<7;i++){
  back.box(0,2.326+i*3.467,-5.634,36.966,2.122,.163,'#48515a');
  if(full)for(let j=-5;j<=5;j++)back.panel(j*3.301,2.318+i*3.467,-5.742,3.166,2.086,'glass','#a0a8b0');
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
