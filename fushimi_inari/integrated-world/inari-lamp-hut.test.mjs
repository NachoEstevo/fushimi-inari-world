import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildInariLampHut} from './inari-lamp-hut.mjs';
import {textureTierURL} from './texture-streaming.mjs';

const features = JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
test('the surveyed station hut keeps its masonry footprint, recessed openings and shared tier texture', () => {
  const root = new THREE.Group(), colliders = [], mat = new THREE.MeshStandardMaterial();
  const materials = {blackNemakiMat:mat,entryStoneMat:mat,plasterMat:mat};
  const build = ground => buildInariLampHut(root,features,materials,ground,colliders);
  assert.deepEqual(build(()=>NaN).builtIds, []);
  const result = build(()=>33.5);
  assert.deepEqual(result.builtIds,['way/360055803']);
  assert.equal(build(()=>33.5),result);
  assert.equal(colliders.length,1);
  const g = root.children[0], brick = g.children.find(m=>m.material.name==='Fired brick in English bond');
  g.updateWorldMatrix(true,true);
  // Look through each actual masonry reveal and strike the brick just beside it.
  for(const side of [-1,1]) for(const [z,shouldHit] of [[0,false],[1,true]]){
    const direction=new THREE.Vector3(-side,0,0).applyQuaternion(g.quaternion);
    const origin=g.localToWorld(new THREE.Vector3(side*2,1.5,z));
    assert.equal(new THREE.Raycaster(origin,direction,0,.9).intersectObject(brick).length>0,shouldHit);
  }
  for(const tier of ['high','balanced']){
    const image=textureTierURL(new URL('../assets/textures/inari-lamp-hut-brick.webp',import.meta.url).href,tier);
    assert.equal(fs.readFileSync(new URL(image)).toString('ascii',8,12),'WEBP');
  }
  assert.ok(result.estimatedHeight<3.7 && result.triangles<4400);
  assert.ok(g.children.every(o=>!o.castShadow&&o.material.isMeshStandardMaterial));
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
