// The two long PLATEAU shop records flank the narrow opening from
// Sannenzaka. The museum on the north side is a separate compound.
const houses=new Map([
 [780.87,-3353.08],[780.14,-3329.93],[796.81,-3333.24],[815.1,-3334.62],[818.61,-3324.87]
]);
export const replacesSeiryuenShell=(x,z)=>z!==undefined&&houses.get(x)===z;
export const seiryuenStop=[791.06,-3340.35];
export function seiryuenRoute(){
 return [[763.68,-3341.3],[766,-3341.3],[776.8,-3341.27],[781.81,-3341.06],
  [786.51,-3340.19],seiryuenStop];
}
export const gardenLevel=78.19;
export function courtHeight(x,z,ground){
 const f=Math.max(0,Math.min(1,(x-766)/23.4));
 return (ground(766,z)+.09)*(1-f)+gardenLevel*f;
}
export function seiryuenLevel(x,z,ground){
 if(x<765.06||x>821||z< -3363||z> -3319)return;
 if(x<766&&Math.abs(z+3341.3)<1.33)return ground(x,z)+.09;
 if(x<766)return;
 if(x<780.55){
  if(z< -3342.66||z> -3339.89)return;
  return courtHeight(x,z,ground);
 }
 // The public terrace overlooks the pond. Keep off the privately tended
 // moss, tea pavilions and narrow stepping stones below it.
 if(x<792.68&&z> -3344.06&&z< -3334.39)return courtHeight(x,z,ground);
 if(x>790.32&&x<795.04&&z> -3340.65&&z< -3337.82)return gardenLevel;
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
