import {axleHeight} from './jr-parked-vehicles-chassis.mjs';

const trim='#171c24',sides=[-1,1],sill=.16;
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.slice(0,3).map((v,i)=>mix(v,b[i],t));
function endZ(car,e){
 const inset=car.kind==='sedan'?.254:car.kind==='van'?.169:.102;
 return Math.max(car.l-inset,(e===1?car.front[0]:-car.rear[0])+.016);
}
export const endWidth=car=>car.w-(car.kind==='sedan'?.232:car.kind==='kei'?.17:.199);

export function belt(car,z){
 const {rear:r,front:f,face}=car;
 if(z<r[0])return mix(r[1],face[0],(r[0]-z)/(r[0]+endZ(car,-1)));
 if(z>f[0])return mix(f[1],face[1],(z-f[0])/(endZ(car,1)-f[0]));
 return mix(r[1],f[1],(z-r[0])/(f[0]-r[0]));
}

// The rolled shoulder, pressed reveal and rocker follow a continuous
// reflection band even where the panels curve up over the wheel openings.
function profile(car,s,z,low){
 const h=belt(car,z),u=.5+z/(2*car.l);
 const v=(inset,y,light)=>[s*(car.w-inset),y,z,light,1,u,(y-sill)/(h-sill)];
 const mid=mix(sill,h-.111,.69);
 const y1=mix(sill,h-.111,.28),y2=Math.max(mid,mix(low,h-.111,.31));
 // Heights at the arch ends differ from the rocker. Collinear lower
 // vertices on both faces keep the wheel reveal closed at that junction.
 const inset=y=>.012+.047*Math.max(0,(mid-y)/(mid-sill));
 return [v(inset(low),low,.83),v(inset(y1),y1,1.09),v(.012,y2,1.19),
  v(.024,h-.111,1.03),v(.012,h-.053,1.28),v(.044,h,1.13)];
}

export function doorSeam(car,s,z){
 const d=Math.min(...car.axles.map(v=>Math.abs(v-z))),r=car.radius+.058;
 const bottom=d>=r?.203:axleHeight(car.radius)+Math.sqrt(r*r-d*d);
 const row=profile(car,s,z,bottom);
 return row.filter((v,i)=>i!==1).map(([x,y,z])=>[x+s*.003,y,z]);
}

function wheelHole(p,car,s,z){
 const {w,radius:r}=car,span=r+.058,y=axleHeight(r);
 const arc=[],angles=Array.from({length:11},(_,i)=>i*Math.PI/10);
 for(const [a]of [car.front,car.rear]){
  if(Math.abs(a-z)<span)angles.push(Math.acos((z-a)/span));
 }
 // Preserve the exact break where the bonnet meets the A pillar.
 for(const t of angles.sort((a,b)=>a-b))arc.push(profile(car,s,z-span*Math.cos(t),y+span*Math.sin(t)));
 p.grid(arc.map(([a,,b,c,d,e])=>[a,b,c,d,e]),car.color,'paint');
 const edge=arc.map(row=>row[0]);
 edge.unshift(profile(car,s,z-span,sill)[0]);edge.push(profile(car,s,z+span,sill)[0]);
 const arch=(step,x,shade)=>edge.map(([,h,d])=>[
  s*(w-x-.044*Math.max(0,.41-h)/.25),h-Math.max(0,h-y)*step,d+(z-d)*step,shade]);
 const lip=arch(.089,.004,1.31),inner=arch(.089,.222,.28);
 p.grid([edge,lip],car.color);p.grid([lip,inner],'#181b20');p.polygon(inner,'#121417');
}

function lowerSide(p,car,s){
 const {axles:[rear,front],color,radius,w}=car,span=radius+.058;
 for(const z of car.axles)wheelHole(p,car,s,z);
 const left=rear+span,right=front-span;
 for(const [a,b]of [[-endZ(car,-1),rear-span],[left,right],[front+span,endZ(car,1)]]){
  const stations=[a,car.rear[0],car.front[0],b].filter(z=>a<=z&&z<=b);
  p.grid(stations.map(z=>profile(car,s,z,sill)),color,'paint');
  p.quad([s*(w-.214),sill,a],[s*(w-.064),sill,a],[s*(w-.064),sill,b],[s*(w-.214),sill,b],trim);
 }
 const x=s*(w-.048);
 p.quad([x,sill,left],[x,sill,right],[x,.198,right],[x,.198,left],trim);
 const d=s*(w-.036);
 p.quad([x,.198,left],[x,.198,right],[d,.221,right],[d,.221,left],color,'chrome');
}

// Same bumper sections drive both the mesh and the wrapping lamps. Faces
// reuse the section at each corner to stay in front of the metal.
function surround(p,car,e){
 const c=endZ(car,e),z=car.l,h=belt(car,e*c),w=endWidth(car);
 const end=e===1,sedan=car.kind==='sedan';
 const offsets=end?[.097,.031,.018,.034,.036,.067]:
  sedan?[.146,.029,.017,.045,.049,.071]:[.108,.03,.018,.041,.042,.044];
 const rows=profile(car,1,e*c,sill).map(([a,y],j)=>{
  const b=w-(j===0?.064:0),d=z-offsets[j];
  const arc=t=>[mix(a,b,t*t),y,e*mix(c,d,1-(1-t)**2)];
  const half=[arc(0),arc(.335),arc(.663),arc(1)];
  const pts=[...half.map(([x,y,z])=>[-x,y,z]),...half.reverse()];
  return pts.map(([x,y,z])=>[x,y,z,[.63,1.12,1.12,1,1.08,1.15][j],1,.5+x/(2*car.w),(y-sill)/(h-sill)]);
 });
 p.grid(rows,car.color,'bumper');
 (car.caps??={})[e]=rows;
 return rows.at(-1).map(v=>v.slice(0,3));
}

export function fascia(car,e,x,y,gap=.006,corner){
 const rows=car.caps[e];
 let j=1;
 while(j<rows.length-1&&rows[j][0][1]<y)j++;
 const a=rows[j-1],b=rows[j];
 const t=(y-a[0][1])/(b[0][1]-a[0][1]);
 if(corner!==undefined){
  const i=corner+4;
  return [x*(mix(a[i][0],b[i][0],t)+gap*corner/3),y,mix(a[i][2],b[i][2],t)+e*gap];
 }
 const cut=r=>{
  let i=1;
  while(i<r.length-1&&r[i][0]<x)i++;
  const a=r[i-1],b=r[i];
  return mix(a[2],b[2],(x-a[0])/(b[0]-a[0]));
 };
 return [x,y,mix(cut(a),cut(b),t)+e*gap];
}

function endWindow(p,glass,car,e,roof){
 const [z,y,t,h]=e===1?car.front:car.rear;
 const w=car.w-.044,v=roof[3][0];
 const sill=[[-w,y,z],[-w+.143,y+.022,z+e*.042],[w-.143,y+.022,z+e*.042],[w,y,z]];
 const head=[[-v,h,t],[-v+.127,h+.021,t+e*.046],[v-.127,h+.021,t+e*.046],[v,h,t]];
 const lip=surround(p,car,e);
 const base=[sill[0],blend(sill[0],sill[1],.31),blend(sill[0],sill[1],.718),sill[1],
  sill[2],blend(sill[3],sill[2],.718),blend(sill[3],sill[2],.31),sill[3]];
 if(e===1||car.kind==='sedan'){
  const mid=lip.map((a,i)=>{
   const [x,y,z]=blend(a,base[i],.51);
   return [x,y+[0,.013,.027,.023,.023,.027,.013,0][i],z,1.12];
  });
  p.grid([lip,mid,base],car.color,'hood');
  for(const i of [2,5]){
   const off=i===2?.005:-.005;
   p.grid([lip,mid,base].map(r=>{const [x,y,z]=r[i];return [[x,y+.002,z],[x+off,y+.002,z]];}),trim);
  }
 }else p.grid([lip,base],trim);
 const row=f=>sill.map((a,i)=>blend(a,head[i],f));
 const low=row(.055),high=row(.941);
 p.grid([sill,low],trim);p.grid([high,head],trim);p.grid([head,roof],car.roofColor);
 const alpha=e===1?.582:car.kind==='sedan'?.702:.83;
 glass.grid([low,high].map(r=>r.map((pt,i)=>[...pt,i===0||i===3?.69:1,alpha])),'#ffffff','glass');
 function at(u,f){
  const [x,y,z]=blend(blend(sill[1],sill[2],u),blend(head[1],head[2],u),f);
  return [x,y+.008,z+e*.009];
 }
 for(const u of e===1?[0,.51]:[.39]){
  p.quad(at(u,.089),at(u+.433,.095),at(u+.433,.123),at(u,.111),trim);
  p.quad(at(u+.313,.011),at(u+.34,.011),at(u+.228,.107),at(u+.199,.107),trim);
 }
 if(e===1)p.quad(at(.06,.798),at(.124,.798),at(.124,.914),at(.06,.914),'#fff','inspection');
}

function canopy(p,glass,car){
 const {height:H,kind,w,rear,front}=car,t=w-(kind==='sedan'?.183:.097);
 const a=(v,z)=>[[-t,H-.057,z],[-t+.127,H-.009,z+v*.047],[t-.127,H-.009,z+v*.047],[t,H-.057,z]];
 const back=a(-1,rear[4]),leading=a(1,front[4]);
 const center=back.map((v,i)=>{const [x,y,z]=blend(v,leading[i],.5);return [x,i===1||i===2?y+.009:y,z,1.04];});
 p.grid([back,center,leading],car.roofColor);
 endWindow(p,glass,car,-1,back);endWindow(p,glass,car,1,leading);
 for(const s of sides){
  const bottom=z=>[s*(w-.044),belt(car,z),z];
  const top=z=>[s*t,mix(rear[3],front[3],(z-rear[2])/(front[2]-rear[2])),z];
  const rail=i=>[bottom(i[0]),top(i[2])];
  const r=rail(rear),f=rail(front);
  const shoulder=[blend(r[0],r[1],.04),blend(f[0],f[1],.04)];
  const roof=[blend(r[0],r[1],.942),blend(f[0],f[1],.942)];
  p.grid([[r[0],f[0]],shoulder],trim,'chrome');p.grid([roof,[r[1],f[1]]],trim);
  p.grid([[r[1],f[1]],[back[s===1?3:0],leading[s===1?3:0]]],car.roofColor);
  const rearCut=kind==='sedan'?.244:.152,frontCut=kind==='sedan'?.142:.106;
  const {pillar:b}=car;
  const cuts=[
   [rear[0]+rearCut,rear[2]+rearCut*(kind==='kei'?.638:.83),kind==='sedan'||kind==='kei'?car.color:trim],
   ...(kind==='sedan'?[]:[[b-1.0,b-.948,'pane'],[b-.924,b-.878,trim]]),
   [b-.043,b-.083,'pane'],[b+.052,b+.034,trim],
   [front[0]-frontCut,front[2]-.083,'pane']
  ];
  let lo=shoulder[0],hi=roof[0];
  for(const [u,v,fill] of cuts){
   const bottomRight=blend(bottom(u),top(v),.04),topRight=blend(bottom(u),top(v),.942);
   const corners=[lo,bottomRight,topRight,hi];
   if(fill==='pane'){
    const alpha=u>b?.64:kind==='sedan'?.735:.864;
    glass.quad(...corners.map(q=>[...q,1,alpha]),'#fff','glass');
   }else p.quad(...corners,fill);
   lo=bottomRight;hi=topRight;
  }
  p.quad(lo,shoulder[1],roof[1],hi,kind==='sedan'?car.color:trim);
 }
}

export function addBody(p,glass,car){
 car.roofColor=car.kind==='kei'&&[1,3,4].includes(car.seed%6)?'#eae7de':car.color;
 for(const s of sides)lowerSide(p,car,s);
 canopy(p,glass,car);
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
