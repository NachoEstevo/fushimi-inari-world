import {drawNijoStation,drawOmiya} from './kyoto-nijo-stations.mjs';
import {drawNijo} from './kyoto-nijo-castle.mjs';
import {nijoPaving} from './kyoto-nijo-paving.mjs';
import {nijoPier,replacesNijoStationShell} from './kyoto-nijo-stations-access.mjs';
import {nijoFloor} from './kyoto-upper-levels.mjs';
import {replacesNijoShell} from './kyoto-nijo-access.mjs';
import {districtWorld} from './kyoto-district-world.mjs';
import {nijoGrid} from './kyoto-sector-stream.mjs';

export function buildNijoWorld(context){
 return districtWorld(context,nijoGrid,{
  level:nijoFloor,omitPier:nijoPier,useShell:({x,z})=>!replacesNijoShell(x,z)&&!replacesNijoStationShell(x,z),
  temple:replacesNijoShell,paving:nijoPaving,
  omitPlots:new Set(['way/370314424','way/373568102','way/381457969','way/1414650805']),
  sites:[['nijo_castle',-2490,-1926,-5421,-5000,165,207],
   ['nijo_station',-2901,-2750,-5018,-4750,147,178],['omiya',-2245,-2121,-4110,-3998,138,174]],
  build(id,group,surface,paint,block,cover,source,water){
   const draw=id==='nijo_station'?drawNijoStation:id==='omiya'?drawOmiya:drawNijo;
   return {activity:draw(group,surface,paint,block,cover,source,water)};
  },
  perimeter:(x,z)=>x< -3003.65||z< -5901.65
 });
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
