import {insideRing,segmentDistance} from './forest-floor.mjs';
import {index,key} from './kyoto-north-ground.mjs';
import {centralRoadWidth,levelRoad} from './kyoto-street-cells.mjs';

// PLATEAU measures the tower to the roof, without the finial. Rebuild
// individual halls at their surveyed plots and keep the smaller houses.
const shells=new Map([
 [-2184.41,-1418.09],[-2278.04,-1471.47],[-2277.69,-1515.29],[-2278.65,-1605.64],
 [-2153.44,-1640.44],[-2277.58,-1380.73],[-2152.24,-1507.95],[-2279.2,-1659.13],
 [-2175.73,-1597.56],[-2359.03,-1614.9],[-2210.73,-1476.11],[-2265.73,-1572.54]
]);
export const replacesTojiShell=(x,z)=>z!==undefined&&shells.get(x)===z;
const ids=['pagoda','kondo','kodo','jikido','keigamon','kojitsu','nandaimon','east','north','mieido','hozo','garden','precinct'];
const plans=new WeakMap();
export const hyotan=23.64;
export const tojiPools=new Set(['way/187657270','way/187657261']);
export function tojiPlan(source){
 if(plans.has(source))return plans.get(source);
 const buildings={},pools=[],cells=new Map();
 for(const [i,entry] of source.toji.entries()){
  const xs=entry.points.map(p=>p[0]),zs=entry.points.map(p=>p[2]);
  const left=Math.min(...xs),x=(left+Math.max(...xs))*.5;
  const top=Math.min(...zs),z=(top+Math.max(...zs))*.5;
  buildings[ids[i]]={x,z,w:(x-left)*2,d:(z-top)*2,points:entry.points.map(([x,,z])=>[x,z])};
 }
 for(const {points,id} of source.water)if(tojiPools.has(id))pools.push(points.slice(0,-1).map(([x,,z])=>[x,z]));
 for(const path of source.paths){
  const {points,tags}=path;
  if(!levelRoad(path)&&tags.tunnel!=='building_passage'||tags.foot==='no'||tags.access==='no')continue;
  const r=centralRoadWidth(tags)*.5;
  for(let i=1;i<points.length;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i];
   if(Math.min(x,u)> -2142||Math.max(x,u)< -2410||Math.min(z,v)> -1360||Math.max(z,v)< -1666)continue;
   index(cells,Math.min(x,u)-r-5,Math.min(z,v)-r-5,Math.max(x,u)+r+5,Math.max(z,v)+r+5,
    {a:[x,z],b:[u,v],r});
  }
 }
 const plan={buildings,pools,cells};
 plans.set(source,plan);return plan;
}
export function alongside(plan,x,z,pad){
 const edges=plan.cells.get(key(x,z));
 if(edges)for(const {a,b,r}of edges)if(segmentDistance(x,z,a,b)<r+pad)return true;
 return false;
}

export function tojiLevel(x,z,ground,source){
 if(x< -2408||z< -1660||x> -2149||z> -1373)return;
 const plan=tojiPlan(source);
 // The dry path separating the two arms of the pond follows an OSM
 // footway. Let the point on that path win on its narrowest bend.
 if(x> -2228&&x< -2180&&z> -1553&&z< -1451){
  for(const pond of plan.pools)if(insideRing(x,z,pond)&&!alongside(plan,x,z,-.35))return null;
 }
 // Open courts of the three halls, plus the apron and the paths around
 // the pagoda. Keep the planted banks and enclosed plots off the walk.
 if(x> -2301&&x< -2250&&z> -1569&&z< -1445||
  x> -2328&&x< -2246&&z> -1644&&z< -1577||
  x> -2212&&x< -2168&&z> -1434&&z< -1401||
  x> -2251&&x< -2158&&z> -1651&&z< -1624||
  alongside(plan,x,z,.46))return ground(x,z)+.09;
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
