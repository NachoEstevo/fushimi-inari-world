import {dressBlock} from './kyoto-avenues.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {replacesYardShell} from './kyoto-railyard.mjs';
import {coversSouthExit} from './kyoto-passage.mjs';
import {replacesBusStop} from './kyoto-hachijo-street.mjs';
import {cityWorld} from './kyoto-city-sites.mjs';
import {streetBlocks} from './kyoto-street-blocks.mjs';
import {sujinFloat} from './kyoto-sujin.mjs';
import {cityLinks} from './kyoto-city-walks.mjs';
import {centralGrid,sectorAt} from './kyoto-sector-stream.mjs';
import {centralSurface,centralPaving} from './kyoto-central-ground.mjs';
import {streetTraffic} from './kyoto-traffic.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {replacesMuseumShell} from './kyoto-museum-access.mjs';
import {replacesTempleShell} from './kyoto-honganji.mjs';
import {replacesShoseiShell} from './kyoto-shosei-access.mjs';
import {replacesSanjusangendoShell} from './kyoto-sanjusangendo-access.mjs';
import {landmarks} from './kyoto-central-landmarks.mjs';

// Platform roofs and street entrances need open sides. Keep the source
// footprints on disk so a future survey can be compared to the same parcels.
export function useShell({x,z,u}){
 if(replacesMuseumShell(x,z)||replacesTempleShell(x,z)||replacesSanjusangendoShell(x,z)||replacesShoseiShell(x,z))return false;
 if(replacesYardShell(x,z)||coversSouthExit(x,z,u)||replacesBusStop(x,z))return false;
 if(x> -1353&&x< -1112&&z> -2245&&z< -2110&&(u==='431'||u==='461'||u==='402'))return false;
 if(Math.abs(x+1297.59)<.05&&Math.abs(z+2094.33)<.05)return false;
 if(Math.abs(x+1252.61)<.05&&Math.abs(z+2117.08)<.05)return false;
 if(Math.abs(x+1217.82)<.05&&Math.abs(z+2268.6)<.05)return false;
 if(x> -454&&x< -414&&z> -2503&&z< -2424&&u==='461')return false;
 return true;
}
export function buildCentralWorld(context){
 const {source,assembly,scene,waterMaterial}=context;
 const surface=centralSurface(source),{ground}=surface;
 function dress(props,k,paint,shops,solids){
  if(k===sectorAt(-897.68,-2259.44,centralGrid)){
   const display=railParts(cityUV);
   solids.push(sujinFloat(display,ground));
   display.flush(props,paint.interior,'Kyoto · Sujin festival float');
  }
  return dressBlock(props,source.avenues[k],ground,shops.material,solids,k,source.paths,paint.signals,surface.underground);
 }
 const blocks=streetBlocks(context,surface,centralGrid,{
  pave:centralPaving,useShell,dress,links:cityLinks(surface.underground),
  temple:(x,z)=>replacesTempleShell(x,z)||replacesSanjusangendoShell(x,z)
 });
 const traffic=streetTraffic(scene,source,ground,blocks.paint);
 const details=landmarks(surface,scene,blocks.paint,waterMaterial,source,assembly);
 return cityWorld(blocks,details,traffic);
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
