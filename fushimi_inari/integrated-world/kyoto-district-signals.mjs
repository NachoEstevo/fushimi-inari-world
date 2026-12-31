import {railParts} from './keihan-rail-parts.mjs';
import {cityUV} from './kyoto-central-prints.mjs';
import {signal} from './kyoto-kawabata.mjs';
import {cellBounds} from './kyoto-street-cells.mjs';

// Each street has a through phase and a crossing phase. The controller
// also drives the vehicle queues and the green pedestrian figures.
const east=Math.PI/2,west=-east,north=Math.PI,south=0;
export const westLights=[
 [-2149.1,-2441,south,0],[-2130.7,-2461,north,0],
 [-2144.8,-1895,south,0],[-2125.5,-1932,north,0],
 [-2140.97,-1618,south,0],[-2122.4,-1641,north,0],
 [-2142.5,-1332,south,0],[-2123.3,-1387,north,0],
 [-2431.7,-1332.1,east,1],[-2391.2,-1355.1,west,1],
 [-2152.2,-1345.2,east,1],[-2113.1,-1368.8,west,1],
 [-1866.8,-1349.7,east,1],[-1835.2,-1375,west,1],
 [-1749.9,-1350.4,east,1],[-1711.7,-1376.8,west,1],
 [-1198.4,-1372.7,east,1],[-1159.9,-1395,west,1]
];

export const downtownLights=[
 [-1210.8,-4057.1,east,1],[-1165.3,-4075.1,west,1],
 [-932.7,-4059.2,east,1],[-906.1,-4076.3,west,1],
 [-590.5,-4061.4,east,1],[-559.4,-4078.5,west,1],
 [-1196.5,-4347,south,0],[-1178.9,-4370,north,0],
 [-1196.8,-4046.5,south,0],[-1178.4,-4088.2,north,0],
 [-1195.6,-3565.7,south,0],[-1174.4,-3589.7,north,0],
 [-1193.1,-3205,south,0],[-1172.2,-3266,north,0],
 [-1209.7,-3219.4,east,1],[-1157.6,-3257.6,west,1],
 [-936.6,-3207.6,east,1],[-906.5,-3245.1,west,1],
 [-649.5,-3184.1,east,1],[-615.9,-3226.1,west,1],
 [-487.5,-3162.2,east,1],[-373.3,-3191.9,west,1],
 [-118.6,-3100.6,east,1],[-76.9,-3136.5,west,1],
 [-314.8,-4052,south,0],[-296.98,-4104,north,0],
 [409,-4059,south,0],[427,-4091.1,north,0]
];

// Mast locations are stored with the cell, so queueing and changing
// the lamps do not introduce one draw per intersection.
export function districtSignals(group,k,grid,ground,paint,solids,lights,curb){
 const {left,right,top,bottom}=cellBounds(k,grid);
 let p;
 function add(x,z,yaw,main){
  if(x<left||x>=right||z<top||z>=bottom)return;
  p??=railParts(cityUV);
  signal(p,x,ground(x,z)+.08,z,yaw,!!main);
  const r=.196;
  solids.push({p:[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]});
 }
 for(const [x,z,yaw,main]of lights)add(x,z,yaw,main);
 if(curb&&top< -4080&&bottom> -4080){
  for(const x of [-511.4,-346.6,-206.2,-70.1,20.7,200.4,375.1]){
   add(x,curb(x,1)-.395,east,1);
  }
  for(const x of [-502.1,-267.6,-179.6,-29.2,54.8,239.8,397.14]){
   add(x,curb(x,-1)+.395,west,1);
  }
 }
 if(!p)return;
 const mesh=p.flush(group,paint.material,'Kyoto · junction signals');
 mesh.castShadow=false;
 paint.signals.attach(mesh,p);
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
