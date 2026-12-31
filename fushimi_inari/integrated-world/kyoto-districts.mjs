import {inCentral,nearCentral,inWest,nearWest,installCityDistrict} from './kyoto-central.mjs';

import {cityGrids,surveyKey} from './kyoto-sector-stream.mjs';

// Cell bounds own the north and west edges. Prefetch the next survey
// before the outermost stream radius reaches a shared street.
function district(name,load,contains,nearby){
 const {west,south,size,cols,rows}=cityGrids[name];
 const east=west+size*cols,north=south-size*rows;
 return {name,load,mapKey:surveyKey(name),
  contains:contains??((x,z)=>x>=west&&x<east&&z>=north&&z<south),
  nearby:nearby??((x,z)=>x>west-290&&x<east+290&&z>north-290&&z<south+290)};
}
const areas=[
 district('central',()=>import('./kyoto-central-world.mjs').then(m=>m.buildCentralWorld),inCentral,nearCentral),
 district('west',()=>import('./kyoto-west-world.mjs').then(m=>m.buildWestWorld),inWest,nearWest),
 district('gojo',()=>import('./kyoto-gojo-world.mjs').then(m=>m.buildGojoWorld)),
 district('higashiyama',()=>import('./kyoto-higashiyama-world.mjs').then(m=>m.buildHigashiyamaWorld)),
 district('sanjo',()=>import('./kyoto-sanjo-world.mjs').then(m=>m.buildSanjoWorld)),
 district('okazaki',()=>import('./kyoto-okazaki-world.mjs').then(m=>m.buildOkazakiWorld)),
 district('nijo',()=>import('./kyoto-nijo-world.mjs').then(m=>m.buildNijoWorld)),
 district('gyoen',()=>import('./kyoto-gyoen-world.mjs').then(m=>m.buildGyoenWorld))
];

const counters=['active','buildings','triangles','released','failures'];
export function cityDistricts(context,north,report){
 const styles={},districts={},regions=[];
 function totals(){
  const value={...north};
  for(const {area,stats} of regions){
   value[area.name]=stats.active??0;
   for(const k of counters)value[k]=(value[k]??0)+(stats[k]??0);
  }
  report(value);
 }
 for(const area of areas){
  let removed=0,errors=0;
  const stats={};
  function progress(delta){
   // The sector counter restarts when the district is built again.
   if(delta.reset){
    removed=(stats.released??0)+(stats.active??0);
    errors=stats.failures??0;
   }
   Object.assign(stats,delta);
   stats.released=removed+(delta.released??0);
   stats.failures=errors+(delta.failures??0);
   totals();
  }
  const grid=installCityDistrict({...context,area,styles,report:progress});
  districts[area.name]=grid;
  regions.push({grid,area,stats});
 }
 function at(x,z){
  if(z>=-1038)return;
  for(const {area,grid}of regions)if(area.contains(x,z))return grid;
 }
 function nearby(x,z){
  for(const area of areas)if(area.nearby(x,z))return true;
  return false;
 }
 function update(x,z,quality,force,refresh,eye){
  let work;
  for(const {grid}of regions){
   const next=grid.update(x,z,quality,force,refresh,eye);
   if(next)(work??=[]).push(next);
  }
  if(work)return work.length===1?work[0]:Promise.all(work);
 }
 return {at,nearby,update,totals,...districts,
  animate(camera,time,options){for(const {grid}of regions)grid.animate(camera,time,options);},
  setRain(value){for(const {grid}of regions)grid.setRain(value);},
  setLight(value){for(const {grid}of regions)grid.setLight(value);},
  dispose(){for(const {grid}of regions)grid.dispose();}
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
