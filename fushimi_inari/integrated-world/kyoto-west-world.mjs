import {districtSignals,westLights} from './kyoto-district-signals.mjs';
import {streetTraffic} from './kyoto-traffic.mjs';
import {dressWest,replacesTojiStation} from './kyoto-shop-west.mjs';
import {drawKintetsu} from './kyoto-kintetsu.mjs';
import {westGrid} from './kyoto-sector-stream.mjs';
import {streetBlocks} from './kyoto-street-blocks.mjs';
import {citySites,cityWorld} from './kyoto-city-sites.mjs';
import {drawNishi} from './kyoto-nishi.mjs';
import {replacesNishiShell} from './kyoto-nishi-access.mjs';
import {drawToji} from './kyoto-toji.mjs';
import {replacesTojiShell} from './kyoto-toji-access.mjs';
import {drawUmekoji} from './kyoto-umekoji.mjs';
import {replacesUmekojiShell,umekojiRoute,umekojiStationRoute} from './kyoto-umekoji-access.mjs';
import {westPaving,westSurface} from './kyoto-west-ground.mjs';

function useShell({x,z}){
 return !replacesTojiShell(x,z)&&!replacesNishiShell(x,z)&&!replacesTojiStation(x,z)&&!replacesUmekojiShell(x,z);
}

export function buildWestWorld(context){
 const {source,scene,assembly,waterMaterial}=context;
 const surface=westSurface(source);
 const blocks=streetBlocks(context,surface,westGrid,{
  pave:westPaving,useShell,temple:(x,z)=>replacesTojiShell(x,z)||replacesNishiShell(x,z),links:{surface:[umekojiRoute(source.paths),umekojiStationRoute(source.paths)]},
  dress(props,k,paint,shops,solids){
   districtSignals(props,k,westGrid,surface.ground,paint,solids,westLights);
   return dressWest(props,k,surface.ground,shops.material,solids,source.paths,source.rail);
  }
 });
 const sites=[
  ['nishi',-2025,-1771,-2867,-2579,145,182],
  ['toji',-2390,-2142,-1665,-1370,209,257],
  ['kintetsu',-1841,-1821,-1647,-1330,114,135],
  ['toji_station',-1930,-1812,-1410,-1374,101,119],
  ['aquarium',-2358,-2180,-2255,-2230,102,125],
  ['tram',-2550,-2378,-2260,-2224,100,124],
  ['railway_museum',-2755,-2650,-2273,-2151,100,125],
  ['umekoji',-2865,-2145,-2525,-2040,146,184]
 ];
 function build(id,group,block,cover){
  if(id==='kintetsu')return {activity:drawKintetsu(group,surface,blocks.paint,source.rail,blocks.ready)};
  if(id==='nishi')return {activity:drawNishi(group,surface,blocks.paint,block,cover,source,waterMaterial)};
  if(id==='toji')return {activity:drawToji(group,surface,blocks.paint,block,cover,source,waterMaterial)};
  if(id==='umekoji')return {activity:drawUmekoji(group,surface,blocks.paint,block,cover,source,waterMaterial)};
 }
 const traffic=streetTraffic(scene,source,surface.ground,blocks.paint);
 return cityWorld(blocks,citySites({sites,assembly,scene,surface,build}),traffic);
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
