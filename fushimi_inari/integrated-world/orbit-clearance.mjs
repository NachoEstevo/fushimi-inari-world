// Conservative clearance for the eye and near clipping plane. Uses the same
// graded terrain as rendering; no scene-wide raycast on every frame.
export function orbitFloor(x,z,height,radius=.6,clearance=1.2){
  let floor=-Infinity;
  for(const [dx,dz] of [[0,0],[-radius,0],[radius,0],[0,-radius],[0,radius],[-radius,-radius],[-radius,radius],[radius,-radius],[radius,radius]]){
    const y=height(x+dx,z+dz);
    if(Number.isFinite(y))floor=Math.max(floor,y+clearance);
  }
  return floor;
}

export function protectOrbit(camera,controls,height){
  const floor=orbitFloor(camera.position.x,camera.position.z,height);
  const correction=Math.max(0,floor-camera.position.y);
  if(correction){camera.position.y=floor;camera.lookAt(controls.target);}
  return {floor,correction,clearance:camera.position.y-floor};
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
