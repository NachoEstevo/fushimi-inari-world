import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {siteStages} from './kyoto-site-stages.mjs';
import {footbridge,imakumanoBridge,cutting} from './kyoto-imakumano-bridges.mjs';
import {commuter} from './kyoto-imakumano-train.mjs';
import {imakumanoUV,shrineFinish,shrineLight} from './kyoto-imakumano-finish.mjs';
import {camphor,shrinePaving,shadeGrove,shrineTrees} from './kyoto-imakumano-grove.mjs';
import {hallFrame,shrineHall,eastGate,groveShrines,shrineOffice} from './kyoto-imakumano-shrine.mjs';
export {imakumanoRoute,replacesImakumanoShell} from './kyoto-imakumano-access.mjs';

// The two height fields share the same GSI samples on this seam. The
// central renderer stages the meshes together while each regional walk
// controller owns the part on its side of the boundary at Z = −2062.
export function drawImakumano(group,{ground},paint,block,cover,source){
 const root=new THREE.Group();group.add(root);
 cover.push({id:'imakumano-prayer-eave',floor:42.66,roofY:46.85,points:[
  [89.08,42.66,-1935.8],[94.02,42.66,-1935.45],[93.79,42.66,-1932.93],[88.84,42.66,-1933.31]
 ]});
 // Deck margins are part of railCrossing. Keep the road under public
 // control, with just the structural anchor blocks as solid objects.
 block(121.44,-2085.74,.34,.56);block(143.29,-2088.98,.34,.56);
 const sections=[
  ['Imakumano Bridge',132,-2074,11,16,148,imakumanoBridge,57],
  ['Railway footbridge',43,-2065,5,11,133,footbridge,43],
  ['Tōkaidō cutting',84,-2075,123,21,79,cutting,36],
  ['Imakumano precinct',94,-1939,23,29,83,shrinePaving],
  ['Imakumano worship hall',92,-1945,5.7,14.72,111,shrineHall,39],
  ['East torii and office',101,-1921,23,14,112,eastGate,37],
  ['Sacred camphor',108,-1938,8,10,143,camphor,47],
  ['Kumano path',92,-1944,20,22,62,groveShrines],
  ['Nagi-no-mori',93,-1941,23,28,75,shrineTrees]
 ].map(([name,x,z,w,d,r,draw,lod])=>({name,x,z,w,d,r,draw,lod}));
 let finish,trees,train,lamps=0;
 function build({name,draw},full){
  if(draw===shrineTrees){
   trees=shrineTrees(ground);root.add(trees.group);return trees.group;
  }
  const stone=draw===shrinePaving||draw===cutting||draw===footbridge||draw===imakumanoBridge;
  if(!stone&&!finish){
   finish=shrineFinish();finish.setLight(lamps);
  }
  const p=railParts(stone?cityUV:imakumanoUV);
  if(draw===shrineHall)shrineHall(p,full);
  else draw(p,ground,full);
  if(draw===eastGate)shrineOffice(p,ground);
  const mesh=p.flush(root,stone?paint.material:finish.material,'Kyoto · '+name+(full?'':' · distant'));
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  if(draw===shrineHall)mesh.geometry.rotateY(hallFrame.yaw).translate(hallFrame.x,hallFrame.y,hallFrame.z);
  if(!stone)shrineLight(mesh.geometry,ground);
  if(draw===shrinePaving)shadeGrove(mesh.geometry);
  if(draw===cutting&&!train)train=commuter(root,source,paint.material);
  return mesh;
 }
 const stage=siteStages(root,sections,build,value=>{
  lamps=value;finish?.setLight(value);
 },()=>{
  trees?.dispose();finish?.dispose();train?.dispose();train=null;
 });
 const update=stage.update;
 stage.update=(camera,time,options={})=>{
  update(camera);train?.update(camera,time,options);
 };
 return stage;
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
