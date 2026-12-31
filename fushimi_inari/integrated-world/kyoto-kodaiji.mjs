import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {treeWood,canopy} from './kyoto-maruyama-trees.mjs';
import {flowerCurtain,cherryCrown} from './kyoto-maruyama-cherry.mjs';
import {smoothStone} from './kyoto-maruyama-shore.mjs';
import {lightZen,projectNatural,zenUV} from './kyoto-kenninji-finish.mjs';
import {kodaijiPlan,kodaijiBounds,gardenLevel,terrace} from './kyoto-kodaiji-access.mjs';
import {kodaijiFinish} from './kyoto-kodaiji-finish.mjs';
import {stoneWays,groundFinish,gardens,shore,ponds} from './kyoto-kodaiji-grounds.mjs';
import {approach,quarters,forecourt} from './kyoto-kodaiji-approach.mjs';
import {hashinTei,hashinCherry,hojo,moonPavilion} from './kyoto-kodaiji-hojo.mjs';
import {kaizando,garyoro,otamaya,teaHouses} from './kyoto-kodaiji-halls.mjs';
import {woodlands,bamboo} from './kyoto-kodaiji-plants.mjs';
import {kannon,sculpt,memorial,memorialGate} from './kyoto-kodaiji-kannon.mjs';

export {kodaijiLevel,kodaijiTerrain,replacesKodaijiShell,kodaijiRoute,kodaijiLoop,
 kodaijiGarden,kodaijiExit} from './kyoto-kodaiji-access.mjs';

const prints={...zenUV,taxi:zenUV.paper,beacon:zenUV.paper};

// The temple guide identifies each historic building, the two
// galleries and the tea houses. Their geometry follows the OSM
// footprints, with independent stages along the climb.
// https://www.kodaiji.com/e_index
export function drawKodaiji(group,{ground},paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),plan=kodaijiPlan(source),{plots}=plan;
 const grade=(x,z)=>gardenLevel(x,z,ground),paths=stoneWays(source);
 const grove=woodlands(source,plan,paths,grade);
 const west=grove.filter(t=>t.x<756),east=grove.filter(t=>t.x>=853&&t.z< -3690);
 const pond=grove.filter(t=>t.x>=756&&t.x<853&&t.z< -3690);
 const south=grove.filter(t=>t.x>=756&&t.z>= -3690);
 const cherry=hashinCherry(),assets=[];
 kodaijiBounds(block,cover,source,grade);group.add(root);
 function figure(p,f){memorial(p,plots,grade,f);kannon(p,plots,f);}
 function parking(p,f){forecourt(p,grade,f);memorialGate(p,plots,grade);}
 function mainHall(p,f){kaizando(p,plots,f);moonPavilion(p,f);}
 function cloister(p,f){garyoro(p,grade,f);otamaya(p,plots,f);}
 function shoreRocks(p,f){shore(p,plan,f);}
 function pavilion(p,f){hojo(p,cherry,f);}
 function upper(p,f){teaHouses(p,plots,grade,paths,f);bamboo(p,paths,grade,f);}
 const rows=[
  ['Daidokoro-zaka',692,-3700,41,87,47,(p,f)=>approach(p,plots,grade,paths,f),13],
  ['Kōdai-ji paving',789,-3697,137,102,29,gardens],
  ['Kuri and reception',768,-3748,48,40,68,(p,f)=>quarters(p,plots,grade,f),13],
  ['Kōdai-ji parking',748,-3665,41,26,28,parking,9],
  ['Kōdai-ji Hōjō',784,-3733,19,23,92,pavilion,18],
  ['Hashin-tei gravel',784,-3726,14,12,24,hashinTei],
  ['Hashin-tei weeping cherry',774,-3728,6,7,65,cherryCrown,23],
  ['Hashin-tei blossoms',774,-3728,6,7,25,flowerCurtain],
  ['Kaisandō and Kangetsu-dai',812,-3750,19,24,84,mainHall,17],
  ['Garyūrō and Otama-ya',850,-3764,24,11,97,cloister,18],
  ['Kasatei and Shiguretei',884,-3720,44,21,49,upper,10],
  ['Engetsu and Garyū',820,-3757,24,23,51,ponds],
  ['Pond banks',820,-3757,24,23,47,shoreRocks,14],
  ['Ryōzen Kannon',852,-3646,10,9,231,figure,118],
  ['Nene-no-michi trees',708,-3703,48,84,25,west,9],
  ['Kōdai-ji maples',804,-3741,48,51,63,pond,9],
  ['Memorial trees',801,-3653,74,35,22,south,6],
  ['Higashiyama woods',888,-3726,37,41,52,east,7]
 ];
 const sites=rows.map(([name,x,z,w,d,r,draw,lod])=>({name,x,z,w,d,r,draw,lod}));
 let lamps=0,wet=0,finish,floor,season='spring';
 function add(asset){
  asset.season?.(season);asset.setLight?.(lamps,wet);assets.push(asset);return asset.mesh;
 }
 function build({name,draw},full){
  if(draw===gardens){
   floor=groundFinish(plan,grove);floor.setLight(lamps);
   return gardens(root,ground,grade,floor.material,plan,paths);
  }
  if(draw===hashinTei)return add(hashinTei(root));
  if(draw===cherryCrown){
   const mesh=add(cherryCrown(root,cherry,()=>terrace,full));
   mesh.children[0].name='Kyoto · '+name;return mesh;
  }
  if(draw===flowerCurtain)return add(flowerCurtain(root,cherry));
  if(draw===ponds)return add(ponds(root,plan,grove,waterMaterial??paint.material));
  if(!finish){finish=kodaijiFinish();finish.setLight(lamps);}
  const p=railParts(prints),trees=Array.isArray(draw);
  const holder=trees?new THREE.Group():root;
  if(trees){
   const leaves=add(canopy(holder,draw,grade,full));
   leaves.children[0].name='Kyoto · '+name;root.add(holder);treeWood(p,draw,full);
  }else draw(p,full);
  const mesh=p.flush(holder,finish.material,'Kyoto · '+name+(full?'':' · distant'));
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  const rocks=draw===pavilion||draw===shoreRocks;
  if(rocks)smoothStone(mesh.geometry);
  if(draw===figure)sculpt(mesh.geometry);
  lightZen(mesh.geometry,grade);
  if(rocks)projectNatural(mesh.geometry);
  return trees?holder:mesh;
 }
 const stage=siteStages(root,sites,build,(value,rain=0)=>{
  lamps=value;wet=rain;finish?.setLight(value);floor?.setLight(value);
  for(const asset of assets)asset.setLight?.(value,rain);
 },()=>{
  for(const asset of assets)asset.dispose();
  finish?.dispose();floor?.dispose();
 });
 const update=stage.update;
 stage.update=(camera,time,options)=>{
  const next=options?.season??globalThis.document?.body?.dataset?.season??'spring';
  if(next!==season){season=next;for(const asset of assets)asset.season?.(season);}
  update(camera);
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
