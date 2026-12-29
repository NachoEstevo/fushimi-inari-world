import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {routeLightPositions,installRouteLighting} from './route-lighting.mjs';

test('trail markers avoid steep drops and repeated locations',()=>{
 const route=Array.from({length:101},(_,i)=>[i,0,0]);
 const flat=routeLightPositions(route,()=>0);
 assert.equal(flat.length,3);assert.ok(flat.every(p=>p[2]===2.6));
 assert.equal(routeLightPositions(route,()=>-10).length,0);
 const loop=routeLightPositions([...route,...route.slice().reverse()],()=>0);
 for(let i=0;i<loop.length;i++)for(let j=i+1;j<loop.length;j++)assert.ok(Math.hypot(loop[i][0]-loop[j][0],loop[i][2]-loop[j][2])>12);
});
test('lighting keeps a fixed three-light budget and only illuminates nearby markers',()=>{
 const scene=new THREE.Scene(),route=Array.from({length:101},(_,i)=>[i,0,0]);
 const lighting=installRouteLighting(scene,route,()=>0),camera=new THREE.PerspectiveCamera();
 const lights=scene.children.filter(o=>o.isPointLight);
 assert.equal(lights.length,3);assert.ok(lights.every(l=>!l.castShadow));
 lighting.setMode('night');camera.position.set(28,1.7,0);lighting.update(camera,1);
 assert.ok(lights.some(l=>l.intensity>0));
 camera.position.set(500,100,500);lighting.update(camera,1);assert.ok(lights.every(l=>l.intensity===0));
 lighting.setMode('day');assert.ok(lights.every(l=>l.intensity===0));
});

test('existing lantern positions join the bounded pool without activating extra lights',()=>{
 const scene=new THREE.Scene(),parent=new THREE.Group(),old=new THREE.PointLight();parent.position.set(10,2,3);old.position.set(1,1,1);parent.add(old);scene.add(parent);
 const lighting=installRouteLighting(scene,[],()=>0,{existingLights:[old]}),camera=new THREE.PerspectiveCamera();
 camera.position.set(11,3,4);lighting.setMode('night');lighting.update(camera,1);
 assert.equal(old.visible,false);assert.equal(old.intensity,0);
 const active=scene.children.filter(o=>o.isPointLight&&o.intensity>0);
 assert.equal(active.length,1);assert.deepEqual(active[0].position.toArray(),[11,3,4]);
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
