import * as THREE from 'three';
import {makeKeihanStreetGroundMask} from './keihan-street-ground.mjs';

// World metres. Keep a neutral border for clamp-to-edge samples beyond the
// town. UV1 carries the street field and UV0 repeats aggregate every 4 m.
export const roadField={x:-364,z:-396,width:320,depth:580,scale:4};
export function streetSignature(layout){
 if(!layout)return null;
 let h=2166136261;
 for(const {a,b,radius}of layout.segments){
  for(const v of [...a,...b,radius])h=Math.imul(h^Math.round(v*10000),16777619);
 }
 return (h>>>0).toString(16);
}

export async function loadStreetFinish(features){
 if(!globalThis.document?.createElementNS)return null;
 const loader=new THREE.TextureLoader();
 const matching=streetSignature(makeKeihanStreetGroundMask(features))==='91398a07';
 const [aggregate,field,ballast,relief]=await Promise.all([
  loader.loadAsync(new URL('../assets/textures/streets/asphalt-04.webp',import.meta.url).href).catch(()=>null),
  matching?loader.loadAsync(new URL('../assets/textures/streets/approach-v1.webp?v=han-eikai-580',import.meta.url).href).catch(()=>null):null,
  loader.loadAsync(new URL('../assets/textures/streets/ballast-diff.webp',import.meta.url).href).catch(()=>null),
  loader.loadAsync(new URL('../assets/textures/streets/ballast-nor_gl.webp',import.meta.url).href).catch(()=>null)
 ]);
 if(aggregate){
  aggregate.name='Inari · asphalt aggregate';
  aggregate.wrapS=aggregate.wrapT=THREE.RepeatWrapping;
  aggregate.colorSpace=THREE.SRGBColorSpace;
  aggregate.anisotropy=4;
 }
 if(field){
  field.name='Inari · roadside contact, wear and mineral ground';
  field.flipY=false;field.channel=1;
  field.colorSpace=THREE.NoColorSpace;
 }
 for(const t of [ballast,relief])if(t){
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
  t.colorSpace=t===ballast?THREE.SRGBColorSpace:THREE.NoColorSpace;
  t.name=t===ballast?'Inari · angular ballast':'Inari · stone relief';
 }
 return {aggregate,field,ballast,relief};
}

// A single convention for street meshes split by spatial cell, and for the
// short hand-fitted bridge and station patches that connect them.
export function finishRoadSurface(geometry,material,maps){
 if(!maps)return;
 const {aggregate,field}=maps,{position:p}=geometry.attributes;
 if(aggregate){
  const uv=new Float32Array(2*p.count);
  for(let i=0;i<p.count;i++){
   uv[2*i]=p.getX(i)/4;
   uv[2*i+1]=p.getZ(i)/4;
  }
  geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  material.map=aggregate;
  material.bumpMap=aggregate;material.bumpScale=.018;
  material.color.set('#adb8b9');
 }
 if(field){
  contactSurface(geometry,material,field);
  material.roughnessMap=field;material.roughness=.97;
 }
}

export function contactSurface(geometry,material,field){
 if(field){
  const {x,z,width,depth}=roadField,p=geometry.attributes.position;
  const uv=new Float32Array(2*p.count);
  for(let i=0;i<p.count;i++){
   uv[2*i]=(p.getX(i)-x)/width;
   uv[2*i+1]=(p.getZ(i)-z)/depth;
  }
  geometry.setAttribute('uv1',new THREE.BufferAttribute(uv,2));
  material.aoMap=field;
 }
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
