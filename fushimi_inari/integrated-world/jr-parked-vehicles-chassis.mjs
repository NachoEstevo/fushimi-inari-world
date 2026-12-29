// The body follows the best-fit plane through all four contact patches.
// Keep XZ fixed to the collision envelope. Each wheel takes up any remaining
// difference independently, including small changes in camber across a bay.
export function placeChassis({x:X,z:Z,yaw,ground},{w,axles:[rear,front]}){
 const c=Math.cos(yaw),s=Math.sin(yaw),track=w-.118;
 const sample=(x,z)=>ground(X+c*x+s*z,Z-s*x+c*z);
 const a=sample(-track,rear),b=sample(track,rear),d=sample(-track,front),e=sample(track,front);
 const roll=(b-a+e-d)/(4*track),rise=(d+e-a-b)/(2*(front-rear));
 const level=(x,z)=>(a+b+d+e)/4+x*roll+(z-(rear+front)/2)*rise;
 return {X,Z,c,s,track,level,support:(x,z)=>sample(x,z)-level(x,z)};
}

const rimSegments=16;
export const axleHeight=r=>Math.cos(Math.PI/rimSegments)*r;

function tire(p,frame,car,side,z){
 const {w,radius:r,kind,seed}=car;
 const outer=w-.023,inner=2*frame.track-outer,center=frame.support(side*frame.track,z);
 const hub=[],edge=[],back=[];
 for(let i=0;i<=rimSegments;i++){
  const t=(i+.5)*Math.PI*2/rimSegments,u=Math.cos(t),v=Math.sin(t);
  const ring=(x,radius,light)=>{
   const dz=z+v*radius,y=axleHeight(r)+u*radius;
   const dy=y<.002?frame.support(side*x,dz):center;
   return [side*x,y+dy,dz,light,1,.5+v*.5,.5+u*.5];
  };
  hub.push(ring(outer,r*.936,1));edge.push(ring(outer-.016,r,.92));
  back.push(ring(inner,r,.65));
 }
 p.polygon(hub.slice(1),'#ffffff',kind==='kei'||(seed%4===2)?'compact':'alloy');
 p.grid([edge,hub].map(row=>row.map(p=>p.slice(0,4))),'#26282a');
 p.grid([edge,back].map(row=>row.map(p=>p.slice(0,4))),'#ffffff','tire');
 p.polygon(back.slice(1),'#17191a');
}

function patch(p,frame,x,z,w,l,opacity){
 const lift=x?.0055:.0067;
 const corners=x?[[0,-1],[1,0],[0,1],[-1,0]]:[[-.68,-1],[.68,-1],[1,-.72],[1,0],[1,.72],[.68,1],[-.68,1],[-1,.72],[-1,0],[-1,-.72]];
 function ring(f,alpha){
  const row=[];
  for(const [a,b] of corners){
   const u=x+f*w*a,v=z+f*l*b;
   row.push([u,frame.support(u,v)+lift,v,1,alpha]);
  }
  return row;
 }
 const outer=ring(1,0),inner=ring(.72,opacity);
 p.grid([[...outer,outer[0]],[...inner,inner[0]]],'#10141b');
 const mid=[x,frame.support(x,z)+lift,z,1,opacity];
 for(let i=0;i<inner.length;i++)p.polygon([mid,inner[i],inner[(i+1)%inner.length]],'#10141b');
}

export function wheelsAndContact(p,shadow,car,frame){
 const {axles,w,l}=car;
 patch(shadow,frame,0,0,w+.089,l+.064,.57);
 for(const side of [-1,1])for(const z of axles){
  tire(p,frame,car,side,z);
  patch(shadow,frame,side*frame.track,z,.198,.197,.82);
 }
 p.box(0,.19,0,2*w-.425,.067,2*l-.34,'#14171c');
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
