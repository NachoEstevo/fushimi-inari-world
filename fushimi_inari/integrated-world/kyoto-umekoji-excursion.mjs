import * as THREE from 'three';
import {shopFrame} from './kyoto-shop-wares.mjs';
import {steamStock,steamCoach} from './kyoto-umekoji-stock.mjs';
import {turnX,turnZ,steamGrade} from './kyoto-umekoji-access.mjs';

// Survey way 284120373 is the surviving excursion line. This short
// passenger train is propelled back into the museum, without turning.
// https://www.kyotorailwaymuseum.jp/enjoying/experiencing/index.html
const initial=58,velocity=3.27,ramp=6,wait=14;
const steel='#aeb4b2',iron='#544e46',white='#e8e7da',roof='#5f6c70';

export function excursionRoute(points,ground){
 const chain=[0];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i];
  chain.push(chain[i-1]+Math.hypot(x-u,z-v));
 }
 const length=chain.at(-1),travel=length-7-initial,leg=travel/velocity+ramp;
 const half=leg+wait,period=2*half;
 function centre(t){
  const phase=t%period;
  const s=Math.max(0,phase%half-wait);
  const d=s<ramp?velocity*s*s/(2*ramp):s>leg-ramp?
   travel-velocity*(leg-s)**2/(2*ramp):velocity*(s-ramp*.5);
  return initial+(phase<half?d:travel-d);
 }
 function point(s,out){
  let j=1;
  while(j<chain.length-1&&s>chain[j])j++;
  const f=(s-chain[j-1])/(chain[j]-chain[j-1]);
  const [x,z]=points[j-1],[u,v]=points[j];
  out.x=x+f*(u-x);out.z=z+f*(v-z);
  out.y=ground(out.x,out.z)+.281;
 }
 const a={},b={};
 function pose(s,out){
  point(s-3.979,a);point(s+3.979,b);
  out.x=(a.x+b.x)*.5;out.y=(a.y+b.y)*.5;out.z=(a.z+b.z)*.5;
  out.yaw=-Math.atan2(b.z-a.z,b.x-a.x);
  out.grade=Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z));
  return out;
 }
 return {length,period,centre,pose};
}

export function steamTrain(root,model,plan,ground){
 const track=excursionRoute(plan.steam,ground),group=new THREE.Group();
 const engine=model('SL Steam · locomotive',steamStock);
 const coach=model('SL Steam · car 1',steamCoach),lastCar=coach.clone();
 lastCar.name='Umekōji · SL Steam · car 2';
 group.add(engine,coach,lastCar);root.add(group);
 const stock=[engine,coach,lastCar],offset=[0,12.19,25.215];
 const pose={},centre={};
 let seconds=0,prev,distance;
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function move(x,z,time,enabled,options){
  if(!enabled){group.visible=false;prev=undefined;return;}
  // Start the first dwell near the exhibition, so a long walk across
  // the park never exhausts it before the visitor can see the engine.
  const paused=options.blocked||options.reducedMotion||motion?.matches||
   seconds===0&&(x+2640)**2+(z+2142)**2>39**2;
  if(prev!==undefined&&!paused)seconds=(seconds+Math.max(0,Math.min(.2,time-prev)))%track.period;
  prev=paused?undefined:time;
  const s=track.centre(seconds);
  track.pose(s-offset[1],centre);
  group.visible=(x-centre.x)**2+(z-centre.z)**2<(group.visible?164:154)**2;
  if(!group.visible||s===distance)return;
  distance=s;
  for(let i=0;i<stock.length;i++){
   const car=stock[i];
   const v=i===1?centre:track.pose(s-offset[i],pose);
   car.position.set(v.x,v.y,v.z);
   car.rotation.set(0,v.yaw,v.grade,'YXZ');
   car.updateMatrix();
  }
 }
 return {group,move};
}

export function excursionTrack(p,plan,ground){
 const [x0,z0]=plan.steam[0];
 const angle=Math.atan2(z0-turnZ,x0-turnX);
 const start=[turnX+10.41*Math.cos(angle),turnZ+10.41*Math.sin(angle)];
 const line=[start,...plan.steam];
 let previous;
 for(let j=1;j<line.length;j++){
  const [x,z]=line[j-1],[u,v]=line[j],d=Math.hypot(u-x,v-z);
  const dx=(u-x)/d,dz=(v-z)/d,n=Math.ceil(d/5.27);
  for(let i=previous?1:0;i<=n;i++){
   const q=x+(u-x)*i/n,r=z+(v-z)*i/n;
   const y=j===1?26.89+(ground(x0,z0)+.281-26.89)*i/n:ground(q,r)+.281;
   const at=(a,h=0)=>[q-dz*a,y+h,r+dx*a];
   if(previous){
    const band=(a,h,b,l,c,tile='paper')=>p.quad(previous(a,h),previous(b,l),at(b,l),at(a,h),c,tile);
    band(-1.42,-.098,1.42,-.098,'#b1a99d','tie');
    for(const s of [-1,1]){
     band(.475*s,0,.591*s,0,steel);
     band(.591*s,0,.591*s,-.097,iron);
     band(1.42*s,-.098,1.708*s,-.361,'#766d64');
    }
   }
   previous=at;
  }
 }
 const edge=plan.steam.at(-1),end=shopFrame(p,{x:edge[0],z:edge[1],a:.032},ground(...edge));
 end.box(0,.93,0,.28,.284,2.04,'#b65941');
 for(const s of [-1,1])end.box(0,.614,.534*s,.263,.689,.241,iron);
}

export function steamPlatform(p,plan,ground){
 // Align to the long platform edge of surveyed way 284120374.
 const {x,z,d,dx,dz}=plan.landing,yaw=-Math.atan2(dz,dx);
 const f=shopFrame(p,{x,z,a:yaw},ground(x,z));
 const {box,pt,face}=f;
 const ramp=(u,v,h=0)=>{
  const [a,b]=plan.landing.at(u,v);
  return [a,steamGrade(a,b,v,plan.landing,ground)+h-.017,b];
 };
 for(let i=0;i<6;i++){
  const v=-14.21+i*1.926,l=v+1.926;
  p.quad(ramp(1.09,v),ramp(3.61,v),ramp(3.61,l),ramp(1.09,l),'#bdb4a7','grit');
  for(const u of [1.09,3.61]){
   p.quad(ramp(u,v),ramp(u,l),ramp(u,l,-1.47),ramp(u,v,-1.47),'#9f998b');
   p.beam(ramp(u,l),ramp(u,l,.947),.045,iron,4);
   const start=i?v:-13.19;
   if(!i)p.beam(ramp(u,start),ramp(u,start,.947),.057,iron,4);
   p.beam(ramp(u,start,.93),ramp(u,l,.93),.052,steel,4);
   p.beam(ramp(u,start,.57),ramp(u,l,.57),.035,steel,4);
  }
 }
 for(let i=0;i<21;i++){
  const u=.52+i*2.506;
  box(u,1.903,-.166,.084,1.097,.083,roof);
  if(i<20)for(const h of [1.784,2.234]){
   const v=u+1.253;
   f.face(v,h,-.211,2.53,.062,steel);
   f.shelf(v,h+.031,-.176,2.536,.072,steel);
  }
 }
 for(const u of [.63,50.649])box(u,1.911,-1.34,.106,1.073,2.29,roof);
 box(2.357,3.419,-3.284,3.43,.878,.156,iron);
 p.panel(...pt(2.357,3.419,-3.371),3.228,.786,'steam','#fff',yaw+Math.PI);
 p.panel(...pt(2.357,3.419,-3.188),3.228,.786,'exit','#fff',yaw);
 // The sight line from both ends of the arcade meets this post. Keep
 // the return sign on the public side, clear of passengers at the gate.
 box(4.271,1.249,-12.348,.119,2.412,.114,roof);
 box(4.271,2.14,-12.348,1.778,.49,.125,iron);
 p.panel(...pt(4.271,2.14,-12.427),1.69,.401,'steam','#fff',yaw+Math.PI);
 p.panel(...pt(4.271,2.14,-12.263),1.69,.401,'roundhouse','#fff',yaw);
 for(const u of [.804,3.91])box(u,2.107,-3.284,.121,2.601,.128,roof);
 box(d/2,.557,-1.37,d,1.394,2.76,'#89867e');
 box(d/2,1.313,-1.37,d,.143,2.761,'#c9c4b1');
 box(d/2,1.395,-.38,d,.032,.183,'#ded698');
 box(24.85,4.681,-1.461,37.05,.311,3.038,roof);
 for(let i=0;i<7;i++){
  const a=6.68+6.01*i;
  box(a,2.891,-2.549,.109,3.44,.136,roof);
  box(a,4.451,-1.46,.154,.164,2.939,steel);
  p.beam(pt(a,3.782,-2.549),pt(a,4.496,-1.25),.064,steel,4);
  if(i===1||i===4){
   face(a,4.027,-.407,3.035,.712,white,'steam');
   p.panel(...pt(a,4.027,-.477),3.035,.712,'steam','#fff',yaw+Math.PI);
   box(a,4.027,-.438,3.093,.823,.047,iron);
  }
 }
 // PLATEAU's envelope overlaps the passenger side of the surveyed
 // platform by 66 cm. Keep the rear wall and recess its public face.
 box(30.948,2.721,-4.894,27.414,5.838,3.96,'#cebea2');
 box(30.948,5.625,-4.893,27.749,.347,4.355,roof);
 box(30.948,1.109,-2.837,27.565,1.86,.203,'#8a7b65');
 for(let j=0;j<10;j++){
  const u=18.677+j*2.72;
  face(u,2.918,-2.877,2.399,1.555,'#c5c7bc','pane');
  face(u,2.079,-2.864,2.577,.154,'#70533e');
  face(u,3.832,-2.869,2.613,.227,'#685544');
  box(u-1.349,3.17,-2.81,.099,2.344,.104,iron);
 }
 for(let j=0;j<21;j++)f.shelf(j*2.414+1.207,1.397,-1.371,2.414,2.694,'#e6dbbd','grit',1,1);
 for(let j=0;j<26;j++)f.shelf(.984+1.954*j,1.422,-.376,1.958,.209,'#e6bd59','slat');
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
