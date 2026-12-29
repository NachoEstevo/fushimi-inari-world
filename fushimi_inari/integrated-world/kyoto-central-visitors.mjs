import {installVisitors} from './visitors.mjs?v=immersion-20261025c';

// Walk on separate strips of paving. Use the existing Japanese recordings,
// outfits and gestures. No new character downloads or response to the
// player's direction of travel.
const routes={
 river:[
  ['train-student','hommachi-south-rest',[-487.14,-2458.63],[-459.93,-2458.81]],
  ['jr-commuter','hommachi-between',[-511.88,-2458.46],[-537,-2458.33]],
  ['jr-shopper','urasando-street',[-447.01,-2443.27],[-446.56,-2452.54]],
  ['jr-traveller','hommachi-south',[-414.82,-2443.9],[-412.16,-2418.5]]
 ],
 avenue:[
  ['jr-shopper','hommachi-south-rest',[-664.97,-2455.52],[-705.32,-2454.13]],
  ['train-visitor','hommachi-between',[-781.06,-2379.6],[-780.34,-2352.87]],
  ['jr-student','hommachi-north',[-846.74,-2248.3],[-883.41,-2248.3]],
  ['train-commuter','hommachi-south',[-1031.88,-2246.5],[-993.48,-2247.81]],
  ['jr-traveller','hommachi-south-rest',[-1092.63,-2245.67],[-1118.15,-2245.08]]
 ],
 station:[
  ['train-commuter','west-food-street-arrival',[-1242.79,-2123.2],[-1277.01,-2123.2]],
  ['jr-student','hommachi-south-rest',[-1255.12,-2131.3],[-1232.5,-2131.3]],
  ['jr-traveller','hommachi-south',[-1225.93,-2136.12],[-1226.43,-2168.1]],
  ['jr-commuter','hommachi-north',[-1243.9,-2093.87],[-1274.38,-2093.87]],
  ['train-visitor','hommachi-between',[-1259.34,-2113.82],[-1233.21,-2113.82]],
  ['jr-shopper','west-food-street-arrival',[-1250.12,-2100.1],[-1250.12,-2089.62]],
  ['train-student','hommachi-south',[-1226.91,-2192.21],[-1226.72,-2209.43]],
  ['hommachi-north','urasando-street',[-1217.54,-2243.66],[-1199.57,-2243.79]],
  ['west-food-street-1','hommachi-south-rest',[-1314.54,-2093.12],[-1308.19,-2093.12]]
 ]
};

export function cityWalkers(kind,height){
 return routes[kind].map(([outfit,zone,[x,z],[u,v]])=>{
  const points=[],n=Math.ceil(Math.hypot(x-u,z-v)/.91);
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
   points.push([a,height(a,b),b]);
  }
  return {zone,outfit,points};
 });
}

export function installCityVisitors(assembly,group,kind,height){
 if(!routes[kind]||!assembly.root||!assembly.legacy?.interactables)return;
 return installVisitors(assembly,{routes:cityWalkers(kind,height),group,height});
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
