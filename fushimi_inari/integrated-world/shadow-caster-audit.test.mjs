import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {captureShadowCasters} from './shadow-caster-audit.mjs';
function fixture(){
 const scene=new THREE.Scene(),shadowCamera=new THREE.OrthographicCamera(),mainCamera=new THREE.PerspectiveCamera();
 const geometry=new THREE.BoxGeometry(),material=new THREE.MeshBasicMaterial();material.name='bark';
 const mesh=new THREE.InstancedMesh(geometry,material,4);mesh.name='trees';scene.add(mesh);
 const plain=new THREE.Mesh(new THREE.BoxGeometry(),material);scene.add(plain);
 const call=(object,camera,group=null)=>object.onBeforeRender.call(object,{},scene,camera,object.geometry,material,group);
 return {scene,shadowCamera,mainCamera,mesh,plain,call};
}
test('captures only shadow draws, counts instancing and draw ranges, preserves callbacks',()=>{
 const f=fixture();let calls=0,receiver;const original=function(){calls++;receiver=this;};f.mesh.onBeforeRender=original;
 f.mesh.geometry.setDrawRange(3,12);
 const result=captureShadowCasters({...f,label:o=>o===f.mesh?'forest':'other',render(){
  f.call(f.mesh,f.mainCamera);f.call(f.mesh,f.shadowCamera);f.call(f.plain,f.shadowCamera,{start:0,count:6});
 }});
 assert.equal(calls,2);assert.equal(receiver,f.mesh);assert.equal(f.mesh.onBeforeRender,original);
 assert.equal(result.totalDraws,2);assert.equal(result.totalTriangles,18);assert.equal(result.top[0].label,'forest');assert.equal(result.top[0].triangles,16);assert.equal(result.top[0].instances,4);assert.equal(result.top[0].material,'bark');
});
test('restores callbacks when rendering fails',()=>{
 const f=fixture(),original=f.mesh.onBeforeRender,other=f.plain.onBeforeRender;
 assert.throws(()=>captureShadowCasters({...f,render(){f.call(f.mesh,f.shadowCamera);throw Error('render failed');}}),/render failed/);
 assert.equal(f.mesh.onBeforeRender,original);assert.equal(f.plain.onBeforeRender,other);
});
test('ranks and bounds output without truncating totals',()=>{
 const f=fixture();const result=captureShadowCasters({...f,render(){for(let i=0;i<30;i++)f.call(f.mesh,f.shadowCamera);}});
 assert.equal(result.totalDraws,30);assert.equal(result.draws,30);assert.equal(result.top.length,25);assert.equal(result.totalTriangles,30*12*4);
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
