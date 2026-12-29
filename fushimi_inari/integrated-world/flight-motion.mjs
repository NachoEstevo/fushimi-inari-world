// Unconstrained camera displacement. Walking collisions and terrain are not involved.
export function flightDisplacement(direction,forward,side,vertical,dt,speed,boost=false){
  const [dx,dy,dz]=direction,rightLength=Math.hypot(dx,dz)||1;
  const x=dx*forward-dz/rightLength*side,y=dy*forward+vertical,z=dz*forward+dx/rightLength*side;
  const magnitude=Math.hypot(x,y,z);
  if(!magnitude)return [0,0,0];
  const seconds=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;
  const rate=Number.isFinite(Number(speed))?Math.max(1,Math.min(40,Number(speed))):15;
  const distance=seconds*rate*(boost?3:1)/magnitude;
  return [x*distance,y*distance,z*distance];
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
