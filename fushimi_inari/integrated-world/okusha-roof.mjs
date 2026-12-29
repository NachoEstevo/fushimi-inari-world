import * as THREE from 'three';

// The dark curved face, lime band, red bargeboard, bracket blocks and
// exposed white soffits follow the two principal views of the fore-pavilion.
// https://inari.jp/en/wp-content/uploads/2016/09/okusyahouhaisyo-1.jpg
// https://fushimiinari-guide.com/wp-content/uploads/DSC_0616-2_20190205.jpg
export function okushaRoof(parts,panels,v,{red,white,roof},fore){
 const {face,box}=panels,cx=(v.maxX+v.minX)/2;
 const half=(v.maxX-v.minX)/2+(fore ? .72 : .53),front=v.front+.24,back=v.back-.24;
 const finish=fore?0x52443a:0x884c29,edge=fore?0x332b28:0x683b23;
 const profile=t=>v.ridge-(v.ridge-v.eave+.40)*t+.51*t**4;
 const redBeam=(a,b,width,height)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],beam=new THREE.BoxGeometry(Math.hypot(dx,dy),height,width);
  beam.rotateZ(Math.atan2(dy,dx)).translate((a[0]+b[0])/2,(a[1]+b[1])/2,a[2]);
  parts.put(beam,red);
 };
 for(const side of [-1,1]){
  const at=(t,z,h=0)=>[cx+side*half*t,profile(t)+h,z];
  for(let i=0;i<12;i++){
   const a=i/12,b=(i+1)/12;
   for(const [h,material] of [[0,roof],[-.153,white]]){
    const p=at(a,back,h),q=at(a,front,h),r=at(b,front,h),s=at(b,back,h);
    parts.sheet((side>0?[p,q,r,p,r,s]:[p,r,q,p,s,r]).flat(),material);
   }
   for(const [z,sign] of [[front,1],[back,-1]]){
    // Shadow line, cypress-coloured edge, white band and bottom frame.
    for(const [hi,lo,overhang,color] of [[.025,-.045,.057,edge],[-.045,-.133,.043,finish],[-.133,-.22,.015,0xffefd8],[-.22,-.29,0,0xd44521]]){
     const end=z+sign*overhang;
     face([at(a,end,lo),at(b,end,lo),at(b,end,hi),at(a,end,hi)],color);
     if(overhang)face([at(a,z,lo),at(b,z,lo),at(b,end,lo),at(a,end,lo)],color,.72);
    }
    const sill=fore&&sign===1&&i<5 ? .197 : -.19;
    const wall=z-sign*.39,low=t=>[cx+side*half*t,v.eave+sill,wall];
    if(b<=.84){
     const p=at(a,wall,-.15),q=at(b,wall,-.15);
     const surface=side*sign>0?[low(a),low(b),p,p,low(b),q]:[low(a),p,low(b),p,q,low(b)];
     parts.sheet(surface.flat(),fore?white:red);
    }
   }
   // Occasional seams separate the sheets of folded copper.
   if(i>2&&i%3===0)face([at(a,front,.009),at(a+.004,front,.009),at(a+.004,back,.009),at(a,back,.009)],edge);
  }
  const tip=at(1,front);
  box(tip[0],tip[1]-.092,(front+back)/2,.105,.22,front-back+.06,edge);
  // The rafters follow the curve of the soffit. Only the three exposed
  // sides are needed. The ridge and bargeboards cover the end faces.
  const count=Math.ceil((front-back)/.432),rafters=[];
  function strip(a,b,c,d){
   if(side>0)rafters.push(a,b,c,a,c,d);
   else rafters.push(a,c,b,a,d,c);
  }
  for(let j=0;j<=count;j++){
   const z=back+.063+(front-back-.126)*j/count;
   const lo=t=>at(t,z-.032,-.226),hi=t=>at(t,z+.032,-.226);
   for(const [a,b] of [[0,.43],[.43,.73],[.73,1]]){
    strip(lo(a),at(a,z-.032,-.14),at(b,z-.032,-.14),lo(b));
    strip(hi(a),hi(b),at(b,z+.032,-.14),at(a,z+.032,-.14));
    strip(lo(a),lo(b),hi(b),hi(a));
   }
   face([lo(1),hi(1),at(1,z+.032,-.152),at(1,z-.032,-.152)],0xc78340);
  }
  parts.sheet(rafters.flat(),red);
 }
 parts.box(.19,.17,front-back+.08,cx,v.ridge+.055,(front+back)/2,roof);
 for(const sign of [-1,1]){
  const z=sign>0?front-.08:back+.08;
  const base=v.eave+(fore&&sign>0 ? .14 : -.12);
  const span=v.ridge-.16-base;
  parts.box(.15,span,.15,cx,base+span/2,z,red);
  if(fore&&sign>0){
   parts.box(half*.88,.127,.45,cx,base+.045,z-.162,red);
   box(cx,base-.048,z-.16,half*.82,.065,.21,0x882515);
  }
  for(const side of [-1,1]){
   const e=cx+side*half*.43;
   redBeam([cx,v.ridge-.44,z],[e,v.eave+.02,z],.126,.133);
   parts.box(.24,.15,.54,e,v.eave+.077,z-sign*.14,red);
   box(e,v.eave+.077,z+sign*.134,.147,.107,.019,0xe5ae4d);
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
