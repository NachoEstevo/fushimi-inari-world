import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {preservedForestLOD} from './forest-lod.mjs';

for(const maple of [false,true])test('far '+(maple?'maples':'cedars')+' retain their leaf texture, colour and source bounds at 20 triangles',()=>{
 const source=mergeGeometries(Array.from({length:maple?26:28},(_,i)=>
  new THREE.PlaneGeometry(2,1,3,3).rotateY(i*2.4).translate(0,i*.1,0)));
 const material=new THREE.MeshStandardMaterial({map:new THREE.Texture(),side:THREE.DoubleSide,alphaTest:.28});
 const chunks=new THREE.Group();
 for(let i=0;i<2;i++){
  const near=new THREE.InstancedMesh(source,material,1);
  near.setMatrixAt(0,new THREE.Matrix4().makeTranslation(20+i*30,5,43));
  near.setColorAt(0,new THREE.Color('#828179'));near.computeBoundingSphere();chunks.add(near);
 }
 preservedForestLOD(chunks,maple);
 const [near,middle,far]=chunks.children[0].levels.map(l=>l.object);
 assert.equal(middle.material,far.material);
 assert.equal(far.material,material);
 assert.equal(far.geometry,chunks.children[1].levels[2].object.geometry);
 assert.equal(far.geometry.index.count,60);
 assert.equal(far.count,near.count);
 assert.deepEqual(far.instanceColor.array,near.instanceColor.array);
 const {position,normal,uv}=far.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const v=new THREE.Vector3().fromBufferAttribute(position,i);
  assert.ok(far.geometry.boundingBox.containsPoint(v));
  assert.ok(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<1e-5);
  assert.ok([0,1].includes(uv.getX(i))&&[0,1].includes(uv.getY(i)));
 }
 near.computeBoundingBox();far.computeBoundingBox();
 for(const key of ['min','max'])assert.ok(near.boundingBox[key].distanceTo(far.boundingBox[key])<1e-5);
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
