import {replacesImakumanoShell} from './kyoto-imakumano-access.mjs';
import {gateBlocks} from './kyoto-station-access.mjs';
import {buildNorthRail} from './kyoto-north-rail.mjs';
import {buildSectorBuildings} from './kyoto-sector-buildings.mjs';
import {createSectorStream} from './kyoto-sector-stream.mjs';
import {buildNorthGround} from './kyoto-north-ground.mjs';

const yieldFrame=()=>new Promise(done=>requestAnimationFrame(()=>setTimeout(done,0)));
export async function buildNorthWorld({source,scene,assembly,wallMaterial,buildingGroup,pathGroup,ground,load,report}){
 const surface=await buildNorthGround({source,ground,aggregate:assembly.streetFinish?.aggregate,yieldFrame});
 const rail=buildNorthRail(source.rail,ground,source.paths);
 scene.add(surface.terrain,rail.group);
 pathGroup.add(surface.paths);
 const layers=new Map();
 function refresh(){
  assembly.kyotoSurvey={...source,buildings:Array.from(layers.values()).flat()};
 }
 function construct(records,name){
  const kept=records.filter(b=>!replacesImakumanoShell(b.x,b.z));
  const cell=buildSectorBuildings(kept,{ground,paths:source.paths,wallMaterial});
  const clear=surface.addWalls(cell.records);
  const blocks=cell.records.map(({p})=>({tags:{},points:p.map(([x,z])=>[x,0,z])}));
  if(kept.length<records.length)for(const {x,z,p} of records){
   if(replacesImakumanoShell(x,z))blocks.push({tags:{building:'shrine'},points:p.map(([u,v])=>[u,0,v])});
  }
  layers.set(name,blocks);
  refresh();
  buildingGroup.add(cell.group);
  return {...cell,dispose(){
   layers.delete(name);refresh();clear();cell.group.removeFromParent();cell.dispose();
  }};
 }
 const stream=createSectorStream({load,construct,yieldFrame,report});
 return {
  update:stream.update,setLight:rail.setLight,
  supports:(x,z)=>(z>=-1550||stream.ready(x,z))&&!gateBlocks(x,z)&&surface.contains(x,z),
  dispose(){
   rail.group.removeFromParent();rail.dispose();stream.dispose();surface.paths.removeFromParent();surface.terrain.removeFromParent();surface.dispose();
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
