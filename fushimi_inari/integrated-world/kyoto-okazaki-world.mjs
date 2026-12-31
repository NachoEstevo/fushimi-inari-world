import {districtWorld} from './kyoto-district-world.mjs';
import {okazakiTerrain,okazakiGrade,okazakiLevel,okazakiSteps,okazakiPlots,replacesOkazakiShell} from './kyoto-okazaki-access.mjs';
import {okazakiSites,drawOkazaki,okazakiInlay} from './kyoto-okazaki-sites.mjs';
import {okazakiGrid} from './kyoto-sector-stream.mjs';

export function buildOkazakiWorld(context){
 return districtWorld(context,okazakiGrid,{
  terrain:okazakiTerrain(context.source.terrain),level:okazakiLevel,
  skipSegment:id=>okazakiSteps.has(id),omitPlots:okazakiPlots,
  rail:context.source.rail.filter(row=>!['way/378872665','way/378872666'].includes(row.id)),
  useShell:({x,z})=>!replacesOkazakiShell(x,z),
  paving:(source,ground)=>({grade:okazakiGrade(source,ground),inlay:okazakiInlay(source)}),
  sites:okazakiSites,
  build:(...args)=>({activity:drawOkazaki(...args)}),
  perimeter:(x,z)=>x>2371.65||z< -5901.65||z> -4622.35&&x>=1604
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
