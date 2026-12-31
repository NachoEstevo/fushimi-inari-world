import {segmentDistance} from './forest-floor.mjs';
import {incline,inclineLevel,aqueduct,pierStart,pitch,shaft,nanzenGate,clamp,
 bridgeEdges,bridgeRise,okazakiPlan,waterIds} from './kyoto-okazaki-profile.mjs';
import {heianFloor,nanzenFloor} from './kyoto-okazaki-grade.mjs';
export {okazakiTerrain,okazakiGrade} from './kyoto-okazaki-grade.mjs';
export {toriiRoute,heianRoute,heianCourtRoute,keageRoute,nanzenjiRoute,suirokakuRoute}
 from './kyoto-okazaki-routes.mjs';

const skip=[
 427050665,427050663,427050664,427050649,427050650,427050668,427050673,427050672,427050674,
 426372162,426372163,426372164,426372166,
 267446911,267446894,267446899,267446912,267446896,267446902,299212088,
 759332765,759332764,836842179,316390209,837293816
];
export const okazakiSteps=new Set(skip.map(id=>'way/'+id));
export const okazakiPlots=new Set(waterIds.map(id=>'way/'+id));
const sites=new Map([
 [834.34,-5344.56],[892.82,-5377.27],[869.03,-5346.99],[848.95,-5336.39],[852.02,-5375.74],
 [941.89,-5374.34],[835.09,-5434.66],[925.91,-5489.54],[928.44,-5418.09],[891.69,-5455.46],
 [928.4,-5425.62],[854.82,-5425.31],[933.9,-5404.38],[926.7,-5476.73],[856.19,-5523.79],
 [894.96,-5525.78],[851.36,-5100.58],[852.06,-5033.95],[949.15,-5155.01],[1029.71,-5089.28],
 [1149.37,-4877.4],[1479.61,-4724.49],[1406.33,-4780.89],
 [1731.05,-4889.6],[1731.33,-4914.9],[1818.53,-4915.7],[1927.23,-4910.93],[1996.47,-4881.26],
 [1990.24,-4925.79],[1912.42,-4819.37],[1907.47,-4911.87],[1905.02,-4861.64],
 [1957.59,-4857.63],[1960.09,-4843.14]
]);
export const replacesOkazakiShell=(x,z)=>z!==undefined&&sites.get(x)===z;

// The six treads on either side of the Ōtenmon allow a short, continuous
// transition from the white forecourt to the three parallel passageways.
function shrine(x,z,ground,{courts}){
 if(x<826||x>957||z< -5500||z> -5332)return;
 if(z>=-5385.411&&z<=-5366.582&&x>878.3&&x<905.25){
  if(Math.min(Math.abs(x-887.347),Math.abs(x-891.753),Math.abs(x-896.15))>1.786)return null;
  return heianFloor(x,z,ground);
 }
 if(z>=-5443.665&&z<=-5442.375&&x>832&&x<954){
  if(![838.706,864.158,918.883,948.494].some(a=>Math.abs(a-x)<1.82))return null;
  return heianFloor(x,z,ground);
 }
 if(z>=-5335&&z<=-5332&&x>877&&x<912)return heianFloor(x,z,ground);
 if(courts.some(r=>r.has(x,z)))return heianFloor(x,z,ground);
}

function temple(x,z,ground){
 if(x>1760&&x<1840&&z> -4948&&z< -4886){
  const s=nanzenGate.s(x,z),t=Math.abs(nanzenGate.t(x,z));
  if(s>=-.032&&s<=nanzenGate.d+.032&&t<=23.8){
   if(t>7.147||Math.abs(t-2.61)<.573)return null;
   return nanzenFloor(x,z,ground);
  }
  if(s>=-41.999&&s<21.461&&t<5.56)return nanzenFloor(x,z,ground);
 }
 if(x>=1903&&x<=2003&&z>=-4842&&z<=-4832){
  const s=aqueduct.s(x,z),t=Math.abs(aqueduct.t(x,z));
  if(t>2.258)return;
  const i=Math.round((s-pierStart)/pitch);
  if(s<pierStart||s>pierStart+12*pitch||Math.abs(s-pierStart-pitch*i)<shaft/2+.153)return null;
 }
}

// Use the previous foot height to stay on the correct level at the road
// over the incline. Teleporting to the pavement lands on the upper deck.
function underpass(x,z,previous){
 const s=incline.s(x,z);
 return s>=.102&&s<36&&Math.abs(incline.t(x,z))<4.3&&previous<inclineLevel(s)+1.739;
}
export function inclineApproach(leg,u,ground){
 const [x,z]=leg.at(u),s=incline.s(x,z);
 const base=ground(x,z)+.091,low=inclineLevel(0);
 if(leg.id===267446912)return low;
 if(leg.id===267446899)return low+.817*(1-clamp(u/leg.d));
 if(leg.id===267446896)return low+1.184*clamp(u/leg.d);
 if(leg.id===267446902)return low+1.184+2.091*clamp((-s-10.619)/30.8);
 if(leg.id===267446894)return low+.817+.427*clamp((-s-8.047)/22.67);
 return low+1.244+(base-low-1.244)*clamp((-s-30.711)/11.486);
}

function slope(x,z,ground,plan){
 const s=incline.s(x,z),t=Math.abs(incline.t(x,z));
 if(s>=-.091&&s<=incline.d&&t<=3.962)return inclineLevel(s);
 if(s< -44||s>5||t>12)return;
 for(const leg of plan.climbs){
  const a=leg.s(x,z),b=leg.t(x,z);
  if(a<-.105||a>leg.d+.105||Math.abs(b)>1.102)continue;
  return inclineApproach(leg,a,ground);
 }
}

export function okazakiLevel(x,z,ground,source,previous){
 if(z< -5560||x>2040)return;
 const plan=okazakiPlan(source);
 if(z< -5300&&x>760||x>795&&x<1043&&z< -5005||x>1370&&z> -4960){
  for(const site of plan.protectedHalls)if(site.has(x,z))return null;
 }
 if(x>1670){
  if(x>1727.12&&x<1734.55&&Math.abs(z+4889.849)<4.763&&Math.abs(z+4889.849)>1.893)return null;
  if(plan.dharma.has(x,z))return ground(x,z)+.108;
  const y=temple(x,z,ground);
  if(y!==undefined)return y;
 }
 if(z< -5320&&x>800)return shrine(x,z,ground,plan);
 if(x>1370&&x<1610&&z> -5000&&underpass(x,z,previous))return inclineLevel(incline.s(x,z));
 for(const b of plan.bridges){
  if(Math.abs(x-b.x)>39||Math.abs(z-b.z)>39)continue;
  const s=b.s(x,z);
  if(s<-.984||s>b.d+1.091)continue;
  const t=b.t(x,z),[left,right]=bridgeEdges(b,clamp(s/b.d));
  if(t< -left+.176||t>right-.176)continue;
  return ground(x,z)+bridgeRise(b,s);
 }
 if(x>1360&&x<=1610&&z> -5000){
  const h=slope(x,z,ground,plan);
  if(h!==undefined)return h;
 }
 if(x>1431&&x<1728&&z< -4884&&z> -4929){
  for(let i=1;i<plan.street.length;i++){
   if(segmentDistance(x,z,plan.street[i-1],plan.street[i])<=3.377)return ground(x,z)+.096;
  }
 }
 if(x<1420&&plan.pools.some(p=>p.has(x,z)))return null;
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
