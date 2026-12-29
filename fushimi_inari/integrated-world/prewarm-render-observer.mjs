// A successful main draw already built this exact batch. Exclude compileAsync
// callbacks and shadow cameras; a drawn LOD leaf does not warm its whole owner.
export function observePrewarmRenders(entries,{camera,service,isRendering}){
 const callbacks=new Map();
 for(const {object}of entries){
  if(!object.isMesh||Array.isArray(object.material)||callbacks.has(object))continue;
  const original=object.onAfterRender,owned=Object.hasOwn(object,'onAfterRender');
  // Match Object3D's six draw arguments without allocating an array per draw.
  function after(renderer,scene,view,geometry,drawMaterial,group){
   const material=object.material,version=material?.version;
   const result=original.call(this,renderer,scene,view,geometry,drawMaterial,group);
   if(view===camera&&isRendering()&&object.material===material&&material?.version===version)service.markRendered(object);
   return result;
  }
  callbacks.set(object,{original,owned,after});object.onAfterRender=after;
 }
 return {dispose(){for(const [object,{original,owned,after}]of callbacks){
  if(object.onAfterRender===after){if(owned)object.onAfterRender=original;else delete object.onAfterRender;}
 }callbacks.clear();}};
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
