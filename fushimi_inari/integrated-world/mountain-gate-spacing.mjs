import {toriiPosts,toriiClearsPaths} from './torii-clearance.mjs';

// A turn in a segmented path can otherwise swing a five-metre crossbar
// through its neighbour. Average the walking tangent over the reach of the
// roof. Keep the original paint, small yaw variations and centres on straights.
function averagedYaw(route,d,yaw){
 const a=route.at((d-3.2)/route.total).point,b=route.at((d+3.2)/route.total).point;
 const direction=Math.atan2(b[0]-a[0],b[2]-a[2]);
 return Math.cos(direction-yaw)<.9991?direction:yaw;
}

// Separating axes of the two oriented envelopes. Each includes the tips
// measured from the original mesh, its thickest sleeves and a 2 cm margin.
export function intersects(a,b){
 const dx=b.x-a.x,dz=b.z-a.z;
 const c=Math.abs(a.cos*b.cos+a.sin*b.sin),s=Math.abs(a.cos*b.sin-a.sin*b.cos);
 return Math.abs(dx*a.cos-dz*a.sin)<a.width+c*b.width+s*b.depth&&
   Math.abs(dx*a.sin+dz*a.cos)<a.depth+s*b.width+c*b.depth&&
   Math.abs(dx*b.cos-dz*b.sin)<b.width+c*a.width+s*a.depth&&
   Math.abs(dx*b.sin+dz*b.cos)<b.depth+s*a.width+c*a.depth;
}

export function mountainGateLayout(nearestPath){
 const cells=new Map(),stats={aligned:0,skipped:0};
 // Max half-span 3.1 m across all three size cohorts. A neighbour touching
 // any part of a gate must have its centre in the same or an adjacent bin.
 const key=(x,z)=>x*65536+z;
 function clear(candidate){
   for(let x=candidate.cx-1;x<=candidate.cx+1;x++)for(let z=candidate.cz-1;z<=candidate.cz+1;z++){
     const list=cells.get(key(x,z));
     if(list)for(const gate of list)if(intersects(gate,candidate))return false;
   }
   return true;
 }
 function fit({route,d,x,z,yaw,sx,sz,thickness,posts,bounds}){
   const width=Math.max(Math.abs(bounds.min.x),bounds.max.x)*sx+.02;
   const depth=Math.max(Math.abs(bounds.min.z),bounds.max.z)*sz+.02;
   const adjusted=averagedYaw(route,d,yaw);
   for(const angle of adjusted===yaw?[yaw]:[adjusted,yaw]){
     const aligned=angle!==yaw;
     const feet=aligned?toriiPosts(x,z,angle,sx,sz,thickness):posts;
     if(aligned&&!toriiClearsPaths(feet,nearestPath))continue;
     const candidate={x,z,cx:Math.floor(x/8),cz:Math.floor(z/8),yaw:angle,aligned,
       cos:Math.cos(angle),sin:Math.sin(angle),posts:feet,width,depth};
     if(clear(candidate))return candidate;
   }
   stats.skipped++;return null;
 }
 // Commit only once shop fronts and landmarks also admit the candidate.
 function accept(gate){
   const id=key(gate.cx,gate.cz);
   if(!cells.has(id))cells.set(id,[]);
   cells.get(id).push(gate);
   if(gate.aligned)stats.aligned++;
 }
 return {fit,accept,stats};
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
