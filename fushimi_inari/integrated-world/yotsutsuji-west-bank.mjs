import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {forestFloor} from './forest-floor.mjs';

// The small roof immediately downhill from the annex is anonymous in the
// map. Its four corners belong to OSM way/626342338. The GSI ortho at
// 18/229944/103862 is partly occluded by trees. Keep the mass low beneath
// the neighbouring room datum, with inferred timber, eaves and ventilation.
// No shop, religious use, public entrance or lettering is assigned.
export function westBankBuilding(root,features,ground,positions,materials,wood){
 const id='way/626342338',ring=features.buildings?.find(p=>p.id===id)?.points;
 if(ring?.length!==5)return null;
 const [[ax,,az],[bx,,bz],[cx,,cz],[dx,,dz]]=ring;
 const w=Math.hypot(bx-ax,bz-az),d=Math.hypot(cx-bx,cz-bz);
 if(Math.hypot(ax-783.05,az+208.49)>.05||Math.abs(w-2.938)>.02||Math.abs(d-3.607)>.02)return null;
 const yaw=-Math.atan2(bz-az,bx-ax),c=Math.cos(yaw),s=Math.sin(yaw);
 const point=(x,z)=>[ax+c*x+s*z,az-s*x+c*z];
 if(Math.hypot(point(0,d)[0]-dx,point(0,d)[1]-dz)>.01)return null;
 const floor=forestFloor(positions,ground);
 const levels=ring.slice(0,4).map(([x,,z])=>floor(x,z)??ground(x,z));
 if(!levels.every(Number.isFinite))return null;
 const base=Math.min(...levels)-.26,seat=Math.max(...levels)+.10;
 const height=Math.min(2.18,162.86-seat);
 if(height<1.65||base>=seat)return null;
 const group=new THREE.Group();group.name='Yotsutsuji · downhill roof '+id;
 group.position.set(ax,seat,az);group.rotation.y=yaw;
 const parts=staticParts(group),frame=materials.blackNemakiMat,roof=materials.roofMat;
 parts.box(w,seat-base,d,w/2,(base-seat)/2,d/2,materials.stoneMat.clone());
 parts.box(w,height,d,w/2,height/2,d/2,wood);
 for(const y of [.09,height-.08]){
   parts.box(w+.09,.09,.06,w/2,y,-.02,frame);
   parts.box(.06,.09,d+.05,w+.02,y,d/2,frame);
 }
 for(let k=0;k<=10;k++)parts.box(.045,height-.14,.05,k*w/10,height/2,-.024,wood);
 for(let k=0;k<=12;k++)parts.box(.05,height-.14,.045,w+.024,height/2,d*k/12,wood);
 for(const z of [1.05,2.53]){
   parts.box(.055,.52,1.06,w+.06,height-.57,z,frame);
   for(let j=0;j<6;j++){
     const g=new THREE.BoxGeometry(.044,.059,1.02);
     g.rotateZ(-.26).translate(w+.099,height-.78+j*.082,z);parts.put(g,wood);
   }
 }
 // Paired roof planes and solid gable infills cast a continuous shadow.
 const eave=.17,pitch=.26,half=w/2+eave;
 for(const sign of [-1,1]){
   const g=new THREE.BoxGeometry(half/Math.cos(pitch),.09,d+2*eave);
   g.rotateZ(-sign*pitch).translate(w/2+sign*half/2,height+Math.tan(pitch)*(w-half)/2,d/2);
   parts.put(g,roof);
 }
 for(const z of [0,d]){
   const triangle=[0,height,z,w/2,height+w/2*Math.tan(pitch),z,w,height,z];
   parts.sheet(z===0?triangle:[...triangle.slice(6),...triangle.slice(3,6),...triangle.slice(0,3)],wood);
 }
 parts.box(.15,.115,d+2*eave+.05,w/2,height+w/2*Math.tan(pitch)+.026,d/2,roof);
 for(const side of [-1,1])parts.beam([w/2+side*half,height-.091,-eave],[w/2+side*half,height-.091,d+eave],.052,roof,.052,8);
 const stats=parts.flush();
 group.userData={id,stats,base,seat,height};root.add(group);return group.userData;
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
