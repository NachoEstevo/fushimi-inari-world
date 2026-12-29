import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {visitorAssetURL} from './visitor-wardrobe.mjs';
import {createVisitorClothTexture,prepareVisitorTemplate} from './visitor-appearance.mjs';

// The desk, the shrine visitors and the shopping street use the same
// three files. Keep their immutable sources with this world only.
const worlds=new WeakMap();

function releaseSource(asset){
 const geometries=new Set(),materials=new Set(),skeletons=new Set();
 asset.scene.traverse(o=>{
  if(!o.isMesh)return;
  geometries.add(o.geometry);
  if(o.skeleton)skeletons.add(o.skeleton);
  for(const m of [o.material].flat())materials.add(m);
 });
 for(const g of geometries)g.dispose();
 for(const m of materials)m.dispose();
 for(const s of skeletons)s.dispose();
}

function createLibrary(loadAsset){
 const sources=new Map(),prepared=new Map();
 const loader=loadAsset?null:new GLTFLoader();
 let clothTexture;
 function load(file){
  if(!sources.has(file)){
   const request=Promise.resolve().then(()=>loadAsset?loadAsset(file):loader.loadAsync(visitorAssetURL(file)));
   // A failed request should not prevent a later part of the walk retrying.
   request.catch(()=>sources.delete(file));
   sources.set(file,request);
  }
  return sources.get(file);
 }
 function fit(asset,armFactor=.85){
  let variants=prepared.get(asset);
  if(!variants){variants=new Map();prepared.set(asset,variants);}
  if(!variants.has(armFactor)){
   clothTexture??=createVisitorClothTexture();
   variants.set(armFactor,prepareVisitorTemplate(asset,{clothTexture,armFactor}));
  }
  return variants.get(armFactor);
 }
 function dispose(){
  for(const variants of prepared.values())for(const model of variants.values())model.dispose();
  prepared.clear();clothTexture?.dispose();
  // Injected sources remain the property of their caller. In-flight
  // production requests release their geometry even after a restart.
  if(!loadAsset)for(const request of sources.values())request.then(releaseSource,()=>{});
  sources.clear();
 }
 return {load,fit,dispose,users:0};
}

function library(root){
 if(!worlds.has(root))worlds.set(root,createLibrary());
 return worlds.get(root);
}

// Reception may start before either crowd. It modifies a separate copy
// of the robe and owns its meshes independently of the walking routes.
export const receptionSource=root=>library(root).load('Kimono_Female');

export function openVisitorModels(root,loadAsset){
 const models=loadAsset?createLibrary(loadAsset):library(root);
 models.users++;
 let closed=false;
 return {load:models.load,fit:models.fit,dispose(){
  if(closed)return;
  closed=true;
  if(--models.users)return;
  if(!loadAsset)worlds.delete(root);
  models.dispose();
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
