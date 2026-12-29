// Keep original maps while limiting their exaggerated bare-wood contrast at
// walking distance. Instance tint remains active (multiply, never overwrite).
export function toriiMaterials(legacy,{separateInk=false}={}){
  const fresh=legacy.torii.fresh.clone();
  fresh.normalScale.set(.45,.45);fresh.roughness=.4;fresh.clearcoat=.35;
  const weathered=legacy.torii.weathered.clone();
  weathered.normalScale.set(.55,.55);weathered.roughness=.78;
  weathered.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= mix(vec3(0.60,0.075,0.018), texture2D(map, vMapUv).rgb, 0.30);');
  };
  weathered.customProgramCacheKey=()=> 'original-torii-wear-r04';
  const beam=legacy.materials.vermilionMat.clone();
  beam.color.set(0xffffff);beam.normalScale.set(.18,.18);beam.roughness=.57;
  beam.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= mix(vec3(0.68,0.075,0.012), texture2D(map, vMapUv).rgb, 0.10);');
  };
  beam.customProgramCacheKey=()=> 'original-painted-beam-r04';
  if(separateInk){
    // The old column colour/normal maps contain baked, identical donor text.
    // Reuse the original unlettered timber maps below our separate curved ink.
    for(const mat of [fresh,weathered]){
      mat.map=legacy.materials.vermilionMat.map;
      mat.normalMap=legacy.materials.vermilionMat.normalMap;
      mat.roughnessMap=null;
    }
    fresh.color.set(0xd94816);weathered.color.set(0xffffff);
    fresh.normalScale.set(.22,.22);weathered.normalScale.set(.38,.38);
  }
  return {fresh,weathered,beam};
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
