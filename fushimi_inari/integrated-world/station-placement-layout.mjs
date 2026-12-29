export const mappedStationId='way/952687107';
export function mappedStationPlacement(features){
 const building=features.buildings.find(b=>b.id===mappedStationId);if(!building)return null;
 const points=building.points;let longest=null;
 for(let i=1;i<points.length;i++){
  let dx=points[i][0]-points[i-1][0],dz=points[i][2]-points[i-1][2];const length=Math.hypot(dx,dz);
  if(!longest||length>longest.length){if(dz<0){dx=-dx;dz=-dz;}longest={dx,dz,length};}
 }
 if(!longest)return null;
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[2]);
 return {id:building.id,center:[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2],yaw:-Math.atan2(longest.dz,longest.dx),longEdge:longest.length,dimensionsRetained:true};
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
