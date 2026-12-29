import {REVISION} from 'three';

// r186/r187 evaluate source colorNode alpha in a colorless ShadowMaterial, but
// unbound MaterialReferenceNodes still read frame.material. Preserve the real
// source owner for shadow uniforms, including work queued by compileAsync.
// r187 source-material cache tracking does not change MaterialReferenceNode's
// frame owner. Other overrides and unverified revisions retain their native path.
export function installShadowMaterialSource(renderer,{revision=REVISION}={}){
 const manager=renderer?._nodes,original=manager?.getNodeFrameForRender;
 if(!['186','187'].includes(String(revision))||typeof original!=='function')return {dispose(){}};
 const descriptor=Object.getOwnPropertyDescriptor(manager,'getNodeFrameForRender');let active=true;
 function sourceFrame(renderObject){
  const frame=original.call(this,renderObject);
  if(active&&renderObject.material?.isShadowPassMaterial===true){
   let source=renderer._currentSourceMaterial;
   if(!source?.isMaterial||source.isShadowPassMaterial){
    const materials=renderObject.object?.material;
    source=Array.isArray(materials)?materials[renderObject.group?.materialIndex]:materials;
   }
   if(!source?.isMaterial||source.isShadowPassMaterial)source=renderObject._sourceMaterial;
   if(source?.isMaterial&&!source.isShadowPassMaterial)frame.material=source;
  }
  return frame;
 }
 manager.getNodeFrameForRender=sourceFrame;
 return {dispose(){
  if(!active)return;active=false;
  if(manager.getNodeFrameForRender===sourceFrame){
   if(descriptor)Object.defineProperty(manager,'getNodeFrameForRender',descriptor);else delete manager.getNodeFrameForRender;
  }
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
