import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AnimationMixer,Group,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {planNotebookJourney} from './visitor-journey.mjs';
import {bindNotebook} from './visitor-notebook.mjs';
import {createVisitorState,moveVisitor} from './visitor-navigation.mjs';
import {createPersonInteraction,posePersonGreeting} from './person-interaction.mjs';
import {bindPersonPresence,observePasserby} from './person-presence.mjs';
import {prepareVisitorTemplate} from './visitor-appearance.mjs';
import {dressVisitor} from './visitor-wardrobe.mjs';
import {bindVisitorRig,captureVisitorPose,poseWalkingVisitor,resetVisitorRig} from './visitor-rig.mjs';

function walk({unsupported=false,obstacle=false,step=false}={}){
 const ema=new Group();ema.position.set(258,63,59);
 ema.userData.interactable={title:'Kitsune Ema'};
 const assembly={
  legacy:{interactables:[ema]},spatial:{byId:{okusha:{target:[265.8,62.4,67.12]},summit:{target:[1170.59,231.05,6.04]}}},
  isWalkable:()=>false,isPublicWalkSupport:()=>!unsupported,
  walkHeight:x=>x>900?231.123:x<260.2&&step?62.7:62.56,surfaces:{height:x=>x>900?231.05:62.395}
 };
 const route={zone:'reception',points:[[29,42.38,-12.55],[30,42.38,-12.55]]};
 const state=createVisitorState(route);
 const stop={landing:null},person={state,stop,landmark:[26.6,43.7,-15.89],blockers:[]};
 const visit=planNotebookJourney(person,assembly,()=>!obstacle);
 let time=0;
 const action=createPersonInteraction({zone:'reception',notebook:visit,now:()=>time});
 return {person,state,stop,visit:visit.travel,action,greet(){time+=2200;return action.data.directAction();}};
}
const okusha={x:257,y:64,z:62},summit={x:1171,y:233,z:12},reception={x:31,y:44,z:-12};

test('one notebook follows the lower approach, fox tablets, summit and the return to the desk',()=>{
 const {person,state,visit,action,greet,stop}=walk();
 const lines=[greet(),greet()];
 assert.match(lines[0],/sketch/);assert.equal(action.gesture,'incline');
 person.steps={};stop.landing=5;
 visit(okusha);
 assert.equal(person.state,state);assert.equal(person.stop,null);assert.equal(stop.landing,null);
 assert.equal(person.steps,null);
 assert.ok(Math.abs(person.paving(state.x,state.z)-62.535)<1e-5);
 assert.equal(person.rest,Math.atan2(258-state.x,59-state.z));
 lines.push(greet());assert.match(lines.at(-1),/Remember/);assert.equal(action.gesture,'sketch');
 const {x,z}=state;
 for(let i=0;i<180;i++)moveVisitor(person,okusha,1/60,i<100?.5:null);
 assert.equal(state.x,x);assert.equal(state.z,z);
 assert.ok(Math.abs(state.yaw-person.rest)<.01);
 visit(summit);lines.push(greet());assert.match(lines.at(-1),/page of foxes/);
 visit(reception);lines.push(greet());assert.match(lines.at(-1),/last page/);
 assert.equal(person.stop,stop);assert.equal(person.rest,undefined);assert.equal(state.x,29);
 assert.equal(new Set(lines).size,lines.length);
});

test('a quiet first encounter higher up assumes no earlier conversation or completed sketch',()=>{
 const {visit,greet}=walk();
 visit({x:259,y:141,z:63});visit(okusha);
 assert.doesNotMatch(greet(),/Remember|blank space/);
 const first=walk();first.visit(summit);assert.match(first.greet(),/dot/);
 for(const condition of [{unsupported:true},{obstacle:true},{step:true}]){
  const blocked=walk(condition);
  blocked.visit(okusha);assert.equal(blocked.state.x,29);
  assert.match(blocked.greet(),/sketch/);
 }
});

test('the pocket book rides the same backpack mesh and rests inside the fingers without clipping the sleeve',async t=>{
 const b=readFileSync(new URL('../assets/models/visitors/Casual_Male.glb',import.meta.url));
 const source=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const asset=prepareVisitorTemplate(source),model=asset.scene,root=new Group();
 const scale=1.76/(asset.bounds.max.y-asset.bounds.min.y);
 root.add(model);model.scale.setScalar(scale);model.position.y=-asset.bounds.min.y*scale;
 const owned=new Set();dressVisitor(model,'reception',owned);
 const mixer=new AnimationMixer(model);mixer.clipAction(asset.animations[0]).play();mixer.update(0);
 t.after(()=>{mixer.stopAllAction();mixer.uncacheRoot(model);for(const o of owned)o.dispose();asset.dispose();});
 const bones=bindPersonPresence(bindVisitorRig(model),model);
 const p={root,index:0,mixer,bones,eyeHeight:1.52,rest:0,animationTime:0,landmark:[0,1.4,4],
  state:{x:0,y:0,z:0,yaw:0,turnRate:0,pause:Infinity,phase:0,travel:0,state:'pause'},interaction:{gesture:'sketch'}};
 const parts={};model.traverseVisible(o=>{if(o.isMesh)parts[o.material.name]=o;});
 const {Backpack:pack,Skin,Tee}=parts,original=pack.geometry;
 const count=original.attributes.position.count,hand=bones['Fist.L'].bone;
 const show=bindNotebook(p,model,owned);
 assert.ok(pack.geometry!==original&&owned.has(pack.geometry));
 assert.equal(pack.geometry.index.count-original.index.count,65*3);
 const points=pack.geometry.attributes.position,control=pack.geometry.attributes.skinIndex;
 for(let i=count;i<points.count;i++)assert.equal(pack.skeleton.bones[control.getX(i)],hand);
 const at=new Vector3(),eye=new Vector3(0,1.7,1.8),gaze=model.getObjectByName('Gaze');
 let last,nearest=Infinity,thumb=Infinity;
 for(let i=0;i<330;i++){
  const dt=1/60,greeting=i>=126&&i<234?(i-126)/108:null;
  p.animationTime+=dt;
  resetVisitorRig(bones);mixer.update(dt);captureVisitorPose(bones);
  poseWalkingVisitor(p,dt,1.8);observePasserby(p,eye,dt,greeting);
  posePersonGreeting(bones,greeting,'sketch');show(dt,greeting,1.8);
  root.updateMatrixWorld(true);pack.skeleton.update();
  const local=hand.matrixWorld.clone().invert();
  // The fox faces out along -X and its ears point up along +Z in the
  // hand frame. Keep it readable on the way up and at the hip as well.
  assert.ok(at.set(-1,0,0).transformDirection(hand.matrixWorld).z>.72,'front cover faces the guest');
  assert.ok(at.set(0,0,1).transformDirection(hand.matrixWorld).y>.85,'fox stays upright');
  assert.ok(at.set(0,1,0).applyQuaternion(hand.quaternion).y>.65,'fingers follow the forearm');
  for(const mesh of [Skin,Tee,pack]){
   const transform=local.clone().multiply(mesh.matrixWorld);
   const a=mesh.geometry.attributes;
   const limit=mesh===pack?count:a.position.count;
   for(let j=0;j<limit;j++){
    mesh.getVertexPosition(j,at).applyMatrix4(transform);
    const gap=Math.max(Math.abs(at.x-.064)-.0205,Math.abs(at.y-.218)-.108,Math.abs(at.z-.125)-.156)*scale;
    const bone=mesh.skeleton.bones[a.skinIndex.getX(j)];
    if(bone.name==='BookThumb')thumb=Math.min(thumb,gap);
    else if(bone===hand)nearest=Math.min(nearest,gap);
    else assert.ok(gap>-.001);
   }
  }
  const book=new Vector3(.064,.218,.125).applyMatrix4(hand.matrixWorld);
  if(last)assert.ok(last.distanceTo(book)<.04);
  last=book;
  if(i>72&&i<120)assert.ok(gaze.getWorldDirection(at).angleTo(book.clone().sub(gaze.getWorldPosition(new Vector3())))<.18);
  if(i===182)assert.ok(book.y>1.26,'the visitor presents the cover above the greeting');
 }
 assert.ok(Math.abs(nearest)<.002);
 assert.ok(Math.abs(thumb)<.002);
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
