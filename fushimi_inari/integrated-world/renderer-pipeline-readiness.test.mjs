import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installPendingPipelineGuard} from './pending-pipeline-guard.mjs';

// This pins the browser's r180 lifecycle, not shader validation. Only the GPU
// device is deferred; cache publication and pipeline binding use the real engine.
test('r180 pending pipelines skip only their own draw until late GPU completion',
 {skip:THREE.REVISION!=='180'},async()=>{
  const [{default:DataMap},{default:Pipelines},{default:WebGPUPipelineUtils}]=await Promise.all([
   import('three/src/renderers/common/DataMap.js'),
   import('three/src/renderers/common/Pipelines.js'),
   import('three/src/renderers/webgpu/utils/WebGPUPipelineUtils.js')
  ]);
  const backend=new DataMap(),readyHandle={ready:true},otherHandle={alreadyReady:true};
  backend.isWebGPUBackend=true;
  let finish,asyncCreates=0,syncCreates=0,bound=0;
  backend.device={
   createPipelineLayout:()=>({}),
   createRenderPipeline(){syncCreates++;throw Error('unexpected synchronous compilation');},
   createRenderPipelineAsync(){asyncCreates++;return new Promise(resolve=>{finish=()=>resolve(readyHandle);});}
  };
  backend.utils={getPrimitiveTopology:()=> 'triangle-list',getCurrentColorFormat:()=> 'bgra8unorm',
   getCurrentDepthStencilFormat:()=> 'depth24plus',getSampleCountRenderContext:()=>1};
  backend.attributeUtils={createShaderVertexBuffers:()=>[]};
  backend.createProgram=program=>{backend.get(program).module={};};
  backend.needsRenderUpdate=()=>false;backend.getRenderCacheKey=()=> 'walking-view';
  const utils=new WebGPUPipelineUtils(backend),pipelines=new Pipelines(backend,{});
  backend.createRenderPipeline=(object,promises)=>utils.createRenderPipeline(object,promises);
  const geometry=new THREE.PlaneGeometry(),material=new THREE.MeshBasicMaterial({transparent:true,
   blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false});
  const object=new THREE.InstancedMesh(geometry,material,8);
  const renderObject={object,geometry,material,context:{textures:null,depth:true,stencil:false},
   getBindings:()=>[],getNodeBuilderState:()=>({vertexShader:'vertex',fragmentShader:'fragment'})};
  const pass={setPipeline(handle){
   if(handle!==readyHandle&&handle!==otherHandle)throw new TypeError('not a GPURenderPipeline');
   bound++;
  }};
  const delegated=[],info={frame:1};
  backend.draw=function(value,renderInfo){
   assert.equal(this,backend);assert.equal(renderInfo,info);
   utils.setPipeline(pass,this.get(value.pipeline).pipeline);delegated.push(value);return 'drawn';
  };
  const originalDraw=backend.draw,promises=[];let guard;
  try{
   const pending=pipelines.getForRender(renderObject,promises);
   assert.equal(asyncCreates,1);assert.equal(promises.length,1);
   assert.equal(pipelines.caches.get(pending.cacheKey),pending);
   assert.equal(backend.get(pending).pipeline,undefined);
   // A normal draw retrieves the same pending cache entry, without compiling
   // a synchronous replacement or waiting for the outstanding GPU promise.
   assert.equal(pipelines.getForRender(renderObject),pending);
   assert.equal(syncCreates,0);assert.equal(asyncCreates,1);
   // The pass already drew another transparent object before this one.
   utils._activePipelines.set(pass,{previous:true});
   assert.throws(()=>utils.setPipeline(pass,backend.get(pending).pipeline),
    {name:'TypeError',message:'not a GPURenderPipeline'});
   assert.equal(bound,0);
   guard=installPendingPipelineGuard(backend);
   assert.equal(backend.draw(renderObject,info),undefined);
   assert.equal(delegated.length,0);assert.equal(bound,0);
   // A second render object is already GPU-ready in the very same pass.
   const otherObject={...renderObject,pipeline:{}};backend.get(otherObject.pipeline).pipeline=otherHandle;
   assert.equal(backend.draw(otherObject,info),'drawn');
   assert.deepEqual(delegated,[otherObject]);assert.equal(bound,1);
   finish();await Promise.all(promises);
   assert.equal(pipelines.getForRender(renderObject),pending);
   assert.equal(backend.get(pending).pipeline,readyHandle);
   assert.equal(backend.draw(renderObject,info),'drawn');
   assert.deepEqual(delegated,[otherObject,renderObject]);
   assert.equal(bound,2);assert.equal(asyncCreates,1);assert.equal(syncCreates,0);
   guard.dispose();assert.equal(backend.draw,originalDraw);
  }finally{
   guard?.dispose();
   finish?.();await Promise.all(promises);
   object.dispose();geometry.dispose();material.dispose();
  }
 });

test(`r${THREE.REVISION} native pipeline readiness rejects pending handles without installing the legacy guard`,
 {skip:!['186','187'].includes(THREE.REVISION)},async()=>{
  const [{default:DataMap},{default:Pipelines}]=await Promise.all([
   import('three/src/renderers/common/DataMap.js'),import('three/src/renderers/common/Pipelines.js')]);
  const backend=new DataMap();backend.isWebGPUBackend=true;backend.draw=()=>{};
  const original=backend.draw,pipelines=new Pipelines(backend,{}),object={pipeline:{}};
  pipelines.get(object).pipeline=object.pipeline;
  const handle=installPendingPipelineGuard(backend);assert.equal(backend.draw,original);
  assert.equal(pipelines.isReady(object),false);
  backend.get(object.pipeline).pipeline=null;assert.equal(pipelines.isReady(object),false);
  backend.get(object.pipeline).pipeline={ready:true};assert.equal(pipelines.isReady(object),true);
  handle.dispose();assert.equal(backend.draw,original);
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
