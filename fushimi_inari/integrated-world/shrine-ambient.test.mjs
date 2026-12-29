import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import * as THREE from 'three';
import {assembleShrine} from '../../scripts/bake-shrine-ambient.mjs';
import {shrineBuildingIds} from './deferred-shrine-buildings.mjs';
import {applyShrineAmbient,loadShrineAmbient,shrineAmbientHeader,shrineReceivers} from './shrine-ambient.mjs';
import {batchStaticScene} from './spatial-static-batches.mjs';

for(const id of shrineBuildingIds)test(id+' occlusion matches every refined receiver and preserves batches and glow',async()=>{
  const {scene,materials}=await assembleShrine(id);
  const receivers=shrineReceivers(scene,materials);
  const reference=scene.clone();
  batchStaticScene(reference);
  const bytes=gunzipSync(await readFile(new URL('./'+id+'-ambient-v1.gz',import.meta.url)));
  const total=receivers.reduce((sum,r)=>sum+r.mesh.geometry.attributes.position.count,0);
  assert.ok(total>50000);assert.equal(bytes.length,total+12);
  const protectedMeshes=new Map();
  const selected=new Set(receivers.map(r=>r.mesh));
  scene.traverseVisible(o=>{if(o.isMesh&&!selected.has(o))protectedMeshes.set(o,[o.material,o.geometry.attributes.color]);});
  assert.equal(applyShrineAmbient(scene,materials,bytes),total);
  for(const {mesh} of receivers){
    const {color,position}=mesh.geometry.attributes;
    assert.equal(mesh.material.vertexColors,true);assert.equal(color.count,position.count);
    assert.ok(color.normalized&&color.array instanceof Uint8Array&&color.itemSize===3);
    assert.ok(color.array.every(c=>c>=104));
  }
  for(const [mesh,[material,colors]] of protectedMeshes){
    assert.equal(mesh.material,material);assert.equal(mesh.geometry.attributes.color,colors);
  }
  assert.equal(materials.vermilionMat.vertexColors,false);
  assert.ok(bytes.subarray(12).some(x=>x>35)&&bytes.subarray(12).some(x=>x<4));
  batchStaticScene(scene);
  const count=root=>{let n=0;root.traverseVisible(o=>{if(o.isMesh)n++;});return n;};
  assert.equal(count(scene),count(reference));
});

test('a missing, truncated or displaced light field leaves all meshes unchanged',()=>{
  const m={plasterMat:new THREE.MeshStandardMaterial()};
  const parent=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(),m.plasterMat);
  parent.add(mesh);
  const bytes=new Uint8Array(12+24);bytes.set(shrineAmbientHeader(shrineReceivers(parent,m)));
  for(const bad of [null,bytes.subarray(1),new Uint8Array(36)])assert.equal(applyShrineAmbient(parent,m,bad),0);
  mesh.position.x=1;
  assert.equal(applyShrineAmbient(parent,m,bytes),0);
  assert.equal(mesh.material,m.plasterMat);assert.equal(mesh.geometry.getAttribute('color'),undefined);
});

test('static and transparently decompressed delivery work, an offline response is optional',async t=>{
  const gz=await readFile(new URL('./honden-ambient-v1.gz',import.meta.url));
  const raw=gunzipSync(gz),get=t.mock.method(globalThis,'fetch',async()=>new Response(gz));
  assert.deepEqual(await loadShrineAmbient('honden'),new Uint8Array(raw));
  get.mock.mockImplementation(async()=>new Response(raw));
  assert.deepEqual(await loadShrineAmbient('honden'),new Uint8Array(raw));
  get.mock.mockImplementation(async()=>{throw Error('offline');});
  assert.equal(await loadShrineAmbient('honden'),null);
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
