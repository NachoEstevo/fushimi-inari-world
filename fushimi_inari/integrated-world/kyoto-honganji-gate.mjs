import {bronze,cedar,clay,column,granite,oak,rail,roof,shadow,slate} from './kyoto-honganji-timber.mjs';
import {buildings,walkSurface} from './kyoto-honganji-access.mjs';

// Published lower frame 21 × 13 m, overall height 27 m. PLATEAU
// includes the two lateral wings and the swept eaves in the outline.
// https://www.higashihonganji.or.jp/worship/midokoro/
const bays=[-10.5,-6.37,-2.64,2.64,6.37,10.5];
const brass='#ba9857',sand='#b69a71';

function wing(p,x,y,z,side){
 const a=z+17.35*side;
 p.box(x-.94,y+2.84,a,9.72,5.73,13.74,sand);
 p.box(x-.94,y+.36,a,9.94,.77,13.79,granite);
 for(let j=0;j<5;j++)p.box(x-.94,y+3.21+j*.285,a,9.93,.097,13.8,'#e1cfaa');
 p.box(x-.94,y+5.53,a,10.12,.42,14,shadow);
 for(const s of [-1,1]){
  const u=x-.94+s*4.99;
  for(let j=0;j<4;j++)p.box(u,y+2.92,a+(j-1.5)*4.39,.2,5.22,.24,oak);
  for(let j=-2;j<=2;j++)p.panel(u+s*.06,y+5.21,a+j*2.73,2.73,.54,'bracket','#fff',s*Math.PI/2);
 }
 roof(p,x-.94,y+5.93,a,15.5,11.79,2.2,false);
 const end=z+23.65*side;
 const u=x+(side<0?5.78:6.37);
 p.box(u,y+1.46,end,5.35,3.06,.92,sand);
 p.box(u,y+.38,end,5.4,.87,.99,granite);
 p.box(u,y+3.05,end,5.42,.26,1.21,slate);
 for(let j=0;j<5;j++)p.box(u,y+1.73+j*.19,end,5.38,.068,.97,'#f1daba');
}

function gateDoors(p,x,y,z,s){
 // The side leaves stand folded parallel to the route through the gate.
 for(const q of [-1,1]){
  const a=x+q*4.43,b=z+s*2.78;
  p.box(a,y+3.31,b,3.97,6.49,.21,shadow);
  p.panel(a,y+3.36,b-s*.115,3.81,6.27,'door','#d6c7b6',s>0?Math.PI:0);
  for(const d of [-1,1])p.box(a+d*1.83,y+3.37,b-s*.122,.094,6.37,.15,bronze);
  for(const h of [1.17,5.65])p.box(a,y+h,b-s*.14,3.68,.17,.13,bronze);
 }
 p.box(x,y+3.4,z+8.39*s,13.07,6.98,4.43,shadow);
 for(const d of [-1,1]){
  p.panel(x+6.59*d,y+3.35,z+8.41*s,3.78,5.76,'lattice','#bcab9a',d*Math.PI/2);
  p.panel(x+d*3.24,y+3.42,z+s*10.67,6.36,6.69,'door');
  p.panel(x+d*3.24,y+3.42,z+s*6.11,6.29,6.31,'door','#c1b5a2',s>0?Math.PI:0);
  p.box(x+d*3.24,y+.39,z+s*6.08,6.54,.74,.43,granite);
  p.box(x+d*3.24,y+6.12,z+s*6.08,6.54,.63,.54,oak);
  p.box(x+d*3.24,y+3.08,z+s*6.05,.38,6.29,.42,cedar);
 }
}

export function goeiGate(p,ground){
 const [x,z]=buildings.gate,y=walkSurface(x,z,ground);
 for(const s of [-1,1]){
  wing(p,x,y,z,s);
  gateDoors(p,x,y,z,s);
  for(const dz of bays){
   const u=x+6.5*s;
   column(p,u,y,z+dz,7.21,.438,true);
   // Projecting, interlocked feet below the painted bracket rail.
   for(let k=0;k<3;k++){
    p.box(u+s*(.43+k*.63),y+7.17+k*.4,z+dz,1.85+k*.32,.31,.69,cedar);
    p.box(u+s*(1.07+k*.73),y+7.36+k*.4,z+dz,.51,.33,1.57+k*.23,k%2?bronze:oak);
   }
   if(s>0)p.box(x,y+6.82,z+dz,15.81,.64,.52,oak);
  }
  for(const d of [-1,1]){
   column(p,x+s*2.24,y,z+2.64*d,6.7,.35);
   p.box(x+6.5*s,y+6.64,z+d*6.62,1.02,.49,7.85,cedar);
  }
  p.box(x+6.52*s,y+7.08,z,.69,.66,23.41,oak);
  p.box(x+7.38*s,y+7.94,z,1.52,.88,24.5,shadow);
  for(let j=-2;j<=2;j++){
   const u=x+s*8.16,b=z+j*4.84;
   p.panel(u,y+7.92,b,4.82,.89,'bracket','#dfd1bc',s*Math.PI*.5);
   p.panel(u+s*.04,y+7.37,b,4.8,.24,'frieze','#d1b38b',s*Math.PI*.5);
  }
  p.box(x+s*8.66,y+8.64,z,.43,.51,27.65,oak);
 }
 // Boards form the visible coffered ceiling. No collision across the opening.
 p.box(x,y+7.83,z,14.8,.51,20.84,shadow);
 for(let j=-3;j<=3;j++)p.box(x+j*1.7,y+7.31,z,.21,.59,15.3,cedar);
 for(let j=-3;j<=3;j++)p.box(x,y+7.08,z+j*1.9,13.1,.2,.17,oak);
 roof(p,x,y+9.08,z,33.18,25.48,3.79);
 p.box(x,y+13.92,z,11.3,7.93,18.52,shadow);
 p.box(x,y+11.98,z,15.76,.58,23.07,oak);
 for(const s of [-1,1]){
  rail(p,x+s*7.71,y+12.24,z,22.87);
  rail(p,x,y+12.24,z+s*11.42,15.28,true);
  for(let j=-1;j<=1;j++){
   p.panel(x+3.73*j,y+14.85,z+s*9.33,3.58,4.68,'lattice','#ceb8a5',s>0?0:Math.PI);
   p.panel(x+3.73*j,y+17.22,z+s*9.42,3.71,.91,'bracket','#c4a993',s>0?0:Math.PI);
  }
  for(let j=-1.5;j<=1.5;j++)p.box(x+3.72*j,y+14.8,z+s*9.43,.31,5.11,.34,cedar);
  p.box(x,y+17.55,z+s*9.95,12.19,.53,1.17,oak);
  const yaw=s*Math.PI/2;
  for(let j=-2;j<=2;j++){
   const b=z+j*3.66;
   p.panel(x+s*5.71,y+14.85,b,3.52,4.68,'lattice','#d5c4b7',yaw);
   p.panel(x+s*6.73,y+17.22,b,3.63,.91,'bracket','#cab398',yaw);
  }
  for(const dz of bays){
   p.box(x+s*6.01,y+14.8,z+dz*.89,.36,5.11,.37,cedar);
   p.box(x+s*6.57,y+16.9,z+dz*.89,1.94,.51,.54,oak);
  }
  p.box(x+s*6.23,y+16.77,z,1.68,.29,19.65,oak);
  p.box(x+s*6.34,y+17.53,z,2.61,.53,21.76,shadow);
  p.box(x+s*6.35,y+14.88,z,.17,2.12,5.68,bronze);
  p.panel(x+s*6.46,y+14.88,z,5.53,1.9,'seal','#fff',yaw);
  // Low stone barriers stand either side of the clear centre walk.
  for(const d of [-1,1]){
   const u=x+8.61*d,a=z+s*6.51;
   p.box(u,y+.28,a,.37,.53,7.87,granite);
   p.box(u,y+.82,a,.17,.19,7.94,'#b6b2aa');
   for(const t of [-1,0,1])p.box(u,y+.53,a+t*3.82,.26,1.11,.29,'#999487');
  }
 }
 roof(p,x,y+18.21,z,31.29,23.11,7.74);
}

// The lower Amida-dō-mon has a karahafu over the entrance. Its front
// follows a bell-shaped arch rather than the hips of the two-storey gate.
export function amidaGate(p,ground){
 const [x,z]=buildings.south,y=walkSurface(x,z,ground);
 for(const s of [-1,1]){
  for(const d of [-1,1])column(p,x+d*2.55,y,z+s*2.73,4.71,.291,true);
  p.box(x,y+2.18,z+s*2.73,4.83,4.36,.26,shadow);
  p.panel(x,y+2.22,z+s*2.59,4.75,4.22,'door');
  p.box(x,y+4.74,z+s*2.73,8.97,.41,.48,oak);
  p.box(x+s*2.58,y+4.49,z,.57,.52,7.82,oak);
  for(const d of [-1,1])p.panel(x+s*2.89,y+4.51,z+d*1.93,3.85,.46,'frieze','#fff',s*Math.PI/2);
  const b=z+s*4.35;
  p.box(x+2.99,y+1.57,b,.73,3.17,3.21,sand);
  p.box(x+2.99,y+.39,b,.81,.87,3.29,granite);
  p.box(x+2.99,y+3.17,b,1.15,.24,3.42,slate);
  p.panel(x+3.39,y+1.93,b,2.42,2.09,'lattice','#cfbba5',Math.PI/2);
  p.box(x+s*3.07,y+6.19,z,1.12,2.32,7.69,oak);
  p.panel(x+s*3.64,y+6.34,z,7.66,2.03,'lattice','#c0b194',s*Math.PI/2);
 }
 roof(p,x,y+7.71,z,11.99,10.81,2.97);
 const point=(t,s,dy=0)=>[x+s*5.72,y+dy+5.09+2.08*Math.exp(-5.1*t*t)+.58*t**4,z+t*4.38];
 for(let j=0;j<18;j++){
  const a=j/9-1,b=(j+1)/9-1;
  p.quad(point(a,1),point(b,1),point(b,-1),point(a,-1),'#e3e5e2','kawara');
  for(const s of [-1,1]){
   p.quad(point(a,s,-.49),point(b,s,-.49),point(b,s),point(a,s),oak,'grain');
   const rim=s*1.005;
   p.quad(point(a,rim,-.25),point(b,rim,-.25),point(b,rim,-.14),point(a,rim,-.14),brass);
   p.quad(point(a,rim,-.463),point(b,rim,-.463),point(b,rim,-.416),point(a,rim,-.416),bronze);
   p.quad([x+s*3.27,y+4.71,z+a*4.38],[x+s*3.27,y+4.71,z+b*4.38],point(b,s,-.49),point(a,s,-.49),shadow);
  }
 }
}

export function perimeter(p,ground){
 const gaps=[[-2812,-2782.8],[-2771.2,-2709.1],[-2702.27,-2679],[-2632.1,-2590.6],[-2578.96,-2531.9]];
 for(const [a,b] of gaps){
  const z=(a+b)*.5,x=z< -2690?-1199.24:-1198.48,w=b-a,y=ground(x,z);
  p.box(x,y+1.47,z,1.44,3.23,w,sand);
  p.box(x,y+.44,z,1.57,1.24,w,granite);
  for(let i=0;i<5;i++)p.box(x,y+1.82+i*.19,z,1.49,.068,w,'#f1daba');
  for(const s of [-1,1]){
   for(let i=0;i<w;i+=6){
    const end=Math.min(w,i+6),dx=x+s*1.11;
    p.quad([dx,y+3.13,a+i],[dx,y+3.13,a+end],[x,y+3.74,a+end],[x,y+3.74,a+i],'#e4e6e3','kawara');
   }
  }
  p.box(x,y+3.73,z,.31,.2,w,slate);
  for(let i=0;i<w;i+=5.42){
   const end=Math.min(w,i+5.42);
   p.panel(x+.798,y+.44,a+(i+end)*.5,end-i,1.18,'stone','#aaa79c',Math.PI/2);
  }
 }
 for(const key of ['northWing','southWing']){
  const [x,z]=buildings[key],y=ground(x,z);
  p.box(x,y+2.28,z,7.29,4.66,13.55,clay);
  p.box(x,y+.29,z,7.55,.73,13.69,granite);
  for(const s of [-1,1]){
   for(const t of [-1,0,1])p.panel(x+s*3.69,y+2.71,z+t*4.17,3.78,3.1,'lattice','#a1917c',s*Math.PI/2);
  }
  roof(p,x,y+4.85,z,14.43,9.47,1.62,false);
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
