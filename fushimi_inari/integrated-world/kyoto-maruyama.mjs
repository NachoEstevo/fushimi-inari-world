import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {siteStages} from './kyoto-site-stages.mjs';
import {cherry,maruyamaPlan} from './kyoto-maruyama-access.mjs';
import {parkMaterial,parkLight,parkUV} from './kyoto-maruyama-finish.mjs';
import {gardenFloor,parkWays,parkFinish,parkBridges} from './kyoto-maruyama-walk.mjs';
import {gardenWater,cascade,spray} from './kyoto-maruyama-stream.mjs';
import {shoreProfile,watersidePlants,shoreRocks,smoothStone} from './kyoto-maruyama-shore.mjs';
import {pondFinish} from './kyoto-maruyama-water.mjs';
import {shidarePlan,trunk,flowerCurtain,cherryCrown} from './kyoto-maruyama-cherry.mjs';
import {canopy,treeWood,planting} from './kyoto-maruyama-trees.mjs';
import {buildingBounds,westHall,stores,villa} from './kyoto-maruyama-buildings.mjs';
import {gardenBounds,parkObjects} from './kyoto-maruyama-furniture.mjs';

// Ogawa Jihei VII's eastern garden is organised around a wide shallow
// stream below a waterfall. OSM locates the three crossings and lake.
// https://ueyakato.jp/en/gardens/maruyama-park/
export function drawMaruyama(group,surface,paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),plan=maruyamaPlan(source),{grade}=plan;
 const paths=parkWays(source),trees=planting(source,plan,paths),tree=shidarePlan(grade);
 const shore=shoreProfile(plan);
 trees.push(...watersidePlants(plan,shore));
 buildingBounds(block,cover,plan);gardenBounds(block,trees);group.add(root);
 const assets=[];
 const sections=[
  ['Maruyama paths',738,-4053,139,64,51,gardenFloor],
  ['Hyōtan-ike',793,-4036,69,29,114,gardenWater],
  ['Garden bridges',785,-4094,49,50,64,(p,f)=>parkBridges(p,plan,f),21],
  ['Hyōtan-ike bank',751,-4035,26,29,99,(p,f)=>shoreRocks(p,plan,shore,false,f),11],
  ['Rock channel',829,-4049,31,14,71,(p,f)=>shoreRocks(p,plan,shore,true,f),11],
  ['Cascade',858,-4046,6,7,78,cascade,22],
  ['Shidare trunk',cherry[0],cherry[1],13,12,105,(p,f)=>trunk(p,plan,tree,f),32],
  ['Gion shidarezakura',cherry[0],cherry[1],10,9,142,cherryCrown,41],
  ['Blossom trails',cherry[0],cherry[1],10,9,58,flowerCurtain],
  ['Festival gallery',652,-4026,32,12,91,(p,f)=>westHall(p,grade,f),18],
  ['Chōrakukan',671,-4003,29,11,91,(p,f)=>villa(p,grade,f),18],
  ['Park teahouses',685,-4064,70,49,61,(p,f)=>stores(p,grade,f),13]
 ];
 for(const [l,r,z,w] of [[594,724,-4062,49],[724,794,-4045,49],[794,884,-4039,49]]){
  const grove=trees.filter(t=>t.x>=l&&t.x<r);
  if(!grove.length)continue;
  const x=(l+r)*.5,reach=l===594?29:l===724?22:31;
  function groveDetails(p,full){
   treeWood(p,grove,full);
   parkObjects(p,grade,full,l,r);
  }
  sections.push(['Maruyama lamps and trunks',x,z,reach,w,82,groveDetails,14],
   ['Maruyama trees',x,z,reach,w,112,canopy,l===594?15:13,grove]);
 }
 const sites=sections.map(([name,x,z,w,d,r,draw,lod,grove])=>({name,x,z,w,d,r,draw,lod,grove}));
 let finish,floor,water,wet=0,lanterns=0,season='spring',sprayMesh,falls,curtain;
 function addBatch(parent,p,name){
  const mesh=p.flush(parent,finish.material,'Kyoto · '+name);
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  if(name.includes('bank')||name.includes('channel')||name.includes('Cascade'))smoothStone(mesh.geometry);
  parkLight(mesh.geometry,grade);return mesh;
 }
 function build({name,draw,grove},full){
  if(draw===gardenFloor){
   floor=parkFinish(trees,plan);floor.setLight(lanterns);
   return gardenFloor(root,floor.material,plan,paths);
  }
  if(draw===gardenWater){
   water=pondFinish(waterMaterial??paint.material,plan,trees,shore);
   water.season(season);water.setLight(lanterns,wet);
   return gardenWater(root,plan,water.material);
  }
  if(draw===canopy||draw===cherryCrown||draw===flowerCurtain){
   const asset=draw(root,grove??tree,grade,full);
   assets.push(asset);asset.season(season);
   if(draw===flowerCurtain)curtain=asset;
   asset.setLight?.(lanterns);
   return asset.mesh;
  }
  if(!finish){finish=parkMaterial();finish.setLight(lanterns);}
  const p=railParts(parkUV);draw(p,full);
  const mesh=addBatch(root,p,name+(full?'':' · distant'));
  if(draw===cascade&&full){
   const mist=railParts(parkUV);spray(mist);
   sprayMesh=addBatch(mesh,mist,'Maruyama spray');falls=mesh;
  }
  return mesh;
 }
 const stages=siteStages(root,sites,build,(value,rain=0)=>{
  lanterns=value;wet=rain;water?.setLight(value,rain);finish?.setLight(value);floor?.setLight(value);
  for(const asset of assets)asset.setLight?.(value);
 },()=>{
  for(const a of assets)a.dispose();
  finish?.dispose();floor?.dispose();water?.dispose();
 });
 return {
  get remaining(){return stages.remaining;},
  setLight:stages.setLight,dispose:stages.dispose,
  update(camera,time=0,options){
   if(!root.parent)return;
   const mode=options?.season??globalThis.document?.body?.dataset?.season??'spring';
   if(season!==mode){
    season=mode;water?.season(mode);for(const a of assets)a.season(mode);
   }
   stages.update(camera);
   if(options?.blocked)return;
   if(falls?.visible){
    sprayMesh.position.y=options?.reducedMotion?0:.081*Math.sin(time*8.97);
    sprayMesh.updateMatrix();
   }
   if(curtain?.mesh.visible){
    const w=options?.reducedMotion?0:.023*Math.sin(.74*time)+.009*Math.sin(2.17*time);
    curtain.mesh.position.set(w,0,-.471*w);
   }
  }
 };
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
