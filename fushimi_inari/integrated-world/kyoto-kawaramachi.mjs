import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {arcadeLanes,units} from './kyoto-kawaramachi-lots.mjs';
import {westUV,shoppingPaint} from './kyoto-kawaramachi-prints.mjs';
import {shopBoxes,shopFront} from './kyoto-kawaramachi-stores.mjs';
import {corners,cornerWall,cornerFront,mainWing,roofScreens} from './kyoto-kawaramachi-corners.mjs';
import {pavementRows,drawPavement,shelters,prepareShelter,busStop} from './kyoto-kawaramachi-pavement.mjs';
import {otabisho,drawOtabisho,shrineBounds} from './kyoto-kawaramachi-otabisho.mjs';
import {arcadeCover,arcadeSpan} from './kyoto-kawaramachi-arcade.mjs';
export {replacesKawaramachi,fitKawaramachi} from './kyoto-kawaramachi-plan.mjs';

const edges=[-540,-486,-440,-397,-353,-303,-243,-187,-145];

export function drawKawaramachi(group,surface,shops,block,cover,source){
 const {ground}=surface,root=new THREE.Group(),sections=[];
 group.add(root);
 const strips=pavementRows(block,cover,ground);
 const stops=shelters.map(o=>prepareShelter(o,block,cover,ground));
 for(const shop of units)shopBoxes(block,shop);
 for(const o of corners)cornerWall(block,o);
 for(const o of otabisho)shrineBounds(o,block,cover);
 for(const lane of arcadeLanes){
  arcadeCover(lane,ground,cover);
  const mid=(lane.start+lane.end)*.5;
  for(const [a,b]of [[lane.start,mid],[mid,lane.end]]){
   const row=units.filter(o=>o.lane===lane&&o.z>=a&&o.z<b);
   sections.push({title:lane.name+' '+Math.round(a),x:lane.x,z:(a+b)/2,w:lane.w,d:(b-a)/2,r:87,lod:16,
    draw(p,full){
     arcadeSpan(p,ground,lane,a,b,full);
     for(const o of row)shopFront(p,ground,o,full);
    }});
  }
 }
 sections.push({title:'Takashimaya',x:-370,z:-4032,w:52,d:34,r:175,draw:p=>mainWing(p,ground)});
 for(let i=1;i<edges.length;i++){
  const l=edges[i-1],r=edges[i],x=(l+r)/2;
  const include=o=>o.x>=l&&o.x<r;
  const retail=units.filter(o=>!o.lane&&include(o)),walk=strips.filter(include);
  const platforms=stops.filter(include),halls=otabisho.filter(include),plates=corners.filter(include);
  const d=i===5||i===6?32:13;
  sections.push({title:'Shijō Kawaramachi '+i,x,z:-4078-(x+305)*.032,w:(r-l)/2,d,
   r:plates.length?127:91,lod:17,draw(p,full){
    for(const strip of walk)drawPavement(p,ground,strip,full);
    for(const stop of platforms)busStop(p,stop,full);
    for(const shop of retail)shopFront(p,ground,shop,full);
    for(const o of halls)drawOtabisho(p,o,full);
    for(const o of plates)cornerFront(p,ground,o,full);
    if(i===6)roofScreens(p,ground);
   }});
 }
 let atlas,lamps=0,rain=0;
 function build(section,full){
  if(!atlas){atlas=shoppingPaint();atlas.setLight(lamps,rain);}
  const p=railParts(westUV);
  section.draw(p,full);
  const mesh=p.flush(root,atlas.material,'Kyoto · '+section.title);
  mesh.castShadow=false;
  return mesh;
 }
 return siteStages(root,sections,build,(v,r)=>{
  lamps=v;rain=r;atlas?.setLight(v,r);
 },()=>atlas?.dispose());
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
