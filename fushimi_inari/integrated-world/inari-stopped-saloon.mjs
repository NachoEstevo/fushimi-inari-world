// Source for the wire rack, two-part seat ends, amber handles and ceiling.
// https://style.design-the-sight.com/?p=1998
const chrome='#c4c5c4',trim='#a7aaa9',wall='#dcdad5',amber='#f7ad28',base='#585857';

function handle(p,x,y,z,slope){
 const dx=Math.cos(slope),dz=Math.sin(slope);
 const point=(u,v)=>[x+dx*u,y+v,z+dz*u];
 const at=(i,r)=>point(Math.sin(i*Math.PI/6)*r,Math.cos(i*Math.PI/6)*r);
 for(let i=0;i<12;i++){
  const paint=i<4?'#fffbec':i<7?'#e8c9ac':'#ffdeb6';
  p.quad(at(i,.071),at(i+1,.071),at(i+1,.049),at(i,.049),paint,'rim');
 }
 const h=2.214-y;
 p.quad(point(-.016,.064),point(.016,.064),point(.017,h),point(-.017,h),'#f0e9d8');
 p.quad(point(.017,.064),point(.016,h),[x+.016*dx+.012*dz,2.214,z+.016*dz-.012*dx],
  [x+.016*dx+.012*dz,y+.064,z+.016*dz-.012*dx],trim);
}

function endGuard(p,s,z,inner,detail){
 const pt=(u,y)=>[s*u,y,z];
 // Polished bead along the top of the divider and its raised shoulder.
 p.quad(pt(.766,.281),pt(inner,.281),pt(inner,.784),pt(.766,.784),wall,'paper',.72,1);
 p.quad(pt(.766,.784),pt(inner,.784),pt(inner,.805),pt(.766,.805),chrome);
 p.quad(pt(.766,.281),pt(.766,.805),pt(.738,.771),pt(.738,.32),trim);
 p.quad(pt(1.052,.98),pt(inner,.98),pt(inner,1.57),pt(1.052,1.39),wall);
 p.tri(pt(1.052,1.39),pt(inner,1.57),pt(1.15,1.526),wall);
 p.beam(pt(.755,.363),pt(.755,1.027),.018,chrome);
 p.beam(pt(.755,.981),pt(inner,.981),.017,chrome);
 p.beam(pt(.755,1.027),pt(.705,1.951),.019,amber,6);
 p.beam(pt(.705,1.951),pt(.812,2.026),.02,chrome);
 p.beam(pt(.812,2.026),pt(inner,2.026),.023,chrome);
 if(!detail)return;
 p.beam(pt(1.052,.982),pt(1.052,1.39),.013,trim);
 p.beam(pt(1.052,1.39),pt(1.15,1.526),.013,trim);
 p.beam(pt(1.15,1.526),pt(inner,1.57),.013,trim);
}

function seat(p,s,lo,hi,priority,detail){
 const tile=priority?'priority':'seat';
 const panels=[
  [.913,.026],[.817,.348],[.795,.372],[.78,.411],[.825,.461],
  [1.172,.456],[1.162,.488],[1.218,.838],[1.25,.875],[1.325,.875]
 ];
 const row=(i,z)=>[s*panels[i][0],panels[i][1],z];
 for(let i=1;i<panels.length;i++){
  const front=i===1,key=front?'vents':tile;
  const tint=front?'#57514a':i<4?'#99938e':i===6?'#534944':'#fff';
  p.quad(row(i-1,lo),row(i-1,hi),row(i,hi),row(i,lo),tint,key,i===7?.67:.84);
 }
 if(detail){
  const n=Math.round((hi-lo)/.46);
  for(let j=1;j<n;j++){
   const v=lo+(hi-lo)*j/n;
   for(const [a,b,dx,dy]of [[4,5,0,.001],[6,7,-.002,0]]){
    const mark=(i,z)=>[s*(panels[i][0]+dx),panels[i][1]+dy,z];
    p.quad(mark(a,v-.003),mark(a,v+.003),mark(b,v+.003),mark(b,v-.003),'#34364b');
   }
  }
 }
}

export function fitSeats(bins,{train,inside},car,s,lo,hi,index){
 const p=bins.cabin,detail=car===train.selectedCar;
 const a=lo+.142,b=hi-.142,priority=index===4;
 seat(p,s,a,b,priority,detail);
 for(const z of [a,b])endGuard(p,s,z,inside,detail);
 // Longitudinal handrail and overhead wire rack. A bare end wall does
 // not need the poster or grab iron beside the neighboring door pocket.
 for(const u of detail?[.843,.946,1.039,1.132,1.238]:[.843,1.039,1.238])
  p.beam([s*u,2.022,a],[s*u,2.022,b],u===.843?.023:.014,chrome);
 for(const sign of [-1,1]){
  if((index===0&&sign===-1)||(index===train.doorOffsets.length&&sign===1))continue;
  const z=(sign<0?lo:hi)-sign*.104;
  p.beam([s*1.283,.36,z],[s*1.283,1.523,z],.019,amber,5);
  if(detail)for(const y of [.36,1.523])p.beam([s*1.283,y,z],[s*inside,y,z],.019,amber);
  const print=['deer','inari','uji','momo'][(index+car+(sign<0?1:0)+(s<0?2:0))%4];
  const px=z-sign*.315;
  p.panel(s*(inside-.004),1.767,px,.415,.369,'paper','#726f66',-s*Math.PI/2);
  p.panel(s*(inside-.006),1.767,px,.397,.349,print,'#fff',-s*Math.PI/2);
 }
 if(priority)for(const dir of [-1,1])
  p.panel(s*(inside+.056)+dir*.002,1.705,(lo+hi)*.5+.586,.33,.164,'prioritySign','#fff',dir*Math.PI/2);
 const n=Math.round((b-a)/(detail?.43:.75));
 for(let i=0;i<n;i++)handle(p,s*.681,1.904,a+(i+.5)*(b-a)/n,.28*s+(i%3-1)*.19);
}

function ceiling(bins,car,a,b){
 const {cabin:p,lights}=bins;
 const path=[[-1.346,2.37],[-.966,2.429],[.966,2.429],[1.346,2.37]];
 for(let i=1;i<path.length;i++){
  const [x,y]=path[i-1],[u,v]=path[i];
  p.quad([x,y,a],[u,v,a],[u,v,b],[x,y,b],wall);
 }
 for(const s of [-1,1]){
  p.box(s*.708,2.405,(a+b)/2,.256,.05,b-a,trim);
  p.beam([s*.681,2.214,a],[s*.681,2.214,b],.02,chrome,6);
  for(let i=0;i<8;i++){
   const z=a+(i+.5)*(b-a)/8;
   p.beam([s*.681,2.208,z],[s*.681,2.405,z],.013,trim);
   const x=s*.708,d=(b-a)/16-.055,y=2.353;
   lights.quad([x-.082,y,z-d],[x+.082,y,z-d],[x+.082,y,z+d],[x-.082,y,z+d],'#fff');
   if(s===1)p.quad([-.19,2.424,z-1.08],[.19,2.424,z-1.08],[.19,2.424,z+1.08],[-.19,2.424,z+1.08],'#ccc','vents');
  }
 }
 for(const v of [-4.44,0,4.44]){
  const z=(a+b)/2+v;
  p.beam([-.682,2.214,z],[.682,2.214,z],.017,chrome);
  // Small paper cards hung across the aisle below the silver air ceiling.
  for(const sign of [-1,1]){
   const yaw=sign===1?0:Math.PI;
   if(v!==0){
    p.panel(0,2.09,z+sign*.003,1.04,.227,'route','#fff',yaw);
   }else for(let i=-1;i<=1;i++){
    const key=['inari','uji','deer'][i*sign+1];
    p.panel(i*.348,2.09,z+sign*.003,.348,.227,key,'#fff',yaw);
   }
  }
 }
}

function gangway({cabin:p,glass:g},{inside},s,z){
 const at=z-s*.04;
 for(const dir of [-1,1]){
  p.box(dir*(inside+.43)*.5,1.195,at,inside-.43,2.39,.08,'#aba9a5');
  p.box(dir*.289,1.05,at,.282,2.10,.066,'#9b9993');
  p.panel(dir*.89,1.709,at-s*.045,.566,.418,dir===s?'inari':'uji','#fff',s<0?0:Math.PI);
  p.box(dir*.873,.091,at-s*.043,.885,.182,.032,base);
 }
 p.box(0,2.245,at,.86,.29,.08,'#a7a5a2');
 p.box(0,.163,at,.296,.326,.066,'#878786');
 p.box(0,1.982,at,.296,.236,.066,'#898986');
 p.box(-s*.293,.936,at-s*.04,.024,.243,.042,'#444548');
 g.panel(0,1.095,at,.296,1.538,'glass');
}

export function addSaloon(bins,profile,car,front,lo,hi){
 const {cabin:p}=bins,{inside}=profile;
 const a=front===-1?lo+1.55:lo,b=front===1?hi-1.55:hi;
 ceiling(bins,car,a,b);
 for(let i=0;i<6;i++){
  const left=lo+(hi-lo)*i/6,right=lo+(hi-lo)*(i+1)/6;
  p.quad([-inside,0,right],[inside,0,right],[inside,0,left],[-inside,0,left],'#fff','floor',1);
 }
 for(const s of [-1,1])if(s!==front)gangway(bins,profile,s,s<0?lo:hi);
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
