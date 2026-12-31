import {frame,hips,parapet,red,deep,ink,oak,gold,white} from './kyoto-kiyomizu-timber.mjs';

const stone='#a29987',copper='#3d534d';
function guardian(p,s){
 const u=3.86*s;
 // Opposing Niō inside the two latticed side bays.
 p.box(u,.35,1.02,2.67,.7,2.35,ink);
 p.box(u,2.33,-.18,2.77,4.33,.15,ink);
 const arm='#874129';
 p.beam([u,.86,1],[u,2.43,.97],.484,arm,7);
 p.beam([u,2.31,.97],[u,2.99,.96],.73,'#98482a',7);
 p.beam([u,2.83,.97],[u,3.63,.98],.386,'#a25a39',7,true);
 p.box(u,3.66,.89,.53,.42,.69,ink);
 for(const a of [-1,1]){
  const elbow=[u+a*.94,2.63+a*s*.55,1.14];
  p.beam([u+a*.33,2.86,1],elbow,.219,arm,6);
  p.beam(elbow,[u+.61*a,2.86+a*s*.89,1.67],.177,'#a25a3c',6,true);
  p.beam([u+a*.23,1.52,1],[u+.55*a,.55,1.33],.217,arm,6);
 }
 for(let j=-6;j<=6;j++)p.box(u+j*.203,2.35,2.16,.052,4.02,.051,deep);
 for(let j=0;j<6;j++)p.box(u,j*.66+.57,2.169,2.68,.047,.05,deep);
}

function gate(p,tall,full){
 const top=tall?9.91:5.97;
 for(const s of [-1,1]){
  p.box(s*3.91,-1.56,0,3.46,3.11,6.04,stone);
  if(tall&&full)guardian(p,s);
  for(const u of [2.48,5.21])for(const z of [-2.23,2.23]){
   const x=s*u;
   p.box(x,.189,z,.967,.374,.977,stone);
   p.beam([x,.19,z],[x,top-.65,z],.358,red,full?9:6);
   if(full){
    p.beam([x,.232,z],[x,.47,z],.372,copper,9);
    p.box(x,4.34,z,1.11,.29,.91,red);
    p.box(x,4.6,z,1.43,.26,1.579,deep);
    p.box(x,4.89,z,1.83,.35,2.18,red);
   }
  }
  for(const z of [2.3*s]){
   p.box(0,4.23,z,11.2,.42,.478,red);
   p.panel(0,4.83,z*1.128,11.27,.842,'bracket','#ff966f',z<0?Math.PI:0);
  }
  if(!tall)continue;
  p.box(s*5.15,2.02,0,.156,4.09,4.35,red);
  p.box(s*3.79,2.02,-2.21,2.73,4.13,.17,deep);
  p.box(s*2.49,2.02,0,.161,4.17,4.38,deep);
 }
 if(tall){
  p.box(0,5.37,0,13.16,.52,7.29,red);
  p.box(0,7.23,0,10.42,3.37,4.48,white);
  for(const s of [-1,1]){
   parapet(p,-6.31,s*3.441,6.31,s*3.441,5.59,full,red);
   parapet(p,s*6.31,-3.441,s*6.31,3.441,5.59,full,red);
   for(const x of [-5.18,-2.52,0,2.52,5.18]){
    p.box(x,7.35,s*2.267,.36,3.65,.456,red);
    if(full)p.box(x,8.611,s*2.33,.85,.56,1.65,red);
   }
   p.box(0,8.31,s*2.35,11.73,.343,.48,deep);
   p.panel(0,8.827,s*2.792,11.72,.79,'bracket','#ff8a5c',s<0?Math.PI:0);
   p.panel(0,7.36,s*2.536,4.62,1.442,'gate','#fff',s<0?Math.PI:0);
  }
 }
 hips(p,tall?16.15:13.51,tall?11.64:11.5,top,tall?3.5:3.01,full);
}

function komainu(p,s){
 const base='#8f8b7f',granite='#ada697',shadow='#696355';
 p.box(0,-1.42,0,1.89,3.35,2.28,base);
 for(const [h,w,d] of [[.245,1.92,2.32],[.439,1.73,2.13],[1.343,1.78,2.14],[1.534,1.91,2.26]]){
  p.box(0,h,0,w,.153,d,granite);
 }
 p.box(0,.861,0,1.5,.821,1.97,base);
 p.panel(0,.913,1.006,.96,.4,'gate','#afa381');
 const q=frame(p,0,1.63,0,-s*.31);
 q.beam([0,.245,-.29],[0,1.16,.118],.463,base,7,true);
 q.beam([0,1.173,.062],[0,1.623,.199],.387,granite,7,true);
 q.beam([0,1.339,.36],[0,1.338,.682],.181,base,6,true);
 q.beam([0,1.227,.525],[0,1.239,.699],.108,shadow,6,true);
 for(const k of [-1,1]){
  q.beam([k*.296,.566,-.28],[k*.337,.17,-.232],.241,base,6,true);
  q.beam([k*.22,.944,.196],[k*.218,.112,.442],.141,granite,6,true);
  q.box(k*.213,.083,.504,.323,.169,.409,base);
  q.beam([k*.289,1.521,.217],[k*.367,1.771,.14],.134,base,6,true);
  q.box(k*.198,1.48,.53,.103,.071,.061,shadow);
 }
 q.beam([0,.462,-.51],[s*.132,1.14,-.716],.134,base,6,true);
 q.beam([s*.132,1.14,-.716],[s*.32,1.32,-.513],.178,granite,6,true);
}

function entryCourt(p,x,z,yaw){
 const base=frame(p,x,100.82,z,yaw);
 for(const s of [-1,1]){
  komainu(frame(base,5.52*s,0,12.36,0),s);
  base.box(s*6.774,-1.81,9.11,3.78,4.48,4.9,'#958d7c');
  for(let j=0;j<5;j++){
   const h=1.257+.31*j;
   base.box(s*5.47,h-.956,10.87-j*1.03,2.19,1.912,1.016,'#999281');
   base.box(s*5.47,h+.029,10.87-j*1.03,2.31,.136,1.044,'#b3ad9d');
  }
 }
 const board=frame(p,955.14,99.99,-3162.32,-1.025);
 for(const s of [-1,1])board.box(.881*s,.429,0,.122,2.438,.117,oak);
 board.box(0,1.264,0,2.079,1.128,.131,ink);
 board.panel(0,1.242,.081,1.937,.84,'hall');
 board.box(0,1.881,0,2.344,.172,.495,oak);
}

export function entryGates(p,plan,full){
 const {points}=plan.plots.get(102164608);
 const [a,,b]=points[5],[x,,z]=points[2];
 const yaw=Math.atan2(a-x,b-z);
 gate(frame(p,(a+x)/2,103.51,(b+z)/2,yaw),true,full);
 if(full)entryCourt(p,(a+x)/2,(b+z)/2,yaw);
 const west=plan.plots.get(102164575);
 gate(frame(p,west.x,111.18,west.z,-1.902),false,full);
 const bell=plan.plots.get(102164614);
 const q=frame(p,bell.x,110.61,bell.z,-.353);
 q.box(0,-1.81,0,9.81,3.62,7.84,stone);
 for(const x of [-3.49,0,3.49])for(const s of [-1,1]){
  q.beam([x,0,s*2.6],[x*.87,4.17,s*2.34],.276,red,6);
  q.box(x*.87,3.81,s*2.34,1.45,.561,1.27,deep);
 }
 q.beam([0,1.41,0],[0,3.503,0],1.026,copper,full?14:8,true);
 q.beam([0,1.37,0],[0,1.53,0],1.147,'#737660',12,true);
 q.beam([0,3.11,0],[0,3.93,0],.41,copper,7);
 q.beam([1.11,2,0],[4.44,2,0],.194,oak,6,true);
 for(const x of [1.44,3.91])q.beam([x,2,0],[x,4.17,0],.039,oak);
 hips(q,10.29,9.13,4.81,3.111,full);
 const stable=plan.plots.get(336641105),st=frame(p,stable.x,101.58,stable.z,-.38);
 st.box(0,-2.34,0,10.22,4.65,5.19,stone);
 st.box(0,1.56,-2.41,10.22,3.34,.185,ink);
 for(let j=-2;j<=2;j++)st.box(j*2.39,1.66,2.28,.24,3.37,.24,oak);
 hips(st,12.35,7.93,3.56,1.8,full);
}

export function pagoda(p,full,k=.99){
 const bronze='#776847';
 p.box(0,-2.17,0,10.83*k,4.34,10.83*k,stone);
 for(let i=0;i<3;i++){
  const half=k*(3.84-i*.48),h=k*(i?6.77+5.63*(i-1):0);
  const top=k*(5.15+i*5.55),d=top-h-.81;
  p.box(0,h+d*.5,0,2*half,d,2*half,i?white:red);
  for(let j=0;j<4;j++){
   const q=frame(p,0,0,0,j*Math.PI/2);
   for(const s of [-1,1]){
    const x=half*s;
    q.box(x,h+d*.5,half,.314*k,d,.36*k,red);
    q.box(s*half*.39,h+d*.5,half,.28*k,d,.29*k,red);
    if(full)for(let t=0;t<3;t++)q.box(x,h+d-.69*k+t*.289*k,half,(.61+t*.42)*k,.29*k,(.89+.47*t)*k,red);
   }
   if(!i){
    q.box(0,h+.22*k,half,2.47*half,.446*k,1.81*k,deep);
    q.panel(0,h+2.131*k,half+.16*k,2.77*k,3.34*k,'lattice');
   }else{
    q.box(0,h+d*.48,half+.05*k,half*.57,d*.55,.12*k,ink);
    q.box(0,h+.12*k,half,2*half+2.04*k,.27*k,2.05*k,red);
    q.box(0,h+.94*k,half+.89*k,2*half+2.04*k,.12*k,.119*k,red);
   }
   q.panel(0,top-1.18*k,half+.277*k,2*half+.69*k,.83*k,'bracket','#ffa87b');
   q.box(0,top-1.71*k,half,2*half+.81*k,.149*k,.364*k,red);
  }
  const size=k*(13.73-i*1.44);
  hips(p,size,size,top,k*2.91,full,'spire');
 }
 p.beam([0,18.65*k,0],[0,29.98*k,0],.133*k,bronze,6,true);
 p.beam([0,18.65*k,0],[0,20.22*k,0],.654*k,bronze,7,true);
 for(let j=0;j<9;j++){
  const y=k*(20.29+j*.684);
  p.beam([0,y,0],[0,y+.179*k,0],(.966-j*.059)*k,bronze,7,true);
 }
 for(const y of [26.7,28.33]){
  p.beam([0,k*y,0],[0,k*(y+.69),0],.281*k,gold,7,true);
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
