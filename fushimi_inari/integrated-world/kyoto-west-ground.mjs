import {heightAt} from '../geography/geo-core.mjs';
import {westGrid} from './kyoto-sector-stream.mjs';
import {onTojiApron} from './kyoto-shop-west.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {tojiPavement} from './kyoto-aeon-walk.mjs';
import {tojiPools} from './kyoto-toji-access.mjs';
import {westLevel} from './kyoto-west-level.mjs';
import {cellBounds} from './kyoto-street-cells.mjs';

function mainRail(way){
 const id=parseInt(way.id.slice(4),10);
 // The heritage railway, roundhouse and tram belong to Umekōji Park.
 return id!==370376520&&!(id>=284120373&&id<=284120418)&&!(id>=1164606486&&id<=1164606526);
}
export function westSurface(source){
 const ground=(x,z)=>heightAt(source.terrain,x,z);
 const omitPlots=new Set(['way/121131295','way/370376532','way/370376533','way/1244556443','way/1551357036',...tojiPools]);
 const pavements=[false,true].map(south=>({
  id:south?'toji-south':'toji-north',tags:{highway:'footway',footway:'sidewalk',width:south?'1.82':'1.92'},
  points:tojiPavement(source.paths,south).map(([x,z])=>[x,ground(x,z),z])
 }));
 function omitPier(x,z){
  // The public wicket line and terrace pass below the Kintetsu line.
  if(Math.abs(x+1832)<24&&(z> -1449&&z< -1360||Math.abs(z+1640)<14))return true;
  return x> -2677&&x< -2644&&z> -2298&&z< -2250||x> -2701&&x< -2663&&z> -2400&&z< -2337;
 }
 return districtGround(source,westGrid,{extra:pavements,rail:source.rail.filter(mainRail),omitPlots,omitPier,
  level:(x,z,f,data,y)=>onTojiApron(x,z)?f(x,z)+.09:westLevel(x,z,f,data,y),
  perimeter:(x,z)=>x< -3003.65||z> -1038.35
 });
}

export function westPaving(k,cell,ground,material){
 const {left,top,right,bottom}=cellBounds(k,westGrid);
 // Sink just the terrain vertices below Hyōtan Pond. The garden fills
 // the shelf to its surveyed bank and the water remains level.
 const shelf=left<=-2170&&right>=-2240&&top<=-1440&&bottom>=-1560;
 return districtPaving(westGrid,k,cell,ground,material,shelf?(x,z)=>ground(x,z)-(x>=-2230&&x<=-2180&&z>=-1550&&z<=-1450?1.37:0):ground);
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
