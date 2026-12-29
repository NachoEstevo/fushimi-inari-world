import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildOkushaReceptionDisplay} from './okusha-reception-display.mjs';
import {receptionFinishes} from './reception-finishes.mjs';

test('four Okusha displays share the reception cloth atlas and stay inside the sill',()=>{
 const root=new THREE.Group(),host=new THREE.Group(),palette={stoneMat:new THREE.MeshStandardMaterial()};
 const w=9.52549,depth=8.85526;
 assert.equal(buildOkushaReceptionDisplay(root,palette),null);
 host.name='Okusha gift and reception counter';
 host.position.set(-42,7,19);host.rotation.y=.41;
 host.add(new THREE.Mesh(new THREE.BoxGeometry(w,2.8,depth)));
 root.add(host);
 const stats=buildOkushaReceptionDisplay(root,palette);
 assert.equal(stats.batches,1);
 assert.ok(stats.triangles>0&&stats.triangles<1200);
 const display=root.getObjectByName('Okusha reception votive display');
 assert.ok(display.position.equals(host.position)&&display.quaternion.equals(host.quaternion));
 const mesh=display.children[0];
 assert.equal(mesh.material,receptionFinishes(palette).stock);
 const {position:p,uv,normal}=mesh.geometry.attributes;
 const windows=new Set();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=-p.getZ(i)-depth/2;
  assert.ok(Math.abs(x)<=w*.5&&y>=1&&y<1.42&&z>=.069&&z<=.531);
  assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99);
  assert.ok(uv.getX(i)>0&&uv.getX(i)<1&&uv.getY(i)>0&&uv.getY(i)<1);
  if(y>1.2)windows.add(Math.floor(x*4/w+2));
 }
 assert.equal(windows.size,4);
 assert.equal(buildOkushaReceptionDisplay(root,palette),null);
 assert.equal(host.children.length,1);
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
