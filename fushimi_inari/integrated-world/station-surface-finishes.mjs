import * as THREE from 'three';
import {createStationSurfaceTextures,STATION_CONTACT_BOUNDS} from './station-surface-textures.mjs';

// High-only finish owner. Tags are assigned before the builder batches geometry;
// color alone cannot distinguish walls from train interiors, seats or ballast.
export function createStationSurfaceFinishes(station,bindings){
 const selected=bindings.filter(({upgraded})=>!Array.isArray(upgraded)&&['platform-deck','platform-wall'].includes(upgraded?.userData.stationSurfaceRole));
 const stats={materials:0,textures:0,textureBytes:0,geometryUVs:0,extraDraws:0,enabled:false};
 if(!selected.length)return {stats,setEnabled(){},dispose(){}};
 let resources=null,disposed=false;
 function initialize(){
 const baked=selected.every(({mesh,upgraded:m})=>mesh.geometry.hasAttribute('uv1')&&m.aoMap?.channel===1);
 const textures=createStationSurfaceTextures(station?.spec?.platformFloor,!baked),materials=new Map(),geometries=new Map();
 const records=selected.map(({mesh,upgraded:base})=>{
  const role=base.userData.stationSurfaceRole,deck=role==='platform-deck';
  if(!materials.has(base)){
   const material=base.clone(),maps=deck?textures.deck:textures.wall;
   material.name=`High station ${role}`;material.userData={...base.userData,stationSurfaceFinish:true};
   material.map=maps.map;material.normalMap=maps.normalMap;material.normalScale.set(1,1);
   material.bumpMap=null;material.bumpScale=0;material.roughnessMap=maps.roughnessMap;
   material.roughness=deck?1:.98;material.metalness=0;
   if(!baked)material.aoMap=deck?textures.contact:maps.roughnessMap;
   material.aoMapIntensity=1;
   material.emissiveIntensity=0;material.envMapIntensity=deck?.35:.3;
   // Same paint in both tiers. Only the encoding and relief change.
   materials.set(base,material);
  }
  const sourceGeometry=mesh.geometry;
  if(!baked&&deck&&!geometries.has(sourceGeometry)){
   const geometry=sourceGeometry.clone(),p=geometry.attributes.position,uv=new Float32Array(p.count*2),b=STATION_CONTACT_BOUNDS;
   for(let i=0;i<p.count;i++){uv[i*2]=(p.getX(i)-b.minX)/(b.maxX-b.minX);uv[i*2+1]=(p.getZ(i)-b.minZ)/(b.maxZ-b.minZ);}
   geometry.setAttribute('uv1',new THREE.Float32BufferAttribute(uv,2));geometries.set(sourceGeometry,geometry);
  }
  return {mesh,base,high:materials.get(base),sourceGeometry,highGeometry:deck&&!baked?geometries.get(sourceGeometry):sourceGeometry};
 });
 const maps=new Set([textures.contact,...Object.values(textures.deck),...Object.values(textures.wall)].filter(Boolean));
 stats.materials=materials.size;stats.textures=maps.size;stats.textureBytes=[...maps].reduce((n,t)=>n+t.image.data.byteLength,0);stats.geometryUVs=geometries.size;
 return {records,materials,geometries,maps};
 }
 function setEnabled(value){
  if(disposed)return;stats.enabled=Boolean(value);
  if(stats.enabled&&!resources)resources=initialize();
  for(const r of resources?.records??[]){r.mesh.material=stats.enabled?r.high:r.base;r.mesh.geometry=stats.enabled?r.highGeometry:r.sourceGeometry;}
 }
 return {stats,setEnabled,dispose(){if(disposed)return;setEnabled(false);disposed=true;if(resources){for(const m of resources.materials.values())m.dispose();for(const g of resources.geometries.values())g.dispose();for(const t of resources.maps)t.dispose();}}};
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
