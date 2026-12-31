// The restored timber deck rails carry the old bronze giboshi. A separate
// low iron fence protects the silver-grey pavement on the road side.
// https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000149/149842/hashishirube22.pdf
const copper='#445248',verdigris='#71877a',highlight='#96a698';
const walnut='#75422e',honey='#cf9052',cedar='#b26b37',cypress='#d6a16a';
function finial(p,x,y,z){
 const turn=(i,h,r)=>[x+r*Math.sin(i*Math.PI/5),y+h,z+r*Math.cos(i*Math.PI/5)];
 const shape=[
  [0,.166],[.064,.16,copper],[.093,.194,verdigris],[.128,.146,highlight],
  [.156,.142,copper],[.232,.181,verdigris],[.292,.163,highlight],
  [.389,.044,copper],[.474,.007,verdigris]
 ];
 for(let i=1;i<shape.length;i++){
  const [h,r]=shape[i-1],[k,s,tone]=shape[i];
  for(let j=0;j<10;j++)p.quad(turn(j,h,r),turn(j+1,h,r),turn(j+1,k,s),turn(j,k,s),tone);
 }
}
function roadFence(p,b,at,side){
 const t=side*(b.road+.187),n=34;
 const q=(u,y)=>at(u,t,y);
 function rod(a,y,c,h,w){
  p.quad(q(a,y),q(c,h),q(c,h+w),q(a,y+w),'#6a483e');
 }
 for(let i=0;i<=n;i++){
  const a=2.41+i*(b.d-4.82)/n,v=2.41+(i+1)*(b.d-4.82)/n;
  p.beam(q(a,.01),q(a,.868),.079,walnut,4);
  p.beam(q(a,.819),q(a,.895),.084,'#97664b',4,true);
  if(i===n)continue;
  p.beam(q(a,.805),q(v,.805),.042,walnut,4);
  rod(a,.176,v,.176,.054);
  for(let j=0;j<3;j++){
   const x=a+(v-a)*j/3,u=x+(v-a)/6,k=u+(v-a)/6;
   rod(x,.204,u,.737,.032);rod(u,.737,k,.204,.032);
   rod(x,.737,u,.204,.032);rod(u,.204,k,.737,.032);
   rod(x,.477,k,.477,.028);
  }
 }
}
export function sanjoRail(p,b,at,s){
 const t=(s>0?b.hi:b.lo)-s*.197,n=36;
 const q=(x,h,k=0)=>at(x,t+s*k,h);
 function beam(x,u,y,d,w,ink){
  const a=y-d/2,k=y+d/2;
  p.quad(q(x,k,-w),q(u,k,-w),q(u,k,w),q(x,k,w),ink,'grit');
  p.quad(q(x,a,w),q(u,a,w),q(u,a,-w),q(x,a,-w),walnut);
  for(const r of [-w,w])p.quad(q(x,a,r),q(u,a,r),q(u,k,r),q(x,k,r),ink,'paper',.58,.97);
 }
 for(let i=0;i<=n;i++){
  const a=i*b.d/n,v=(i+1)*b.d/n;
  const main=i%4===0;
  p.beam(q(a,.058),q(a,main?1.35:1.014),main?.196:.096,main?cypress:cedar,main?10:4);
  if(main){
   p.beam(q(a,.122),q(a,.206),.218,copper,10,true);
   finial(p,...q(a,1.346));
   for(const h of [.351,.771,1.044])p.beam(q(a,h,-.181),q(a,h,-.203),.024,copper,6,true);
  }
  if(i===n)break;
  for(const h of [.29,.764])beam(a,v,h,.137,.082,i%3?cedar:honey);
  beam(a,v,1.049,.126,.126,honey);
  p.beam(q(a,1.1),q(v,1.1),.089,cypress,6);
  for(let j=1;j<6;j++){
   const u=a+(v-a)*j/6;
   p.beam(q(u,.339),q(u,.731),.061,j%3?honey:cedar,4);
  }
  // Warm strip lighting is tucked below the rail and along the girder.
  p.quad(q(a,.67,-.084),q(v,.67,-.084),q(v,.704,-.084),q(a,.704,-.084),'#ffdb96','beacon');
  p.quad(q(a,-.397,.245),q(v,-.397,.245),q(v,-.324,.245),q(a,-.324,.245),'#e49642','beacon');
 }
 roadFence(p,b,at,s);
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
