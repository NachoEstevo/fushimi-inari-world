import * as THREE from 'three';
import {pathWidth} from '../geography/geo-core.mjs';

export {forestLeaves as understoryGeometry} from './forest-leaves.mjs';

// Inferred vegetation only. Both foliage levels stay inside the same
// planting clearance, including the swept tips and outer corners of cards.
export const understoryBudget=Object.freeze({nearTriangles:56,farTriangles:6,radius:.9,maxRadius:1.8,nearDistance:32});

// A path's full width matters, including other nearby branches and endpoints.
// Indexing expanded segments keeps candidate checks local during construction.
export function createUnderstoryPlacement(paths,anchors=[]){
  const cells=new Map(),plants=new Map(),cellSize=24,spacingCell=3;
  for(const path of paths)for(let i=1;i<path.points.length;i++){
    const a=path.points[i-1],b=path.points[i],halfWidth=pathWidth(path.tags??{})/2;
    const margin=halfWidth+understoryBudget.maxRadius+.35;
    const segment={a,b,halfWidth};
    for(let x=Math.floor((Math.min(a[0],b[0])-margin)/cellSize);x<=Math.floor((Math.max(a[0],b[0])+margin)/cellSize);x++)
      for(let z=Math.floor((Math.min(a[2],b[2])-margin)/cellSize);z<=Math.floor((Math.max(a[2],b[2])+margin)/cellSize);z++){
        const key=`${x},${z}`;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(segment);
      }
  }
  return (x,z,radius)=>{
    if(![x,z,radius].every(Number.isFinite)||radius<=0||radius>understoryBudget.maxRadius)return false;
    if(anchors.some(a=>a.radius&&Math.hypot(x-a.target[0],z-a.target[2])<a.radius+radius+.35))return false;
    for(const {a,b,halfWidth} of cells.get(`${Math.floor(x/cellSize)},${Math.floor(z/cellSize)}`)??[]){
      const dx=b[0]-a[0],dz=b[2]-a[2];
      const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz||1)));
      if(Math.hypot(x-a[0]-t*dx,z-a[2]-t*dz)<halfWidth+radius+.35)return false;
    }
    const cx=Math.floor(x/spacingCell),cz=Math.floor(z/spacingCell);
    for(let ix=cx-1;ix<=cx+1;ix++)for(let iz=cz-1;iz<=cz+1;iz++)
      for(const p of plants.get(`${ix},${iz}`)??[])
        if(Math.hypot(x-p.x,z-p.z)<Math.max(.65,(radius+p.radius)*.7))return false;
    const key=`${cx},${cz}`;if(!plants.has(key))plants.set(key,[]);plants.get(key).push({x,z,radius});
    return true;
  };
}

export function understoryGround(ground,x,z,radius){
  const y=ground(x,z);if(!Number.isFinite(y))return null;
  // Continuous hillsides support ferns even above 40 cm of fall. A ledge
  // on just one side still rejects the whole plant.
  for(const [dx,dz] of [[radius,0],[0,radius]]){
    const a=ground(x+dx,z+dz),b=ground(x-dx,z-dz);
    if(!Number.isFinite(a)||!Number.isFinite(b))return null;
    const fall=Math.max(Math.abs(a-y),Math.abs(b-y));
    if(fall>.4&&(fall>radius*1.05||Math.abs((a+b)/2-y)>.14))return null;
  }
  return y;
}

// No extra draws per cell: only one level is rendered, through the existing
// nearForest spatial owner. Bounds padding prevents early foreground changes.
export function understoryLOD(near,farGeometry){
  const far=new THREE.InstancedMesh(farGeometry,near.material,near.count);
  far.instanceMatrix.copy(near.instanceMatrix);
  if(near.instanceColor)far.instanceColor=near.instanceColor.clone();
  near.computeBoundingSphere();far.computeBoundingSphere();
  const center=near.boundingSphere.center.clone(),lod=new THREE.LOD();
  lod.name='Forest understory · static fern/sedge LOD';lod.position.copy(center);
  near.position.copy(center).negate();far.position.copy(near.position);far.receiveShadow=true;
  const hysteresis=.12;
  lod.addLevel(near,0);lod.addLevel(far,(understoryBudget.nearDistance+near.boundingSphere.radius)/(1-hysteresis),hysteresis);
  lod.userData.nearForest=true;return lod;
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
