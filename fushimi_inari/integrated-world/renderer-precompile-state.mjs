import {REVISION} from 'three';

// r187 queues target restoration with each compile item. Our scene-pass, city
// and station compilers restore their temporary target after submission, so
// each later native slice must restore the current outside view, not that
// temporary target. Otherwise the output quad samples its own attachments.
export function installPrecompileStateRestoration(renderer,{revision=REVISION}={}){
 const original=renderer?._beginPreCompile;
 const enabled=String(revision)==='187'&&typeof original==='function';
 if(!enabled)return {enabled:false,dispose(){}};
 const descriptor=Object.getOwnPropertyDescriptor(renderer,'_beginPreCompile');let active=true;
 function begin(state){
  if(!active||this!==renderer||state?.item==null)return original.apply(this,arguments);
  const outside={target:this.getRenderTarget(),face:this.getActiveCubeFace(),mip:this.getActiveMipmapLevel(),mrt:this.getMRT()};
  const result=original.apply(this,arguments);
  // Native begin consumes renderTarget/MRT/context and material side. Change
  // only the later finish destination, including resumes after native yields.
  restorePrecompileTarget(this,outside,{revision});return result;
 }
 renderer._beginPreCompile=begin;
 return {enabled:true,dispose(){
  if(!active)return;active=false;
  if(renderer._beginPreCompile===begin){
   if(descriptor)Object.defineProperty(renderer,'_beginPreCompile',descriptor);else delete renderer._beginPreCompile;
  }
 }};
}

// The first item begins synchronously while a scoped compiler's temporary
// target is still bound. Repair its destination before that caller restores
// outside state; later items and scheduler resumes use the installer above.
export function restorePrecompileTarget(renderer,previous,{revision=REVISION}={}){
 const state=renderer?._precompilationState;
 if(String(revision)!=='187'||state?.item==null)return false;
 Object.assign(state,{outputRenderTarget:previous.target,activeCubeFace:previous.face,
  activeMipmapLevel:previous.mip,outputMRT:previous.mrt});
 return true;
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
