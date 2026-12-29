import {REVISION} from 'three/webgpu';

// Takeya sits beside the existing Shin-ike probe. Borrow its prefiltered
// environment for local opaque glazing; this creates no camera, target or map.
export function createPondGlazingReflections(root){
 const meshes=[],originals=new Map();let disposed=false;
 const shop=root.getObjectByName('Takeya mapped timber and open frontage R89');
 shop?.traverse(object=>{
  if(!object.isMesh)return;
  const materials=[object.material].flat().filter(material=>material?.userData.architecturalGlazing===true);
  if(!materials.length)return;meshes.push(object);
  for(const material of materials)if(!originals.has(material))originals.set(material,{map:material.envMap,intensity:material.envMapIntensity});
 });
 function setEnvironment(texture){
  if(disposed)return;
  for(const [material,original]of originals){
   const next=texture??original.map;if(material.envMap===next)continue;
   const equivalent=material.envMap?.isPMREMTexture&&material.envMap?.isCubeTexture&&next?.isPMREMTexture&&next?.isCubeTexture;
   material.envMap=next;material.envMapIntensity=texture?.isTexture ? .65 : original.intensity;
   if(REVISION!=='187'||!equivalent)material.needsUpdate=true;
  }
 }
 return {meshes,setEnvironment,get stats(){return {meshes:meshes.length,materials:originals.size,extraCaptures:0,extraTargets:0};},
  dispose(){if(disposed)return;setEnvironment(null);disposed=true;originals.clear();}};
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
