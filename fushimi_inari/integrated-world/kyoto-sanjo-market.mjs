import * as THREE from 'three';
import {siteStages} from './kyoto-site-stages.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {marketUV,sanjoPaint} from './kyoto-sanjo-paint.mjs';
import {schoolLimits,schoolTrees,mangaSchool} from './kyoto-sanjo-manga.mjs';
import {bankLimits,bankExterior} from './kyoto-sanjo-museum.mjs';
import {aisleX,sanjoZ} from './kyoto-sanjo-access.mjs';
import {fronts} from './kyoto-sanjo-lots.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {rokkakuTrees,rokkakuLimits,rokkaku,compass} from './kyoto-sanjo-rokkaku.mjs';
import {seiganLimits,seiganji} from './kyoto-sanjo-seiganji.mjs';
import {shop,shopBounds} from './kyoto-sanjo-shop.mjs';
import {arcadeRows,arcadeCover,arcadeRun,pavement} from './kyoto-sanjo-roof.mjs';
export {fitSanjo,replacesSanjo} from './kyoto-sanjo-plan.mjs';

function arcade(sections,ground,cover,row,shops){
 const {cuts,lane,r}=row;
 arcadeCover(row,cover,ground);
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i],mid=(a+b)/2;
  const x=lane?aisleX(lane,mid):mid,z=lane?mid:sanjoZ(mid);
  const w=lane?r+2:(b-a)/2,d=lane?(b-a)/2:r+2;
  const units=shops.filter(o=>o.lane===lane&&o.t>=a&&o.t<b);
  sections.push({title:['Sanjō Meitengai','Teramachi','Shinkyōgoku'][lane?row.print==='tera'?1:2:0]+' '+i,x,z,w,d,
   r:lane?79:94,lod:12,draw(p,full){
    arcadeRun(p,ground,row,i,full);
    if(row.print==='tera'&&i===1)compass(p,ground);
    for(const unit of units)shop(p,ground,unit,full);
   }
  });
 }
}

const west=[-1177.276,-1123,-1061.257,-1022,-974,-924.42,-859.341,-791.005,-735.075,-702.116,-636.125,-567.451,-511.914];
function street(sections,ground,id,shops){
 const east=id==='meitengai',north=id==='museumkyoto';
 const edges=east?[-315,-276,-242]:west;
 for(let i=1;i<edges.length;i++){
  const a=edges[i-1],b=edges[i],x=(a+b)/2;
  const units=shops.filter(o=>o.x>=a&&o.x<b);
  if(id!=='sanjowest'&&!units.length)continue;
  sections.push({title:'Sanjō '+id+' '+i,x,z:sanjoZ(x)+(east?0:north?-5:4),w:(b-a)/2,d:east?11:6,
   r:97,lod:16,draw(p,full){
    if(id==='sanjowest')pavement(p,ground,null,a,b,4.072,true);
    for(const unit of units)shop(p,ground,unit,full);
   }
  });
 }
}

export function drawSanjoMarket(group,surface,shops,block,cover,source,id){
 const {ground}=surface,root=new THREE.Group(),sections=[];
 group.add(root);
 const units=fronts.filter(o=>o.site===id);
 for(const o of units)shopBounds(block,o);
 if(id==='teramachi'||id==='meitengai'){
  for(const row of arcadeRows)if(!!row.lane===(id==='teramachi'))arcade(sections,ground,cover,row,units);
 }
 if(id==='teramachi'){
  rokkakuLimits(block);seiganLimits(block,cover);
  sections.push({title:'Rokkaku Park',x:-494.66,z:-4471.61,w:18.3,d:10.2,r:79,
   gardens:rokkakuTrees,draw:p=>rokkaku(p,ground)});
  sections.push({title:'Seigan-ji',x:-468.82,z:-4476.93,w:6,d:6,r:73,lod:15,draw:seiganji});
 }
 if(id==='karasumaoike'){
  schoolLimits(block,cover);
  sections.push({title:'Tatsuike · Manga Museum',x:-1216.445,z:-4954.23,w:18.51,d:28.52,r:93,
   gardens:schoolTrees,draw:p=>mangaSchool(p,ground,true)});
 }
 if(id==='museumkyoto'){
  bankLimits(block,cover);
  sections.push({title:'Former Kyoto branch · Bank of Japan',x:-950.12,z:-4636.3,w:19.5,d:15.24,r:157,lod:19,draw:bankExterior});
 }
 if(['museumkyoto','sanjowest','meitengai'].includes(id))street(sections,ground,id,units);
 const plants=[];
 let atlas,lamps=0,rain=0;
 function build(section,full){
  if(!atlas){atlas=sanjoPaint();atlas.setLight(lamps,rain);}
  const p=railParts(marketUV);
  section.draw(p,full);
  const mesh=p.flush(root,atlas.material,'Kyoto · '+section.title);
  mesh.castShadow=false;
  if(section.gardens){
   const trees=buildNorthGardens({gardens:section.gardens,ground:(x,z)=>ground(x,z)+.139});
   mesh.add(trees.group);plants.push(trees);
  }
  return mesh;
 }
 return siteStages(root,sections,build,(v,r)=>{
  lamps=v;rain=r;atlas?.setLight(v,r);
 },()=>{
  for(const garden of plants)garden.dispose();
  atlas?.dispose();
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
