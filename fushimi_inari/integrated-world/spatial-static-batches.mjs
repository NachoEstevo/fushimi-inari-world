import * as THREE from 'three';
import {indexStaticTriangles,packStaticVectors} from './static-vertex-index.mjs';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Late builders can attach translated groups after an earlier world update.
// Bake only current world matrices; otherwise local geometry lands at origin.
export function batchStaticScene(root,retained=new Set(),cellSize=128,residencyRetained=new Set()){
 root.updateMatrixWorld(true);
 const buckets=new Map(),meshes=[],sectors=new Map(),residencyEntries=[];
 const center=new THREE.Vector3(),worldBox=new THREE.Box3(),toRoot=new THREE.Matrix4();
 function sectorFor(object){
  if(!object.geometry.boundingSphere)object.geometry.computeBoundingSphere();
  center.copy(object.geometry.boundingSphere.center).applyMatrix4(object.matrixWorld);
  const cell=[Math.floor(center.x/cellSize),Math.floor(center.z/cellSize)],key=cell.join(',');
  if(!sectors.has(key))sectors.set(key,{bounds:new THREE.Box3(),retained:[]});
  const sector=sectors.get(key);
  if(!object.geometry.boundingBox)object.geometry.computeBoundingBox();
  sector.bounds.union(worldBox.copy(object.geometry.boundingBox).applyMatrix4(object.matrixWorld));
  return {cell,sector};
 }
 root.traverseVisible(object=>{
  if(!object.isMesh||object.isInstancedMesh)return;
  if(retained.has(object)){if(residencyRetained.has(object))sectorFor(object).sector.retained.push(object);return;}
  if(Array.isArray(object.material))return;
  // Repeated props share geometry; scanning every vertex again for every
  // placement makes preparation scale with instances instead of unique assets.
  const {cell}=sectorFor(object);
  const key=cell.join(',')+':'+object.material.uuid+Object.keys(object.geometry.attributes).sort().join(',')+Boolean(object.geometry.index)+`:${object.castShadow}:${object.receiveShadow}`;
  if(!buckets.has(key))buckets.set(key,{cell,objects:[]});buckets.get(key).objects.push(object);
 });
 let mergedBatches=0,sourceMeshes=0;
 const inverseRoot=root.matrixWorld.clone().invert();
 for(const {cell,objects}of buckets.values()){
  sourceMeshes+=objects.length;
  if(objects.length<2){meshes.push(objects[0]);residencyEntries.push({object:objects[0],cell});continue;}
  const geometries=objects.map(object=>{
   const copy=object.geometry.clone();
   // Three recomputes both bounds during applyMatrix4 if they exist. The
   // merge reads attributes and indices only; sectorFor kept the world bounds.
   copy.boundingBox=null;
   copy.boundingSphere=null;
   return copy.applyMatrix4(toRoot.multiplyMatrices(inverseRoot,object.matrixWorld));
  });
  const merged=mergeGeometries(geometries,false);geometries.forEach(g=>g.dispose());
  if(!merged){meshes.push(...objects);residencyEntries.push(...objects.map(object=>({object,cell})));continue;}
  // Only new batches are ours to rewrite. Singletons may still serve as
  // original sources for colliders, animation or other placements.
  indexStaticTriangles(merged);
  packStaticVectors(merged);
  const mesh=new THREE.Mesh(merged,objects[0].material);
  mesh.name=`Static sector ${cell.join(',')}`;mesh.userData.staticSector=cell;
  mesh.castShadow=objects[0].castShadow;mesh.receiveShadow=objects[0].receiveShadow;
  root.add(mesh);objects.forEach(o=>o.removeFromParent());meshes.push(mesh);residencyEntries.push({object:mesh,cell});mergedBatches++;
 }
 root.updateMatrixWorld(true);
 // These render leaves have finished their placement. Retained animation and
 // hierarchy owners remain automatic. r180 honors matrixWorldAutoUpdate even
 // when the Scene forces an update; older Three versions only skip composition.
 const frozen=meshes.filter(mesh=>mesh.children.length===0),freezeWorld=Number(THREE.REVISION)>=180;
 for(const mesh of frozen){mesh.matrixAutoUpdate=false;if(freezeWorld)mesh.matrixWorldAutoUpdate=false;}
 // All material batches and retained interactive leaves in a sector share one
 // residency envelope, preventing roof/body fragments at the range boundary.
 for(const [key,sector]of sectors){
  const bounds=sector.bounds.getBoundingSphere(new THREE.Sphere());
  for(const object of sector.retained)residencyEntries.push({object,cell:key.split(',').map(Number)});
  sector.sphere=bounds;
 }
 for(const entry of residencyEntries){entry.bounds=sectors.get(entry.cell.join(',')).sphere;delete entry.cell;}
 return {meshes,residencyEntries,mergedBatches,sourceMeshes,frozenTransforms:frozen.length,
  // Explicit relocation remains possible without turning per-frame work back on.
  refreshTransforms(){for(const mesh of frozen){mesh.matrixWorldAutoUpdate=true;mesh.updateMatrix();mesh.updateWorldMatrix(true,false);if(freezeWorld)mesh.matrixWorldAutoUpdate=false;}}};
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
