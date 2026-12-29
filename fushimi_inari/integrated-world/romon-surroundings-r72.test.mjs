import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildRomonSurroundingsR72,romonCourtDrainRuns} from './romon-surroundings-r72.mjs';
import {rigidPoint} from './spatial.mjs';

test('north drainage meets existing threshold, stays clear of the central arch and is idempotent',()=>{
  const root=new THREE.Group(),existing=new THREE.Group();existing.name='existing architecture';root.add(existing);
  const romon={source:[0,1.6,0],target:[12,42,-5],yaw:-1.51};
  const stone=new THREE.MeshStandardMaterial(),surfaces={height:()=>40.4};
  const report=buildRomonSurroundingsR72(root,romon,surfaces,{entryStoneMat:stone});
  assert.deepEqual(romonCourtDrainRuns[0].a,[-19.85,-3.22]);
  for(const run of romonCourtDrainRuns)for(const [x]of [run.a,run.b])assert.ok(x<=-5.6,'keep clear of gate opening');
  assert.equal(report.runs,2);assert.equal(report.collidersAdded,0);assert.equal(report.drawCalls,3);assert.ok(report.length>18);assert.ok(report.grateBars>290);
  const group=root.children[1],counts=group.children.map(m=>m.count);
  assert.equal(buildRomonSurroundingsR72(root,romon,surfaces,{entryStoneMat:stone}),report);
  assert.equal(root.children.length,2);assert.equal(root.children[0],existing);assert.deepEqual(group.children.map(m=>m.count),counts);
  group.updateWorldMatrix(true,true);
  const matrix=new THREE.Matrix4(),position=new THREE.Vector3();
  for(const mesh of group.children)for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);position.setFromMatrixPosition(matrix);position.applyMatrix4(group.matrixWorld);
    assert.ok(position.y>40.39&&position.y<40.46,'flush sampled court rather than inherited arbitrary datum');
    assert.ok(Number.isFinite(position.x)&&Number.isFinite(position.z));
  }
  const expected=rigidPoint([-19.85,0,-3.22],romon.source,romon.target,romon.yaw);assert.ok(Number.isFinite(expected[0]));
});

test('nonfinite drain surface fails visibly instead of inserting corrupt geometry',()=>{
  const root=new THREE.Group(),romon={source:[0,0,0],target:[0,0,0],yaw:0};
  assert.throws(()=>buildRomonSurroundingsR72(root,romon,{height:()=>NaN},{stoneMat:new THREE.MeshStandardMaterial()}),/Nonfinite/);
  assert.equal(root.children.length,0);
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
