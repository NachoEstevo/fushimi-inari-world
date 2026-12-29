import * as THREE from 'three';

// The upper body shades the track even at night, when the directional
// shadow atlas is dim. Keep that occlusion on the track, following the
// shoulders and the crossfall under every bogie. One translucent strip.
const ribs=[-1,-.90,-.74,-.57,0,.57,.74,.90,1];
const widths=[-1.84,-1.05,-.56,0,.56,1.05,1.84];

export function createNaraContact(parent,spec,profile){
 const vertexCount=spec.train.cars*ribs.length*widths.length;
 const position=new THREE.BufferAttribute(new Float32Array(vertexCount*3),3);
 position.setUsage(THREE.DynamicDrawUsage);
 const colors=[],indices=[],row=widths.length;
 for(let i=0;i<spec.train.cars;i++){
  for(let j=0;j<ribs.length;j++)for(let k=0;k<row;k++){
   const a=colors.length/4,x=Math.abs(widths[k]),z=Math.abs(ribs[j]);
   const cover=z===1||x===1.84?0:(x>1?.57:1)*(z===.74?.56:.43);
   colors.push(.009,.009,.014,cover);
   if(j>0&&k>0)indices.push(a-row-1,a-row,a,a-row-1,a,a-1);
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',position);
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
 geometry.setIndex(indices);
 geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),spec.train.length/2+4);
 const material=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
 const shadow=new THREE.Mesh(geometry,material);
 shadow.name='Inari · carriage contact';shadow.visible=false;
 parent.add(shadow);
 const track=spec.tracks[0],{carSpacing,carLength}=spec.train;
 let previous=null;
 function update(cars,front,camera){
  const a=cars[1].position,b=cars[2].position,c=geometry.boundingSphere.center;
  c.lerpVectors(a,b,.5);
  shadow.visible=Math.hypot(camera[0]-c.x,camera[2]-c.z)<112;
  if(!shadow.visible||previous===front)return;
  previous=front;
  let vertex=0;
  for(let i=0;i<cars.length;i++)for(const t of ribs){
   const s=i*carSpacing+(1-t)*carLength*.5-front;
   const at=profile(track,s),elevated=Math.min(1,Math.max(0,Math.abs(s)-5));
   for(const u of widths){
    const [x,y,z]=at(u,.019-elevated*(Math.abs(u)>1?.096:0));
    position.setXYZ(vertex++,x,y,z);
   }
  }
  position.needsUpdate=true;
 }
 return {update,triangles:indices.length/3};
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
