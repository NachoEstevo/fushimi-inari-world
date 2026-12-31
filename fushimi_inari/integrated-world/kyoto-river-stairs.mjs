// The upper and lower walks are closer than one GSI sample. Reconstruct
// the two flights inside OSM 361127300 and 464674317, preserving a short
// flat approach at either end of the oblique northern access.
export const south={x:-452.034,z:-2438.799,u:-453.932,v:-2427.132};
export const north={x:-455.498,z:-2526.4,u:-459.184,v:-2534.9};
export const width=.93;
const steps=22,gap=1.12;
const metal='#47534c',granite='#bbb5a4',seam='#867f70';
const slab=(p,a,b,c,d,tint)=>p.quad(a,b,c,d,tint,'grit',1);
const lerp=(a,b,t)=>a+(b-a)*t;
export const toeY=z=>29.204-(z+2427.132)*.0034;
export const upperY=(ground,z)=>ground(-450,z)+.09;
export const flightX=(z,f)=>lerp(f.x,f.u,(z-f.z)/(f.v-f.z));

export function flightY(z,ground,f){
 const length=Math.abs(f.v-f.z)-gap,d=(z-f.z)*Math.sign(f.v-f.z);
 const tread=d-Math.min(gap,Math.max(0,d-length*.5));
 return lerp(upperY(ground,f.z),toeY(f.v),Math.max(0,Math.min(1,tread/length)));
}

export function drawFlight(p,ground,stair){
 const {z:top,v:bottom}=stair;
 const sign=Math.sign(bottom-top),run=(bottom-top-sign*gap)/steps;
 const stairX=z=>flightX(z,stair),stairY=z=>flightY(z,ground,stair);
 const at=(z,s,h)=>[stairX(z)+s,h,z];
 const ramp=(z,s,h=0)=>at(z,s,stairY(z)+h);
 let z=top;
 for(let i=0;i<=steps;i++){
  const v=z+(i===steps/2?sign*gap:run);
  const y=stairY(z),next=stairY(v);
  const u=z+sign*.047;
  slab(p,at(z,-width,y),at(z,width,y),at(v,width,y),at(v,-width,y),i%3?'#bfb9ad':'#b7b2a3');
  slab(p,at(z,-width,y+.005),at(z,width,y+.005),at(u,width,y+.005),at(u,-width,y+.005),'#e2dfca');
  if(i!==steps/2)p.quad(at(v,-width,next),at(v,width,next),at(v,width,y),at(v,-width,y),'#716e62');
  z=v;
 }
 for(const side of [-1,1]){
  const x=width*side,u=x+side*.105;
  let a=top;
  for(const b of [top+run*steps/2,top+run*steps/2+sign*gap,bottom]){
   p.quad(at(a,x,toeY(a)-.1),at(b,x,toeY(b)-.1),ramp(b,x,.211),ramp(a,x,.211),seam);
   p.quad(at(a,u,toeY(a)-.1),at(b,u,toeY(b)-.1),ramp(b,u,.211),ramp(a,u,.211),granite,'masonry',.54);
   slab(p,ramp(a,x,.212),ramp(b,x,.212),ramp(b,u,.212),ramp(a,u,.212),'#d5cbb5');
   p.beam(ramp(a,x,1.02),ramp(b,x,1.02),.043,'#78847a',6);
   p.beam(ramp(a,x,.63),ramp(b,x,.63),.024,metal);
   const n=Math.ceil(Math.abs(b-a)/1.53);
   for(let j=0;j<n;j++){
    const z=lerp(a,b,j/n);
    p.beam(ramp(z,x,.2),ramp(z,x,1.02),.037,metal);
   }
   a=b;
  }
  p.beam(ramp(bottom,x,.15),ramp(bottom,x,1.02),.037,metal);
  for(const z of [top,bottom]){
   const v=z+sign*(z===bottom?.32:-.32);
   p.beam(ramp(z,x,1.02),at(v,x,stairY(z)+1.02),.043,metal,6,true);
  }
 }
 for(const z of [top-sign*.36,bottom+sign*.37]){
  const h=stairY(z)+.008,x=stairX(z);
  for(let j=-2;j<=2;j++){
   const a=x+j*.32;
   p.quad([a-.159,h,z-.159],[a+.159,h,z-.159],[a+.159,h,z+.159],[a-.159,h,z+.159],'#fff','tactile');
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
