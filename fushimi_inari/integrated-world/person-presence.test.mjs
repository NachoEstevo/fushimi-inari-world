import {moveVisitor} from './visitor-navigation.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {bindFace,animateFace,focusEyes,followSpeech,speechBeat,bindPersonPresence,personGazeTarget,updatePersonGaze,posePersonPresence,observePasserby} from './person-presence.mjs';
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

test('equal volume speech can round or spread the lips without disturbing jaw height or the next line',()=>{
 const model=new THREE.Group();
 for(const name of ['Blink','Brows','Smile','Speech']){
  const bone=new THREE.Bone();bone.name=name;model.add(bone);
 }
 const face=bindFace(model),ctx={currentTime:0};
 for(const sampleRate of [24000,48000]){
  const speak=hz=>{
   const data=Float32Array.from({length:sampleRate/4},(_,i)=>.32*Math.sin(2*Math.PI*i*hz/sampleRate));
   const stop=followSpeech(model,ctx,{sampleRate,getChannelData:()=>data},0,.25);
   ctx.currentTime+=.11;animateFace(face,1,1);
   return {stop,width:face.mouth.scale.x,y:face.jaw.position.y};
  };
  const soft=speak(160),bright=speak(800);
  assert.equal(soft.y,bright.y);
  assert.ok(soft.y<-.02&&soft.width<bright.width-.15);
  soft.stop();animateFace(face,1,1);assert.equal(face.mouth.scale.x,bright.width);
  bright.stop();animateFace(face,1,1);
  assert.equal(face.mouth.scale.x,1);
  assert.equal(face.jaw.position.length(),0);
 }
});

test('eyes and shoulders lead a turn, then disengage gradually from a stationary passerby',()=>{
 const {rig,torso,head}=fixture(),state={x:0,y:0,z:0,yaw:0,state:'turn',turnRate:2.8};
 const person={bones:rig,state,eyeHeight:1.5,animationTime:1,index:0,gaze:0,pitch:0};
 const eye={x:-1,y:1.5,z:2};
 captureVisitorPose(rig);
 function step(){
  resetVisitorRig(rig);observePasserby(person,eye,.04,null);
 }
 for(let i=0;i<6;i++)step();
 assert.ok(torso.rotation.y>.05&&head.rotation.y>torso.rotation.y);
 state.state='pause';state.turnRate=0;
 for(let i=0;i<33;i++)step();
 assert.ok(person.gaze<-.29);
 for(let i=0;i<72;i++){
  const previous=person.gaze;step();
  assert.ok(Math.abs(previous-person.gaze)<.015);
 }
 assert.ok(person.gaze>-.12&&person.gaze<-.06);
});

test('greeting a guest on either side turns toward them without looking past them',()=>{
 for(const sign of [-1,1])for(const dt of [1/60,1/30,.05]){
  const {rig,torso,head}=fixture(),state={x:0,y:0,z:0,yaw:0,state:'walk'};
  const person={bones:rig,state,eyeHeight:1.5,animationTime:0,index:0,gaze:0,pitch:0};
  const eye={x:sign*2,y:1.5,z:0};
  captureVisitorPose(rig);
  for(let t=dt;t<1.80;t+=dt){
   resetVisitorRig(rig);person.animationTime=t;
   moveVisitor(person,eye,dt,t/1.8);
   observePasserby(person,eye,dt,t/1.8);
   const offset=sign*(state.yaw+torso.rotation.y+head.rotation.y)-Math.PI/2;
   assert.ok(offset<.055,'turn stops on the player');
   if(t>.56)assert.ok(Math.abs(offset)<.055,'held gaze stays within three degrees');
  }
 }
});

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
