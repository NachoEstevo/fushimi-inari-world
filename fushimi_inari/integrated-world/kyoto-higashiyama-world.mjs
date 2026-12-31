import {shijoCurb,shijoPaving} from './kyoto-shijo-road.mjs';
import {districtSignals,downtownLights} from './kyoto-district-signals.mjs';
import {drawShirakawaEast,shirakawaEastPlots} from './kyoto-shirakawa-east.mjs';
import {drawShijoStreet,fitShijoStreet} from './kyoto-shijo-street.mjs';
import {drawKodaiji} from './kyoto-kodaiji.mjs';
import {replacesKodaijiShell} from './kyoto-kodaiji-access.mjs';
import {drawChionin} from './kyoto-chionin.mjs';
import {replacesChioninShell} from './kyoto-chionin-access.mjs';
import {drawMaruyama} from './kyoto-maruyama.mjs';
import {replacesMaruyamaShell} from './kyoto-maruyama-access.mjs';
import {yasakaBells} from './kyoto-suzu.mjs';
import {courtYaw} from './kyoto-yasaka-heart.mjs';
import {drawYasaka} from './kyoto-yasaka.mjs';
import {replacesYasakaShell,yasakaPlan,hallLevel} from './kyoto-yasaka-access.mjs';
import {hillCrowds} from './kyoto-east-visitors.mjs';
import {drawOverlook} from './kyoto-overlook.mjs';
import {drawSeiryuen} from './kyoto-seiryuen.mjs';
import {replacesSeiryuenShell} from './kyoto-seiryuen-access.mjs';
import {hillRows,machiyaPlan} from './kyoto-machiya-lots.mjs';
import {historicStreet} from './kyoto-historic-street.mjs';
import {lanePaving} from './kyoto-lane-paving.mjs';
import {drawHokanji,replacesHokanji} from './kyoto-hokanji.mjs';
import {drawKiyomizu} from './kyoto-kiyomizu.mjs';
import {stoneLanes,stepWays} from './kyoto-stone-lanes.mjs';
import {replacesKiyomizuShell} from './kyoto-kiyomizu-access.mjs';
import {higashiyamaGrid} from './kyoto-sector-stream.mjs';
import {streetBlocks} from './kyoto-street-blocks.mjs';
import {citySites,cityWorld} from './kyoto-city-sites.mjs';
import {districtGround,districtPaving} from './kyoto-district-ground.mjs';

export function buildHigashiyamaWorld(context){
 const {source,assembly,scene}=context;
 const lanes=stoneLanes(source);
 const surface=districtGround(source,higashiyamaGrid,{
  terrain:lanes.terrain,level:lanes.level,
  omitPlots:new Set([...shirakawaEastPlots,'way/88108418','way/339184169','way/340393741','way/573208504','way/573208498']),
  perimeter:(x,z)=>x>1603.65||z> -2062.35
 });
 const streets=machiyaPlan(hillRows,surface.height);
 streets.sections.push(...lanePaving(source.paths,lanes));
 const temple=(x,z)=>replacesKodaijiShell(x,z)||replacesChioninShell(x,z)||replacesMaruyamaShell(x,z)||replacesYasakaShell(x,z)||replacesSeiryuenShell(x,z)||replacesHokanji(x,z)||replacesKiyomizuShell(x,z);
 const blocks=streetBlocks(context,surface,higashiyamaGrid,{
  pave:(k,cell,ground,material)=>districtPaving(higashiyamaGrid,k,cell,ground,material,lanes.grade,id=>stepWays.has(id),shijoPaving),
  fitShell:fitShijoStreet,useShell:({x,z,p})=>!temple(x,z)&&!streets.replaces(x,z,p),temple,
  dress(props,k,paint,shops,solids){
   districtSignals(props,k,higashiyamaGrid,surface.ground,paint,solids,downtownLights,shijoCurb);
  }
 });
 const sites=[...hillCrowds,['shirakawa_east',324,712,-4622,-4366,105,122],
  ['shijo_street',324,420,-4102,-4058,104,126],['maruyama',594,880,-4145,-3990,115,154],
  ['yasaka_bells',532,541,-4055,-4052,33,48],['yasaka',428,594,-4115,-3965,160,213],
  ['kodaiji',655,927,-3796,-3595,154,188],['chionin',730,1152,-4335,-4090,136,157],['overlook',758,1300,-4420,-2750,176,198],['seiryuen',766,821,-3363,-3319,90,115],['machiya',412,935,-3580,-3144,184,218],['hokanji',583,628,-3515,-3476,211,274],['kiyomizu',930,1230,-3240,-2825,196,263]];
 function build(id,group,block,cover){
  if(id==='shirakawa_east')return {activity:drawShirakawaEast(group,surface,blocks.paint,block,cover,source,context.waterMaterial)};
  if(id==='shijo_street')return {activity:drawShijoStreet(group,surface,blocks.shops,block,cover,source,true)};
  if(id==='kodaiji')return {activity:drawKodaiji(group,surface,blocks.paint,block,cover,source,context.waterMaterial)};
  if(id==='chionin')return {activity:drawChionin(group,surface,blocks.paint,block,cover,source,context.waterMaterial)};
  if(id==='maruyama')return {activity:drawMaruyama(group,surface,blocks.paint,block,cover,source,context.waterMaterial)};
  if(id==='yasaka_bells'){
   const hall=yasakaPlan(source).plots.get(88108397);
   return {activity:yasakaBells(group,context,hall,hallLevel,courtYaw)};
  }
  if(id==='yasaka')return {activity:drawYasaka(group,surface,blocks.paint,block,cover,source)};
  if(id==='overlook')return {activity:drawOverlook(assembly,source.terrain)};
  if(id==='seiryuen')return {activity:drawSeiryuen(group,surface,blocks.paint,block,cover,source,context.waterMaterial)};
  if(id==='machiya')return {activity:historicStreet(group,streets,surface,cover,lanes)};
  if(id==='hokanji')return {activity:drawHokanji(group,surface,block)};
  if(id==='kiyomizu')return {activity:drawKiyomizu(group,surface,blocks.paint,block,cover,source,context.waterMaterial)};
 }
 return cityWorld(blocks,citySites({sites,assembly,scene,surface,build}));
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
