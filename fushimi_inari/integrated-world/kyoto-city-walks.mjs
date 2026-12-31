import {lastStep,squareX} from './kyoto-station-stairs.mjs';
import {stationRoute,returnRoute,sideRoutes,stationLevel,stationInterior} from './kyoto-passage.mjs';
import {undergroundPlan} from './kyoto-underground-access.mjs';
import {riverHeight,riverLoop} from './kyoto-river-walk.mjs';
import {imakumanoRoute} from './kyoto-imakumano-access.mjs';
import {museumLevel,museumRoute} from './kyoto-museum-access.mjs';
import {shoseiLevel,shoseiRoute} from './kyoto-shosei-access.mjs';
import {templeLevel,templeRoute} from './kyoto-honganji-access.mjs';
import {sanjusangendoLevel,sanjusangendoRoute} from './kyoto-sanjusangendo-access.mjs';

const walks={
 hachijo:stationRoute,karasuma:returnRoute,
 kamo_walk:riverLoop,imakumano:imakumanoRoute,museum:museumRoute,honganji:templeRoute,sanjusangendo:sanjusangendoRoute,shosei:shoseiRoute
};

// These lines include built links missing from the street survey. Keep
// their bends and stair landings in sync with the movement controller.
export function cityLinks({sections,wells}){
 const lower=sections.length?[sections[0].a,...sections.map(s=>s.b)]:[];
 const upper=[stationRoute.slice(3,stationRoute.length-5),...sideRoutes];
 const steps=[[stationRoute[3],[squareX,-2096],[lastStep,-2096]]];
 const exits=wells.map(({x,z,id})=>({x,z,label:id==='4'?'Exit 4 · Porta':'Shichijō exit'}));
 return {surface:[stationRoute,...sideRoutes,riverLoop],upper,steps,lower,exits};
}

// Preserve null (blocked ground) and undefined (a public street).
export function courtLevel(x,z,ground,source){
 if(x> -600)return z< -2450?museumLevel(x,z,ground):sanjusangendoLevel(x,z,ground,source);
 return x< -1050?templeLevel(x,z,ground,source):shoseiLevel(x,z,ground,source);
}

// Never load the buildings to draw a route. Share the actual stair nosings
// and the upper and lower riverbank profiles with the walking controller.
export function localWalks(ground,source){
 const underground=undergroundPlan(source,ground);
 const level=(x,z,y)=>underground.level(x,z,y)??stationLevel(x,z,ground,y)??stationInterior(x,z)??riverHeight(x,z,ground,y)??courtLevel(x,z,ground,source);
 function sample(id){
  const walk=id==='underground'?underground.route:walks[id];
  const path=typeof walk==='function'?walk(source.paths):walk;
  return sampleWalk(path,(x,z,y)=>level(x,z,y)??ground(x,z)+.09);
 }
 return {level,sample};
}

export function sampleWalk(path,height){
 const points=[];
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i];
  const n=Math.ceil(Math.hypot(u-x,v-z)/.45);
  for(let j=points.length?1:0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
   const y=height(a,b,points.at(-1)?.[1]);
   points.push([a,y,b]);
  }
 }
 return points;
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
