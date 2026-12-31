import {bracket,copper,cornice,dark,deep,end,lotFrame,oak,paper,sign,stone,tile} from './kyoto-chionin-timber.mjs';

const patina='#47645a',rim='#9d8f62';

// A turned bronze profile, not a solid cylinder. The rolled lip returns
// inside the skirt and the shoulder closes below the two suspension loops.
// https://www.chion-in.or.jp/en/highlight/building/daishoro.php
function ogane(q,full){
 const n=full?24:12,low=.879;
 const profile=[
  [1.157,.157,dark],[1.179,.042,'#3e3e31'],[1.291,0,rim],[1.35,.062,rim],
  [1.35,.138,patina],[1.296,.258,'#62836e'],[1.281,.279,patina],
  [1.231,.591,patina],[1.162,1.76,'#567364'],[1.087,2.543,patina],
  [.943,2.786,'#637867'],[.637,2.868,'#617462'],[.284,2.918,'#3d4d41']
 ];
 const sample=([r,h],i)=>[r*Math.cos(2*Math.PI*i/n),low+h,r*Math.sin(2*Math.PI*i/n)];
 for(let i=0;i<n;i++){
  for(let j=1;j<profile.length;j++){
   const a=profile[j-1],b=profile[j];
   const light=.87+.12*Math.cos((i+.5)*2*Math.PI/n-.414);
   q.quad(sample(a,i+1),sample(a,i),sample(b,i),sample(b,i+1),b[2],'paper',light*.79,light*1.09);
  }
  q.tri([0,low+.155,0],sample(profile[0],i),sample(profile[0],i+1),dark);
 }
 for(const [y,r,h,t]of [[.271,1.311,.037,rim],[.505,1.256,.029,rim],[1.743,1.179,.061,'#334d45'],
  [1.819,1.172,.031,rim],[2.509,1.116,.058,'#325544'],[2.562,1.102,.024,rim]]){
  q.beam([0,low+y,0],[0,low+y+h,0],r,t,n);
 }
 for(const s of [-1,1]){
  q.beam([0,low+.834,1.182*s],[0,low+.834,1.276*s],.273,rim,n/2,true);
  q.beam([0,low+.834,1.279*s],[0,low+.834,1.307*s],.204,patina,n/2,true);
  q.beam([0,low+2.871,.298*s],[0,low+3.239,.129*s],.11,patina,7);
  q.beam([0,low+3.232,.131*s],[0,low+3.197,-.082*s],.083,copper,7);
  q.beam([.058*s,low+3.136,0],[.058*s,4.652,0],.063,dark,6);
 }
 if(!full)return;
 // The raised panels and bosses catch the oblique light at dusk.
 for(let j=0;j<4;j++){
  const a=Math.PI*(j+.5)/2;
  const pt=(t,r,h)=>[Math.cos(t)*r,low+h,Math.sin(t)*r];
  q.beam(pt(a,1.274,.29),pt(a,1.162,1.812),.029,'#345547');
  q.beam(pt(a,1.177,1.793),pt(a,1.082,2.548),.031,'#365442');
  for(let i=1;i<=6;i++)for(let k=0;k<3;k++){
   const angle=a+Math.PI*i/14,h=1.958+.208*k,r=1.147-k*.021;
   q.beam(pt(angle,r-.032,h),pt(angle,r+.074,h),.047,'#749079',4,true);
  }
 }
}

function striker(q){
 const timber='#a97647',rope='#c8ad74',y=1.713;
 q.beam([0,y,-1.489],[0,y,-5.964],.217,timber,10,true);
 for(const z of [-2.088,-5.33]){
  for(let i=-1;i<=1;i++)q.beam([0,y,z+.065*i-.03],[0,y,z+.065*i+.03],.243,rope,9);
  for(const s of [-1,1]){
   q.beam([.206*s,y-.129,z],[.734*s,4.886,z-.171],.036,rope,6);
   q.beam([.207*s,y+.074,z],[.116*s,1.348,z],.036,'#83613d',6);
  }
 }
 for(let i=0;i<4;i++){
  const z=-3.048-.572*i;
  q.beam([0,y,z],[0,y,z-.069],.226,'#765035',8);
  q.beam([-.142,y,z],[-.488,.886,z-.17],.026,rope);
  q.beam([-.488,.886,z-.17],[.042,.712,z-.141],.026,rope);
  q.beam([.042,.712,z-.141],[.153,y,z],.026,rope);
 }
}

export function daishoro(p,plan,ground,full){
 const {q,w,d}=lotFrame(p,plan,191036774,3,0,ground);
 q.box(0,-.395,0,d-.418,1.221,w-.348,stone);
 q.box(0,.207,0,d-.36,.151,w-.224,'#d3c8b5');
 const edge=6.97;
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const x=i*2.761,z=j*2.322,shade=.496+i*.04+.019*(i*i+j*j);
  q.quad([x-1.381,.286,z-1.162],[x+1.381,.286,z-1.162],[x+1.381,.286,z+1.162],
   [x-1.381,.286,z+1.162],'#b0a292','paver',shade,shade+.049);
 }
 ogane(q,full);
 if(full)striker(q);
 for(const s of [-1,1]){
  q.box(0,4.569,3.692*s,12.359,.403,.435,deep);
  q.box(4.701*s,4.77,0,.462,.441,11.342,oak);
  q.box(.624*s,4.861,0,.392,.46,11.613,deep);
  q.box(0,5.064,s*4.466,13.214,.372,.422,oak);
  for(const t of [-1,1]){
   const x=4.76*s,z=3.69*t;
   q.box(x,.441,z,1.385,.342,1.36,'#8b887a');
   q.box(x,.634,z,1.047,.181,1.07,stone);
   q.beam([x,.633,z],[x*.962,4.627,z*.956],.429,'#604737',full?10:6);
   q.beam([x,.672,z],[x,.941,z],.458,copper,8);
   q.beam([x*.98,2.897,z],[x*.519,4.58,z],.192,deep,4);
   q.beam([x,2.879,z*.98],[x,4.609,z*.448],.18,oak,4);
   if(full){
    bracket(q,x,4.833,z,.452,s,2);
    q.box(x,4.402,z,1.069,.226,1.271,deep);
    q.box(x,4.276,z,.945,.117,1.063,end);
    q.beam([x,1.01,z],[x,1.082,z],.435,rim,8);
   }
  }
  // The marked viewing edge stays clear of the enormous bell and ropes.
  const x=s*edge;
  for(const y of [.672,1.049])q.box(x,y,0,.094,.091,11.922,deep);
  for(let i=-3;i<=3;i++)q.box(x,.698,1.918*i,.123,.944,.123,oak);
  for(const y of [.672,1.049])q.box(0,y,s*5.756,edge*2,.087,.102,oak);
  for(let i=-2;i<=2;i++)q.box(i*2.29,.698,5.756*s,.13,.942,.126,deep);
 }
 q.box(0,4.621,0,11.802,.641,.592,'#4c3528');
 q.box(0,5.282,0,12.916,.301,10.148,oak);
 cornice(q,0,5.837,0,w+.748,d+.658,4.156,full);
 sign(q,7.029,.859,2.089,1.067,.609,'bell');
}

export function gobyo(p,plan,ground){
 const {q}=lotFrame(p,plan,456122962,3,0,ground);
 q.box(0,-.962,0,9.412,4.798,8.134,stone);
 q.box(0,1.524,0,9.63,.175,8.25,'#928a77');
 q.box(0,3.769,0,6,4.375,6,deep);
 for(const s of [-1,1]){
  q.panel(3.041,3.683,1.472*s,2.785,3.93,'lattice','#c0b09a',Math.PI/2);
  q.box(4.69*s,2.276,0,.11,1.309,8.272,'#e2dac7');
  q.box(4.69*s,3.048,0,.42,.209,8.673,tile);
  q.box(0,2.276,4.018*s,9.42,1.349,.11,paper);
  q.box(0,3.048,4.018*s,9.62,.207,.436,tile);
 }
 cornice(q,0,5.759,0,9.17,9.842,3.441);
}

export function nokotsudo(p,plan,ground){
 const {q}=lotFrame(p,plan,191037063,3,0,ground);
 q.box(0,-.693,0,7.04,3.924,7.044,stone);
 q.box(0,3.161,0,6.428,4.008,6.183,'#d2c7ac');
 for(const s of [-1,1]){
  q.panel(3.238,2.937,s*1.483,2.752,3.04,'lattice',paper,Math.PI/2);
  q.box(0,1.495,s*3.37,7.321,.219,.406,deep);
  q.box(0,4.721,s*3.37,7.321,.391,.406,oak);
  for(const t of [-1,1])q.box(3.328*t,3.121,3.397*s,.284,4.224,.264,deep);
 }
 cornice(q,0,5.086,0,9.03,8.932,2.764);
 q.beam([0,7.833,0],[0,8.907,0],.149,copper,7,true);
 for(let i=0;i<3;i++)q.beam([0,8.046+.21*i,0],[0,8.113+.21*i,0],.392-.064*i,copper,7);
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
