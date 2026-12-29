import {prepareVisitorTemplate} from './visitor-appearance.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {planKeihanStreetLife,streetPersonClearance,streetPersonVisible,installKeihanStreetLife,poseStreetVendor,bindStreetPersonRig} from './keihan-street-life.mjs';
import {resetVisitorRig,captureVisitorPose} from './visitor-rig.mjs';
import {posePersonGreeting} from './person-interaction.mjs';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';

const patrol=[['test-street','mapped-street',-280,-100]];
const makeAssembly=()=>({root:new THREE.Group(),colliders:[],walkHeight:()=>2,isWalkable:()=>true,
 surfaces:{segments:[{id:'mapped-street',a:[-290,2,-100],b:[-270,2,-100],distance:0,width:4,kind:'street'}]}});

test('three extra walkers use separate clear portions of existing mapped streets',()=>{
 const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url))),terrain=JSON.parse(fs.readFileSync(new URL('../geography/terrain.json',import.meta.url)));
 const surfaces=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
 const assembly={root:new THREE.Group(),colliders:[],surfaces,walkHeight:(x,z)=>surfaces.height(x,z)};
 const plan=planKeihanStreetLife(assembly),extras=plan.routes.filter(r=>['west-food-street-arrival','hommachi-between','hommachi-south-rest'].includes(r.zone));
 assert.equal(extras.length,3);
 for(const zone of ['west-food-street-arrival','west-food-street-3']){
  const route=plan.routes.find(r=>r.zone===zone);
  for(const [i,[x,,z]] of route.points.entries()){
   assert.equal(surfaces.sample(x,z).segment.id,route.id,'both shoes stay on the same street at a junction');
   if(i<2)continue;
   const [ax,,az]=route.points[i-2],[bx,,bz]=route.points[i-1];
   assert.ok((bx-ax)*(x-bx)+(bz-az)*(z-bz)>0,'offsets at a bend do not double back');
  }
 }
 for(const route of extras)for(const other of plan.routes){
  if(route===other)continue;
  const minimum=Math.min(...route.points.flatMap(a=>other.points.map(b=>Math.hypot(a[0]-b[0],a[2]-b[2]))));
  assert.ok(minimum>1.4,`${route.zone} overlaps ${other.zone}`);
 }
 const blocked=extras[0].center;assembly.colliders.push({type:'box',args:[blocked[0],blocked[2],12,12,0,blocked[1]-1,blocked[1]+3]});
 assert.ok(!planKeihanStreetLife(assembly).routes.some(r=>r.zone===extras[0].zone),'Obstructed extra route must fail closed');
});

test('street routes preserve public support, offsets and sampled capsule clearance',()=>{
 const assembly=makeAssembly();assembly.walkHeight=x=>2+(x+290)*.03;
 const plan=planKeihanStreetLife(assembly,patrol);assert.equal(plan.routes.length,1);
 const route=plan.routes[0];assert.ok(Math.abs(route.offset)>.5);
 for(const [i,p]of route.points.entries()){
  assert.ok(Math.abs(p[1]-assembly.walkHeight(p[0],p[2]))<1e-9);
  assert.ok(Math.abs(p[2]+100)+.36<2);
  if(i)assert.ok(Math.hypot(p[0]-route.points[i-1][0],p[2]-route.points[i-1][2])<=.201);
 }
 assembly.colliders=[{type:'box',args:[-280,-100,10,2,0,0,6]}];
 assert.equal(planKeihanStreetLife(assembly,patrol).routes.length,0);
});

test('patrols fail closed on unsupported, steep, private or disconnected surfaces and railway corridor',()=>{
 for(const mutate of [
  a=>a.isWalkable=()=>false,
  a=>a.walkHeight=x=>x+290,
  a=>a.surfaces.segments[0].kind='restricted',
  a=>a.surfaces.segments[0].stair=true,
  a=>a.surfaces.segments=[{id:'mapped-street',a:[-284,2,-100],b:[-281,2,-100],distance:0,width:4},{id:'mapped-street',a:[-279,2,-100],b:[-276,2,-100],distance:5,width:4}],
 ]){const a=makeAssembly();mutate(a);assert.equal(planKeihanStreetLife(a,patrol).routes.length,0);}
 const rail=makeAssembly();rail.surfaces.segments[0].a[0]=-215;rail.surfaces.segments[0].b[0]=-195;
 assert.equal(planKeihanStreetLife(rail,[['rail','mapped-street',-205,-100]]).routes.length,0);
});

test('staff stands on shop floor behind counter; moving a wall into its recess omits the attendant',()=>{
 const a=makeAssembly();a.keihanFrontages={storefronts:[{id:'store',kind:'grill',width:4,edge:0,points:[[-282,2,-100]],t:[1,0],n:[0,1],floor:3.2}]};
 a.colliders=[{type:'box',args:[-280,-101.43,2,.07,0,3.2,6]},{type:'box',args:[-280,-100.47,1.8,.4,0,3.2,4.3]}];
 const p=planKeihanStreetLife(a,[]);assert.equal(p.vendors.length,1);assert.equal(p.vendors[0].y,3.2);assert.ok(Math.abs(p.vendors[0].z+101.12)<1e-9);
 a.colliders.push({type:'cylinder',args:[-280,-101.12,.3,3.2,5.2]});
 assert.equal(planKeihanStreetLife(a,[]).vendors.length,0);
 assert.equal(streetPersonClearance(a)(-280,-101.12,.2,3.2),false);
});

test('distance hysteresis avoids flicker and excludes high aerial cameras',()=>{
 assert.equal(streetPersonVisible(false,55),false);assert.equal(streetPersonVisible(true,55),true);
 assert.equal(streetPersonVisible(true,65),false);assert.equal(streetPersonVisible(false,10,23),false);
 assert.equal(streetPersonVisible(true,10,23),true);assert.equal(streetPersonVisible(true,10,27),false);
});

test('street walkers load nearby, walk past a stationary player and pause when distant',async()=>{
 const a=makeAssembly(),calls=[],sourceMaterials=new Set(),sourceAssets=new Map(),plan=planKeihanStreetLife(a,patrol);
 plan.vendors.push({id:'staff',x:-280,y:2,z:-104,yaw:0});
 const life=installKeihanStreetLife(a,{plan,loadAsset:async name=>{
  calls.push(name);const b=fs.readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
  const asset=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  asset.scene.traverse(o=>{if(o.isMesh)sourceMaterials.add(o.material);});sourceAssets.set(name,asset);return asset;
 }});
 const camera={position:new THREE.Vector3(300,3.7,300)};
 life.update(camera,0);await life.ready;assert.equal(calls.length,0);assert.equal(life.stats.active,0);
 camera.position.set(-280,3.7,-100);life.update(camera,.1);await life.ready;assert.equal(calls.length,3);assert.equal(life.stats.loadedModels,2);
 const clothing=[];for(const p of life.people)p.model.traverse(o=>{if(o.isMesh&&o.material.name==='Shirt')clothing.push(o.material);});
 assert.equal(clothing.length,2);assert.ok(clothing.every(m=>m.userData.visitorCloth));assert.equal(clothing[0].map,clothing[1].map);
 const person=life.people[0];person.state.pause=0;
 camera.position.set(person.state.x,person.state.y+1.7,person.state.z);const old=[person.state.x,person.state.z];
 life.update(camera,.15);assert.equal(person.state.state,'walk');assert.notDeepEqual([person.state.x,person.state.z],old);
 camera.position.set(-280,3.7,-110);for(let i=0;i<10;i++)life.update(camera,.2+i*.05);
 assert.equal(life.stats.active,2);assert.notDeepEqual([person.state.x,person.state.z],old);
 const vendor=life.people[1];
 assert.ok(Math.abs(person.model.getObjectByName('LowerArmL').position.length()-sourceAssets.get('Casual_Male').scene.getObjectByName('LowerArmL').position.length()*.85)<1e-6);
 assert.ok(Math.abs(vendor.model.getObjectByName('LowerArmL').position.length()-sourceAssets.get('Casual_Female').scene.getObjectByName('LowerArmL').position.length())<1e-6,'fixed attendant keeps original counter reach');
 assert.equal(vendor.root.position.y,2.015);assert.equal(vendor.state.z,-104);
 const time=person.mixer.time;camera.position.set(300,300,300);life.update(camera,5);life.update(camera,8);
 assert.equal(life.stats.active,0);assert.equal(life.stats.animated,0);assert.equal(person.mixer.time,time);assert.equal(calls.length,3);
 let sourceDisposals=0;for(const m of sourceMaterials)m.addEventListener('dispose',()=>sourceDisposals++);
 life.dispose();life.dispose();assert.equal(sourceDisposals,0,'loadAsset test seam retains source ownership');assert.equal(life.group.parent,null);life.update(camera,9);assert.equal(person.mixer.time,time);
});

for(const name of ['Casual_Male','Casual_Female','Kimono_Female'])test(`${name}: attendant arms rest near the body, clear of the counter`,async()=>{
 const b=fs.readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
 const asset=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const prepared=prepareVisitorTemplate(asset,{armFactor:1}),root=new THREE.Group(),model=prepared.scene;root.position.set(-254,31.5,-93);root.rotation.y=2.76;
 const bounds=new THREE.Box3().setFromObject(model),scale=1.65/(bounds.max.y-bounds.min.y);
 model.scale.setScalar(scale);model.position.y=-bounds.min.y*scale;root.add(model);
 const mixer=new THREE.AnimationMixer(model);mixer.clipAction(prepared.animations[0]).play();mixer.update(0);
 const rig=bindStreetPersonRig(model),inverse=new THREE.Matrix4();let minFoot=Infinity;
 for(let time=0;time<9;time+=.25){
  resetVisitorRig(rig);mixer.update(.25);captureVisitorPose(rig);poseStreetVendor(rig,root,time);root.updateMatrixWorld(true);inverse.copy(root.matrixWorld).invert();
  for(const side of ['L','R']){
   const hand=model.getObjectByName(`Fist${side}`).getWorldPosition(new THREE.Vector3()).applyMatrix4(inverse);
   const shoulder=model.getObjectByName(`UpperArm${side}`).getWorldPosition(new THREE.Vector3()).applyMatrix4(inverse);
   assert.ok(hand.y<shoulder.y-.2,`hand raised above relaxed position: ${hand.y.toFixed(2)}`);
   assert.ok(hand.z<.25,`hand reaches into the counter: ${hand.z.toFixed(2)}`);
  }
  model.traverse(mesh=>{if(!mesh.isSkinnedMesh)return;mesh.skeleton.update();
   const indices=mesh.geometry.attributes.skinIndex,weights=mesh.geometry.attributes.skinWeight;
   for(let i=0;i<mesh.geometry.attributes.position.count;i++){
    const point=mesh.getVertexPosition(i,new THREE.Vector3()).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse);minFoot=Math.min(minFoot,point.y);
    let armWeight=0;for(let j=0;j<4;j++)if(/LowerArm/.test(mesh.skeleton.bones[indices.array[i*4+j]].name))armWeight+=weights.array[i*4+j];
    if(armWeight>.65&&point.z>.25)assert.ok(point.y>1.02,`arm intersects counter at ${point.y.toFixed(2)}m`);
   }
  });
 }
 assert.ok(minFoot>-.002&&minFoot<.02,'resting pose preserves grounded feet');prepared.dispose();
});

test('paused street life freezes greeting, walking and animation across a long gap',async()=>{
 const a=makeAssembly(),plan=planKeihanStreetLife(a,patrol),life=installKeihanStreetLife(a,{plan,loadAsset:async name=>{
  const b=fs.readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 }}),camera={position:new THREE.Vector3(-280,3.7,-100)};
 life.update(camera,0);await life.ready;life.update(camera,.05);const p=life.people[0];p.interaction.data.directAction();life.update(camera,.1);
 const progress=p.interaction.progress(),mixer=p.mixer.time,position=p.root.position.clone();
 life.update(camera,60,{blocked:true});life.update(camera,61,{blocked:true});
 assert.equal(p.interaction.progress(),progress);assert.equal(p.mixer.time,mixer);assert.ok(p.root.position.equals(position));
 life.update(camera,62);assert.ok(p.interaction.progress()!==null);assert.ok(p.interaction.progress()<=progress+.03);
 life.update(camera,1000);assert.ok(p.interaction.progress()!==null,'unannounced time jumps cannot expire a greeting');life.dispose();
});

for(const name of ['Casual_Male','Casual_Female','Kimono_Female'])test(`${name}: wave lifts one forearm and resets without drift`,async()=>{
 const b=fs.readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
 const asset=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const prepared=prepareVisitorTemplate(asset),root=new THREE.Group(),model=prepared.scene;root.rotation.y=2.7;
 const bounds=new THREE.Box3().setFromObject(model),scale=1.65/(bounds.max.y-bounds.min.y);model.scale.setScalar(scale);model.position.y=-bounds.min.y*scale;root.add(model);
 const mixer=new THREE.AnimationMixer(model);mixer.clipAction(prepared.animations[0]).play();mixer.update(0);
 const rig=bindStreetPersonRig(model),inverse=new THREE.Matrix4().copy(root.matrixWorld);
 const hand=()=>{root.updateMatrixWorld(true);inverse.copy(root.matrixWorld).invert();return model.getObjectByName('FistR').getWorldPosition(new THREE.Vector3()).applyMatrix4(inverse);};
 const resting=hand();posePersonGreeting(rig,.5,'wave');const lifted=hand();
 assert.ok(lifted.y-resting.y>.12,`wave lifts the hand: ${resting.y.toFixed(2)} to ${lifted.y.toFixed(2)}`);
 assert.ok(Math.abs(lifted.x)<.5&&lifted.z<.5,'wave stays near the body');
 for(let i=0;i<100;i++){resetVisitorRig(rig);captureVisitorPose(rig);posePersonGreeting(rig,.5,'wave');assert.ok(hand().distanceTo(lifted)<1e-6);}
 resetVisitorRig(rig);assert.ok(hand().distanceTo(resting)<1e-6);prepared.dispose();
});

test('only a clear and equipped market stall can replace the arrival patrol',()=>{
 const patrol=[['west-food-street-arrival','mapped-street',-280,-100]];
 const a=makeAssembly(),grill={x:-280,y:2,z:-97,width:2.10,height:.91,depth:.64};
 a.keihanStreetContext={grill:{...grill,height:NaN}};
 assert.equal(planKeihanStreetLife(a,patrol).routes.length,1);
 a.keihanStreetContext.grill=grill;
 // The market owns one parcel collider for the public domain.
 a.colliders.push({type:'box',args:[-280,-94.5,2,2.5,0,2,5,'yataimura_terrace']});
 const plan=planKeihanStreetLife(a,patrol),[chef]=plan.vendors;
 assert.equal(plan.routes.length,0);
 assert.equal(chef.kind,'yatai');
 assert.ok(Math.abs(chef.z-grill.z-grill.depth-.29)<1e-5);
 assert.equal(chef.yaw,Math.PI);
 a.colliders.push({type:'box',args:[chef.x,chef.z,.1,.1,0,2,5,'kitchen']});
 const blocked=planKeihanStreetLife(a,patrol);
 assert.equal(blocked.routes.length,1);
 assert.equal(blocked.vendors.length,0);
});

test('the attendant opens the folded hand for a reply and returns to rest without a jump',async t=>{
 const assembly=makeAssembly(),vendors=['senbei','soft-serve','grill','ina'].map((kind,i)=>({
  id:kind,kind,x:-280+2*i,y:2,z:-101,yaw:0
 }));
 assembly.keihanStreetContext={inaKiosk:{height:.91}};
 const street=installKeihanStreetLife(assembly,{plan:{routes:[],vendors,omitted:[]},loadAsset:async name=>{
  const data=fs.readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
  return new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
 }});
 t.after(()=>street.dispose());
 const camera={position:new THREE.Vector3(-277,3.65,-99)};
 street.update(camera,0);await street.ready;street.update(camera,.05);
 const hands=street.people.map(p=>p.bones[p.state.kind==='ina'||p.state.kind==='grill'?'Fist.R':'Fist.L'].bone);
 const wrists=()=>hands.map(b=>b.getWorldPosition(new THREE.Vector3()));
 const start=wrists();
 for(const p of street.people)p.interaction.data.directAction();
 let last=start;
 for(let i=1;i<=76;i++){
  street.update(camera,.05+i*.04);
  const points=wrists();
  for(const [j,v]of points.entries()){
   assert.ok(v.distanceTo(last[j])<.048,'smooth wrist motion');
   if(i===28)assert.ok(v.y>start[j].y+.029,'offer from the apron or tray');
   if(i===76)assert.ok(v.distanceTo(start[j])<.015,'hands return to their idle position');
  }
  last=points;
 }
});

test('the wrist clears a shoulder bag and the heavier steps have their own arm arc',async t=>{
 const zones=['west-food-street-1','omotesando-west','east-food-street'];
 const routes=zones.map((zone,i)=>({zone,points:Array.from({length:61},(_,j)=>[i*3.8,2,j*.2])}));
 const assembly={root:new THREE.Group(),surfaces:{height:()=>2},walkHeight:()=>2,isWalkable:()=>true};
 const street=installKeihanStreetLife(assembly,{plan:{routes,vendors:[],omitted:[]},loadAsset:async name=>{
  const b=fs.readFileSync(new URL(`../assets/models/visitors/${name}.glb`,import.meta.url));
  return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 }});
 t.after(()=>street.dispose());
 const camera={position:new THREE.Vector3(0,3.65,-3)};
 street.update(camera,0);await street.ready;
 const samples=routes.map(()=>[[],[]]);
 for(const p of street.people)Object.assign(p.state,{z:0,target:1,pause:0});
 for(let i=1;i<=215;i++){
  street.update(camera,i/60);
  if(i<60)continue;
  for(const p of street.people){
   for(const [j,k]of ['Fist.L','Fist.R'].entries()){
    const hand=p.bones[k].bone.getWorldPosition(new THREE.Vector3());
    samples[p.index][j].push(hand.z-p.state.z);
   }
  }
 }
 const range=v=>Math.max(...v)-Math.min(...v);
 const [walker,elder,bag]=samples.map(s=>s.map(range));
 assert.ok(walker[1]>elder[1]+.04&&elder[1]>.10);
 assert.ok(bag[0]>bag[1]+.035&&bag[1]>.09);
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
