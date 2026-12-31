import {bellSite,streetBell} from './kyoto-suzu.mjs';
import {drawMinamiza,replacesMinamiza} from './kyoto-minamiza.mjs';
import {drawKenninji} from './kyoto-kenninji.mjs';
import {replacesKenninjiShell} from './kyoto-kenninji-access.mjs';
import {shijoCurb,shijoPaving} from './kyoto-shijo-road.mjs';
import {districtSignals,downtownLights} from './kyoto-district-signals.mjs';
import {drawKawaramachi,fitKawaramachi,replacesKawaramachi} from './kyoto-kawaramachi.mjs';
import {streetTraffic} from './kyoto-traffic.mjs';
import {marketCrowds,gionCrowds} from './kyoto-east-visitors.mjs';
import {downtownLevel} from './kyoto-gion-access.mjs';
import {gionPlan,fitGion} from './kyoto-gion-lots.mjs';
import {historicStreet} from './kyoto-historic-street.mjs';
import {drawShijoStreet,fitShijoStreet} from './kyoto-shijo-street.mjs';
import {shirakawaGrade,replacesShirakawaShell} from './kyoto-shirakawa-access.mjs';
import {drawShirakawa} from './kyoto-shirakawa.mjs';
import {drawTakase} from './kyoto-takase.mjs';
import {takaseStreet} from './kyoto-takase-street.mjs';
import {takaseGrade} from './kyoto-takase-access.mjs';
import {nishikiStall,fanStall} from './kyoto-east-places.mjs';
import {installStalls} from './kyoto-stall-service.mjs';
import {pontochoStreet} from './kyoto-gojo-kamo-alley.mjs';
import {kamoGrade,kamoSegment,kamoPlots} from './kyoto-gojo-kamo-access.mjs';
import {drawGojoKamo} from './kyoto-gojo-kamo.mjs';
import {drawNishiki,replacesNishiki,fitNishiki} from './kyoto-nishiki.mjs';
import {drawSanjoMarket,fitSanjo,replacesSanjo} from './kyoto-sanjo-market.mjs';
import {gojoGrid} from './kyoto-sector-stream.mjs';
import {streetBlocks} from './kyoto-street-blocks.mjs';
import {citySites,cityWorld} from './kyoto-city-sites.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';

export function buildGojoWorld(context){
 const {source,assembly,scene}=context;
 const surface=districtGround(source,gojoGrid,{
  omitPlots:kamoPlots,skipSegment:kamoSegment,level:downtownLevel
 });
 const {plan,lanes}=gionPlan(source.paths,surface.ground,surface.height);
 const grade=shirakawaGrade(source,takaseGrade(source,kamoGrade(source,surface.ground)));
 const blocks=streetBlocks(context,surface,gojoGrid,{
  pave:(k,cell,ground,material)=>districtPaving(gojoGrid,k,cell,ground,material,grade,kamoSegment,shijoPaving),
  temple:replacesKenninjiShell,
  useShell:({x,z,p})=>!replacesSanjo(x,z)&&!replacesKenninjiShell(x,z)&&!replacesMinamiza(x,z)&&
   !replacesKawaramachi(x,z)&&!replacesShirakawaShell(x,z)&&!replacesNishiki(x,z)&&!plan.replaces(x,z,p),
  fitShell:row=>fitSanjo(fitGion(fitShijoStreet(fitKawaramachi(fitNishiki(row))))),
  dress(props,k,paint,shops,solids,records){
   districtSignals(props,k,gojoGrid,surface.ground,paint,solids,downtownLights,shijoCurb);
   const bank=pontochoStreet(k,records,source),canal=takaseStreet(k,records,source);
   return {dispose(){bank?.dispose();canal?.dispose();}};
  }
 });
 const sites=[...marketCrowds,...gionCrowds,['gion',25,244,-4312,-3822,168,205],
  bellSite('kanjaden'),bellSite('otabisho'),bellSite('tenjin_bell'),
  ['teramachi',-540,-461,-4622,-4251,103,129],['sanjowest',-1185,-510,-4622,-4591,113,145],
  ['minamiza',-43,-7,-4074,-4020,151,193],['kenninji',16,191,-3815,-3555,119,146],
  ['kawaramachi',-539,-154,-4180,-4043,114,132],
  ['shirakawa',-37,324,-4406,-4222,118,146],
  ['shijo_street',-57,324,-4103,-4061,105,126],['takase',-251,-180,-4622,-4099,126,149],
  ['shijo',-151,-78,-4074,-3956,77,96],['pontocho',-150,-142,-4326,-4092,74,88],
  ['fan',109,115,-4076,-4071,45,66],['dashimaki',-718,-711,-4222,-4214,48,61],['nishiki',-923,-461,-4255,-4180,119,148],['kamo_north',-542,-29,-4622,-2830,226,256]];
 function build(id,group,block,cover){
  const bell=streetBell(id,group,context);
  if(bell)return {activity:bell};
  if(id==='teramachi'||id==='sanjowest')return {activity:drawSanjoMarket(group,surface,blocks.shops,block,cover,source,id)};
  if(id==='minamiza')return {activity:drawMinamiza(group,block,cover)};
  if(id==='kenninji')return {activity:drawKenninji(group,surface,blocks.paint,block,cover,source,context.waterMaterial)};
  if(id==='kawaramachi')return {activity:drawKawaramachi(group,surface,blocks.shops,block,cover,source)};
  if(id==='gion')return {activity:historicStreet(group,plan,surface,cover,lanes)};
  if(id==='shijo_street')return {activity:drawShijoStreet(group,surface,blocks.shops,block,cover,source)};
  if(id==='shirakawa')return {activity:drawShirakawa(group,surface,blocks.paint,block,cover,source,context.waterMaterial)};
  if(id==='takase')return {activity:drawTakase(group,surface,blocks.paint,block,cover,source,context.waterMaterial,blocks.shops)};
  if(id==='fan'||id==='dashimaki')return {activity:installStalls(assembly,undefined,[id==='fan'?fanStall:nishikiStall])};
  if(id==='nishiki')return {activity:drawNishiki(group,surface,blocks.paint,block,cover,source)};
  if(id==='kamo_north')return {activity:drawGojoKamo(group,surface,blocks.paint,block,cover,source,context.waterMaterial,blocks.shops)};
 }
 const traffic=streetTraffic(scene,source,surface.ground,blocks.paint,(x,z)=>{
  if(x>=324)return (assembly.walkHeight?.(x,z)??surface.ground(x,z)+.09)-.006;
  if(z< -4050&&z> -4110&&x> -539&&(x< -141||x> -73))return surface.ground(x,z)+.089;
  return surface.height(x,z)-.016;
 });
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
