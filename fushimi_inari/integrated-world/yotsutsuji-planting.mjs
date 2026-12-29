import * as THREE from 'three';
import {leafClusterMaterial} from './leaf-cluster.mjs';

// A low, clipped evergreen bank above the descending torii, and two much
// more open crowns. Small leaf sprays share the forest cutout and batch.
// Reference: zekkeikana.com/kyoto/fusimiku/fushimiinari/yotsutsuji12.jpg
export function outlookLeaves(parts){
 const positions=[],normals=[],uv=[],colors=[];
 const tint=new THREE.Color(),point=new THREE.Vector3(),axis=new THREE.Vector3(),up=new THREE.Vector3();
 let seed=40221;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const corners=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];
 function clump(x,y,z,r,hedge){
   for(let i=0,n=hedge?34:36;i<n;i++){
     const angle=(i+rand()*.52)*2.39996;
     const a=Math.cos(angle),b=Math.sin(angle),t=(i+.5)/n*1.64-.65;
     const d=Math.sqrt(1-t*t)*r*(.48+rand()*.30),lift=t*r*.56;
     const size=r*(hedge?.54:.65)*(.85+rand()*.55);
     const pitch=rand()*.9-.12,cos=Math.cos(pitch),sin=Math.sin(pitch);
     axis.set(-b,0,a).multiplyScalar(size);
     up.set(a*sin,cos,b*sin).multiplyScalar(size);
     tint.set(hedge?(i%4?'#759358':'#a0aa6a'):(i%3?'#80a571':'#b1bd7b'));
     tint.multiplyScalar(.58+.38*t+rand()*.53);
     for(const [u,v] of corners){
       point.set(x+a*d,y+lift,z+b*d).addScaledVector(axis,u-.5).addScaledVector(up,v-.5);
       positions.push(point.x,point.y,point.z);
       normals.push(-a*.62,-.785,-b*.62);
       colors.push(tint.r,tint.g,tint.b);uv.push(u,v);
     }
   }
 }
 return {clump,flush(){
   if(!positions.length)return;
   const leaves=typeof document!=='undefined'?leafClusterMaterial():
     new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9});
   const geometry=new THREE.BufferGeometry();
   for(const [name,values,size]of [['position',positions,3],['normal',normals,3],['uv',uv,2],['color',colors,3]]){
     geometry.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
   }
   parts.put(geometry,leaves,false);
 }};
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
