import {bronze,cedar,column,granite,oak,rail,roof,shadow} from './kyoto-honganji-timber.mjs';
import {buildings,step,walkSurface} from './kyoto-honganji-access.mjs';

const patina='#44655c';
function bell(p,x,y,z,r){
 const low=y-1.35*r;
 let a=low,last=r;
 for(const [h,s] of [[.18,1],[.41,.86],[1.77,.79],[2.07,.69],[2.33,.31]]){
  const b=low+h*r;
  for(let j=0;j<12;j++){
   const at=(k,u,v)=>[x+r*v*Math.sin(k*Math.PI/6),u,z+r*v*Math.cos(k*Math.PI/6)];
   p.quad(at(j,a,last),at(j+1,a,last),at(j+1,b,s),at(j,b,s),patina);
  }
  last=s;a=b;
 }
 for(const [h,s] of [[.5,.9],[1.53,.83],[1.78,.82]])p.beam([x,low+r*h,z],[x,low+r*(h+.05),z],r*s,bronze,12);
 p.beam([x,a-.04,z],[x,y+1.6*r,z],r*.19,bronze,7);
}

function dragon(p,x,y,z){
 // A bronze head and coiled back over the granite purification basin.
 const at=(u,h,v)=>[x+u,y+h,z+v];
 const points=[[-.75,0,-.33],[-.48,.29,-.41],[-.18,.38,-.26],[.24,.26,-.22],
  [.48,.37,-.33],[.71,.68,-.16],[.68,.92,.06],[.49,1.11,.29],[.26,1.21,.51]];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  p.beam(at(...a),at(...b),.17,patina,7);
  p.tri(at(...a),at(...b),at(a[0]-.12,a[1]+.29,a[2]),'#719382');
 }
 p.box(x+.231,y+1.17,z+.54,.43,.31,.38,patina);
 p.beam(at(.25,1.11,.54),at(.05,.98,.907),.126,'#426457',6,true);
 for(const s of [-1,1]){
  const a=at(.21+s*.16,1.23,.669),b=at(.46+s*.24,1.61,.27);
  p.beam(a,b,.035,patina);
  p.beam(a,at(.21+s*.16,1.29,.674),.045,'#ccaa59',5,true);
  p.beam(at(.05+s*.09,1,.867),at(.03+s*.44,.888,.724),.019,'#68917a');
 }
 p.beam(at(.05,.92,.907),at(.02,.025,.966),.026,'#cbdbd8',4);
}

function purification(p,ground){
 const [x,z]=buildings.water,y=walkSurface(x,z,ground)+step-.186;
 p.box(x,y+.091,z,10.31,.19,6.76,'#8a8479');
 p.box(x,y+.348,z,6.48,.37,3.53,'#726961');
 p.box(x,y+.711,z,5.67,.59,2.96,granite);
 p.box(x,y+1.03,z,5.21,.09,2.64,'#517171');
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   const a=x+t*1.37;
   p.panel(a,y+.736,z+s*1.488,2.722,.49,'stone','#a8a192',s>0?0:Math.PI);
  }
  p.box(x+2.768*s,y+1.1,z,.282,.24,2.89,granite);
  p.box(x,y+1.1,z+s*1.407,5.84,.24,.224,granite);
  for(const d of [-1,1]){
   column(p,x+s*4.48,y+.181,z+d*2.59,3.87,.19);
   p.box(x+s*4.48,y+3.84,z+d*2.59,1.32,.34,.96,cedar);
   p.box(x+s*4.48,y+3.52,z+d*2.59,.59,.26,.81,shadow);
   p.box(x+s*4.48,y+3.67,z+d*2.59,.78,.16,1.04,oak);
   p.box(x+s*4.48,y+.458,z+d*2.59,.429,.19,.427,bronze);
  }
  p.box(x+s*4.49,y+4.01,z,.27,.33,6.18,oak);
  p.box(x,y+4.08,z+s*2.49,10.22,.33,.37,oak);
  for(let i=-2;i<=2;i++)p.panel(x+2*i,y+4.112,z+s*2.69,1.99,.345,'bracket');
  for(let i=0;i<5;i++){
   const u=x+1.03*(i-2),b=z+s*.72;
   p.beam([u-.18,y+1.19,b],[u+.11,y+1.229,z+s*1.55],.026,'#b89b68');
   p.beam([u-.18,y+1.139,b],[u-.18,y+1.241,b],.085,'#c3a273',7,true);
  }
 }
 dragon(p,x,y+1.063,z);
 for(let j=-2;j<=2;j++)p.box(x+j*1.51,y+4.19,z,.155,.17,5.17,cedar);
 for(let j=-1;j<=1;j++)p.box(x,y+4.17,z+j*1.33,9.17,.18,.15,oak);
 roof(p,x,y+4.69,z,8.69,12.34,2.69);
}

export function pavilions(p,ground){
 purification(p,ground);
 const [x,z]=buildings.bell,y=ground(x,z)+.12;
 p.box(x,y+1.71,z,9.3,3.52,10.47,granite);
 p.box(x,y+3.78,z,9.85,.63,10.83,oak);
 for(const s of [-1,1]){
  p.panel(x+4.66*s,y+1.83,z,10.38,3.11,'lattice','#c4b295',s*Math.PI/2);
  for(const d of [-1,1])column(p,x+3.64*d,y+4.02,z+s*3.79,5.68,.32);
  rail(p,x+4.68*s,y+4.05,z,10.45);rail(p,x,y+4.05,z+5.19*s,9.41,true);
  p.box(x,y+9.3,z+s*3.79,10.74,.57,.64,oak);
 }
 p.box(x,y+9.33,z,1.19,.62,9.56,shadow);
 bell(p,x,y+7.27,z,1.14);
 p.beam([x-2,y+6.37,z+1.59],[x+2,y+6.37,z+1.59],.21,cedar,8,true);
 roof(p,x,y+10.13,z,13.58,12.05,4.95);
 const [a,b]=buildings.oldBell,h=walkSurface(a,b,ground);
 p.box(a,h+.2,b,4.71,.41,4.71,granite);
 for(const s of [-1,1])for(const d of [-1,1])column(p,a+s*1.7,h+.35,b+d*1.7,3.12,.15);
 bell(p,a,h+1.91,b,1.05);
 roof(p,a,h+3.61,b,5.83,5.65,1.27,false);
}

export const signs=[
 [-1242.619,-2636.435,'plan',1.98,1.29,Math.PI],
 [-1237.055,-2716.017,'plan',1.98,1.29,0],
 [-1189.37,-2649.54,'gate',2.83,.82,Math.PI/2],
 [-1162.79,-2674.43,'square',2.83,.82,-Math.PI/2]
];
// The hogo andon on the verge are documented in the temple's
// visitor guide. Suggest their paper faces without copying quotations.
export const lamps=[-2572,-2601,-2622,-2637,-2674,-2691,-2726,-2750];
export function boards(p,ground){
 for(const z of lamps){
  const x=-1189.98,y=ground(x,z);
  p.box(x,y+.31,z,.29,.67,1.36,'#45443d');
  p.box(x,y+.98,z,.32,.82,1.65,'#403b30');
  p.box(x,y+1.43,z,.58,.12,1.84,'#4d5250');
  p.panel(x+.176,y+.98,z,1.53,.71,'lantern','#fff',Math.PI/2);
 }
 for(const [x,z,print,w,h,yaw] of signs){
  const y=ground(x,z)+1.73,dx=Math.sin(yaw),dz=Math.cos(yaw);
  for(const s of [-1,1])p.box(x+dz*s*w*.42,y-.53,z-dx*s*w*.42,.105,2.39,.105,oak);
  p.box(x,y,z,w+.12,h+.13,.18,bronze,yaw);
  p.box(x,y+h/2+.13,z,w+.28,.1,.37,oak,yaw);
  p.panel(x+.102*dx,y,z+.102*dz,w,h,print,'#fff',yaw);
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
