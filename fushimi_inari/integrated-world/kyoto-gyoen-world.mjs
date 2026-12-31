import {drawUpperKamo} from './kyoto-upper-kamo.mjs';
import {upperGrade} from './kyoto-upper-kamo-profile.mjs';
import {upperLevel,upperSegment,upperPlots} from './kyoto-upper-kamo-access.mjs';
import {districtWorld} from './kyoto-district-world.mjs';
import {gyoenGrid} from './kyoto-sector-stream.mjs';

export function buildGyoenWorld(context){
 return districtWorld(context,gyoenGrid,{
  level:upperLevel,skipSegment:upperSegment,omitPlots:upperPlots,
  paving:(source,ground)=>({grade:upperGrade(source,ground)}),
  sites:[['delta',-410,225,-7438,-5902,197,238]],
  build(id,group,surface,paint,block,cover,source,water){
   return {activity:drawUpperKamo(group,surface,paint,cover,source,water)};
  },
  perimeter:(x,z)=>x< -1723.65||x>323.65||z< -7437.65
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
