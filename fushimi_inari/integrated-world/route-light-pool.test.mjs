import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installRouteLighting} from './route-lighting-nodes.mjs';

test('walking past the third closest lamp cannot move a lit source or flash the other two',()=>{
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
  const lighting=installRouteLighting(scene,[],()=>0,{extraEmitters:[[-4,1,0],[-1,1,0],[1,1,0],[4,1,0]]});
  const lights=scene.children.filter(o=>o.isPointLight);
  camera.position.set(-.5,1.7,0);lighting.setMode('night');lighting.update(camera,0);
  const left=lights.find(o=>o.position.x===-4),fixed=lights.filter(o=>o!==left);
  const xs=fixed.map(o=>o.position.x);
  camera.position.x=.5;
  let faded=false,moved=false;
  for(let i=0;i<55;i++){
    const x=left.position.x,strength=left.intensity;lighting.update(camera,1/60);
    assert.deepEqual(fixed.map(o=>o.position.x),xs);
    assert.ok(fixed.every(o=>o.intensity===16));
    if(x!==left.position.x){assert.equal(left.intensity,0);moved=true;}
    if(left.intensity>0&&left.intensity<16)faded=true;
    assert.ok(Math.abs(left.intensity-strength)<1.51);
  }
  assert.ok(faded&&moved);assert.equal(left.position.x,4);assert.equal(left.intensity,16);
  lighting.setMode('day');lighting.update(camera,.1);assert.ok(lights.every(o=>o.intensity===0));
});

test('the hanging lamps use the same pool and less power beside the timber',()=>{
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),lanternMaterial=new THREE.MeshStandardMaterial();
  const lighting=installRouteLighting(scene,[],()=>0,{extraEmitters:[[1,0,0]],hangingEmitters:[[2,0,0]],lanternMaterial});
  lighting.setMode('night');lighting.update(camera,0);
  const lights=scene.children.filter(o=>o.isPointLight);
  assert.equal(lights.length,3);assert.equal(lights[0].intensity,16);
  assert.ok(lights[1].intensity>1&&lights[1].intensity<2);
  assert.ok(lanternMaterial.emissiveIntensity>1);
  lighting.setMode('day');assert.ok(lanternMaterial.emissiveIntensity<.1);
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
