import {visitorContacts} from './visitor-contacts.mjs';
import {AnimationMixer} from 'three';
import {poseWalkingVisitor,bindVisitorRig,captureVisitorPose,resetVisitorRig} from './visitor-rig.mjs';
import {trackWalker,preparePassing,yieldToWalker} from './visitor-yield.mjs';
import {turnToward,apronHeight} from './visitor-navigation.mjs';
import {bindAkiCamera} from './zen-story-camera.mjs';
import {bindPersonPresence,directGlance,gazePitch,personGazeTarget,posePersonPresence,posePersonRemark,reducePersonMotion,smileAtVisitor,speechBeat,updatePersonGaze} from './person-presence.mjs';
import {posePersonGreeting} from './person-interaction.mjs';

// The traveler shares the prepared GLB and its idle clip, never a walker's
// mixer time, gesture or last animated pose.
export function animateAki(group,model,clip,assembly,clear){
 const mixer=new AnimationMixer(model);
 mixer.clipAction(clip).play();mixer.update(0);
 const rig=bindPersonPresence(bindVisitorRig(model),model);
 const checkCamera=bindAkiCamera(model,rig);
 const walker={},state={phase:0,travel:0};
 const traveller={root:group,mixer,bones:rig,index:0,state,blockers:[]};
 const unwatch=visitorContacts(assembly?.root)?.watch(traveller);
 if(assembly?.isWalkable&&clear){
  preparePassing(traveller,assembly,clear,walker);
 }
 let time=0,gaze=0,pitch=0,started=-10,gesture=null,lastSite=null,debt=0;
 let right=0,left=0,tilt=0,nod=0,smile=0;
 function react(next){started=time;gesture=next;}
 return {react,update(dt,camera,site,talking){
  const dx=camera.position.x-group.position.x,dz=camera.position.z-group.position.z;
  const distance=Math.hypot(dx,dz),home=site==='view'?-Math.PI/2:-2.06;
  const place=site==='return'?'station':site;
  if(lastSite!==place){
   group.rotation.y=home;
   Object.assign(state,group.position);state.yaw=home;
   traveller.aside=traveller.steps=null;
   traveller.paving=site==='view'?(x,z)=>apronHeight(assembly,x,z):null;
   trackWalker(walker,camera.position,0);
   lastSite=place;gaze=pitch=left=right=tilt=nod=smile=traveller.engagement=0;gesture=null;
  }
  trackWalker(walker,camera.position,dt);
  const passing=yieldToWalker(traveller,dt,talking?0:null);
  group.position.copy(state);
  debt+=Math.max(0,Math.min(.05,dt));
  if(distance>18&&debt<1/15)return;
  dt=debt;debt=0;time+=dt;
  const age=time-started,reduced=reducePersonMotion();
  const waving=gesture==='wave'&&age<1.9;
  const toward=Math.atan2(dx,dz),angle=Math.atan2(Math.sin(toward-home),Math.cos(toward-home));
  const nearby=distance<3.5&&Math.abs(angle)<1.55;
  const target=talking||waving?toward:nearby?home+angle*.8:home;
  if(!passing||traveller.aside.time===1){
   group.rotation.y=turnToward(group.rotation.y,distance>.34?target:home,dt);
  }
  state.yaw=group.rotation.y;
  const dy=camera.position.y-group.position.y-1.54;
  const looking=personGazeTarget(dx,dy,dz,group.rotation.y);
  gaze=updatePersonGaze(gaze,looking,dt);
  pitch=updatePersonGaze(pitch,nearby||talking||waving?gazePitch(dy,distance):0,dt);
  traveller.engagement=updatePersonGaze(traveller.engagement,talking||waving||nearby?1:0,dt);
  resetVisitorRig(rig);mixer.update(dt);captureVisitorPose(rig);
  if(traveller.passing&&distance<10)poseWalkingVisitor(traveller,dt,distance);
  posePersonPresence(rig,time,4,0,gaze,pitch,traveller);
  // A quick answer can arrive halfway through the greeting. Ease both
  // arms back from their actual poses before bringing the next hand up.
  const beat=Math.min(1,age/1.6),lift=!reduced&&talking?Math.sin(beat*Math.PI):0;
  const blend=1-Math.exp(-(gesture==='camera'?7:13)*dt),reply=gesture==='reply';
  const arm=gesture==='again'||gesture==='camera'?0:site==='return'?lift*.64:lift;
  const useLeft=site==='view'?!reply:reply;
  right+=((useLeft?0:arm)-right)*blend;
  left+=((useLeft?arm:0)-left)*blend;
  const listen=talking&&!reduced&&age>1.6?Math.min(1,(age-1.6)*2):0;
  tilt+=((reply?lift*.075:0)+listen*.036*Math.cos(age*1.13)-tilt)*blend;
  nod+=(.105*Math.sin(beat*Math.PI*2)**2*lift-nod)*blend;
  if(right>.005)posePersonRemark(rig,right);
  if(left>.005)posePersonRemark(rig,left,true);
  rig.Head.bone.rotateZ(tilt);rig.Head.bone.rotateX(nod);
  // Settle into a listening expression after the last syllable, then
  // carry the smile across a quick answer or the start of a wave.
  const greet=gesture==='again'?.16:.28;
  const warmth=talking?.37+greet*lift:nearby?.16:0;
  smile+=(warmth-smile)*blend;
  if(waving)posePersonGreeting(rig,age/1.9,'wave',smile);
  else if(smile>.002)smileAtVisitor(rig,smile,talking?speechBeat(age/2.16):0);
  const focus=checkCamera(dt,talking&&gesture==='camera'&&age<1.88,reduced);
  directGlance(rig,(looking-gaze)*.26,-.004+.018*focus);
  if(focus){
   rig.Head.bone.rotateX((.69-pitch)*focus);
   rig.Head.bone.rotateY((-.04-gaze)*focus);
   rig.Head.bone.rotateZ(.105*focus);
  }
 },dispose(){unwatch?.();mixer.stopAllAction();mixer.uncacheRoot(model);}};
}
