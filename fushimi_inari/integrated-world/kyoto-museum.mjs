import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {siteStages} from './kyoto-site-stages.mjs';
import {basin,benches,courtTrees} from './kyoto-museum-access.mjs';
import {museumUV,museumFinish,lightMuseum} from './kyoto-museum-finish.mjs';
import {meiji,meijiHall} from './kyoto-museum-meiji.mjs';
import {heisei,modernWing,perimeter,southEntry,turnstiles} from './kyoto-museum-modern.mjs';
import {bollards,pavingFinish} from './kyoto-museum-paving.mjs';
import {stones,shrubs,sculptureGarden,museumGarden,museumPaving} from './kyoto-museum-court.mjs';
import {thinker,fountain,fountainJets} from './kyoto-museum-fountain.mjs';
export {museumLevel,replacesMuseumShell,museumRoute} from './kyoto-museum-access.mjs';

function boundaries(block,cover){
 for(const [x,z] of turnstiles)block(x,z,.43,1.47);
 for(const [x,z] of bollards)block(x,z,.21,.21);
 for(const [x,z,r] of shrubs)block(x,z,1.31*r,1.31*r);
 for(const [x,z,r] of courtTrees)block(x,z,r*.59,r*.59);
 for(const [x,z] of stones)block(x,z,1.66,1.66);
 for(const [x,z] of benches){
  const a=Math.atan2(basin.x-x,basin.z-z);
  const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
  block(x,z,2.48*c+.56*s,2.48*s+.56*c);
 }
 block(...thinker,.98,1.09);
 block(-47.71,-2467.1,11.18,4.58);
 block(-27.74,-2483.56,7.81,35.84);
 block(-27.97,-2462.94,6.71,.63);
 for(const [x,z] of [[-94.12,-2538.03],[-92.55,-2558.96]])block(x,z,6.41,5.52);
 block(-92.79,-2548.54,1.71,15.3);
 cover.push({id:'museum-south-gate',floor:39.1,roofY:43.6,points:[
  [-53.23,39.1,-2470.35],[-27.65,39.1,-2469.11],[-27.97,39.1,-2462.71],[-53.55,39.1,-2463.94]
 ]});
}

export function drawMuseum(group,{ground},paint,block,cover,source,waterMaterial){
 const root=new THREE.Group();
 boundaries(block,cover);group.add(root);
 const sections=[
  ['Sculpture garden',-36,-2524,60,62,74,museumPaving],
  ['South gate',-40,-2466,15,15,121,(p,full)=>southEntry(p,ground,full),52],
  ['Meiji Kotokan',50,-2542,38,38,170,meijiHall,77,meiji],
  ['Heisei Chishinkan',-28,-2612,65,26,134,modernWing,52,heisei],
  ['Museum west gate',-91,-2527,13,61,108,(p,full)=>perimeter(p,ground,full),40],
  ['Museum trees',-37,-2534,58,56,56,museumGarden],
  ['Museum fountain',-49,-2546,10,10,71,fountain],
  ['Fountain spray',-49,-2546,7,7,51,fountainJets]
 ].map(([name,x,z,w,d,r,draw,lod,frame])=>({name,x,z,w,d,r,draw,lod,frame}));
 let paving,finish,trees,spray,lamps=0;
 function build({name,draw,frame},full){
  if(draw===museumPaving){
   paving=pavingFinish(stones,shrubs);
   paving.setLight(lamps);
   return museumPaving(root,source,ground,paving.material);
  }
  if(draw===museumGarden){
   trees=museumGarden(ground);root.add(trees.group);return trees.group;
  }
  const stone=draw===fountain||draw===fountainJets;
  if(!stone&&!finish){
   finish=museumFinish();
   finish.setLight(lamps);
  }
  const p=railParts(stone?cityUV:museumUV);
  let pool;
  if(draw===fountain){
   pool=fountain(p,ground,source,waterMaterial??paint.material);
   sculptureGarden(p,ground);
  }else draw(p,full);
  const mesh=p.flush(root,stone?paint.material:finish.material,'Kyoto · '+name+(full?'':' · distant'));
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  if(frame)mesh.geometry.rotateY(frame.yaw).translate(frame.x,frame.y,frame.z);
  if(!stone)lightMuseum(mesh.geometry,ground);
  if(pool)mesh.add(pool);
  if(draw===fountainJets){
   spray=mesh;mesh.position.set(basin.x,basin.y,basin.z);mesh.updateMatrix();
  }
  return mesh;
 }
 const stage=siteStages(root,sections,build,value=>{
  lamps=value;finish?.setLight(value);paving?.setLight(value);
 },()=>{
  trees?.dispose();finish?.dispose();paving?.dispose();spray=null;
 });
 const update=stage.update;
 stage.update=(camera,time,options={})=>{
  update(camera);
  if(!spray?.visible||options.blocked||options.reducedMotion||!Number.isFinite(time))return;
  spray.scale.y=1+.067*Math.sin(time*2.1)+.043*Math.cos(time*3.73);
  spray.rotation.y=.017*Math.sin(time*1.58);
  spray.updateMatrix();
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
