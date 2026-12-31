import * as THREE from 'three';
import {terrace as y,benches,apron,ramp,court,galleryX,gardenWalk} from './kyoto-sanjusangendo-access.mjs';

const pale='#d5cbb6',gravel='#c9bda6',moss='#86945a';
const at=(x,z,dy=0)=>[x,y+dy,z];
function sand(p,left,right,a,b,tint){
 const n=Math.ceil((b-a)/6.78);
 for(let j=0;j<n;j++){
  const z=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n;
  const x=right??galleryX(z),u=right??galleryX(v);
  const w=Math.ceil((x-left)/6.82);
  for(let i=0;i<w;i++){
   const a=left+(x-left)*i/w,b=left+(u-left)*i/w;
   p.quad(at(a,z),at(b,v),at(b+(u-left)/w,v),at(a+(x-left)/w,z),tint,'grit',.978,1);
  }
 }
}

function floor(p,pond){
 const l=-56.1,r=-42.55,a=-2285.25,b=-2260.23;
 sand(p,-118,-102,-2384.15,-2218,'#b6a988');
 sand(p,-102,l,-2384.15,-2218,gravel);
 sand(p,l,r,-2384.15,a,'#aba981');
 sand(p,l,r,b,-2218,'#b9b290');
 sand(p,r,null,-2384.15,-2218,gravel);
 const ring=[[l,a],[r,a],[r,b],[l,b]],points=ring.concat(pond);
 const xy=([x,z])=>new THREE.Vector2(x,z);
 for(const face of THREE.ShapeUtils.triangulateShape(ring.map(xy),[pond.map(xy)])){
  const [a,b,c]=face.map(i=>at(...points[i]));
  p.tri(a,b,c,'#859059','grit',{x:l,z:-2285.25,size:r-l,depth:25.02});
 }
 for(let i=0;i<court.length;i++){
  const [x,z]=court[i],[u,v]=court[(i+1)%court.length];
  const n=Math.ceil(Math.hypot(u-x,v-z)/5.2);
  const corner=(i,d)=>at(x+(u-x)*i/n,z+(v-z)*i/n,d);
  for(let j=0;j<n;j++){
   p.quad(corner(j,-5.72),corner(j+1,-5.72),corner(j+1,0),corner(j,0),'#a6a096','masonry',.6,1);
  }
 }
}

// Taper the shoulders at the bends so a continuous line of binding
// stone frames the garden walk without overlapping slabs at each turn.
function walk(p,line,r,h,tint,bind=true){
 const points=line.map(([x,z],i)=>{
  const [a,b]=line[i-1]??line[i],[u,v]=line[i+1]??line[i];
  const d=Math.hypot(u-a,v-b);
  return [x,z,(v-b)/d,-(u-a)/d];
 });
 for(let i=1;i<points.length;i++){
  const [x,z,dx,dz]=points[i-1],[u,v,du,dv]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/3.18);
  const edge=(t,s)=>at(x+(u-x)*t+s*(dx+(du-dx)*t),z+(v-z)*t+s*(dz+(dv-dz)*t),h);
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n;
   p.quad(edge(a,-r),edge(b,-r),edge(b,r),edge(a,r),tint,'grit');
   if(bind)for(const s of [-1,1]){
    const d=(r+.077)*s;
    p.quad(edge(a,r*s),edge(a,d),edge(b,d),edge(b,r*s),'#978b73');
   }
  }
 }
}
function route(p,plan){
 walk(p,[[-78.1,-2384.15],...gardenWalk.slice(7)],1.64,.018,pale);
 walk(p,[[-62.3,-2331.4],[-65.18,-2316.3],[-64.64,-2305.72],[-65.18,-2295.3],
  [-65.83,-2251.5],[-67,-2241],[-71.7,-2236.5],[-101.8,-2236.5],[-105.45,-2240],
  [-106.22,-2251],[-104.31,-2339.6]],1.61,.012,pale,false);
 walk(p,[[-58,-2305.55],[-58.95,-2282.9],[-58.55,-2267],[-56.64,-2257.62],
  [-50.6,-2254.8],[-45.2,-2256.15],[-42.12,-2261],[-41.75,-2268.6],[-41.1,-2283.75],
  [-44.62,-2291.66],[-49.2,-2297.8],[-49.2,-2305.31]],.81,.026,'#d8ccb4');
 // Follow the surveyed east processional axis, ending at the stair.
 const [first]=plan.crossing,[last]=plan.crossing.slice(-1);
 const axis=x=>first[1]+(last[1]-first[1])*(x-first[0])/(last[0]-first[0]);
 const pad=(x,s)=>at(x,axis(x)+s,.043);
 for(let i=0;i<21;i++){
  const x=-65.38+1.18*i;
  for(let j=-2;j<2;j++){
   const z=j*.91;
   p.quad(pad(x,z),pad(x,z+.899),pad(x+1.169,z+.899),pad(x+1.169,z),
    (i+j)%3?'#bfbdb4':'#cdc8bd','grit');
  }
 }
}

export function shadeBed(p,x,z,w,d,ink=moss,h=.032){
 const corner=i=>{
  const angle=i*Math.PI/7,r=1+.079*Math.sin(x+angle*3)+.052*Math.sin(z+angle*5);
  return at(x+w*r*Math.cos(angle),z+d*r*Math.sin(angle),h);
 };
 for(let i=0;i<14;i++)p.tri(at(x,z,h),corner(i+1),corner(i),ink,'grit',{x:x-1.14*w,z:z-1.14*d,size:2.28*w,depth:2.28*d});
}

function forecourt(p,ground){
 const face=(x,z)=>[x,apron(x,z,ground),z];
 for(let j=0;j<35;j++){
  const a=-104+j*1.893,b=a+1.893;
  p.quad(face(a,-2405.9),face(b,-2405.9),face(b,-2409.45),face(a,-2409.45),'#c1b9a9','grit',.47,1);
  for(const z of [-2409.45,-2405.9]){
   const f=face(a,z),g=face(b,z);
   p.quad([a,f[1]-.21,z],[b,g[1]-.21,z],g,f,'#a09c94');
  }
 }
 for(let j=0;j<20;j++){
  const x=-75.75+1.899*j,u=x+1.899;
  p.quad(face(x,-2403.5),face(u,-2403.5),face(u,-2405.9),face(x,-2405.9),'#a9a395','grit',.45,.73);
 }
 const landing=(l,r,a,b,reverse=false)=>{
  const n=Math.ceil((reverse?r-l:b-a)/1.11);
  const edge=(i,s)=>{
   const x=l+(r-l)*(reverse?i/n:s),z=a+(b-a)*(reverse?s:i/n);
   return [x,ramp(x,z,ground),z];
  };
  for(let i=0;i<n;i++){
   p.quad(edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1),i%2?'#c8b797':'#c4b393','grit');
   for(const s of [0,1]){
    const [x,h,z]=edge(i,s),[u,k,v]=edge(i+1,s);
    p.quad([x,h-2.5,z],[u,k-2.5,v],[u,k,v],[x,h,z],'#685544');
   }
  }
 };
 landing(-94.88,-90.22,-2405.9,-2398.35);
 landing(-94.88,-90.22,-2398.35,-2394.62);
 landing(-90.22,-80.45,-2398.35,-2394.62,true);
 landing(-80.45,-75.75,-2398.35,-2394.62);
 landing(-80.45,-75.75,-2394.62,-2384.15);
}

// Both surveyed street links run under the same tiled gate.
function passage(p,ground,[a,b],r,tint){
 const point=(t,s,h=0)=>{
  const x=a[0]+t*(b[0]-a[0])+s,z=a[1]+t*(b[1]-a[1]);
  return [x,ground(x,z)+.09+h,z];
 };
 for(let i=0;i<7;i++){
  const x=i===0?-.01:i/7,u=i===6?1.01:(i+1)/7;
  const shadow=.48+.51*Math.abs(2*(i+.5)/7-1)**2;
  p.quad(point(x,-r),point(u,-r),point(u,r),point(x,r),tint,'grit',shadow,shadow);
  for(const s of [-1,1]){
   p.quad(point(x,r*s,.009),point(u,r*s,.009),point(u,(r-.11)*s,.009),point(x,(r-.11)*s,.009),'#ece3d2');
  }
 }
}

// Inset gradients emulate contact and shade in the gravel batch. Their
// colour follows the surface underneath, with no transparent shadow pass.
export function contact(p,x,z,w,d,ink=gravel,h=.041){
 const point=(i,t)=>at(x+w*t*Math.cos(i*Math.PI*.2),z+d*t*Math.sin(i*Math.PI*.2),h);
 for(let j=0;j<10;j++){
  p.quad(point(j,.26),point(j+1,.26),point(j+1,1),point(j,1),ink,'grit',.29,.95);
  p.tri(point(0,0),point(j+1,.26),point(j,.26),'#635845');
 }
}

function shadows(p){
 for(const [x,z] of benches){
  contact(p,x,z,.97,2.43);
 }
 for(const [x,z,w,d] of [[-51.9,-2323.59,4.1,4.3],[-51.2,-2248,5.12,4.95]]){
  contact(p,x,z,w,d,'#aaa37b',.039);
 }
 for(let j=0;j<24;j++){
  const z=-2384+j*6.88;
  const atEdge=(r,v)=>at(galleryX(z+v)-r,z+v,.011);
  const w=Math.abs(z+2305)<11?5.54:3.45;
  p.quad(atEdge(1,0),atEdge(1,6.88),atEdge(w,6.88),atEdge(w,0),gravel,'grit',.26,1);
 }
 // Heavy occlusion under the porch and an unbroken shadow line on
 // both sides of the nearly 120 m long veranda.
 for(const s of [-1,1])for(let j=0;j<17;j++){
  const z=-2367.1+j*7.2,x=-84.85-.0219*(z+2306.14);
  const point=(w,t)=>at(x+s*w-.0219*t,z+t,.007);
  p.quad(point(10.4,0),point(10.4,7.2),point(12.4,7.2),point(12.4,0),gravel,'grit',.14,.58);
  p.quad(point(12.4,0),point(12.4,7.2),point(14.7,7.2),point(14.7,0),gravel,'grit',.58,.99);
 }
 for(let j=0;j<8;j++){
  const z=-2320.32+j*3.66,x=-84.85-.0219*(z+2306.14);
  const point=(w,t)=>at(x+w-.0219*t,z+t,.019);
  const reach=j<2||j>5?19.45:20.55;
  p.quad(point(16.31,0),point(16.31,3.66),point(reach,3.66),point(reach,0),gravel,'grit',.17,.96);
 }
}
// Cap the west retaining face above Yamato-ōji instead of ending the
// raised gravel pad abruptly three metres above the street.
function westScreen(p,ground){
 p.box(-117.82,y+.38,-2301.08,.56,.81,166.16,'#c1b39c');
 p.box(-117.82,y+.844,-2301.08,.84,.13,166.33,'#555b5b');
 p.box(-117.82,y+.947,-2301.08,.4,.113,166.26,'#636869');
 for(let i=0;i<22;i++){
  const z=-2382.3+i*7.62;
  p.beam([-117.82,y,z],[-117.82,y+.855,z],.35,'#8b6b51');
  if(i<4||i%5>1)continue;
  const x=-118.57,h=ground(x,z)+.12;
  p.box(x,h,z,.92,.28,5.91,'#968a73');
  for(let j=0;j<5;j++){
   const a=z-2.89+j*1.15,b=a+1.15,l=h+.91+.16*Math.sin(a*1.62),r=h+.91+.16*Math.sin(b*1.62);
   p.quad([x-.39,h,a],[x-.39,h,b],[x-.47,r,b],[x-.47,l,a],'#748b4a','grit',.32,.79);
   p.quad([x-.47,l,a],[x-.47,r,b],[x+.41,r,b],[x+.41,l,a],'#94a75d','grit');
  }
 }
}

export function templeGrounds(p,ground,plan){
 westScreen(p,ground);
 floor(p,plan.pond);
 route(p,plan);
 forecourt(p,ground);
 passage(p,ground,plan.sidewalk,1.12,'#b7afa1');
 passage(p,ground,plan.road,2.34,'#84888c');
 shadows(p);
 for(const [x,z,w,d] of [[-87,-2230,16,3.4],[-61.8,-2246.1,2.5,5.5],[-51.1,-2348,7.6,15.8],
  [-50.7,-2369,6.88,5.9],[-49,-2313.8,4.8,3.55],[-51,-2289,5.3,3.1],[-112,-2290,2.2,43.69]]){
  shadeBed(p,x,z,w,d);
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
