import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {bindFace,animateFace,focusEyes,speechBeat,bindPersonPresence,personGazeTarget,updatePersonGaze,posePersonPresence} from './person-presence.mjs';
import {resetVisitorRig,captureVisitorPose} from './visitor-rig.mjs';

function fixture(){
 const root=new THREE.Group(),model=new THREE.Group(),torso=new THREE.Bone(),head=new THREE.Bone(),left=new THREE.Bone(),right=new THREE.Bone();
 torso.name='Torso';head.name='Head';left.name='LowerArmL';right.name='LowerArmR';root.add(model);model.add(torso);torso.add(head,left,right);
 const rig={Head:{bone:head,rest:head.quaternion.clone(),position:head.position.clone(),scale:head.scale.clone()}};
 bindPersonPresence(rig,model);return {root,rig,torso,head};
}

test('nearby forward gaze stays bounded, ignores people behind or too far and eases back',()=>{
 assert.equal(personGazeTarget(0,0,5,0),0);
 assert.equal(personGazeTarget(0,0,-2,0),0);
 assert.equal(personGazeTarget(0,0,7,0),0);
 assert.equal(personGazeTarget(0,3,2,0),0);
 const target=personGazeTarget(3,0,3,0);assert.ok(target>0&&target<=.32);
 assert.equal(personGazeTarget(3,0,3,Math.PI/4),0);
 let gaze=0;for(let i=0;i<60;i++)gaze=updatePersonGaze(gaze,target,.016);
 assert.ok(gaze>.3&&gaze<=.32);for(let i=0;i<120;i++)gaze=updatePersonGaze(gaze,0,.016);assert.ok(gaze<.001);
});

test('breathing and weight shift animate the torso without accumulating onto mixer poses',()=>{
 const {rig,torso,head}=fixture(),initial=torso.scale.y;
 captureVisitorPose(rig);posePersonPresence(rig,1,0,0,.2);
 assert.notEqual(torso.scale.y,initial);assert.ok(Math.abs(head.rotation.y)>.15);
 const pose=torso.quaternion.clone(),scale=torso.scale.clone();
 for(let i=0;i<100;i++){resetVisitorRig(rig);captureVisitorPose(rig);posePersonPresence(rig,1,0,0,.2);}
 assert.ok(torso.quaternion.angleTo(pose)<1e-7);assert.ok(torso.scale.distanceTo(scale)<1e-10);
 resetVisitorRig(rig);assert.equal(torso.scale.y,initial);
});

test('different visitors blink at different moments and expressions return to their baseline',()=>{
 const model=new THREE.Group();
 for(const name of ['Blink','Brows','Smile']){
  const bone=new THREE.Bone();bone.name=name;model.add(bone);
 }
 const face=bindFace(model);
 let independent=false,closed=0;
 for(let i=0;i<600;i++){
  animateFace(face,i/60,1,.9,.5);
  const eyes=face.eyes.scale.y;assert.ok(eyes>.04&&eyes<=1);
  assert.ok(face.brows.position.y>face.browY&&face.mouth.scale.y>1);
  if(eyes<.2)closed++;
  animateFace(face,i/60,2);
  if(eyes<.2&&face.eyes.scale.y===1)independent=true;
 }
 assert.ok(closed>0&&closed<40&&independent);
 assert.equal(face.brows.position.y,face.browY);
 assert.deepEqual(face.mouth.scale.toArray(),[1,1,1]);
});

test('a reply has distinct syllables and a pause, with the eyes free to look in either direction',()=>{
 const model=new THREE.Group();
 for(const name of ['Blink','Brows','Smile','Speech','Gaze']){
  const bone=new THREE.Bone();bone.name=name;model.add(bone);
 }
 const face=bindFace(model);
 for(const n of [-1,0,.46,1,2])assert.equal(speechBeat(n),0);
 for(const sign of [-1,1]){
  focusEyes(face,sign,sign);
  assert.equal(face.pupils.rotation.y,.035*sign);
  assert.equal(face.pupils.rotation.x,.014*sign);
 }
 const motion=[];
 for(let i=0;i<=100;i++){
  animateFace(face,i/50,1,.6,speechBeat(i/100));
  motion.push(-face.jaw.position.y);
 }
 assert.ok(Math.max(...motion)>.018&&Math.max(...motion)<=.023);
 assert.ok(motion.filter((n,i)=>n>.006&&n>motion[i-1]&&n>motion[i+1]).length>=4);
 assert.equal(face.jaw.position.length(),0);
});

test('a visitor who is already facing the listener holds their gaze during a reply',()=>{
 const {rig,head}=fixture(),time=(2.5*Math.PI-2.1)/.62;
 captureVisitorPose(rig);
 posePersonPresence(rig,time,1,0,0);
 assert.ok(Math.abs(head.rotation.y)>.1,'the idle animation glances to the side');
 resetVisitorRig(rig);
 posePersonPresence(rig,time,1,0,0,0,{vendor:false},.5);
 assert.ok(Math.abs(head.rotation.y)<.001);
});
