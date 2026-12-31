import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {templeUV} from './kyoto-honganji-prints.mjs';
import {sanjusangendoFinish,shadeSanjusangendo} from './kyoto-sanjusangendo-finish.mjs';
import {buildings,benches,hall,sanjusangendoPlan} from './kyoto-sanjusangendo-access.mjs';
import {mainHall} from './kyoto-sanjusangendo-hall.mjs';
import {templeGrounds} from './kyoto-sanjusangendo-grounds.mjs';
import {boards,reception,wayfinding,wingBounds} from './kyoto-sanjusangendo-reception.mjs';
import {gates,gatePosts,southGate} from './kyoto-sanjusangendo-gates.mjs';
import {gardenTrees,gardens,lanterns,pavilions,pondMesh,poolDetails} from './kyoto-sanjusangendo-garden.mjs';
export {replacesSanjusangendoShell,sanjusangendoLevel,sanjusangendoRoute} from './kyoto-sanjusangendo-access.mjs';

// Register physical boundaries before any staged mesh. The walk surface
// already clips the hall, wings, gate, ponds and edges of the terrace.
function boundaries(block,cover){
 for(const [l,r,a,b] of wingBounds)block((l+r)/2,(a+b)/2,r-l+.23,b-a+.23);
 block(-40,-2224.82,3.41,4.21);
 block(-75.68,-2405.84,.7,.43);
 block(-102,-2366.75,13.58,40.75);
 block(-88.13,-2376.4,14.88,15.7);
 for(const s of [-1,1])block(-125.643+s*2.33,-2438.943-s*1.185,.72,.72);
 for(const x of [-100.14,-85.01])block(x,-2406.24,9.54,.63);
 for(const {x,z,r,kind} of gardens){
  const d=r*(kind==='pine'?.6:kind==='azalea'?2.05:1.42);block(x,z,d,d);
 }
 for(const [x,z] of lanterns)block(x,z,.96,.96);
 for(const [x,z,w,,angle] of boards){
  const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
  block(x,z,w*c+.21,w*s+.21);
 }
 for(const a of gatePosts)block(a,buildings.nandaimon[1],1.03,7.87);
 for(const [x,z] of benches)block(x,z,.71,3.22);
 for(const [id,l,r,a,b,floor,roofY] of [
  ['entry',-106.24,-78.95,-2408.36,-2405.39,37,41.54],
  ['fumonkaku',-109.1,-38.71,-2405.39,-2383.13,37,43.35],
  ['nandaimon',-42.63,-21.25,-2214.24,-2200.87,39.91,48.21],
  ['east',-43.23,-31.46,-2316.36,-2294.18,39.72,45.14]
 ]){
  cover.push({id:'sanjusangendo-'+id,floor,roofY,points:[
   [l,floor,a],[r,floor,a],[r,floor,b],[l,floor,b]
  ]});
 }
}

export function drawSanjusangendo(group,{ground},paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),plan=sanjusangendoPlan(source);
 boundaries(block,cover);
 group.add(root);
 const sections=[
  ['Visitor route and east garden',-79,-2306,54,106,91,p=>templeGrounds(p,ground,plan)],
  ['Fumonkaku',-83,-2405,49,39,139,(p,full)=>reception(p,ground,full),33],
  ['Sanjūsangen-dō',hall.x,hall.z,20,64,162,mainHall,55],
  ['East cloister and belfry',-46,-2315,21,96,92,(p,full)=>{
   gates(p,ground,full);
   if(full){pavilions(p);wayfinding(p,ground,true);}
  },47],
  ['Nandaimon and Taikō wall',-75,-2207,55,8,152,(p,full)=>southGate(p,ground,full),56],
  ['East garden planting',-78,-2317,50,116,39],
  ['East garden pools and lanterns',-52,-2271,17,44,72,p=>poolDetails(p,plan.pond)]
 ].map(([name,x,z,w,d,r,draw,lod])=>({name,x,z,w,d,r,draw,lod}));
 let finish,trees,lamps=0;
 function build(site,full){
  if(!site.draw){
   trees=gardenTrees(ground);
   root.add(trees.group);return trees.group;
  }
  const pool=site===sections.at(-1),stone=pool||site===sections[0];
  if(!stone&&!finish){
   finish=sanjusangendoFinish();
   finish.setLight(lamps);
  }
  const p=railParts(stone?cityUV:templeUV);
  site.draw(p,full);
  const mesh=p.flush(root,stone?paint.material:finish.material,'Kyoto · '+site.name+(full?'':' · distant'));
  if(site.draw===mainHall)mesh.geometry.rotateY(hall.yaw).translate(hall.x,0,hall.z);
  if(!stone)shadeSanjusangendo(mesh.geometry,ground,site.draw===mainHall);
  mesh.castShadow=mesh.receiveShadow=false;
  mesh.matrixAutoUpdate=false;
  if(pool)mesh.add(pondMesh(plan.pond,waterMaterial??paint.material));
  return mesh;
 }
 return siteStages(root,sections,build,value=>{
  lamps=value;finish?.setLight(value);
 },()=>{
  trees?.dispose();finish?.dispose();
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
