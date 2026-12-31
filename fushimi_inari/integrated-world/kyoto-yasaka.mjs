import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {precinctGrade,yasakaBounds,yasakaPlan} from './kyoto-yasaka-access.mjs';
import {lightYasaka,yasakaFinish,yasakaUV} from './kyoto-yasaka-finish.mjs';
import {courtFinish,courtFloor,courtWalls} from './kyoto-yasaka-court.mjs';
import {maidono,honden} from './kyoto-yasaka-heart.mjs';
import {westGate,southGate} from './kyoto-yasaka-gates.mjs';
import {precinctWest,precinctCourt,precinctEast} from './kyoto-yasaka-precinct.mjs';
import {gardenBounds,plantings,crowns,streetFurniture} from './kyoto-yasaka-garden.mjs';

export {yasakaLevel,replacesYasakaShell,yasakaRoute,yasakaEast,yasakaSouth,yasakaLoop,yasakaHonden} from './kyoto-yasaka-access.mjs';

// OSM fixes the gates and approaches. The official guide supplies the
// roof area, ridge height, types of gate, side aisles and smaller halls.
// https://www.yasaka-jinja.or.jp/about/architecture/
export function drawYasaka(group,{ground},paint,block,cover,source){
 const root=new THREE.Group(),plan=yasakaPlan(source);
 const grade=(x,z)=>precinctGrade(x,z,ground);
 const trees=plantings(plan,grade,ground),groves=[];
 yasakaBounds(block,cover,source);gardenBounds(block,trees);group.add(root);
 const sections=[
  ['Yasaka court',511,-4033,82,68,51,courtFloor],
  ['Gate terraces',489,-4031,59,65,63,p=>courtWalls(p,grade)],
  ['Nishi-rōmon',443.4,-4073.16,7,17,174,(p,f)=>westGate(p,plan,f),27],
  ['Minami-rōmon',532.7,-3987.15,10,23,123,(p,f)=>southGate(p,grade,f),27],
  ['Gion-zukuri',537.83,-4065.89,19,16,117,(p,f)=>honden(p,plan,f),24],
  ['Maidono',535.26,-4035.54,8,8,98,(p,f)=>maidono(p,plan,f),19],
  ['Tokiwa and Ekijin',477,-4053,23,55,57,(p,f)=>precinctWest(p,plan,grade,f),14],
  ['Noh stage and reception',533,-4031,45,48,89,(p,f)=>precinctCourt(p,plan,grade,f),11],
  ['Utsukushi-gozen',577,-4061,15,48,56,(p,f)=>precinctEast(p,plan,grade,f),13],
  ['Yasaka lanterns',514,-4033,75,63,37,(p,f)=>streetFurniture(p,grade,trees,f),9],
  ['Gion trees',514,-4033,75,63,91,crowns,15]
 ];
 const sites=sections.map(([name,x,z,w,d,r,draw,lod])=>({name,x,z,w,d,r,draw,lod}));
 let finish,floor,lamps=0;
 function build({name,draw},full){
  if(draw===courtFloor){
   floor=courtFinish(plan,trees);floor.setLight(lamps);
   return courtFloor(root,floor.material,grade,source.paths);
  }
  if(draw===crowns){
   const grove=crowns(trees,grade,full);
   groves.push(grove);root.add(grove.group);
   return grove.group;
  }
  if(!finish){finish=yasakaFinish();finish.setLight(lamps);}
  const p=railParts(yasakaUV);
  draw(p,full);
  const mesh=p.flush(root,finish.material,'Kyoto · '+name+(full?'':' · distant'));
  mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=false;
  lightYasaka(mesh.geometry,grade);
  return mesh;
 }
 return siteStages(root,sites,build,value=>{
  lamps=value;finish?.setLight(value);floor?.setLight(value);
 },()=>{
  for(const grove of groves)grove.dispose();
  finish?.dispose();floor?.dispose();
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
