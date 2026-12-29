import {Color, Mesh, MeshBasicMaterial, Scene} from 'three/webgpu';

// A small, interpretive reflection surrogate, never added to the world. Source
// geometry is borrowed, while material and scene ownership remain local.
export const STATION_PROXY_LIMITS=Object.freeze({meshes:40,triangles:30000,batch:8});
export async function createStationReflectionProxy(station,{yieldStage=()=>new Promise(resolve=>setTimeout(resolve,0))}={}){
 if(!station?.group?.traverse)throw new TypeError('Station proxy requires a station group');
 const scene=new Scene();scene.name='Station reflection surrogate';scene.background=new Color('#aabdc2');
 const materials=new Map(), candidates=[];
 const stats={meshes:0,triangles:0,skipped:0,sourceMeshes:0,method:'bounded station geometry surrogate'};
 station.group.updateWorldMatrix(true,true);
 station.group.traverse(object=>{if(object.isMesh)candidates.push(object);});
 stats.sourceMeshes=candidates.length;
 const visible=object=>{for(let p=object;p&&p!==station.group.parent;p=p.parent)if(!p.visible)return false;return true;};
 const materialFor=original=>{
  if(!materials.has(original))materials.set(original,new MeshBasicMaterial({color:original.color??0xffffff,side:original.side}));
  return materials.get(original);
 };
 try{
  for(let i=0;i<candidates.length;i++){
   const source=candidates[i], original=Array.isArray(source.material)?source.material:[source.material];
   const count=source.geometry?.index?.count??source.geometry?.attributes?.position?.count??0;
   const triangles=Math.ceil(count/3);
   if(!visible(source)||source.isSkinnedMesh||source.isInstancedMesh||!source.geometry?.attributes?.position||
      !original.length||original.some(m=>!m||m.transparent||m.opacity<1||m.transmission>0)||
      stats.meshes>=STATION_PROXY_LIMITS.meshes||stats.triangles+triangles>STATION_PROXY_LIMITS.triangles){stats.skipped++;}
   else{
    const mapped=original.map(materialFor), mesh=new Mesh(source.geometry,Array.isArray(source.material)?mapped:mapped[0]);
    mesh.matrixAutoUpdate=false;mesh.matrix.copy(source.matrixWorld);mesh.matrixWorldNeedsUpdate=true;mesh.name=source.name;
    scene.add(mesh);stats.meshes++;stats.triangles+=triangles;
   }
   if((i+1)%STATION_PROXY_LIMITS.batch===0)await yieldStage();
  }
  return {scene,stats,dispose(){for(const material of materials.values())material.dispose();scene.clear();}};
 }catch(error){for(const material of materials.values())material.dispose();scene.clear();throw error;}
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
