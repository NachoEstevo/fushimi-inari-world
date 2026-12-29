import {rigidPoint} from './spatial.mjs';
import {TAMAGAKI_RUNS} from './sanctuary-context-r95.mjs?v=95-release';

// The old merged hall collider stops at the podium. A walker approaching
// from either side could pass straight through a picket or end up behind
// it on a checkpoint. The protected interior here is a solid, not a cage.
export function registerHondenPerimeter(anchor,colliders){
  const left=TAMAGAKI_RUNS[0],right=TAMAGAKI_RUNS[1];
  const [x,y,z]=rigidPoint([0,3.2,left[1]],anchor.source,anchor.target,anchor.yaw);
  const w=(right[0]-left[0]+left[2])/2,d=(left[3]+TAMAGAKI_RUNS[2][3])/2;
  colliders.push({type:'box',args:[x,z,w,d,anchor.yaw,y,y+1.65,'honden_tamagaki']});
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
