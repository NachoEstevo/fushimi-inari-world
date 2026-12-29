import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {installVisitors} from './visitors.mjs';

function loadVisitor(path){
 const b=fs.readFileSync(new URL(path,import.meta.url));
 return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
}

test('precinct visitors track a nearby person, freeze with menus, and stop animating at distance',async()=>{
 const previousDocument=globalThis.document,previousLoad=GLTFLoader.prototype.loadAsync;
 globalThis.document={body:{dataset:{}}};
 GLTFLoader.prototype.loadAsync=loadVisitor;
 const assembly={root:new THREE.Group(),legacy:{interactables:[]},colliders:[],walkHeight:()=>0,
  surfaces:{segments:[{id:'path',a:[0,0,0],b:[7,0,0],distance:0,width:4,kind:'path'}]},spatial:{byId:{reception:{target:[0,0,0]}}}};
 let visitors;
 try{
  visitors=installVisitors(assembly);await visitors.ready;assert.equal(visitors.count,1);
  const p=visitors.people[0],camera={position:new THREE.Vector3(p.state.x+2,1.55,p.state.z+3)};p.state.pause=100;
  visitors.update(camera,0);const firstMixerTime=p.mixer.time;visitors.update(camera,1/60);
  assert.ok(p.mixer.time>firstMixerTime,'nearby visitors keep the original full frame-rate motion');
  for(let i=1;i<=20;i++)visitors.update(camera,i*.05);
  assert.ok(p.gaze<-.25&&p.gaze>=-.32,'the route starts facing +X, so an observer at +Z is to the right');assert.equal(p.root.visible,true);
  p.interaction.data.directAction();visitors.update(camera,1.05);
  const progress=p.interaction.progress(),mixer=p.mixer.time,position=p.root.position.clone(),head=p.bones.Head.bone.quaternion.clone();
  visitors.update(camera,90,{blocked:true});visitors.update(camera,91,{blocked:true});
  assert.equal(p.interaction.progress(),progress);assert.equal(p.mixer.time,mixer);assert.ok(p.root.position.equals(position));assert.ok(p.bones.Head.bone.quaternion.angleTo(head)<1e-7);
  visitors.update(camera,92);assert.ok(p.interaction.progress()!==null);
  camera.position.set(p.state.x,100,p.state.z);visitors.update(camera,92.05);assert.equal(p.root.visible,false,'high aerial cameras do not animate people below');
  camera.position.set(300,1.55,300);visitors.update(camera,92.1);const before=p.mixer.time;visitors.update(camera,120);
  assert.equal(p.root.visible,false);assert.equal(p.mixer.time,before);
 }finally{visitors?.dispose();GLTFLoader.prototype.loadAsync=previousLoad;globalThis.document=previousDocument;}
});

test('an incomplete visitor rig fails closed instead of crashing the frame loop',async()=>{
 const previousDocument=globalThis.document,previousLoad=GLTFLoader.prototype.loadAsync,previousWarn=console.warn,warnings=[];
 globalThis.document={body:{dataset:{}}};console.warn=(...args)=>warnings.push(args);
 GLTFLoader.prototype.loadAsync=async path=>{
  const asset=await loadVisitor(path);
  asset.scene.getObjectByName('Torso').name='MissingTorso';return asset;
 };
 const assembly={root:new THREE.Group(),legacy:{interactables:[]},colliders:[],walkHeight:()=>0,
  surfaces:{segments:[{id:'path',a:[0,0,0],b:[7,0,0],distance:0,width:4,kind:'path'}]},spatial:{byId:{reception:{target:[0,0,0]}}}};
 let visitors;
 try{
  visitors=installVisitors(assembly);await visitors.ready;assert.ok(warnings.length);
  const camera={position:new THREE.Vector3(1,1.7,2)};visitors.update(camera,0);
  assert.doesNotThrow(()=>visitors.update(camera,.05));assert.equal(visitors.people[0].root.visible,false);
 }finally{visitors?.dispose();console.warn=previousWarn;GLTFLoader.prototype.loadAsync=previousLoad;globalThis.document=previousDocument;}
});

test('precinct walkers keep their pause and pace as the player runs past or stands ahead',async t=>{
 const previousDocument=globalThis.document,previousLoad=GLTFLoader.prototype.loadAsync;
 globalThis.document={body:{dataset:{}}};
 GLTFLoader.prototype.loadAsync=loadVisitor;
 t.after(()=>{GLTFLoader.prototype.loadAsync=previousLoad;globalThis.document=previousDocument;});
 const assembly={root:new THREE.Group(),colliders:[],walkHeight:()=>0,isWalkable:()=>true,
  surfaces:{segments:[{id:'path',a:[0,0,0],b:[7,0,0],distance:0,width:4,kind:'path'}]},spatial:{byId:{romon:{target:[0,0,0]}}}};
 const visitors=installVisitors(assembly);
 t.after(()=>visitors.dispose());
 await visitors.ready;
 const [p]=visitors.people,start=p.root.position.clone(),camera={position:new THREE.Vector3()};
 for(let i=0;i<20;i++){
  camera.position.set(4-i*.25,1.7,start.z);visitors.update(camera,i*.05);
  assert.ok(p.root.position.equals(start));
 }
 camera.position.set(.6,1.7,start.z);
 for(let i=20;i<60;i++)visitors.update(camera,i*.05);
 assert.ok(p.state.x>camera.position.x&&p.state.z===start.z);
});

test('precinct walkers use the nearer lantern on the face visible from each path',async()=>{
 const previousDocument=globalThis.document,previousLoad=GLTFLoader.prototype.loadAsync;
 globalThis.document={body:{dataset:{}}};
 GLTFLoader.prototype.loadAsync=loadVisitor;
 const gate=[8,2.5,-4],hall=[8,3.7,29];
 const assembly={root:new THREE.Group(),legacy:{interactables:[]},colliders:[],walkHeight:()=>0,
  surfaces:{segments:[0,24].map(z=>({id:'path'+z,a:[0,0,z],b:[7,0,z],distance:0,width:4,kind:'path'}))},
  spatial:{byId:{romon:{target:[9,0,0]},gehaiden:{target:[9,0,24]}}},
  romonLamps:{hanging:[[12,2.5,-4],gate]},gehaidenLamps:[hall,[13,3.7,29]]};
 let visitors;
 try{
  visitors=installVisitors(assembly);await visitors.ready;
  const [a,b]=visitors.people;
  assert.equal(a.landmark,gate);assert.equal(b.landmark,hall);
  assert.ok(a.stop&&b.stop);
  const camera={position:new THREE.Vector3(-4,1.7,12)},observed=new Set();
  for(let i=0;i<220;i++){
   visitors.update(camera,i*.05);
   for(const p of visitors.people)if(p.looking&&p.pitch<-.07){
    assert.equal(p.state.state,'pause');observed.add(p.landmark);
   }
  }
  assert.deepEqual(observed,new Set([gate,hall]));
 }finally{visitors?.dispose();GLTFLoader.prototype.loadAsync=previousLoad;globalThis.document=previousDocument;}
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
