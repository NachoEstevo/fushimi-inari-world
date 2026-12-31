import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {siteStages} from './kyoto-site-stages.mjs';
import {kiyomizuBounds,kiyomizuPlan} from './kyoto-kiyomizu-access.mjs';
import {prints,lighting,kiyomizuFinish} from './kyoto-kiyomizu-finish.mjs';
import {frame} from './kyoto-kiyomizu-timber.mjs';
import {mainStage} from './kyoto-kiyomizu-stage.mjs';
import {walkEdges,pathFinish,pavedWalks,forestFloor} from './kyoto-kiyomizu-walk.mjs';
import {entryGates,pagoda} from './kyoto-kiyomizu-gates.mjs';
import {northHalls,westHalls,eastHalls,hillsideHalls,southHalls} from './kyoto-kiyomizu-halls.mjs';
import {waterfall,spray} from './kyoto-kiyomizu-otowa.mjs';
import {groves,treeCrowns,trunks,pool} from './kyoto-kiyomizu-valley.mjs';
export {kiyomizuLevel,kiyomizuTerrain,replacesKiyomizuShell} from './kyoto-kiyomizu-access.mjs';
export {kiyomizuRoute,okunoinRoute,otowaRoute,kiyomizuReturn,kiyomizuLoop,koyasuRoute} from './kyoto-kiyomizu-route.mjs';

// Locations and ground plans follow OSM, grades use GSI. Heights, roof
// profiles, colour and stage construction follow the temple's own guide
// https://www.kiyomizudera.or.jp/map.php and its history of the stage.
// Architectural detail is an interpretation, not a conservation survey.
export function drawKiyomizu(group,{ground},paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),plan=kiyomizuPlan(source);
 const water=waterMaterial??paint.material;
 const trees=groves(plan,ground),crowns=[];
 const woods=[trees.filter(t=>t[1]< -3108),trees.filter(t=>t[1]>=-3108&&t[1]< -2960),trees.filter(t=>t[1]>=-2960)];
 const tower=plan.plots.get(102164638),south=plan.plots.get(333894528);
 kiyomizuBounds(block,cover,source);group.add(root);
 function otowa(p,full){
  waterfall(p,full);return pool(p,source,340393741,99.645,water);
 }
 function pond(p){
  return pool(p,source,339184169,99.633,water);
 }
 const sections=[
  ['Kiyomizu paths',1054,-3037,128,199,47,pavedWalks],
  ['Otowa forest floor',1082,-3034,163,209,113,forestFloor],
  ['Hondō',1125,-3079,27,31,243,(p,f)=>mainStage(p,ground,f),31],
  ['Niōmon and Saimon',978,-3141,31,39,111,(p,f)=>entryGates(p,plan,f),28],
  ['Sanjū-no-tō',tower.x,tower.z,10,10,243,(p,f)=>pagoda(frame(p,tower.x,112.239,tower.z,-.331),f,1),26],
  ['West terraces',994,-3125,67,52,54,p=>walkEdges(p,plan,ground,['approach','gate'])],
  ['Upper galleries',1063,-3107,44,23,96,(p,f)=>westHalls(p,plan,f),14],
  ['Tainai and Jōju-in',1067,-3167,90,51,47,p=>northHalls(p,plan,ground)],
  ['Okuno-in',1177,-3075,18,39,142,(p,f)=>eastHalls(p,plan,f),26],
  ['Otowa steps',1156,-3071,27,39,49,p=>walkEdges(p,plan,ground,['east'])],
  ['Otowa waterfall',1146,-3037,7,8,44,otowa,14],
  ['Hōjō pond',972,-3088,17,8,72,pond],
  ['Valley teahouses',1063,-3023,72,27,61,(p,f)=>hillsideHalls(p,plan,f),4],
  ['Valley paths',1048,-3061,105,48,76,p=>walkEdges(p,plan,ground,['valley'])],
  ['Forest circuit',1147,-2953,32,97,27,p=>walkEdges(p,plan,ground,['forest','south'])],
  ['Koyasu pagoda',1121,-2868,36,18,211,(p,f)=>{
   pagoda(frame(p,south.x,114.31,south.z,0),f,.47);
   southHalls(p,plan,f);
  },36]
 ];
 for(const [index,z] of [-3170,-3034,-2898].entries()){
  const trees=woods[index];
  if(!trees.length)continue;
  sections.push(['Maple crowns',1088,z,126,69,116,treeCrowns,28,trees],
   ['Maple trees',1088,z,126,69,34,(p,f)=>trunks(p,trees,f),26]);
 }
 const sites=sections.map(([name,x,z,w,d,r,draw,lod,trees])=>({name,x,z,w,d,r,draw,lod,trees}));
 let finish,floor,drops,waterfallMesh,lamps=0;
 function build(site,full){
  const {name,draw}=site;
  if(draw===pavedWalks||draw===forestFloor){
   if(!floor){floor=pathFinish(plan,trees);floor.setLight(lamps);}
   return draw(root,plan,ground,floor.material);
  }
  if(draw===treeCrowns){
   const grove=treeCrowns(site.trees,ground,full);
   crowns.push(grove);root.add(grove.group);return grove.group;
  }
  if(!finish){finish=kiyomizuFinish();finish.setLight(lamps);}
  const p=railParts(prints),water=draw(p,full);
  const mesh=p.flush(root,finish.material,'Kyoto · '+name+(full?'':' · distant'));
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  lighting(mesh.geometry,ground);
  if(water)mesh.add(water);
  if(draw===otowa&&full){
   const mist=railParts(prints);spray(mist);
   drops=mist.flush(mesh,finish.material,'Kyoto · Otowa spray');
   drops.castShadow=drops.receiveShadow=false;
   lighting(drops.geometry,ground);waterfallMesh=mesh;
  }
  return mesh;
 }
 const stage=siteStages(root,sites,build,value=>{
  lamps=value;finish?.setLight(value);floor?.setLight(value);
 },()=>{
  for(const grove of crowns)grove.dispose();
  finish?.dispose();floor?.dispose();
 });
 const update=stage.update;
 stage.update=(camera,time,options={})=>{
  update(camera);
  const season=options.season??globalThis.document?.body?.dataset?.season;
  for(const grove of crowns)grove.season?.(season);
  if(!waterfallMesh?.visible||options.blocked||!Number.isFinite(time))return;
  drops.position.y=options.reducedMotion?0:.064*Math.sin(time*13.41)+.033*Math.cos(time*19.61);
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
