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
