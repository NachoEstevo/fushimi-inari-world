import {gable} from './kyoto-sanjusangendo-reception.mjs';
import {gateX,gateZ,sideShrines,directions,lanterns} from './kyoto-imakumano-access.mjs';

// Local +Z faces south into the worship court. The rear sanctuary and
// worship hall follow the two rectangles of the long PLATEAU footprint.
export const hallFrame={x:91.42,z:-1933.75,y:42.85,yaw:-.0754};
const red='#cc4c27',vermilion='#ee5d29',deep='#8f3321',oak='#98663f',warm='#e5d5b3';
const dark='#292c2e',slate='#465053',gold='#c7a357',pale='#f3e5cc';

function post(p,x,y,z,h,r,full){
 p.box(x,y+.041,z,2.83*r,.26,2.82*r,'#a79f8d');
 p.beam([x,y+.104,z],[x,y+h,z],r,red,full?10:5);
 p.beam([x,y+.12,z],[x,y+.41,z],r*1.09,dark,full?9:5);
 p.box(x,y+h-.274,z,r*2.66,.21,2.64*r,deep);
 p.box(x,y+h-.11,z,r*3.18,.14,3.05*r,vermilion);
}

function hood(p,full){
 // Curved bargeboards above the offering chest. The carved silhouette
 // is shared by the roof panels, fascia and suspended rope.
 const n=full?24:10;
 const wave=(t,k,z)=>[t*2.41,3.98+1.326*Math.exp(-7.75*t*t)+.148*t**8+k,z-.14*t*t];
 for(let i=0;i<n;i++){
  const a=i/n*2-1,b=(i+1)/n*2-1;
  p.quad(wave(a,0,.681),wave(b,0,.681),wave(b,.64,-2.5),wave(a,.64,-2.5),slate,'grain');
  for(const [offset,h,tint] of [[-.31,.217,oak],[-.089,.083,deep],[0,.107,slate],[.107,.065,gold]]){
   p.quad(wave(a,offset,.713),wave(b,offset,.713),wave(b,offset+h,.713),wave(a,offset+h,.713),tint);
  }
  p.quad(wave(a,-.31,.689),wave(b,-.31,.689),wave(b,.33,-2.5),wave(a,.33,-2.5),'#6c4436','grain');
  p.quad([a*2.41,3.464,.326],[b*2.41,3.464,.326],wave(b,-.28,.326),wave(a,-.28,.326),warm);
  if(full&&i%2===0)p.beam(wave(a,-.328,.624),wave(a,.312,-2.5),.048,deep);
 }
 for(const s of [-1,1]){
  post(p,s*1.74,.23,-.43,3.4,.154,full);
  p.box(s*1.74,3.72,-.27,.58,.186,1.32,red);
  p.box(s*1.74,3.93,.18,.682,.192,.59,deep);
  p.beam([s*1.72,2.84,-.38],[s*1.12,3.48,-.35],.081,red);
  if(full)for(let j=0;j<4;j++)p.box(s*(.67+j*.256),3.889-j*.051,.385,.107,.53-j*.102,.126,red);
 }
 p.box(0,3.49,-.24,4.51,.267,.46,red);
 p.box(0,3.76,.34,3.43,.226,.26,deep);
 p.box(0,4.17,.52,.61,1.19,.127,'#bc8f45');
 p.panel(0,4.17,.594,.495,1.09,'plaque');
 if(!full)return;
 for(let i=0;i<20;i++){
  const at=j=>[(j-10)*.171,3.21-.31*Math.sin(Math.PI*j/20),.091];
  p.beam(at(i),at(i+1),.061,i%2?'#b89e66':'#d7be88',6);
  if(i%5===3){
   const [x,y,z]=at(i);
   for(let j=0;j<4;j++)p.box(x+(j%2)*.065,y-j*.097,z,.137,.104,.027,pale);
  }
 }
}

function offerings(p){
 p.box(0,.64,.192,1.92,.77,.77,oak);
 p.box(0,.33,.18,2.08,.12,.89,deep);
 p.box(0,1.03,.19,2.06,.13,.86,'#c9925c');
 p.box(0,1.083,.17,1.81,.085,.66,dark);
 for(let i=-5;i<=5;i++)p.box(i*.159,1.136,.17,.069,.083,.693,'#b38154');
 p.panel(0,.718,.586,.43,.43,'bird');
 p.beam([0,3.02,.275],[0,2.68,.275],.145,gold,8,true);
 p.beam([0,2.741,.275],[0,2.665,.275],.218,'#9c7543',9,true);
 for(let j=0;j<9;j++){
  const pt=i=>[.017*Math.sin(i),2.689-i*.145,.277+i*.068];
  p.beam(pt(j),pt(j+1),.043,j%2?warm:'#b89357',5);
 }
 p.beam([0,1.384,.891],[0,1.147,.891],.093,'#c29756',7,true);
 for(const s of [-1,1]){
  const x=s*1.423,z=-.514;
  p.beam([x,3.51,z],[x,2.57,z],.024,dark);
  for(const y of [1.84,2.59])p.box(x,y,z,.398,.108,.392,dark);
  p.box(x,2.215,z,.46,.695,.406,warm);
  p.panel(x,2.215,z+.213,.457,.677,'lantern');
  p.panel(x,2.215,z+.233,.291,.291,'bird');
 }
}

// A narrow raised walk and a closed screen wrap the back of the
// sanctuary. The Kumano path looks directly at its downhill stone base.
function sanctuaryBack(p,full){
 const z=-25.095;
 for(let i=0;i<6;i++){
  const u=(i-2.5)*1.23;
  p.panel(u,-.58,z-.025,1.23,2.071,'stone','#a39a89',Math.PI);
  p.panel(u,2.93,z-.026,1.201,3.87,'lattice','#e89572',Math.PI);
  p.panel(u,.701,z-.048,1.21,.537,'grain','#613526',Math.PI);
  if(full){
   p.box(u,-.32,z-.221,.254,1.53,.267,deep);
   p.box(u,-1.226,z-.221,.371,.833,.38,'#a6a18f');
   p.box(u,1.08,z-.65,.122,1.31,.12,red);
   p.box(u,1.729,z-.65,.143,.141,.146,dark);
  }
 }
 for(let i=-3;i<=3;i++)p.box(i*1.23,3.011,z-.11,.175,4.556,.183,vermilion);
 for(const [h,d,w,k] of [[.341,.22,.89,deep],[.48,.082,.94,vermilion],[5.017,.27,.64,deep]]){
  p.box(0,h,z-.272,7.973,d,w,k);
 }
 for(const h of [.81,1.181,1.517])p.box(0,h,z-.649,7.822,h===1.517?.123:.069,.115,vermilion);
 p.panel(0,5.346,z-.292,7.33,.574,'soffit','#efae82',Math.PI);
}

export function shrineHall(p,full){
 sanctuaryBack(p,full);
 // Raised rear honden and the lower enclosed hall share a connecting
 // corridor. The east and west returns follow the cadastral roof edges.
 for(const [z,w,d,h,r] of [[-21.46,7.38,7.27,5.76,2.72],[-13.47,6.01,7.39,4.28,1.73],
  [-6.34,8.72,8.52,4.21,2.21]]){
  p.box(0,-.713,z,w,2.08,d,'#776f61');
  p.box(0,h*.5+.15,z,w,h-.63,d,red);
  p.box(0,.57,z,w+.34,.28,d+.34,deep);
  p.box(0,h-.383,z,w+.43,.36,d+.45,deep);
  gable(p,0,h+.38,z,w+1.09,d+1.52,r,true);
  const n=full?4:2;
  for(const s of [-1,1])for(let j=0;j<n;j++){
   const a=z+((j+.5)/n-.5)*d;
   p.panel(s*(w/2+.019),h*.53,a,d/n-.081,h*.56,'lattice','#f2b792',s*Math.PI/2);
   p.box(s*(w/2+.032),h*.52,a-d/(2*n),.17,h*.81,.174,vermilion);
  }
 }
 p.box(0,.019,-1.064,5.29,.61,2.41,'#7f725e');
 p.box(0,.17,.262,4.41,.35,1.18,'#9b9180');
 p.box(0,.087,.91,4.22,.21,.46,'#b4ac9c');
 for(let j=-2;j<=2;j++){
  p.panel(j*1.592,2.01,-2.031,1.58,2.64,'lattice');
  post(p,j*1.664,.41,-1.88,3.6,.133,full);
 }
 p.box(0,3.632,-1.84,9.21,.199,.56,red);
 p.panel(0,3.196,-1.525,7.99,.721,'seal');
 p.panel(0,3.902,-1.589,6.86,.456,'frieze');
 for(const s of [-1,1])p.box(3.39*s,1.058,-1.65,2.13,.09,.13,vermilion);
 hood(p,full);
 if(full)offerings(p);
}

export function eastGate(p,ground,full){
 const x=gateX,z=gateZ,y=ground(x,z)+.103;
 for(const s of [-1,1]){
  const v=z+2.69*s;
  post(p,x,y,v,5.37,.326,true);
  p.beam([x,y-.1,v],[x,y+.67,v],.348,dark,10);
  p.beam([x,y+5.05,v],[x,y+5.28,v],.497,dark,9);
  p.box(x,y+4.49,v,.277,.236,.18,warm);
 }
 p.box(x,y+4.18,z,.274,.337,7.12,red);
 p.box(x,y+4.78,z,.23,.91,.37,deep);
 const n=full?18:8;
 for(let j=0;j<n;j++){
  const a=j/n*2-1,b=(j+1)/n*2-1;
  for(const [h,t,d,tone] of [[5.23,.245,.58,vermilion],[5.477,.272,.72,dark]]){
   const at=(s,u,v)=>[x+d*s*.5,y+h+v+.36*u**6,z+4.16*u];
   for(const s of [-1,1])p.quad(at(s,a,0),at(s,b,0),at(s,b,t),at(s,a,t),tone);
   for(const k of [0,t])p.quad(at(-1,a,k),at(-1,b,k),at(1,b,k),at(1,a,k),tone);
   if(j===0||j===n-1){
    const u=j?b:a;
    p.quad(at(-1,u,0),at(1,u,0),at(1,u,t),at(-1,u,t),tone);
   }
  }
 }
 p.box(x+.194,y+4.728,z,.17,1.166,.783,gold);
 p.panel(x+.291,y+4.728,z,.671,1.061,'plaque','#fff',Math.PI/2);
 for(const s of [-1,1]){
  const a=x+.64,b=z+3.92*s;
  p.box(a,y+1.18,b,.57,2.94,.55,'#aca595');
  if(s>0)p.panel(a+.301,y+1.49,b,.471,1.47,'plaque','#fff',Math.PI/2);
 }
}

export function shrineOffice(p,ground){
 const x=92,z=-1916.68,y=ground(x,z);
 p.box(x,y+.31,z,24.15,2.11,13.22,'#8e7d69');
 p.box(x,y+2.43,z,23.87,3.25,13.46,'#d4c4aa');
 gable(p,x,y+4.55,z,25.27,14.5,2.56);
 for(let j=-4;j<=4;j++){
  const u=x+j*2.54;
  p.panel(u,y+2.21,z-6.754,2.49,2.23,'lattice','#fff',Math.PI);
  p.box(u+1.26,y+2.31,z-6.821,.16,3.93,.201,oak);
 }
 p.box(x,y+3.61,z-7.031,24.12,.336,.663,deep);
 p.box(x-.47,y+1.03,z-7.102,8.63,.142,.921,oak);
 p.panel(x-.47,y+2.94,z-6.86,2.87,.824,'square','#fff',Math.PI);
}

export function groveShrines(p,ground){
 // Wayfinding at the two forks, kept clear of the lanterns and paths.
 for(const [x,z,yaw,key] of directions){
  const y=ground(x,z),w=key==='gate'?1.86:1.35;
  p.box(x,y+.83,z,.127,1.54,.133,oak,yaw);
  p.box(x,y+1.391,z,w+.075,.573,.139,deep,yaw);
  p.box(x,y+1.718,z,w+.187,.098,.273,dark,yaw);
  p.panel(x+.087*Math.sin(yaw),y+1.391,z+.087*Math.cos(yaw),w,.499,key,'#fff',yaw);
 }
 for(const [x,z,a] of sideShrines){
  const y=ground(x,z)+.07;
  p.box(x,y+.37,z,2.1,.986,1.77,'#938f80',a);
  p.box(x,y+1.59,z,1.82,1.55,1.52,red,a);
  p.panel(x+.769*Math.sin(a),y+1.61,z+.769*Math.cos(a),1.31,1.35,'door','#fda37a',a);
  p.box(x,y+.91,z,2.17,.163,1.94,deep,a);
  for(const s of [-1,1]){
   const at=(dx,h,dz)=>[x+dx*Math.cos(a)+dz*Math.sin(a),y+h,z+dz*Math.cos(a)-dx*Math.sin(a)];
   p.quad(at(-1.28,2.37,1.13*s),at(1.28,2.37,1.13*s),at(1.28,3.24,0),at(-1.28,3.24,0),'#d2d5d4','kawara');
   p.beam(at(-1.28,2.37,1.13*s),at(1.28,2.37,1.13*s),.107,dark);
  }
  p.box(x,y+3.26,z,2.97,.22,.21,slate,a);
 }
 for(const [x,z] of lanterns){
  const y=ground(x,z)+.115,tone='#a69c89',h=1.44;
  p.box(x,y+.05,z,.611,.21,.62,tone);
  p.beam([x,y+.11,z],[x,y+1.22,z],.143,'#978e7e',6);
  p.box(x,y+1.143,z,.562,.153,.56,tone);
  p.box(x,y+h,z,.391,.46,.401,warm);
  for(const s of [-1,1]){
   p.panel(x,y+h,z+.21*s,.331,.401,'lantern','#fff',s===1?0:Math.PI);
   p.panel(x+.21*s,y+h,z,.331,.401,'lantern','#fff',s*Math.PI/2);
  }
  p.box(x,y+1.72,z,.67,.17,.68,tone);
  p.box(x,y+1.866,z,.42,.14,.42,'#898677');
  p.beam([x,y+1.92,z],[x,y+2.11,z],.087,tone,6,true);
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
