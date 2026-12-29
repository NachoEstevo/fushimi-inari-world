import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {toriiVisualBoundsCorners} from './mountain-torii.mjs';

test('gate visual bounds include full kasagi/end tips at actual station scale and yaw',()=>{
  const bounds=new THREE.Box3(new THREE.Vector3(-2.112567,0,-.144),new THREE.Vector3(2.112567,3.450713,.144));
  const matrix=new THREE.Matrix4().compose(new THREE.Vector3(577,104,-323),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),.73),new THREE.Vector3(1.37,.98,1.13));
  const corners=toriiVisualBoundsCorners(bounds,matrix),worldBounds=new THREE.Box3().setFromPoints(corners.map(p=>new THREE.Vector3(...p)));
  assert.equal(corners.length,8);assert.ok(corners.flat().every(Number.isFinite));
  for(let x=-2.112567;x<2.112568;x+=.1)for(const z of [-.144,.144])assert.ok(worldBounds.containsPoint(new THREE.Vector3(x,3.450713,z).applyMatrix4(matrix)));
  assert.ok(Math.abs(worldBounds.max.y-(104+3.450713*.98))<1e-9);
  const original=corners[0].slice();bounds.min.x=-9;assert.deepEqual(corners[0],original);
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
