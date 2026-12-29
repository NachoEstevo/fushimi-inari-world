import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/webgpu';
import {texture,uniform,vec3} from 'three/tsl';
import {paintedContours} from './aozora-ink.mjs';

test('Aozora emits one guarded depth read and four bounded silhouette taps in the existing fragment stage',()=>{
 const camera=new THREE.PerspectiveCamera(),mesh=new THREE.Mesh(new THREE.PlaneGeometry());
 const renderer=new THREE.WebGPURenderer({canvas:{style:{},addEventListener(){}}});
 renderer.hasFeature=()=>true;renderer.hasCompatibility=()=>true;
 renderer.backend.utils={getTextureSampleData:()=>({primarySamples:1})};
 const depth=texture(new THREE.DepthTexture(2,2)),strength=uniform(0);
 const builder=renderer.backend.createNodeBuilder(mesh,renderer);
 builder.camera=camera;builder.setShaderStage('fragment');
 try{
   const effect=paintedContours({camera,depth,graded:vec3(.2,.3,.5),strength});
   const {code}=builder.flowStagesNode(effect,'vec3');
   const gate=code.indexOf('if ('),range=code.lastIndexOf('if (');
   assert.ok(gate>=0&&range>gate);
   assert.doesNotMatch(code.slice(0,gate),/texture(?:Load|Sample)/);
   assert.equal((code.slice(gate,range).match(/textureLoad\(/g)??[]).length,1);
   assert.equal((code.slice(range).match(/textureLoad\(/g)??[]).length,4);
   assert.doesNotMatch(code,/textureSample\(/);
 }finally{mesh.geometry.dispose();mesh.material.dispose();depth.value.dispose();}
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
