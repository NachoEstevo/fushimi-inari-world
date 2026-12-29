import * as THREE from 'three';

// terrain-triangles emits a contiguous run per 10 m DEM tile, including
// finer roadbeds and the stitched fans around them. Keep just its two array
// offsets, never copies of all the triangles under the mountain. Ferns, rocks
// and the gardens share the same index on the immutable terrain buffer.
const floors=new WeakMap();
export function forestFloor(positions,ground){
  if(!positions?.length)return ground;
  if(floors.has(positions))return floors.get(positions);
  // Include the outer roadbed tiles selected by integratedDetail.
  const step=10,xMin=1,zMin=-63,cols=145,rows=100;
  const first=new Int32Array(cols*rows).fill(-1),last=new Int32Array(first.length);
  for(let i=0;i<positions.length;i+=9){
    const x=Math.floor(Math.min(positions[i],positions[i+3],positions[i+6])/step)-xMin;
    const z=Math.floor(Math.min(positions[i+2],positions[i+5],positions[i+8])/step)-zMin;
    if(x<0||x>=cols||z<0||z>=rows)continue;
    const key=z*cols+x;
    if(first[key]===-1)first[key]=i;
    last[key]=i;
  }
  const a=new THREE.Vector3(),b=a.clone(),c=a.clone(),point=a.clone(),weights=a.clone();
  function floor(x,z){
    const col=Math.floor(x/step)-xMin,row=Math.floor(z/step)-zMin;
    if(col<0||col>=cols||row<0||row>=rows)return null;
    const key=row*cols+col;
    if(first[key]===-1)return null;
    point.set(x,0,z);
    for(let i=first[key];i<=last[key];i+=9){
      if(x>Math.max(positions[i],positions[i+3],positions[i+6])||z>Math.max(positions[i+2],positions[i+5],positions[i+8])
        ||x<Math.min(positions[i],positions[i+3],positions[i+6])||z<Math.min(positions[i+2],positions[i+5],positions[i+8]))continue;
      a.set(positions[i],0,positions[i+2]);b.set(positions[i+3],0,positions[i+5]);c.set(positions[i+6],0,positions[i+8]);
      if(THREE.Triangle.getBarycoord(point,a,b,c,weights)&&Math.min(weights.x,weights.y,weights.z)>=-1e-7)
        return weights.x*positions[i+1]+weights.y*positions[i+4]+weights.z*positions[i+7];
    }
    return null;
  }
  floors.set(positions,floor);
  return floor;
}

// Building and water setbacks for tree roots, the offset shrub layer and
// trail margins. Do not assume a clear trunk means its neighbours are clear.
export function woodlandExclusion(features,setback){
  const cells=new Map(),size=32;
  for(const {points} of features){
    const bounds={minX:Math.min(...points.map(p=>p[0]))-setback,maxX:Math.max(...points.map(p=>p[0]))+setback,
      minZ:Math.min(...points.map(p=>p[2]))-setback,maxZ:Math.max(...points.map(p=>p[2]))+setback};
    for(let x=Math.floor(bounds.minX/size);x<=Math.floor(bounds.maxX/size);x++)
      for(let z=Math.floor(bounds.minZ/size);z<=Math.floor(bounds.maxZ/size);z++){
        const key=x+','+z;
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(bounds);
      }
  }
  return (x,z)=>cells.get(Math.floor(x/size)+','+Math.floor(z/size))?.some(
    b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ)??false;
}

// XZ rings are open or closed, using two-component survey coordinates.
export function insideRing(x,z,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const a=ring[i],b=ring[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
export function segmentDistance(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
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
