import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/webgpu';
import {createPondGlazingReflections} from './pond-glazing-reflections.mjs';
import {installShinikeReflections} from './webgpu-shinike-reflections.mjs';

test('Takeya glazing borrows the existing probe and restores ownership before a capture is disposed',async()=>{
 const scene=new THREE.Scene(),shop=new THREE.Group();shop.name='Takeya mapped timber and open frontage R89';scene.add(shop);
 const material=new THREE.MeshStandardMaterial({envMapIntensity:.3});material.userData.architecturalGlazing=true;
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(),material);shop.add(glass);
 const unrelated=new THREE.Mesh(new THREE.PlaneGeometry(),new THREE.MeshStandardMaterial());scene.add(unrelated);
 const glazing=createPondGlazingReflections(scene),water=new THREE.Mesh(new THREE.PlaneGeometry(),new THREE.MeshStandardMaterial());
 water.material.userData.waterAppearance={kind:'shinike'};scene.add(water);
 let captures=0,disposed=0;
 const maps=[];const probe=installShinikeReflections({scene,renderer:{},water,onEnvironment:glazing.setEnvironment},()=>{
  const texture=new THREE.CubeTexture();texture.isPMREMTexture=true;maps.push(texture);captures++;
  return {texture,dispose(){disposed++;assert.notEqual(material.envMap,texture,'consumer must stop referencing a retired capture');}};
 });
 const version=material.version;
 const result=await probe.prepare({settle:async()=>{}});
 assert.equal(result.prepared,true);assert.equal(captures,2);assert.equal(disposed,1);
 assert.equal(material.envMap,maps[1]);assert.equal(material.version,version+1,'equivalent r187 PMREM swaps keep one graph');
 assert.equal(unrelated.material.envMap,null);assert.deepEqual(glazing.meshes,[glass]);
 assert.equal(glazing.stats.materials,1);assert.equal(glazing.stats.extraCaptures,0);
 probe.dispose();assert.equal(material.envMap,null);assert.equal(material.envMapIntensity,.3);assert.equal(disposed,2);
 glazing.dispose();glazing.dispose();
 for(const mesh of [glass,water,unrelated]){mesh.geometry.dispose();mesh.material.dispose();}
});

test('no registered local glazing has no effect, and binding errors do not discard successful pond captures',async()=>{
 const scene=new THREE.Scene(),glazing=createPondGlazingReflections(scene);assert.equal(glazing.meshes.length,0);
 const water=new THREE.Mesh(new THREE.PlaneGeometry(),new THREE.MeshStandardMaterial());water.material.userData.waterAppearance={kind:'shinike'};
 const probe=installShinikeReflections({scene,renderer:{},water,onEnvironment(){throw Error('receiver failed');}},()=>({texture:new THREE.CubeTexture(),dispose(){}}));
 assert.equal((await probe.prepare({settle:async()=>{}})).prepared,true);
 assert.equal(probe.stats.captures,2);assert.match(probe.stats.receiverError,/receiver failed/);
 probe.dispose();glazing.dispose();water.geometry.dispose();water.material.dispose();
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
