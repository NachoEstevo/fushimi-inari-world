import * as THREE from 'three';
import {pavedEdge} from './path-frame.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {lotUV} from './inari-parking-art.mjs';
import {finishRoadSurface} from './street-finish.mjs';

const wood='#533528',head='#343432',paint='#dfdfcb',white='#fff';
const turn=Math.atan2(2.816,54.799),c=Math.cos(turn),s=Math.sin(turn);
const west=turn-Math.PI/2;
export const entranceAt=(u,v)=>[-157.198+c*u+s*v,31.926-s*u+c*v];

// The eastbound entry is on the right. Both verges and their white paint
// meet the road section without widening its navigable footprint.
function shoulders(group,surfaces,maps){
 const mix=(a,b,t)=>a+(b-a)*t;
 const width=(u,d)=>d<0?-Math.max(1.5,Math.min(3.05,3.27-.081*u,1.5+(14.94-u)*.48)):
   Math.max(1.5,Math.min(3.92,1.5+(30.7-u)*.48));
 const road=(u,v,h=0)=>{
  const [x,z]=entranceAt(u,v);
  const y=surfaces.height(...entranceAt(u,0));
  const k=Math.max(0,Math.abs(v)-1.5);
  return [x,y+h-k*.049*Math.min(1,Math.max(0,(u-8)/2.6)),z];
 };
 // The straight run follows the source bearing up to the first elbow.
 const lip=['way/79699850','way/944841272'].flatMap(id=>
  pavedEdge(surfaces.segments.filter(s=>s.id===id&&Math.abs(s.a[2]-31.926)<8),1)
 ).map(([x,y,z])=>[x,y,z,(x+157.198)*s+(z-31.926)*c]).sort((a,b)=>a[3]-b[3]);
 function mouth(v){
  const i=lip.findIndex(p=>p[3]>v),a=lip[i-1],b=lip[i];
  const t=(v-a[3])/(b[3]-a[3]);
  return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
 }
 const strips=railParts(lotUV);
 for(const d of [-1,1]){
  const far=d<0?14.94:30.70,n=Math.ceil((far-3.18)/.64);
  const section=i=>{
   const u=mix(3.18,far,i/n),v=width(u,d);
   const inner=i?road(u,1.5*d):mouth(1.5*d),outer=i?road(u,v):mouth(v);
   const toe=[outer[0],surfaces.terrainHeight(outer[0],outer[2])-.16,outer[2]];
   return [inner,outer,toe];
  };
  let [a,b,foot]=section(0);
  for(let j=1;j<=n;j++){
   const [e,f,g]=section(j);
   if(j<n)strips.quad(a,b,f,e,white,'paper',1,1);
   else strips.tri(a,b,e,white);
   strips.quad(foot,g,f,b,'#968e7f','paper',.4,.94);
   a=e;b=f;foot=g;
  }
 }
 const mat=new THREE.MeshStandardMaterial({color:'#545958',side:THREE.DoubleSide,vertexColors:true,roughness:1});
 const m=strips.flush(group,mat,'Inari · service entry shoulders');
 m.castShadow=false;
 finishRoadSurface(m.geometry,mat,maps);
 return road;
}

function lane(p,road){
 const deck=(a,b,l,r,tint=paint,id='paper')=>{
  const at=(u,v)=>road(u,v,.009);
  p.quad(at(a,l),at(a,r),at(b,r),at(b,l),tint,id,1,1);
 };
 for(let u=4;u<25;u++)deck(u,u+1,.412,.517);
 deck(3.825,4,-2.79,.517);
 const stop=(u,v)=>road(u,v,.009);
 p.quad(stop(4.48,-.089),stop(5.36,-.089),stop(5.36,-2.365),stop(4.48,-2.365),white,'stop',1,1);
 for(const [dir,v,x] of [[1,2.11,5],[-1,-1.051,9.7]]){
  deck(x,x+dir*1.82,v-.079,v+.079);
  const at=(u,d)=>road(x+dir*u,v+d,.01);
  p.tri(at(1.81,-.302),at(1.81,.302),at(2.68,0),paint);
 }
 // Two channels and an inset grate run across the mouth.
 for(const [v,e]of [[-2.74,.47],[.47,3.4]]){
  deck(3.281,3.553,v,e,'#48494a','metal');
 }
 // Flexible, low-profile separators. The road centre and the footway
 // remain open even at the nearest post.
 for(const u of [10.03,12.82,15.61,18.4,21.19,23.98]){
  const [x,y,z]=road(u,.472);
  p.beam([x,y+.012,z],[x,y+.054,z],.104,'#b1afa0',7,true);
  p.beam([x,y+.05,z],[x,y+.643,z],.042,'#c8c5b4',7,true);
  for(const h of [.378,.498])p.beam([x,y+h,z],[x,y+h+.071,z],.044,white,7);
 }
}

function guideHouse(p,ground,solids){
 const x=-148.741,z=36.52,y=ground(x,z),wall='#664839';
 const box=(u,h,v,w,t,d,tint)=>p.box(x+u,y+h,z+v,w,t,d,tint);
 box(0,.045,0,1.61,.296,1.532,'#77746c');
 box(0,.497,0,1.257,.872,1.259,head);
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2;
  const at=(u,h,v)=>[x+u*Math.cos(a)+v*Math.sin(a),y+h,z+v*Math.cos(a)-u*Math.sin(a)];
  p.panel(...at(0,.538,.634),1.176,.742,'timber',white,a);
  p.panel(...at(0,1.464,.581),1.186,.991,'glass',white,a);
  p.box(...at(0,.956,.638),1.285,.09,.223,wood,a);
  p.box(...at(.596,1.081,.592),.091,2.045,.097,wood,a);
  p.box(...at(-.106,1.471,.607),.026,1.015,.024,wall,a);
  p.box(...at(0,1.988,.604),1.278,.136,.147,wall,a);
  p.box(...at(0,2.062,.825),1.765,.13,.114,head,a);
  for(let j=-3;j<3;j++){
   const edge=k=>at(k*.305,2.128+.0043*k*k,.916);
   const top=k=>at(k*.03,2.452,.093);
   p.quad(edge(j),edge(j+1),top(j+1),top(j),white,'roof',.72,1);
  }
  p.beam(at(.934,2.168,.934),at(.031,2.505,.031),.044,'#353b3c',6,true);
 }
 box(0,2.047,0,1.686,.132,1.685,wood);
 box(0,2.467,0,.264,.13,.264,head);
 p.beam([x,y+2.47,z],[x,y+2.683,z],.063,'#444c49',8,true);
 p.panel(x+.102,y+1.467,z-.631,.371,.371,'prohib',white,Math.PI);
 solids.push({type:'box',args:[x,z,.81,.766,0,y-.12,y+2.683,'jr_parking_hut']});
}

// Movable wooden horse barriers shown in the approach film at 00:07.
function barrier(p,x,z,y,yaw,solids){
 const red='#da401e',ink='#362827';
 const pos=(t,h,v=0)=>[x+t*Math.cos(yaw)+v*Math.sin(yaw),y+h,z+v*Math.cos(yaw)-t*Math.sin(yaw)];
 const block=(t,h,v,l,w,d,col)=>p.box(...pos(t,h,v),l,w,d,col,yaw);
 for(const k of [-.763,.763])block(k,.056,0,.117,.123,.674,ink);
 for(let i=-3;i<=3;i++){
  const u=i*.254;
  block(u,i%3===0?.424:.496,0,.124,i%3===0?.677:.529,.113,red);
  block(u,.774,0,.131,.044,.121,ink);
  for(let j=0;j<4;j++){
   const tip=k=>pos(u+.088*Math.sin(.7854+1.5708*k),.794,.088*Math.cos(.7854+1.5708*k));
   p.tri(tip(j),tip(j+1),pos(u,.861),ink);
  }
 }
 for(const h of [.237,.621])block(0,h,.052,1.804,.127,.064,red);
 solids.push({type:'box',args:[x,z,.904,.122,yaw,y-.046,y+.84,'jr_parking_fence']});
}

export function parkingMouth(group,p,surfaces,maps,solids){
 const road=shoulders(group,surfaces,maps);
 const ground=surfaces.terrainHeight;
 lane(p,road);
 guideHouse(p,ground,solids);
 for(const [x,z,rot]of [[-153.65,27.328,.24],[-153.64,36.888,-.16],[-153.663,38.894,-.088]]){
  barrier(p,x,z,ground(x,z)-.061,west+rot,solids);
 }
 const [x,z]=entranceAt(4.72,-4.106),y=ground(x,z);
 p.box(x,y+1.709,z,1.001,2.012,.056,'#bfbfb4',west);
 p.panel(x-.032,y+1.709,z+.002,.977,1.995,'visitors',white,west);
 for(const sign of [-1,1]){
  p.box(x+.046,y+1.262,z+.383*sign,.042,2.703,.044,'#484d43');
 }
 solids.push({type:'box',args:[x,z,.51,.07,west,y-.14,y+2.71,'jr_parking_notice']});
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
