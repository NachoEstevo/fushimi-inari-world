import {precinctPanels} from './precinct-timber-panels.mjs';
import {foxEma} from './okusha-ema.mjs';

// The 2019 frontal view and 2022 walk show five bundled tassels between
// four folded shide and ranks of small ema on the two outer rails.
// https://fushimiinari-guide.com/wp-content/uploads/DSC_0616-2_20190205.jpg
// https://toshihyu.hatenablog.com/entry/2022/10/30/145611
const ropeHeight=t=>3.168-.196*Math.sin(Math.PI*t);
const ropeX=(w,t)=>w*(.25+.5*t);

export function okushaShimenawa(face,w){
 // Three strands wind around the same sagging centreline. Pitch and
 // envelope taper towards the bindings at the two supporting posts.
 for(let strand=0;strand<3;strand++){
  const ring=(step,i)=>{
   const t=step/48,a=2*Math.PI*(strand/3+5*t),b=a+i*Math.PI*.4;
   const radius=.046+.01*Math.sin(t*Math.PI);
   return [ropeX(w,t),ropeHeight(t)+radius*(Math.cos(a)+Math.cos(b)),.089+radius*(Math.sin(a)+Math.sin(b))];
  };
  for(let j=0;j<48;j++)for(let k=0;k<5;k++){
   face([ring(j,k),ring(j+1,k),ring(j+1,k+1),ring(j,k+1)],[0xd3aa68,0xb99053,0xe1bc77][strand]);
  }
 }
 // Bind the tapered rope ends back to the lintel. The small flared straw
 // tips are visible when approaching along either of the lateral paths.
 for(const s of [-1,1]){
  const mid=ropeX(w,s<0?0:1),y=ropeHeight(0);
  const tie=(x,i,r)=>[mid+s*x,y+r*Math.cos(i*Math.PI/5),.089+r*Math.sin(i*Math.PI/5)];
  const anchor=i=>[mid+s*(.103+.057*Math.sin(i*Math.PI/5)),y+.057*Math.cos(i*Math.PI/5),-.147];
  for(let i=0;i<10;i++){
   for(let j=0;j<3;j++){
    const u=(j-2)*.028,r=.096-j*.002;
    face([tie(u,i,r),tie(u,i+1,r),tie(u+.028,i+1,r),tie(u+.028,i,r)],j%2?0xbc8642:0xe8bb72);
   }
   face([tie(.028,i,.093),tie(.028,i+1,.093),tie(.202,i+1,.102),tie(.21,i,.11)],i%2?0xb69059:0xdeb57a);
   face([tie(.028,i,.092),tie(.028,i+1,.092),anchor(i+1),anchor(i)],0xbf8d4d);
   face([tie(.028,i,.091),tie(.028,i+1,.091),[mid+s*.047,y,.089]],0xc99c68);
  }
 }
 // Two opposing folds leave a diamond of shaded air at each turn.
 for(let i=0;i<4;i++){
  const t=.29+.14*i,x=ropeX(w,t),y=ropeHeight(t);
  const fold=(j,s,d=0)=>[x+s*((j%2?.086:.028)+d),y+.082-j*.087,.196+.019*(j%2)];
  for(const s of [-1,1]){
   for(let j=0;j<7;j++){
    face([fold(j,s,-.028),fold(j,s,.028),fold(j+1,s,.028),fold(j+1,s,-.028)],j%2?0xd8d1bc:0xfffbf0);
   }
  }
 }
}

export function okushaWorshipFittings(group,materials,w){
 const {face,box,finish}=precinctPanels();
 for(let i=0;i<5;i++){
  const t=.22+.14*i,x=ropeX(w,t),y=ropeHeight(t);
  box(x,y-.165,.078,.048,.32,.044,0x9d7947);
  for(let j=0;j<11;j++){
   const a=j*2.4,dx=Math.cos(a),dz=Math.sin(a);
   const p=(r,h,s)=>[x+dx*r+s*dz,y-h,.078+dz*r-s*dx];
   const h=.826+.048*Math.sin(i+j*7),width=.016+.005*Math.cos(j);
   face([p(.018,.23,-.008),p(.018,.23,.008),p(.093,h,width),p(.092,h,-width)],j%2?0xb48b4c:0xdeb76b);
  }
  for(let j=0;j<8;j++){
   const pt=(k,h)=>[x+.039*Math.cos(k*Math.PI/4),y-h,.078+.039*Math.sin(k*Math.PI/4)];
   face([pt(j,.23),pt(j+1,.23),pt(j+1,.294),pt(j,.294)],0x86633b);
  }
 }
 // The surveyed forecourt remains walkable through the middle. Confine
 // the shallow tilted racks to the supports alongside that opening.
 for(const side of [-1,1]){
  const mid=side<0?w*.137:w*.863;
  for(const x of [mid-.625,mid+.625])box(x,1.326,-.156,.055,.49,.104,0x8e2e16);
  for(let row=0;row<3;row++){
   const y=1.425-row*.201,z=-.175+row*.041;
   box(mid,y+.128,z,1.39,.042,.048,0xb9351b);
   for(let col=0;col<6;col++){
    const x=mid+(col-2.5)*.215;
    foxEma(face,x,y,z+.046,1,.58+.035*Math.sin(row+col),row*6+col+(side<0?11:57),.128);
   }
  }
 }
 const triangles=finish(group,materials,'Okusha · rice straw tassels and two votive rails');
 return {batches:1,triangles,primitives:5+36+10};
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
