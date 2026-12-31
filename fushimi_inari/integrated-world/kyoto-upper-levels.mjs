import {nijoStationLevel} from './kyoto-nijo-stations-access.mjs';
import {nijoLevel} from './kyoto-nijo-access.mjs';
import {upperLevel} from './kyoto-upper-kamo-access.mjs';
import {takaseLevel} from './kyoto-takase-access.mjs';
import {sanjoLevel} from './kyoto-sanjo-access.mjs';

export function sanjoFloor(x,z,ground,source,previous){
 if(x>=-306&&x< -186){
  const floor=takaseLevel(x,z,ground,source);
  if(floor!==undefined)return floor;
 }
 if(x< -242)return sanjoLevel(x,z,ground);
 return upperLevel(x,z,ground,source,previous);
}

export function nijoFloor(x,z,ground,source){
 return nijoStationLevel(x,z,ground)??nijoLevel(x,z,ground,source);
}

export const districtFloors={sanjo:sanjoFloor,gyoen:upperLevel,nijo:nijoFloor};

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
