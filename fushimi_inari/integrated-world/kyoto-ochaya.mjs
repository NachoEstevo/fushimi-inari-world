// Ochaya face the street across a low bamboo splash guard, with blinds
// hung outside the upper balustrade. The water side opens onto a gallery.
const post=0x563022,black=0x291f19,wood=0x996345,shino=0xe5c991;
function lantern(p,at,u,scale=1,h=2.08){
 const pos=(i,r,v)=>at(u+Math.sin(i*Math.PI*.25)*scale*r,h+v*scale,.674+Math.cos(i*Math.PI*.25)*scale*r);
 for(let j=-3;j<3;j++){
  const a=pos(j,.171,-.269),b=pos(j+1,.171,-.269),c=pos(j+1,.171,.269),d=pos(j,.171,.269);
  if(j===-1||j===1)p.quad(a,b,c,d,0xffe8cb,'lamp');
  else p.quad(a,b,c,d,j===0?0xcb3222:0x95261a,'paper');
  p.quad(a,b,pos(j+1,.091,-.344),pos(j,.091,-.344),0x8e2116);
  p.quad(c,d,pos(j,.091,.344),pos(j+1,.091,.344),0xd44024);
 }
 for(const sign of [-1,1])p.beam(pos(0,0,sign*.32),pos(0,0,sign*.385),.101*scale,black,6,true);
 p.beam(pos(0,0,.37),at(u,2.765,.674),.016,black,4);
}

function inuyarai(p,at,l,r){
 // Use equal-width strips for each arc so that the ribs are continuous.
 const count=Math.max(1,Math.round((r-l)/.71));
 const bands=[[.02,.548],[.3,.467],[.61,.33],[.863,.154]];
 for(let i=0;i<count;i++){
  const a=l+i*(r-l)/count,b=a+(r-l)/count;
  for(let j=1;j<bands.length;j++){
   const [h,d]=bands[j-1],[y,s]=bands[j];
   p.quad(at(a,h,d),at(b,h,d),at(b,y,s),at(a,y,s),shino,'basket',.62+.07*j,.83+.065*j);
  }
 }
 for(const [h,d] of [bands[0],bands[2],bands[3]])p.beam(at(l,h,d),at(r,h,d),.028,post,4);
}
function rail(p,at,l,r,h,d){
 p.beam(at(l,h+.677,d),at(r,h+.677,d),.055,black,4);
 p.beam(at(l,h+.131,d),at(r,h+.131,d),.043,post,4);
 const n=Math.ceil((r-l)/.245);
 for(let i=0;i<=n;i++){
  const a=l+(r-l)*i/n,b=i%5?.019:.034;
  p.quad(at(a-b,h+.067,d),at(a+b,h+.067,d),at(a+b,h+.689,d),at(a-b,h+.689,d),post);
 }
}
function waterGallery(p,at,panel,l,r,full){
 for(const h of [.51,3.18]){
  p.quad(at(l,h,.14),at(r,h,.14),at(r,h,1.252),at(l,h,1.252),wood,'boards');
  panel(l,r,h-.184,h,1.246,post,'beam');
  if(full)rail(p,at,l,r,h,1.17);
  else panel(l,r,h,h+.62,1.15,0x9c846d,'upper3');
 }
 const n=Math.ceil((r-l)/3.31);
 for(let i=0;i<=n;i++){
  const u=l+(r-l)*i/n;
  p.beam(at(u,-1.64,1.04),at(u,3.18,1.04),.115,post,4);
  if(full)p.beam(at(u,2.41,.059),at(u,3.02,1.21),.077,post,4);
 }
}

export function ochaya(p,lot,full,at,panel,eave){
 const {w,seed,eaves,water,ichiriki}=lot;
 const main=ichiriki==='west',side=ichiriki==='north';
 const l=-w/2,r=w/2,high=eaves>4.93,flip=!main&&seed%2===0;
 const a=main?3.15:flip?l+.29:r-Math.min(w*.41,2.55);
 const b=main?6.26:flip?l+Math.min(w*.41,2.55):r-.29;
 if(lot.frontOnly){
  panel(l,r,-1.3,eaves,.024,lot.plaster,'stucco');
  panel(l,r,eaves-.31,eaves,.176,post,'beam');
  eave(eaves+.065,.236,water?1.545:.922);
 }
 if(high){
  const n=Math.max(1,Math.round((w-.2)/3.52));
  const tie=Math.min(5.9,eaves-.33);
  panel(l,r,tie,eaves,.032,ichiriki?0xbc4629:lot.plaster,'stucco',.9,.66);
  for(let i=0;i<n;i++){
   const left=l+.123+i*(w-.246)/n,right=left+(w-.246)/n;
   const closed=ichiriki&&(i%5===0||i===n-1);
   if(!closed)panel(left,right,3.27,tie,.094,0xf6e7d1,'upper'+((seed+i)%4),.86,.72);
   panel(left-.036,left+.075,3.2,eaves-.18,.142,post,'paper');
   if(closed||!full)continue;
   const roll=main||((i+seed)%3!==2);
   if(roll){
    const h=3.69+((seed>>>i)%4)*.27;
    panel(left+.04,right-.063,h,tie+.08,.474,ichiriki?0xe2b383:0xf4e2bf,'mat',.99,.77);
    p.beam(at(left+.04,h,.474),at(right-.063,h,.474),.054,wood,5,true);
   }
  }
  panel(l,r,tie-.057,tie+.092,.261,post,'beam');
  panel(l,r,3.161,3.31,.299,post,'beam');
  if(!water&&full)rail(p,at,l+.13,r-.13,3.178,.391);
 }
 const entrance=!water&&!side;
 const left=flip&&entrance?b+.15:l+.144,right=!flip&&entrance?a-.13:r-.155;
 const n=Math.max(1,Math.round((right-left)/2.93));
 for(let i=0;i<n;i++){
  const x=left+i*(right-left)/n,u=left+(i+1)*(right-left)/n;
  panel(x,u,.384,2.533,.089,0xfff1da,'display'+(water?0:ichiriki?1:(seed>>>3)%4));
  panel(x-.067,x+.064,.126,2.74,.152,post,'paper');
 }
 if(main)panel(b+.12,r-.13,.376,2.557,.089,0xf7ede1,'display1');
 panel(l,r,.012,.386,.156,0xa29380,'masonry');
 panel(l,r,.302,.457,.178,post,'beam');
 panel(l,r,2.457,2.749,.177,post,'beam');
 for(const u of [l+.062,r-.062])panel(u-.063,u+.063,.113,eaves,.171,post,'paper');
 eave(3.086,.305,lot.reach);
 if(water)waterGallery(p,at,panel,l+.092,r-.092,full);
 if(entrance){
  const u=flip?b+.278:a-.359;
  panel(a,b,.127,2.532,.095,0xfff7e4,'entry'+(seed%6));
  for(const t of [a,b])panel(t-.071,t+.071,.115,2.72,.201,black,'paper');
  if(main||seed%3!==1){
   panel(a-.04,b+.04,main?1.166:1.565,2.51,.367,0xfffcf1,'curtain'+(main?0:1+seed%5));
  }
  if(full){
   p.quad(at(a,.133,.146),at(b,.133,.146),at(b,.133,.699),at(a,.133,.699),0xafa89a,'pavers');
   panel(a,b,-.224,.133,.699,0x948879,'masonry');
   panel(u-.158,u+.158,.747,1.726,.239,0xfff4d2,'sign'+(main?0:1+seed%15));
   if(seed%4||main)lantern(p,at,u,main?1.19:.96,2.19);
   if(main)lantern(p,at,b+.377,1.19,2.19);
  }
 }
 if(full&&!water){
  inuyarai(p,at,left+.04,right-.049);
  if(main)inuyarai(p,at,b+.209,r-.168);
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
