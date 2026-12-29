import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installWalking} from './walking.mjs';
import {createWalkSettings} from './walk-settings.mjs';
import {createGamepadInput} from './gamepad-input.mjs';
function fixture({sample=true,colliders=[],isWalkable,isPublicWalkSupport,resolveMove,allowDebugCamera=false,interactables=[],gamepad}={}){
 const saved={document:globalThis.document,location:globalThis.location,addEventListener:globalThis.addEventListener},els=new Map(),events={},created=[];
 globalThis.document={createElement(){const node={append(){},setAttribute(){},hidden:false};created.push(node);return node;},querySelector(){return null;},body:{append(){},dataset:{},classList:{add(){},remove(){},contains(){return false;}}},getElementById(id){if(!els.has(id))els.set(id,{hidden:false,textContent:''});return els.get(id);}};
 globalThis.location={search:''};globalThis.addEventListener=(name,fn)=>{const prior=events[name];events[name]=event=>{prior?.(event);fn(event);};};
 const camera=new THREE.PerspectiveCamera();camera.position.set(20,30,40);const controls={enabled:true,target:new THREE.Vector3()};
 const assembly={legacy:{interactables},colliders,isWalkable,isPublicWalkSupport,spatial:{main:[],returning:[]},surfaces:{segments:[],sample:()=>sample?{segment:{id:'way/105449722',kind:'stone'}}:null,height:()=>33.664626},walkHeight:()=>33.664626};
 const walker=installWalking({camera,controls,renderer:{domElement:{addEventListener(){}}},ground:()=>33.664626,assembly,audio:{step(){}},onStart(){},resolveMove,allowDebugCamera,gamepad,settings:createWalkSettings({storage:null,initial:{headBob:false}})});
 return {camera,controls,walker,events,els,created,restore(){for(const [k,v]of Object.entries(saved)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}};
}
test('E triggers a nearby action directly once and leaves the interaction menu hidden',()=>{
 const person=new THREE.Group();person.position.set(20,33.664626,38);let calls=0;
 person.userData.interactable={proximity:true,prompt:'Say hello',directAction:()=>{calls++;return 'Hello';}};person.updateMatrixWorld(true);
 const f=fixture({interactables:[person]});try{
  f.walker.start();f.camera.lookAt(20,f.camera.position.y,38);
  const event={code:'KeyE',target:{},preventDefault(){}};
  f.events.keydown(event);assert.equal(calls,1);assert.equal(f.els.get('interaction').hidden,true);
  f.events.keydown(event);assert.equal(calls,1);
  f.walker.pause(true);f.events.keydown(event);assert.equal(calls,1);
 }finally{f.restore();}
});
test('walking dispatches separate observation presses via keyboard, touch action and gamepad',()=>{
 let pressed=[],pending=false,saved=0;
 const padEvents={},gamepad=createGamepadInput({events:{addEventListener(type,fn){padEvents[type]=fn;}},getGamepads:()=>[{buttons:pressed.map(value=>({pressed:value}))}]});
 const point=new THREE.Group();point.position.set(20,33.664626,40);point.userData.fieldNote='field-steps';
 point.userData.interactable={proximity:true,requiresFacing:false,cooldownMs:0,prompt:'Observe',
  directAction(){if(pending){saved++;pending=false;return 'Field note saved.';}pending=true;return '';}
 };
 const f=fixture({interactables:[point],gamepad});
 try{
  const cancel=()=>{const wasPending=pending;pending=false;return wasPending;};
  f.walker.setCancelInteraction(cancel);
  f.walker.start();
  const key={code:'KeyE',target:{},preventDefault(){}};
  f.events.keydown(key);f.events.keydown({...key,repeat:true});assert.equal(saved,0);assert.equal(pending,true);
  f.events.keydown({code:'Escape'});assert.equal(pending,false);
  f.walker.interact();f.walker.interact();assert.equal(saved,1);
  padEvents.gamepadconnected();f.walker.update(.01);
  pressed=[true,false];f.walker.update(.01);f.walker.update(.01);assert.equal(saved,1);assert.equal(pending,true);
  pressed=[false,true];f.walker.update(.01);assert.equal(pending,false);
  pressed=[true,false];f.walker.update(.01);assert.equal(pending,true);
  pressed=[];f.walker.update(.01);pressed=[true,false];f.walker.update(.01);assert.equal(saved,2);
  f.walker.interact();f.walker.pause(true);assert.equal(pending,false);
 }finally{f.restore();}
});

test('arrival teleport accepts mapped clear crossing and retains its exact requested center',()=>{
 const f=fixture();try{assert.equal(f.walker.teleport([-157.407,33.664626,10.342],[-138.295876,35.364626,10.764595]),true);assert.ok(Math.abs(f.camera.position.x+157.407)<1e-9);assert.ok(Math.abs(f.camera.position.z-10.342)<1e-9);assert.ok(Math.abs(f.camera.position.y-35.364626)<1e-9);assert.equal(f.walker.mode,'walk');assert.equal(f.controls.enabled,false);}finally{f.restore();}
});
test('teleport still rejects missing mapped surface without moving camera',()=>{
 const f=fixture({sample:false});try{assert.equal(f.walker.teleport([-157.407,0,10.342],[0,0,0]),false);assert.deepEqual(f.camera.position.toArray(),[20,30,40]);}finally{f.restore();}
});
test('teleport still rejects a crossing covered by a solid collision without bypassing it',()=>{
 const f=fixture({colliders:[{type:'box',args:[-157.407,10.342,5,5,0,30,40,'test_solid']}]});try{assert.equal(f.walker.teleport([-157.407,0,10.342],[0,0,0]),false);assert.deepEqual(f.camera.position.toArray(),[20,30,40]);}finally{f.restore();}
});
test('registered station paving can accept teleport without inventing a mapped path',()=>{
 const f=fixture({sample:false,isWalkable:(x,z)=>x>=-159&&x<=-155&&z>=8&&z<=12});
 try{assert.equal(f.walker.teleport([-157.407,0,10.342],[-150,35.364626,10.342]),true);assert.equal(f.camera.position.x,-157.407);assert.equal(f.walker.mode,'walk');}finally{f.restore();}
});
test('registered paving does not bypass the collider check',()=>{
 const f=fixture({sample:false,isWalkable:()=>true,colliders:[{type:'box',args:[-157.407,10.342,5,5,0,30,40,'station_wall']}]});
 try{assert.equal(f.walker.teleport([-157.407,0,10.342],[0,0,0]),false);assert.deepEqual(f.camera.position.toArray(),[20,30,40]);}finally{f.restore();}
});

test('manual substeps commit domain correction before updating position',()=>{
 let calls=0;const f=fixture({resolveMove:(from,to)=>{calls++;return [Math.min(to[0],20.05),to[1],to[2]];}});
 try{f.walker.start();f.events.keydown({code:'KeyD',target:{},preventDefault(){}});f.walker.update(.1);
 assert.ok(calls>1);assert.ok(f.camera.position.x<=20.05);assert.equal(f.camera.position.z,40);
 }finally{f.restore();}
});
test('domain rejects unsupported teleports and manual moves without moving position',()=>{
 const f=fixture({resolveMove:()=>null});try{
 assert.equal(f.walker.teleport([20,0,40],[0,0,0]),false);f.walker.start();
 f.events.keydown({code:'KeyW',target:{},preventDefault(){}});f.walker.update(.1);
 assert.equal(f.camera.position.x,20);assert.equal(f.camera.position.z,40);
 }finally{f.restore();}
});
test('public walking cannot enter flight or enable orbit controls',()=>{
 const f=fixture();try{f.walker.fly();assert.equal(f.walker.mode,'walk');f.walker.stop();assert.equal(f.controls.enabled,false);}finally{f.restore();}
});

test('checkpoint arrivals use the public floor at the requested point without scanning its neighbours',()=>{
 let samples=0;
 const f=fixture({sample:false,isPublicWalkSupport(x,z){samples++;return x===795.5&&z===-216;}});
 try{
  assert.equal(f.walker.teleport([795.5,33,-216],[700,33,-216]),true);
  assert.equal(f.camera.position.x,795.5);assert.equal(f.camera.position.z,-216);assert.equal(samples,1);
 }finally{f.restore();}
});

test('landmark framing aims above the horizon only for authored on-foot review views',()=>{
 const f=fixture();
 try{
  const point=[-157.407,33.664626,10.342],target=[-148,38,10.342];
  assert.ok(f.walker.teleport(point,target,true));
  const direction=()=>f.camera.getWorldDirection(new THREE.Vector3());
  const ideal=new THREE.Vector3(...target).sub(f.camera.position).normalize();
  assert.ok(direction().distanceTo(ideal)<1e-6);
  assert.ok(f.walker.teleport(point,target));
  assert.ok(Math.abs(direction().y)<1e-6);
 }finally{f.restore();}
});

test('returning the camera to walking or entering another checkpoint clears the previous interaction notice',()=>{
 const door=new THREE.Group();
 door.position.set(20,33.664626,38);
 let takesCamera=false;
 door.userData.interactable={proximity:true,cooldownMs:0,prompt:'Board',directAction(){
  if(!takesCamera)return 'The bell rings gently.';
  f.walker.stop();f.walker.pause(true);return 'Boarding the return train.';
 }};
 const f=fixture({interactables:[door]});
 try{
  const feedback=f.created.find(node=>node.id==='interaction-feedback');
  f.walker.start();f.walker.interact();assert.equal(feedback.hidden,false);
  assert.ok(f.walker.teleport([20,33.664626,40],[20,33.664626,38]));
  f.walker.update(.01);assert.equal(feedback.hidden,true);
  takesCamera=true;f.walker.interact();assert.equal(f.walker.paused,true);
  f.walker.pause(false);f.walker.start();f.walker.update(.01);
  assert.equal(feedback.hidden,true,'cancelled boarding must not announce boarding again');
 }finally{f.restore();}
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
