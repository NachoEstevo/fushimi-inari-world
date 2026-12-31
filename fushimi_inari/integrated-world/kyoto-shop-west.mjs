import {horikawaShops} from './kyoto-shop-horikawa.mjs';
import {drawHorikawa} from './kyoto-shop-bridge.mjs';
import {michiShops} from './kyoto-shop-michi.mjs';
import {kujoVerge} from './kyoto-shop-kujo-verge.mjs';
import {buildNorthGardens} from './kyoto-north-gardens.mjs';
import {kujoShops} from './kyoto-shop-kujo.mjs';
import {tojiStation} from './kyoto-shop-toji.mjs';
import {railParts} from './keihan-rail-parts.mjs';
import {streetUV} from './kyoto-avenue-prints.mjs';

// These three survey solids are the two station canopies and the east
// stair enclosure, rebuilt around the two railway alignments.
const stationShells=new Map([[-1824.94,-1415.17],[-1837.92,-1422.99],[-1823.47,-1382.2]]);
export function replacesTojiStation(x,z){return z!==undefined&&stationShells.get(x)===z;}

// The public side of the wicket line joins the level OSM entrance stub.
export function onTojiApron(x,z){
 return x>=-1835.76&&x<=-1831.41&&z>=-1381.27&&z<=-1376.75;
}

export function dressWest(group,k,ground,material,solids,paths,rail){
 const shio=k===39||k===40;
 if(!shio&&k!==13&&k!==12&&k!==22&&k!==21)return;
 const p=railParts(streetUV);
 function block(x,z,w,d){
  solids.push({p:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
 }
 let gardens;
 if(shio){
  if(k===40)drawHorikawa(p,ground,paths);
  gardens=horikawaShops(p,k,ground,block,solids);
 }else{
  if(k===13)tojiStation(p,ground,block,rail);
  if(k!==21)kujoShops(p,k,ground,block,solids);
  gardens=kujoVerge(p,k,ground,paths,block,solids);
  if(k===21||k===22)michiShops(p,k,ground,block,solids,gardens);
 }
 const mesh=p.flush(group,material,shio?'Kyoto · Shiokōji toward Umekōji':'Kyoto · Kintetsu Tōji and Kujō shops');
 if(mesh)mesh.castShadow=false;
 if(!gardens.length)return;
 const plants=buildNorthGardens({gardens,ground});
 group.add(plants.group);
 return plants;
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
