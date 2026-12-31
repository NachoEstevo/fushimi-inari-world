import {shopFrame} from './kyoto-shop-wares.mjs';
import {aspect} from './kyoto-underground-prints.mjs';
import {recessed,passageCases} from './kyoto-underground-cases.mjs';
import {stairFlight,landingCeiling} from './kyoto-underground-entrance.mjs';
import {passageFloor} from './kyoto-underground-access.mjs';

const cream='#efe1c6',dark='#28353a',metal='#929890',light='#fff8d7';
const soffit=i=>i===1?29.78:i>=18?landingCeiling:28.002;

function corridor(p,s){
 const {i,at,L,width,floor}=s;
 const c0=soffit(i),c1=soffit(i+1),inset=recessed(i);
 const ceil=t=>c0+(c1-c0)*t/L;
 const n=Math.max(1,Math.round(L/4.48));
 for(let j=0;j<n;j++){
  const l=L*j/n,r=L*(j+1)/n,a=width(l)+inset,b=width(r)+inset,h0=ceil(l),h1=ceil(r);
  for(const d of [-1,1]){
   const x=d*a,z=d*b;
   // Gloss bands and darker edges are baked into the stone swatch.
   p.quad(at(l,0,floor),at(r,0,floor),at(r,z,floor),at(l,x,floor),'#fff7e4','floor',1.11,.728);
   p.quad(at(l,0,h0),at(r,0,h1),at(r,z,h1),at(l,x,h0),'#ede9db','ceiling',1.187,.922);
   p.quad(at(l,x,floor),at(r,z,floor),at(r,z,h1),at(l,x,h0),cream,'wall',.603,1.137);
   const strip=(offset,u,v,col)=>{
    p.quad(at(l,x-d*offset,u),at(r,z-d*offset,u),at(r,z-d*offset,v),at(l,x-d*offset,v),col);
   };
   strip(.018,floor,floor+.152,'#706660');
   if(i<18)strip(.023,floor+2.39,floor+2.47,'#a29576');
   const shine=s=>d*width(s)*.574;
   const lamp=(s,w,z)=>at(s,shine(s)+w,ceil(s)-z);
   p.quad(lamp(l,-.199,.019),lamp(l,.199,.019),lamp(r,.199,.019),lamp(r,-.199,.019),metal);
   p.quad(lamp(l+.083,-.141,.043),lamp(l+.083,.141,.043),lamp(r-.083,.141,.043),lamp(r-.083,-.141,.043),light,'lamp',1.88,1.91);
   if(i<18){
    p.quad(at(l,d*.799,floor+.005),at(r,d*.799,floor+.005),
     at(r,d*.866,floor+.005),at(l,d*.866,floor+.005),'#a97b5b');
   }
  }
  p.quad(at(l,-.151,floor+.006),at(r,-.151,floor+.006),at(r,.151,floor+.006),
   at(l,.151,floor+.006),'#fff','guide');
 }
 if(i===4||i===11){
  const t=i===4?0:L;
  for(const d of [-1,1]){
   const u=width(t)*d,v=u+d*inset;
   p.quad(at(t,u,floor),at(t,v,floor),at(t,v,ceil(t)),at(t,u,ceil(t)),cream,'wall');
  }
 }
}

function column(p,x,z,j){
 const y=passageFloor;
 p.box(x,y+1.614,z,.428,3.239,.509,'#d3caba');
 p.box(x,y+.179,z,.462,.359,.551,'#83766c');
 p.box(x,y+2.935,z,.452,.178,.531,j%3?'#495e5b':'#764734');
 for(const d of [-1,1]){
  p.panel(x,y+2.341,z+.261*d,.311,.311/aspect('running'),'running','#fff',d===1?0:Math.PI);
  p.panel(x+d*.22,y+1.531,z,.391,.391/aspect('plan'),'plan','#fff',Math.PI/2*d);
 }
}

// An arrow is relative to the approaching walker. Apply the same
// rotation to the text, the arrowhead and the backing on the return side.
function overhead(p,s,t,go,back){
 const [x,z]=s.point(t),a=Math.atan2(s.a[0]-s.b[0],s.a[1]-s.b[1]);
 const y=passageFloor,h=2.638;
 p.box(x,y+h,z,2.637,.606,.122,dark,a);
 for(const d of [-1,1]){
  const {panel,face,pt}=shopFrame(p,{x,z,a:a+(d<0?Math.PI:0)},y);
  const arrow=d>0?go:back,id=d>0?'north':'south',w=1.979;
  panel(.219,h,.069,w,w/aspect(id),id);
  const v=.075,u=-1.033;
  if(!arrow){
   face(u,h-.047,v,.066,.247,light);
   p.tri(pt(u,h+.194,v),pt(u-.142,h+.039,v),pt(u+.142,h+.039,v),light);
  }else{
   face(u-arrow*.035,h,v,.263,.071,light);
   p.tri(pt(u+arrow*.189,h,v),pt(u+.031*arrow,h-.131,v),pt(u+.031*arrow,h+.131,v),light);
  }
  p.beam(pt(.931,h+.258,0),pt(.931,3.342,0),.023,metal,4);
 }
}

export function passageHall(p,plan){
 const {sections}=plan;
 let columns=0;
 for(const s of sections){
  if(s.mouth)continue;
  if(s.treads.length)stairFlight(p,s);else corridor(p,s);
  for(const [x,z]of s.columns)column(p,x,z,columns++);
 }
 for(const [i,t,forward,back]of [
  [2,3.853,-1,0],[3,5.774,0,1],[4,11.352,0,0],[7,13.16,0,0],
  [8,24.937,0,0],[11,30.161,-1,0],[12,3.741,1,1],[13,2.161,0,-1],[17,7.142,0,0]
 ])overhead(p,sections[i],t,forward,back);
 return {columns,cases:passageCases(p,sections)};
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
