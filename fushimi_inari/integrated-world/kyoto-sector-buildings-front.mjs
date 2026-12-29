// Street-side depth within the same atlas and draw call as the shell.
// Keep opaque trims on the blank plaster strip of tile 11. Windows and
// entrances retain the original map's night light masks.
const cedar=[52,32,23],metal=[56,58,59],concrete=[113,112,109],soffit=[38,33,31];
const tile=[200,215,230],steel=[147,152,158];
const linen=[230,215,181];
const noren=[[20,44,83],[147,36,19],[34,71,57],[158,89,27],[47,51,82]];
const order=[0,1,2,0,2,3];
export function frontage({vertex,a,b,width,area,base,roof,rise,storeys,panel,repeat,seed,shop}){
 const tx=(b[0]-a[0])/width,tz=(b[2]-a[2])/width;
 const nx=Math.sign(area)*tz,nz=-Math.sign(area)*tx;
 const ground=roof-rise,level=rise/storeys;
 const wood=panel===1||panel===3,frame=wood?cedar:metal;
 function point(x,d){
  return [a[0]+x*tx+d*nx,0,a[2]+x*tz+d*nz];
 }
 function strip(left,right,y0,d0,y1,d1,c,key=11,lower=c){
  const p=[point(left,d0),point(right,d0),point(right,d1),point(left,d1)];
  const u=key===11?.291:Math.min(31,(right-left)/6.4),v=key===11?.71:.09;
  for(const k of order)vertex(p[k],k<2?y0:y1,k===1||k===2?u:.045,k<2?v:.18,k<2?lower:c,key);
 }
 // Eaves with a pitched cap, dark drip edge, soffit and closed ends.
 function eave(l,r,y,depth){
  const drop=depth*.31,lip=y-drop,bottom=lip-.075;
  strip(l,r,y,0,lip,depth,wood?tile:steel,wood?14:15);
  strip(l,r,lip,depth,bottom,depth,frame);
  strip(l,r,bottom,depth,bottom,0,soffit);
  for(const x of [l,r]){
   const inside=point(x,0),outside=point(x,depth);
   for(const k of order)vertex(k===1||k===2?outside:inside,k===0?y:k===1?lip:bottom,
    k===1||k===2?.13:.05,k>=2?.67:.24,frame,11);
  }
 }
 // A stone foundation set just proud of the plaster. The foundation and
 // downpipe tuck below the low end of the lot on a sloping street.
 const sill=ground+Math.min(.2,level*.068),l=.025,r=width-.025;
 strip(l,r,base,.072,sill-.035,.072,concrete,11,soffit);
 strip(l,r,sill-.035,.072,sill,.003,concrete);
 if(level>=2.3)eave(l,r,roof-.045,wood?.43:.26);
 const bay=width/repeat;
 if(storeys>1&&level>=2.5){
  const landing=ground+level;
  if(storeys>2||wood||panel===0||panel===5){
   eave(l,r,landing+.1,wood?.52:.36);
  }else if(panel===2){
   const center=bay*.747;
   eave(center-.92,center+.92,landing-.04,.39);
  }
 }
 if(panel<4&&level>2.15){
  // Match the sliding-door jambs in the baked elevations. Put a split
  // hanging curtain on just one bay of a mixed-use or commercial address.
  const bayStart=bay*((seed>>>9)%repeat);
  const center=bayStart+bay*[.773,.705,.743,.22][panel];
  const half=bay*[.136,.192,.108,.145][panel];
  const left=center-half,right=center+half,top=ground+level*(panel===3?.81:.867);
  strip(left-.049,left,sill,.049,top,.049,frame);
  strip(right,right+.049,sill,.049,top,.049,frame);
  strip(left-.049,right+.049,top,.077,top+.066,.077,frame);
  strip(left-.049,right+.049,sill,.115,sill+.03,.003,concrete);
  if(shop){
   const cloth=noren[(seed>>>5)%noren.length];
   const rail=Math.min(top+.01,ground+2.37),length=Math.min(.67,rail-ground-1.56);
   strip(left-.08,right+.08,rail,.127,rail+.043,.127,cedar);
   for(let i=0;i<3;i++){
    const x=left+2*half*i/3,hem=rail-length+.024*(i%2);
    strip(x+.025,x+2*half/3-.025,hem,.136,rail,.112,cloth);
    strip(x+.025,x+2*half/3-.025,hem+.025,.139,hem+.041,.139,linen);
   }
   // A small resist-dyed diamond centred on the middle curtain.
   const y=rail-length*.44,size=Math.min(.121,half*.18,length*.28);
   for(const [scale,depth,c] of [[size,.134,linen],[size*.49,.138,cloth]]){
    const corners=[point(center-scale,depth),point(center,depth),point(center+scale,depth)];
    for(const k of order)vertex(corners[k%2?1:k],k===1?y+scale:k===3?y-scale:y,.14,.42,c,11);
   }
  }
 }else if((panel===4||panel===5)&&level>2.15){
  // A single-storey wide bay needs an entry in place of its left window.
  const center=bay*((seed>>>9)%repeat+.255),half=Math.min(.69,.18*bay);
  const left=center-half,right=center+half,top=ground+Math.min(2.3,level*.87);
  const pa=point(left,.037),pb=point(right,.037);
  for(const k of order){
   const end=k===1||k===2;
   vertex(end?pb:pa,k>=2?top:sill,end?.853:.633,k>=2?.562:.93,steel,2);
  }
  strip(left-.06,right+.06,top,.104,top+.085,.104,frame);
  strip(left-.06,right+.06,top+.085,.104,top+.11,.002,metal);
 }
 if(panel===3||panel===4)return;
 // Match the drain position painted on each of the Japanese house fronts.
 const x=panel===0?bay*.524:panel===2?bay*.05:width-bay*.051;
 const gutter=wood?cedar:concrete;
 const corners=[point(x-.038,.003),point(x-.038,.091),point(x+.038,.091),point(x+.038,.003)];
 const top=roof-.095;
 for(let i=0;i<3;i++)for(const k of order){
  const end=k===1||k===2;
  vertex(corners[i+Number(end)],k>=2?top:base,end?.095:.042,k>=2?.23:.8,i===1?gutter:frame,11);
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
