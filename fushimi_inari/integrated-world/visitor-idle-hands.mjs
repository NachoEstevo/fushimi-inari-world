import {MathUtils,Vector3} from 'three';
import {bindContactHand} from './visitor-arm-reach.mjs';
import {reducePersonMotion} from './person-presence.mjs';

// What a walker's hands do while they stand and look around. Each person
// keeps one habit that suits what they carry, so nobody waits with both arms
// hanging, and neighbors don't repeat each other's pose. All of it reuses the
// arm solver written for the shop counters: no clips, meshes or draw calls.
const v=(x,y,z)=>new Vector3(x,y,z);
const RANGE=14,FADE=3;

// Metres in the person's own frame for a 1.70 m body.
const habits={
 // Fingers laid over the other hand at the waist.
 gathered:rig=>{
  const left=bindContactHand(rig,'L',v(-.72,-.24,-.65),v(-.61,-.16,.78),.87);
  const right=bindContactHand(rig,'R',v(.72,-.24,-.65).negate(),v(.61,-.16,.78),-.87);
  return (root,a,k,sway)=>{left(root,a,.105*k,(.955+sway)*k,.2*k);right(root,a,-.105*k,(.985+sway)*k,.232*k);};
 },
 // Both hands resting on the shoulder straps.
 straps:rig=>{
  const left=bindContactHand(rig,'L',v(-.3,0,-.95),v(-.7,.65,.22),.9);
  const right=bindContactHand(rig,'R',v(-.3,0,.95),v(.7,.65,.22),-.9);
  return (root,a,k,sway)=>{left(root,a,.222*k,(1.06+sway)*k,.125*k);right(root,a,-.222*k,(1.085+sway)*k,.125*k);};
 },
 // One hand steadies the bag strap, the other arm rests.
 strap:rig=>{
  const left=bindContactHand(rig,'L',v(-.3,0,-.95),v(-.7,.65,.22),.9);
  return (root,a,k,sway)=>left(root,a,.17*k,(1.06+sway)*k,.15*k);
 },
 // One hand under the lens and one at the grip, ready to lift it.
 camera:rig=>{
  const left=bindContactHand(rig,'L',v(0,1,0),v(-.93,.05,.36),.7);
  const right=bindContactHand(rig,'R',v(-.95,.12,.3),v(.42,.4,.81),-.8);
  return (root,a,k,sway)=>{left(root,a,.125*k,(.958+sway)*k,.13*k);right(root,a,-.125*k,(.95+sway)*k,.1*k);};
 }
};

export function idleHabit(model,index=0,elder=false){
 const kit=new Set();
 model.traverseVisible(o=>{if(o.isMesh)kit.add(o.material.name);});
 if(kit.has('Camera'))return 'camera';
 if(kit.has('Backpack'))return 'straps';
 if(kit.has('Satchel'))return 'strap';
 if(model.userData.visitorRobe||elder||index%2)return 'gathered';
 return null;
}

export function bindIdleHands(person,model,stature){
 const rig=person.bones,habit=idleHabit(model,person.index,person.elder);
 if(!habit||!rig['Fist.L']||!rig['Fist.R'])return null;
 const pose=habits[habit](rig),k=stature/1.7;
 let amount=0,speed=0;
 const update=(dt,greeting,distance)=>{
  const s=person.state;
  // Let go before the first step, and free the hands to answer a greeting.
  const waiting=s.state==='pause'&&s.pause>1.2&&greeting===null&&!reducePersonMotion();
  if(distance>RANGE){amount=speed=0;return;}
  if(!waiting&&!amount)return;
  speed=MathUtils.damp(speed,waiting?1.05:-1.15,10,dt);
  amount=MathUtils.clamp(amount+dt*speed,0,1);
  if(amount===0||amount===1)speed=0;
  if(!amount)return;
  const near=1-MathUtils.smoothstep(distance,RANGE-FADE,RANGE);
  pose(person.root,MathUtils.smoothstep(amount,0,1)*near,k,.006*Math.sin(person.animationTime*1.25+person.index));
 };
 return Object.assign(update,{habit});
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
