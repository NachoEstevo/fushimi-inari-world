import * as THREE from 'three';

// Intersect the real cut bank (including partially submerged stone) with
// the pond. Only fill the narrow band around each intersection. The outer
// contour alone can be several metres from the visible waterline.
export function bakeWaterMargin(triangles,level){
 let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
 for(let i=0;i<triangles.length;i+=3){
  minX=Math.min(minX,triangles[i]);maxX=Math.max(maxX,triangles[i]);
  minZ=Math.min(minZ,triangles[i+2]);maxZ=Math.max(maxZ,triangles[i+2]);
 }
 if(!Number.isFinite(minX+minZ+maxX+maxZ))return null;
 const scale=Math.min(5,312/Math.max(maxX-minX,maxZ-minZ)),reach=1.63*scale;
 const width=Math.ceil((maxX-minX)*scale)+4,height=Math.ceil((maxZ-minZ)*scale)+4;
 const data=new Uint8Array(width*height).fill(255);
 const x0=minX-2/scale,z0=minZ-2/scale;
 function mark(ax,az,bx,bz){
  const dx=bx-ax,dz=bz-az;
  const inverse=1/Math.max(1e-10,dx*dx+dz*dz);
  const left=Math.max(0,Math.floor(Math.min(ax,bx)-reach)),right=Math.min(width-1,Math.ceil(Math.max(ax,bx)+reach));
  const top=Math.max(0,Math.floor(Math.min(az,bz)-reach)),bottom=Math.min(height-1,Math.ceil(Math.max(az,bz)+reach));
  for(let z=top;z<=bottom;z++)for(let x=left;x<=right;x++){
   const u=x+.5-ax,v=z+.5-az,t=Math.max(0,Math.min(1,(u*dx+v*dz)*inverse));
   const a=u-dx*t,b=v-dz*t;
   const distance=Math.sqrt(a*a+b*b)/reach;
   const i=z*width+x;
   if(distance*255<data[i])data[i]=Math.round(distance*255);
  }
 }
 for(let i=0;i<triangles.length;i+=9){
  let ax,az;
  for(let k=0;k<3;k++){
   const a=i+k*3,b=i+((k+1)%3)*3;
   const ay=triangles[a+1],by=triangles[b+1];
   if((ay>level)===(by>level))continue;
   const t=(level-ay)/(by-ay);
   const x=(triangles[a]-x0+t*(triangles[b]-triangles[a]))*scale;
   const z=(triangles[a+2]-z0+t*(triangles[b+2]-triangles[a+2]))*scale;
   if(ax!==undefined){mark(ax,az,x,z);break;}
   ax=x;az=z;
  }
 }
 const map=new THREE.DataTexture(data,width,height,THREE.RedFormat);
 map.name='Pond · distance to wet edge';
 map.magFilter=map.minFilter=THREE.LinearFilter;map.needsUpdate=true;
 return {map,x0,z0,scale};
}

export function shadeWaterMargin(material,positions,level){
 if(!material.isNodeMaterial||!THREE.TSL||material.aoNode)return;
 const field=bakeWaterMargin(positions,level);
 if(!field)return;
 const {map,x0,z0,scale}=field,{width,height}=map.image;
 const {positionWorld,vec2,vec3,texture,mix,smoothstep}=THREE.TSL;
 const uv=positionWorld.xz.sub(vec2(x0,z0)).mul(vec2(scale/width,scale/height));
 const distance=texture(map,uv).level(0).r.toVar();
 // A dark contact line, then a warmer band of shallow, silty water.
 const contact=smoothstep(0,.39,distance);
 material.aoNode=contact.mul(.44).add(.56);
 const silt=mix(vec3(1.36,1.12,.86),vec3(1),smoothstep(.08,1,distance));
 material.colorNode=material.colorNode.mul(silt).mul(contact.mul(.48).add(.52));
 material.addEventListener('dispose',()=>map.dispose());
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
