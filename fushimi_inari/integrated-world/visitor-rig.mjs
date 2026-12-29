import {MathUtils,PropertyBinding,Quaternion,Vector3} from 'three';
import {gaitRadiansPerMeter} from './visitor-navigation.mjs';
import {plantVisitorSteps,rollClearance,shoeRoll} from './visitor-footwork.mjs';
const strides=new WeakMap();
const names=['Body_1','UpperLeg.L','UpperLeg.R','LowerLeg.L','LowerLeg.R','UpperArm.L','UpperArm.R','Head','Foot.L','Foot.R'];

export function bindVisitorRig(model){
 const rig=Object.fromEntries(names.map(name=>{
  const bone=model.getObjectByName(PropertyBinding.sanitizeNodeName(name))??model.getObjectByName(name);
  if(!bone?.isBone)throw Error(`Visitor joint missing: ${name}`);
  return [name,{bone,rest:bone.quaternion.clone(),position:bone.position.clone(),scale:bone.scale.clone()}];
 }));
 const legs=['L','R'].map(side=>{
  const arm=rig['UpperArm.'+side].bone;
  // The imported shoulder axes are oblique to the direction of travel.
  const lateral=new Vector3(1,0,0).applyQuaternion(arm.parent.quaternion.clone().invert());
  return {arm,lateral,hip:rig['UpperLeg.'+side].bone,knee:rig['LowerLeg.'+side].bone,foot:rig['Foot.'+side].bone};
 });
 strides.set(rig,{model,legs,rotation:new Quaternion()});
 return rig;
}
// AnimationMixer skips unchanged track values. Restore its previous output,
// never the bind/T pose, before evaluating any additive motion.
export function captureVisitorPose(rig){
 for(const name in rig){const j=rig[name];j.rest.copy(j.bone.quaternion);j.position.copy(j.bone.position);j.scale.copy(j.bone.scale);}
}
export function resetVisitorRig(rig){
 for(const name in rig){const j=rig[name];j.bone.quaternion.copy(j.rest);j.bone.position.copy(j.position);j.bone.scale.copy(j.scale);}
}

export function setVisitorStride(state,model,elder=false){
 // Set the swing once, after fitting the clothes. Keep the right wrist
 // clear of the bag at that hip and shorten both arcs under shoulder straps.
 let swing=elder?.13:.25,bag=false;
 model.traverseVisible(o=>{
  if(!o.isMesh)return;
  if(o.material.name==='Satchel')bag=true;
  if(o.material.name==='Camera')swing=.17;
  if(o.material.name==='Backpack')swing=.205;
 });
 if(model.userData.visitorRobe)swing=.13;
 model.userData.armSwing=[swing,bag?.13:swing];
 if(elder){state.radiansPerMeter=8.3;state.speed*=.85;}
 if(!model.userData.visitorRobe)return;
 // The robe has a narrower hem. Shorten steps and reduce travel speed
 // together so the character keeps a relaxed rhythm.
 state.radiansPerMeter=10.5;state.speed*=.77;
}
const lateralAxis=new Vector3(1,0,0),forwardAxis=new Vector3(0,0,1);
const angle=value=>Math.acos(Math.min(1,Math.max(-1,value)));
export function poseWalkingVisitor(p,dt,distance){
 const s=p.state,cadence=s.radiansPerMeter??gaitRadiansPerMeter;
 // At street distance a simple repeating stride suffices. Close to the
 // player, keep the same planted foot through stops, slopes and turns.
 // Acquire the close pose as the feet pass one another. Keep it when
 // moving away to avoid switching gaits halfway through a step.
 if(p.steps||distance<12&&((p.gait??0)<.02||Math.abs(Math.cos(s.phase))<.15)){
  p.steps=plantVisitorSteps(p,dt,Math.PI/(2*cadence));
 }
 p.gait=MathUtils.damp(p.gait??0,s.travel>0?1:0,9,dt);
 poseVisitorGait(p.bones,s.phase,p.gait,cadence,p.steps);
}

export function poseVisitorGait(rig,phase,weight,cadence=gaitRadiansPerMeter,steps){
 const load=steps?.pelvis??weight,solve=steps?1:weight;
 if(load<.0001)return;
 const {model,legs,rotation}=strides.get(rig),body=rig.Body_1.bone;
 // Feet are separate controls in the same frame as Body. During stance a
 // sole travels backwards exactly as far as the root moves forwards.
 const reach=Math.PI/(2*cadence*model.scale.y);
 const t=phase/Math.PI-2*Math.floor(phase/(2*Math.PI));
 const support=1-2*(t%1);
 const thigh=legs[0].knee.position.y,shin=thigh*1.16;
 const sway=steps?.balance??Math.sin(phase),stride=steps?.stride??Math.cos(phase);
 body.position.x+=sway*.028*load;
 body.position.z+=(rig['Foot.L'].position.z-legs[0].hip.position.z+.034*weight-body.position.z)*load;
 // A supporting knee stays soft but nearly straight. Even 2 cm of slack
 // here folds it by twenty degrees and reads as a crouch.
 const extension=(thigh+shin-.0075)**2;
 let height=Infinity;
 for(let i=0;i<2;i++){
  const {hip,foot}=legs[i];
  if(!steps){
   const swing=i===0?t>=1:t<1;
   const u=(t%1)*Math.PI,lift=swing?Math.sin(u)**2:0,roll=swing?shoeRoll(t%1)*weight:0;
   foot.position.z+=(swing?-Math.cos(u):support)*reach*weight;
   foot.position.y+=.085*lift*weight+rollClearance(roll)/model.scale.y;
   if(swing)foot.quaternion.premultiply(rotation.setFromAxisAngle(lateralAxis,roll));
  }
  const forward=foot.position.z-body.position.z-hip.position.z;
  const side=foot.position.x-body.position.x-hip.position.x;
  height=Math.min(height,foot.position.y-hip.position.y+Math.sqrt(Math.max(0,extension-forward*forward-side*side)));
 }
 body.position.y+=(height-body.position.y)*load;
 if(rig.Torso){
  // The pelvis follows the leading leg and drops on the unsupported side.
  // The rib cage undoes both and turns the other way with the arms.
  const pelvis=-stride*.075*weight,drop=.038*sway*weight;
  if(rig.Hips){rig.Hips.bone.rotateY(pelvis);rig.Hips.bone.rotateZ(drop);}
  const twist=stride*.105*weight,lean=-.022*sway*load;
  if(rig.Hips){rig.Torso.bone.rotateZ(-drop);rig.Torso.bone.rotateY(-pelvis);}
  rig.Torso.bone.rotateX(.068*weight);rig.Head.bone.rotateX(-.02*weight);
  rig.Torso.bone.rotateY(twist);rig.Torso.bone.rotateZ(lean);
  // Keep the eyes nearly level as weight transfers onto the other foot.
  rig.Head.bone.rotateY(-twist*.82);
  rig.Head.bone.rotateZ(-lean*.68);
 }
 for(let i=0;i<2;i++){
  const {hip,knee,foot,arm,lateral}=legs[i];
  const dx=foot.position.x-body.position.x-hip.position.x;
  const dz=foot.position.z-body.position.z-hip.position.z;
  const dy=body.position.y+hip.position.y-foot.position.y;
  const vertical=Math.hypot(dx,dy),distance=Math.hypot(vertical,dz);
  const flex=angle((distance*distance-thigh*thigh-shin*shin)/(2*thigh*shin));
  const tilt=Math.atan2(dz,vertical)+angle((distance*distance+thigh*thigh-shin*shin)/(2*distance*thigh));
  hip.quaternion.slerp(rotation.setFromAxisAngle(lateralAxis,Math.PI-tilt),solve);
  hip.quaternion.premultiply(rotation.setFromAxisAngle(forwardAxis,Math.atan2(dx,dy)*solve));
  knee.quaternion.slerp(rotation.setFromAxisAngle(lateralAxis,flex),solve);
  const arc=model.userData.armSwing?.[i]??.155;
  // The wrist reaches the end of its arc just after the leading heel.
  const swing=(i===0?-1:1)*(stride+sway*.13);
  // Arms travel farther ahead of the body than behind it.
  arm.quaternion.premultiply(rotation.setFromAxisAngle(lateral,-arc*(swing+.2*swing*swing)*weight));
 }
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
