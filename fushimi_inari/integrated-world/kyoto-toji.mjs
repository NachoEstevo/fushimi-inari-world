import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {siteStages} from './kyoto-site-stages.mjs';
import {wallsAndOffice,wayfinding,tojiBoundary} from './kyoto-toji-enclosure.mjs';
import {tojiGarden} from './kyoto-toji-garden.mjs';
import {tojiPlan} from './kyoto-toji-access.mjs';
import {bakePagoda,pagodaUV,tojiFinish} from './kyoto-toji-prints.mjs';
import {pagoda} from './kyoto-toji-pagoda.mjs';
import {gate,gateBoundary,hall} from './kyoto-toji-halls.mjs';

const halls=['kondo','kodo','jikido','mieido','hozo'];
const gates=['keigamon','kojitsu','nandaimon','north','east'];
function boundaries(buildings,ground,block,cover){
 for(const name of gates)gateBoundary(name,buildings[name],ground,block,cover);
 for(const name of halls){
  const {x,z,w,d}=buildings[name];
  block(x,z,w-3.6,d-3.65);
  if(name!=='hozo')block(x,z,name==='kondo'?12:10,d+2.21);
 }
 const {x,z}=buildings.pagoda;
 block(x,z,21.4,21.4);
}

export function drawToji(group,surface,paint,block,cover,source,waterMaterial){
 const plan=tojiPlan(source),{buildings}=plan,{ground}=surface;
 boundaries(buildings,ground,block,cover);tojiBoundary(block);
 const root=new THREE.Group();
 group.add(root);
 let finish,lamps=0;
 const garden=tojiGarden(plan,source,ground,block,waterMaterial);
 const sections=[
  {name:'walls',x:-2267,z:-1515,w:122,d:139,r:148,draw:p=>wallsAndOffice(p,ground)},
  {name:'lanterns',x:-2203,z:-1524,w:92,d:113,r:103,draw:p=>wayfinding(p,ground)},
  {name:'ground',x:-2268,z:-1515,w:119,d:141,r:151},
  {name:'water',x:-2206,z:-1506,w:25,d:53,r:119},
  {name:'stones',x:-2206,z:-1506,w:25,d:53,r:106},
  {name:'pine',x:-2267,z:-1512,w:123,d:131,r:188},
  {name:'maple',x:-2267,z:-1512,w:123,d:131,r:171},
  {name:'azaleas',x:-2267,z:-1512,w:121,d:124,r:99}
 ];
 function building(name,distance,lod,draw){
  const {x,z,w,d}=buildings[name];
  sections.push({name,x,z,w:w*.5,d:d*.5,r:distance,lod,draw});
 }
 building('pagoda',271,145,(p,full)=>pagoda(p,buildings.pagoda,ground,full));
 for(const name of halls){
  building(name,name==='hozo'?121:188,100,(p,full)=>hall(p,name,buildings[name],ground,full));
 }
 for(const name of gates)building(name,149,87,(p,full)=>gate(p,name,buildings[name],ground,full));
 function build(part,full){
  if(!part.draw){
   const batch=new THREE.Group();root.add(batch);garden.build(batch,part.name);return batch;
  }
  if(!finish){finish=tojiFinish();finish.setLight(lamps);}
  const p=railParts(pagodaUV);
  part.draw(p,full);
  const mesh=p.flush(root,finish.material,'Tō-ji · '+part.name+(full?'':' · far'));
  mesh.castShadow=full&&part.name==='pagoda';
  bakePagoda(mesh.geometry,ground);
  mesh.matrixAutoUpdate=false;
  return mesh;
 }
 function setLight(value,wet){
  garden.setLight(value,wet);lamps=value;finish?.setLight(value);
 }
 return siteStages(root,sections,build,setLight,()=>{finish?.dispose();garden.dispose();});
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
