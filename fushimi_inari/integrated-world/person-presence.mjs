import {Quaternion,Vector3} from 'three';

const workspaces=new WeakMap();
const clamp=(n,r)=>Math.max(-r,Math.min(r,n));
const preference=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const reducePersonMotion=()=>!!preference?.matches;

export function bindFace(model){
 const eyes=model.getObjectByName('Blink'),brows=model.getObjectByName('Brows'),mouth=model.getObjectByName('Smile');
 if(!eyes||!brows||!mouth)return null;
 const pupils=model.getObjectByName('Gaze'),jaw=model.getObjectByName('Speech');
 return {eyes,brows,mouth,pupils,jaw,browY:brows.position.y};
}

// A few syllables interrupted by a pause. Begin and end with closed lips.
export function speechBeat(t){
 if(!(t>0&&t<1)||reducePersonMotion())return 0;
 const syllable=Math.sin(Math.PI*(5*t+.12*Math.sin(t*11)))**2;
 const pause=Math.max(0,1-10*Math.abs(t-.46));
 return syllable*Math.sin(Math.PI*t)**.45*(1-pause);
}

export function focusEyes(face,yaw,pitch){
 if(!face?.pupils)return;
 if(reducePersonMotion())yaw=pitch=0;
 face.pupils.rotation.set(clamp(pitch,.014),clamp(yaw,.035),0);
}

export function directGlance(rig,yaw,pitch){
 focusEyes(workspaces.get(rig)?.face,yaw,pitch);
}

export function animateFace(face,time,seed,smile=0,reply=0){
 if(!face)return;
 // A slightly irregular interval keeps bystanders from blinking in unison.
 const phase=time*(1+.045*Math.sin(seed))+1.37*seed+.29*Math.sin(time*.91+seed);
 const cycle=phase%8.8;
 const since=Math.min(Math.abs(cycle-2.6),Math.abs(cycle-6.31));
 const blink=since<.115?Math.cos(since/.115*Math.PI/2)**2:0;
 face.eyes.scale.y=(1-blink*.93)*(1-smile*.16+.048*reply);
 face.brows.position.y=face.browY+.014*smile+.006*reply;
 face.brows.rotation.z=.023*smile*Math.sin(seed+time*2.16);
 face.mouth.scale.x=1+.12*smile-.09*reply;
 face.mouth.scale.y=1+.34*smile+.07*reply;
 face.jaw?.position.set(0,-.023*reply,-.007*reply);
}

// Add only the joints animated on top of the mixer's own pose.
export function bindPersonPresence(rig,model){
 for(const [name,source]of [['Torso','Torso'],['LowerArm.L','LowerArmL'],['LowerArm.R','LowerArmR'],['Fist.R','FistR'],['Fist.L','FistL']]){
  if(rig[name])continue;
  const bone=model.getObjectByName(source);
  if(!bone?.isBone){if(name.startsWith('Fist'))continue;throw Error(`Person joint missing: ${source}`);}
  rig[name]={bone,rest:bone.quaternion.clone(),position:bone.position.clone(),scale:bone.scale.clone()};
 }
 // Cache elbow axes in the upper-arm frame so they follow each stride
 // without matrix queries on every idle frame.
 const arms=[];
 for(const side of ['L','R']){
  const bone=rig['LowerArm.'+side].bone;
  const axis=new Vector3(1,0,0).applyQuaternion(model.getWorldQuaternion(new Quaternion()));
  axis.applyQuaternion(bone.parent.getWorldQuaternion(new Quaternion()).invert());
  arms.push({bone,axis});
 }
 workspaces.set(rig,{root:model.parent,face:bindFace(model),arms,axis:new Vector3(),world:new Quaternion(),parent:new Quaternion(),rotation:new Quaternion()});
 return rig;
}

// Only acknowledge someone near the front of the person at eye level.
export function personGazeTarget(dx,dy,dz,yaw){
 if(dx*dx+dz*dz>36||Math.abs(dy)>2.2)return 0;
 const delta=Math.atan2(dx,dz)-yaw;
 const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
 if(Math.abs(angle)>1.15)return 0;
 return clamp(angle,.32);
}

export function updatePersonGaze(current,target,dt){
 return current+(target-current)*(1-Math.exp(-5*Math.max(0,Math.min(.1,dt))));
}

export function observePasserby(person,eye,dt,greeting){
 const {state:s,bones}=person,dx=eye.x-s.x,dz=eye.z-s.z,dy=eye.y-s.y-person.eyeHeight;
 const target=personGazeTarget(dx,dy,dz,s.yaw),d2=dx*dx+dz*dz;
 const front=d2<22&&d2>.12&&Math.abs(dy)<1.45&&dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw)>.5*Math.sqrt(d2);
 // On a prolonged pause the walker returns to looking down the path.
 person.attention=front?(person.attention??0)+dt:0;
 const focus=greeting!==null||person.attention<2.8?1:.28;
 let yaw=target*focus,pitch=front?clamp(-Math.atan2(dy,Math.sqrt(d2)),.2)*focus:0;
 let torso=0;
 if(greeting===null){
  // A passerby deliberately looking into a shop keeps their attention on
  // the display until addressed. A greeting always takes precedence.
  const takingInView=person.stop?person.looking:!front;
  if(takingInView&&s.state==='pause'&&s.pause>.92&&person.landmark){
   const [x,y,z]=person.landmark,delta=Math.atan2(x-s.x,z-s.z)-s.yaw;
   const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
   if(Math.abs(angle)<1.1){
    torso=clamp(angle*.37,.37);
    yaw=clamp(angle-torso,.65);
    const tilt=Math.atan2(s.y+person.eyeHeight-y,Math.hypot(x-s.x,z-s.z));
    pitch=clamp(tilt,.36);
   }
  }
  if(!front&&person.vendor)pitch=.16*Math.max(0,Math.sin(person.animationTime*.94+person.index));
 }
 person.torsoTurn=updatePersonGaze(person.torsoTurn??0,torso,dt*.79);
 person.gaze=updatePersonGaze(person.gaze??0,yaw,torso?dt*1.22:dt);
 person.pitch=updatePersonGaze(person.pitch??0,pitch,dt);
 posePersonPresence(bones,person.animationTime,person.index,person.gait??0,person.gaze,person.pitch,person.elder,person.vendor,person.torsoTurn);
 // Let the eyes acquire the landmark before the slower head and torso.
 directGlance(bones,(yaw+torso-person.gaze-person.torsoTurn)*.24,(pitch-person.pitch)*.24);
}

export function posePersonPresence(rig,time,phase,movement,gaze,pitch=0,elder=false,vendor=false,torsoTurn=0){
 const stillness=reducePersonMotion()?0:1-Math.max(0,Math.min(1,movement))*.65;
 const breath=Math.sin(time*1.25+phase),sway=Math.sin(time*.48+phase*.7);
 const glance=Math.max(0,Math.sin(time*.62+phase*2.1))**6;
 rig.Torso.bone.scale.y*=1+breath*.004;
 rig.Torso.bone.rotateZ(sway*.014*stillness);
 if(elder)rig.Torso.bone.rotateX(.07);
 // The idle clip raises the chin slightly and shifts the shoulders.
 // Bring those offsets back to neutral while following a specific point.
 const looking=Math.min(1,Math.abs(torsoTurn)*8);
 const free=1-Math.min(1,Math.abs(gaze)/.32);
 rig.Head.bone.rotateY(gaze+(Math.sin(time*.36+phase)*.039+glance*(phase%2?.17:-.17))*free*stillness);
 rig.Head.bone.rotateX(pitch+.037*looking+(glance*.055+breath*.01)*free-(elder?.04:0));
 const w=workspaces.get(rig);
 if(!w)return;
 w.time=time;w.phase=phase;w.vendor=vendor;
 animateFace(w.face,time,phase);
 if(vendor)return;
 const tilt=stillness*(phase%2?1:-1);
 rig.Torso.bone.rotateY(.042*tilt*(1-looking)+torsoTurn);
 rig.Torso.bone.rotateZ(.024*tilt);
 for(let i=0;i<2;i++){
  const {bone,axis}=w.arms[i];
  const bend=(i===phase%2?.24:.065)+Math.sin(time*.87+phase+i*2)*.044;
  bone.quaternion.premultiply(w.rotation.setFromAxisAngle(axis,-bend*stillness));
 }
}

export function smileAtVisitor(rig,amount,reply=0){
 const w=workspaces.get(rig);
 if(w)animateFace(w.face,w.time??0,w.phase??0,amount,reply);
}

function rotateJoint(w,bone,x,z,angle,y=0){
 bone.parent.getWorldQuaternion(w.parent).invert();
 w.axis.set(x,y,z).applyQuaternion(w.world).applyQuaternion(w.parent);
 bone.quaternion.premultiply(w.rotation.setFromAxisAngle(w.axis,angle));
}

export function posePersonWave(rig,amount,progress){
 const w=workspaces.get(rig),upper=rig['UpperArm.R']?.bone,lower=rig['LowerArm.R']?.bone;
 if(!w?.root||!upper||!lower)return;
 w.root.getWorldQuaternion(w.world);
 const reach=amount*(2-amount);
 rotateJoint(w,upper,1,0,-.53*reach);
 rotateJoint(w,upper,0,1,-.21*reach);
 rotateJoint(w,lower,1,0,-2.01*reach);
 rotateJoint(w,lower,0,1,Math.sin(progress*Math.PI*5)*.23*amount);
 rig['Fist.R']?.bone.rotateY(-1.51*reach);
}

// A conversational beat. The elbow stays beside the body and the palm
// turns up, with a different hand available for the next reply.
export function posePersonRemark(rig,amount,left=false){
 const w=workspaces.get(rig),sign=left?1:-1;
 if(!w?.root||w.vendor||amount<=0)return;
 const upper=rig[left?'UpperArm.L':'UpperArm.R']?.bone;
 if(!upper)return;
 const lower=w.arms[left?0:1].bone;
 w.root.getWorldQuaternion(w.world);
 rotateJoint(w,upper,1,0,-.19*amount);
 rotateJoint(w,upper,0,1,.046*sign*amount);
 rotateJoint(w,lower,1,0,-1.42*amount);
 rotateJoint(w,lower,0,0,-.41*sign*amount,1);
 rig[left?'Fist.L':'Fist.R']?.bone.rotateY(-sign*1.03*amount);
}
