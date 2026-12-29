export const outlooks=[[795,164,-216],[793,180,-315],[730,140,-270]];
// Secondary OSM viewpoints indicate 180–270 degrees / SW. A small opening
// in generated vegetation preserves that direction; its extent is inferred.
export function outlookOpening(x,z){
  return outlooks.slice(1).some(([ox,,oz])=>{
    const dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz);
    return d<7||(d<36&&(-dx+dz)>Math.SQRT2*(d-5)*.86);
  });
}
export function panoramaVisible(position,wasVisible,enabled=true){
  if(!enabled||position.y<115||position.y>340)return false;
  return outlooks.some(([x,,z])=>Math.hypot(position.x-x,position.z-z)<(wasVisible?180:135));
}


// The fixed 1800-building budget should cover the mapped outlook foreground
// before far city parcels. Source file ordering carries no visibility meaning.
export function panoramaBuildingCandidates(buildings){
 return buildings.flatMap((building,index)=>{
  const ring=building.points?.slice(0,-1);
  if(!ring||ring.length<3||!ring.every(p=>p.length>=3&&p.every(Number.isFinite)))return [];
  const x=ring.reduce((sum,p)=>sum+p[0],0)/ring.length;
  if(x>450)return [];
  const z=ring.reduce((sum,p)=>sum+p[2],0)/ring.length;
  const distance=Math.min(...outlooks.map(([ox,,oz])=>(x-ox)**2+(z-oz)**2));
  return [{building,distance,index}];
 }).sort((a,b)=>a.distance-b.distance||a.index-b.index).map(entry=>entry.building);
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
