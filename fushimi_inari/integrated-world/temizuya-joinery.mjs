import * as THREE from 'three';

// Small painted details share the existing material batches on each roof.
export function tintJoinery(geometry,tint){
 const color=new THREE.Color(tint);
 const values=new THREE.BufferAttribute(new Uint8Array(geometry.attributes.position.count*3),3,true);
 for(let i=0;i<values.count;i++)values.setXYZ(i,color.r,color.g,color.b);
 geometry.setAttribute('color',values);
}

// One pair of paper strips hangs from the same knot. Each return bends back
// to the previous edge, so oblique views catch light inside a continuous fold.
export function foldedPaperPair(x,top,z,sign,size){
 const vertices=[],uv=[];
 for(const dir of [-1,1]){
  for(let i=0;i<6;i++){
   for(const [side,row] of [[-1,0],[1,0],[-1,1],[-1,1],[1,0],[1,1]]){
    const k=i+row;
    vertices.push(x+(dir*(k%2?.25:.067)+side*.094)*size,top-k*size/6,z+sign*(k%2?.074:-.03)*size);
    uv.push(.5+side*.5,k/6);
   }
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();
 return g;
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
