import * as THREE from 'three';
import {avenuePaint} from './kyoto-avenue-prints.mjs';
import {dressBlock} from './kyoto-avenues.mjs';
import {avenueTraffic,kawabata} from './kyoto-kawabata.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {drawKyotoTrack} from './kyoto-north-rail.mjs';
import {buildSectorBuildings} from './kyoto-sector-buildings.mjs';
import {sujinFloat} from './kyoto-sujin.mjs';
import {centralGrid,createSectorStream,sectorAt} from './kyoto-sector-stream.mjs';
import {centralSurface,centralPaving} from './kyoto-central-ground.mjs';
import {cityPaint,cityUV} from './kyoto-central-prints.mjs';
import {drawKamo} from './kyoto-kamo.mjs';
import {installCityVisitors} from './kyoto-central-visitors.mjs';
import {kyotoTower} from './kyoto-tower.mjs';
import {stationFront,stationHall,stationRoof} from './kyoto-station.mjs';
import {karasumaSquare} from './kyoto-karasuma.mjs';
import {stationGlass} from './kyoto-station-glass.mjs';
import {stairLights} from './kyoto-stair-lights.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {shichijoBridge,shichijoEntrances} from './kyoto-shichijo.mjs';

const yieldFrame=()=>new Promise(done=>requestAnimationFrame(()=>setTimeout(done,0)));

// Platform roofs and street entrances need open sides. Keep the source
// footprints on disk so a future survey can be compared to the same parcels.
export function useShell({x,z,u}){
 if(x> -1353&&x< -1112&&z> -2245&&z< -2110&&(u==='431'||u==='461'||u==='402'))return false;
 if(Math.abs(x+1297.59)<.05&&Math.abs(z+2094.33)<.05)return false;
 if(Math.abs(x+1252.61)<.05&&Math.abs(z+2117.08)<.05)return false;
 if(Math.abs(x+1217.82)<.05&&Math.abs(z+2268.6)<.05)return false;
 if(x> -454&&x< -414&&z> -2503&&z< -2424&&u==='461')return false;
 return true;
}
function release(group){
 group.removeFromParent();
 group.traverse(o=>o.geometry?.dispose());
 group.clear();
}

function landmarks(surface,scene,paint,waterMaterial,skyline,assembly){
 const {material,interior}=paint;
 // The first surface visible from Shiokōji is the east wing. Give the
 // facade, plaza and interior separate bounds so that their geometry and
 // shaders do not all need uploading on the same step down the street.
 const sites=[
  ['channel',-555,-398,-2830,-2062,207,257],
  ['river',-545,-391,-2510,-2410,180,230],
  ['avenue',-1223,-655,-2472,-2220,175,225],
  ['front',-1536,-1059,-2141,-2053,215,265],
  ['station',-1341,-1141,-2292,-2112,216,263],
  ['tower',-1245,-1189,-2292,-2244,216,266],
  ['roof',-1352,-1155,-2112,-2074,211,254],
  ['hall',-1402,-1206,-2118,-2074,214,262]
 ];
 const active={};
 let lamps=0,rain=0;
 function build(kind){
  const group=new THREE.Group(),p=railParts(cityUV),walls=[],cover=[];
  function block(x,z,w,l){
   walls.push({p:[[x-w/2,z-l/2],[x-w/2,z+l/2],[x+w/2,z+l/2],[x+w/2,z-l/2]]});
  }
  let grove,glass,lights;
  if(kind==='channel'){
   grove=drawKamo(group,surface,material,waterMaterial);grove.setLight(lamps,rain);
  }else if(kind==='river'){
   shichijoBridge(p);shichijoEntrances(p,surface.ground,block);kawabata(p,surface.ground,block);
   p.flush(group,material,'Kyoto · Shichijō Bridge and station entrances');
  }else if(kind==='avenue'){
   avenueTraffic(p,surface.ground,block);
   p.flush(group,material,'Kyoto · signals and city traffic').castShadow=false;
  }else if(kind==='front'){
   const mirrors=railParts(cityUV);
   glass=stationGlass(skyline);glass.setLight(lamps,rain);
   stationFront(p,mirrors,block,cover);
   p.flush(group,material,'Kyoto · Karasuma entrance');
   mirrors.flush(group,glass.material,'Kyoto · curtain wall').castShadow=false;
  }else if(kind==='station'){
   const gardens=[];
   karasumaSquare(p,surface.ground,block,gardens,cover);
   p.flush(group,material,'Kyoto · Karasuma plaza');
   grove=buildNorthGardens({gardens,ground:surface.ground});group.add(grove.group);
  }else if(kind==='tower'){
   kyotoTower(p,block);
   p.flush(group,material,'Kyoto · observation tower');
  }else if(kind==='roof'){
   stationRoof(p,cover);
   p.flush(group,interior,'Kyoto · atrium lattice').castShadow=false;
  }else if(kind==='hall'){
   lights=stairLights();lights.setLight(lamps);
   stationHall(p,block,lights);
   p.flush(group,interior,'Kyoto · concourse and west terraces').castShadow=false;
   lights.add(group);
  }
  const clear=surface.addWalls(walls);
  scene.add(group);
  return {group,glass,lights,grove,cover,dispose(){
   this.visitors?.dispose();clear();grove?.dispose();glass?.dispose();lights?.dispose();release(group);
  }};
 }
 return {
  update(x,z,high,retain){
   let roofsChanged=false;
   for(const [id,x0,x1,z0,z1,normal,full] of sites){
    const distance=Math.hypot(Math.max(0,x0-x,x-x1),Math.max(0,z0-z,z-z1));
    if(!active[id]&&distance<(high?full:normal)){
     active[id]=build(id);
     if(active[id].cover.length)roofsChanged=true;
    }
    const site=active[id];
    if(!site)continue;
    // The first water is by Tōfukuji. The rows of trees start 120 m
    // farther north, and the station and bridge another 220 m beyond.
    if(id==='channel'&&z< -2180+(high?229:179)&&distance<(high?225:175))site.grove.plant();
    // Walking rigs are visible within 65 m. Clone them on the approach
    // instead of in the frame that first uploads a distant landmark.
    if(distance<109&&!('visitors' in site)){
     site.visitors=installCityVisitors(assembly,site.group,id,surface.height);
    }
    if(!retain&&distance>(high?full:normal)+62){
     if(site.cover.length)roofsChanged=true;
     site.dispose();active[id]=null;
    }
   }
   if(roofsChanged)assembly.streamedShelters=Object.values(active).flatMap(site=>site?.cover??[]);
  },
  animate(camera,time,options){
   active.avenue?.visitors?.update(camera,time,options);
   active.station?.visitors?.update(camera,time,options);
   active.river?.visitors?.update(camera,time,options);
  },
  setLight(value,wet){
   lamps=value;rain=wet;
   active.channel?.grove.setLight(value,wet);
   active.front?.glass.setLight(value,wet);
   active.hall?.lights.setLight(value);
  },
  dispose(){
   for(const site of Object.values(active))site?.dispose();
   assembly.streamedShelters=undefined;
  }
 };
}

export function buildCentralWorld({source,assembly,scene,buildingGroup,pathGroup,wallMaterial,waterMaterial,load,report}){
 const surface=centralSurface(source),{ground}=surface;
 const road=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,map:assembly.streetFinish?.aggregate??null});
 const paint=cityPaint(),details=landmarks(surface,scene,paint,waterMaterial,source.skyline,assembly);
 const layers=new Map(),shops=avenuePaint();
 let live=true,high=false;
 function refresh(){
  assembly.kyotoCentralSurvey={...source,buildings:Array.from(layers.values()).flat()};
 }
 async function construct(raw,name,k){
  const cell=surface.cells[k];
  const street=centralPaving(k,cell,ground,road);
  // Split GPU buffer preparation across frames on dense city blocks.
  if(street.geometry.index.count>26000)await yieldFrame();
  if(!live){street.geometry.dispose();return {dispose(){}};}
  const buildings=buildSectorBuildings(raw.filter(useShell),{ground,paths:[...cell.paths],clearancePaths:surface.paths,wallMaterial});
  const {records,stats}=buildings;
  const props=new THREE.Group();
  if(cell.tracks.length){
   const p=railParts(cityUV);
   const counts={metres:0,tracks:0,piers:0};
   for(const {tags,x,z,u,v} of cell.tracks){
    drawKyotoTrack(p,{tags,points:[[x,0,z],[u,0,v]]},ground,counts,(x,z)=>!surface.contains(x,z));
   }
   const mesh=p.flush(props,paint.material,'Kyoto · railway viaducts');
   if(mesh)mesh.castShadow=false;
  }
  const solids=[];
  if(k===sectorAt(-897.68,-2259.44,centralGrid)){
   const display=railParts(cityUV);
   solids.push(sujinFloat(display,ground));
   display.flush(props,paint.interior,'Kyoto · Sujin festival float');
  }
  const plants=dressBlock(props,source.avenues[k],ground,shops.material,solids);
  const clear=surface.addWalls(solids.length?records.concat(solids):records);
  pathGroup.add(street);buildingGroup.add(buildings.group);scene.add(props);
  layers.set(name,records.map(({p})=>({tags:{},points:p.map(([x,z])=>[x,0,z])})));
  refresh();
  return {records,stats,dispose(){
   clear();layers.delete(name);refresh();
   buildings.group.removeFromParent();buildings.dispose();
   street.removeFromParent();street.geometry.dispose();plants?.dispose();release(props);
  }};
 }
 const stream=createSectorStream({grid:centralGrid,load,construct,yieldFrame,report});
 return {
  update(x,z,quality,retain){
   high=quality;
   details.update(x,z,high,retain);
   return stream.update(x,z,high,retain);
  },
  animate:details.animate,
  supports:(x,z)=>stream.ready(x,z)&&surface.contains(x,z),height:surface.height,
  setLight(value,rain){paint.setLight(value);shops.setLight(value);details.setLight(value,rain);},
  dispose(){
   live=false;stream.dispose();details.dispose();shops.dispose();paint.dispose();road.dispose();
  }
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
