import * as THREE from 'three';
import {rigidPoint} from './spatial.mjs';
import {partitionWalkingTopsR96} from './path-top-ownership-r96.mjs';

// Connect the existing nine-step flight to the podium without floating aprons.
// Dimensions derive from the preserved building; surface vocabulary is video-led.
export function buildSanctuaryLanding(root,anchor,materials,colliders){
  const group=new THREE.Group();group.name='Naihaiden connected landing';
  const box=(w,h,d,x,y,z,material)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);
  };
  box(10.4,.12,1.4,0,3.15,-22.85,materials.precinctPaving);
  // Side landings leave the central stair and the side circulation corridors open.
  for(const side of [-1,1]){
    box(4,.12,9,side*8,3.15,-26.7,materials.precinctPaving);
    box(4,1.6,.22,side*8,2.4,-22.16,materials.entryStoneMat);
    const p=rigidPoint([side*8,2.4,-22.16],anchor.source,anchor.target,anchor.yaw);
    colliders.push({type:'box',args:[p[0],p[2],2,.11,anchor.yaw,p[1]-.8,p[1]+.8,'sanctuary_retaining']});
  }
  group.position.fromArray(anchor.target);group.rotation.y=anchor.yaw;
  group.translateX(-anchor.source[0]);group.translateY(-anchor.source[1]);group.translateZ(-anchor.source[2]);root.add(group);
}

// Follow mapped exterior circulation, not an invented shortcut through Honden.
export function buildSanctuaryApproaches(root,features,surfaces,materials){
  const ids=new Set(['way/105449677','way/105449728','way/751194635','way/751194637','way/1106589423']);
  const positions=[],uv=[];
  for(const path of features.paths.filter(p=>ids.has(p.id))){
    for(let i=1;i<path.points.length;i++){
      const a=path.points[i-1],b=path.points[i],len=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.ceil(len/1.5),nx=-(b[2]-a[2])/len,nz=(b[0]-a[0])/len;
      for(let j=0;j<n;j++){
        const points=[];
        for(const [t,side] of [[j/n,-1],[j/n,1],[(j+1)/n,-1],[(j+1)/n,1]]){
          const x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;
          points.push([x+nx*side*1.8,surfaces.height(x,z)-.035,z+nz*side*1.8]);
        }
        for(const k of [0,1,2,2,1,3]){positions.push(...points[k]);uv.push(points[k][0]/2,points[k][2]/2);}
      }
    }
  }
  // Resolve this apron owner's intersecting mapped ribbons independently.
  // Its existing lower datum stays separate from the public path top owner.
  const buckets={precinct:positions},uvs={precinct:uv};
  const ownership=partitionWalkingTopsR96(buckets,uvs);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(buckets.precinct,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs.precinct,2));geo.computeVertexNormals();
  const mat=materials.precinctPaving.clone();mat.side=THREE.DoubleSide;materials.sanctuaryApronMat=mat;
  const mesh=new THREE.Mesh(geo,mat);mesh.name='Mapped sanctuary side approach aprons';mesh.receiveShadow=true;mesh.userData.apronOwnershipR96=ownership;root.add(mesh);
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
