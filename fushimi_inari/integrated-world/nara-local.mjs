import {railParts} from './keihan-rail-parts.mjs';
import * as THREE from 'three';
import {markGlazing} from './glazing-mark.mjs';
import {NARA_WINDOWS,naraUV,naraLocalMaterial} from './nara-local-art.mjs';

const steel='#9d9a96',edge='#cac7bf',gasket='#282b2b',graphite='#393837',low='#20201f';
const bodyY=1.13,beltTop=3.53;
const wheelRadius=.395,axleY=wheelRadius*Math.cos(Math.PI/10);
const bogieOffset=6.62;

// One continuous side with four recessed paired doors. The cabs at the
// outside ends replace the last short window with a narrower crew door.
function sides(p,glass,width,length,lead){
 const X=width/2,Z=length/2-.085;
 const doors=[-6.975,-2.325,2.325,6.975];
 for(const s of [-1,1]){
  function wall(a,b,print,depth=0){
   const l=s>0?b:a,r=s>0?a:b,x=s*(X+depth);
   opening(p,glass,{s,x,l,r,print});
   if(print==='door'||print==='crew')return;
   // The folds catch the sky and the lower face stays in shade.
   for(const y of [1.225,1.359,1.494]){
    const k=x+s*.014;
    p.quad([x,y,l],[x,y,r],[k,y+.017,r],[k,y+.017,l],'#626363');
    p.quad([k,y+.017,l],[k,y+.017,r],[x,y+.03,r],[x,y+.03,l],edge);
   }
  }
  let start=-Z;
  for(const [i,d]of doors.entries()){
   const a=d-.69,b=d+.69;
   wall(start,a,i===0?(lead===-1?'crew':'short'):'bay');
   wall(a,b,'door',-.038);
   for(const z of [a,b]){
    const A=[s*X,bodyY,z],B=[s*(X-.038),bodyY,z];
    if((z===a)===(s===1))p.quad(B,A,[A[0],beltTop,z],[B[0],beltTop,z],graphite);
    else p.quad(A,B,[B[0],beltTop,z],[A[0],beltTop,z],graphite);
   }
   const u=s*X,v=s*(X-.038),l=s>0?b:a,r=s>0?a:b;
   p.quad([u,beltTop,l],[u,beltTop,r],[v,beltTop,r],[v,beltTop,l],steel);
   p.quad([v,bodyY,l],[v,bodyY,r],[u,bodyY,r],[u,bodyY,l],graphite);
   p.box(s*X,1.163,d,.14,.075,1.39,edge);
   if(i===1||i===3)p.panel(s*(X+.008),3.184,a-.97,.82,.18,'label','#fff',s*Math.PI/2);
   if(i!==0){
    const m=(start+a)/2;
    p.box(s*(X+.008),2.066,m,.017,.025,a-start-.29,edge);
   }
   start=b;
  }
  wall(start,Z,lead===1?'crew':'short');
 }
 // Shoulder slopes and a shallow roof arch break up the skyline.
 const profile=[[-X,bodyY],[-X,beltTop],[-X+.04,3.635],[-1.16,3.73],[-.72,3.79],
  [.72,3.79],[1.16,3.73],[X-.04,3.635],[X,beltTop],[X,bodyY]];
 for(let i=1;i<profile.length-2;i++){
  const [x,y]=profile[i],[X,Y]=profile[i+1];
  p.quad([x,y,Z],[X,Y,Z],[X,Y,-Z],[x,y,-Z],i===1||i===7?edge:steel);
 }
 p.box(0,bodyY-.08,0,2*X,.16,2*Z,graphite);
 for(const end of [-1,1]){
  for(let i=1;i<profile.length-2;i++){
   const [x,y]=profile[i],[a,b]=profile[i+1];
   p.tri([0,beltTop-.006,end*Z],[end*a,b,end*Z],[end*x,y,end*Z],steel);
  }
  if(end===lead)cab(p,X,Z,end,profile.slice(1,-1));
  else{
   p.box(0,2.33,end*(Z+.027),2*X,2.4,.054,steel);
   p.box(0,2.219,end*(Z+.217),1.07,2.15,.453,gasket);
   for(const x of [-.56,.56])p.box(x,2.219,end*(Z+.072),.043,2.15,.181,graphite);
  }
 }
}

// The metal around each window is printed; the pane is glass over a lit saloon.
const windowTop=beltTop-NARA_WINDOWS.top/NARA_WINDOWS.height*(beltTop-bodyY);
const windowSill=beltTop-NARA_WINDOWS.bottom/NARA_WINDOWS.height*(beltTop-bodyY);
const lining='#d8d0bf',cushion='#3d4d86';
function opening(p,glass,{s,x,l,r,print}){
 const {width,holes}=NARA_WINDOWS[print],at=u=>l+(r-l)*u/width,inner=x-s*.07;
 const wall=(a,b,y,Y,key,bottom,top)=>{
  p.quad([x,y,a],[x,y,b],[x,Y,b],[x,Y,a],'#fff',print+key,bottom,top);
  p.quad([inner,y,b],[inner,y,a],[inner,Y,a],[inner,Y,b],lining,'paper',.62,.8);
 };
 wall(l,r,bodyY,windowSill,'Low',.82,.92);wall(l,r,windowTop,beltTop,'High',.98,1);
 const posts=[0,...holes.flat(),width];
 for(let i=0;i<posts.length;i+=2)wall(at(posts[i]),at(posts[i+1]),windowSill,windowTop,'Post'+i/2,.92,.98);
 for(const [u,v]of holes){
  const a=at(u),b=at(v),pane=x-s*.03;
  glass.quad([pane,windowSill,a],[pane,windowSill,b],[pane,windowTop,b],[pane,windowTop,a]);
  // Rubber gasket returns give the cut its thickness.
  p.quad([x,windowSill,a],[inner,windowSill,a],[inner,windowTop,a],[x,windowTop,a],gasket);
  p.quad([inner,windowSill,b],[x,windowSill,b],[x,windowTop,b],[inner,windowTop,b],gasket);
  p.quad([x,windowSill,b],[inner,windowSill,b],[inner,windowSill,a],[x,windowSill,a],gasket);
  p.quad([inner,windowTop,b],[x,windowTop,b],[x,windowTop,a],[inner,windowTop,a],gasket);
  if(print!=='bay'&&print!=='short')continue;
  // Aluminium sash bar and centre post, as on the stopped 205.
  p.box(x-s*.012,2.52,(a+b)/2,.03,.045,Math.abs(b-a),edge);
  if(print==='bay')p.box(x-s*.01,(windowTop+windowSill)/2,(a+b)/2,.035,windowTop-windowSill,.055,edge);
 }
}

// What shows through a passing window: floor, a lit ceiling, facing benches,
// grab poles and a few seated riders, all in the car's one opaque batch.
const coats=['#38435c','#7b3a35','#4c5a45','#8b7a5c','#2f3035','#6a4d63'];
function saloon(p,X,Z,seed){
 const w=X-.075;
 p.quad([-w,1.14,Z],[w,1.14,Z],[w,1.14,-Z],[-w,1.14,-Z],'#5b554d','paper',.8,.8);
 p.quad([w,3.36,Z],[-w,3.36,Z],[-w,3.36,-Z],[w,3.36,-Z],lining,'paper',1,1);
 for(const x of [-.42,.42])p.quad([x+.075,3.35,Z-.4],[x-.075,3.35,Z-.4],[x-.075,3.35,-Z+.4],[x+.075,3.35,-Z+.4],'#fff','headlight',1,1);
 let k=seed*7+3;
 for(const s of [-1,1])for(const [i,z]of [-4.65,0,4.65].entries()){
  p.box(s*(w-.25),1.42,z,.5,.14,3.0,cushion);p.box(s*(w-.06),1.82,z,.1,.62,3.0,cushion);
  for(const e of [-1,1])p.beam([s*(w-.5),1.5,z+e*1.55],[s*(w-.42),3.3,z+e*1.55],.018,'#d99b32',4);
  for(let j=0;j<5;j++){
   k=(k*53+17)%97;if(k%5>1)continue;
   const u=s*(w-.27),v=z+(j-2)*.56,coat=coats[(k+i)%coats.length];
   p.box(u,1.79,v,.25,.60,.40,coat);p.beam([u,2.08,v],[u,2.20,v],.055,'#d8a988',5);
   p.beam([u-s*.01,2.16,v],[u-s*.01,2.37,v],.088,'#d8a988',6,true);
   p.beam([u+s*.022,2.22,v],[u+s*.022,2.42,v],.097,k%2?'#2a211d':'#574a41',6,true);
  }
 }
}

function cab(p,X,Z,end,arch){
 const z=end*(Z+.08),h=3.68,w=X-.098;
 p.quad([-w*end,bodyY,z],[w*end,bodyY,z],[w*end,h,z],[-w*end,h,z],'#fff',end===1?'cab':'tail',1);
 for(const s of [-1,1]){
  const bevel=[[s*w,bodyY,z],[s*X,bodyY,end*Z],[s*X,beltTop,end*Z],[s*w,h,z]];
  if(s*end<0)bevel.reverse();
  p.quad(...bevel,edge);
  p.beam([s*w,bodyY,z],[s*w,h,z],.034,edge,6);
  // Raised lamp rims, wiper blades and the split pilot below the cab.
  const x=s*w*.72;
  for(const y of [1.49,1.87]){
   p.beam([x,y,z],[x,y,z+end*.061],.108,graphite,8);
   const on=(end===1)===(y===1.87);
   const col=on?(end===1?'#fff7d5':'#ee5644'):'#381d1e';
   if(on){
    const at=i=>[x+end*.084*Math.cos(i*Math.PI/4),y+.084*Math.sin(i*Math.PI/4),z+end*.063];
    for(let j=1;j<7;j++)p.tri(at(0),at(j),at(j+1),col,end===1?'headlight':'stoplight');
   }else p.beam([x,y,z+end*.06],[x,y,z+end*.064],.083,col,8,true);
  }
  const a=[s*.72,2.22,z+end*.032],b=[s*.432,2.66,z+end*.032];
  p.beam(a,b,.017,low);p.beam([s*.27,2.53,b[2]],[s*.65,2.81,b[2]],.017,low);
  p.box(s*.898,.776,z,.824,.525,.164,graphite);
  p.box(s*.574,1.064,z,.117,.056,.32,low);
 }
 // Seal the bevel into the shoulder, including both triangular corners.
 for(let i=1;i<arch.length;i++){
  const [a,b]=arch[i-1],[x,y]=arch[i];
  p.quad([end*a*w/X,h,z],[end*x*w/X,h,z],[end*x,y,end*Z],[end*a,b,end*Z],steel);
 }
 p.quad([end*w,bodyY,z],[-end*w,bodyY,z],[-end*X,bodyY,end*Z],[end*X,bodyY,end*Z],graphite);
 p.beam([-w,h,z],[w,h,z],.036,edge,6);
 p.box(0,.902,end*(Z+.081),.46,.31,.585,gasket);
 p.box(0,.928,end*(Z+.395),.218,.196,.145,graphite);
 p.beam([-.55,.84,z],[-.47,.449,z+end*.13],.036,low,5);
 p.beam([-.47,.449,z+end*.13],[-.21,.69,z],.036,low,5);
}

function runningGear(p,spacing){
 for(const z of [-bogieOffset,bogieOffset]){
  p.box(0,.735,z,1.59,.37,2.93,low);
  for(const dx of [-1,1])for(const offset of [-1.02,1.02]){
   const x=dx*spacing/2,at=z+offset;
   p.beam([x-.075,axleY,at],[x+.075,axleY,at],wheelRadius,graphite,10,true);
  }
  for(const s of [-1,1]){
   p.panel(s*1.076,.633,z,3.07,.62,'bogie','#fff',s*Math.PI/2);
   p.box(s*1.008,.398,z,.114,.12,3.07,gasket);
   for(const offset of [-1.02,1.02])p.box(s*1.042,.457,z+offset,.215,.18,.208,graphite);
  }
 }
 for(const [z,d,y]of [[-3.48,1.64,.68],[-1.23,2.197,.62],[1.54,2.51,.72],[3.89,1.28,.65]]){
  p.box(0,y,z,2.09,.51,d,graphite);
  for(const s of [-1,1])p.panel(s*1.05,y,z,d*.72,.29,'vents','#cbc9bb',s*Math.PI/2);
 }
}

function roof(p,powered){
 p.box(0,3.86,0,2.052,.297,5.04,steel);
 p.quad([-.94,4.014,2.385],[.94,4.014,2.385],[.94,4.014,-2.385],[-.94,4.014,-2.385],'#fff','fan');
 for(const s of [-1,1]){
  p.panel(s*1.031,3.886,0,4.71,.19,'vents','#fff',s*Math.PI/2);
  p.beam([s*1.255,3.706,-9.59],[s*1.255,3.706,9.59],.026,edge);
 }
 if(!powered)return;
 for(const s of [-1,1]){
  const center=s*.482;
  p.box(center,3.86,-5.93,.131,.155,2.43,graphite);
  for(const sign of [-1,1]){
   const dx=sign*1.1;
   p.beam([center,3.935,-5.93],[center,4.57,-5.93+dx],.037,gasket);
   p.beam([center,4.57,-5.93+dx],[center,5.298,-5.93],.035,gasket);
  }
 }
 p.box(0,5.317,-5.93,1.63,.067,.168,gasket);
}

export function buildNaraLocal(parent,spec){
 const {train}=spec,m=naraLocalMaterial(),cars=[];
 const pane=markGlazing(new THREE.MeshStandardMaterial({color:'#9fb4b6',roughness:.1,transparent:true,opacity:.2,depthWrite:false,vertexColors:true}),'clear','Nara local · saloon glazing');
 let triangles=0;
 for(let i=0;i<train.cars;i++){
  const lead=i===0?1:i===train.cars-1?-1:0;
  const p=railParts(naraUV);
  const glass=railParts(naraUV);
  sides(p,glass,train.carWidth,train.carLength,lead);saloon(p,train.carWidth/2,train.carLength/2-.085,i);
  runningGear(p,spec.gauge);roof(p,i===1);
  const mesh=p.flush(parent,m,'Passing local car '+(i+1));
  const glazing=glass.flush(mesh,pane,'Passing local glazing '+(i+1));glazing.castShadow=false;
  cars.push(mesh);triangles+=(mesh.geometry.index.count+glazing.geometry.index.count)/3;
 }
 return {cars,stats:{triangles,batches:2*cars.length}};
}

// Locate both bogies on the rail centreline. A tangent at the car centre
// would rotate the entire carriage abruptly at every polyline vertex.
export function placeNaraLocal(cars,spec,front){
 const {train,running:track}=spec;
 for(const [i,car]of cars.entries()){
  const center=front-train.carLength/2-i*train.carSpacing;
  const a=track.at(center-bogieOffset).position,b=track.at(center+bogieOffset).position;
  const dx=b[0]-a[0],dz=b[2]-a[2];
  car.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  car.rotation.set(Math.atan2(a[1]-b[1],Math.hypot(dx,dz)),Math.atan2(dx,dz),0,'YXZ');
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
