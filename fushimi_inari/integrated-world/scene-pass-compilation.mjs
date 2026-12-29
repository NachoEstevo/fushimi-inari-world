import {REVISION} from 'three';
import {restorePrecompileTarget} from './renderer-precompile-state.mjs';

// r186 compiles at depth 0, but RenderPipeline reads its scene pass at depth 1.
// See https://github.com/mrdoob/three.js/issues/34681. Keep the workaround scoped
// to native submission; awaiting compilation must never retain renderer state.
export function compileScenePass(renderer,scenePass,scope,view,targetScene,{revision=REVISION}={}){
 if(renderer.hasInitialized?.()!==true)return Promise.reject(new Error('Initialize the renderer before compiling scene visuals'));
 scenePass.setup({renderer});
 const previous={target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),mrt:renderer.getMRT()};
 const contexts=renderer._renderContexts,mrt=scenePass.getMRT();
 const original=contexts?.get,descriptor=contexts&&Object.getOwnPropertyDescriptor(contexts,'get');
 let active=false;
 function selectContext(target,attachments,depth){
  const args=Array.from(arguments);
  if(active&&this===contexts&&target===scenePass.renderTarget&&attachments===mrt&&(depth===undefined||depth===0))args[2]=1;
  return original.apply(this,args);
 }
 try{
  renderer.setRenderTarget(scenePass.renderTarget);renderer.setMRT(mrt);
  if(String(revision)==='186'&&typeof original==='function'){
   contexts.get=selectContext;active=true;
  }
  // An initialized r186 renderer selects the context synchronously, before its
  // first await. Preserve its native promise and synchronous error behavior.
  return renderer.compileAsync(scope,view,targetScene);
 }finally{
  restorePrecompileTarget(renderer,previous,{revision});
  active=false;
  if(contexts?.get===selectContext){
   if(descriptor)Object.defineProperty(contexts,'get',descriptor);else delete contexts.get;
  }
  try{renderer.setRenderTarget(previous.target,previous.face,previous.mip);}
  finally{renderer.setMRT(previous.mrt);}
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
