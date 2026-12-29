import {createShinikeFireflies} from './shinike-fireflies.mjs';
import {Group,MathUtils} from 'three';
import {createShinikeSchool} from './shinike-carp.mjs';

// Kodama-ga-ike, the pond of echoes. The returning clap follows the shrine's
// account (https://inari.jp/en/map/spot_09/). The waves are a visual cue for
// the return, including for muted visits, not a simulation of sound pressure.
export function installShinikeEcho({assembly,water,audio,fieldNote}){
 const level=assembly.shinikeWater?.waterLevel;
 const {echo,drizzle}=water?.material.userData.waterAppearance??{};
 if(!assembly.shinikeWater?.built||!Number.isFinite(level)||!echo)return null;
 const school=createShinikeSchool(level),lights=createShinikeFireflies(level);
 school.mesh.userData.environmentTransient=true;
 const marker=new Group();
 marker.name='Kodama-ga-ike · echo point';
 marker.position.set(539.28,level+.77,-127.13);
 let disposed=false,elapsed=0,age=Infinity;
 const targets=assembly.legacy.interactables;
 const action={
  title:'Shin-ike',language:'en',prompt:'Clap across the pond',cue:'clap',
  proximity:true,reach:4.55,cooldownMs:3000,
  focus:{x:542.10,y:level+1.52,z:-125.41,halfWidth:.8,halfHeight:.88},
  // Let the existing observe/save pair finish first at the journal stop.
  isAvailable:()=>!disposed&&!fieldNote?.isAvailable?.(),
  directAction(){
   if(!action.isAvailable())return '';
   audio.effect('clap');
   age=0;
   return 'A single clap echoes back from the far bank.';
  }
 };
 marker.userData.interactable=action;
 assembly.root.add(marker,school.mesh,lights.mesh);
 targets.push(marker);
 return {meshes:[school.mesh,lights.mesh],update(camera,dt,light,speed,blocked,raining=false,season='spring'){
  if(disposed)return;
  // Freeze the ripple with the fish during a photo or a pause.
  if(!speed)age=Infinity;
  const step=blocked?0:Math.min(.1,dt);
  if(drizzle&&(!speed||raining||drizzle.value)){
   drizzle.value=speed?MathUtils.damp(drizzle.value,raining?1:0,6,step):0;
   if(!raining&&drizzle.value<.001)drizzle.value=0;
  }
  elapsed+=step*speed;
  age+=step;
  const t=age-.19;
  const active=t>0&&t<2.42;
  if(active)echo.value.set(school.mesh.position.x,school.mesh.position.z,t);
  else if(echo.value.z>=0)echo.value.z=-1;
  const dive=active?MathUtils.smoothstep(t,0,.45)*(1-MathUtils.smoothstep(t,.58,2.15)):0;
  school.update(camera.position,elapsed,light,dive);
  lights.update(camera,elapsed,light,season,raining);
 },dispose(){
  if(disposed)return;
  disposed=true;
  const i=targets.indexOf(marker);
  if(i!==-1)targets.splice(i,1);
  marker.removeFromParent();school.dispose();lights.dispose();
  echo.value.z=-1;
  if(drizzle)drizzle.value=0;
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
