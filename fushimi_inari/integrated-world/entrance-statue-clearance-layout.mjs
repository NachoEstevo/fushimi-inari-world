// Keep the entire existing pedestal on the public side of a mapped wall.
// This is a clearance repair, not a claim of surveyed statue coordinates.
export function statueWallShift(center,corners,walls,publicPoint,margin=.22){
 let result=[0,0],closest=Infinity;
 for(const wall of walls)for(let i=1;i<wall.points.length;i++){
  const a=wall.points[i-1],b=wall.points[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;if(!l2)continue;
  const t=((center[0]-a[0])*dx+(center[1]-a[1])*dz)/l2;if(t<0||t>1)continue;
  const q=[a[0]+t*dx,a[1]+t*dz],distance=Math.hypot(center[0]-q[0],center[1]-q[1]);if(distance>2||distance>=closest)continue;
  const len=Math.sqrt(l2);let nx=-dz/len,nz=dx/len;
  if((publicPoint[0]-q[0])*nx+(publicPoint[1]-q[1])*nz<0){nx=-nx;nz=-nz;}
  const min=Math.min(...corners.map(p=>(p[0]-q[0])*nx+(p[1]-q[1])*nz));
  const move=Math.max(0,(wall.tags?.barrier==='hedge'?.38:.17)+margin-min);closest=distance;result=[nx*move||0,nz*move||0];
 }
 return result;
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
