import * as THREE from 'three';
import {finiteTerrainTriangles} from './terrain-triangles.mjs';
import {precinctPanels,timberWalls} from './precinct-timber-panels.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';
import {forestFloor} from './forest-floor.mjs';
import {clipMitsuTerrain,clipMitsuTerrainAsync} from './mitsu-frontage-aprons.mjs';

export const SHINSENJO_ID='way/305214596';
export function shinsenjoLayout(features){
  const points=features.buildings?.find(b=>b.id===SHINSENJO_ID)?.points;
  if(!points||points.length!==15||!points.every(p=>p.length>=3&&p.every(Number.isFinite)))return null;
  const ring=points.slice(0,-1).map(p=>[p[0],p[2]]);
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
  if(Math.min(...xs)<60||Math.max(...xs)>93||Math.min(...zs)<21||Math.max(...zs)>44)return null;
  return {id:SHINSENJO_ID,ring,source:'https://plaza.rakuten.co.jp/asobikokoro2/diary/201610080000/',
    accuracy:'Mapped wall ring; roof decomposition, heights and north facade registration estimated from partial 2016 well photograph'};
}

export function buildShinsenjoPrecinct(root,materials,features,surfaces,colliders,options={}){
  const name='Shinsenjo precinct R93',existing=root.getObjectByName(name);if(existing)return existing.userData;
  const plan=shinsenjoLayout(features);if(!plan)return {built:false,builtIds:[],reason:'unrecognized-footprint'};
  const floor=surfaces.height(65.326,20.483);
  if(!Number.isFinite(floor))return {built:false,builtIds:[],reason:'invalid-floor'};
  const xs=plan.ring.map(p=>p[0]),zs=plan.ring.map(p=>p[1]),bounds=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
  const positions=options.terrainPositions;
  let bottom=floor-.12;
  if(positions)for(let i=0;i<positions.length;i+=9){
    if(Math.max(positions[i],positions[i+3],positions[i+6])<bounds[0]||Math.min(positions[i],positions[i+3],positions[i+6])>bounds[1]
      ||Math.max(positions[i+2],positions[i+5],positions[i+8])<bounds[2]||Math.min(positions[i+2],positions[i+5],positions[i+8])>bounds[3])continue;
    bottom=Math.min(bottom,Math.min(positions[i+1],positions[i+4],positions[i+7])-.04);
  }
  if(options.registered){
    const terrain=forestFloor(positions,surfaces.height);
    const rim=plan.ring.map(p=>terrain(...p));
    if(!rim.every(Number.isFinite)||Math.max(...rim)>floor+.85||Math.min(...rim)<floor-.88)
      return {built:false,builtIds:[],reason:'service-terrace-levels'};
  }
  const g=new THREE.Group();g.name=name;
  const {face,finish}=precinctPanels(),{ring}=plan;
  const faces=THREE.ShapeUtils.triangulateShape(ring.map(q=>new THREE.Vector2(...q)),[]);
  for(const tri of faces)for(const y of [.27,3.75])face(tri.map(i=>[ring[i][0],floor+y,ring[i][1]]),0x786e63);
  // The five-metre return in the west wall is the same OSM edge, in reverse,
  // as the eastern wall of Kaguraden. Leave the common wall to that owner.
  const common=options.registered?10:-1;
  timberWalls(face,ring,bottom,floor,3.76,'service',common);
  // Frontage viewed over the well. The two returns keep their own ridges.
  // The 5.696 m CityGML rise corroborates the earlier 5.65 m roof estimate.
  ochayaRoof(face,floor,[72,27.47,21.81,11.62,-.019,3.84,1.58,'hiwada']);
  ochayaRoof(face,floor,[81.08,36.87,21.61,12.64,-.021,3.82,1.53,'hiwada']);
  for(let i=0;i<ring.length;i++){
    if(i===common)continue;
    const a=ring[i],b=ring[(i+1)%ring.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
    colliders.push({type:'box',args:[(a[0]+b[0])/2,(a[1]+b[1])/2,len/2,.16,yaw,bottom,floor+3.76,'shinsenjo-wall']});
  }
  const triangles=finish(g,materials,'Shinsenjo north frontage and rear service range');
  root.add(g);g.userData={built:true,...plan,floor,foundationBottom:bottom,triangles,batches:1,builtIds:[SHINSENJO_ID],
    // The building floor owns only its mapped interior. Retained terrain stays
    // on its original triangle planes; no flattening, collar or public grading.
    clipTerrainAsync:async(positions,options)=>{
      if(!finiteTerrainTriangles(positions))throw Error('Shinsenjo terrain requires finite triangle positions');
      return clipMitsuTerrainAsync(positions,faces.map(f=>f.map(i=>plan.ring[i])),options);
    },
    clipTerrain:positions=>{
      if(!finiteTerrainTriangles(positions))throw Error('Shinsenjo terrain requires finite triangle positions');
      return clipMitsuTerrain(positions,faces.map(f=>f.map(i=>plan.ring[i])));
    }};return g.userData;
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
