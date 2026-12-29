import {MathUtils,Vector3} from 'three';
import {bindContactHand} from './visitor-arm-reach.mjs';

// At the lookout Aki checks the controls, with the lens angled down.
// The right hand grips the case first. The left slides under it as it
// clears the jacket. On interruption the prop comes down before release.
export function bindAkiCamera(model,rig){
 const body=model.getObjectByName('Rangefinder');
 if(!body||!rig['Fist.R']||!rig['Fist.L'])return ()=>0;
 const rest=body.position.clone(),rotation=body.quaternion.clone();
 const grip=bindContactHand(rig,'R',new Vector3(-.95,.19,.24),new Vector3(.30,.67,.69),-.66);
 const support=bindContactHand(rig,'L',new Vector3(0,1,0),new Vector3(-1,0,.24),.39);
 const smooth=MathUtils.smoothstep;
 let progress=0;
 return (dt,holding,reduced)=>{
  if(!holding&&!progress)return 0;
  progress=reduced?0:MathUtils.clamp(progress+(holding?dt/.98:-dt/.78),0,1);
  const attention=smooth(progress,0,.63),lift=smooth(progress,.41,1);
  body.position.copy(rest);
  body.position.x-=.032*lift;body.position.y+=.469*lift;body.position.z+=.329*lift;
  body.quaternion.copy(rotation);body.rotateX(.56*lift);body.rotateY(.16*lift);
  rig.Torso.bone.rotateX(.063*attention);
  grip(body,smooth(progress,0,.41),-.241,-.096,-.043);
  support(body,smooth(progress,.18,.77),.182,-.128,-.009);
  return attention;
 };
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
