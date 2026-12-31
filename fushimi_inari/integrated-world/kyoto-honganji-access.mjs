import {insideRing} from './forest-floor.mjs';

// PLATEAU parcel centres, also used for the new timber frames. A few
// survey roofs include the gate wings and the halls' projecting porches.
export const buildings={
 main:[-1294.51,-2655.47],amida:[-1296.73,-2574.87],
 gate:[-1207.9,-2655.82],south:[-1202.81,-2584.72],
 water:[-1238.48,-2629.71],bell:[-1225.76,-2548.46],
 gallery:[-1212.4,-2612.18],oldBell:[-1215.62,-2595.74],
 northCourt:[-1255.17,-2725.58],passage:[-1295.59,-2609.54],
 northWing:[-1205.01,-2694.46],southWing:[-1204.45,-2565.57]
};
const shells=new Map(Object.values(buildings));
export function replacesTempleShell(x,z){return z!==undefined&&shells.get(x)===z;}

const plans=new WeakMap();
function way(paths,id){
 return paths.find(p=>p.id==='way/'+id).points.map(([x,,z])=>[x,z]);
}

// Geometry, the walker and the itinerary all read the same OSM rings.
// Keep the existing survey immutable across eviction and re-entry.
export function templePlan(source){
 if(plans.has(source))return plans.get(source);
 const {paths,water}=source;
 const gates=[
  [1010912900,1010912922,2.02],[1010912899,801405619,1.59],[1010912904,891757363,1.42]
 ].map(([bridge,passage,half])=>{
  const [[x,z],[u,v]]=way(paths,bridge);
  const [first,...points]=way(paths,passage);
  const last=points.at(-1);
  return {x,z,u,v,half,left:last[0]-2,axis:a=>first[1]+(a-first[0])*(last[1]-first[1])/(last[0]-first[0])};
 });
 const plan={gates,court:way(paths,1241563054).slice(0,-1),square:way(paths,278848320).slice(0,-1),
  moat:way(water,1010912897).slice(0,-1),fountain:way(water,361793361).slice(0,-1),
  path:way(paths,560097461)};
 plans.set(source,plan);return plan;
}

export const paving=.152;
export const squareBounds=[-1179.2,-1168.29,-2768,-2568];
export const step=.057;
export function walkSurface(x,z,ground){
 return ground(x,z)+paving;
}

// The public court is a mapped pedestrian area. The structure overhead
// and bridges interrupt the street graph. Only restore those links, never
// admit the interior of a hall, the unmarked grounds or the moat.
export function templeLevel(x,z,ground,source){
 if(x< -1332||x> -1148||z> -2492||z< -2830)return;
 const {gates,court,square,moat,fountain}=templePlan(source);
 const [l,r,a,b]=squareBounds;
 if(x>=l&&x<=r&&z>=a&&z<=b)return walkSurface(x,z,ground);
 if(x> -1170){
  if(Math.hypot(x+1159.36,z+2655.85)<6.03||insideRing(x,z,fountain))return null;
  if(insideRing(x,z,square))return walkSurface(x,z,ground);
  return;
 }
 if(x> -1190.35)return;
 // Two farther footways terminate at the private gates, beyond the
 // public court. Stop at the railing before reaching their bridgeheads.
 if(z< -2768&&x< -1191.47)return null;
 for(const gate of gates){
  if(x>=gate.left&&x<=gate.x+.6&&Math.abs(z-gate.axis(x))<gate.half)return walkSurface(x,z,ground);
 }
 if(insideRing(x,z,moat))return null;
 if(x> -1195.8||z> -2496.4)return;
 const dx=Math.abs(x-buildings.water[0]),dz=Math.abs(z-buildings.water[1]);
 if(dx<3.33&&dz<1.85)return null;
 if(dx<=5.155&&dz<=3.38)return walkSurface(...buildings.water,ground)+step;
 if(Math.abs(x-buildings.oldBell[0])<2.43&&Math.abs(z-buildings.oldBell[1])<2.43)return null;
 if(insideRing(x,z,court))return walkSurface(x,z,ground);
 return null;
}

// Follow the west sidewalk of Karasuma, including the marked pedestrian
// crossing west of the cycle lane at Shichijō. End on the gravel court.
export function templeRoute(paths){
 const out=[];
 const append=(id,start=0,end,reverse=true)=>{
  const points=way(paths,id).slice(start,end);
  if(reverse)points.reverse();
  for(const p of points){
   const a=out.at(-1);
   if(!a||a[0]!==p[0]||a[1]!==p[1])out.push(p);
  }
 };
 append(1119299574,0,8);append(1119299573,0,2);
 for(const id of [891757281,891757277,891757288,891757287,891757276])append(id);
 append(891757273,13);append(891757264);append(891757267,0,6);
 append(891757266);append(891757265,7);
 for(const id of [1010912902,1010912900,1010912901,1010912922,1010912923])append(id,0,undefined,false);
 out.push([-1230,-2655.91]);
 return out;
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
