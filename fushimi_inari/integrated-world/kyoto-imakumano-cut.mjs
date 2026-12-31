import {segmentDistance} from './forest-floor.mjs';

// Outer rails of the four Tōkaidō tracks, resampled every 20 m along X.
// The two source surveys split at Z = −2062, within both bridges. Share
// these edges and the interpolated track grade across that seam.
// OSM ways 284869372, 379631471 and 284111976.
const north=[-2064.62,-2065.23,-2065.7,-2066.16,-2066.93,-2067.79,-2068.77,-2069.8,
 -2070.96,-2072.96,-2075.25,-2077.89,-2080.57,-2083.72,-2086.97,-2090.25,
 -2093.54,-2096.78,-2100.01,-2103.23,-2106.64,-2110.26,-2113.75,-2117.37];
const south=[-2051.96,-2052.98,-2053.93,-2054.66,-2055.36,-2055.98,-2056.62,-2057.84,
 -2059.12,-2061.04,-2062.74,-2064.44,-2066.18,-2068.14,-2069.97,-2071.79,
 -2073.6,-2075.41,-2077.22,-2079.04,-2080.85,-2082.66,-2084.47,-2086.28];
function along(row,x){
 const i=(x+120)*.05,j=Math.min(22,Math.max(0,Math.floor(i)));
 return row[j]+(i-j)*(row[j+1]-row[j]);
}
export const northEdge=x=>along(north,x)-2.33;
export const southEdge=x=>along(south,x)+2.33;

// Keep the existing viaduct west of Hommachi. Ease over onto a grade
// that clears the lower of the two decks and rises toward Higashiyama.
export const railLevel=x=>33.03+Math.max(0,16-x)*.024+Math.max(0,x-16)*.0107;
export function railRise(x,terrainY){
 const t=Math.max(0,Math.min(1,(x+264)/24));
 return 5.8+(railLevel(x)-terrainY-5.8)*t*t*(3-2*t);
}

// Clip convex terrain tiles against one linear edge at a time, leaving
// service roads and neighbouring lawns on their original DEM triangles.
function split(poly,axis){
 const low=[],high=[];
 let a=poly.at(-1),d=a[1]-axis(a[0]);
 for(const b of poly){
  const e=b[1]-axis(b[0]);
  if(d*e<0){
   const t=d/(d-e),p=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
   low.push(p);high.push(p);
  }
  if(e<=0)low.push(b);
  if(e>=0)high.push(b);
  d=e;a=b;
 }
 return [low,high];
}

const shoulder=.29;
const bed=x=>railLevel(x)-.097;
const lowEdge=x=>northEdge(x)+shoulder,highEdge=x=>southEdge(x)-shoulder;
export function cutRailTile(base,ground,x,z,u,v,offset,color){
 if(x< -120||x>=324||z> -2049||v< -2119||v<northEdge(u)||z>southEdge(x))return false;
 const tile=[[x,z],[u,z],[u,v],[x,v]];
 const stripe=(polygon,y,tone,grade)=>{
  if(polygon.length>=3)base.paint(polygon,y,tone,true,grade);
 };
 let [edge,rest]=split(tile,northEdge);
 stripe(edge,offset,color);
 function slope(x,z){
  const y=ground(x,z)+offset;
  const t=Math.min(1,(z-northEdge(x))/shoulder,(southEdge(x)-z)/shoulder,(x+120)*.5);
  return y+Math.max(0,t)*(bed(x)-y);
 }
 if(rest.length<3)return true;
 [edge,rest]=split(rest,lowEdge);
 stripe(edge,0,0x7b7871,slope);
 if(rest.length<3)return true;
 [edge,rest]=split(rest,highEdge);
 stripe(edge,0,0x595750,x===-120?slope:bed);
 if(rest.length<3)return true;
 [edge,rest]=split(rest,southEdge);
 stripe(edge,0,0x797870,slope);
 stripe(rest,offset,color);
 return true;
}

// The narrow western footbridge turns at each landing. The avenue has
// two separate public sidewalks and a four-lane central road.
export const westDeck=[[45.037,-2074.917],[40.421,-2074.572],[41.89,-2054.858],[47.957,-2055.125]];
export const avenueLeft=[[122.614,-2084.658],[121.949,-2061.025]];
export const avenueRight=[[142.054,-2087.552],[141.279,-2064.264]];
export const avenueRoad=[[132.357,-2086.105],[131.472,-2062.628]];
export function railCrossing(x,z){
 if(x< -120||x>324||z< -2120||z> -2048)return;
 if(x>38.4&&x<49.3&&z> -2076.43&&z< -2053.59){
  for(let i=1;i<westDeck.length;i++)if(segmentDistance(x,z,westDeck[i-1],westDeck[i])<.917)return true;
 }
 if(x>120.21&&x<144&&z> -2090&&z< -2059){
  if(segmentDistance(x,z,...avenueLeft)<1.25||segmentDistance(x,z,...avenueRight)<1.25||
     segmentDistance(x,z,...avenueRoad)<8.46)return true;
 }
 if(z>northEdge(x)-.24&&z<southEdge(x)+.24)return false;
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
