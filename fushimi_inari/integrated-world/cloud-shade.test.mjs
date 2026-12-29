import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {vec3} from 'three/tsl';
import {attachCloudShade,CLOUD_SHADE_MAX} from './cloud-shade.mjs';

test('projected terrain shade composes existing blends and animates uniforms without recompilation',()=>{
  const material=new THREE.MeshStandardNodeMaterial();
  const blend=vec3(.4,.5,.2);material.colorNode=blend;
  const shade=attachCloudShade(material),node=material.colorNode,version=material.version;
  const uniforms=[];node.traverse(value=>{if(value.isUniformNode)uniforms.push(value);});
  assert.ok(CLOUD_SHADE_MAX>0&&CLOUD_SHADE_MAX<=.12);
  assert.ok(node!==blend);let hasBlend=false;node.traverse(value=>{if(value===blend)hasBlend=true;});assert.ok(hasBlend);
  shade.update(120,'gold');
  assert.ok(uniforms.some(value=>value.value===120));assert.ok(uniforms.some(value=>value.value===CLOUD_SHADE_MAX));
  shade.update(150,'night');assert.ok(uniforms.every(value=>value.value!==CLOUD_SHADE_MAX));
  shade.update(180,'day');assert.ok(uniforms.some(value=>value.value===CLOUD_SHADE_MAX));
  assert.equal(material.colorNode,node);assert.equal(material.version,version);
});

test('plain terrain material receives a node and invalid elapsed time cannot poison shader uniforms',()=>{
  const material=new THREE.MeshStandardNodeMaterial(),shade=attachCloudShade(material);
  shade.update(NaN,'day');
  material.colorNode.traverse(node=>{if(node.isUniformNode&&typeof node.value==='number')assert.ok(Number.isFinite(node.value));});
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
