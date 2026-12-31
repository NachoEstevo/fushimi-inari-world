import {WALKING_EYE_HEIGHT} from './walking-motion.mjs';
import {heightAt} from '../geography/geo-core.mjs';
import {segmentDistance} from './forest-floor.mjs';
import {addWalls,clearsWalls,key,paving} from './kyoto-north-ground.mjs';
import {sectorAt} from './kyoto-sector-stream.mjs';
import {streetCells,cellBounds,paintStreet,paintPlots,levelRoad} from './kyoto-street-cells.mjs';

// OSM marks an archway through a gatehouse as a tunnel. Its paving and
// headroom are at street level, unlike a subway passage.
function gateRoad(way){
 return levelRoad(way)||way.tags.tunnel==='building_passage'&&levelRoad({tags:{...way.tags,tunnel:null}});
}

export function districtGround(source,grid,options={}){
 const {terrain=source.terrain,level,atGrade=gateRoad,extra=[],rail=source.rail,omitPlots,skipSegment,perimeter,omitPier}=options;
 const ground=(x,z)=>heightAt(terrain,x,z);
 const survey={...source,paths:extra.length?source.paths.concat(extra):source.paths,rail};
 const {cells,paths,roads}=streetCells(survey,grid,{atGrade,omitPlots,skipSegment});
 const walls=new Map();
 function onStreet(x,z,pad){
  const runs=roads.get(key(x,z));
  if(runs)for(const {a,b,r}of runs)if(segmentDistance(x,z,a,b)<=r+pad)return true;
  return false;
 }
 function contains(x,z,eye){
  if(sectorAt(x,z,grid)<0||perimeter?.(x,z))return false;
  const h=level?.(x,z,ground,source,Number.isFinite(eye)?eye-WALKING_EYE_HEIGHT:undefined);
  if(h===null||h===undefined&&!onStreet(x,z,0))return false;
  return clearsWalls(walls.get(key(x,z)),x,z,.27);
 }
 return {ground,cells,paths,contains,
  clearPier:(x,z)=>!omitPier?.(x,z)&&!onStreet(x,z,1.34),
  height:(x,z,previous)=>level?.(x,z,ground,source,previous)??ground(x,z)+.09,
  addWalls:records=>addWalls(walls,records)};
}

// The same 10 m GSI diagonals and colours continue across district seams.
// Do not add a kerb or skirt along an internal tile boundary.
export function districtPaving(grid,k,cell,ground,material,grade=ground,skipSegment,inlay){
 const {left,top,right,bottom}=cellBounds(k,grid);
 const base=paving(ground);
 for(let z=top;z<bottom;z=Math.floor(z/10)*10+10){
  for(let x=left;x<right;x=Math.floor(x/10)*10+10){
   const a=Math.min(right,Math.floor(x/10)*10+10),b=Math.min(bottom,Math.floor(z/10)*10+10);
   // Interior squares are already split along the DEM diagonal.
   base.paint([[a,z],[a,b],[x,b],[x,z]],-.048,0xbab6a8,a-x<10||b-z<10,grade);
  }
 }
 paintPlots(base,cell);
 for(const s of cell.segments)if(!skipSegment?.(s.id,s.z,s.v))paintStreet(s,base.paint);
 inlay?.(base.paint,{left,top,right,bottom});
 return base.mesh(material,'Kyoto · '+grid.prefix.slice(0,-1)+' paving '+k);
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
