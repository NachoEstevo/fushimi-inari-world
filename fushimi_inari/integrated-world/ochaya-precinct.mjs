import * as THREE from 'three';
import {forestFloor} from './forest-floor.mjs';
import {precinctPanels,timberWalls} from './precinct-timber-panels.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';
import {ochayaGarden} from './ochaya-garden.mjs';

// Kyoto City plans and garden photographs. The western carriage entrance and
// main room are separate volumes under intersecting roofs, not one long shed.
// https://jmapps.ne.jp/kyotocity_bunka/det.html?data_id=523
// https://chashitu.com/blueprint/fushimiinari_taisha_ochaya/
// Roof arrays carry centre XZ, length, depth, angle, eave, rise and finish.
// Building heights for the garden outbuildings are intentionally conservative.
// The PLATEAU 2025 LOD1 blocks on 841 and 853 rise 10.95 and 12.54 m amongst
// the trees. Neither the site plan nor photographs support multi-storey towers.
const buildings=[
 [305214846,'ochaya',2.82,[
  [43.39,50.69,15.37,10.15,.11,2.88,1.82,'bark'],
  [44.66,49.79,9.63,8.14,1.683,2.97,1.92,'bark'],
  [39.02,48.17,6.78,5.21,1.683,2.83,1.14,'bark']]],
 [305214826,'residence',3.16,[
  [32.09,66.34,22.87,15.57,1.678,3.29,2.62],
  [31.86,58.01,10.05,6.31,1.678,3.18,1.89,'bark'],
  [36.79,71.05,14.25,11.48,1.678,3.23,2.03],
  [30.19,80.21,13.64,10.77,.105,3.24,1.97]]],
 [305214833,'portal',2.24,[[31.31,40.74,4.64,3.91,.036,2.33,.94,'gable']]],
 [305214836,'portal',2.03,[[37.17,43.14,3.03,2.61,1.758,2.14,.79,'gable']]],
 [305214834,'shelter',2.19,[[59.78,58.86,5.97,4.35,1.595,2.28,.84]]],
 [305214841,'annex',2.93,[[57.86,47.67,9.41,7.24,1.533,3.03,1.74]]],
 [305214843,'shelter',2.34,[[74.35,47.07,7.08,5.17,0,2.42,1.12,'gable']]],
 [626313853,'annex',2.74,[
  [71.42,76.83,12.65,8.01,0,2.84,1.76],
  [71.97,76.77,12.55,7.08,1.57,2.93,1.71]]],
 // The adjoining office and this rear return share a PLATEAU roof outline.
 // Keep the earlier shop and religious structures independent.
 [1180597726,'office',2.62,[[19.42,33.23,6.12,7.04,1.583,2.75,1.02]]]
];

export function buildOchayaPrecinct(root,features,surfaces,materials={},terrainPositions){
 const terrain=forestFloor(terrainPositions,surfaces.terrainHeight??surfaces.height);
 const ground=(x,z)=>terrain(x,z)??surfaces.height?.(x,z);
 const records=[],builtIds=[],{face,finish}=precinctPanels();
 for(const [n,kind,height,roofs]of buildings){
  const id='way/'+n,b=features.buildings?.find(b=>b.id===id);
  if(b?.tags?.building!=='yes')continue;
  const ring=b.points.slice(0,-1).map(([x,,z])=>[x,z]);
  const [x,z,length,depth]=roofs[0];
  if(ring.length<4||ring.some(([a,b],i)=>!Number.isFinite(a+b)||Math.hypot(a-x,b-z)>.77*Math.hypot(length,depth)
   ||Math.hypot(a-ring[(i+1)%ring.length][0],b-ring[(i+1)%ring.length][1])<.21))continue;
  const levels=ring.map(p=>ground(...p)).sort((a,b)=>a-b);
  if(!levels.every(Number.isFinite))continue;
  const base=levels[0]-.43,floor=levels[Math.floor(levels.length/2)]+.045;
  timberWalls(face,ring,base,floor,height,kind);
  for(const roof of roofs)ochayaRoof(face,floor,roof);
  builtIds.push(id);
  records.push({id,kind,base,floor,roofs:roofs.length,peak:floor+Math.max(...roofs.map(r=>r[5]+r[6]))+.234});
 }
 if(!builtIds.length)return {builtIds,records,triangles:0,batches:0};
 const group=new THREE.Group();group.name='Ochaya and southern shrine compounds';
 group.userData={builtIds,records,provenance:'OSM footprints, Kyoto City garden plan, interpreted wall elevations and roof profiles'};
 const garden=builtIds.includes('way/305214846')?ochayaGarden(group,features,face,ground):{triangles:0};
 const triangles=finish(group,materials,'Ochaya framed plaster, tiled crowns and timberwork');
 root.add(group);
 return {builtIds,records,garden,triangles:triangles+garden.triangles,batches:group.children.length};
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
