import {MathUtils,Quaternion,Vector3} from 'three';

const workspaces=new WeakMap();
// The source clip hangs both arms with the palms facing forward. Turn each
// hand in toward the thigh; a raised or offered hand undoes this first.
const PALM_IN=1.15;
const clamp=(n,r)=>Math.max(-r,Math.min(r,n));
const preference=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const reducePersonMotion=()=>!!preference?.matches;

export function bindFace(model){
 const eyes=model.getObjectByName('Blink'),brows=model.getObjectByName('Brows'),mouth=model.getObjectByName('Smile');
 if(!eyes||!brows||!mouth)return null;
 const pupils=model.getObjectByName('Gaze'),jaw=model.getObjectByName('Speech');
 const {open=1,level=0,width=1,curve=1}=model.userData.portrait??{};
 const sliding=pupils?.parent?.name==='Face';
 const fringe=model.getObjectByName('Fringe');
 return {eyes,brows,mouth,pupils,jaw,open,width,curve,sliding,browY:brows.position.y+level,fringe,sweep:fringe?.rotation.z};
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
 const w=workspaces.get(rig),face=w?.face;
 if(!face)return;
 // A few millimetres of follow-through in the fringe when turning.
 // Use the gap between the target and the head, never the last pose.
 if(face.fringe){
  const target=face.sweep+(reducePersonMotion()?0:clamp(yaw*.47,.052));
  if(target!==face.fringe.rotation.z)face.fringe.rotation.z=target;
 }
 // Shift between the listener's eyes, with a longer hold on either side.
 if(w.attention>.01){
  const beat=(w.time+1.38*w.phase)%2.74;
  yaw+=.012*w.attention*(MathUtils.smoothstep(beat,.38,.49)-2*MathUtils.smoothstep(beat,1.33,1.43)+MathUtils.smoothstep(beat,2.07,2.16));
 }
 focusEyes(face,yaw,pitch);
}

// Measure only the current line, before Web Audio takes ownership of its
// samples. Match the jaw to vowels and pauses using the playback clock.
const voices=new WeakMap();
export function followSpeech(actor,ctx,buffer,at,duration){
 const jaw=actor.getObjectByName?.('Speech');
 if(!jaw||reducePersonMotion())return;
 const rate=buffer.sampleRate,samples=buffer.getChannelData(0),lag=Math.max(1,Math.round(rate/3000));
 const frames=new Float32Array(Math.ceil(duration*40)+1);
 const round=new Float32Array(frames.length);
 const end=Math.min(samples.length,Math.floor((at+duration)*rate));
 for(let f=0;f<frames.length-1;f++){
  const offset=Math.floor((at+f/40)*rate),limit=Math.min(end,offset+Math.ceil(rate/40));
  let power=0,change=0,count=0;
  for(let i=offset;i<limit;i+=8){
   const sample=samples[i],delta=i-offset>=lag?sample-samples[i-lag]:0;
   power+=sample*sample;change+=delta*delta;count++;
  }
  const level=Math.min(1,Math.max(0,(Math.sqrt(power/Math.max(1,count))-.012)*5.7));
  frames[f]=Math.max(level,(frames[f-1]??0)*.58);
  // Broad, smooth vowels round the lips. The slope relative to energy
  // distinguishes them from brighter sounds at the same loudness.
  const soft=1-MathUtils.smoothstep(change/(power+.0001),.24,1.22);
  round[f]=MathUtils.lerp(round[f-1]??soft,soft,.48);
 }
 const start=ctx.currentTime;
 const voice={round:0,read(){
  const t=Math.max(0,ctx.currentTime-start)*40,i=Math.floor(t);
  if(i>=frames.length-1||reducePersonMotion())return 0;
  this.round=MathUtils.lerp(round[i],round[i+1],t-i);
  return MathUtils.lerp(frames[i],frames[i+1],t-i);
 }};
 voices.set(jaw,voice);
 return ()=>{if(voices.get(jaw)===voice)voices.delete(jaw);};
}

export function animateFace(face,time,seed,smile=0,reply=0){
 if(!face)return;
 const spoken=face.jaw&&voices.get(face.jaw);
 if(spoken)reply=spoken.read();
 // A slightly irregular interval keeps bystanders from blinking in unison.
 const phase=time*(1+.045*Math.sin(seed))+1.37*seed+.29*Math.sin(time*.91+seed);
 const cycle=phase%8.8;
 // The upper lid drops, rests for a beat, then opens more slowly.
 // Original rigs scale the whole eye and retain a narrow visible slit.
 const t=cycle-(cycle<4.5?2.6:6.31);
 const phaseOpen=t<0?-t/.074:(t-.021)/.124;
 const u=Math.min(1,Math.max(0,phaseOpen));
 const blink=(1-u*u*(3-2*u))*(face.sliding?.996:.93);
 face.eyes.scale.y=(1-blink)*face.open*(1-smile*.16+.048*reply);
 face.brows.position.y=face.browY+.014*smile+.006*reply;
 face.brows.rotation.z=.023*smile*Math.sin(seed+time*2.16);
 const rounded=reply?(spoken?.round??(.5+.5*Math.sin(time*11.4+seed)))*reply:0;
 face.mouth.scale.x=face.width+.12*smile-.05*reply-.2*rounded;
 face.mouth.scale.y=face.curve+.34*smile-.115*reply+.087*rounded;
 face.jaw?.position.set(0,-.023*reply,-.007*reply);
}

// Add only the joints animated on top of the mixer's own pose.
export function bindPersonPresence(rig,model){
 for(const [name,source]of [['Torso','Torso'],['Hips','Hips'],['LowerArm.L','LowerArmL'],['LowerArm.R','LowerArmR'],['Fist.R','FistR'],['Fist.L','FistL']]){
  if(rig[name])continue;
  const bone=model.getObjectByName(source);
  if(!bone?.isBone){if(name.startsWith('Fist')||name==='Hips')continue;throw Error(`Person joint missing: ${source}`);}
  rig[name]={bone,rest:bone.quaternion.clone(),position:bone.position.clone(),scale:bone.scale.clone()};
 }
 // Cache elbow axes in the upper-arm frame so they follow each stride
 // without matrix queries on every idle frame.
 const arms=[];
 for(const side of ['L','R']){
  const bone=rig['LowerArm.'+side].bone;
  const axis=new Vector3(1,0,0).applyQuaternion(model.getWorldQuaternion(new Quaternion()));
  axis.applyQuaternion(bone.parent.getWorldQuaternion(new Quaternion()).invert());
  // The wrist hinges about the same line across the body.
  const hand=rig['Fist.'+side]?.bone;
  const hinge=hand&&new Vector3(1,0,0).applyQuaternion(model.getWorldQuaternion(new Quaternion())).applyQuaternion(bone.getWorldQuaternion(new Quaternion()).invert());
  arms.push({bone,axis,hand,hinge});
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

// Aim from the front of the face. The origin of the rig is between
// the feet, and the difference matters most at conversational distance.
export const gazePitch=(dy,distance)=>clamp(-Math.atan2(dy,Math.max(.35,distance-.135)),.36);

export function observePasserby(person,eye,dt,greeting){
 const {state:s,bones}=person,dx=eye.x-s.x,dz=eye.z-s.z,dy=eye.y-s.y-person.eyeHeight;
 const target=personGazeTarget(dx,dy,dz,s.yaw),d2=dx*dx+dz*dz;
 const front=d2<22&&d2>.12&&Math.abs(dy)<1.45&&dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw)>.5*Math.sqrt(d2);
 // On a prolonged pause the walker returns to looking down the path.
 person.attention=front?(person.attention??0)+dt:0;
 const release=MathUtils.smoothstep(person.attention,2.1,3.3);
 const focus=greeting!==null?1:1-.72*release;
 const interested=front&&d2<11&&!person.looking&&person.attention<2.8;
 const engaged=interested||greeting!==null;
 const last=person.engagement??0;
 person.engagement=engaged||last>.001?updatePersonGaze(last,engaged?1:0,dt):0;
 let yaw=target*focus,pitch=front?gazePitch(dy+(person.elder?.043:0),Math.sqrt(d2))*focus:0;
 let torso=0;
 // Let the eyes find the person before the shoulders finish turning.
 if(greeting!==null&&(!person.vendor||front)&&d2>.16&&d2<16&&!reducePersonMotion()){
  const delta=Math.atan2(dx,dz)-s.yaw;
  const facing=Math.atan2(Math.sin(delta),Math.cos(delta));
  if(!person.vendor)torso=clamp(facing*.21,.175);
  // The head eases toward its target while the feet are still pivoting.
  // Compensate for the next 80 ms of turn to avoid looking past the guest.
  yaw=clamp(facing-(person.torsoTurn??0)-.08*(s.turnRate??0),.52);
 }
 if(greeting===null){
  if(person.steps&&!front&&!reducePersonMotion()){
   // Look a little farther down the paving when descending Omotesandō.
   pitch=person.gait*(.033+.72*Math.max(0,person.steps.grade));
  }
  if(s.turnRate&&!reducePersonMotion()){
   // Look into a pivot first. The shoulders follow, then the planted feet.
   torso=clamp(s.turnRate*.041,.139);
   yaw=clamp((s.state==='turn'?0:yaw)+s.turnRate*.061,.29);
  }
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
  if(person.foldHands&&!person.serving&&!reducePersonMotion()){
   // The skewers are on the right. The other counters have the serving
   // stock to the attendant's left, level with the hand or just above it.
   const scan=MathUtils.smoothstep(Math.sin(person.animationTime*.82+person.index),.33,.98);
   const look=scan*(front?release:1);
   yaw=MathUtils.lerp(yaw,s.kind==='grill'||s.kind==='otani'?-.53:.55,look);
   pitch+=(.30-pitch)*look;
  }
 }
 // Look down just before the fingers arrive, then meet the customer's
 // eye again while the hand is still resting on the tea tin.
 if(greeting!==null&&person.interaction?.gesture==='tin'&&!reducePersonMotion()){
  const look=MathUtils.smoothstep(greeting,.024,.194)*(1-MathUtils.smoothstep(greeting,.407,.606));
  yaw=MathUtils.lerp(yaw,-.821,look);
  pitch=MathUtils.lerp(pitch,.892,look);
  torso=-.526*look;
 }
 person.torsoTurn=updatePersonGaze(person.torsoTurn??0,torso,dt*.79);
 person.gaze=updatePersonGaze(person.gaze??0,yaw,greeting!==null?dt*1.66:torso?dt*1.22:dt);
 person.pitch=updatePersonGaze(person.pitch??0,pitch,dt);
 posePersonPresence(bones,person.animationTime,person.index,person.gait??0,person.gaze,person.pitch,person,greeting);
 // Let the eyes acquire the landmark before the slower head and torso.
 directGlance(bones,(yaw+torso-person.gaze-person.torsoTurn)*.24,(pitch-person.pitch)*.24);
}

export function posePersonPresence(rig,time,phase,movement,gaze,pitch=0,person,greeting=null){
 const elder=person?.elder,vendor=person?.vendor,torsoTurn=person?.torsoTurn??0;
 const stillness=reducePersonMotion()?0:1-Math.max(0,Math.min(1,movement))*.65;
 const breath=Math.sin(time*1.25+phase),sway=Math.sin(time*.48+phase*.7);
 const glance=Math.max(0,Math.sin(time*.62+phase*2.1))**6;
 rig.Torso.bone.scale.y*=1+breath*.004;
 rig.Torso.bone.rotateZ(sway*.014*stillness);
 if(elder)rig.Torso.bone.rotateX(.07);
 // The idle clip raises the chin slightly and shifts the shoulders.
 // Bring those offsets back to neutral while following a specific point.
 const looking=Math.min(1,Math.abs(torsoTurn)*8);
 // Once face-to-face the relative angle is nearly zero. The walker
 // is still addressing someone, so ease out the idle sideways glance.
 const attention=Math.max(person?.engagement??0,greeting===null?0:Math.min(1,5*greeting,5*(1-greeting)));
 const free=(1-Math.min(1,Math.abs(gaze)/.32))*(1-attention);
 rig.Head.bone.rotateY(gaze+(Math.sin(time*.36+phase)*.039+glance*(phase%2?.17:-.17))*free*stillness);
 rig.Head.bone.rotateX(pitch+.037*looking+(glance*.055+breath*.01)*free-(elder?.04:0));
 const w=workspaces.get(rig);
 if(!w)return;
 w.time=time;w.phase=phase;w.vendor=vendor;w.palms=0;w.attention=attention;
 // A brief acknowledgement on approach, without stopping the walker
 // or breaking an observation or an exchange already in progress.
 const met=person?.attention??0;
 const hello=met>0&&met<1.52&&!person?.serving&&!person?.looking&&attention>0&&stillness?
  attention*Math.sin(met/1.52*Math.PI)**2:0;
 if(hello)rig.Head.bone.rotateX(.045*hello);
 w.hello=.46*hello;
 animateFace(w.face,time,phase,w.hello);
 if(vendor){if(torsoTurn)rig.Torso.bone.rotateY(torsoTurn);return;}
 const tilt=stillness*(phase%2?1:-1);
 w.palms=PALM_IN;
 rig.Torso.bone.rotateY(.042*tilt*(1-looking)*(1-attention)+torsoTurn);
 rig.Torso.bone.rotateZ(.024*tilt);
 for(let i=0;i<2;i++){
  const {bone,axis,hand,hinge}=w.arms[i];
  let wrist=.07*stillness;
  let bend=((i===phase%2?.24:.065)+Math.sin(time*.87+phase+i*2)*.044)*stillness;
  // Relax the elbow on the backswing. The forearm trails the shoulder
  // slightly as weight changes sides.
  if(person?.steps&&movement>.01&&stillness){
   const {stride,balance,trail}=person.steps,side=i===0?-1:1,late=side*(trail??stride);
   bend+=(.17+(elder?.05:0)+late*.15+side*balance*.04)*movement;
   // The hand drags behind the forearm, then flicks through at each end.
   wrist+=MathUtils.clamp(late-side*stride,-.7,.7)*.32*movement;
  }
  bone.quaternion.premultiply(w.rotation.setFromAxisAngle(axis,-bend));
  // A sketchbook keeps the hand it was fitted to.
  if(!hand||person?.holdsBook&&i===0)continue;
  hand.rotateY((i===0?1:-1)*PALM_IN);
  if(wrist)hand.quaternion.premultiply(w.rotation.setFromAxisAngle(hinge,-wrist));
 }
}

export function smileAtVisitor(rig,amount,reply=0){
 const w=workspaces.get(rig);
 if(w){
  const smile=amount+(1-amount)*(w.hello??0);
  animateFace(w.face,w.time??0,w.phase??0,smile,reply);
 }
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
 rig['Fist.R']?.bone.rotateY((w.palms??0)*reach-1.51*reach);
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
 rig[left?'Fist.L':'Fist.R']?.bone.rotateY(-sign*(1.03+(w.palms??0))*amount);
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
