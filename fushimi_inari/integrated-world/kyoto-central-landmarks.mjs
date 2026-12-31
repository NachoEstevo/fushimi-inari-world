import {avenueTraffic,kawabata} from './kyoto-kawabata.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {createRailyard} from './kyoto-railyard.mjs';
import {passagePaint,passageUV} from './kyoto-passage-prints.mjs';
import {stationPassage} from './kyoto-concourse.mjs';
import {hachijoTerrace} from './kyoto-hachijo.mjs';
import {hachijoStreet} from './kyoto-hachijo-street.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {drawKamo} from './kyoto-kamo.mjs';
import {citySites} from './kyoto-city-sites.mjs';
import {ekibenStall} from './kyoto-shop-stalls.mjs';
import {installStalls} from './kyoto-stall-service.mjs';
import {drawImakumano} from './kyoto-imakumano.mjs';
import {drawMuseum} from './kyoto-museum.mjs';
import {drawShosei} from './kyoto-shosei.mjs';
import {undergroundGallery} from './kyoto-underground.mjs';
import {drawHonganji} from './kyoto-honganji.mjs';
import {drawSanjusangendo} from './kyoto-sanjusangendo.mjs';
import {kyotoTower} from './kyoto-tower.mjs';
import {stationFront,stationHall,stationRoof} from './kyoto-station.mjs';
import {karasumaSquare} from './kyoto-karasuma.mjs';
import {stationGlass} from './kyoto-station-glass.mjs';
import {stairLights} from './kyoto-stair-lights.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {shichijoBridge,shichijoEntrances} from './kyoto-shichijo.mjs';

export function landmarks(surface,scene,paint,waterMaterial,source,assembly){
 const {material,interior}=paint;
 // The first surface visible from Shiokōji is the east wing. Give the
 // facade, plaza and interior separate bounds so that their geometry and
 // shaders do not all need uploading on the same step down the street.
 const sites=[
  ['channel',-555,-398,-2830,-2062,207,257],
  ['river',-545,-391,-2510,-2410,180,230],
  ['avenue',-1223,-655,-2472,-2220,175,225],
  ['ekiben',-1317,-1315,-1935,-1928,31,42],
  ['stalls',-837,-781,-2298,-2250,79,92],
  ['underground',-1209,-1171,-2488,-2210,64,78],
  ['shosei',-981,-783,-2795,-2595,109,145],
  ['imakumano',-40,196,-2094,-1904,123,160],
  ['museum',-127,97,-2643,-2457,139,182],
  ['sanjusangendo',-141,-18,-2456,-2197,140,183],
  ['honganji',-1328,-1147,-2721,-2494,142,189],
  ['front',-1536,-1059,-2141,-2053,215,265],
  ['station',-1341,-1141,-2292,-2112,216,263],
  ['tower',-1245,-1189,-2292,-2244,216,266],
  ['roof',-1352,-1155,-2112,-2074,211,254],
  ['hall',-1402,-1206,-2118,-2074,214,262],
  ['yard',-1434,-1034,-1967,-1922,146,193],
  ['passage',-1318,-1291,-2138,-1908,94,139],
  ['south',-1350,-1270,-1908,-1894,156,206],
  ['mall',-1702,-1496,-1896,-1640,100,130],
  ['terminal',-1434,-1034,-1922,-1866,181,228]
 ];
 let lamps=0,rain=0,finish;
 function build(kind,group,block,cover){
  const p=railParts(cityUV);
  let grove,glass,lights,activity;
  if(kind==='channel'){
   grove=drawKamo(group,surface,material,waterMaterial);grove.setLight(lamps,rain);
  }else if(kind==='river'){
   shichijoBridge(p,cover);shichijoEntrances(p,surface.ground,block);kawabata(p,surface.ground,block);
   paint.signals.attach(p.flush(group,material,'Kyoto · Shichijō Bridge and station entrances'),p);
  }else if(kind==='avenue'){
   avenueTraffic(p,surface.ground,block);
   const signals=p.flush(group,material,'Kyoto · signals and city traffic');
   signals.castShadow=false;paint.signals.attach(signals,p);
  }else if(kind==='front'){
   const mirrors=railParts(cityUV);
   glass=stationGlass(source.skyline);glass.setLight(lamps,rain);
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
  }else if(kind==='yard'){
   activity=createRailyard(group,source,paint);
  }else if(kind==='honganji'){
   activity=drawHonganji(group,surface,paint,block,cover,source);
  }else if(kind==='underground'){
   activity=undergroundGallery(group,surface.underground,cover);
  }else if(kind==='shosei'){
   activity=drawShosei(group,surface,paint,block,cover,source,waterMaterial);
  }else if(kind==='imakumano'){
   activity=drawImakumano(group,surface,paint,block,cover,source);
  }else if(kind==='museum'){
   activity=drawMuseum(group,surface,paint,block,cover,source,waterMaterial);
  }else if(kind==='sanjusangendo'){
   activity=drawSanjusangendo(group,surface,paint,block,cover,source,waterMaterial);
  }else if(kind==='ekiben'){
   activity=installStalls(assembly,undefined,[ekibenStall]);
  }else if(kind==='stalls'){
   activity=installStalls(assembly);
  }else if(kind==='terminal'){
   const gardens=[];
   hachijoStreet(p,surface.ground,block,cover,gardens);
   const terminal=p.flush(group,material,'Kyoto · Hachijō Street');
   terminal.castShadow=false;paint.signals.attach(terminal,p);
   grove=buildNorthGardens({gardens,ground:surface.ground});group.add(grove.group);
  }else if(kind==='passage'||kind==='south'){
   finish??=passagePaint();finish.setLight(lamps);
   const panels=railParts(passageUV);
   if(kind==='passage')stationPassage(panels,surface.ground,cover);
   else{
    const screens=railParts(passageUV);
    hachijoTerrace(panels,surface.ground,cover,block,screens);
    screens.flush(group,finish.glass,'Kyoto · terrace glazing').castShadow=false;
   }
   panels.flush(group,finish.material,kind==='passage'?'Kyoto · North–South Passage':'Kyoto · Miyako Yume Terrace').castShadow=false;
  }
  return {glass,lights,grove,activity,dispose(){
   grove?.dispose();glass?.dispose();lights?.dispose();
  }};
 }
 const stream=citySites({sites,assembly,scene,surface,build}),{active}=stream;
 return {
  update(x,z,high,retain,eye){
   const ready=stream.update(x,z,high,retain,eye);
   // Trees begin 120 m north of the first water by Tōfukuji.
   if(active.channel&&z< -2180+(high?229:179)&&x> -555-(high?225:175)&&x< -398+(high?225:175)){
    active.channel.grove.plant();
   }
   if(finish&&!active.passage&&!active.south){finish.dispose();finish=null;}
   return ready;
  },
  animate(camera,time,options){
   const hall=active.passage;
   if(hall){
    const {x,y,z}=camera.position;
    // The opaque upper landing covers the 2F link along its full width.
    hall.group.visible=!(y>42&&x< -1303&&z> -2104&&z< -2088);
   }
   stream.animate(camera,time,options);
   active.channel?.grove.animate?.(camera,time,options);
  },
  setLight(value,wet){
   lamps=value;rain=wet;
   stream.setLight(value,wet);
   active.channel?.grove.setLight(value,wet);
   active.front?.glass.setLight(value,wet);
   active.hall?.lights.setLight(value);
   finish?.setLight(value);
  },
  dispose(){stream.dispose();finish?.dispose();}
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
