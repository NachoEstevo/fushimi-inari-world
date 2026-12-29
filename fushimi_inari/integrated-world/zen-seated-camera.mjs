import {Vector3,Quaternion,Matrix4,Euler,MathUtils} from 'three';
const valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const MAX_YAW=Math.PI/4,MAX_PITCH=Math.PI/15;
export function createZenSeatedCamera({camera,walker,controls,reducedMotion=()=>false}){
 let saved=null,disposed=false,elapsed=0,yaw=0,pitch=0,currentYaw=0,currentPitch=0;
 const destination=new Vector3(),targetVector=new Vector3(),rotation=new Quaternion(),lookRotation=new Quaternion(),matrix=new Matrix4(),base=new Euler(0,0,0,'YXZ'),lookEuler=new Euler(0,0,0,'YXZ');
 function stand(){if(!saved)return;const previous=saved;saved=null;camera.position.copy(previous.position);camera.quaternion.copy(previous.rotation);controls.enabled=previous.controls;walker.pause(previous.paused);previous.onLeave?.();}
 return {get active(){return !!saved;},sit({position,target,onLeave}={}){
  if(disposed||saved||!valid(position)||!valid(target))return false;
  saved={position:camera.position.clone(),rotation:camera.quaternion.clone(),controls:controls.enabled,paused:walker.paused??false,onLeave};elapsed=0;yaw=pitch=currentYaw=currentPitch=0;destination.fromArray(position);
  matrix.lookAt(destination,targetVector.fromArray(target),camera.up);rotation.setFromRotationMatrix(matrix);base.setFromQuaternion(rotation,'YXZ');walker.pause(true);controls.enabled=false;return true;
 },look(yawDelta,pitchDelta){if(!saved||!Number.isFinite(yawDelta)||!Number.isFinite(pitchDelta))return;yaw=MathUtils.clamp(yaw+yawDelta,-MAX_YAW,MAX_YAW);pitch=MathUtils.clamp(pitch+pitchDelta,-MAX_PITCH,MAX_PITCH);},stand,
 update(dt,{paused=false}={}){if(!saved||paused||!Number.isFinite(dt)||dt<0)return;elapsed=reducedMotion()?1:Math.min(1,elapsed+dt/0.7);const t=elapsed*elapsed*(3-2*elapsed),damp=reducedMotion()?1:1-Math.exp(-dt/.12);currentYaw+=(yaw-currentYaw)*damp;currentPitch+=(pitch-currentPitch)*damp;
  lookEuler.set(base.x+currentPitch,base.y+currentYaw,0,'YXZ');lookRotation.setFromEuler(lookEuler);camera.position.lerpVectors(saved.position,destination,t);camera.quaternion.slerpQuaternions(saved.rotation,lookRotation,t);
 },dispose(){if(disposed)return;stand();disposed=true;}};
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
