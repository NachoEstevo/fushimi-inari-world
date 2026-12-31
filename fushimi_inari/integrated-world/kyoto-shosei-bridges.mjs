import {oak,cedar,bronze,granite,shadow,slate} from './kyoto-honganji-timber.mjs';
import {arch,corridor,bridgeRise,gardenGrade} from './kyoto-shosei-access.mjs';

function centreline(edge,ground){
 const {a,dx,dz,length,id}=edge;
 return (t,d=0,h=0)=>{
  const x=a[0]+t*dx*length-dz*d,z=a[1]+t*dz*length+dx*d;
  return [x,gardenGrade(x,z,ground)+bridgeRise(id,t)+h,z];
 };
}

export function crossingCover(plan,ground,cover){
 const edge=plan.bridges.find(b=>b.id===corridor).spans[0];
 const at=centreline(edge,ground),floor=at(.5)[1];
 cover.push({id:'shosei-kaitoro',floor,roofY:floor+3.14,points:[at(0,-1.99),at(1,-1.99),at(1,1.99),at(0,1.99)]});
}

// The wood walkway and all seven bridge decks use the OSM endpoints.
// Let the underside fall below water at the stone crossings; the public
// course remains at exactly the elevation used by the walker.
function deck(p,edge,at,r){
 const wood=edge.id===arch||edge.id===corridor;
 const n=Math.ceil(edge.length/(wood?.31:.92));
 for(let i=0;i<n;i++){
  const a=i/n,b=(i+1)/n;
  const ink=wood?(i%2?'#a38362':'#b3926e'):(i%2?'#beb8ab':'#abaaa4');
  p.quad(at(a,-r),at(a,r),at(b,r),at(b,-r),ink,wood?'grain':'stone',.72,1);
  for(const s of [-1,1]){
   p.quad(at(a,r*s,-.245),at(b,r*s,-.245),at(b,r*s),at(a,r*s),wood?shadow:granite,'paper',.52,.9);
  }
 }
}

function arched(p,at,r){
 for(const s of [-1,1]){
  for(let j=0;j<12;j++){
   const a=j/12,b=(j+1)/12;
   const h=t=>.948+.066*(2*t-1)**4;
   p.beam(at(a,s*r,h(a)),at(b,s*r,h(b)),.069,'#694430',6);
   p.beam(at(a,s*r,.52),at(b,s*r,.52),.046,oak);
   p.beam(at(a,s*r,.14),at(b,s*r,.14),.078,cedar);
   p.beam(at(a,s*(r+.038),-.28),at(b,s*(r+.038),-.28),.116,'#623e2b');
  }
  for(let j=0;j<=8;j++){
   const t=j/8,end=j===0||j===8;
   const w=end?.139:.073;
   p.beam(at(t,s*r,-.36),at(t,s*r,end?1.19:1),w,oak,4,true);
   if(end){
    p.beam(at(t,s*r,1.12),at(t,s*r,1.24),.155,bronze,4,true);
    p.beam(at(t,s*r,-.51),at(t,s*r,.07),.232,granite,4,true);
   }else if(j%2===0)p.beam(at(t,s*r,-1.46),at(t,s*r,-.3),.14,shadow);
  }
 }
}

// The centre bay of Kaitōrō projects beyond the walk. Both rails and
// roof ends sweep up slightly, leaving a view to the two islands.
function kaitoro(p,at,r){
 const w=t=>t>=.36&&t<=.64?1.72:r;
 const lift=t=>.26*(2*t-1)**4;
 const eave=(t,s,h=0)=>at(t,s*(w(t)+.77),3.21+lift(t)+h);
 const apex=t=>at(t,0,4.11+lift(t));
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   const a=i/5,b=(i+1)/5,d=w((a+b)*.5)*s;
   if(i===2){
    p.quad(at(a,r*s),at(a,d),at(b,d),at(b,r*s),cedar,'grain');
    p.quad(at(a,d,-.31),at(b,d,-.31),at(b,d),at(a,d),shadow);
    for(const t of [a,b])for(const h of [.39,.84])p.beam(at(t,d,h),at(t,r*s,h),.065,oak);
   }
   for(const h of [.21,.6,.87])p.beam(at(a,d,h),at(b,d,h),.069,h>.83?cedar:oak);
   for(let j=1;j<=3;j++){
    const t=a+(b-a)*j/4;
    p.beam(at(t,d,.019),at(t,d,.85),.041,cedar);
   }
   for(const t of i===2?[a,b]:[a]){
    p.beam(at(t,d,-.92),at(t,d,3.18+lift(t)),.115,oak);
    p.beam(at(t,d,2.7),at(t,d+s*.72,3.18),.083,cedar);
    p.beam(at(t,d,2.72),at(t,d-s*.68,3.19),.082,cedar);
   }
   p.beam(at(a,d,2.96+lift(a)),at(b,d,2.96+lift(b)),.144,shadow);
   p.beam(at(a,d,-.21),at(b,d,-.21),.127,oak);
  }
  p.beam(at(1,r*s,-.81),at(1,r*s,3.42),.118,oak);
  for(let i=0;i<10;i++){
   const a=i/10,b=(i+1)/10;
   p.quad(eave(a,s),eave(b,s),apex(b),apex(a),'#dadbd6','kawara');
   p.quad(eave(a,s,-.16),eave(b,s,-.16),eave(b,s),eave(a,s),'#c3c3be','endTiles');
   const inner=t=>at(t,0,3.15+lift(t));
   p.quad(eave(a,s,-.16),eave(b,s,-.16),inner(b),inner(a),'#d9c0a6','soffit');
   if(s>0)p.beam(apex(a),apex(b),.115,slate);
  }
 }
 for(let i=0;i<=5;i++){
  const t=i/5;
  p.beam(at(t,-w(t)-.39,3.08+lift(t)),at(t,w(t)+.39,3.08+lift(t)),.14,oak);
  if(i===0||i===5){
   p.tri(eave(t,-1,-.09),apex(t),eave(t,1,-.09),'#d5c9af');
   for(const s of [-1,1])p.beam(eave(t,s),apex(t),.136,cedar);
   p.beam(at(t,0,3.27),apex(t),.092,oak);
  }
 }
}

export function crossings(p,plan,ground){
 for(const path of plan.bridges){
  for(const edge of path.spans){
   const at=centreline(edge,ground);
   deck(p,edge,at,path.r);
   if(path.id===arch)arched(p,at,path.r);
   if(path.id===corridor)kaitoro(p,at,path.r);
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
