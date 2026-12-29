import {Matrix4,MathUtils,Quaternion,Vector3} from 'three';

const alongArm=new Vector3(0,1,0);

// All three visitor rigs have the elbow, wrist and fingers along local +Y.
// Solve in the shoulder parent's frame so the breathing scale on the torso
// doesn't change the grip. The elbow falls outwards, away from the ribs.
export function createArmReach(){
 const axis=new Vector3(),bend=new Vector3(),elbow=new Vector3();
 const local=new Matrix4(),rotation=new Quaternion(),grip=new Quaternion();
 return (upper,lower,hand,target,right,outward,handRotation)=>{
  upper.parent.getWorldQuaternion(grip).normalize().invert();
  local.copy(upper.parent.matrixWorld).invert();
  const l1=lower.position.y*upper.scale.y,l2=hand.position.y*upper.scale.y*lower.scale.y;
  axis.copy(target).applyMatrix4(local).sub(upper.position);
  const distance=MathUtils.clamp(axis.length(),Math.abs(l1-l2)+.001,l1+l2-.001);
  axis.normalize();
  const along=(l1*l1-l2*l2+distance*distance)/(2*distance);
  bend.set(0,-1,0).addScaledVector(right,outward).transformDirection(local);
  bend.addScaledVector(axis,-bend.dot(axis)).normalize();
  elbow.copy(axis).multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,l1*l1-along*along)));
  axis.multiplyScalar(distance).sub(elbow).normalize();
  bend.copy(alongArm).applyQuaternion(upper.quaternion);
  upper.quaternion.premultiply(rotation.setFromUnitVectors(bend,elbow.normalize()));
  // Rotate the forearm with the palm. The wrist supplies only the small
  // remaining bend, never a half turn to compensate for the elbow's roll.
  grip.multiply(handRotation).normalize();
  axis.applyQuaternion(rotation.copy(grip).invert());
  hand.quaternion.setFromUnitVectors(axis,alongArm);
  lower.quaternion.copy(upper.quaternion).invert().multiply(grip).multiply(rotation.copy(hand.quaternion).invert());
 };
}

// Palm is the hand's +X (inward on the left, outward on the right). The
// thumb points along +Z. Apply the prop's roll before solving the elbow.
export function bindContactHand(rig,side,palm,fingers,bend){
 const upper=rig['UpperArm.'+side].bone,lower=rig['LowerArm.'+side].bone,hand=rig['Fist.'+side].bone;
 const normal=new Vector3().crossVectors(palm,fingers).normalize();
 const basis=new Matrix4().makeBasis(palm.normalize(),fingers.crossVectors(normal,palm),normal);
 const local=new Quaternion().setFromRotationMatrix(basis);
 const turn=new Quaternion(),orientation=new Quaternion(),right=new Vector3(),target=new Vector3(),reach=createArmReach();
 const joints=[upper,lower,hand].map(bone=>({bone,idle:new Quaternion()}));
 return (frame,amount,x,y,z,angle=0,axis=alongArm)=>{
  if(amount<.001)return;
  if(amount<1)for(const joint of joints)joint.idle.copy(joint.bone.quaternion);
  frame.getWorldQuaternion(orientation);
  right.set(1,0,0).applyQuaternion(orientation);
  target.set(x,y,z).applyMatrix4(frame.matrixWorld);
  orientation.multiply(local);
  if(angle)orientation.multiply(turn.setFromAxisAngle(axis,angle));
  reach(upper,lower,hand,target,right,bend,orientation);
  if(amount<1)for(const joint of joints)joint.bone.quaternion.slerp(joint.idle,1-amount);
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
