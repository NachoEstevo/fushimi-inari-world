import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installPhotoMode} from './photo-mode.mjs';

function fixture(callback,options={}){
 const previous={document:globalThis.document,addEventListener:globalThis.addEventListener},nodes=new Map();let encode;
 const node=()=>({hidden:false,disabled:false,value:'0',style:{},setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];},append(){},focus(){},addEventListener(){},click(){}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
 const body={append(element){if(element.id)nodes.set(element.id,element);},classList:{add(){},remove(){}}};
 globalThis.document={body,getElementById:get,createElement(tag){const e=node();if(tag==='canvas'){e.getContext=()=>({drawImage(){}});e.toBlob=fn=>{encode=fn;};}return e;}};
 globalThis.addEventListener=()=>{};
 const camera=new THREE.PerspectiveCamera(45,4/3,.1,100);camera.position.set(100,22,40);camera.lookAt(-800,22,-300);camera.updateMatrixWorld(true);
 const canvas=new EventTarget();let pointer=null;
 canvas.getBoundingClientRect=()=>({width:800,height:600});
 canvas.setPointerCapture=id=>pointer=id;canvas.hasPointerCapture=id=>pointer===id;
 canvas.releasePointerCapture=id=>{assert.equal(pointer,id);pointer=null;};
 const drag=(type,x=0,y=0,id=6,button=0)=>canvas.dispatchEvent(Object.assign(new Event(type),{pointerId:id,clientX:x,clientY:y,button}));
 let ratio=2,size=new THREE.Vector2(800,600);const renderer={toneMappingExposure:1,domElement:canvas,getSize:v=>v.copy(size),getPixelRatio:()=>ratio,setPixelRatio:v=>ratio=v,setSize:(x,y)=>size.set(x,y)};
 get('stop').disabled=true;get('photo-size').value='1920';
 installPhotoMode({renderer,scene:{},camera,walker:{mode:'walk',pause(){}},controls:{enabled:true},overlays:()=>[],render(){},onCaptured:callback,...options});
 get('photo-open').onclick();
 return {camera,get,drag,pointer:()=>pointer,encode:blob=>encode(blob),snapshot:()=>({ratio,size:size.toArray()}),cleanup(){const href=get('photo-result').href;if(href)URL.revokeObjectURL(href);globalThis.document=previous.document;globalThis.addEventListener=previous.addEventListener;}};
}

test('successful PNG reports its original pose and dimensions after encoding and restores the renderer',async()=>{
 const captures=[],f=fixture(data=>{captures.push(data);return 'Panorama added to your journal.';});
 try{
  const position=f.camera.position.toArray(),direction=f.camera.getWorldDirection(new THREE.Vector3()).toArray();
  const save=f.get('photo-save').onclick();assert.equal(captures.length,0);
  f.camera.position.set(0,99,0);f.camera.lookAt(100,99,0);
  f.encode(new Blob(['PNG'],{type:'image/png'}));await save;
  assert.deepEqual(captures,[{position,direction,width:1920,height:1440}]);
  assert.match(f.get('photo-status').textContent,/Saved 1920.*Panorama added/);
  assert.deepEqual(f.snapshot(),{ratio:2,size:[800,600]});assert.equal(f.get('photo-save').disabled,false);
 }finally{f.cleanup();}
});

test('failed PNG never reports a capture or awards an optional moment',async()=>{
 let captures=0;const f=fixture(()=>captures++);
 try{const save=f.get('photo-save').onclick();f.encode(null);await save;assert.equal(captures,0);assert.match(f.get('photo-status').textContent,/Could not save photo/);assert.deepEqual(f.snapshot(),{ratio:2,size:[800,600]});}
 finally{f.cleanup();}
});


test('journal capture supplies its actual image and snapshots world context before asynchronous encoding',async()=>{
 let context={mode:'walk',fov:55,weather:'drizzle',createdAt:123},captured;const f=fixture(async value=>{captured=value;return 'Kept in your journal.';},{includeImage:true,getCaptureContext:()=>({...context})});
 try{const task=f.get('photo-keep').onclick();context.weather='clear';const blob=new Blob(['photo'],{type:'image/png'});f.encode(blob);await task;assert.equal(captured.blob,blob);assert.equal(captured.weather,'drizzle');assert.equal(captured.mode,'walk');assert.equal(captured.fov,55);assert.match(f.get('photo-status').textContent,/Kept/);}finally{f.cleanup();}
});
test('closing photography preserves a surrounding seated camera pause',()=>{const pauses=[],controls={enabled:true};const f=fixture(()=>{},{walker:{mode:'walk',pause:value=>pauses.push(value)},controls,isCameraOwned:()=>true});try{f.get('photo-close').onclick();assert.equal(pauses.at(-1),true);assert.equal(controls.enabled,false);}finally{f.cleanup();}});
test('closing a photo during a return train leaves its temporary camera mode untouched',()=>{const starts=[],pauses=[],f=fixture(()=>{},{walker:{mode:'orbit',pause:v=>pauses.push(v),start:()=>starts.push('walk')},isCameraOwned:()=>true});try{f.get('photo-close').onclick();assert.deepEqual(starts,[]);assert.equal(pauses.at(-1),true);}finally{f.cleanup();}});

test('aim follows the captured pointer at the current field of view, even with controls folded',()=>{
 const f=fixture(()=>{});
 try{
  const initial=f.camera.quaternion.clone();
  f.get('photo-fold').onclick();
  assert.equal(f.get('photo-options').hidden,true);
  assert.equal(f.get('photo-fold')['aria-expanded'],'false');
  f.drag('pointerdown',60,30,5,2);assert.equal(f.pointer(),null);
  f.drag('pointerdown',60,30);assert.equal(f.pointer(),6);
  f.drag('pointermove',150,230,5);
  assert.ok(initial.angleTo(f.camera.quaternion)<1e-6);
  f.drag('pointermove',150,230);
  assert.equal(f.get('photo-pitch').value,'15');
  assert.equal(f.get('photo-yaw').value,'7');
  assert.ok(initial.angleTo(f.camera.quaternion)>.22);
  f.drag('pointercancel');assert.equal(f.pointer(),null);
  f.drag('pointermove',170,260);assert.equal(f.get('photo-pitch').value,'15');
  f.get('photo-reset').onclick();
  f.get('photo-fov').value=24;f.get('photo-fov').oninput();
  f.drag('pointerdown',60,30);f.drag('pointermove',150,230);
  assert.equal(f.get('photo-pitch').value,'8');
  f.drag('pointermove',8000,2200);
  assert.equal(f.get('photo-pitch').value,'70');
  assert.ok(Math.abs(Number(f.get('photo-yaw').value))<=180);
  f.get('photo-close').onclick();assert.equal(f.pointer(),null);
  assert.ok(initial.angleTo(f.camera.quaternion)<1e-6);
  assert.equal(f.camera.fov,45);
  f.get('photo-open').onclick();
  assert.equal(f.get('photo-options').hidden,false);
  assert.equal(f.get('photo-fold')['aria-expanded'],'true');
 }finally{f.cleanup();}
});

test('the panel releases each high-resolution download on replacement or exit',async()=>{
 const f=fixture(()=>{});
 try{
  const save=async()=>{
   f.drag('pointerdown');
   const task=f.get('photo-save').onclick();
   assert.equal(f.pointer(),null);
   f.encode(new Blob(['PNG'],{type:'image/png'}));await task;
   return f.get('photo-result').href;
  };
  const a=await save();assert.equal((await fetch(a)).ok,true);
  const b=await save();assert.notEqual(a,b);
  await assert.rejects(fetch(a));
  assert.equal(f.get('photo-result').hidden,false);
  f.get('photo-close').onclick();await assert.rejects(fetch(b));
  f.get('photo-open').onclick();
  assert.equal(f.get('photo-status').textContent,'');
  assert.equal(f.get('photo-result').hidden,true);assert.equal(f.get('photo-result').href,undefined);
 }finally{f.cleanup();}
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
