import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {lots} from './kyoto-shijo-street-lots.mjs';
import {shijoPaint,shijoUV} from './kyoto-shijo-street-paint.mjs';
import {footway} from './kyoto-shijo-street-plan.mjs';
import {shijoRows,awning} from './kyoto-shijo-street-arcade.mjs';
import {shopLimit,outfitShop} from './kyoto-shijo-street-shop.mjs';
import {jizoGate,keihanSigns} from './kyoto-shijo-street-places.mjs';
export {fitShijoStreet} from './kyoto-shijo-street-plan.mjs';

export function drawShijoStreet(group,surface,shops,block,cover,source,east=false){
 const {ground}=surface,root=new THREE.Group(),sections=[];
 group.add(root);
 for(const row of shijoRows(east,ground,cover,block)){
  const {l,r,s}=row,x=(l+r)/2,z=footway(x,s);
  const units=lots.filter(o=>o.side===s&&o.x>=l&&o.x<r);
  for(const lot of units)shopLimit(lot,block);
  sections.push({title:'Gion Shijō '+s+' '+l,x,z,w:(r-l)/2,d:2.732,r:92,lod:18,draw(p,full){
   awning(p,ground,row,full);
   for(const lot of units)outfitShop(p,lot,ground,full);
   if(l===42.57)jizoGate(p,ground,full);
  }});
 }
 if(!east){
  block(53.76,-4072.517,2.757,.297);
  for(const u of [-1,1]){
   block(57.83+u*1.956,-4072.292,.814,.453);
   block(-23.965+u*1.478,-4097.064,.178,2.137);
   block(-28.845+u*1.478,-4071.359,.181,1.327);
  }
  block(-23.965,-4096.637,.078,.782);
  block(-28.845,-4071.453,.078,.495);
  block(163.128,-4073.575,.306,.178);
  sections.push({title:'Keihan Gion-shijō',x:-26,z:-4084,w:4,d:13,r:95,lod:24,draw:(p,full)=>keihanSigns(p,ground,full)});
 }
 let atlas,lamps=0,rain=0;
 function build(section,full){
  if(!atlas){atlas=shijoPaint(shops);atlas.setLight(lamps,rain);}
  const p=railParts(shijoUV);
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
