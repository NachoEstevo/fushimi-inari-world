import * as THREE from 'three';
import {courtCuts,surface,shrineCourtPlan} from './precinct-shrine-courts.mjs';
import {tamayamaForecourtPlan} from './tamayama-forecourt-layout.mjs';
import {subtractConvex,polygonArea} from './entrance-area-surfaces-layout.mjs';

const rectangle=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const bounds=p=>[Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[1]))];

// Bounded photo-inferred public apron extents, tied to actual mapped lanes and
// roof outlines. The wooded flanks of the long 22-step flight remain outside.
// Video iqK2tg-TxbY at 345s establishes mineral court, not surveyed boundaries.
export function nearPrecinctCourtEnvelopes(features){
 const building=id=>features.buildings?.find(b=>b.id===id);
 const path=id=>features.paths?.find(p=>p.id===id);
 const tamayama=building('way/305214602'),okumiya=building('way/301527733');
 const lane=path('way/1133055117'),upper=path('way/1392716577'),north=path('way/105449724');
 const result=[];
 // IMG_6999_20210312 shows gravel between the office, central paving and
 // Gonden, not lawn. Extents are conservatively inferred from mapped roofs;
 // the broad staircase/landing at z=-33 remains outside this envelope.
 const office=building('way/105449708'),gonden=building('way/305214371');
 if(office&&gonden){
  const a=bounds(office.points.map(p=>[p[0],p[2]])),b=bounds(gonden.points.map(p=>[p[0],p[2]]));
  result.push({id:'Gonden office-side mineral court',envelope:rectangle(a[1],b[0],b[2]-2.4,b[3]+.4)});
 }
 if(tamayama&&lane){
  const b=bounds(tamayama.points.map(p=>[p[0],p[2]]));
  const west=lane.points[0][0]-1.1;
  result.push({id:'Tamayama public mineral apron',envelope:rectangle(west,b[1]+.5,b[2]-1.3,lane.points.at(-1)[2]+1.3)});
 }
 if(okumiya&&upper&&north){
  const b=bounds(okumiya.points.map(p=>[p[0],p[2]]));
  // Upper landing's east endpoint is the public terrace boundary. Extending
  // back over its western approach coats a different, lower terrain skirt.
  result.push({id:'Okumiya public mineral apron',envelope:rectangle(upper.points.at(-1)[0],b[1]+.35,b[2]-.6,Math.min(north.points[1][2]-.35,b[3]+.85))});
 }
 return result;
}

export function buildNearPrecinctMineralCourts(root,features,network,materials){
 const name='Near precinct continuous mineral aprons R77',old=root.getObjectByName(name);if(old)return old.userData;
 if(!materials.gravelMat)return null;
 const occupied=network.shinmeTurnCut?[network.shinmeTurnCut,...(network.tamayamaLanding??[])]:[];
 root.traverse(o=>{
  if(!o.isGroup)return;
  if(o.userData.zone==='tamayama'&&o.userData.tamayamaDetail){o.updateWorldMatrix(true,false);occupied.push(tamayamaForecourtPlan(o.matrixWorld.elements).envelope);}
  if((o.userData.zone==='gonden'&&o.userData.gondenFacadeR65)||(o.userData.zone==='okumiya'&&o.userData.okumiyaDetail)){
   o.updateWorldMatrix(true,false);occupied.push(shrineCourtPlan(o.userData.zone,o.matrixWorld.elements).envelope);
  }
 });
 const group=new THREE.Group();group.name=name;const records=[];
  // The sanctuary side paths have an existing 3.6m-wide authored apron.
  // Exclude that full width as well as the narrower mapped walking corridor.
  const apronIds=new Set(['way/105449677','way/105449728','way/751194635','way/751194637','way/1106589423']);
  const cutNetwork={...network,segments:(network.segments??[]).map(s=>apronIds.has(s.id)?{...s,width:Math.max(3.6,s.width)}:s)};
 for(const plan of nearPrecinctCourtEnvelopes(features)){
  const cuts=[...courtCuts(features,cutNetwork,bounds(plan.envelope)),...occupied];
  const polygons=cuts.reduce((ps,c)=>ps.flatMap(p=>subtractConvex(p,c)),[plan.envelope]);
  // A mineral court belongs to gentle public ground, never the steep terrain
  // skirts between independently graded landings. Reject whole .25m cells
  // with >35% sampled slope, then independently reject steep final triangles.
  const mesh=surface(polygons,network,materials.gravelMat,plan.id,{maxSlope:.35});if(!mesh)continue;
  const p=mesh.geometry.attributes.position;let renderedArea=0;
  for(let i=0;i<p.count;i+=3)renderedArea+=Math.abs(polygonArea(Array.from({length:3},(_,j)=>[p.getX(i+j),p.getZ(i+j)])));
  group.add(mesh);records.push({id:plan.id,envelope:plan.envelope,area:renderedArea,plannedArea:polygons.reduce((a,p)=>a+Math.abs(polygonArea(p)),0)});
 }
 if(!group.children.length)return null;
 group.userData={records,grid:.25,maxSlope:.35,heightOffset:.012,walkingUnchanged:true,provenance:'Gonden office-side photo IMG_6999_20210312 establishes gravel alongside paving; its limits are inferred from mapped roof edges. Video iqK2tg-TxbY 345s mineral Tamayama court, 325s stone staircase and wooded edges. Apron limits conservatively inferred between mapped access lanes and shrine roof bounds; public paths, buildings, water and existing forecourt/collars excluded.',limits:'Material overlay only; exact historical boundary and walking experience unverified. Steep graded skirts excluded by cell sampling and final triangle slope; no extension along wooded staircase slopes.'};root.add(group);return group.userData;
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
