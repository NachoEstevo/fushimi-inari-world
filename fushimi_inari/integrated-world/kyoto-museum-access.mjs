import {gardenWalk} from './kyoto-sanjusangendo-access.mjs';

// Match PLATEAU by centre, not by a box that would remove the neighbouring
// restaurant and the preservation workshop. The main Meiji volume itself
// is absent from this survey. Its two small inner galleries are present.
export const museumBuildings=[
 [-47.71,-2467.1],[-27.74,-2483.56],[-94.12,-2538.03],[-92.55,-2558.96],
 [43.37,-2518.85],[45.62,-2564.48],[-10.66,-2584.84],[-45.9,-2595.39],
 [-39,-2635],[-18.77,-2617.4],[14.11,-2633.18]
];
const shells=new Map(museumBuildings);
export const replacesMuseumShell=(x,z)=>z!==undefined&&shells.get(x)===z;
export const basin={x:-49.75,z:-2545.95,y:42.11,r:9.05};
export const museumFloor=(x,z,ground)=>ground(x,z)+.151;
export const wingFront=x=>-2585.78+.049*(x+4);
export const westGateX=z=>-92.79-.049*(z+2548.54)-Math.max(0,Math.min(3.7,(z+2534)/8.2));
export const southWallZ=x=>-2467.1+.049*(x+47.71);
export const courtTrees=[[-86.55,-2526.8,5],[-84.38,-2516.4,3.8],[-73.45,-2507.5,5.4],
 [-60.5,-2501.3,4.4],[-51.1,-2496.2,4],[-39.23,-2506.49,4.3],[-87.7,-2489,5.3],
 [-77.5,-2572.65,4.8],[-72.64,-2582.6,5],[-28.8,-2580.4,3.15],[-18.26,-2573.7,3],
 [-3.6,-2516,5.45],[5.45,-2505.3,6.4],[15.76,-2521.63,4.98],[14.35,-2566.8,5.27]];
export const benches=[[-64.25,-2527.9],[-70.02,-2553.4],[-40.13,-2568.55],[-39.8,-2524.79]];

// The historic western gate is closed. Public access is from Shichijō
// via the South Gate. The exhibition halls are exterior landmarks.
// https://www.kyohaku.go.jp/jp/about/facilities/
export function museumLevel(x,z,ground){
 if(x< -109||x>95||z< -2642||z> -2456.5)return;
 if(z< -2499.7&&x>=12.82&&z> -2581)return null;
 if(x>14.7)return;
 const west=westGateX(z),wall=southWallZ(x);
 if(x<west-1.43)return;
 if(z>wall+2.75){
  if(x>=-44.14&&x<=-31.72&&z<=-2458.8)return museumFloor(x,z,ground);
  return;
 }
 if(z<wingFront(x)+.31)return x< -4.2&&z>=-2640?null:undefined;
 if(x<west+1.41)return null;
 if(z>wall-.69){
  if(x> -21.64)return;
  return x> -41.45&&x< -31.74?museumFloor(x,z,ground):null;
 }
 if(x> -32.71&&z> -2501.21)return;
 if(x>12.24)return null;
 if((x-basin.x)**2+(z-basin.z)**2<(basin.r+1.11)**2)return null;
 return museumFloor(x,z,ground);
}

// Stay on surveyed crossings through Yamato-ōji. The missing 20 m
// through the gate pass just east of the ticket office, then rejoin
// the path in the sculpture garden and circle the fountain clockwise.
export function museumRoute(paths){
 const route=gardenWalk.slice().reverse();
 function follow(id,first,last){
  const points=paths.find(p=>p.id==='way/'+id).points;
  const step=last<first?-1:1;
  for(let i=first;i!==last+step;i+=step){
   const [x,,z]=points[i],prev=route.at(-1);
   if(prev[0]!==x||prev[1]!==z)route.push([x,z]);
  }
 }
 follow(614146974,3,2);follow(614146973,20,0);
 follow(510790992,2,4);follow(510790991,0,1);follow(510791018,0,3);
 follow(493193140,1,2);
 route.push([-39.8,-2457.736],[-39.8,-2470.5]);
 follow(1456671944,0,3);follow(1456671943,9,0);follow(1456671942,19,24);
 follow(457378519,8,18);follow(379631489,1,0);follow(379631488,22,27);
 return route;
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
