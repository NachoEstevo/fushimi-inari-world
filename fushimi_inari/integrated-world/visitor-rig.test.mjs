import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Vector3,AnimationMixer,Quaternion,Group,Box3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {bindVisitorRig,resetVisitorRig,captureVisitorPose,poseVisitorGait,setVisitorStride} from './visitor-rig.mjs';
import {gaitRadiansPerMeter} from './visitor-navigation.mjs';
import {bindPersonPresence} from './person-presence.mjs';
for(const name of ['Casual_Male','Casual_Female','Kimono_Female'])test(`${name}: loaded joints and actual skinned vertices alternate during walking`,async()=>{
 const b=fs.readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
 const asset=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const rig=bindVisitorRig(asset.scene);assert.ok(rig['UpperLeg.L'].bone.name==='UpperLegL');
 const vertices=()=>{asset.scene.updateMatrixWorld(true);const result=[];asset.scene.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();const v=new Vector3();for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,v);result.push(v.clone());}}});return result;};
 const rest=vertices();poseVisitorGait(rig,Math.PI/2,1);const left=vertices();
 resetVisitorRig(rig);poseVisitorGait(rig,3*Math.PI/2,1);const right=vertices();
 assert.ok(left.filter((v,i)=>v.distanceTo(right[i])>.05).length>20,'walking must visibly deform mesh, not just translate the root');
 resetVisitorRig(rig);const reset=vertices();assert.ok(reset.every((v,i)=>v.distanceTo(rest[i])<1e-5));
 poseVisitorGait(rig,1,0);assert.ok(vertices().every((v,i)=>v.distanceTo(rest[i])<1e-5));
});

for(const name of ['Casual_Male','Casual_Female','Kimono_Female'])test(`${name}: idle arm pose survives repeated gait, pauses and zero-delta updates`,async()=>{
 const b=fs.readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
 const load=()=>new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const [actual,baseline]=await Promise.all([load(),load()]);
 const mixer=new AnimationMixer(actual.scene),reference=new AnimationMixer(baseline.scene);
 mixer.clipAction(actual.animations[0]).play();reference.clipAction(baseline.animations[0]).play();
 mixer.update(0);reference.update(0);const rig=bindVisitorRig(actual.scene),expected=bindVisitorRig(baseline.scene);
 for(let frame=0;frame<360;frame++){
  const dt=frame%60===0?0:1/30;resetVisitorRig(rig);mixer.update(dt);reference.update(dt);captureVisitorPose(rig);
  for(const name of ['UpperArm.L','UpperArm.R','UpperLeg.L','UpperLeg.R','Head'])assert.ok(rig[name].bone.quaternion.toArray().every((v,i)=>Math.abs(v-expected[name].bone.quaternion.toArray()[i])<1e-6),`base pose diverged on frame ${frame}: ${name}`);
  poseVisitorGait(rig,frame*.15,frame<120||frame>240?1:0);
 }
});

test('the head stays steadier than the shoulders as weight shifts between feet',async()=>{
 const b=fs.readFileSync(new URL('../assets/models/visitors/Casual_Male.glb',import.meta.url));
 const {scene,animations}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const mixer=new AnimationMixer(scene);mixer.clipAction(animations[0]).play();mixer.update(0);
 const rig=bindPersonPresence(bindVisitorRig(scene),scene);
 const roll=bone=>new Vector3(1,0,0).applyQuaternion(bone.getWorldQuaternion(new Quaternion())).y;
 const lean=[];
 for(const phase of [Math.PI/2,3*Math.PI/2]){
  resetVisitorRig(rig);poseVisitorGait(rig,phase,1);
  lean.push({shoulders:roll(rig.Torso.bone),head:roll(rig.Head.bone)});
 }
 const shoulders=Math.abs(lean[0].shoulders-lean[1].shoulders);
 const head=Math.abs(lean[0].head-lean[1].head);
 assert.ok(shoulders>.03&&head>0&&head<shoulders*.5);
});

test('the character-space solver reuses one quaternion workspace per rig',async()=>{
 const b=fs.readFileSync(new URL('../assets/models/visitors/Casual_Male.glb',import.meta.url));
 const load=()=>new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const rigs=(await Promise.all([load(),load()])).map(asset=>bindVisitorRig(asset.scene));
 const original=Quaternion.prototype.setFromAxisAngle,targets=new Set();
 Quaternion.prototype.setFromAxisAngle=function(...args){targets.add(this);return original.apply(this,args);};
 try{
  for(let frame=0;frame<30;frame++)for(const rig of rigs){
   resetVisitorRig(rig);poseVisitorGait(rig,frame*.17,frame%3/2);
  }
  assert.equal(targets.size,2);
 }finally{Quaternion.prototype.setFromAxisAngle=original;}
});

for(const name of ['Casual_Male','Casual_Female','Kimono_Female'])test(`${name}: a planted sole stays on the ground and does not slide as the body advances`,async()=>{
 const b=fs.readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
 const {scene:model,animations}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const bounds=new Box3().setFromObject(model),height=bounds.max.y-bounds.min.y;
 const parent=new Group(),root=new Group();parent.add(root);root.add(model);
 parent.rotation.y=-2.31;parent.position.set(-280,31,-101);
 const mixer=new AnimationMixer(model);mixer.clipAction(animations[0]).play();mixer.update(0);
 const rig=bindVisitorRig(model),s={speed:.75};setVisitorStride(s,model);
 const cadence=s.radiansPerMeter??gaitRadiansPerMeter;
 let skin;model.traverse(o=>{if(o.material?.name==='Skin')skin=o;});
 const {position,skinIndex}=skin.geometry.attributes,soles={L:[],R:[]};
 for(let i=0;i<position.count;i++){
  if(position.getY(i)>bounds.min.y+.001)continue;
  const bone=skin.skeleton.bones[skinIndex.getX(i)].name;
  soles[bone.at(-1)].push(i);
 }
 for(const side of ['L','R'])assert.ok(soles[side].length>=10);
 for(const stature of [1.64,1.76]){
  model.scale.setScalar(stature/height);model.position.y=-bounds.min.y*model.scale.y;
  let planted=null;
  for(let frame=0;frame<180;frame++){
   const phase=frame*Math.PI/30,side=frame%60<30?'L':'R';
   resetVisitorRig(rig);mixer.update(.025);captureVisitorPose(rig);
   root.position.z=phase/cadence;poseVisitorGait(rig,phase,1,cadence);
   parent.updateMatrixWorld(true);skin.skeleton.update();
   const sole=index=>skin.getVertexPosition(index,new Vector3()).applyMatrix4(skin.matrixWorld);
   if(frame%30===0)planted=soles[side].map(sole);
   for(const [j,index]of soles[side].entries()){
    const point=sole(index);
    assert.ok(Math.abs(point.y-31)<.0001,'sole stays within 0.1 mm of floor');
    assert.ok(point.distanceTo(planted[j])<.0001,'stance matches actual root speed');
   }
   for(const foot of ['L','R']){
    const ankle=rig['Foot.'+foot].bone.getWorldPosition(new Vector3());
    const knee=rig['LowerLeg.'+foot].bone.getWorldPosition(new Vector3());
    assert.ok(Math.abs(knee.distanceTo(ankle)/model.scale.y-.716)<.01,'stable shin length');
    if(frame%30===15&&foot!==side)assert.ok(sole(soles[foot][0]).y>31.05,'swing clears the floor');
   }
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
