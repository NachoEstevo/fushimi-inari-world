import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {canopy,treeWood} from './kyoto-maruyama-trees.mjs';
import {smoothStone} from './kyoto-maruyama-shore.mjs';
import {lightZen,projectNatural} from './kyoto-kenninji-finish.mjs';
import {nijoPlan,nijoBounds} from './kyoto-nijo-access.mjs';
import {castleUV,castleFinish} from './kyoto-nijo-art.mjs';
import {moatWater,banks,drawBank,pondBank,drawBridge} from './kyoto-nijo-moats.mjs';
import {oteGate,karamon,northGate,innerGate,partition} from './kyoto-nijo-gates.mjs';
import {ninomaru,shoin,honmaru,turret,serviceHalls,teahouses,courtWalls} from './kyoto-nijo-palaces.mjs';
import {lookout} from './kyoto-nijo-keep.mjs';
import {gardenWays,palaceGroves,gardenSoil,palacePaving,gardenDecor} from './kyoto-nijo-plants.mjs';

// Kyoto City's castle map and architectural guide distinguish the two
// surviving corner towers, six staggered palace buildings, three gardens
// and the now empty viewing terrace. Geometry follows the OSM footprints.
// https://nijo-jocastle.city.kyoto.lg.jp/introduction/highlights/teien/
// https://nijo-jocastle.city.kyoto.lg.jp/wp-content/themes/nijojo/assets/pdf/castle_guide/map/guide_map2604.pdf
export function drawNijo(group,{ground},paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),plan=nijoPlan(source);
 const grade=(x,z)=>ground(x,z)+.09,ways=gardenWays(source);
 const woods=palaceGroves(source,plan,ways,grade),walls=banks(plan,ground);
 const north=[],east=[],south=[],west=[],centre=[];
 for(const t of woods){
  const list=t.z< -5304?north:t.z> -5102?south:t.x< -2377?west:t.x< -2188?centre:east;
  list.push(t);
 }
 nijoBounds(block,cover,source,ground);group.add(root);
 function eastGate(p,f){oteGate(p,plan,grade,f);serviceHalls(p,plan,grade,[99019133,378324106]);}
 function mainCourt(p,f){karamon(p,plan,grade,f);courtWalls(p,plan,grade);gardenDecor(p,grade,0,5,f);}
 function firstPond(p,f){pondBank(p,plan,2,grade,f);gardenDecor(p,grade,5,8,f);}
 function inner(p,f){innerGate(p,plan,grade,f);gardenDecor(p,grade,8,12,f);}
 function keep(p,f){lookout(p,plan,grade,f);gardenDecor(p,grade,12,14,f);}
 function southSide(p,f){
  partition(p,plan,grade,99404092,-.047,f);partition(p,plan,grade,99019175,-.049,false);
  partition(p,plan,grade,369615119,-.052,false);
 }
 function westGate(p,f){
  drawBridge(p,plan,187143901,grade,f);partition(p,plan,grade,369615123,-Math.PI/2-.049,f);
  serviceHalls(p,plan,grade,[99019161,99019173,368703900,368703908]);
 }
 function lastPond(p,f){pondBank(p,plan,3,grade,f);teahouses(p,plan,grade,f);gardenDecor(p,grade,14,18,f);}
 function kitchen(p){serviceHalls(p,plan,grade,[368703897,368703898,368703911,370314431,369615121]);}
 function office(p){serviceHalls(p,plan,grade,[99019131,99019168,99019171]);}
 function northSide(p,f){northGate(p,plan,grade,f);partition(p,plan,grade,369615130,-.048,false);}
 const rows=[
  ['Nijō water',-2217,-5214,277,218,86,moatWater],
  ['East ramparts',-1958,-5201,24,202,109,p=>drawBank(p,walls[3])],
  ['Higashi Ōte-mon',-1977,-5092,29,19,132,eastGate,34],
  ['Palace gravel',-2076,-5153,122,156,56,0],
  ['Karamon',-2044,-5085,51,26,93,mainCourt,29],
  ['Ninomaru Palace',-2071,-5140,49,38,193,(p,f)=>ninomaru(p,plan,grade,f),16],
  ['Ninomaru Garden',-2143,-5154,26,36,61,firstPond,10],
  ['Kuroshoin and Shiroshoin',-2117,-5218,27,32,131,(p,f)=>shoin(p,plan,grade,f),22],
  ['Southern ramparts',-2201,-5028,276,38,79,p=>drawBank(p,walls[1])],
  ['Tōnan Sumi-yagura',-1976,-5022,13,12,149,(p,f)=>turret(p,plan,grade,false,f),28],
  ['South and Momoyama gates',-2190,-5078,103,52,57,southSide,13],
  ['Inner stone walls',-2282,-5218,108,107,102,p=>drawBank(p,walls[4])],
  ['Honmaru Yaguramon',-2192,-5208,17,9,104,inner,29],
  ['Honmaru gravel',-2327,-5200,133,114,67,1],
  ['Honmaru Palace',-2268,-5234,47,37,143,(p,f)=>honmaru(p,plan,grade,f),28],
  ['Castle keep terrace',-2348,-5168,15,23,171,keep,31],
  ['Seinan Sumi-yagura',-2456,-5065,12,11,207,(p,f)=>turret(p,plan,grade,true,f),24],
  ['West ramparts',-2460,-5233,24,189,138,p=>drawBank(p,walls[2])],
  ['West gate and stores',-2403,-5229,49,98,106,westGate,15],
  ['North ramparts',-2201,-5397,268,23,122,p=>drawBank(p,walls[0])],
  ['North paths',-2207,-5353,227,55,58,2],
  ['Seiryū-en',-2218,-5355,61,31,87,lastPond,17],
  ['Kita Ōte-mon',-2101,-5347,79,57,82,northSide,19],
  ['Imperial kitchens',-2082,-5237,83,68,66,kitchen],
  ['Guard offices',-1981,-5191,24,85,96,office],
  ['Castle pines',-2089,-5203,119,102,105,east,17],
  ['Nijō orchard',-2216,-5064,235,31,71,south,9],
  ['Honmaru garden',-2280,-5203,97,102,102,centre,21],
  ['Plum grove',-2418,-5200,43,103,92,west,16],
  ['Seiryū-en maples',-2200,-5345,246,51,81,north,22]
 ];
 const sites=rows.map(([name,x,z,w,d,r,draw,lod])=>({name,x,z,w,d,r,draw,lod}));
 const assets=[];
 let lamps=0,wet=0,season='spring',water,soil,finish;
 function build({name,draw},full){
  if(typeof draw==='number'){
   if(!soil){soil=gardenSoil(plan,woods);soil.setLight(lamps);}
   return palacePaving(root,ground,ways,soil.material,draw);
  }
  if(draw===moatWater){
   water=moatWater(root,plan,woods,waterMaterial??paint.material);
   water.season(season);water.setLight(lamps,wet);return water.mesh;
  }
  if(!finish){finish=castleFinish();finish.setLight(lamps);}
  const p=railParts(castleUV),trees=Array.isArray(draw),holder=trees?new THREE.Group():root;
  if(trees){
   const plant=canopy(holder,draw,grade,full);plant.season(season);
   plant.mesh.children[0].name='Kyoto · '+name;
   assets.push(plant);root.add(holder);treeWood(p,draw,full);
  }else draw(p,full);
  const mesh=p.flush(holder,finish.material,'Kyoto · '+name+(full?'':' · distant'));
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  const rocks=draw===firstPond||draw===lastPond;
  if(rocks)smoothStone(mesh.geometry);
  lightZen(mesh.geometry,grade);
  if(rocks)projectNatural(mesh.geometry);
  return trees?holder:mesh;
 }
 const stage=siteStages(root,sites,build,(value,rain=0)=>{
  lamps=value;wet=rain;finish?.setLight(lamps);soil?.setLight(lamps);water?.setLight(lamps,rain);
 },()=>{
  for(const t of assets)t.dispose();
  finish?.dispose();soil?.dispose();water?.dispose();
 });
 const update=stage.update;
 stage.update=(camera,time,options)=>{
  const next=options?.season??globalThis.document?.body?.dataset?.season??'spring';
  if(next!==season){
   season=next;water?.season(next);
   for(const asset of assets)asset.season(next);
  }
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
