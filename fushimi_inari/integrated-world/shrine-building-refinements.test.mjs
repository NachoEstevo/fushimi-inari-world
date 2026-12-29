import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {REPLACED_FINISHES} from './shared-precinct-images.mjs';
import {refineShrineBuilding,refineShrineBuildingAsync} from './shrine-building-refinements.mjs';

const fingerprint=scene=>{
 const hash=createHash('sha256');
 scene.traverse(object=>{
  hash.update(JSON.stringify([object.name,object.type,object.matrix.toArray(),object.castShadow,object.receiveShadow]));
  if(!object.isMesh)return;
  hash.update(JSON.stringify([object.material.name,object.geometry.groups]));
  for(const [name,attribute]of Object.entries(object.geometry.attributes)){
   hash.update(name);hash.update(Buffer.from(attribute.array.buffer,attribute.array.byteOffset,attribute.array.byteLength));
  }
  if(object.geometry.index)hash.update(Buffer.from(object.geometry.index.array.buffer));
 });
 return hash.digest('hex');
};

test('task-staged refinements preserve every authored building geometry and diagnostic',async()=>{
 const previousDocument=globalThis.document;
 globalThis.document??={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
 try{
  for(const id of ['romon','gehaiden','naihaiden','honden']){
   const bytes=await readFile(new URL(`${id}.glb`,import.meta.url));
   const parse=()=>new GLTFLoader().register(()=>({name:'test-no-images',loadTexture:()=>Promise.resolve(new THREE.Texture())})).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
   const materialSet=()=>new Proxy({}, {get:(target,key)=>target[key]??=new THREE.MeshStandardMaterial({name:String(key)})});
   const sync=(await parse()).scene,staged=(await parse()).scene,syncDiagnostics={},asyncDiagnostics={},stages=[];
   refineShrineBuilding(sync,id,materialSet(),{diagnostics:syncDiagnostics});
   let yields=0;
   assert.equal(await refineShrineBuildingAsync(staged,id,materialSet(),{diagnostics:asyncDiagnostics,now:()=>0,yieldWork:async()=>{yields++;},timing:(name,ms)=>{assert.ok(ms>=0);stages.push(name);}}),staged);
   assert.equal(fingerprint(staged),fingerprint(sync),id);
   // Their maps are never requested, so no visible mesh may still wear them.
   staged.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())assert.ok(!REPLACED_FINISHES.has(m.name),`${id} still draws ${m.name}`);});
   assert.deepEqual(asyncDiagnostics,syncDiagnostics,id);assert.ok(stages.length>2);
   if(id==='romon'){assert.ok(stages.includes('romon-wings'));assert.ok(yields>0);assert.ok(yields<200,'small geometry slices must share tasks instead of creating thousands of timers');}
  }
 }finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;}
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
