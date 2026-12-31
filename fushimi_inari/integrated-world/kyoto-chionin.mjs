import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {siteStages} from './kyoto-site-stages.mjs';
import {templeMaterial} from './kyoto-honganji-light.mjs';
import {chioninUV,chioninPrints,templeLight} from './kyoto-chionin-paper.mjs';
import {chioninPlan,gateAt,gateLevel} from './kyoto-chionin-access.mjs';
import {mainGate,upperGate,southGate} from './kyoto-chionin-sanmon.mjs';
import {daishoro,gobyo,nokotsudo} from './kyoto-chionin-bell.mjs';
import {treeCrowns} from './kyoto-kiyomizu-valley.mjs';
import {groves,belt,pools,markers,blockSigns,undergrowth} from './kyoto-chionin-garden.mjs';
import {annex,precinct} from './kyoto-chionin-court.mjs';
import {mieido,amida,hillsideHall} from './kyoto-chionin-halls.mjs';
import {gateFloor,stairsFor,court} from './kyoto-chionin-stairs.mjs';

export function drawChionin(group,surface,paint,block,cover,source,waterMaterial){
 const root=new THREE.Group(),plan=chioninPlan(source),{ground}=surface;
 group.add(root);
 block(930.42,-4199.32,3.05,3.591);
 for(const x of [-1,1])for(const z of [-1,1])block(930.42+x*2.29,-4199.32+z*2.528,.446,.446);
 cover.push({id:'chionin-mizuya',floor:ground(930.42,-4199.32),roofY:ground(930.42,-4199.32)+3.561,
  points:[[927.12,-4195.83],[927.33,-4203],[933.72,-4202.82],[933.51,-4195.63]]});
 block(910.7,-4181.27,12.629,.756);
 for(let i=-2;i<=2;i++)for(const s of [-1,1])block(910.7+i*3.116,-4181.27+i*.044+s*1.303,.292,.292);
 cover.push({id:'chionin-rest',floor:ground(910.7,-4181.27),roofY:ground(910.7,-4181.27)+3.041,
  points:[[917.87,-4182.94],[903.59,-4183.15],[903.54,-4179.59],[917.82,-4179.38]]});
 cover.push({id:'chionin-sanmon',floor:gateLevel,roofY:gateLevel+7.06,
  points:[gateAt(-11.749,-8),gateAt(11.749,-8),gateAt(11.749,8),gateAt(-11.749,8)]});
 for(const id of [88108403,429300322]){
  const points=plan.outlines.get(id),floor=ground(...points[0]);
  cover.push({id:'chionin-'+id,floor,roofY:floor+3.648,points});
 }
 const woods=groves(source,ground,block),crowns=[];
 blockSigns(block);
 function grove(p,i){
  annex(p,plan,ground,i);
  markers(p,ground,i);
  if(i===1)upperGate(p,plan,ground);
  const shrubs=undergrowth(p,ground,i);
  belt(p,ground,woods[i]);
  const leaves=treeCrowns(woods[i].concat(shrubs),ground,true);
  leaves.group.children[0].name='Chion-in · maples '+i;
  crowns.push(leaves);
  return leaves.group;
 }
 const sections=[
  ['Yūzen-en and Sanmon-tei',815,-4184,81,63,84,p=>grove(p,0)],
  ['Auxiliary halls',947,-4217,53,72,93,p=>grove(p,1)],
  ['Hill chapels',1087,-4239,61,63,93,p=>grove(p,2)],
  ['Reitō and Mizuya',947,-4178,52,29,117,p=>precinct(p,plan,ground)],
  ['Minamimon',742,-4150,6,6,91,p=>southGate(p,plan,ground)],
  ['Sanmon',834,-4191,16,29,173,mainGate,56],
  ['Otokozaka',849,-4186,53,24,72,p=>gateFloor(p,surface,plan)],
  ['Onnazaka',877,-4164,32,14,52,p=>stairsFor(p,surface,plan,[788202088])],
  ['Court',966,-4224,79,48,115,p=>court(p,surface,plan)],
  ['Mieidō',977,-4239,30,29,214,(p,full)=>mieido(p,plan,ground,full),69],
  ['Amida-dō',909,-4227,15,13,166,(p,full)=>amida(p,plan,ground,full),57],
  ['Shūedō',983,-4309,26,15,141,(p,full)=>hillsideHall(p,plan,ground,456122941,full),32],
  ['Kyōzō',1033,-4204,11,10,116,(p,full)=>hillsideHall(p,plan,ground,171683184,full),36],
  ['Seishi-dō and Gobyō',1122,-4291,19,21,134,(p,full)=>{
   hillsideHall(p,plan,ground,429820331,full);gobyo(p,plan,ground);
  },51],
  ['Daishōrō and Nōkotsudō',1033,-4146,12,23,113,(p,full)=>{
   daishoro(p,plan,ground,full);nokotsudo(p,plan,ground);
  },39],
  ['Bell steps and ponds',1004,-4156,21,31,54,p=>{
   stairsFor(p,surface,plan,[479511460]);
   return pools(p,plan,waterMaterial??paint.material);
  }],
  ['Chie no michi',1072,-4245,36,5,64,p=>stairsFor(p,surface,plan,[479511451,479511449,479511444])]
 ].map(([name,x,z,w,d,r,draw,lod])=>({name,x,z,w,d,r,draw,lod}));
 let finish,night=0;
 function setLight(value){
  night=value;finish?.setLight(value);
 }
 function build({draw,name},full){
  const p=railParts(chioninUV),extra=draw(p,full);
  if(!finish){finish=templeMaterial(chioninPrints);finish.setLight(night);}
  const m=p.flush(root,finish.material,'Chion-in · '+name);
  templeLight(m.geometry);
  m.castShadow=m.receiveShadow=m.matrixAutoUpdate=false;
  if(extra)m.add(extra);
  return m;
 }
 const stages=siteStages(root,sections,build,setLight,()=>{
  for(const grove of crowns)grove.dispose();
  finish?.dispose();
 });
 const update=stages.update;
 stages.update=(camera,time,options={})=>{
  update(camera);
  const mode=options.season??globalThis.document?.body?.dataset?.season;
  for(const grove of crowns)grove.season(mode);
 };
 return stages;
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
