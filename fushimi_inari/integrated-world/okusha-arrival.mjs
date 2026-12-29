// One flush paving apron replaces overlapping trail ends at the twin exit.
export const okushaArrival={minX:246,maxX:254,minZ:65.8,maxZ:72.2};
export function outsideArrival(polygon){
  const r=okushaArrival;
  if(polygon.every(p=>p[0]<r.minX)||polygon.every(p=>p[0]>r.maxX)||polygon.every(p=>p[2]<r.minZ)||polygon.every(p=>p[2]>r.maxZ))return [polygon];
  const clip=(poly,axis,bound,sign)=>{
    const out=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-bound)*sign,db=(b[axis]-bound)*sign;
      if(da>=0)out.push(a);
      if((da>=0)!==(db>=0)){const t=da/(da-db);out.push(a.map((v,j)=>v+(b[j]-v)*t));}
    }
    return out;
  };
  let remaining=polygon;const pieces=[];
  for(const [axis,bound,inside] of [[0,r.minX,1],[0,r.maxX,-1],[2,r.minZ,1],[2,r.maxZ,-1]]){
    const outer=clip(remaining,axis,bound,-inside);if(outer.length>=3)pieces.push(outer);
    remaining=clip(remaining,axis,bound,inside);if(!remaining.length)break;
  }
  return pieces;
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
