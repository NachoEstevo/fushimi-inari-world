import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {smallShrine} from './near-precinct-shrine-architecture.mjs';
import {rowBank} from './near-precinct-shrine-bank.mjs';

export const nearPrecinctShrineRowIds=Object.freeze(['way/305214367','way/305214360','way/305214365','way/305214364']);

// The mapped centres run west to east. The 2016 walk and iqK2tg-TxbY at
// 05:33–05:41 show three vermilion shrines followed by one in bare timber.
// The five-bay house is nearly twice the width of the preceding one. The
// mapped rings understate the overhangs. Keep their depth, centre and yaw.
const elevations={
 'way/305214367':{bays:1,eave:2.361,overhang:1.028,body:1.573},
 'way/305214360':{bays:1,eave:2.108,overhang:.727,body:1.193},
 'way/305214365':{bays:5,eave:2.258,overhang:1.983,body:3.102},
 'way/305214364':{bays:2,eave:2.117,overhang:.663,body:1.974}
};
export function nearPrecinctShrineRowPlan(features){
 return nearPrecinctShrineRowIds.flatMap(id=>{
  const f=features.buildings?.find(b=>b.id===id);if(!f)return [];
  const points=f.points.filter((p,i,a)=>i===0||p[0]!==a[0][0]||p[2]!==a[0][2]);
  if(points.length<3||points.some(p=>!p.every(Number.isFinite)))return [];
  const edges=points.map((p,i)=>{const q=points[(i+1)%points.length];return [q[0]-p[0],q[2]-p[2]];}).filter(([x,z])=>Math.abs(x)>Math.abs(z)).sort((a,b)=>Math.hypot(...b)-Math.hypot(...a));
  if(!edges.length)return [];let [ux,uz]=edges[0];const length=Math.hypot(ux,uz);ux/=length;uz/=length;if(ux<0){ux=-ux;uz=-uz;}
  const local=points.map(p=>[p[0]*ux+p[2]*uz,-p[0]*uz+p[2]*ux]);
  const lo=[Math.min(...local.map(p=>p[0])),Math.min(...local.map(p=>p[1]))],hi=[Math.max(...local.map(p=>p[0])),Math.max(...local.map(p=>p[1]))],u=(lo[0]+hi[0])/2,v=(lo[1]+hi[1])/2;
  const elevation=elevations[id],width=hi[0]-lo[0]-.06,depth=hi[1]-lo[1]-.06;
  return [{id,label:f.tags?.name??'Unnamed mapped subsidiary pavilion',center:[u*ux-v*uz,u*uz+v*ux],yaw:Math.atan2(-uz,ux),width,depth,
   dark:id==='way/305214364',...elevation,eaves:width+elevation.overhang,
   plinth:elevation.body+.519,step:depth*.897,ring:points.map(p=>[p[0],p[2]])}];
 });
}

// Call after final terrain grades, before generic viewer footprint extrusions.
// Add returned builtIds to excludesBuilding. Existing named architecture wins.
export function buildNearPrecinctShrineRow(root,features,surfaces,materials,colliders){
 const name='Mapped subsidiary shrine row R78',previous=root.getObjectByName(name);if(previous)return previous.userData;
 const group=new THREE.Group();group.name=name;const records=[],skipped=[];
 const owners=new Set();
 root.traverse(o=>{owners.add(o.userData.sourceFeature);owners.add(o.userData.featureId);});
 for(const p of nearPrecinctShrineRowPlan(features)){
  if(owners.has(p.id)){skipped.push({id:p.id,reason:'existing source-feature owner'});continue;}
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),world=(x,z)=>[p.center[0]+x*c+z*s,p.center[1]-x*s+z*c];
  const levels=[-.35,0,.35].map(t=>surfaces.height(...world(t*p.width,.4*p.depth)));
  if(!levels.every(Number.isFinite)||Math.max(...levels)-Math.min(...levels)>.35){
   skipped.push({id:p.id,reason:'nonfinite or unresolved terrace grade'});continue;
  }
  const floor=levels.toSorted((a,b)=>a-b)[1],rx=p.plinth/2,rz=p.step/2;
  // The north-facing roadbed cut lies below the nominal walking height.
  // Seat the full footprint on the triangles actually sent to the GPU.
  const support=[];
  for(const u of [-1,0,1])for(const v of [-1,0,1]){
   const [x,z]=world(u*rx,v*rz);
   support.push(surfaces.renderedFloor?surfaces.renderedFloor(x,z):surfaces.height(x,z));
  }
  if(!support.every(Number.isFinite)){skipped.push({id:p.id,reason:'nonfinite plinth support'});continue;}
  const base=Math.min(floor,...support)-.134;
  const g=new THREE.Group();g.name='Mapped subsidiary shrine '+p.id;
  g.position.set(p.center[0],floor,p.center[1]);g.rotation.y=p.yaw;g.userData.sourceFeature=p.id;
  const panels=precinctPanels(),height=smallShrine(panels,p,base-floor);
  const triangles=panels.finish(g,materials,'Cypress bark and worship doors');
  group.add(g);
  colliders.push({type:'box',args:[...p.center,rx,rz,p.yaw,base,floor+.28,'near_row_plinth_'+p.id]},
   {type:'box',args:[...world(0,-.054*p.depth),p.body/2+.044,p.depth*.317,p.yaw,floor+.28,floor+p.eave,'near_row_body_'+p.id]});
  records.push({id:p.id,label:p.label,center:p.center,yaw:p.yaw,roofSize:[p.eaves,p.depth],
   roofRidgeAxis:'local X; front eaves +Z',floor,base,height,bays:p.bays,dark:p.dark,triangles});
 }
 const bank=records.length===nearPrecinctShrineRowIds.length?rowBank(group,materials,surfaces,colliders):null;
 group.userData={builtIds:records.map(r=>r.id),records,skipped,bank,
  sources:['geography/features.json','https://kunishitei.bunka.go.jp/heritage/detail/102/1925',
   'https://plaza.rakuten.co.jp/asobikokoro2/diary/201610090000/','https://www.youtube.com/watch?v=iqK2tg-TxbY&t=333s'],
  limits:'The mapped west-end names conflict with the visible row. Names are preserved as map metadata only. Roof overhangs, bay proportions and garden are photo estimates.'};
 if(records.length)root.add(group);
 return group.userData;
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
