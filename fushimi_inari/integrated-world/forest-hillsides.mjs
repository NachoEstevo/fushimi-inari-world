import * as THREE from 'three';
import {forestLeafMaterial,woodlandCrownGeometry} from './forest-leaves.mjs';

export function hillsideLeaves(group,face,ground,nearRoute,placements,name){
 const clusters=[],plants=[],pose=new THREE.Object3D();
 function crown(x,y,z,w,h,angle){
  pose.position.set(x,y,z);pose.scale.set(w,h,w*.81);pose.rotation.y=angle;
  pose.updateMatrix();clusters.push(pose.matrix.clone());
 }
 function plant(x,z,height,spread=height){
  const tree=height>3.7,r=tree ? .23 : .52*height;
  // The broadest layer projects 53% of the crown spread, normally the
  // tree height. Pruned garden trees have narrower crowns over the paths.
  const reach=tree ? Math.max(.53*spread+.36,.41*spread+.68) : .8*height;
  if(nearRoute(x,z,reach+.14))return;
  const levels=[[0,0],[r,0],[-r,0],[0,r],[0,-r]].map(([u,v])=>ground(x+u,z+v));
  if(!levels.every(Number.isFinite))return;
  const base=Math.min(...levels)-.11,y=levels[0],a=x+z*.61;
  if(tree){
   const limb=[x+.25*Math.sin(a),y+.75*height,z+.36*Math.cos(a)];
   const ring=(j,u,v,h,r)=>[u+r*Math.cos(j*Math.PI/3),h,v+r*Math.sin(j*Math.PI/3)];
   for(let i=0;i<6;i++){
    const low=j=>ring(j,x,z,base,.17),high=j=>ring(j,limb[0],limb[2],limb[1],.084);
    face([low(i),low(i+1),high(i+1),high(i)],0x5b4936);
   }
   crown(...limb,spread*.53,height*.42,a);
   crown(x+.68*Math.sin(a),y+.49*height,z+.67*Math.cos(a),spread*.41,height*.31,a+2);
  }else{
   crown(x,y+height*.20,z,height*.8,height*.76,a);
  }
  plants.push({x,z,y,height});
 }
 for(const p of placements)plant(...p);
 if(!clusters.length)return {plants,triangles:0};
 const geometry=woodlandCrownGeometry();
 const leaves=new THREE.InstancedMesh(geometry,forestLeafMaterial(),clusters.length);
 leaves.userData.nearForest=true;leaves.name=name;
 for(const [i,matrix]of clusters.entries()){
  leaves.setMatrixAt(i,matrix);
  const shade=.89+.23*Math.sin(i*1.61),tone=.27*Math.cos(i*2.32);
  leaves.setColorAt(i,new THREE.Color(shade*(1+tone),shade,shade*(1-tone)));
 }
 leaves.computeBoundingSphere();leaves.computeBoundingBox();
 leaves.castShadow=leaves.receiveShadow=true;group.add(leaves);
 return {plants,triangles:geometry.attributes.position.count/3*clusters.length};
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
