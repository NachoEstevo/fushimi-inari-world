import {compileSelectedVisuals} from './scoped-compilation.mjs';

// Welcome owns the renderer here. Prime the real pond views and both retained
// targets before a walker can encounter the expensive first PMREM submission.
// A distant station can warm the graph with placeholders; its images stream
// near the walking route and the first stable, real appearance is captured there.
export async function prepareShinikeForWalking({probe,water,camera,scene,quality,detailChunks,canopy,textureStreaming,
 restoreView,settle,getLights,getAppearanceKey,waitForTextures=true,compile=compileSelectedVisuals,now=()=>performance.now()}={}){
 const position=probe.position;
 if(!position)return {prepared:false,captures:0,error:null};
 const probeCamera=camera.clone();probeCamera.position.copy(position);
 try{
  if(waitForTextures)await textureStreaming.prepareAt(position);
  // Use the same spatial owners as walking. Warming from the station's
  // dormant pond groups would omit local buildings, rails and their shaders.
  detailChunks.update(probeCamera,now()/1000,quality.detailScale,true);
  canopy?.update(probeCamera);
  const result=await probe.prepare({settle,appearanceKey:waitForTextures?getAppearanceKey?.():undefined});
  if(!result.prepared&&result.captures===0)return result;
  // Assigning the custom environment can change the receiver's node bindings.
  await compile(quality,scene,[water],camera,{batchSize:1,reuseRenderScene:true,includeHiddenRoots:true,getLights});
  await settle();
  return result;
 }finally{restoreView();}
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
