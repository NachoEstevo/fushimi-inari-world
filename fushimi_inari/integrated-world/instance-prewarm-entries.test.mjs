import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {collectInstancePrewarmEntries} from './instance-prewarm-entries.mjs';
test('known static batches contribute individual world bounds without changing rendering ownership',()=>{
 const root=new THREE.Group();root.position.set(100,3,0);
 const a=new THREE.InstancedMesh(new THREE.BoxGeometry(2,2,2),new THREE.MeshStandardMaterial(),2);
 a.setMatrixAt(0,new THREE.Matrix4().makeTranslation(10,0,0));a.setMatrixAt(1,new THREE.Matrix4().makeTranslation(20,0,0));root.add(a);
 const shadow=a.clone();shadow.userData.shadowOnly=true;root.add(shadow);root.updateMatrixWorld(true);
 const parent=a.parent,entries=collectInstancePrewarmEntries([root,a]);
 assert.equal(entries.length,1);assert.equal(entries[0].object,a);assert.equal(a.parent,parent);assert.equal(a.visible,true);
 assert.equal(entries[0].bounds.center.x,115);assert.equal(entries[0].bounds.center.y,3);assert.ok(entries[0].bounds.radius>=6);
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
