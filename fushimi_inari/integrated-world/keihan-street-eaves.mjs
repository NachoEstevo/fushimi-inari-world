import * as THREE from 'three';

// Knit the coping at each corner of the same building. The small notches
// without a return keep a square end. The inside face sits behind the wall
// or the roof cap, so only the exterior, top, soffit and exposed ends remain.
export function streetEaves(points,frontages,top){
 let area=0;
 const runs=points.map((a,i)=>{
  const b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  area+=a[0]*b[2]-a[2]*b[0];
  if(len<2||(len<4&&!frontages.some(f=>f.edge===i)))return null;
  return {x:dx/len,z:dz/len,len};
 });
 const faces=[];
 for(const [i,r]of runs.entries()){
  if(!r)continue;
  const [x,,z]=points[i],next=runs[(i+1)%runs.length],prev=runs[(i+runs.length-1)%runs.length];
  // Tangent of half the turn. Stop on sharp re-entrant corners instead of
  // stretching a cap across the narrow cadastral gap.
  const cut=q=>{
   if(!q)return null;
   const dot=r.x*q.x+r.z*q.z;
   return dot>-.52?(r.z*q.x-r.x*q.z)/(1+dot):null;
  };
  const l=cut(prev),u=cut(next);
  const g=new THREE.BoxGeometry(r.len,.15,.22),p=g.attributes.position,idx=g.index.array;
  for(let k=0;k<p.count;k++){
   const end=p.getX(k)<0?0:r.len,v=p.getZ(k),a=end+(end===0?l??0:u??0)*v;
   p.setXYZ(k,x+a*r.x-v*r.z,top-.02+p.getY(k),z+a*r.z+v*r.x);
  }
  const outer=area>0?30:24;
  g.setIndex([...(u===null?idx.slice(0,6):[]),...(l===null?idx.slice(6,12):[]),
   ...idx.slice(12,24),...idx.slice(outer,outer+6)]);
  g.computeVertexNormals();faces.push(g);
 }
 return faces;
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
