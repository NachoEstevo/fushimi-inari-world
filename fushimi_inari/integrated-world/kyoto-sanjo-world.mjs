import {districtWorld} from './kyoto-district-world.mjs';
import {takaseGrade} from './kyoto-takase-access.mjs';
import {takaseStreet} from './kyoto-takase-street.mjs';
import {drawTakase} from './kyoto-takase.mjs';
import {landingPaving} from './kyoto-funairi.mjs';
import {sanjoGrid} from './kyoto-sector-stream.mjs';

import {drawSanjoMarket,fitSanjo,replacesSanjo} from './kyoto-sanjo-market.mjs';
import {drawUpperKamo} from './kyoto-upper-kamo.mjs';
import {upperGrade} from './kyoto-upper-kamo-profile.mjs';
import {upperSegment,upperPlots} from './kyoto-upper-kamo-access.mjs';
import {sanjoFloor} from './kyoto-upper-levels.mjs';

export function buildSanjoWorld(context){
 return districtWorld(context,sanjoGrid,{
  level:sanjoFloor,skipSegment:upperSegment,omitPlots:new Set([...upperPlots,'way/312601582']),
  paving:(source,ground)=>({grade:takaseGrade(source,upperGrade(source,ground)),inlay:landingPaving(source)}),
  dress:(surface,props,k,paint,shops,solids,records)=>takaseStreet(k,records,context.source),
  useShell:({x,z})=>!replacesSanjo(x,z),fitShell:fitSanjo,
  sites:[['funairi',-296,-174,-5048,-4622,129,153],['karasumaoike',-1235,-1196,-4995,-4924,101,134],
   ['sanjo_kamo',-186,-24,-5902,-4622,197,238],['meitengai',-519,-242,-4679,-4622,118,152],['museumkyoto',-1188,-522,-4698,-4622,123,162]],
  build(id,group,surface,paint,block,cover,source,water,shops){
   if(id==='funairi')return {activity:drawTakase(group,surface,paint,block,cover,source,water,shops)};
   if(id==='sanjo_kamo')return {activity:drawUpperKamo(group,surface,paint,cover,source,water)};
   return {activity:drawSanjoMarket(group,surface,shops,block,cover,source,id)};
  }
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
