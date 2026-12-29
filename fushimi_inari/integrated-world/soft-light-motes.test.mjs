import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/webgpu';
import {createSoftLightMotes} from './soft-light-motes.mjs';

test('soft-light motes use one bounded draw, no lights or targets, and preserve GPU resources while walking',()=>{
 const field=createSoftLightMotes(),scene=new THREE.Scene();scene.add(field.mesh);
 const geometry=field.mesh.geometry,material=field.mesh.material,attribute=geometry.attributes.moteSeed,values=attribute.array.slice(),version=attribute.version;
 let geometryDisposals=0,materialDisposals=0;geometry.addEventListener('dispose',()=>geometryDisposals++);material.addEventListener('dispose',()=>materialDisposals++);
 const position=new THREE.Vector3();position.toArray=()=>{throw Error('frame must not export camera coordinates');};
 try{
  assert.equal(field.stats.draws,0);field.setEnabled(true);assert.equal(field.stats.draws,1);assert.equal(field.mesh.count,28);
  field.setQuality('high');assert.equal(field.mesh.count,72);assert.equal(attribute.count,72);
  for(let i=0;i<1000;i++){position.set(i*.1,20,-i*.2);field.update(position,i/60);}
  assert.equal(field.mesh.geometry,geometry);assert.equal(field.mesh.material,material);assert.equal(attribute.version,version);assert.deepEqual(attribute.array,values);
  assert.equal(field.mesh.castShadow,false);assert.equal(material.depthWrite,false);assert.equal(material.depthTest,true);
  assert.equal(field.stats.extraLights,0);assert.equal(field.stats.textures,0);assert.equal(field.stats.renderTargets,0);
  field.setReducedMotion(true);assert.equal(field.mesh.visible,false);field.setQuality('balanced');assert.equal(field.mesh.visible,false);
  field.setReducedMotion(false);assert.equal(field.mesh.count,28);assert.equal(field.mesh.visible,true);
  field.setEnabled(false);assert.equal(field.mesh.visible,false);
 }finally{field.dispose();field.dispose();}
 assert.equal(geometryDisposals,1);assert.equal(materialDisposals,1);assert.equal(scene.children.length,0);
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
