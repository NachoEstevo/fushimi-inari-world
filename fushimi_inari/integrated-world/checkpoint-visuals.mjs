import * as THREE from 'three';

// Static residency metadata is already in world space. Inspect dormant roots
// without activating them; callers keep the live world as the sole owner.
export async function collectCheckpointVisuals({scene,position,residencyRoots=new Set(),residencyBounds=new Map(),radius=180,
 yieldWork=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0)),now=()=>performance.now()}){
 const stack=[{object:scene,bounds:null}],selected=[],sphere=new THREE.Sphere();
 let visited=0,skippedLarge=0,sliceStart=now();
 const boundsDistance=bounds=>typeof bounds?.distanceToPoint==='function'?bounds.distanceToPoint(position):Infinity;
 while(stack.length){
  if(++visited%128===0||now()-sliceStart>=4){await yieldWork();sliceStart=now();}
  const {object,bounds:inherited}=stack.pop(),bounds=residencyBounds.get(object)??inherited;
  if(!object.visible&&!residencyRoots.has(object)&&!object.parent?.isLOD)continue;
  if(residencyBounds.has(object)&&boundsDistance(bounds)>radius)continue;
  if(object.isMesh||object.isLine||object.isPoints||object.isSprite){
   const geometry=object.geometry;
   let local=object.isInstancedMesh?object.boundingSphere:geometry?.boundingSphere;
   if(!local&&!bounds&&geometry&&geometry.attributes.position?.count<=30000&&!object.isInstancedMesh){geometry.computeBoundingSphere();local=geometry.boundingSphere;}
   if(local){sphere.copy(local).applyMatrix4(object.matrixWorld);if(sphere.distanceToPoint(position)<=radius)selected.push(object);}
   else if(boundsDistance(bounds)<=radius)selected.push(object);
   else if(geometry)skippedLarge++;
  }
  for(let i=object.children.length-1;i>=0;i--)stack.push({object:object.children[i],bounds});
 }
 // A selected visual can own nested visuals. Borrow its hierarchy once.
 const selectedSet=new Set(selected),objects=selected.filter(object=>{for(let parent=object.parent;parent;parent=parent.parent)if(selectedSet.has(parent))return false;return true;});
 return {objects,visited,skippedLarge,radius};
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
