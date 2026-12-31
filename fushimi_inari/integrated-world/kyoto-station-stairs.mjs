// A pedestrian link from the central hall to the fourth-floor square,
// then the 171-step Grand Staircase. Flight splits and the connecting
// stairs are an interpretation within the surveyed station envelope.
const base=30.11,axis=-2096,entry=-1279;
export const concourseY=37.5;
const flights=[];
let x=entry,h=base;
for(let i=0;i<13;i++){
 // Two short flights to the public 2F passage, then two to the 4F square.
 // Keep the square and Grand Staircase at the surveyed alignment.
 const large=i>=4,n=large?19:i<2?20:14,run=large?.319:i<2?.274:.285;
 const step=large?35/171:(i<2?concourseY-base:42.35-concourseY)/(2*n);
 const landing=i===1?5.45:i===3?12.748:i===12?10:large?1.66:1.25;
 flights.push({x,h,n,run,step,landing,width:large?16:11.8,large});
 x-=n*run+landing;h+=n*step;
}
export const lastStep=x;
export const squareX=flights[4].x;
export const terraceHeight=flights[4].h;
export const westLanding=flights[2].x+flights[1].landing*.5;

// The public floor is swept by the horizontal movement controller. Follow
// the line of the nosings continuously and use flat landings for each turn.
export function stairHeight(x,z){
 if(x>entry||x<lastStep+.58||Math.abs(z-axis)>(x>squareX+13?5.45:7.47))return;
 for(const f of flights){
  const distance=f.x-x;
  if(distance>f.n*f.run+f.landing)continue;
  return f.h+Math.min(f.n,distance/f.run)*f.step;
 }
}

export function stationStairs(p,lights){
 let led=0;
 const granite='#807f7c',frame='#46484a',silver='#9da4a1';
 for(const {x,h,n,run,step,width,landing,large}of flights){
  const depth=width/2,end=x-n*run,top=h+n*step;
  for(let i=0;i<n;i++){
   const u=x-i*run,y=h+i*step,v=u-run,a=axis-depth,b=axis+depth;
   p.quad([u,y,a],[u,y,b],[u,y+step,b],[u,y+step,a],large?'#333338':'#66635c');
   p.quad([u,y+step,a],[u,y+step,b],[v,y+step,b],[v,y+step,a],i%2?'#91918c':granite);
   p.quad([u,y+step+.003,a],[u,y+step+.003,b],[u-.02,y+step+.003,b],[u-.02,y+step+.003,a],'#c6bda6');
   if(large&&led<125)lights.riser(u+.008,y+.026,step-.053,axis,led++);
  }
  const w=landing>9?16:width;
  p.box(end-landing*.5,top-.16,axis,landing,.32,w,'#aaa59a');
  for(const s of [-1,1]){
   const z=axis+depth*s,t=axis+(depth+.17)*s;
   p.quad([x,h-.9,z],[end,top-.9,z],[end,top+.24,z],[x,h+.24,z],granite);
   p.quad([x,h+.24,t],[end,top+.24,t],[end,top+.24,z],[x,h+.24,z],silver);
   p.beam([x,h+.96,z],[end,top+.96,z],.042,frame,6);
   if(s<0||Math.abs(top-concourseY)>.01)p.beam([end,top+.96,z],[end-landing,top+.96,z],.042,frame,6);
   for(let j=0;j<=4;j++){
    const u=x-n*run*j/4,y=h+n*step*j/4;
    p.box(u,y+.54,z,.055,.89,.056,silver);
   }
   if(landing>9){
    for(let i=0;i<4;i++){
     p.box(end-landing+i*landing/4,top+.47,z,.062,.97,.062,silver);
    }
   }
   if(!large)continue;
   // Stepped seating blocks at either edge, with a blue guide light.
   for(let j=0;j<5;j++){
    const u=x-n*run*(j+.5)/5,y=h+n*step*j/5;
    p.box(u,y-.47,z+s*1.92,n*run/5,2.4,3.78,'#62666a');
   }
  }
 }
 const top=stairHeight(lastStep+.65,axis);
 for(let i=0;i<=8;i++)p.box(lastStep,top+.58,axis-8+2*i,.08,1.16,.08,frame);
 for(const h of [.58,1.17])p.box(lastStep,top+h,axis,.08,.08,16,frame);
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
