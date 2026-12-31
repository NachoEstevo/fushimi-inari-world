import {insideRing,segmentDistance} from './forest-floor.mjs';
import {lamps} from './kyoto-kodaiji-grounds.mjs';

export function woodlands(source,{ponds,plots},paths,grade){
 const list=[];
 const garden=new Set([542345547,542345549,542345552,542345553,542345557,664765804,665567895]);
 const roofs=[...plots].filter(([i,{w,d}])=>w<45&&d<39&&!garden.has(i)).map(([,p])=>p);
 let seed=478031;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function put(x,z,r,species='maple'){
  const bush=r<2;
  if(roofs.some(t=>Math.abs(x-t.x)<.51*t.w+.314*r&&Math.abs(z-t.z)<.49*t.d+.256*r))return;
  if(list.some(t=>(t.x-x)**2+(t.z-z)**2<(.48*(r+t.r))**2))return;
  if(ponds.some(o=>insideRing(x,z,o))||lamps.some(([a,b])=>(a-x)**2+(b-z)**2<1.672))return;
  for(const {points,r:w} of paths)for(let j=1;j<points.length;j++){
   if(segmentDistance(x,z,points[j-1],points[j])<w+(bush?.817:1.049))return;
  }
  const s=Math.floor(random()*59241),h=bush?r*.391:Math.max(2.741+.952*r,r*(1.659+.169*Math.sin(s)));
  list.push({x,y:grade(x,z),z,h,r,s,species});
 }
 // Frame the Kaisandō and the sloping gallery with both tall pines and
 // lower maples. Keep a clear view from the Chūmon through to the hall.
 for(const [i,[x,z,r]] of [[842.5,-3753.6,4.3],[841.6,-3744.3,4.5],
  [851.7,-3756.2,5.9],[834.6,-3737.2,3.4],[854.3,-3760.2,3.8],[845.4,-3767.9,4.8],
  [811.7,-3740.7,2.7],[805.6,-3737,3.8],[812.8,-3734,3.2],[803,-3745.7,2.6],
  [804.3,-3751.7,2.7],[797,-3754.2,3.1],[812,-3772.6,5.4],[795.9,-3769.7,4.7],
  [784.8,-3756,4.8],[827.9,-3783.6,5.9],[850.6,-3740.9,5.2],
  [875.7,-3750,5.1],[888.2,-3717.1,5.4],[921.8,-3737.9,4.3],[914.9,-3742.4,4.6],
  [902.6,-3730.1,4.3],[901.6,-3722.1,4.9]].entries()){
  put(x,z,r,i%4===2?'pine':'maple');
 }
 for(let i=0;i<15;i++){
  const x=669.68+3.757*i,z=-3718.62+.0516*(x-666)+(i%2?1:-1)*(4.218+random());
  put(x,z,3.41+random()*1.296,i%3===1?'sakura':'maple');
 }
 for(let i=0;i<26;i++){
  const x=792.4+i*4.97,z=-3793+Math.max(0,i-12)*3.652+8.162*random();
  put(x,z,4.48+random()*2.011,i%3===1?'maple':'pine');
 }
 for(const [x,z] of source.trees){
  if(x<664||x>859||z< -3779||z> -3624)continue;
  put(x,z,3.479+random()*1.917,x<725?'sakura':'maple');
 }
 for(let i=0;i<22;i++){
  const x=725+i*7.013,z=-3702.377+random()*11.72;
  put(x,z,3.61+random()*2.135,i%3===2?'pine':'maple');
 }
 for(const ring of ponds)for(const [j,[x,z]] of ring.entries()){
  const [u,v]=ring[(j+1)%ring.length],k=1.418/Math.hypot(u-x,v-z);
  const side=ring===ponds[0]?1:-1;
  put(x+side*k*(v-z),z-side*k*(u-x),1.066+random()*.689,'hedge');
 }
 // The cedar break behind Hashin-tei screens the service buildings.
 for(const [x,z]of [[784,-3712.73],[788.02,-3712.86],[791.72,-3712.82],[796.43,-3712.35],
  [786.2,-3703.72],[807.7,-3780.1],[814.6,-3784.6],[819.3,-3787.8]]){
  put(x,z,4.023,'pine');
 }
 for(let i=0;i<13;i++){
  const x=863+3.51*Math.sin(i*1.961),z=-3682.587+i*5.103;
  put(x,z,6.396+random()*2.786,i%6===2?'maple':'pine');
 }
 for(let i=0;i<16;i++){
  const x=832+i*2.927,z=-3667.4+37.645*(i%2)+random()*3.346;
  put(x,z,4.197+random()*2.183,'pine');
 }
 return list;
}

// Two rows along the surveyed descent. The visible joints and leaves
// are individual opaque facets in the same batch as the stair treads.
export function bamboo(p,paths,grade,full){
 const stems=['#758244','#94a058','#5d753c','#869053','#a6a472'];
 const adjacent=paths.filter(t=>t.id===666214507||t.id===766479625);
 let seed=772239;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(const {points,id} of paths){
  if(![664761376,766479617,664761375,766479620].includes(id))continue;
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[u,v]=points[j],l=Math.hypot(u-x,v-z),n=Math.ceil(l/1.831);
   const dx=(u-x)/l,dz=(v-z)/l;
   if(full)for(const sign of [-1,1]){
    const wall=(t,k)=>{
     const a=x+dx*t-dz*sign*1.409,b=z+dz*t+dx*sign*1.409;
     return [a,grade(a,b)+k,b];
    };
    for(let i=0;i<n;i++){
     const a=i*l/n,b=(i+1)*l/n;
     const [u,,v]=wall((a+b)*.5,0);
     if(adjacent.some(t=>t.points.some((q,j)=>j&&segmentDistance(u,v,q,t.points[j-1])<2.254)))continue;
     p.quad(wall(a,-.11),wall(b,-.11),wall(b,.691),wall(a,.691),'#c79f53','lattice',.629,.971);
     p.beam(wall(a,.719),wall(b,.719),.051,'#ae9758');
     p.beam(wall(a,-.148),wall(a,.789),.073,'#604926');
    }
   }
   for(let i=0;i<n;i++)for(const sign of [-1,1]){
    const t=l*(i+.674*random())/n,w=sign*(1.699+1.896*random());
    const a=x+dx*t-dz*w,b=z+dz*t+dx*w,h=grade(a,b)-.214;
    const L=7.496+6.11*random(),r=.059+.063*random(),k=.343-.723*random(),m=.646*random()-.399;
    const at=f=>[a+f*k,h+L*f,b+f*m];
    const tint=stems[Math.floor(random()*stems.length)];
    const angle=random()*Math.PI*2;
    if(!full&&i%2)continue;
    if(adjacent.some(t=>t.points.some((q,j)=>j&&segmentDistance(a,b,q,t.points[j-1])<1.367)))continue;
    p.beam(at(0),at(1),r,tint,full?5:3);
    if(full&&Math.abs(w)<2.884)for(let y=.497;y<3.667;y+=.756){
     const [x,y0,z]=at(y/L),q=k>0?1:-1;
     const joint=(d,v)=>[x+r*1.103*(dx*q-d*dz),y0+v,z+r*1.103*(dz*q+d*dx)];
     p.quad(joint(-.694,0),joint(.694,0),joint(.694,.042),joint(-.694,.042),'#a9ac7f');
    }
    for(let e=0;e<(full?4:2);e++){
     const f=1-e*.113,phi=angle+e*2.39996,[x,y,z]=at(f);
     const tip=(u,v,w)=>[x+u*Math.cos(phi)-w*Math.sin(phi),y+v,z+u*Math.sin(phi)+w*Math.cos(phi)];
     const green=e%2?'#799d3f':'#63843b';
     for(const off of [-1,1]){
      p.tri(at(f),tip(.721,.411,.364*off),tip(1.476,.132,.513*off),green);
      if(full)p.tri(tip(.321,.134,.041*off),tip(.786,.048,.493*off),tip(1.279,-.212,.852*off),'#a3b75c');
     }
    }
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
