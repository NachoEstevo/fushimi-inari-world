import {understory,blade} from './denboike-verges.mjs';

// Clumps along the rear walls and low shoots at the foot of the pedestals.
// The guardian batch uses the west-facing hall frame and absolute heights.
export function courtGarden({face},a,ground){
 const soil=(u,v)=>ground(a.x-a.tx*u+a.tz*v,a.z-a.tz*u-a.tx*v);
 const plant=(x,z,h,i)=>{
  const y=soil(x,z)-.12,lean=Math.sin(i*3.8)*.37;
  const stem=(t,j,r=.052-.025*t)=>{
   const angle=j*2*Math.PI/5;
   return [x+lean*t+r*Math.cos(angle),y+h*t,z+.17*t+r*Math.sin(angle)];
  };
  for(let j=0;j<5;j++){
   const color=[0x506744,0x7e8b49,0x80924c,0x596d36,0x3d502c][j];
   face([stem(0,j),stem(0,j+1),stem(1,j+1),stem(1,j)],color,i%3?.87:1.2);
  }
  for(let k=1;k<=8;k++){
   const t=k*.112;
   for(let j=0;j<5;j++){
    const r=.058-.025*t;
    face([stem(t,j,r),stem(t,j+1,r),stem(t+.004,j+1,r),stem(t+.004,j,r)],0xa9a76d);
   }
   if(k<4&&k!==2)continue;
   const id=i*10+k,angle=id*2.4;
   const [u,b,v]=stem(t,0,0);
   const tip=[u+.5*Math.cos(angle),b+.23,v+.5*Math.sin(angle)];
   face([[u,b,v],[u,b+.027,v],tip],0x738144,.81);
   const base=[u,b,v];
   for(let l=0;l<9;l++){
    const f=.44+.07*l,root=tip.map((n,j)=>n*f+base[j]*(1-f));
    const a=angle+(l%2?-1:1)*(1.49-.17*l);
    blade(face,root,a,.29+.13*Math.sin(l+i),.48-.14*l,id+l,.62+.57*t);
   }
  }
 };
 const clumps=[[-5.97,-2.87],[4.13,-3.67],[5.08,-5.99],[-4.63,-1.92]];
 for(const [j,[x,z]] of clumps.entries()){
  for(let k=0;k<4;k++){
   const seed=j*4+k+1;
   plant(x+.25*k,z+.3*Math.sin(seed),4.98+1.88*Math.cos(seed*4.3)+.23*j,seed);
  }
 }
 for(const [i,[u,v,h]] of [
  [-3.37,-.27,.86],[-3.08,.39,.64],[-2.63,.69,.4],[-2.11,1.23,.26],
  [2.84,.25,.73],[2.51,.66,.42],[3.92,-1.83,1.08],[4.67,-2.25,.75],
  [3.19,-1.36,1.14],[-5.91,-1.28,1.04],[-6.13,-.55,.72],
 ].entries())understory(face,u,v,soil,h,i+7);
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
