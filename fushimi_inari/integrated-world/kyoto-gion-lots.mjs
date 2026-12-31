import {machiyaPlan} from './kyoto-machiya-lots.mjs';
import {lanePaving} from './kyoto-lane-paving.mjs';
import {ochaya} from './kyoto-ochaya.mjs';
import {hanamikoji} from './kyoto-gion-access.mjs';
import {gionPrints} from './kyoto-gion-prints.mjs';

// Retain the gaps to each side street along way/27908626. The first
// two wings meet at the Gion corner (288051613). See the city's survey
// https://kyoto-irodoru.city.kyoto.lg.jp/higashiyama/ichirikitei.html
const bengara=0xbd4431;
const hana=[
 [214.38,-4070.11,214.39,-4048.82,5.27,'d',{ichiriki:'west',depth:11.63,eaves:6.44,plaster:bengara}],
 [245.54,-4074.97,231.4,-4075.01,5.01,'d',{ichiriki:'north',depth:11.5,eaves:6.15,plaster:bengara}],
 [214.4,-4047.1,214.41,-4038.7,5.17,'d',{plaster:bengara,eaves:3.85}],
 [214.35,-4071.6,214.41,-4038.5,-4.03,'dc.9'],
 [214.12,-4032.4,209.41,-4004,5.66,'3bd'],
 [214.12,-4032.4,208.91,-4001.02,-4.38,'d72b'],
 [208.91,-4001.02,202.17,-3962.06,-4.5,'d.bcb'],
 [208.17,-3997.19,203.18,-3968.03,5.67,'dc4b'],
 [202.1,-3961.6,196.85,-3933.62,5.17,'0fd'],
 [200.45,-3953.9,189.97,-3896.11,-4.58,'bf.7d96'],
 [195.67,-3927,183.06,-3861.2,5.13,'2dfb4d.d'],
 [188.49,-3888.73,183,-3861.2,-4.83,'b.2d'],
 [183,-3861.2,179.2,-3825,-4.21,'4d.c']
];

// PLATEAU facade endpoints at the five public edges around Shirakawa.
// Append just the screens and galleries to the measured buildings here.
// Heights are eaves, capped below the roof. Wide spans have two rooms.
const river=[
 // Shinbashi, north side
 [22.68,-4313.99,39.62,-4312.55,0.053,'dd',6.52],
 [39.65,-4312.27,43.8,-4311.92,0.053,'d',6.13],
 [43.96,-4311.56,56.34,-4310.78,0.053,'dd',6.26],
 [63.47,-4309.71,69.73,-4309.42,0.053,'d',6.52],
 [70.43,-4308.89,76.77,-4308.68,0.053,'d',6.52],
 [77.82,-4308.34,82.17,-4308.17,0.053,'d',6.19],
 [82.66,-4307.78,89.47,-4307.37,0.053,'d',6.39],
 [89.6,-4307.66,95.04,-4307.15,0.053,'d',6.52],
 [95.19,-4306.58,102.93,-4305.82,0.053,'d',6.52],
 [109.86,-4306.88,113.62,-4306.57,0.053,'d',6.52],
 [113.67,-4304.81,121.2,-4304.16,0.053,'d',6.52],
 [121.47,-4304.26,127.43,-4303.72,0.053,'d',5.98],
 [128.45,-4303.74,134.99,-4303.2,0.053,'d',6.52],
 [140.68,-4302.54,147.64,-4301.85,0.053,'d',6.32],
 [135.06,-4303.11,140.68,-4302.54,0.053,'d',6.32],
 [156.06,-4301.03,162.93,-4300.52,0.053,'d',5.85],
 [163.43,-4300.35,171,-4299.7,0.053,'d',5.98],
 // Shinbashi, south side
 [54.46,-4305.92,38.71,-4306.8,0.053,'dd',6.3],
 [61.41,-4304.61,55.14,-4305.3,0.053,'d',6.46],
 [73.17,-4303.47,66.86,-4304.23,0.053,'d',6.28],
 [66.88,-4304.32,62.1,-4304.91,0.053,'d',6.28],
 [80.51,-4302.72,74.04,-4303.36,0.053,'d',6.52],
 [93.08,-4301.48,86.31,-4302.22,0.053,'d',6.52],
 [101.45,-4300.51,93.2,-4301.29,0.053,'d',6.52],
 [111.66,-4299.4,101.95,-4300.37,0.053,'d',6.52],
 [122.21,-4298.99,112.78,-4299.8,0.053,'d',6.52],
 [141.28,-4296.08,136.21,-4296.56,0.053,'d',6.52],
 [146.98,-4295.47,141.84,-4295.95,0.053,'d',5.93],
 // South side of Motoyoshi
 [48.31,-4265.98,57.53,-4266.63,0.053,'d',5.01],
 [77.19,-4273.72,82.68,-4273.13,0.053,'d',6.35],
 [71.4,-4271.63,76.74,-4271.06,0.053,'d',6.35],
 [83.09,-4275.54,90.5,-4274.83,0.053,'d',6.52],
 [90.92,-4278.6,99.18,-4277.71,0.053,'d',6.06],
 [99.4,-4278.44,104.1,-4277.95,0.053,'d',6.18],
 [111.88,-4279.83,116.02,-4280.36,0.053,'d',4.13],
 [116.05,-4283.12,120.82,-4282.71,0.053,'d',6.52],
 [135.36,-4287.37,140.43,-4286.9,0.053,'d',6.52],
 [141.17,-4288.71,146.31,-4288.23,0.053,'d',5.93],
 // South bank balconies
 [42.26,-4243.9,28.93,-4242.29,0.053,'dd',6.52,true],
 [66,-4249.93,61.84,-4249.267,0.053,'d',6.52,true],
 [58.05,-4248.661,42.89,-4246.25,0.053,'dd',6.52,true],
 [75.13,-4251.58,69.66,-4250.61,0.053,'d',5.83,true],
 [81.56,-4253.26,75.8,-4252.24,0.053,'d',5.92,true],
 [86.75,-4255.11,81.68,-4254.17,0.053,'d',6.24,true],
 [92.45,-4256.23,86.9,-4255.18,0.053,'d',5.67,true],
 [97.94,-4256.77,92.54,-4255.75,0.053,'d',5.67,true],
 [104.34,-4259.9,97.85,-4258.81,0.053,'d',6.1,true],
 [109.78,-4258.61,104.86,-4257.82,0.053,'d',4.33,true],
 [121.27,-4262.35,114.49,-4261.14,0.053,'d',6.52,true],
 [132.38,-4265,126.3,-4263.95,0.053,'d',5.19,true],
 [126.43,-4263.16,121.55,-4262.32,0.053,'d',5.19,true],
 [155.25,-4268.6,150.06,-4268.73,0.053,'d',6.22,true],
 [159.74,-4269.55,155.58,-4269.74,0.053,'d',5.68,true],
 [165.07,-4271.83,160.59,-4272.17,0.053,'d',6.21,true],
 [174.81,-4274.44,169.55,-4274.81,0.053,'d',5.89,true],
 // Kiridoshi
 [154.33,-4135.82,154.25,-4147.58,0.053,'dd',6.34],
 [156.2,-4153.56,156.22,-4160.82,0.053,'d',6.52],
 [164.22,-4260.61,165.07,-4271.83,0.053,'d',6.21],
 [165.14,-4191,164.72,-4186.32,0.053,'d',5.68],
 [163.83,-4173.23,163.51,-4168.5,0.053,'d',6.52],
 [168.53,-4256.85,167.67,-4245.24,0.053,'d',5.23],
 [168.62,-4263.84,168.32,-4258.35,0.053,'d',5.73],
 [168.8,-4273.92,168.2,-4265.39,0.053,'d',5.89],
 [166.51,-4207.66,165.48,-4195.67,0.053,'dd',6.38],
 [163,-4161.06,162.86,-4156.26,0.053,'d',6.52],
 [166.41,-4213.45,165.97,-4208.67,0.053,'d',6.52],
];

const lime=[0xf1e1cf,0xd5ab84,0xe9dfd0,0xcdae98,0x90523b,0xe4c5a1];
export function gionPlan(paths,ground,height){
 const fronts=river.map(([a,b,c,d,pad,s,eaves,water])=>[a,b,c,d,pad,s,{eaves,water,frontOnly:true}]);
 const plan=machiyaPlan([...hana,...fronts],height);
 for(const lot of plan.lots){
  lot.draw=ochaya;
  lot.plaster??=lime[lot.seed%lime.length];
  lot.reach=lot.water?1.484:lot.frontOnly?.804:1.038;
 }
 plan.overlay=gionPrints;
 const lanes={ground,tracks:[]};
 plan.sections.push(...lanePaving(paths,lanes,[[hanamikoji,6.57]]));
 return {plan,lanes};
}
export function fitGion(row){
 if(row.x!==135.54||row.z!==-4256.48||row.h>=5)return row;
 const rise=5.19-row.h;
 return {...row,h:5.19,r:row.r?.map((v,i)=>i%3===1?v+rise:v)};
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
