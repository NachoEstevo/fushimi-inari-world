import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';

// The small courts keep the trail's existing height. Each top follows
// the local walk surface, while the skirt reaches the actual DEM below it.
// The floor ray only sees the paving, never a lintel or a lantern cap.
export function stoneCourt(parent,materials,surfaces,world,level,bounds){
 const [left,right,back,front,turn=right,apron=back]=bounds;
 const nx=Math.ceil((right-left)/.694),nz=Math.ceil((front-back)/.497);
 // The return around the hall has a shorter uphill side so that the
 // landing meets the path at its low point, away from the steep bank.
 const end=Math.round(nx*(turn-left)/(right-left)),start=Math.round(nz*(apron-back)/(front-back));
 const paved=(i,j)=>i>=0&&i<nx&&j>=0&&j<nz&&(i<end||j>=start);
 const p=[],shade=[],edge=[];
 const vertices=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const u=left+(right-left)*i/nx,v=back+(front-back)*j/nz;
  const point=world(u,v),h=surfaces.height(...point),floor=surfaces.renderedFloor(...point);
  if(!Number.isFinite(h)||!Number.isFinite(floor))return 0;
  vertices.push([u,h+.067-level,v,Math.min(h,floor)-level-.103]);
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  if(!paved(i,j))continue;
  const a=j*(nx+1)+i,b=a+nx+1;
  const ring=[a,b,b+1,a+1].map(k=>vertices[k]);
  const tone=.87+.077*Math.sin(i*7.76+j*4.17);
  // Share the actual edges of each tile with a slim mortar joint.
  // Avoid an overlapping surface when viewed from the upper stair.
  const [l,r,f,n]=ring;
  const inset=pt=>[0,1,2].map(k=>pt[k]+(f[k]-pt[k])*.013);
  const il=inset(l),ir=inset(r),insetN=inset(n);
  for(const pt of [il,ir,f,il,f,insetN]){
   p.push(pt[0],pt[1],pt[2]);shade.push(tone,tone*.978,tone*.961);
  }
  for(const pt of [l,r,ir,l,ir,il,l,il,insetN,l,insetN,n])edge.push(pt[0],pt[1],pt[2]);
  for(let k=0;k<4;k++){
   const [x,y,z,lo]=ring[k],[u,h,v,bottom]=ring[(k+1)%4];
   const ni=i+(k===0?-1:k===2?1:0),nj=j+(k===1?1:k===3?-1:0);
   if(!paved(ni,nj)){
    edge.push(x,y,z,x,lo,z,u,bottom,v,x,y,z,u,bottom,v,u,h,v);
   }
  }
 }
 const parts=staticParts(parent);
 const mat=(materials.entryStoneMat??materials.stoneMat).clone();
 mat.vertexColors=true;
 const top=parts.sheet(p,mat);
 top.setAttribute('color',new THREE.Float32BufferAttribute(shade,3));
 const sides=parts.sheet(edge,mat);
 sides.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(edge.length).fill(.37),3));
 const count=parts.flush().triangles;
 const floor=parent.children.at(-1);
 floor.name='Gozendani · paving';floor.userData.publicWalkSupport=true;
 return count;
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
