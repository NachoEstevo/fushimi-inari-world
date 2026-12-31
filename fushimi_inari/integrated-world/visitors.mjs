import {installVisitorContacts} from './visitor-contacts.mjs';
import {planNotebookJourney} from './visitor-journey.mjs';
import {bindNotebook} from './visitor-notebook.mjs';
import {bindIdleHands} from './visitor-idle-hands.mjs';
import {dressVisitor,visitorFiles,visitorTemplate} from './visitor-wardrobe.mjs';
import {bindVisitorRig,resetVisitorRig,captureVisitorPose,poseWalkingVisitor,setVisitorStride} from './visitor-rig.mjs?v=82';
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {openVisitorModels} from './visitor-models.mjs';
import {lowerPrecinct,visitorClearance,planVisitorRoutes,createVisitorState,moveVisitor,planViewStop} from './visitor-navigation.mjs';
import {createPersonInteraction,posePersonGreeting} from './person-interaction.mjs?v=living-20261105';
import {bindPersonPresence,observePasserby} from './person-presence.mjs';
import {rigidPoint} from './spatial.mjs';

function precinctView(assembly,route){
 const {zone,points}=route,objects=assembly.legacy?.interactables;
 if(zone==='entrance'){
  const fox=objects?.find(o=>o.userData.foxStatue&&o.position.x>0);
  if(fox)return fox.getWorldPosition(new THREE.Vector3()).toArray();
 }
 if(zone==='reception'){
  const stamp=objects?.find(o=>o.parent?.name==='Mapped shrine reception'&&o.position.y>1.25);
  if(stamp)return stamp.getWorldPosition(new THREE.Vector3()).toArray();
 }
 if(zone==='temizuya'){
  const ladle=objects?.find(o=>o.userData.ladle&&o.position.y>1);
  if(ladle)return ladle.getWorldPosition(new THREE.Vector3()).toArray();
  const [x,y,z]=assembly.spatial.byId.temizuya.target;
  return [x,y+.96,z];
 }
 // Aim at a real light housing on the near face of each building.
 // These locations already include the mapped placement and rotation.
 const lights=zone==='romon'?assembly.romonLamps?.hanging:
  zone==='gehaiden'?assembly.gehaidenLamps:zone==='reception'?assembly.inventory?.reception?.merchantEmitters:null;
 if(!lights?.length)return null;
 const [x,,z]=points[Math.floor(points.length/2)];
 const distance=p=>Math.hypot(x-p[0],z-p[2]);
 return lights.reduce((a,b)=>distance(a)<distance(b)?a:b);
}

export function installVisitors(assembly,district){
 // A quiet callback for a visitor returning through Rōmon after walking
 // to the pair at Naihaiden. No journal entry or automatic prompt.
 const hall=assembly.spatial.byId.naihaiden;
 const steps=hall?.source&&rigidPoint([0,3,-19.8],hall.source,hall.target,hall.yaw);
 let metRomonVisitor=false,passedSteps=false;
 const visitedSteps=()=>passedSteps;
 const {okusha,summit}=assembly.spatial.byId;
 const near=(x,z,site)=>site&&Math.abs(site.target[0]-x)<25&&Math.abs(site.target[2]-z)<25;
 const clear=!district&&visitorClearance(assembly,(x,z)=>lowerPrecinct(x,z)||near(x,z,okusha)||near(x,z,summit));
 const routes=district?.routes??planVisitorRoutes(assembly,clear),people=routes.map((route,i)=>{
  const root=new THREE.Group();root.name=`Visitor ${i+1} · ${route.zone}`;(district?.group??assembly.root).add(root);
  // Leave a clear sightline through the first torii when arriving there.
  const start=route.zone==='entrance'?Math.floor(route.points.length*.66):0;
  const state=createVisitorState(route,i,start),landmark=district?route.lookAt:precinctView(assembly,route);
  const person={root,state,index:i,landmark,stop:planViewStop(route,landmark),paving:district?.height??assembly.surfaces.height};
  if(route.rest!==undefined)person.rest=route.rest;
  if(route.zone==='reception')person.notebook=planNotebookJourney(person,assembly,clear);
  person.interaction=createPersonInteraction({seed:i,zone:route.zone,visitedSteps,notebook:person.notebook});
  root.position.set(state.x,state.y,state.z);
  root.rotation.y=state.yaw;root.visible=false;
  root.userData.interactable=person.interaction.data;assembly.legacy?.interactables?.push(root);
  return person;
 });
 if(!district)document.body.dataset.visitors=JSON.stringify({count:people.length,zones:routes.map(r=>r.zone),mode:'validated paths; pause, stroll and yield to other visitors',radius:.48});
 const models=openVisitorModels(assembly.root),wardrobe=new Set();
 let disposed=false;
 const templates=visitorFiles.map(file=>models.load(file).catch(error=>({error})));
 const ready=Promise.all(people.map((p,i)=>templates[visitorTemplate(p.state.route.outfit??p.state.route.zone)].then(source=>{
  if(disposed||!source)return;
  if(source.error)throw source.error;
  const asset=models.fit(source);
  const model=clone(asset.scene),bounds=asset.bounds,height=bounds.max.y-bounds.min.y,scale=(i%2?1.64:1.76)/height;
  p.eyeHeight=height*scale*.874;model.scale.setScalar(scale);model.position.y=-bounds.min.y*scale;p.root.add(model);
  // City streets can overlap in plan (notably the two station levels).
  // Cull the whole outfit against a roomy rest-pose hull. Recomputing the
  // bounds of a skinned body for every arm swing would defeat the saving.
  const hull=district&&bounds.getBoundingSphere(new THREE.Sphere());
  if(hull)hull.radius*=1.16;
  model.traverse(o=>{
   if(!o.isMesh)return;
   o.castShadow=o.receiveShadow=true;
   if(hull&&o.isSkinnedMesh)o.boundingSphere=hull;
   o.frustumCulled=!!district;
  });
  p.elder=dressVisitor(model,p.state.route.outfit??p.state.route.zone,wardrobe);
  setVisitorStride(p.state,model,p.elder);
  p.mixer=new THREE.AnimationMixer(model);
  const idle=asset.animations.find(a=>/idle/i.test(a.name))??asset.animations[0];
  p.idle=idle;
  if(idle){const action=p.mixer.clipAction(idle);action.play();action.time=i*.63%idle.duration;action.timeScale=.9+i*.04;}
  p.mixer.update(0);
  p.bones=bindPersonPresence(bindVisitorRig(model),model);
  if(p.notebook)p.showBook=bindNotebook(p,model,wardrobe);
  else p.restHands=bindIdleHands(p,model,height*scale);
 }).catch(error=>console.warn('Visitor asset unavailable',error))));
 for(const p of people)p.blockers=people.filter(q=>q!==p).map(q=>q.state);
 const contacts=installVisitorContacts(district?.group??assembly.root);
 let lastTime=null,wasBlocked=false;
 return {update(camera,time,options){
  if(disposed)return;
  const blocked=options?.blocked??false;
  const dt=lastTime===null||blocked||wasBlocked?0:Math.min(.05,Math.max(0,time-lastTime));lastTime=time;wasBlocked=blocked;
  for(const p of people)p.interaction.advance(dt,blocked,options?.light);
  if(blocked)return;
  const eye=camera.position;
  if(metRomonVisitor&&!passedSteps&&steps&&Math.abs(eye.y-steps[1])<2.2){
   passedSteps=(eye.x-steps[0])**2+(eye.z-steps[2])**2<36;
  }
  for(const p of people){
   p.notebook?.travel(eye);
   const s=p.state,dx=eye.x-s.x,dz=eye.z-s.z,d=Math.hypot(dx,dz);
   p.root.visible=!!p.bones&&d<(p.rest===undefined?65:26)&&Math.abs(eye.y-s.y-1.7)<26;if(!p.root.visible||!p.mixer)continue;
   const greeting=p.interaction.progress();
   if(greeting!==null&&s.route.zone==='romon')metRomonVisitor=true;
   moveVisitor(p,eye,dt,greeting);
   p.root.position.set(s.x,s.y,s.z);p.root.rotation.y=s.yaw;
   p.animationDebt=(p.animationDebt??0)+dt;
   if(p.animationDebt<=0||(d>=20&&p.animationDebt<1/15))continue;
   const animationDt=Math.min(.1,p.animationDebt);p.animationDebt=0;p.animationTime=(p.animationTime??0)+animationDt;
   // Restore the last mixer pose; static tracks may not be written again.
   resetVisitorRig(p.bones);p.mixer.update(animationDt);captureVisitorPose(p.bones);
   poseWalkingVisitor(p,animationDt,d);
   observePasserby(p,eye,animationDt,greeting);
   posePersonGreeting(p.bones,greeting,p.interaction.gesture);
   p.showBook?.(animationDt,greeting,d);
   p.restHands?.(animationDt,greeting,d);
  }
  contacts.update(camera,time,people);
 },count:people.length,people,routes,ready,contactMesh:contacts.mesh,dispose(){
  if(disposed)return;disposed=true;contacts.dispose();
  for(const p of people){p.mixer?.stopAllAction();if(p.mixer)p.mixer.uncacheRoot(p.mixer.getRoot());const skeletons=new Set();p.root.traverse(o=>{if(o.isSkinnedMesh)skeletons.add(o.skeleton);});for(const skeleton of skeletons)skeleton.dispose();p.root.removeFromParent();}
  const roots=new Set(people.map(p=>p.root)),interactables=assembly.legacy?.interactables;
  if(interactables)for(let i=interactables.length-1;i>=0;i--)if(roots.has(interactables[i]))interactables.splice(i,1);
  for(const material of wardrobe)material.dispose();models.dispose();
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
