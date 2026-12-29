import test from 'node:test';
import assert from 'node:assert/strict';
import {observePrewarmRenders} from './prewarm-render-observer.mjs';
test('only completed main-camera draws warm exact registered meshes, preserving callbacks and ownership',()=>{
 let rendering=false,calls=0;const camera={},shadow={},seen=[],proto={onAfterRender(){calls++;return 7;}},mesh=Object.assign(Object.create(proto),{isMesh:true}),lod={isMesh:false};
 const observer=observePrewarmRenders([{object:mesh},{object:mesh},{object:lod}],{camera,service:{markRendered:o=>seen.push(o)},isRendering:()=>rendering});
 assert.equal(mesh.onAfterRender(null,null,camera),7);rendering=true;mesh.onAfterRender(null,null,shadow);mesh.onAfterRender(null,null,camera);
 assert.deepEqual(seen,[mesh]);assert.equal(calls,3);assert.equal(lod.onAfterRender,undefined);observer.dispose();assert.equal(Object.hasOwn(mesh,'onAfterRender'),false);observer.dispose();
});
test('multi-material draws and callback-invalidated materials do not mark a whole root ready',()=>{
 const camera={},seen=[],multi={isMesh:true,material:[{},{}],onAfterRender(){}},mesh={isMesh:true,material:{version:0},onAfterRender(){this.material.version++;}};
 const observer=observePrewarmRenders([{object:multi},{object:mesh}],{camera,service:{markRendered:o=>seen.push(o)},isRendering:()=>true});
 multi.onAfterRender(null,null,camera);mesh.onAfterRender(null,null,camera);assert.deepEqual(seen,[]);observer.dispose();
});
test('render callbacks retain the engine arguments, receiver and return value; thrown draws never warm',()=>{
 const camera={},renderer={},scene={},geometry={},material={version:0},group={},failure=new Error('draw failed'),seen=[];
 let fail=false;const mesh={isMesh:true,material,onAfterRender(...args){
  assert.equal(this,mesh);assert.deepEqual(args,[renderer,scene,camera,geometry,material,group]);
  if(fail)throw failure;return group;
 }};
 const original=mesh.onAfterRender,observer=observePrewarmRenders([{object:mesh}],{camera,service:{markRendered:o=>seen.push(o)},isRendering:()=>true});
 assert.equal(mesh.onAfterRender(renderer,scene,camera,geometry,material,group),group);assert.deepEqual(seen,[mesh]);
 fail=true;assert.throws(()=>mesh.onAfterRender(renderer,scene,camera,geometry,material,group),error=>error===failure);assert.deepEqual(seen,[mesh]);
 observer.dispose();assert.equal(mesh.onAfterRender,original);
});
test('a callback replacing its material cannot warm the new material with the old draw',()=>{
 const camera={},seen=[],drawn={version:0},replacement={version:0},mesh={isMesh:true,material:drawn,onAfterRender(){this.material=replacement;}};
 const observer=observePrewarmRenders([{object:mesh}],{camera,service:{markRendered:o=>seen.push(o)},isRendering:()=>true});
 mesh.onAfterRender(null,null,camera,null,drawn,null);assert.deepEqual(seen,[]);observer.dispose();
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
