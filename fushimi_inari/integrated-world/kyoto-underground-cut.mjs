// Drop only the interior of the oriented stair well. Each road strip,
// plot triangle and ground square is convex here, before tessellation.
// The remaining pieces still go through the usual GSI diagonal cuts.
function outside(ring,well,paint){
 const {local,start,end,r}=well;
 let poly=ring.map(point=>({point,uv:local(point)}));
 for(const [axis,line,sign]of [[0,start,-1],[1,-r,-1],[0,end,1],[1,r,1]]){
  if(poly.length<3)return;
  const kept=[],inside=[];
  let a=poly.at(-1),d=(a.uv[axis]-line)*sign;
  for(const b of poly){
   const t=(b.uv[axis]-line)*sign;
   if(d*t<0){
    const f=d/(d-t),point=a.point.map((v,i)=>v+(b.point[i]-v)*f);
    kept.push(point);
    inside.push({point,uv:local(point)});
   }
   if(t>=0)kept.push(b.point);
   if(t<=0)inside.push(b);
   d=t;a=b;
  }
  if(kept.length>=3)paint(kept);
  poly=inside;
 }
}

export function openWells(base,k,plan){
 const well=plan?.wells.find(w=>w.cell===k);
 if(!well)return base;
 const [left,top,right,bottom]=well.bounds;
 function paint(ring,y,color,cut){
  // Most of a sector is nowhere near an entrance. Reject those polygons
  // with comparisons only and allocate points just for the small overlap.
  let mask=15;
  for(const [x,z]of ring){
   mask&=(x<left?1:x>right?2:0)|(z<top?4:z>bottom?8:0);
   if(!mask)break;
  }
  if(mask)return base.paint(ring,y,color,cut);
  outside(ring,well,part=>base.paint(part,y,color,cut));
 }
 return {mesh:base.mesh,paint};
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
