import {crossShops} from './kyoto-nishiki-cross.mjs';
import {templeLimits,drawTenmangu} from './kyoto-nishiki-tenmangu.mjs';
import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {marketLots,marketZ} from './kyoto-nishiki-plan.mjs';
import {arcades,arcadeRoof,marketRoof,marketShelter} from './kyoto-nishiki-roof.mjs';
import {drawMerchant} from './kyoto-nishiki-shop.mjs';
import {marketPaint,marketUV} from './kyoto-nishiki-paint.mjs';
export {fitNishiki,replacesNishiki} from './kyoto-nishiki-plan.mjs';

export function drawNishiki(group,surface,paint,block,cover,source){
 const {ground}=surface,root=new THREE.Group();
 const sections=[],lots=marketLots(ground);
 group.add(root);
 marketShelter(cover,ground);
 templeLimits(ground,block,cover);
 sections.push({title:'Nishiki Tenmangū',x:-498.2,z:-4216.64,w:12,d:4,r:99,lod:16,
  draw:(p,full)=>drawTenmangu(p,ground,full)});
 // Split the long roof at Tominokōji. From either entrance the far
 // section is behind the fog, including its fascia and ribs.
 for(const [x,w,east]of [[-812,105,false],[-621,87,true]]){
  sections.push({title:'Nishiki canopy',x,z:-4216,w,d:4,r:134,draw:p=>marketRoof(p,ground,east)});
 }
 for(const row of arcades){
  sections.push({title:'Shopping arcade',x:row.x,z:row.z,w:row.r,d:row.length*.5,r:78,lod:10,draw:(p,full)=>{
   arcadeRoof(p,ground,row);crossShops(p,ground,row,full);
  }});
 }
 for(const row of lots){
  const n=Math.ceil((row.end-row.start)/33);
  const length=(row.end-row.start)/n;
  for(let j=0;j<n;j++){
   const a=row.start+j*length,b=a+length;
   const units=row.lots.filter(q=>q.x>=a&&q.x<b);
   const mid=(a+b)*.5;
   for(const {x,z,w,side}of units)block(x,z+side*1.921,w-.047,.882);
   sections.push({title:'Nishiki stalls '+row.k+'.'+j,x:mid,z:marketZ(mid),w:length*.5,d:2,r:83,lod:17,
    draw:(p,full)=>{for(const shop of units)drawMerchant(p,shop,full);}
   });
  }
 }
 let atlas,lamps=0,rain=0;
 function build(section,full){
  if(!atlas){atlas=marketPaint();atlas.setLight(lamps,rain);}
  const p=railParts(marketUV);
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
