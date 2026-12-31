import * as THREE from 'three';
import {shopFrame,buildMachiya} from './kyoto-machiya.mjs';
import {machiyaFinish} from './kyoto-machiya-prints.mjs';
import {buildLanePaving} from './kyoto-lane-paving.mjs';
import {siteStages} from './kyoto-site-stages.mjs';

export function historicStreet(group,plan,surface,cover,lanes){
 const root=new THREE.Group(),walls=[];
 group.add(root);
 // Occupy the front of each shop but leave cross streets and the
 // back of the parcel to the individual survey. The overhanging canopy
 // is an independent weather shelter, even on the steepest incline.
 for(const lot of plan.lots){
  const at=shopFrame(lot),l=-lot.w*.5,r=-l,reach=lot.reach??(lot.shop?1.064:.884);
  const ring=[at(l,0),at(r,0),at(r,0,-1.1),at(l,0,-1.1)];
  walls.push({p:ring.map(([x,,z])=>[x,z])});
  cover.push({id:'machiya-'+lot.seed,floor:lot.y-.22,roofY:lot.y+2.62,
   points:[at(l,0),at(r,0),at(r,0,reach),at(l,0,reach)]});
 }
 const clear=surface.addWalls(walls);
 let finish,lamps=0;
 function build(section,full){
  if(!finish){finish=machiyaFinish(plan.overlay);finish.setLight(lamps);}
  if(section.lots)return buildMachiya(root,finish.material,section,full);
  return buildLanePaving(root,finish.material,section,lanes);
 }
 function release(){
  clear();finish?.dispose();
  // Site descriptors outlive a visit. Meshes belong only to that visit.
 }
 return siteStages(root,plan.sections.map(section=>({...section})),build,
  v=>{lamps=v;finish?.setLight(v);},release);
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
