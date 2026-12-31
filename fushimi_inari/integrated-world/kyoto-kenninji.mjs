import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {treeWood,canopy} from './kyoto-maruyama-trees.mjs';
import {smoothStone} from './kyoto-maruyama-shore.mjs';
import {position,kenninjiBounds,kenninjiPlan} from './kyoto-kenninji-access.mjs';
import {lightZen,projectNatural,zenFinish,zenUV} from './kyoto-kenninji-finish.mjs';
import {northGate,gardenGate} from './kyoto-kenninji-gate.mjs';
import {hatto,sanmon,imperial,secondHalls} from './kyoto-kenninji-halls.mjs';
import {hojo,honbo,shoin,gallery} from './kyoto-kenninji-gallery.mjs';
import {dryGarden,zenGardens,mapleWoods,mossLighting} from './kyoto-kenninji-courts.mjs';
import {pavingStones,groundsFinish,fittings,teaRows,trees} from './kyoto-kenninji-grounds.mjs';
import {pondSurface,pondBridge} from './kyoto-kenninji-ponds.mjs';

export {kenninjiLevel,replacesKenninjiShell,kenninjiRoute,kenninjiLoop,kenninjiGarden} from './kyoto-kenninji-access.mjs';

// OSM supplies the measured axes, footprints and interconnecting
// corridors. The temple's guide identifies the three gardens, the
// five-by-four bay Hattō and the original materials of the Hōjō.
// https://www.kenninji.jp/around/
// https://keikan-gis.city.kyoto.lg.jp/Filing_keikan/g5_keikankoho/11.pdf
export function drawKenninji(group,{ground},paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),plan=kenninjiPlan(source),{plots}=plan;
 const height=(x,z)=>ground(x,z)+.09,grade=(u,v)=>height(...position(u,v));
 const grove=trees(grade,source),north=grove.filter(t=>t.z< -3683),south=grove.filter(t=>t.z>=-3683);
 const maples=mapleWoods(),foliage=[];
 kenninjiBounds(block,cover,source);group.add(root);
 function verandas(p,full){
  gallery(p,grade,full);zenGardens(p,full);treeWood(p,maples,full);
 }
 function northernHalls(p,full){
  hojo(p,plots,full);honbo(p,plots,full);gardenGate(p,plots,full);
  fittings(p,grade,full,'entry');
 }
 function outerHalls(p,full){
  secondHalls(p,plots,grade,full);teaRows(p,grade,full);
 }
 function southPonds(p,full){
  pondBridge(p,plots,full);secondHalls(p,plots,grade,full,true);fittings(p,grade,full,'pond');
 }
 const rows=[
  ['Kennin-ji north gate',167,-3747,17,8,116,(p,f)=>{northGate(p,plots,grade,f);fittings(p,grade,f,'gate');},21],
  ['Kennin-ji paving',99,-3663,74,121,37,pavingStones],
  ['Honbō and Hōjō',113,-3767,39,26,86,northernHalls,11],
  ['Zen verandas',108,-3777,36,38,18,verandas,8],
  ['Shoin and Tōyōbō',123,-3800,28,23,25,shoin,7],
  ['Combed gravel',108,-3770,34,17,18,dryGarden],
  ['Hattō',88,-3709,18,16,177,(p,f)=>{hatto(p,plots,f);fittings(p,grade,f,'hall');},27],
  ['Kennin-ji belfry and tea field',128,-3707,36,51,46,outerHalls,7],
  ['Sanmon',75,-3628,11,8,142,(p,f)=>{sanmon(p,plots,f);fittings(p,grade,f,'sanmon');},31],
  ['Chokushimon',63,-3557,23,9,86,(p,f)=>imperial(p,plots,f),23],
  ['Hōjō-ike',94,-3600,41,35,57,pondSurface],
  ['Arched bridge',94,-3600,41,35,61,southPonds,9],
  ['Zen trees',108,-3777,36,38,18,maples,8],
  ['Temple trees',113,-3722,58,38,86,north,17],
  ['South trees',90,-3623,57,59,72,south,9]
 ];
 const sites=rows.map(([name,x,z,w,d,r,draw,lod])=>({name,x,z,w,d,r,draw,lod}));
 let lamps=0,finish,floor,sand,season='spring';
 function build({name,draw},full){
  if(draw===pavingStones){
   floor=groundsFinish(plan,grove);floor.setLight(lamps);
   return pavingStones(root,ground,floor.material,source);
  }
  if(draw===dryGarden){sand=dryGarden(root);sand.setLight(lamps);return sand.mesh;}
  if(draw===pondSurface)return pondSurface(root,plots,waterMaterial??paint.material);
  if(!finish){finish=zenFinish();finish.setLight(lamps);}
  const p=railParts(zenUV),foliageSite=Array.isArray(draw);
  const holder=foliageSite?new THREE.Group():root;
  if(foliageSite){
   const asset=canopy(holder,draw,height,full);
   asset.mesh.children[0].name='Kyoto · '+name;asset.season(season);
   foliage.push(asset);root.add(holder);
   if(draw===maples)return holder;
   treeWood(p,draw,full);
  }else draw(p,full);
  const mesh=p.flush(holder,finish.material,'Kyoto · '+name+(full?'':' · distant'));
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  if(draw===verandas||draw===southPonds)smoothStone(mesh.geometry);
  lightZen(mesh.geometry,height);
  if(draw===verandas)mossLighting(mesh.geometry);
  if(draw===verandas||draw===southPonds)projectNatural(mesh.geometry);
  return foliageSite?holder:mesh;
 }
 const stage=siteStages(root,sites,build,value=>{
  lamps=value;finish?.setLight(value);floor?.setLight(value);sand?.setLight(value);
 },()=>{
  for(const asset of foliage)asset.dispose();
  finish?.dispose();floor?.dispose();sand?.dispose();
 });
 const update=stage.update;
 stage.update=(camera,time,options)=>{
  const next=options?.season??globalThis.document?.body?.dataset?.season??'spring';
  if(next!==season){season=next;for(const asset of foliage)asset.season(next);}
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
