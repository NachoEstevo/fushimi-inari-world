import {districtGround,districtPaving} from './kyoto-district-ground.mjs';
import {streetBlocks} from './kyoto-street-blocks.mjs';
import {citySites,cityWorld} from './kyoto-city-sites.mjs';

// The four northern districts share the same clipping, block construction
// and activity lifecycle. Only the precincts and street furniture change.
export function districtWorld(context,grid,options){
 const {assembly,scene,source}=context;
 const surface=districtGround(source,grid,options);
 const {skipSegment,sites=[],useShell,temple,fitShell,dress,build}=options;
 const {grade=surface.ground,inlay}=options.paving?.(source,surface.ground)??{};
 const blocks=streetBlocks(context,surface,grid,{
  pave:(k,cell,ground,material)=>districtPaving(grid,k,cell,ground,material,grade,skipSegment,inlay),
  useShell:useShell??(row=>!temple?.(row.x,row.z)),temple,fitShell,
  dress:(...args)=>dress?.(surface,...args)
 });
 const details=citySites({sites,assembly,scene,surface,build:(id,group,block,cover)=>
  build(id,group,surface,blocks.paint,block,cover,source,context.waterMaterial,blocks.shops)});
 return cityWorld(blocks,details,options.traffic?.(scene,source,surface,blocks.paint));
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
