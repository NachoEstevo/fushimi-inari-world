import {cutRailTile,railCrossing} from './kyoto-imakumano-cut.mjs';
import {junctionPaving} from './kyoto-kawabata.mjs';
import {hachijoPaving} from './kyoto-hachijo-street.mjs';
import {undergroundPlan,openWells} from './kyoto-underground-access.mjs';
import {courtLevel} from './kyoto-city-walks.mjs';
import {gradeEastBank,riverTile,riverSegment,riverHeight} from './kyoto-river-walk.mjs';
import {forecourtPaving,onForecourt} from './kyoto-karasuma.mjs';
import {streetCells,cellBounds,paintPlots,paintStreet} from './kyoto-street-cells.mjs';
export {centralRoadWidth,cellBounds,levelRoad} from './kyoto-street-cells.mjs';
import {heightAt} from '../geography/geo-core.mjs';
import {segmentDistance} from './forest-floor.mjs';
import {paving,index,key,addWalls,clearsWalls} from './kyoto-north-ground.mjs';
import {centralGrid as grid,sectorAt} from './kyoto-sector-stream.mjs';
import {stationLevel,stationInterior,passageBounds} from './kyoto-passage.mjs';
import {WALKING_EYE_HEIGHT} from './walking-motion.mjs';
import {bridgeZ,deckElevation,inCentral} from './kyoto-central.mjs';

const sidewalks=new Set(['way/361226624','way/112550265']);
export const riverIds=new Set(['way/27793848','way/28595454','way/28522155']);
// Preserve both embankments. The GSI samples across the river describe a
// nearly flat lid, so lower only the bed and fade back into Tōfukuji.
export function riverProfile({terrain,water}){
 const {xmin,zmin,step,cols,heights}=terrain;
 const channel=water.filter(w=>riverIds.has(w.id)),rows=[];
 const shaped={...terrain,heights:heights.slice()};
 for(let z=zmin;z<=-2060;z+=step){
  const row=(z-zmin)/step,probe=Math.min(-2062.001,z+.001),xs=[];
  for(const {points} of channel){
   for(let i=1;i<points.length;i++){
    const [a,,b]=points[i-1],[u,,v]=points[i];
    if((b<probe)!==(v<probe))xs.push(a+(u-a)*(probe-b)/(v-b));
   }
  }
  if(xs.length<2)continue;
  const l=Math.min(...xs),r=Math.max(...xs),fade=Math.min(1,Math.max(0,(-2060-z)/80));
  const y=28.2-(z+2466)*.0034;
  rows.push({l,r,z,y,fade});
  for(let j=0;j<cols;j++){
   const x=xmin+j*step,d=Math.max(l-x,x-r);
   if(d>6)continue;
   // Keep the four GSI lattice rows under the abutments at street level.
   if(Math.abs(z+2466)<24&&(x>=-460||x<=-540))continue;
   const t=fade*Math.min(1,(6-d)/7),k=row*cols+j;
   shaped.heights[k]=heights[k]+(y-.75-heights[k])*t;
  }
 }
 gradeEastBank(shaped);
 return {rows,shaped};
}

export function centralSurface(source){
 const {rows,shaped}=riverProfile(source);
 const ground=(x,z)=>heightAt(shaped,x,z);
 const underground=undergroundPlan(source,ground);
 const walls=new Map();
 const {cells,paths,roads}=streetCells(source,grid,{skipSegment:riverSegment,omitPlots:riverIds});
 for(const {id,points} of source.paths)if(sidewalks.has(id)){
  const [x,,z]=points[0],[u,,v]=points.at(-1);
  index(roads,Math.min(x,u)-1,z-2,Math.max(x,u)+1,z+2,{a:[x,z],b:[u,v],r:1.07});
 }

 function contains(x,z,eye){
  if(!inCentral(x,z))return false;
  const k=key(x,z),deck=deckElevation(x,z)!==undefined;
  const crossing=railCrossing(x,z);
  if(crossing!==undefined)return crossing&&clearsWalls(walls.get(k),x,z,.27);
  // When two floors coincide in plan, compare with the previous physical
  // support, never the smoothed camera (which can lag behind on a stair).
  const previous=Number.isFinite(eye)?eye-WALKING_EYE_HEIGHT:undefined;
  const below=underground.level(x,z,previous);
  if(below!==undefined)return below!==null;
  const level=stationLevel(x,z,ground,previous)??stationInterior(x,z);
  if(previous!==undefined&&passageBounds(x,z)&&Math.abs(previous-(level??height(x,z,previous)))>.43)return false;
  if(level!==undefined)return clearsWalls(walls.get(k),x,z,.27);
  if(x> -1536&&x< -1059&&z> -2139&&z< -2048)return false;
  if(x> -1371&&x< -1223&&z>=-2048&&z< -1893.25)return false;
  const river=riverHeight(x,z,ground,previous);
  const temple=courtLevel(x,z,ground,source);
  if(river===null||temple===null)return false;
  if(deck&&river===undefined&&Math.abs(z-bridgeZ(x))>8.28)return false;
  let ok=river!==undefined||temple!==undefined||onForecourt(x,z);
  const ways=roads.get(k);
  if(!ok&&ways)for(const {a,b,r} of ways)if(segmentDistance(x,z,a,b)<=r){ok=true;break;}
  if(!ok)return false;
  return clearsWalls(walls.get(k),x,z,.27);
 }
 function height(x,z,previous){
  const below=underground.level(x,z,previous);
  if(Number.isFinite(below))return below;
  const level=stationLevel(x,z,ground,previous)??stationInterior(x,z);
  if(level!==undefined)return level;
  if(onForecourt(x,z))return ground(x,z)+.115;
  return riverHeight(x,z,ground,previous)??courtLevel(x,z,ground,source)??(deckElevation(x,z)??ground(x,z))+.09;
 }
 return {cells,paths,ground,underground,rows,contains,addWalls:records=>addWalls(walls,records),height};
}

export function centralPaving(k,cell,ground,material,underground){
 const base=openWells(paving(ground),k,underground),{left,top,right,bottom}=cellBounds(k);
 for(let z=top;z<bottom;z=Math.floor(z/10)*10+10){
  for(let x=left;x<right;x=Math.floor(x/10)*10+10){
   const a=Math.min(right,Math.floor(x/10)*10+10),b=Math.min(bottom,Math.floor(z/10)*10+10);
   if(riverTile(x,z))continue;
   const color=x> -551&&x< -430&&z< -2062?0x8d9e70:0xbab6a8;
   if(x>=-120&&b> -2120&&cutRailTile(base,ground,x,z,a,b,-.048,color))continue;
   base.paint([[x,z],[a,z],[a,b],[x,b]],-.048,color);
  }
 }
 paintPlots(base,cell);
 if(k===sectorAt(-450,-2459,grid))junctionPaving(base.paint);
 if(k===sectorAt(-1226,-2181,grid))forecourtPaving(base.paint);
 for(const s of cell.segments)if(!riverSegment(s.id,s.z,s.v))paintStreet(s,base.paint);
 if(k===sectorAt(-1303,-1890,grid))hachijoPaving(base.paint);
 return base.mesh(material,'Kyoto · paving '+k);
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
