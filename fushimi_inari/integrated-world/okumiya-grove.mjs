import {createPlanarOccupancy} from './planar-occupancy.mjs';

// Hand-placed pockets under the connected crowns south of Tamayama and
// on the two sides of the 22 steps. Estimated from the GSI orthophoto,
// https://cyberjapandata.gsi.go.jp/xyz/ort/18/229939/103863.jpg
// and the approach at 05:54–06:17 of iqK2tg-TxbY. These fill the small
// remnant west of the procedural woodland, beyond its 53 m cutoff.
const pockets=[
  [87.14,-26.6,1.41],[90.7,-21,1.14],[85.96,-17.64,.95],[90.36,-14.06,1.35],
  [84.31,-12.91,1.08],[89.11,-7.61,1.42],[85.82,-4.62,1.23],[89.54,-1.72,.91],
  [94.46,-.86,1.24],[89.91,3.76,1.17],[94.49,5.28,1.01],[85.92,7.15,.84],
  [102.76,-7.96,1.23],[106.32,-8.32,1.52],[110.33,-7.96,1.12],[113.02,-5.27,.94],
  [101.99,-3.96,.86],[106.27,-2.88,1.21],[106.71,2.16,1.07],[111.35,1.23,1.29],
  [102.96,6.37,1.36],[109.72,8.88,1.45],[115.41,9.14,1.26],
  [96.53,18.38,1.04],[102.31,19.25,1.56],[100.92,24.88,.97],[94.85,24.88,1.23],
  [91.47,19.55,1.38],[107.44,26.78,1.26],[111.01,33.22,1.12],
  // Behind the north slats of Byakko the land drops abruptly. Vary
  // the crown heights to keep a green backdrop at seated eye level.
  [115.08,-32.74,1.28],[117.46,-36.99,1.31],[118.63,-33.36,.83],[121.93,-33.07,1.21],
  [123.07,-37.85,1.33],[125.88,-32.79,.91],[127.89,-36.13,1.02],
  [131.13,-30.64,1.21],[132.34,-27.11,.84],[130.98,-24.15,1.04],
  [134.72,-21.26,1.28],[131.09,-19.67,.92],[130.91,-15.41,1.31]
];

export function okumiyaGrove(features,floor,pathDistance,blocked,colliders){
  if(!features.buildings.some(p=>p.id==='way/305214599')||
    !features.buildings.some(p=>p.id==='way/301527733'))return [];
  const occupied=createPlanarOccupancy(colliders.filter(c=>{
    const [x,z]=c.args;
    return x>73&&x<139&&z> -41&&z<45;
  }),{clearance:.55});
  const trees=[];
  for(const [i,[x,z,scale]] of pockets.entries()){
    if(blocked(x,z)||occupied(x,z,.46*scale))continue;
    const edge=pathDistance(x,z),y=floor(x,z);
    if((edge?.distance??Infinity)<2.9||!Number.isFinite(y))continue;
    // Dense low limbs hide the drop to the offices beyond the north
    // fence. Keep the old tree count and high sprays, including the view
    // up the tall gates where the grove ends.
    const screen=z< -31||x>129&&z< -17;
    const lowerCanopy=screen?{x:x>129?x+2.655:x,z:z< -31?z-2.76:z,height:Math.max(.3,Math.min(.78,(55.24-y)/(7.8*scale)))}:null;
    trees.push({x,y,z,scale,yaw:i*2.39996,broad:true,edge,under:true,lowerCanopy});
  }
  return trees;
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
