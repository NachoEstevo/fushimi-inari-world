import {insideRing,segmentDistance} from './forest-floor.mjs';

// Match only the PLATEAU records represented by the bespoke meshes.
// The hall's roof survey includes the east porch, shifting its centre.
export const buildings={
 hall:[-82.9,-2306.15],reception:[-73.19,-2396.74],annex:[-95.23,-2368.55],
 east:[-37.36,-2305.31],northWalk:[-34.08,-2347.61],southWalk:[-36.82,-2264.48],
 nandaimon:[-31.94,-2207.54],bell:[-51.22,-2248.08],spring:[-51.89,-2323.59],
 north:[-31.01,-2382.59],office:[-30.82,-2396.64],store:[-31.6,-2406.05],
 guard:[-34.72,-2411.87],west:[-121.79,-2414.67],south:[-114.47,-2223.56]
};
const shells=new Map(Object.values(buildings));
export const replacesSanjusangendoShell=(x,z)=>z!==undefined&&shells.get(x)===z;

const way=(paths,id)=>paths.find(p=>p.id==='way/'+id).points.map(([x,,z])=>[x,z]);
const plans=new WeakMap();
export function sanjusangendoPlan(source){
 if(!plans.has(source))plans.set(source,{
  pond:way(source.water,466943457).slice(0,-1),
  sidewalk:way(source.paths,551659827),road:way(source.paths,466943471),
  crossing:way(source.paths,614146966)
 });
 return plans.get(source);
}

export const terrace=40.4;
export const benches=[[-67.2,-2361],[-67.32,-2342],[-69.02,-2276],[-69.62,-2254.1]];
export const hall={x:-84.85,z:-2306.14,yaw:-.0219};
const c=Math.cos(hall.yaw),s=Math.sin(hall.yaw);
export const galleryX=z=>-36.66-.05*(z+2305.31);
export const court=[[-118,-2384.15],[galleryX(-2384.15),-2384.15],
 [galleryX(-2218),-2218],[-118,-2218]];

// The survey ends outside the visitor wing. Interpret the turns in the
// Fumonkaku garden route with two landings, not a stair through solid walls.
// https://wellbeing-activity-kyoto.bukkyo-u.ac.jp/spot/blog/2021/02/post-29.html
export const apron=(x,z,ground)=>ground(x,z)+.15;
export function ramp(x,z,ground){
 if(x<=-90.22){
  const t=Math.max(0,Math.min(1,(z+2405.9)/7.55));
  return (1-t)*apron(x,-2405.9,ground)+t*38.62;
 }
 if(x< -80.45)return 38.62+.93*(x+90.22)/9.77;
 return 39.55+.85*Math.max(0,Math.min(1,(z+2394.62)/10.47));
}

const pavilions=[['bell',3.45,3.45],['spring',2.73,2.67],['south',5.3,7.4]];
function onTerrace(x,z,pond){
 if(x< -116.5||x>galleryX(z)-2.03||z> -2220)return false;
 if(z< -2346.4&&x< -80.72)return false;
 if(Math.abs(z+2305.31)<10.9&&x> -41.33)return false;
 for(const [key,w,d] of pavilions){
  const [u,v]=buildings[key];
  if(Math.abs(x-u)<w&&Math.abs(z-v)<d)return false;
 }
 const a=(x-hall.x)*c-(z-hall.z)*s,b=Math.abs((x-hall.x)*s+(z-hall.z)*c);
 if(b<61.5&&Math.abs(a)<11.63)return false;
 if(b<14.45&&a>11&&a<(b<6.1?19.68:17.25))return false;
 if(x< -55.42||x> -42.44||z< -2284.65||z> -2260.7)return true;
 return !insideRing(x,z,pond)&&!pond.some((p,i)=>segmentDistance(x,z,p,pond[(i+1)%pond.length])<.59);
}

// Keep the paid court separate from the sidewalk and the ceremonial
// east gate. Only Nandaimon's two public building_passages join streets.
export function sanjusangendoLevel(x,z,ground,source){
 if(x< -118||x> -24||z< -2409.45||z> -2200)return;
 if(z>=-2216&&x> -39){
  const {road,sidewalk}=sanjusangendoPlan(source);
  if(segmentDistance(x,z,...sidewalk)<1.12||segmentDistance(x,z,...road)<2.21)return ground(x,z)+.09;
  return;
 }
 if(z<=(x>=-75.75?-2403.5:-2405.9)&&x> -104&&x< -37.77)return apron(x,z,ground);
 if(z< -2384.15){
  if(z<=-2405.9)return;
  if((x>=-94.88&&x<=-90.22&&z<=-2394.62)||
     (x>=-90.22&&x<=-80.45&&z>=-2398.35&&z<=-2394.62)||
     (x>=-80.45&&x<=-75.75&&z>=-2398.35))return ramp(x,z,ground);
  return;
 }
 if(z> -2218||x>galleryX(z))return;
 return onTerrace(x,z,sanjusangendoPlan(source).pond)?terrace:null;
}

export const gardenWalk=[
 [-94.5,-2407.32],[-92.52,-2406.6],[-92.52,-2398.25],[-91,-2396.48],[-79.45,-2396.48],
 [-78.1,-2395.11],[-78.1,-2385.5],[-77.82,-2382.5],[-73.4,-2378.05],[-65,-2374.9],
 [-63,-2367.5],[-62,-2326.8],[-60.1,-2315.5],[-57,-2305.55]
];

// South sidewalk of Shichijō, Yamato-ōji crossing, then the curved
// pedestrian entrance and marked crossing through the forecourt.
export function sanjusangendoRoute(paths){
 const route=[];
 for(const [id,start,end] of [[-370684043],[-370684040],[-215690032],[361127306],
  [510791014,0,6],[510790992,0,3],[614146973],[614146974,2]]){
  const part=way(paths,Math.abs(id)).slice(start,end);
  if(id<0)part.reverse();
  for(const [x,z] of part){
   const prev=route.at(-1);
   if(!prev||prev[0]!==x||prev[1]!==z)route.push([x,z]);
  }
 }
 return route.concat(gardenWalk);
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
