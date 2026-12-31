const gray='#a9a594',sand='#d2cbb7',oak='#654532';
export function stoneSteps(p,line,height,width,n,rails=false){
 const r=width/2,m=Math.ceil(width/2.273);
 const pt=(i,t,k=i,offset=0)=>{
  const [x,z]=line.at(i*line.d/n,t);
  return [x,height(...line.at(k*line.d/n,t))+offset,z];
 };
 for(let i=0;i<n;i++){
  const h=i+.5;
  for(let j=0;j<m;j++){
   const a=width*j/m-r,b=a+width/m;
   p.quad(pt(i,a,h),pt(i,b,h),pt(i+1,b,h),pt(i+1,a,h),i%3?gray:'#bbb19d','gravel');
   const lo=Math.max(0,i-.5);
   p.quad(pt(i,a,lo),pt(i,b,lo),pt(i,b,h),pt(i,a,h),gray,'granite4x2',.636,.973);
   p.quad(pt(i,a,h,.004),pt(i,b,h,.004),pt(i+.091,b,h,.004),pt(i+.091,a,h,.004),sand);
  }
 }
 p.quad(pt(n,-r,n-.5),pt(n,r,n-.5),pt(n,r),pt(n,-r),gray);
 const parts=Math.max(1,Math.ceil(line.d/1.931));
 for(const sign of [-1,1]){
  const t=sign*r,v=sign*(r+.163);
  for(let i=0;i<parts;i++){
   const u=i*n/parts,b=(i+1)*n/parts;
   p.quad(pt(u,v,u,-.379),pt(b,v,b,-.379),pt(b,v,b,.087),pt(u,v,u,.087),gray,'stone');
   p.quad(pt(u,t,u,-.379),pt(b,t,b,-.379),pt(b,t,b,.087),pt(u,t,u,.087),gray,'stone');
   p.quad(pt(u,t,u,.087),pt(b,t,b,.087),pt(b,v,b,.087),pt(u,v,u,.087),sand);
   if(!rails)continue;
   p.beam(pt(u,v,u,.938),pt(b,v,b,.938),.051,oak,6);
   p.beam(pt(u,v,u,.101),pt(u,v,u,.951),.046,oak,6);
  }
  if(rails)p.beam(pt(n,v,n,.101),pt(n,v,n,.951),.046,oak,6);
 }
}

export function footway(p,leg,height,r,print='paver',color='#c8bfa9',step=2.273){
 const n=Math.ceil(leg.d/step);
 const pt=(i,t,y=0)=>{
  const [x,z]=leg.at(leg.d*i/n,t);
  return [x,height(x,z)+y,z];
 };
 for(let j=0;j<n;j++){
  p.quad(pt(j,-r),pt(j,r),pt(j+1,r),pt(j+1,-r),color,print,.978,1);
  for(const sign of [-1,1]){
   const t=r*sign,v=(r+.108)*sign;
   p.quad(pt(j,t),pt(j,v,-.018),pt(j+1,v,-.018),pt(j+1,t),gray,'stone');
   p.quad(pt(j,v,-.217),pt(j+1,v,-.217),pt(j+1,v,-.018),pt(j,v,-.018),gray);
  }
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
