// The PLATEAU roof outline fixes the hotel and drum. The tapered steel
// shell, lantern, red gallery rails and mast complete the 131 m silhouette.
const x=-1216.98,z=-2272.3,base=30;
const white='#f5f0e5',red='#bc4025',light='#e65c32',dark='#33393a';
const glass=['#294856','#305262','#395867','#304957'];

export const towerSections=[
 [32,12.57,white],[36.4,12.14,dark],[37.7,12.14,white],[40.3,11.5,glass],[43.2,11.5,white],
 [45.2,11.2,red],[45.9,11.13,white],[47,10.1,white],[52,8.46,white],[57,7.13,white],
 [62,6.08,white],[68,5.12,white],[73,4.52,white],[78,4.21,white],[82,4.15,white],
 [85,4.25,white],[88.5,4.92,white],[91,5.71,red],[91.55,6.28,white],
 [93.1,7.28,dark],[93.45,7.59,glass],[95.52,8.65,red],[96.1,9.17,white],
 [96.85,9.62,glass],[99.36,9.93,red],[100,10.2,glass],[102.9,10.59,red],
 [103.7,10.82,white],[104,10.85,dark],[104.32,10.85,white],[105.85,8.61,red],
 [106.48,7.91,white],[107,6.92,'#dad4c4'],[107.85,4.6,red],[108.62,4.05,white],
 [110.55,3.31,red],[111.3,2.96,white],[112.48,1.51,red],[114.2,1.24,white],
 [117.4,1.13,red],[120.59,.92,white],[123.79,.66,red],[126.9,.49,white],[129,.32,red],[131,.14]
];

function beacon(p){
 const pt=(i,r,h,n=48)=>[x+r*Math.sin(i*2*Math.PI/n),base+h,z+r*Math.cos(i*2*Math.PI/n)];
 for(let k=1;k<towerSections.length;k++){
  const [a,u,color]=towerSections[k-1],[b,v]=towerSections[k],glazed=Array.isArray(color);
  const n=a>=112?16:48;
  for(let j=0;j<n;j++){
   const tint=glazed?glass[(j*13)%4]:color;
   const lit=color===white||color===red;
   const wash=lit?.8+.19*Math.cos(j*Math.PI/6):.96;
   p.quad(pt(j,u,a,n),pt(j+1,u,a,n),pt(j+1,v,b,n),pt(j,v,b,n),tint,lit?'beacon':'paper',wash,lit?wash:1);
   if(glazed){
    p.quad(pt(j-.052,u+.036,a),pt(j+.052,u+.036,a),pt(j+.052,v+.036,b),pt(j-.052,v+.036,b),white);
    if((j+k*9)%5===1)p.quad(pt(j+.08,u+.025,a+.03),pt(j+.92,u+.025,a+.03),
     pt(j+.92,v+.025,b-.09),pt(j+.08,v+.025,b-.09),'#af9674','lamp',.4);
   }
  }
 }
 for(const [h,r] of [[46,11.33],[96.14,9.78],[100.04,10.49],[104.32,11.04],[107.54,5.92]]){
  for(let i=0;i<48;i++){
   p.quad(pt(i,r,h),pt(i+1,r,h),pt(i+1,r,h+.26),pt(i,r,h+.26),light);
   p.quad(pt(i,r,h+1.02),pt(i+1,r,h+1.02),pt(i+1,r,h+1.15),pt(i,r,h+1.15),red);
   p.quad(pt(i-.049,r,h),pt(i+.049,r,h),pt(i+.049,r,h+1.09),pt(i-.049,r,h+1.09),red);
  }
  for(let i=0;i<4;i++){
   p.beam(pt(i*12,r,h+1.09),pt(i*12,r,h+1.39),.09,red,5);
   const [u,v,w]=pt(i*12,r,h+1.47);
   p.panel(u,v,w,.24,.25,'lamp');
  }
 }
 // Frame the mast with lattice legs well above the observation glazing.
 for(let i=0;i<4;i++){
  p.beam(pt(i*12,5.36,107.61),pt(i*12,1.42,114.02),.093,red);
  p.beam(pt(i*12,3.76,108.12),pt(i*12,3.76,111.48),.043,white);
 }
}

function towerHotel(p,block){
 const front=-2245.86,l=-1244.18,r=-1196.8,w=r-l,mid=(l+r)*.5;
 const box=(u,y,v,a,b,d,tint)=>p.box(u,base+y,v,a,b,d,tint);
 block(mid,(front-2291.24)*.5,w,45.38);
 block(-1193.62,-2272.06,6.14,37.41);
 box(mid,15.9,front-22.94,w,32.13,45.33,'#666665');
 box(-1193.65,15.9,-2272.07,6.34,32.13,37.42,'#ada794');
 // Chamfer facing the intersection on Shiokōji Street.
 const corner=(h,t=0)=>[r+t,base+h,front-t*1.18];
 for(let i=0;i<9;i++){
  const h=i*3.57;
  box(mid,h+1.85,front-.26,w,.9,.66,'#b6ae9d');
  box(mid,h+2.28,front-.24,w,.18,.71,'#e4dac6');
  box(mid,h+2.41,front-.23,w,.07,.68,'#805242');
  box(-1190.51,h+1.64,-2272.09,.31,3.43,37.2,'#b8b0a1');
  box(-1190.32,h+2.37,-2272.09,.28,.14,37.2,'#f2e8dc');
  for(let j=0;j<17;j++){
   const u=l+(j+.5)*w/17;
   box(u,h+.72,front-.27,w/17-.19,1.48,.31,glass[(j+i*19)%4]);
   box(u-1.28,h+.73,front-.032,.11,1.64,.26,white);
   box(u,h+.67,front-.099,.065,1.38,.12,'#94897d');
   if(i>1&&(i+j*7)%6===0)p.panel(u+.62,base+h+.89,front-.083,1.03,.91,'lamp','#90785d');
  }
  for(let j=0;j<13;j++)box(-1190.26,h+.72,-2254.95-j*2.84,.17,1.4,2.51,glass[(i+j)%4]);
  for(const [a,b,tint]of [[0,1.45,glass[i%4]],[1.45,2.22,'#bcb7a9'],[2.22,2.39,red],[2.39,3.57,white]]){
   p.quad(corner(h+a),corner(h+a,6.4),corner(h+b,6.4),corner(h+b),tint);
  }
 }
 box(mid,32.34,front-22.61,w+.46,.77,45.45,'#efe7d7');
 box(mid,32.65,front-.04,w+.48,.31,.58,red);
 for(let k=0;k<12;k++){
  const u=l+2+k*3.93;
  box(u,2.03,front+.04,3.67,3.97,.23,'#243436');
  p.panel(u,base+1.72,front+.174,3.46,1.81,'window');
  box(u-1.82,2.14,front+.19,.22,4.3,.47,'#56483e');
 }
 box(mid,4.45,front+.66,w,.81,1.62,'#57362a');
 box(mid,4.77,front+.67,w,.105,1.68,'#d6985e');
 box(mid,6.38,front+.27,12.7,2.68,.53,'#51483d');
 p.panel(mid,base+6.38,front+.551,12.41,2.48,'tower');
 box(-1216,29.84,front+.14,17.84,3.61,.72,red);
 p.panel(-1216,base+29.84,front+.52,17.59,3.47,'tower');
}

export function kyotoTower(p,block){
 towerHotel(p,block);beacon(p);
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
