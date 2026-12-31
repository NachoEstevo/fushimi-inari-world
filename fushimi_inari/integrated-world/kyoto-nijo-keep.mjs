import {frame} from './kyoto-kiyomizu-timber.mjs';
import {keepY,landingY} from './kyoto-nijo-access.mjs';

const coping='#aca797',wood='#6c4934',dark='#564337';

// Only the former keep's stone base survives. The approach in OSM has
// sixteen steps, a short landing, then nineteen more steps. Doors and
// towers here would obscure the original view over Honmaru Garden.
// https://nijo-jocastle.city.kyoto.lg.jp/introduction/highlights/teien/
export function lookout(parts,{climb,stairs},grade,full){
 const p=frame(parts,-2347.208,keepY,-5167.629,-.034441);
 const west=-8.863,east=8.867,back=-1.448,front=17.327;
 function rampart(x,z,u,v){
  const len=Math.hypot(u-x,v-z),n=Math.ceil(len/5.267);
  const at=(j,h,off)=>[x+(u-x)*j/n+(v-z)*off/len,h,z+(v-z)*j/n-(u-x)*off/len];
  for(let j=0;j<n;j++){
   const a=(y,o=0)=>at(j,y,o),b=(y,o=0)=>at(j+1,y,o);
   for(let i=0;i<4;i++){
    const c=(f,k)=>f(-7.477+k*1.80875,1.904-.476*k);
    p.quad(c(a,i),c(b,i),c(b,i+1),c(a,i+1),'#d4d2bf','ashlar',.628+.11*i,.738+.11*i);
   }
   p.quad(a(-.276,.143),b(-.276,.143),b(.096,.143),a(.096,.143),coping);
   p.quad(a(.096,.143),b(.096,.143),b(.096,-.519),a(.096,-.519),coping);
   p.beam(a(.874,-.254),b(.874,-.254),.083,wood);
   p.beam(a(.351,-.254),b(.351,-.254),.046,dark);
   p.beam(a(.079,-.254),a(1.024,-.254),.093,dark);
   if(full)for(const t of [.333,.667])p.beam(at(j+t,.079,-.254),at(j+t,.971,-.254),.091,wood);
  }
 }
 rampart(west,back,-2.243,back);rampart(2.243,back,east,back);
 rampart(east,back,east,front);rampart(east,front,west,front);rampart(west,front,west,back);
 p.quad([west,0,0],[west,0,front],[east,0,front],[east,0,0],'#ebdfbf','stone');
 for(const u of [-5.51,5.51])p.box(u,-.237,-.696,6.799,.467,1.469,coping);
 const heights=[grade(...climb[0]),landingY,landingY,keepY];
 for(let i=1;i<climb.length;i++){
  const {x,z,len,dx,dz,start,end}=stairs[i-1];
  const n=i===1?16:i===3?19:1,r=1.854;
  const at=(t,w,h)=>{
   const d=t+w*(start+(end-start)*t/len);
   return [x+dx*d-dz*w,h,z+dz*d+dx*w];
  };
  const y0=heights[i-1],y1=heights[i];
  for(let j=0;j<n;j++){
   const t=len*j/n,b=t+len/n,h=y0+(y1-y0)*(j+.5)/n;
   parts.quad(at(t,-r,h),at(t,r,h),at(b,r,h),at(b,-r,h),j%2?'#cfccbb':'#cebea5','stone',1.027,.883);
   if(i!==2)parts.quad(at(t,-r,h-.204),at(t,r,h-.204),at(t,r,h),at(t,-r,h),'#817867');
  }
  for(const s of [-1,1]){
   const w=s*r;
   for(let j=0;j<3;j++){
    const d=-6.77+6.77*j/3,b=d+6.77/3;
    parts.quad(at(0,w,y0+d),at(len,w,y1+d),at(len,w,y1+b),at(0,w,y0+b),'#d6d1be','ashlar');
   }
   parts.beam(at(0,w,y0),at(len,w,y1),.153,coping);
   parts.beam(at(0,w,y0+.916),at(len,w,y1+.916),.065,wood);
   for(let k=0;k<=3;k++){
    const h=y0+(y1-y0)*k/3;
    parts.beam(at(len*k/3,w,h),at(len*k/3,w,h+.916),.076,dark);
   }
  }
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
