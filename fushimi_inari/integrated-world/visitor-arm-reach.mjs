import {Matrix4,MathUtils,Quaternion,Vector3} from 'three';

// Both hands at the goshuin counter and the serving hands at Hōgyokudō
// use the current shoulder in world space. Never stretch the forearm to
// reach a prop. The elbow falls outwards, away from the rib cage.
export function createArmReach(){
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),elbow=new Vector3();
 const axis=new Vector3(),bend=new Vector3();
 const parent=new Quaternion(),rotation=new Quaternion();
 function aim(bone,child,destination){
  bone.getWorldPosition(a);child.getWorldPosition(b);
  rotation.setFromUnitVectors(b.sub(a).normalize(),c.copy(destination).sub(a).normalize());
  bone.getWorldQuaternion(parent);rotation.multiply(parent);
  bone.parent.getWorldQuaternion(parent).invert();bone.quaternion.copy(parent.multiply(rotation));
  bone.updateWorldMatrix(false,true);
 }
 return (upper,lower,hand,target,right,outward,handRotation)=>{
  upper.getWorldPosition(a);lower.getWorldPosition(b);hand.getWorldPosition(c);
  const l1=a.distanceTo(b),l2=b.distanceTo(c);
  axis.copy(target).sub(a);
  const distance=MathUtils.clamp(axis.length(),Math.abs(l1-l2)+.001,l1+l2-.001);
  axis.normalize();
  const along=(l1*l1-l2*l2+distance*distance)/(2*distance);
  bend.set(0,-1,0).addScaledVector(right,outward);
  bend.addScaledVector(axis,-bend.dot(axis)).normalize();
  elbow.copy(a).addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,l1*l1-along*along)));
  aim(upper,lower,elbow);aim(lower,hand,target);
  hand.parent.getWorldQuaternion(parent).invert();hand.quaternion.copy(parent.multiply(handRotation));
 };
}

// Keep the palm frame fixed to a prop (the wrapper or the camera) while
// easing to and from the character's actual pose at that instant.
export function bindContactHand(rig,side,palm,fingers,bend){
 const upper=rig['UpperArm.'+side].bone,lower=rig['LowerArm.'+side].bone,hand=rig['Fist.'+side].bone;
 const normal=new Vector3().crossVectors(palm,fingers).normalize();
 const basis=new Matrix4().makeBasis(palm.normalize(),fingers.crossVectors(normal,palm),normal);
 const local=new Quaternion().setFromRotationMatrix(basis);
 const orientation=new Quaternion(),right=new Vector3(),target=new Vector3(),reach=createArmReach();
 const joints=[upper,lower,hand].map(bone=>({bone,idle:new Quaternion()}));
 return (frame,amount,x,y,z)=>{
  if(amount<.001)return;
  if(amount<1)for(const joint of joints)joint.idle.copy(joint.bone.quaternion);
  frame.getWorldQuaternion(orientation);
  right.set(1,0,0).applyQuaternion(orientation);
  target.set(x,y,z).applyMatrix4(frame.matrixWorld);
  reach(upper,lower,hand,target,right,bend,orientation.multiply(local));
  if(amount<1)for(const joint of joints)joint.bone.quaternion.slerp(joint.idle,1-amount);
 };
}
