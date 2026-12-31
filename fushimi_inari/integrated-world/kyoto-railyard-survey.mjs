import {drawKyotoTrack} from './kyoto-north-rail.mjs';

// OSM station roofs mapped as volumes in PLATEAU. Keep the hotel above
// the Kintetsu terminus, but replace these solid sheds with open platforms.
const covers=new Map([
 [-1477.54,-2036.11],[-1407.03,-2038.66],[-1254.24,-1971.67],[-1356.05,-1999.74],
 [-1356.3,-2013.08],[-1233.83,-1954.21],[-1303.47,-2008.86],[-1232.92,-1934.74],
 [-1163.16,-2016.42],[-1200.45,-2041.73],[-1161.41,-2001.54],[-1338.89,-1971.01],
 [-1378.82,-2012.67],[-1119.77,-2042.04],[-1111.4,-2041.72],[-1049.78,-2021.04]
]);
export function replacesYardShell(x,z){return z!==undefined&&covers.get(x)===z;}

// JR West's Kyoto diagram puts the local trains below the free passage and
// the high-speed tracks above. Ease the generic viaducts down at the throat.
// https://www.westjr.co.jp/global/en/timetable/pdf/station_kyoto.pdf
export const railTop=30.329;
export function yardFactor(x){
 const f=Math.min(1,Math.max(0,Math.min(x+1684,-917-x)/160));
 return f*f*(3-2*f);
}
export function drawCentralTrack(p,way,ground,stats,clear){
 const {points,tags}=way;
 if(points.every(([x])=>x>=-917)||points.every(([x])=>x<=-1684)||
    tags.name==='近畿日本鉄道京都線'||points.every(([,,z])=>z< -2140||z> -1840)){
  return drawKyotoTrack(p,way,ground,stats,clear);
 }
 const bullet=tags.name==='東海道新幹線',rise=bullet?0:tags.name==='JR奈良線'?5.9:5.8;
 const grade=(x,z)=>{
  const y=ground(x,z);
  return y+(30-rise-y)*yardFactor(x);
 };
 // The Shinkansen station has its own concrete piers on the deck grid.
 const pier=(x,z,nara)=>(bullet?x< -1434||x> -1034:yardFactor(x)<.8)&&clear(x,z,nara);
 return drawKyotoTrack(p,way,grade,stats,pier);
}

// Survey points may run east or west. The Tōkaidō main line's #4
// alignment is continuous across these four separately named OSM ways.
export function mainLine(rail){
 const ids=['way/357517726','way/707488208','way/868224646','way/24604186'];
 const railPoints=[];
 for(const id of ids){
  const way=rail.find(w=>w.id===id);
  if(!way)return;
  for(const [x,,z] of way.points)railPoints.push([x,z]);
 }
 railPoints.sort((a,b)=>a[0]-b[0]);
 const points=railPoints.filter(([x],i)=>!i||railPoints[i-1][0]!==x);
 return x=>{
  let i=1;
  while(i<points.length-1&&points[i][0]<x)i++;
  const [x0,z0]=points[i-1],[x1,z1]=points[i];
  return z0+(z1-z0)*(x-x0)/(x1-x0);
 };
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
