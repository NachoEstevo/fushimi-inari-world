import {oak,shadow,slate,bronze,roof} from './kyoto-honganji-timber.mjs';
import {buildings,terrace,ramp} from './kyoto-sanjusangendo-access.mjs';

// A ridge along X for the western visitor entrance and Nandaimon.
export function gable(p,x,y,z,width,depth,rise,red=false){
 const n=Math.ceil(width/4.31),h=red?.43:.245;
 const color=red?'#a9442b':oak;
 const at=(s,u,t,d=0)=>[x+u*width/2,y+rise*t*(.63+.37*t)+h*u**6*(1-t)+d,z+s*depth*.5*(1-t)];
 for(const s of [-1,1]){
  for(let i=0;i<n;i++){
   const a=i/n*2-1,b=(i+1)/n*2-1;
   for(const t of [0,.5]){
    p.quad(at(s,a,t),at(s,b,t),at(s,b,t+.5),at(s,a,t+.5),'#f4f5f3','kawara',.91,1);
    p.quad(at(s,b,t,-h),at(s,a,t,-h),at(s,a,t+.5,-h),at(s,b,t+.5,-h),shadow,'grain');
   }
   p.quad(at(s,a,0,-h),at(s,b,0,-h),at(s,b,0),at(s,a,0),'#efefef','endTiles');
  }
  for(const d of [-1,1])for(const t of [0,.5]){
   p.beam(at(s,d,t),at(s,d,t+.5),h*.69,slate,6,true);
   p.beam(at(s,d,t,-h),at(s,d,t+.5,-h),h*.47,color);
  }
  const a=at(-1,s,0,-h),b=at(1,s,0,-h),top=at(1,s,1,-h);
  p.tri(a,b,top,red?'#e6c39f':'#ded4bc');
  p.beam(a,b,h*.66,color);
  p.beam([a[0],a[1],z],top,h*.62,color);
 }
 p.box(x,y+rise+.084,z,width+.73,h*1.15,h*1.4,slate);
 p.box(x,y-h-.039,z,width-.53,.19,depth-.6,shadow);
}

const frame='#70503e',plaster='#d6c8ad',honey='#b28a62';
function entranceBooth(p,x,z,y){
 p.box(x,y+1.73,z,2.43,2.04,.22,shadow);
 p.box(x,y+1.8,z-.121,2.27,1.77,.06,'#46605f');
 for(const s of [-1,1]){
  p.box(x+s*1.16,y+1.76,z-.22,.125,2.02,.145,frame);
  p.box(x+s*.39,y+1.79,z-.183,.051,1.83,.077,bronze);
 }
 p.box(x,y+1.06,z-.37,2.64,.13,.74,honey);
 p.box(x,y+2.69,z-.24,2.62,.22,.31,oak);
 p.box(x,y+.39,z-.12,2.47,1.22,.3,frame);
 p.box(x,y+.18,z-.15,2.52,.19,.35,shadow);
 p.box(x+.8,y+1.22,z-.49,.27,.19,.31,bronze);
 p.box(x+.8,y+1.3,z-.51,.22,.062,.26,'#50756a');
 for(const s of [-1,1])p.box(x+s*.76,y+1.73,z-.16,.46,.63,.059,s<0?'#e0d9c3':'#bdc8bd');
 p.panel(x,y+2.34,z-.235,1.69,.49,'square','#fff',Math.PI);
}

function corridor(p,ground){
 // Interior half-height rails follow the same three runs as the walk
 // surface, leaving the turning circles at the north and east corners.
 for(const [x,z,u,v] of [[-94.67,-2405.9,-94.67,-2395.1],[-90.42,-2405.9,-90.42,-2398.7],
  [-94.4,-2394.87,-80.8,-2394.87],[-89.95,-2398.12,-76.4,-2398.12],
  [-80.22,-2394.4,-80.22,-2384.15],[-75.96,-2397.8,-75.96,-2384.15]]){
  const n=Math.ceil(Math.hypot(u-x,v-z)/1.86);
  const at=(i,h)=>{
   const a=x+(u-x)*i/n,b=z+(v-z)*i/n;
   return [a,ramp(a,b,ground)+h,b];
  };
  for(let i=0;i<n;i++){
   p.beam(at(i,.02),at(i,.92),.051,bronze,6);
   p.beam(at(i,.92),at(i+1,.92),.058,honey,6);
  }
  p.beam(at(n,.02),at(n,.92),.051,bronze,6);
 }
 for(const x of [-94.88,-90.22,-80.45,-75.75])for(const z of [-2398.35,-2394.62]){
  p.box(x,40.54,z,.235,6.14,.235,frame);
 }
 // Wayfinding is readable from either direction.
 for(const [x,z,angle,label,d] of [[-92.53,-2394.66,Math.PI,'hall',-1],[-75.79,-2396.55,-Math.PI/2,'hall',1],
  [-78.1,-2398.31,0,'amida',-1],[-94.85,-2396.46,Math.PI/2,'amida',1]]){
  const pt=(u,v,r)=>[x+Math.cos(angle)*u*d+Math.sin(angle)*r,41.14+v,z-Math.sin(angle)*u*d+Math.cos(angle)*r];
  p.box(x,41.14,z,2.56,.85,.065,'#302824',angle);
  p.panel(...pt(-.29,0,.039),1.78,.68,label,'#fff',angle);
  p.tri(pt(.7,.22,.04),pt(.7,-.22,.04),pt(1.07,0,.04),'#f4d68a');
 }
 for(let i=0;i<6;i++){
  const z=-2405.06+i*1.13;
  p.panel(-94.85,39.87,z,1.11,2.68,'lattice','#efe6db',Math.PI/2);
  p.panel(-90.25,39.87,z,1.11,2.68,'grain','#906b51',-Math.PI/2);
  p.box(-90.26,39.87,z+.55,.11,2.79,.095,shadow);
  for(const h of [39.21,40.5])p.box(-90.29,h,z,.12,.071,1.09,frame);
 }
 for(const x of [-94.81,-90.28])for(const h of [38.54,41.24]){
  p.box(x,h,-2402.02,.16,.17,7.64,shadow);
 }
 for(let j=0;j<4;j++){
  p.panel(-88.71+j*2.33,41.43,-2394.675,2.21,2.02,'lattice','#f0dabd',Math.PI);
  p.panel(-75.83,41.69,-2392.81+j*2.42,2.33,1.9,'lattice','#f4ede1',-Math.PI/2);
 }
 p.panel(-80.36,41.64,-2389.05,2.99,1.98,'plan','#fff',Math.PI/2);
 for(const z of [-2404,-2400.1,-2396.46,-2393.1,-2388.55,-2385.19]){
  const x=z< -2396.5?-92.5:z> -2396.4?-78.1:-85;
  p.box(x,43.32,z,4.6,.2,.23,frame);
  p.box(x,43.14,z,1.79,.18,.36,'#f4dfab');
 }
}

export const wingBounds=[
 [-108,-94.88,-2405.9,-2384.15],[-90.22,-75.75,-2405.9,-2398.35],
 [-75.75,-39.25,-2403.5,-2384.15],[-94.88,-80.45,-2394.62,-2384.15]
];
function visitorWing(p,ground,full){
 for(const [l,r,a,b] of wingBounds){
  p.box((l+r)*.5,39.94,(a+b)*.5,r-l,7.09,b-a,plaster);
 }
 p.box(-73.68,43.52,-2395.02,69.62,.33,22.3,frame);
 gable(p,-73.68,43.94,-2395.02,72.2,24.37,2.66);
 gable(p,-92.41,41.82,-2405.6,28.1,6.23,1.58);
 if(full)for(const x of [-106.11,-102.8,-99.56,-96.35,-94.82,-90.26,-86.76,-83.42,-80.07]){
  p.box(x,39.07,-2406,.28,5.39,.295,frame);
  p.box(x,41.22,-2406.38,.38,.31,1.52,oak);
 }
 p.box(-92.53,40.95,-2406.1,6.26,.34,.38,shadow);
 p.panel(-92.53,41,-2406.34,3.16,1.085,'seal','#fff',Math.PI);
 if(full)for(const [x,z] of [[-98.05,-2405.95],[-101.2,-2405.95],[-88.52,-2405.95],[-85.09,-2405.95]]){
  entranceBooth(p,x,z,ground(x,z)+.16);
 }
 for(let i=0;i<12;i++){
  const x=-76.89+3.18*i;
  const front=i===0?-2405.9:-2403.5;
  p.panel(x,41.74,front-.043,2.89,2.32,'lattice','#f4eeec',Math.PI);
  if(full)p.box(x-1.53,40.87,front-.05,.18,5.18,.28,frame);
  if(i>0)p.panel(x,41.89,-2384.098,3.1,2.51,'lattice');
 }
 for(const z of [-2403.57,-2384.1])p.box(-58.5,43.071,z,38.88,.29,.3,frame);
 p.panel(-78.12,42.78,-2384.01,2,.73,'amida');
 if(full)corridor(p,ground);
 // Narrower north-west wing, tucked behind the main hall.
 p.box(-102,40.21,-2366.75,13.52,7.92,40.75,plaster);
 p.box(-88.13,40.29,-2376.4,14.8,7.74,15.7,plaster);
 roof(p,-102,44.48,-2366.75,44,15.22,2.51,false);
 gable(p,-88.6,44.42,-2376.14,17.93,17.1,1.94);
 for(let i=0;i<11;i++)p.panel(-108.815,42.12,-2384.92+i*3.53,3.42,2.47,'lattice','#e9decc',-Math.PI/2);
 for(let i=0;i<4;i++)p.panel(-80.67,42.24,-2382.01+i*3.64,3.57,2.47,'lattice','#e4d9ce',Math.PI/2);
}

export const boards=[
 [-128.37,-2439.2,2.98,'gate',Math.PI-.45],[-102.5,-2411.88,2.12,'plan',Math.PI],
 [-86.25,-2411.39,3.02,'gate',Math.PI],[-39.15,-2410.6,2.38,'square',Math.PI/2],
 [-73.46,-2382.5,1.89,'plan',Math.PI],[-56.78,-2320.15,1.91,'plan',Math.PI]
];
export function wayfinding(p,ground,inside){
 for(const [x,z,w,key,angle] of boards){
  if((z>=-2384.15)!==inside)continue;
  const y=z< -2384.15?ground(x,z)+.08:terrace,h=key==='plan'?w*.66:w*.29;
  const c=Math.cos(angle),s=Math.sin(angle);
  for(const d of [-1,1])p.box(x+c*d*w*.39,y+.97,z-s*d*w*.39,.13,2.11,.13,shadow,angle);
  p.box(x,y+1.56,z,w+.14,h+.13,.19,frame,angle);
  p.panel(x+s*.103,y+1.56,z+c*.103,w,h,key,'#fff',angle);
  p.box(x,y+1.66+h*.5,z,w+.34,.131,.53,slate,angle);
 }
}

export function reception(p,ground,full=true){
 visitorWing(p,ground,full);
 if(full)wayfinding(p,ground,false);
 const [x,z]=buildings.west,y=ground(x,z);
 p.box(x,y+1.67,z,8.31,4.51,14.92,'#e4d8c5');
 roof(p,x,y+4.12,z,17.06,10.63,1.82,false);
 for(let j=0;j<4;j++)p.panel(x+4.2,y+1.95,z-5.36+3.52*j,3.27,2.52,'lattice','#fff',Math.PI/2);
 // Stone entrance piers flank the mapped curved path.
 for(const s of [-1,1]){
  const a=-125.643+s*2.33,b=-2438.943-s*1.185,h=ground(a,b);
  p.box(a,h+1.29,b,.72,2.79,.72,'#a19a8d');
  p.box(a,h+2.69,b,.94,.22,.94,'#81796d');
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
