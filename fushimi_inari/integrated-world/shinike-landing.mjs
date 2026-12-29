import * as THREE from 'three';

// Short interpretive spur from way/301527750 to the dry crest. It stops
// before the sedges and never enlarges the terrain or pond colliders.
const name='Shin-ike · listening stones';
export function pondPoint(t,u=0){
 return [535.766+.90665*t-.42188*u,-128.761+.42188*t+.90665*u];
}

export function buildShinikeLanding(root,surfaces,materials,water){
 if(!water?.built||!materials.entryStoneMat)return;
 const previous=root.getObjectByName(name);
 if(previous)return previous;
 const path=surfaces.sample(...pondPoint(0));
 if(path?.segment.id!=='way/301527750')return;
 const h=surfaces.terrainHeight(...pondPoint(4));
 if(!Number.isFinite(h)||h-water.waterLevel<.4||Math.abs(surfaces.height(...pondPoint(0))-h)>.24)return;
 const xyz=[],uv=[],colors=[],indices=[];
 function vertex(t,u,y,shade){
  const [x,z]=pondPoint(t,u);
  xyz.push(x,y,z);uv.push(x*.87,z*.87);
  colors.push(shade*.95,shade,shade*.93);
  return xyz.length/3-1;
 }
 // Uneven ends, chipped corners and a low heel. Each stone is a small
 // bevelled octagon with a single flat face above the walkable bedding.
 function stone(t,u,a,b,angle,top,shade){
  const corners=[[-.82,-1],[.78,-1],[1,-.66],[1,.72],[.83,1],[-.74,1],[-1,.67],[-1,-.72]];
  const center=vertex(t,u,top,shade);
  for(let i=0;i<8;i++){
   const [x,z]=corners[i],fault=.034*Math.cos(65*t+i*4.23);
   const dx=x*a+angle*z*b,dz=z*b-angle*x*a;
   const edge=shade*(.8+fault*4);
   vertex(t+dx*(.94+fault),u+dz*(.94+fault),top,edge);
   vertex(t+dx,u+dz,top-.018,edge*.81);
   vertex(t+dx,u+dz,h-.115,edge*.28);
  }
  for(let i=0;i<8;i++){
   const p=center+1+i*3,q=center+1+((i+1)%8)*3;
   indices.push(center,q,p,p,q,p+1,p+1,q,q+1,p+1,q+1,p+2,p+2,q+1,q+2);
  }
 }
 const bed=h+.026;
 function footing(from,to,width){
  const a=vertex(from,-width,bed,.24),b=vertex(from,width,bed,.21);
  const c=vertex(to,-width,bed,.21),d=vertex(to,width,bed,.24);
  indices.push(a,b,c,c,b,d);
 }
 footing(.12,4.43,.593);footing(4.43,5.76,.945);
 for(let i=0;i<7;i++){
  const phase=i*2.46;
  stone(.609+i*.584,Math.sin(phase)*.023,.28,.61+.025*Math.cos(i*4),.025*Math.sin(phase),bed+.032+.005*Math.cos(i*5),.74+.12*Math.sin(i*1.72));
 }
 for(let j=0;j<2;j++)for(let i=-1;i<=1;i++){
  stone(4.77+j*.66,i*.643,.32,.31,.008*Math.sin(j+i),bed+.038-.006*j,.72+.09*Math.cos(i*3+j));
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const stoneMat=materials.entryStoneMat.clone();
 stoneMat.side=THREE.DoubleSide;stoneMat.vertexColors=true;
 const mesh=new THREE.Mesh(geometry,stoneMat);
 mesh.receiveShadow=true;mesh.name=name;mesh.userData.publicWalkSupport=true;
 root.add(mesh);mesh.updateWorldMatrix(true,false);
 return mesh;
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
