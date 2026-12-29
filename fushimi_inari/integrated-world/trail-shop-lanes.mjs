import {insideRing} from './forest-floor.mjs';
import {trailShopFront} from './trail-shop-frontages.mjs';

// The wide photographs show open paving along these counters. The stone
// gate opposite Suginoya leads sideways to Osugi; the public gallery ends at
// the shop edge, well before the next run of vermilion gates. The axial
// and reverse views of Hyotei in Kyoto1966's walk show the same opening
// opposite Omatsu: https://kyoto1966.blog.fc2.com/blog-entry-388.html
// At Kyoya the lane is clear between the steps and the next torii,
// also visible on the climb at https://www.youtube.com/watch?v=T3HaFfKOruE&t=36s
export function trailShopLaneExclusion(features){
 const lanes=[];
 for(const building of features.buildings){
  const front=trailShopFront(building);
  if(!front||!['ganriki','suginoya','hyotei','kyoya'].includes(front.kind))continue;
  const path=features.paths.find(p=>p.id===front.route);
  if(!path)continue;
  const {a,b,kind}=front,dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz);
  const ux=dx/width,uz=dz/width;
  for(let i=1;i<path.points.length;i++){
   const [x,,z]=path.points[i-1],[endX,,endZ]=path.points[i],vx=endX-x,vz=endZ-z,length2=vx*vx+vz*vz;
   if(!length2||Math.max(x,endX)<Math.min(a[0],b[0])-6||Math.min(x,endX)>Math.max(a[0],b[0])+6||
      Math.max(z,endZ)<Math.min(a[1],b[1])-6||Math.min(z,endZ)>Math.max(a[1],b[1])+6)continue;
   lanes.push({a,ux,uz,width,x,z,vx,vz,length2,kind});
  }
 }
 return ({x,z})=>{
  for(const lane of lanes){
   const dx=x-lane.a[0],dz=z-lane.a[1],along=dx*lane.ux+dz*lane.uz,out=dz*lane.ux-dx*lane.uz;
   if(along<0||along>lane.width||out<0||out>6)continue;
   const sx=x-lane.x,sz=z-lane.z,t=(sx*lane.vx+sz*lane.vz)/lane.length2;
   // Kyoya's path begins and ends a little inside its two roof corners.
   // Use its direction across the full frontage, retaining the next gate.
   if((lane.kind!=='kyoya'&&(t<0||t>1))||(sx-t*lane.vx)**2+(sz-t*lane.vz)**2>.65**2)continue;
   return 'photographed '+lane.kind+' shop lane';
  }
  return null;
 };
}

// In world coordinates, before partitionInstances drops singular matrices.
// These decorative bamboo pairs have no tree collider. Keep mismatched
// crowns and neighbouring valley trees untouched.
export function clearHyoteiBamboo(legacy,features){
 const building=features.buildings.find(b=>b.id==='way/301527780');
 const culms=legacy.foliage?.[4],leaves=legacy.foliage?.[5];
 const removed=[];
 if(!trailShopFront(building)||!culms||!leaves)return {removed};
 const ring=building.points.map(([x,,z])=>[x,z]);
 const stems=culms.instanceMatrix.array,sprays=leaves.instanceMatrix.array;
 for(let i=0;i<Math.min(culms.count,leaves.count);i++){
  const k=i*16,x=stems[k+12],z=stems[k+14];
  if(!insideRing(x,z,ring)||Math.hypot(x-sprays[k+12],z-sprays[k+14])>.001)continue;
  for(const mesh of [culms,leaves]){
   mesh.instanceMatrix.array.fill(0,k,k+15);
   mesh.instanceMatrix.needsUpdate=true;
  }
  removed.push({index:i,x,z});
 }
 return {removed};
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
