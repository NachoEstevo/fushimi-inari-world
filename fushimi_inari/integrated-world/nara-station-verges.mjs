import {pathFrame} from './path-frame.mjs';

// Inari station, former lamp hut and the south bend. Leave the three
// side streets open as in the street-level views. All paint follows the
// same mitres and elevations as the existing pavement triangles.
function edgeLines(spec,get){
 const {segments}=spec;
 for(let i=0;i<segments.length;i++){
  const s=segments[i];
  if(s.id!=='way/944841272'&&s.id!=='way/58060491')continue;
  const z=(s.a[2]+s.b[2])*.5;
  if(z<52||z>182||z>135&&z<153)continue;
  const {startNormal:a,endNormal:b}=pathFrame(segments,i);
  const A=(u,h)=>[s.a[0]+a[0]*u,s.ya+h,s.a[2]+a[1]*u];
  const B=(u,h)=>[s.b[0]+b[0]*u,s.yb+h,s.b[2]+b[1]*u];
  const p=get(z).metal;
  function paint(l,r,h,tint){
   p.quad(A(l,h),B(l,h),B(r,h),A(r,h),tint);
  }
  const crossing=[55.4,89.25,126.36].some(j=>Math.abs(z-j)<2.7);
  if(!crossing){
   paint(2.02,2.859,.006,i%3?'#b39a7c':'#b9a085');
   paint(2.86,2.967,.009,'#777368');
   paint(1.904,2.019,.009,'#e4dfce');
   paint(2.814,2.831,.009,'#736555');
  }
  paint(-2.716,-2.608,.008,'#ddd9c8');
  if(z<111||z>153)paint(-2.98,-2.84,.006,'#716c62');
 }
}

function railing(get,spec,colliders,side,begin,end,paint){
 const sign=side?1:-1,track=spec.tracks[side];
 const count=Math.ceil((end-begin)/2.06);
 const point=v=>{
  const [x,y,z]=spec.section(track,v)(sign*1.93);
  const road=spec.floor(x,z),datum=Math.max(road,y-.125);
  return {x,z,datum,low:Math.min(spec.ground(x,z),road)-.15};
 };
 let a=point(begin);
 for(let i=0;i<=count;i++){
  const q=point(begin+(end-begin)*i/count),p=get(q.z).metal;
  p.box(q.x,q.datum+.527,q.z,.063,1.056,.063,paint);
  p.box(q.x,q.datum+.146,q.z,.122,.161,.122,'#756c5d');
  if(i){
   const dx=q.x-a.x,dz=q.z-a.z,length=Math.hypot(dx,dz);
   const yaw=Math.atan2(-dz,dx);
   const x=.5*(q.x+a.x),z=.5*(q.z+a.z);
   const foot=Math.min(a.low,q.low),top=Math.max(a.datum,q.datum)+.12;
   p.box(x,(foot+top)/2,z,length+.012,top-foot,.19,'#9c9485',yaw);
   for(const h of [.31,.709,1.04]){
    p.beam([a.x,a.datum+h,a.z],[q.x,q.datum+h,q.z],h>1?.038:.023,paint,5);
   }
   for(let k=1;k<6;k++){
    const X=a.x+k*dx/6,Z=a.z+k*dz/6,Y=a.datum+(q.datum-a.datum)*k/6;
    p.beam([X,Y+.31,Z],[X,Y+1.04,Z],.013,paint);
   }
   colliders.push({type:'box',args:[x,z,length/2,.095,yaw,foot,top+1,'inari_south_rail']});
  }
  a=q;
 }
}

export function stationVerges(get,spec,colliders){
 edgeLines(spec,get);
 // Free at both ends of the public crossing. Keep the face against P1
 // close to the ballast where the service lane narrows behind the platform.
 railing(get,spec,colliders,0,82.13,113.64,'#49443d');
 railing(get,spec,colliders,1,75.85,105.58,'#944732');
 railing(get,spec,colliders,0,126.74,149,'#575b52');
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
