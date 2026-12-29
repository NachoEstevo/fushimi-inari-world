import * as THREE from 'three';
import {evergreenCanopy} from './evergreen-canopy.mjs?v=10';

// Shape only the mountain's broadleaves. The shrine gardens retain their
// original silhouettes and the shared evergreen material.
export function mountainEvergreen(count){
  const canopy=evergreenCanopy(count);
  const {position:p,color}=canopy.geometry.attributes;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const lobe=Math.sin(4.82*x-1.67*z)*Math.cos(3.91*z+x);
    p.setY(i,y*1.2+.148*lobe);
    const tone=.96+.46*y+.21*lobe;
    color.setXYZ(i,color.getX(i)*tone,color.getY(i)*(.88+.2*tone),color.getZ(i)*(.91-.055*lobe));
  }
  canopy.geometry.computeVertexNormals();
  return canopy;
}

// The original merged sugi and yatsude use 3×3 quads per spray. Preserve
// that card topology, texture streaming and the interpolated middle LOD.
// Conifers carry tiers of spreading, pendulous boughs rather than upright
// fans. All lower leaves emerge from the plant's centre instead of hovering.
export function reshapeWoodlandCards(mesh,shrub=false){
  const cards=shrub?12:28,source=mesh?.geometry;
  if(!mesh?.isInstancedMesh||source?.attributes.position.count!==cards*16||source.index?.count!==cards*54||!source.attributes.uv)return;
  const geometry=source.clone(),{position,normal,uv}=geometry.attributes;
  const n=new THREE.Vector3(),colors=[];
  for(let card=0;card<cards;card++){
    const level=card/(cards-1),angle=card*2.399963;
    const dx=Math.sin(angle),dz=Math.cos(angle),variation=Math.cos(card*13.871+.5);
    const length=shrub?.685-.29*level+.053*variation:1.71-.67*level+.33*variation;
    const half=shrub?.316-.104*level:1.34-.48*level;
    const base=shrub?-.36:(level-.48)*4.41+.281*variation;
    for(let j=0;j<16;j++){
      const index=card*16+j,t=uv.getY(index),u=uv.getX(index)*2-1;
      const side=half*u*(.66+.34*t);
      const reach=(shrub?.03:.12)+length*t;
      const sweep=shrub?.38+.42*level:-.39+1.55*level+.56*variation;
      const y=base+t*sweep+Math.sin(t*Math.PI)*(shrub?.205:.29)-u*u*half*.17;
      const x=dx*reach+dz*side,z=dz*reach-dx*side;
      position.setXYZ(index,x,y,z);
      n.set(x,.69+y*.36,z).normalize();
      normal.setXYZ(index,n.x,n.y,n.z);
      const light=(.51+.25*level+.34*t)*(.94+variation*.12);
      colors.push(light*(.83+.19*t),light,light*(1.14-t*.18));
    }
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeBoundingSphere();geometry.computeBoundingBox();
  mesh.geometry=geometry;
  mesh.material=mesh.material.clone();mesh.material.vertexColors=true;
  mesh.computeBoundingSphere();mesh.computeBoundingBox();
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
