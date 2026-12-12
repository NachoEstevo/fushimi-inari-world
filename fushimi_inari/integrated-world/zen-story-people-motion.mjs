import {AnimationMixer} from 'three';
import {bindVisitorRig,captureVisitorPose,resetVisitorRig} from './visitor-rig.mjs';
import {turnToward} from './visitor-navigation.mjs';
import {bindAkiCamera} from './zen-story-camera.mjs';
import {bindPersonPresence,directGlance,personGazeTarget,posePersonPresence,posePersonRemark,reducePersonMotion,smileAtVisitor,speechBeat,updatePersonGaze} from './person-presence.mjs';
import {posePersonGreeting} from './person-interaction.mjs';

// The traveler shares the prepared GLB and its idle clip, never a walker's
// mixer time, gesture or last animated pose.
export function animateAki(group,model,clip){
 const mixer=new AnimationMixer(model);
 mixer.clipAction(clip).play();mixer.update(0);
 const rig=bindPersonPresence(bindVisitorRig(model),model);
 const checkCamera=bindAkiCamera(model,rig);
 let time=0,gaze=0,pitch=0,started=-10,gesture=null,lastSite=null,debt=0;
 let right=0,left=0,tilt=0,nod=0;
 function react(next){started=time;gesture=next;}
 return {react,update(dt,camera,site,talking){
  const dx=camera.position.x-group.position.x,dz=camera.position.z-group.position.z;
  const distance=Math.hypot(dx,dz),home=site==='view'?-Math.PI/2:-2.06;
  if(lastSite!==site){
   group.rotation.y=home;lastSite=site;gaze=pitch=left=right=tilt=nod=0;gesture=null;
  }
  debt+=Math.max(0,Math.min(.05,dt));
  if(distance>18&&debt<1/15)return;
  dt=debt;debt=0;time+=dt;
  const age=time-started,reduced=reducePersonMotion();
  const waving=gesture==='wave'&&age<1.9;
  const toward=Math.atan2(dx,dz),angle=Math.atan2(Math.sin(toward-home),Math.cos(toward-home));
  const nearby=distance<3.5&&Math.abs(angle)<1.55;
  const target=talking||waving?toward:nearby?home+angle*.8:home;
  group.rotation.y=turnToward(group.rotation.y,distance>.34?target:home,dt);
  const dy=camera.position.y-group.position.y-1.54;
  const looking=personGazeTarget(dx,dy,dz,group.rotation.y);
  gaze=updatePersonGaze(gaze,looking,dt);
  pitch=updatePersonGaze(pitch,nearby||talking?-Math.max(-.18,Math.min(.18,Math.atan2(dy,distance))):0,dt);
  resetVisitorRig(rig);mixer.update(dt);captureVisitorPose(rig);
  posePersonPresence(rig,time,4,0,gaze,pitch);
  // A quick answer can arrive halfway through the greeting. Ease both
  // arms back from their actual poses before bringing the next hand up.
  const beat=Math.min(1,age/1.6),lift=!reduced&&talking?Math.sin(beat*Math.PI):0;
  const blend=1-Math.exp(-(gesture==='camera'?7:13)*dt),reply=gesture==='reply';
  const arm=gesture==='again'||gesture==='camera'?0:site==='return'?lift*.64:lift;
  const useLeft=site==='view'?!reply:reply;
  right+=((useLeft?0:arm)-right)*blend;
  left+=((useLeft?arm:0)-left)*blend;
  tilt+=((reply?lift*.075:0)-tilt)*blend;
  nod+=(.105*Math.sin(beat*Math.PI*2)**2*lift-nod)*blend;
  if(right>.005)posePersonRemark(rig,right);
  if(left>.005)posePersonRemark(rig,left,true);
  rig.Head.bone.rotateZ(tilt);rig.Head.bone.rotateX(nod);
  if(waving)posePersonGreeting(rig,age/1.9,'wave');
  else if(talking)smileAtVisitor(rig,.6,speechBeat(Math.min(age/2.16,1)));
  const focus=checkCamera(dt,talking&&gesture==='camera'&&age<1.88,reduced);
  directGlance(rig,(looking-gaze)*.26,-.004+.018*focus);
  if(focus){
   rig.Head.bone.rotateX((.69-pitch)*focus);
   rig.Head.bone.rotateY((-.04-gaze)*focus);
   rig.Head.bone.rotateZ(.105*focus);
  }
 },dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);}};
}
