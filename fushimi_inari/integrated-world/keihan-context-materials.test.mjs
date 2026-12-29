import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createKeihanContextMaterials,applyMetricUVs} from './keihan-context-materials.mjs';

test('facade finishes share two small static mipmapped textures and retain palette contracts',()=>{
 const finish=createKeihanContextMaterials(),{palette,textures}=finish;
 assert.equal(Object.keys(palette).length,6);assert.equal(textures.length,2);
 for(const material of Object.values(palette)){
  assert.ok(material.isMeshStandardMaterial);assert.ok(!material.isMeshPhysicalMaterial);
  assert.ok(Number.isFinite(material.roughness));assert.ok(material.roughness>=0&&material.roughness<=1);
 }
 assert.equal(palette.plaster.vertexColors,true);assert.equal(palette.cloth.vertexColors,true);
 assert.equal(palette.glass.metalness,.14);
 assert.equal(palette.plaster.roughnessMap,palette.plaster.bumpMap);
 assert.equal(palette.shutter.roughnessMap,palette.shutter.bumpMap);
 assert.notEqual(palette.plaster.bumpMap,palette.shutter.bumpMap);
 for(const texture of textures){
  assert.equal(texture.image.width,128);assert.equal(texture.image.height,128);
  assert.equal(texture.generateMipmaps,true);assert.equal(texture.minFilter,THREE.LinearMipmapLinearFilter);
  assert.equal(texture.wrapS,THREE.RepeatWrapping);
  assert.ok(texture.image.data.every(Number.isFinite));
 }
 let releases=0;for(const resource of [...Object.values(palette),...textures])resource.addEventListener('dispose',()=>releases++);
 finish.dispose();finish.dispose();assert.equal(releases,8);
});

test('metric UVs retain metre scale on rotated translated planes and boxes',()=>{
 const angle=.61;
 const plane=new THREE.PlaneGeometry(3,6).rotateY(angle).translate(-300,30,-170);
 assert.equal(applyMetricUVs(plane),plane);
 const uv=plane.getAttribute('uv');
 const us=Array.from({length:uv.count},(_,i)=>uv.getX(i)),vs=Array.from({length:uv.count},(_,i)=>uv.getY(i));
 assert.ok(Math.abs(Math.max(...us)-Math.min(...us)-2)<.0001);
 assert.ok(Math.abs(Math.max(...vs)-Math.min(...vs)-4)<.0001);
 const box=applyMetricUVs(new THREE.BoxGeometry(2,3,.12).rotateY(angle).translate(-300,30,-170));
 assert.ok(Array.from(box.getAttribute('uv').array).every(Number.isFinite));
 plane.dispose();box.dispose();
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
