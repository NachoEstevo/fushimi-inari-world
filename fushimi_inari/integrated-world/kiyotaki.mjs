import {kiyotakiWater} from './kiyotaki-stream.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {makeOmotesandoShoulderExclusion} from './omotesando-shoulders-layout.mjs';
import {hillsideLeaves} from './forest-hillsides.mjs';
import {kiyotakiBridge,kiyotakiLane} from './kiyotaki-bridge.mjs';
import {kiyotakiGate,seimeishaStone} from './kiyotaki-gates.mjs';
import {kiyotakiScreen,kiyotakiStones,kiyotakiExterior} from './kiyotaki-end.mjs';

// Low evergreen growth beside the cut and in front of the screening.
// Respect the approach footprint and the open reaches of the stream.
function shrubs(root,features,floor){
 const near=makeOmotesandoShoulderExclusion({...features,water:features.water?.filter(w=>w.tags.natural==='water')},[1033,1093,-449,-311]);
 const plants=[
  [1047.82,-325.56,1.07],[1043,-322,1.34],[1047.22,-332,1.95],
  [1046.67,-327.88,1.27],[1049.36,-331.88,1.62],[1054,-321,1.62],
  [1055.6,-322.79,1.04],[1053.45,-329.17,.71],
  [1056.55,-329.78,1.24],[1056.7,-328.88,1.06],
  [1058.18,-337.41,.81],[1059.95,-341.01,1.28],
  [1061.875,-343.672,.85],[1063.071,-346.178,1.16],[1057.36,-347.87,1.59],
  [1066.44,-351.11,.847],[1061.45,-353.53,1.34],
  [1068.37,-364.89,.91],[1075.34,-365.66,1.15],
  [1078.62,-377.53,1.19],[1073.34,-384.23,.65],
  [1070.21,-396.11,1.35],[1074.946,-403.46,1.02],
  [1072.313,-413.23,1.41],[1073.78,-418.39,1.88],
  [1074.86,-421.78,1.31],[1080.28,-423.47,1.09],[1080.83,-424.27,1.28],
  [1075.67,-427.87,1.04],[1075.3,-432.84,1.34],
  [1075.6,-445.1,1.94],[1078.36,-445.81,1.17]];
 return hillsideLeaves(root,null,floor,near,plants,'Kiyotaki · ravine banks');
}

export function buildKiyotaki(root,network,materials,colliders,features){
 const plan=network.kiyotaki,floor=network.renderedFloor;
 if(!plan||!floor)return null;
 const name='Kiyotaki · bridge and upper descent';
 const old=root.getObjectByName(name);
 if(old)return old.userData;
 const {up,down,east}=plan;
 const upper=precinctPanels();
 const feet=kiyotakiBridge(upper,plan,floor,colliders);
 const marker=seimeishaStone(upper,features,floor,colliders);
 kiyotakiLane(upper,down,1,41,floor,colliders);
 // One gate at the fork, then two clusters at the lower bend. The
 // existence and direction follow April 2024 photographs. Spacings
 // and counts within the partially occluded clusters are estimates.
 const gates=[1.951,17.41,18.342,19.275,20.3,27.586,28.72].map((d,i)=>
  kiyotakiGate(upper,down[Math.floor(d)],d%1,floor,colliders,i));
 const triangles=upper.finish(root,materials,name);
 const owner=root.children.at(-1);
 const lower=precinctPanels();
 kiyotakiLane(lower,down,41,down.length,floor,colliders);
 gates.push(kiyotakiGate(lower,down[72],.4,floor,colliders,-1));
 kiyotakiScreen(lower,down,floor,colliders);
 kiyotakiStones(lower,down,floor,colliders);
 const exterior=kiyotakiExterior(lower,features.buildings,floor);
 const water=kiyotakiWater(root,plan.stream,lower.face,floor);
 const terminal=lower.finish(root,materials,'Kiyotaki · screened approach');
 for(const s of [...up.slice(0,9),...down,...east.slice(11)])s.crossing=true;
 const bank=shrubs(root,features,floor);
 owner.userData={feet,marker,gates,triangles,terminal,water,bank,exterior,builtIds:exterior?[exterior.id]:[],
  source:'OSM footpaths and culvert, PLATEAU 2025 outline, 2019 and 2024 photography. Dimensions and portal stations inferred.'};
 return owner.userData;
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
