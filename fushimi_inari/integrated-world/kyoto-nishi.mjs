import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {trafficLights} from './kyoto-traffic-lights.mjs';
import {wayfinding,shomenStreet} from './kyoto-nishi-details.mjs';
import {siteStages} from './kyoto-site-stages.mjs';
import {nishiPlan,nishiBounds} from './kyoto-nishi-access.mjs';
import {nishiUV,nishiFinish,nishiLight} from './kyoto-nishi-finish.mjs';
import {courtFinish,forecourt,moat} from './kyoto-nishi-court.mjs';
import {ginkgoFoliage,ginkgoTrunks,courtObjects,courtyardTrees} from './kyoto-nishi-ginkgo.mjs';
import {mainHall,hallLink} from './kyoto-nishi-halls.mjs';
import {eastEntrances,sideEntry} from './kyoto-nishi-gates.mjs';
import {teaHouse,northernGrounds} from './kyoto-nishi-compound.mjs';
import {karamon,southernGrounds,pondGrove} from './kyoto-nishi-south.mjs';
export {nishiRoute,nishiLevel,nishiStop,replacesNishiShell} from './kyoto-nishi-access.mjs';

export function drawNishi(group,{ground},paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),plan=nishiPlan(source),{plots}=plan;
 const water=waterMaterial??paint.material;
 nishiBounds(block,cover,source);
 group.add(root);
 // Large roof silhouettes remain visible from Horikawa and its cross
 // streets. Carving, railings and the ginkgo fans only load locally.
 const sites=[
  ['Nishi forecourt',-1870,-2726,78,151,45,forecourt],
  ['Nishi Goeidō',-1912,-2700,31,35,175,(p,f)=>mainHall(p,plots.get(99182315),false,f),58],
  ['Nishi Amidadō',-1915,-2773,28,39,142,(p,f)=>{
   mainHall(p,plots.get(99182202),true,f);hallLink(p,plots.get(99182209),f);
  },43],
  ['Goeidōmon and Amidadōmon',-1816,-2741,29,41,93,(p,f)=>eastEntrances(p,plan,ground,f),24],
  ['Horikawa',-1805,-2724,19,134,39,moat,18],
  ['Nishi Karamon',-1914,-2585,99,13,73,(p,f)=>karamon(p,plan,ground,f),28],
  ['Drum tower and sutra storehouse',-1864,-2833,44,35,88,(p,f)=>northernGrounds(p,plan,ground,f),28],
  ['Hiunkaku',-1876,-2620,63,35,65,southernGrounds,21],
  ['Chōzuya and tearoom',-1837,-2723,18,65,92,(p,f)=>teaHouse(p,plan,f),33],
  ['Sakasa ichō',-1858,-2757,13,53,91,(p,f)=>ginkgoTrunks(p,plan,f),39],
  ['Ginkgo canopy',-1858,-2757,13,53,91,ginkgoFoliage,39],
  ['Horikawa trees',-1831,-2743,18,90,48,courtyardTrees],
  ['Nishi lanterns',-1860,-2726,25,70,63,courtObjects,29]
 ].map(([name,x,z,w,d,r,draw,lod])=>({name,x,z,w,d,r,draw,lod}));
 let finish,paving,lamps=0;
 const crowns=[],signals=trafficLights();
 let street,previous;
 function build({name,draw},full){
  if(draw===forecourt){
   paving=courtFinish(plan);paving.setLight(lamps);
   return forecourt(root,source,ground,paving.material);
  }
  if(draw===ginkgoFoliage||draw===courtyardTrees){
   const grove=draw(plan,full);
   crowns.push(grove);root.add(grove.group);return grove.group;
  }
  if(!finish){finish=nishiFinish();finish.setLight(lamps);}
  const p=railParts(nishiUV);
  let pool;
  if(draw===southernGrounds){
   pool=draw(p,plan,water,full);sideEntry(p,ground,false,full);
  }else if(draw===moat)pool=draw(p,source,ground,water,full);
  else draw(p,full);
  if(draw===courtObjects&&full)wayfinding(p);
  if(draw===moat&&full)shomenStreet(p,ground);
  const mesh=p.flush(root,finish.material,'Kyoto · '+name+(full?'':' · distant'));
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  nishiLight(mesh.geometry);
  if(pool)mesh.add(pool);
  if(draw===southernGrounds&&full){const grove=pondGrove();crowns.push(grove);mesh.add(grove.group);}
  if(p.lenses){street=mesh;signals.attach(mesh,p);}
  return mesh;
 }
 const stage=siteStages(root,sites,build,value=>{
  lamps=value;finish?.setLight(value);paving?.setLight(value);
 },()=>{
  for(const grove of crowns)grove.dispose();
  finish?.dispose();paving?.dispose();street=null;
 });
 const update=stage.update;
 stage.update=(camera,time,options={})=>{
  update(camera);
  if(street?.visible&&Number.isFinite(time)&&!options.blocked&&!options.reducedMotion&&time>previous){
   signals.advance(Math.min(.2,time-previous));
  }
  previous=time;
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
