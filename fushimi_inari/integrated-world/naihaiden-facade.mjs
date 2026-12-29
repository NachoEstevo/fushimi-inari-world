import * as THREE from 'three';
import {staticParts} from './mountain-landmarks-geometry.mjs';
import {fitPrayerEaves} from './naihaiden-eaves.mjs';
import {carvedFrieze} from './naihaiden-carvings.mjs';
import {dressPrayerScreens} from './naihaiden-screens.mjs';
import {hangShimenawa} from './naihaiden-shimenawa.mjs';
import {withoutPart} from './romon-export-detail.mjs';

// Nine beveled source boxes. Their public, permanent replacement shares
// dimensions and lip treatment with the other two precinct stair flights.
export function* refinePrayerHall(scene,materials){
  const stone=scene.getObjectByName('MAT_Granite_Stone_Moss');
  const red=scene.getObjectByName('MAT_Vermilion_ShuIro');
  const copper=scene.getObjectByName('MAT_Copper_Patina_Green');
  const glow=scene.getObjectByName('MAT_Lantern_Warm_Glow');
  const gold=scene.getObjectByName('MAT_Gold_Kanagu_Leaf');
  // The photograph shows a pair of fox plinths at either side of the
  // stair. Match both complete source lanterns before moving a single face.
  const stairLamp=(x,y,z)=>x>4.5&&z> -20.5&&y<5.5;
  const lanterns=[withoutPart(red,stairLamp,1232),withoutPart(gold,stairLamp,320),
    withoutPart(copper,stairLamp,8056),withoutPart(stone,stairLamp,216),withoutPart(glow,stairLamp,216)];
  const replaced=lanterns.every(Boolean);
  if(replaced)for(const remove of lanterns)remove();
  const center=withoutPart(red,(x,y,z)=>x<.241&&y>3.919&&y<8.094&&z> -24.091&&z< -23.609,76);
  center?.();
  const removeSteps=withoutPart(stone,(x,y,z)=>x<4.31&&y<3.201&&z> -22.23,9*108);
  removeSteps?.();
  yield 'naihaiden stair treads';
  const group=new THREE.Group();group.name='Naihaiden · karahafu and screens';
  const parts=staticParts(group);
  const under=yield* fitPrayerEaves(copper,red,gold,parts,materials);
  if(!under)return {built:false};
  const straw=yield* hangShimenawa(parts);
  const {box,beam}=parts;
  const {vermilionMat:shu,blackNemakiMat:dark,goldMat:gilt}=materials;
  box(6.2,.247,.49,0,7.467,-23.291,shu);
  box(4.51,.067,.37,0,7.327,-23.164,materials.copperRoofMat);
  for(const x of [-1.02,1.02]){
    box(.373,.318,.539,x,7.16,-22.994,shu);
    box(.704,.067,.541,x,7.309,-22.983,shu);
    box(.783,.075,.546,x,7.031,-22.993,shu);
  }
  box(5.23,.157,.267,0,6.942,-22.875,shu);
  box(5.23,.041,.264,0,6.848,-22.872,dark);
  for(const side of [-1,1]){
    const x=side*2.57;
    box(.264,.24,1.64,x,7.165,-23.34,shu);
    box(.216,.19,1.545,x,6.952,-23.45,shu);
    box(.29,.154,.87,x,7.35,-23.4,shu);
    for(let i=0;i<3;i++)box(.286,.075,.12,x,7.15+i*.068,-22.57,gilt);
    for(const start of [2.4,4.8]){
      const u=side*start;
      beam([u,3.903,-23.85],[u,4.226,-23.85],.255,dark,.248,20);
      for(const y of [3.97,4.17])beam([u,y,-23.85],[u,y+.029,-23.85],.258,gilt,.258,20);
      box(.74,.127,.606,u,6.811,-23.77,shu);
      box(.537,.139,.507,u,6.688,-23.79,shu);
      box(.883,.131,.818,u,7.009,-23.7,shu);
      box(.58,.099,.624,u,7.12,-23.77,dark);
    }
  }
  box(.255,1.364,.266,0,8.226,-23.253,shu);
  for(let j=0;j<3;j++)box(.316+j*.133,.116,.44,0,8.568+.107*j,-23.19,shu);
  // Concealed crossbeam and a separate anchor above each bell.
  box(9.724,.165,.515,0,7.18,-23.601,shu);
  for(let j=-4;j<=4;j++)box(.089,.102,.323,j*1.1,7.115,-23.512,gilt);
  yield 'naihaiden:cornice';
  dressPrayerScreens(scene,group,parts,materials);
  yield 'naihaiden:screens';
  const paintedTriangles=carvedFrieze(group);
  yield 'naihaiden:carvings';
  const result=parts.flush();scene.add(group);
  return {stepsReplaced:removeSteps?9:0,foxPlinths:replaced,clearAxis:!!center,paintedTriangles,...straw,...result};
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
