import {BufferAttribute} from 'three';
import {attribute,varying} from 'three/tsl';

// Cover, grass, street blend and tree occlusion fit in one aligned word.
// Keep all the calculations in full precision until the shoulders are set.
export const terrainWeights=varying(attribute('terrainWeights','vec4'),'vTerrainWeights');

// A temporary metre grid matches detailed terrain corners. Only the final
// vertex weights survive packing. Do not turn an adjacent lantern, gate or
// column into a tree, or darken a distant slope just for sharing a grid row.
function treeOcclusion(colliders,points){
 const trees=[];
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
 for(const {type,args} of colliders){
  if(type!=='cylinder')continue;
  const [x,z,r,,,label]=args;
  if(typeof label!=='string'||(label!=='tree'&&!label.endsWith('_tree')))continue;
  if(!Number.isFinite(x+z+r)||r<=0)continue;
  const spread=Math.min(5,2.3+4.5*r);
  trees.push({x,z,r,spread});
  x0=Math.min(x0,x-spread);x1=Math.max(x1,x+spread);
  z0=Math.min(z0,z-spread);z1=Math.max(z1,z+spread);
 }
 if(!trees.length)return null;
 x0=Math.floor(x0);z0=Math.floor(z0);
 const width=Math.ceil(x1)-x0+1,height=Math.ceil(z1)-z0+1;
 const field=new Uint8Array(width*height);
 for(const {x,z,r,spread} of trees){
  const falloff=1/(spread*spread),foot=1/(1+2.25*r)**2;
  for(let j=Math.ceil(z-spread);j<=z+spread;j++){
   for(let i=Math.ceil(x-spread);i<=x+spread;i++){
    const d2=(i-x)**2+(j-z)**2;
    const crown=1-d2*falloff;
    if(crown<=0)continue;
    const trunk=Math.max(0,1-d2*foot);
    const k=(j-z0)*width+i-x0;
    // Keep the strongest contact, without turning overlaps black.
    const amount=55*crown*crown+113*trunk*trunk;
    if(amount>field[k])field[k]=amount;
   }
  }
 }
 // A coarse DEM face can spread a one-metre root shadow over 10 m.
 // Cap the shade at the shared corner, including the fine side of a
 // stitched boundary. Test the actual post-cut triangles, not grid phase.
 for(let k=0;k+8<points.length;k+=9){
  const x=points[k],z=points[k+2];
  if(Math.abs(points[k+3]-x)<=2&&Math.abs(points[k+5]-z)<=2&&
     Math.abs(points[k+6]-x)<=2&&Math.abs(points[k+8]-z)<=2)continue;
  for(let v=k;v<k+9;v+=3){
   const i=Math.round(points[v])-x0,j=Math.round(points[v+2])-z0;
   if(i<0||j<0||i>=width||j>=height)continue;
   const index=j*width+i;
   if(field[index]>39)field[index]=39;
  }
 }
 return (x,z)=>{
  const i=Math.round(x)-x0,j=Math.round(z)-z0;
  return i<0||i>=width||j<0||j>=height?0:field[j*width+i];
 };
}

export async function packTerrainWeights(geometry,cover,grass,checkpoint,colliders=[]){
 const {entranceGround,position}=geometry.attributes;
 const n=position.count,entry=entranceGround.array;
 if(cover.length!==n||grass.length!==n||entry.length!==n)throw new RangeError('Incomplete terrain blend');
 const values=new Uint8ClampedArray(n*4),shade=treeOcclusion(colliders,position.array);
 for(let from=0;from<n;from+=32768){
  const end=Math.min(n,from+32768);
  for(let i=from;i<end;i++){
   values[4*i]=cover[i]*255;
   values[4*i+1]=grass[i]*255;
   values[4*i+2]=entry[i]*255;
   if(shade)values[4*i+3]=shade(position.getX(i),position.getZ(i));
  }
  const pause=checkpoint();if(pause)await pause;
 }
 geometry.setAttribute('terrainWeights',new BufferAttribute(new Uint8Array(values.buffer),4,true));
 geometry.deleteAttribute('entranceGround');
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
