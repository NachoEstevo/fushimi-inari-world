// Only generated, content-addressed precinct PNGs participate. Cache source
// promises, not material textures: each parser owns sampler and color-space state.
const sources=new Map();
// Refinement swaps these exported finishes for the shared world materials on
// every shrine mesh, so their nine maps were downloaded and decoded (about
// 4 MB) without ever being drawn. The names stay: refinement matches on them.
export const REPLACED_FINISHES=new Set(['MAT_Gold_Kanagu_Leaf','MAT_Granite_Stone_Moss','MAT_Vermilion_ShuIro']);
function dropReplacedMaps(json){
 for(const m of json.materials??[]){
  if(!REPLACED_FINISHES.has(m.name))continue;
  delete m.normalTexture;delete m.occlusionTexture;delete m.emissiveTexture;
  delete m.pbrMetallicRoughness?.baseColorTexture;delete m.pbrMetallicRoughness?.metallicRoughnessTexture;
 }
}
export function sharePrecinctImageSources(parser){
 dropReplacedMaps(parser.json);
 const load=parser.loadImageSource.bind(parser);
 parser.loadImageSource=(index,loader)=>{
  const image=parser.json.images[index],uri=image.uri;
  if(!/^\.\.\/assets\/textures\/precinct-shared\/[a-f0-9]{64}\.png$/.test(uri??''))return load(index,loader);
  const key=new URL(uri,parser.options.path).href;
  let source=sources.get(key);
  if(!source){source=load(index,loader);sources.set(key,source);source.catch(()=>{if(sources.get(key)===source)sources.delete(key);});}
  return source.then(texture=>texture.clone());
 };
 return {name:'PrecinctSharedImageSources'};
}

// GLTFLoader is finished choosing the colour spaces and UV sets, and
// shrine refinement has finished editing its materials. The same roof PNGs
// now have identical, immutable views in three buildings. WebGPU allocates
// per Texture, even if the decoded Source is already shared by the parsers.
const roofSlots=['map','normalMap','metalnessMap','roughnessMap'];
const sampling=['colorSpace','format','type','channel','flipY','wrapS','wrapT','magFilter','minFilter',
 'anisotropy','generateMipmaps','premultiplyAlpha','rotation','matrixAutoUpdate'];
function sameView(a,b){
 return sampling.every(k=>a[k]===b[k])&&a.offset.equals(b.offset)&&a.repeat.equals(b.repeat)&&
  a.center.equals(b.center)&&(a.matrixAutoUpdate||a.matrix.equals(b.matrix));
}

export function reuseRoofTextures(scene,views){
 scene.traverse(o=>{
  if(!o.isMesh)return;
  for(const m of [].concat(o.material)){
   if(m?.name!=='MAT_Hiwadabuki_Bark_Roof')continue;
   for(const key of roofSlots){
    const t=m[key];
    if(!t?.isTexture||!t.source||t.isRenderTargetTexture)continue;
    const first=views.get(t.source);
    if(!first)views.set(t.source,t);
    else if(first!==t&&sameView(first,t))m[key]=first;
   }
  }
 });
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
