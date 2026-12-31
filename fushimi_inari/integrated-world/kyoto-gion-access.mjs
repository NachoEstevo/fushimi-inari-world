import {sanjoLevel} from './kyoto-sanjo-access.mjs';
import {widerSidewalk} from './kyoto-shijo-road.mjs';
import {kawaramachiLevel} from './kyoto-kawaramachi-plan.mjs';
import {kenninjiLevel} from './kyoto-kenninji-access.mjs';
import {footway} from './kyoto-shijo-street-plan.mjs';
import {wayLine} from './kyoto-aeon-walk.mjs';
import {gojoLevel} from './kyoto-gojo-kamo-access.mjs';

export const hanamikoji=[[27908626,1],1596844205,1272492598];
const runs=new WeakMap();

function hanamikojiX(source,z){
 let road=runs.get(source);
 if(!road){
  road=wayLine(source.paths,hanamikoji);
  runs.set(source,road);
 }
 for(let i=1;i<road.length;i++){
  const [u,v]=road[i];
  if(z>v)continue;
  const [x,b]=road[i-1];
  return x+(z-b)*(u-x)/(v-b);
 }
}

// Step onto the granite pavement at either side of the carriageway.
// Keep the shop walls and arcade pillars as independent obstacles.
export function shijoFloor(x,z,ground){
 if(z> -4059||z< -4101||x< -40.57||x>390.3)return;
 const s=z< -4083?-1:1;
 if(s>0&&x< -9.12)return;
 const d=s*(z-footway(x,s));
 if(d< -2.12||d>2.24)return;
 return ground(x,z)+.09+.061*Math.min(1,(d+2.12)/.31);
}

export function downtownLevel(x,z,ground,source,y){
 if(z< -4253.57&&x< -242){
  const lane=sanjoLevel(x,z,ground);
  if(lane!==undefined)return lane;
 }
 if(x>160&&x<225&&z>=-4071&&z<=-3755.42){
  const d=x-hanamikojiX(source,z);
  if(d> -3.25&&d<3.91)return ground(x,z)+.108;
 }
 if(x>29&&x<187&&z>-3817&&z<-3547)return kenninjiLevel(x,z,ground,source);
 const curb=x< -150?widerSidewalk(x,z,ground)??kawaramachiLevel(x,z,ground):shijoFloor(x,z,ground);
 return curb??gojoLevel(x,z,ground,source,y);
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
