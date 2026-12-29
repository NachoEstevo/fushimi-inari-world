import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {openVisitorModels} from './visitor-models.mjs';
import {dressVisitor,visitorFiles,visitorTemplate} from './visitor-wardrobe.mjs';
import {bindVisitorRig,captureVisitorPose,resetVisitorRig} from './visitor-rig.mjs';
import {bindPersonPresence,posePersonPresence} from './person-presence.mjs';
import {bindIdleHands} from './visitor-idle-hands.mjs';

// Fellow passengers in the arriving carriage. They reuse the visitor models the
// walk already loads (shared cache, no new download) and ride inside the train
// group, so they move with the car on arrival and on the return journey.
// Positions are in train-local metres: x across the car (+ toward platform 2),
// z along the formation. They keep clear of the arrival aisle, the doorway and
// the return seat path planned by zen-return-boarding.mjs.
export const TRAIN_PASSENGERS=Object.freeze([
 // Leaning beside the closed door on the far side, phone-height gaze.
 Object.freeze({site:'train-commuter',x:-1.05,dz:-.42,face:[1,-.25],height:1.72}),
 // Holding a strap in the preceding bay, facing the windows.
 Object.freeze({site:'train-student',x:-.18,dz:-2.75,face:[1,.1],height:1.6}),
 // A visitor in kimono, also bound for the shrine.
 Object.freeze({site:'train-visitor',x:.62,dz:-4.6,face:[-.4,1],height:1.58})
]);

// Riders of the JR local waiting at Inari. They stay on board, in the aisle
// between doors, so its clear windows look into a train in service.
export const JR_PASSENGERS=Object.freeze([
 Object.freeze({site:'jr-student',x:.36,car:1,z:.55,face:[1,.2],height:1.61}),
 Object.freeze({site:'jr-commuter',x:-.30,car:1,z:-4.1,face:[1,-.3],height:1.68}),
 Object.freeze({site:'jr-traveller',x:.30,car:2,z:-4.7,face:[1,.35],height:1.63}),
 Object.freeze({site:'jr-shopper',x:.12,car:0,z:4.5,face:[1,-.15],height:1.73})
]);

export function trainPassengerLayout(train,riders=TRAIN_PASSENGERS){
 if(riders!==TRAIN_PASSENGERS)return riders.map(p=>({...p,position:[p.x,0,train.carCenters[p.car]+p.z],yaw:Math.atan2(p.face[0],p.face[1])}));
 const center=train.carCenters[train.selectedCar],door=center+train.doorOffsets[train.selectedDoor];
 return TRAIN_PASSENGERS.map(p=>({...p,position:[p.x,0,door+p.dz],yaw:Math.atan2(p.face[0],p.face[1])}));
}

export function installTrainPassengers({station,root,loadAsset,riders=TRAIN_PASSENGERS,line='Keihan',range=70}){
 const group=station?.trainGroup,train=station?.spec?.train;
 const stats={passengers:0,ready:false,error:null};
 if(!group||!train)return {stats,ready:Promise.resolve(stats),update(){},dispose(){}};
 const layout=trainPassengerLayout(train,riders),models=openVisitorModels(root,loadAsset),owned=new Set(),people=[];
 let disposed=false;
 const ready=Promise.all(layout.map((spot,i)=>models.load(visitorFiles[visitorTemplate(spot.site)]).then(source=>{
  if(disposed)return;
  const asset=models.fit(source),model=clone(asset.scene),b=asset.bounds,scale=spot.height/(b.max.y-b.min.y);
  model.scale.setScalar(scale);model.position.y=-b.min.y*scale;
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});
  const elder=dressVisitor(model,spot.site,owned);
  const holder=new THREE.Group();holder.name=`${line} passenger ${i+1} · ${spot.site}`;
  holder.position.set(...spot.position);holder.rotation.y=spot.yaw;holder.add(model);group.add(holder);
  const mixer=new THREE.AnimationMixer(model),idle=asset.animations.find(a=>/idle/i.test(a.name))??asset.animations[0];
  if(idle){const action=mixer.clipAction(idle);action.play();action.time=(i*1.37)%idle.duration;action.timeScale=.85+i*.06;}
  mixer.update(0);
  // Standing for the whole ride, so the pause never runs out.
  const person={holder,root:holder,mixer,index:i,elder,animationTime:i*2.3,state:{state:'pause',pause:Infinity}};
  person.bones=bindPersonPresence(bindVisitorRig(model),model);
  person.hands=bindIdleHands(person,model,spot.height);
  people.push(person);stats.passengers++;
 }))).then(()=>{stats.ready=true;return stats;},error=>{stats.error=String(error);console.warn('Train passengers unavailable',error);return stats;});
 const world=new THREE.Vector3();let debt=0;
 return {stats,ready,people,update(camera,dt){
  if(disposed||!people.length)return;
  group.getWorldPosition(world);
  // Animate only while the carriage is near; the idle clip is subtle at range.
  const near=camera.position.distanceToSquared(world)<range*range;
  for(const p of people)p.holder.visible=near;
  if(!near)return;
  debt+=Math.min(.1,Math.max(0,dt));if(debt<1/30)return;
  for(const p of people){
   const distance=camera.position.distanceTo(p.holder.getWorldPosition(world));
   p.animationTime+=debt;
   resetVisitorRig(p.bones);p.mixer.update(debt);captureVisitorPose(p.bones);
   posePersonPresence(p.bones,p.animationTime,p.index,0,0,0,p);
   p.hands?.(debt,null,distance);
  }
  debt=0;
 },dispose(){
  if(disposed)return;disposed=true;
  for(const p of people){p.mixer.stopAllAction();p.mixer.uncacheRoot(p.mixer.getRoot());const skeletons=new Set();p.holder.traverse(o=>{if(o.isSkinnedMesh)skeletons.add(o.skeleton);});for(const s of skeletons)s.dispose();p.holder.removeFromParent();}
  for(const m of owned)m.dispose();models.dispose();
 }};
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
