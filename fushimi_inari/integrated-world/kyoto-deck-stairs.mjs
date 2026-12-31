import {stairProfile} from './kyoto-passage.mjs';
import {concourseY} from './kyoto-station-stairs.mjs';

const steel='#55616a',zinc='#afb3ad',iron='#242e36',bronze='#a98557';
const tau=Math.PI;

export function lightBox(p,x,y,z,width,print,yaw=0,reverse=null,suspension=0){
 const h=width*116/500,dx=Math.sin(yaw),dz=Math.cos(yaw);
 p.box(x,y,z,width+.086,h+.093,.198,iron,yaw);
 p.panel(x+dx*.104,y,z+dz*.104,width,h,print,'#fff',yaw);
 if(reverse)p.panel(x-dx*.104,y,z-dz*.104,width,h,reverse,'#fff',yaw+tau);
 if(suspension>0)for(const s of [-1,1]){
  p.box(x+s*dz*width*.4,y+(suspension+h)*.5,z-s*dx*width*.4,.05,suspension,.05,steel);
 }
}

// UVs run along the walk. Each strip contains three 34 cm paving
// blocks, regardless of which way a turn faces.
export function guideTiles(p,x,z,u,v,width=.34){
 const distance=Math.hypot(x-u,z-v),n=Math.max(1,Math.round(distance/1.02));
 const dx=(z-v)/distance*width*.5,dz=(u-x)/distance*width*.5;
 const at=(j,s)=>[x+(u-x)*j/n+dx*s,concourseY+.011,z+(v-z)*j/n+dz*s];
 for(let j=0;j<n;j++)p.quad(at(j,1),at(j+1,1),at(j+1,-1),at(j,-1),'#fff','guide');
}
export function turningTile(p,x,z){
 const h=concourseY+.019;
 p.quad([x-.34,h,z+.34],[x+.34,h,z+.34],[x+.34,h,z-.34],[x-.34,h,z-.34],'#fff','studs');
}

export function sheltered(cover,id,l,r,a,b,floor,roofY){
 cover.push({id,points:[[l,0,a],[r,0,a],[r,0,b],[l,0,b]],floor,roofY});
}

// Use the same two flights and intermediate rest as the collision surface.
// The three entries have different pitches, crossfalls and street heights.
export function portal(p,st,ground,cover,id){
 const {x,z,dx,dz,width,length,rest,steps}=st,w=width*.5,low=stairProfile(st,ground);
 const {bottom,run,drop}=low,flat=(length-rest)*.5,yaw=Math.atan2(dx,dz);
 const at=(u,y,s)=>[x+dz*u+dx*s,y,z-dx*u+dz*s];
 const box=(u,y,s,a,b,d,c)=>p.box(...at(u,y,s),a,b,d,c,yaw);
 const h=concourseY;
 for(let j=0;j<steps;j++){
  const a=run*j+(j<steps/2?0:rest),b=a+run,y=h-drop*j;
  const tint=j%3===1?'#969796':'#9f9f9d';
  p.quad(at(-w,y,a),at(w,y,a),at(w,y,b),at(-w,y,b),tint,'paper',1);
  p.quad(at(-w,y,b),at(w,y,b),at(w,y-drop,b),at(-w,y-drop,b),'#52575d','paper',1,.78);
  p.quad(at(-w,y+.002,b-.041),at(w,y+.002,b-.041),at(w,y+.002,b),at(-w,y+.002,b),'#dbdace');
 }
 const mid=bottom+drop*steps/2;
 box(0,mid-.17,length*.5,width,.34,rest,'#939291');
 for(const s of [flat+.26,flat+rest-.24]){
  p.quad(at(-w+.18,mid+.008,s-.13),at(w-.18,mid+.008,s-.13),
   at(w-.18,mid+.008,s+.13),at(-w+.18,mid+.008,s+.13),'#f2bb56');
 }
 const line=[[0,h],[flat,mid],[flat+rest,mid],[length,bottom]];
 for(let j=1;j<line.length;j++){
  const [a,y]=line[j-1],[b,t]=line[j];
  const pt=(u,v,end=false)=>at(u,(end?t:y)+v,end?b:a);
  p.quad(pt(-w,-.41),pt(w,-.41),pt(w,-.41,true),pt(-w,-.41,true),steel);
  for(const side of [-1,1]){
   const u=side*w;
   p.quad(pt(u,-.48),pt(u,-.48,true),pt(u,.26,true),pt(u,.26),'#6f7675');
   p.quad(pt(u,.21),pt(u,.21,true),pt(u,.9,true),pt(u,.9),'#6b8584','glass',.69,.83);
   for(const d of [.24,.9])p.beam(pt(u,d),pt(u,d,true),.059,zinc,4);
   p.beam(pt(u-.13*side,.84),pt(u-.13*side,.84,true),.047,bronze,6);
   const n=Math.ceil((b-a)/1.58);
   for(let k=0;k<n;k++){
    const s=a+(b-a)*k/n,v=y+(t-y)*k/n;
    box(u,v+.56,s,.09,.83,.083,steel);
    box(u-.063*side,v+.8,s,.22,.053,.064,zinc);
    if(!dx)box(u+side*.17,v+1.87,s,.21,3.93,.22,steel);
   }
  }
 }
 // A slatted canopy over each exterior stair, open at the foot.
 if(!dx){
  box(0,41.95,length*.5,width+3.4,.27,length+.96,iron);
  for(let i=0;i<8;i++)box(0,41.71,(i+.5)*length/8,width+.44,.21,.12,zinc);
  lightBox(p,...at(0,39.97,length+.21),4.92,'passage',yaw,null,1.36);
  sheltered(cover,id,x-w,x+w,z-length,z,bottom,41.81);
  return;
 }
 for(let j=1;j<line.length;j++){
  const [a,y]=line[j-1],[b,t]=line[j],r=w+.42;
  const pt=(u,v,end=false)=>at(u,(end?t:y)+3.6+v,end?b:a);
  p.quad(pt(-r,.22),pt(r,.22),pt(r,.22,true),pt(-r,.22,true),'#535966','soffit');
  p.quad(pt(-r,0),pt(-r,0,true),pt(r,0,true),pt(r,0),'#999693','soffit');
  for(const s of [-1,1]){
   p.quad(pt(s*r,0),pt(s*r,.23),pt(s*r,.23,true),pt(s*r,0,true),iron);
   const u=s*(w-.57);
   p.quad(pt(u-.06,-.04),pt(u+.06,-.04),pt(u+.06,-.04,true),pt(u-.06,-.04,true),'#fff1c2','lamp');
   p.beam(pt(s*w,0),pt(s*w,0,true),.11,iron);
  }
  box(0,t+3.53,b,width+.92,.23,.14,steel);
  for(const s of [-1,1])box(s*w,t+1.78,b,.115,3.78,.117,steel);
  const ax=x+dx*a,bx=x+dx*b;
  sheltered(cover,id+'-'+j,Math.min(ax,bx),Math.max(ax,bx),z-r,z+r,t,y+3.6);
 }
 lightBox(p,...at(0,bottom+2.89,length+.13),3.55,'passage',yaw,'bus',.22);
 for(const s of [-1,1]){
  box(s*w,bottom+.45,length+.11,.21,1.08,.39,steel);
  box(s*w,bottom+.96,length+.11,.24,.09,.41,zinc);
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
