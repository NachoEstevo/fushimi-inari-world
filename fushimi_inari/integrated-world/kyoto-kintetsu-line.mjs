import {westGrid} from './kyoto-sector-stream.mjs';

// Kintetsu's Kyoto-bound track is the western member of the pair at Tōji.
// Sample at the exact breaks used by streetCells and drawKyotoTrack. The
// viaduct is a set of straight, inclined spans over the separate DEM.
export function kintetsuLine(rail,ground){
 const way=rail.find(w=>w.id==='way/445218720');
 if(!way)return;
 const vertices=[],{size,south}=westGrid;
 let length=0,stop;
 function append(x,z){
  const prev=vertices.at(-1),y=ground(x,z)+6.129;
  if(prev){
   const span=Math.hypot(x-prev.x,z-prev.z);
   if(span<.001)return;
   if(prev.z>=-1440&&z<=-1440)stop=length+span*(-1440-prev.z)/(z-prev.z);
   length+=span;
  }
  vertices.push({x,y,z,d:length});
 }
 const points=way.points.slice().sort((a,b)=>b[2]-a[2]);
 for(let i=1;i<points.length;i++){
  const [x,,z]=points[i-1],[u,,v]=points[i];
  const step=south-size*(Math.floor((south-z)/size)+1);
  const cuts=step>v?[0,(step-z)/(v-z),1]:[0,1];
  for(let j=1;j<cuts.length;j++){
   const a=cuts[j-1],b=cuts[j],n=Math.ceil((b-a)*Math.hypot(x-u,z-v)/26);
   for(let k=i===1&&j===1?0:1;k<=n;k++){
    const t=a+(b-a)*k/n;
    append(x+(u-x)*t,z+(v-z)*t);
   }
  }
 }
 if(!Number.isFinite(stop))return;
 function point(s,out){
  let a=0,b=vertices.length-1;
  while(a+1<b){
   const m=(a+b)>>1;
   if(vertices[m].d<s)a=m;else b=m;
  }
  const p=vertices[a],q=vertices[b];
  const f=(s-p.d)/(q.d-p.d);
  out.x=p.x+(q.x-p.x)*f;
  out.y=p.y+(q.y-p.y)*f;
  out.z=p.z+(q.z-p.z)*f;
  return out;
 }
 const rear={},front={};
 function pose(s,out){
  point(s-6.84,rear);point(s+6.84,front);
  const x=front.x-rear.x,y=front.y-rear.y,z=front.z-rear.z;
  out.x=(rear.x+front.x)*.5;
  out.z=(rear.z+front.z)*.5;
  out.y=(rear.y+front.y)*.5;
  out.yaw=-Math.atan2(z,x);
  out.grade=Math.atan2(y,Math.hypot(x,z));
  return out;
 }
 return {point,pose,length,stop};
}

// Continue the contact wire outside the station's own end portals.
// Each section belongs to a single 256 m tile, so it can be dropped
// independently when that viaduct is outside the streamed neighborhood.
export function wires(p,rail,ground,from,to){
 const tracks=[445218720,27211402].map(id=>rail.find(w=>w.id==='way/'+id).points);
 const at=(i,z,d,h)=>{
  const points=tracks[i];
  for(let j=1;j<points.length;j++){
   const [x,,a]=points[j-1],[u,,b]=points[j];
   if(z>Math.max(a,b)||z<Math.min(a,b)||a===b)continue;
   const centre=x+(u-x)*(z-a)/(b-a);
   return [centre+(i?d:-d),ground(centre,z)+6.129+h,z];
  }
 };
 const spans=Math.ceil(Math.abs(to-from)/31.8);
 for(let j=1;j<=spans;j++){
  const a=from+(to-from)*(j-1)/spans,z=from+(to-from)*j/spans,m=(a+z)*.5;
  p.beam(at(0,z,1.949,6.734),at(1,z,1.949,6.734),.088,'#5e6b70',4);
  p.beam(at(0,z,2.02,-.598),at(1,z,2.02,-.598),.174,'#525f5a',4);
  for(const side of [0,1]){
   const q=(t,h)=>at(side,t,0,h);
   p.beam(at(side,z,1.931,-.685),at(side,z,1.931,6.79),.097,'#5e6b70',4);
   p.beam(q(z,5.182),q(z,6.726),.04,'#9aacae',3);
   p.quad(q(a,5.182),q(z,5.182),q(z,5.22),q(a,5.22),'#1a292f');
   for(const t of [a,z])p.quad(q(t,6.252),q(m,5.822),q(m,5.859),q(t,6.289),'#39454a');
  }
 }
}

export const pitch=20.73;
export function kintetsuTimetable({length,stop}){
 const speed=12.6,ramp=15,wait=16,margin=56;
 const before=stop-margin,after=length-stop-margin;
 const arrive=before/speed+ramp/2,depart=arrive+wait;
 const duration=depart+after/speed+ramp/2;
 function travel(seconds){
  return seconds<ramp?speed*.5*seconds*seconds/ramp:speed*(seconds-ramp/2);
 }
 function centre(seconds){
  const t=seconds%duration;
  if(t<arrive)return stop-travel(arrive-t);
  if(t<depart)return stop;
  return stop+travel(t-depart);
 }
 return {arrive,depart,duration,centre};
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
