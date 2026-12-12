import {PropertyBinding,Quaternion,Vector3} from 'three';
import {gaitRadiansPerMeter} from './visitor-navigation.mjs';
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
 if(elder)state.speed*=.85;
 if(!model.userData.visitorRobe)return;
 // The robe has a narrower hem. Shorten steps and reduce travel speed
 // together so the character keeps a relaxed rhythm.
 state.radiansPerMeter=10.5;state.speed*=.77;
}
const lateralAxis=new Vector3(1,0,0);
const angle=value=>Math.acos(Math.min(1,Math.max(-1,value)));
export function poseVisitorGait(rig,phase,weight,cadence=gaitRadiansPerMeter){
 if(weight<=0)return;
 const {model,legs,rotation}=strides.get(rig),body=rig.Body_1.bone;
 // Feet are separate controls in the same frame as Body. During stance a
 // sole travels backwards exactly as far as the root moves forwards.
 const reach=Math.PI/(2*cadence*model.scale.y);
 const t=phase/Math.PI-2*Math.floor(phase/(2*Math.PI));
 const support=1-2*(t%1);
 const thigh=legs[0].knee.position.y,shin=thigh*1.16;
 const height=Math.sqrt(Math.max(0,(thigh+shin-.02)**2-(reach*support)**2));
 const anchor=legs[0].foot.position;
 body.position.y+=(anchor.y+height-legs[0].hip.position.y-body.position.y)*weight;
 body.position.z+=(anchor.z-legs[0].hip.position.z-body.position.z)*weight;
 body.position.x+=Math.sin(phase)*.018*weight;
 for(let i=0;i<2;i++){
  const {hip,knee,foot,arm,lateral}=legs[i],swing=i===0?t>=1:t<1;
  const u=(t%1)*Math.PI,lift=swing?Math.sin(u)**2:0;
  const advance=swing?-Math.cos(u):support;
  foot.position.z+=advance*reach*weight;
  foot.position.y+=.125*lift*weight;
  if(swing)foot.quaternion.premultiply(rotation.setFromAxisAngle(lateralAxis,.23*lift*Math.cos(u)*weight));
  // Solve the knee in the plane of travel. This works in character space
  // even when the parent is rotated, scaled or many metres from the origin.
  const dz=foot.position.z-body.position.z-hip.position.z;
  const dy=body.position.y+hip.position.y-foot.position.y;
  const distance=Math.hypot(dy,dz);
  const flex=angle((distance*distance-thigh*thigh-shin*shin)/(2*thigh*shin));
  const tilt=Math.atan2(dz,dy)+angle((distance*distance+thigh*thigh-shin*shin)/(2*distance*thigh));
  hip.quaternion.slerp(rotation.setFromAxisAngle(lateralAxis,Math.PI-tilt),weight);
  knee.quaternion.slerp(rotation.setFromAxisAngle(lateralAxis,flex),weight);
  arm.quaternion.premultiply(rotation.setFromAxisAngle(lateral,(i===0?1:-1)*.23*Math.cos(phase)*weight));
 }
}
