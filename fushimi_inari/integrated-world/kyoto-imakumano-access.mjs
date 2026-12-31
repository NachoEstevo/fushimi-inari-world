import {segmentDistance} from './forest-floor.mjs';
import {gardenWalk} from './kyoto-sanjusangendo-access.mjs';
import {avenueLeft} from './kyoto-imakumano-cut.mjs';

export const shrineBuildings=[[92.38,-1945.02],[86.32,-1944.49],[91.76,-1916.67]];
const parcels=new Map(shrineBuildings);
export const replacesImakumanoShell=(x,z)=>z!==undefined&&parcels.get(x)===z;
export const gateX=114.19,gateZ=-1925.894;
export const sacredTree=[108.64,-1938.11];
export const prayer=[90.649,-1926.684];
export const entrance=[117.764,gateZ];
export const rearWay=[
 [97.747,gateZ],[99.279,-1944.54],[102.55,-1949.74],[102.71,-1954.2],
 [100.78,-1960.45],[95.27,-1963.52],[88.23,-1963.37],[82.54,-1960.29],
 [78.35,-1955.97],[77.34,-1948.06],[79.52,-1943.63],[80.62,-1936.26]
];
export const westWay=[[65.453,-1938.64],[68.829,-1938.106],[84.537,-1935.612],[83.498,-1927.475],prayer];
export const shrineAxis=[prayer,rearWay[0],entrance];
export const avenueApproach=[
 ...avenueLeft,[120.726,-2054.379],[120.306,-2043.781],[120.252,-2042.401],
 [120.151,-2038.226],[120.06,-2034.052],[120.042,-2025.581],[119.832,-1986.741],entrance
];

export const directions=[[96.32,-1928.77,.18,'hall'],[93.072,-1961.5,Math.PI,'hall'],[112.06,-1930.318,1.166,'gate']];
export const lanterns=[[111.73,-1928.61],[111.73,-1923.17],[101.54,-1928.52],
 [101.48,-1923.93],[87.53,-1931.11],[95.46,-1930.92],[103.61,-1947.08],
 [101.18,-1953.97],[96.3,-1961.33],[88.25,-1961.21],[79.77,-1951.37],[81.74,-1946.09]];
export const sideShrines=[[74.84,-1955.44,Math.PI/2],[82.31,-1964.11,.19],
 [95.22,-1967.51,-.11],[107.28,-1952.41,-Math.PI/2]];

// The city survey has two short public paths into the grounds and an
// unconnected gap at the east torii. Complete only the entry court and
// the miniature Kumano pilgrimage circuit behind the sanctuary.
function onWay(x,z,line,r){
 for(let i=1;i<line.length;i++)if(segmentDistance(x,z,line[i-1],line[i])<=r)return true;
 return false;
}

export function shrineGround(x,z){
 if(z< -1965.5||z> -1923.1||x<72.63||x>117.43)return;
 if(z>=-1932.37&&Math.abs(x-91.14)<1.44)return true;
 if(z> -1931.5&&x>82.81){
  if(x>104&&z<gateZ-2.33&&x>113.18)return false;
  for(const [a,b] of directions)if((x-a)**2+(z-b)**2<.49)return false;
  for(const [a,b] of lanterns)if((x-a)**2+(z-b)**2<.49)return false;
  if(x>112.93)return Math.abs(z-gateZ)<2.13;
  if(x>105)return z<=gateZ+2.2;
  if(z< -1925.27)return true;
  return x<94.33&&z< -1924.19;
 }
 if(onWay(x,z,rearWay,.934)||onWay(x,z,westWay,1.067))return true;
 if(Math.abs(x-sacredTree[0])<3.58&&Math.abs(z-sacredTree[1])<3.67)return false;
 if(x>98.47&&x<105.46&&z> -1945.89&&z< -1931.2)return true;
 if(x>73.1&&x<82.86&&z> -1941.72&&z< -1927.1)return true;
 return false;
}

// Build the route without pulling in a second survey just to plan it.
// South of the sector seam, avenueApproach follows way/585334326, then
// the marked crossing on 551659974 and the sidewalk on 551659970.
export function imakumanoRoute(paths){
 const route=gardenWalk.slice().reverse().slice(0,-1);
 route.push([-92.52,-2407.51],[-70.3,-2407.69],[-42.43,-2407.75]);
 for(const [id,a,b] of [[614146963,1,1],[614146962,1,0],[510790994,3,5],[510790989,0,2],
  [551659828,0,2],[551659827,0,1],[551659826,0,1],[551659838,1,6],[27668914,2,1],
  [510790970,1,2],[551660070,0,4],[551659981,0,1]]){
  const way=paths.find(p=>p.id==='way/'+id),step=b>a?1:-1;
  for(let i=a;i!==b+step;i+=step){
   const [x,,z]=way.points[i],prev=route.at(-1);
   if(prev[0]!==x||prev[1]!==z)route.push([x,z]);
  }
 }
 return route.concat(avenueApproach,[rearWay[0],prayer]);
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
