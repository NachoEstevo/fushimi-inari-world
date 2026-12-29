import {Vector3,Quaternion} from 'three';

// Give background preparation CPU time while the view is stationary. Camera
// motion always renders immediately; this never caps walking or mouse look.
export function createPrewarmFrameBudget({idleFPS=60,idleDelayMs=300}={}){
 const position=new Vector3(),rotation=new Quaternion();
 let initialized=false,lastMotion=-Infinity,lastDraw=-Infinity;
 return {shouldRender(time,camera,preparing){
  const moved=!initialized||position.distanceToSquared(camera.position)>1e-6||1-Math.abs(rotation.dot(camera.quaternion))>1e-9;
  if(moved){initialized=true;position.copy(camera.position);rotation.copy(camera.quaternion);lastMotion=time;}
  if(preparing&&!moved&&time-lastMotion>=idleDelayMs&&time-lastDraw<1000/idleFPS)return false;
  lastDraw=time;return true;
 }};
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
