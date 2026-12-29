import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {vec2,vec3} from 'three/tsl';
import {gunzipSync} from 'node:zlib';
import {apronGrid,loadKyotoAprons} from './kyoto-aprons.mjs';
import {sampleKyotoApron,sampleStreetField,keihanStreetWeight,blendKeihanStreetGround,makeKeihanStreetGroundMask} from './keihan-street-ground-nodes.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));

test('terrain street distances compile inside a lazy bounds branch',()=>{
 const layout=makeKeihanStreetGroundMask(features);
 assert.equal(layout.segments.length,43);
 // Compile the actual TSL flow without a renderer, canvas or GPU device.
 const builder=new THREE.NodeBuilder(null,{backend:{isWebGPUBackend:true},debug:{diagnostics:false}});
 builder.setShaderStage('fragment');
 const flow=builder.flowStagesNode(keihanStreetWeight(layout,vec2(-300,-100)),'float');
 const start=flow.code.indexOf('if (');
 assert.ok(start>0);
 const opening=flow.code.indexOf('{',start),closing=flow.code.lastIndexOf('}');
 const condition=flow.code.slice(start,opening),branch=flow.code.slice(opening+1,closing);
 assert.equal((condition.match(/>=|<=/g)??[]).length,4,'all four inclusive bounds are checked');
 assert.equal((branch.match(/length\(/g)??[]).length,43,'every authored segment stays inside the branch');
 assert.equal((branch.match(/smoothstep\(/g)??[]).length,43);
 assert.doesNotMatch(flow.code.slice(0,start)+flow.code.slice(closing+1),/length\(|smoothstep\(|dot\(/,
  'distance work must not be hoisted before the branch or eagerly selected');
 assert.match(flow.code.slice(0,start),/= 0\.0;/,'outside fragments retain a zero weight');
 const [xmin,xmax,zmin,zmax]=layout.bounds;
 for(const point of [[xmin-1,zmin],[xmax+1,zmax],[xmin,zmin-1],[xmax,zmax+1]])assert.equal(layout.mask(...point),0);
});

test('the baked street variant samples once inside bounds with an explicit level',()=>{
 // Replace only the backend instruction printer. NodeBuilder still emits
 // the real condition, UV transform, swizzle and outside colour.
 const field=new THREE.Texture(),calls=[];
 const builder=new THREE.NodeBuilder(null,{backend:{isWebGPUBackend:true},debug:{diagnostics:false}});
 builder.setShaderStage('fragment');
 builder.generateTextureLevel=(map,sampler,coords,level)=>{
  calls.push({map,level});
  return 'sampleLevel('+sampler+', '+coords+', '+level+')';
 };
 const flow=builder.flowStagesNode(sampleStreetField(field,vec2(-204,-84)),'vec3');
 assert.equal(calls.length,1);
 assert.equal(calls[0].map,field);
 assert.equal(calls[0].level,'0.0');
 const opening=flow.code.indexOf('if ('),closing=flow.code.lastIndexOf('}');
 assert.match(flow.code.slice(0,opening),/vec3\( 1\.0, 1\.0, 0\.0 \)/);
 assert.equal((flow.code.match(/sampleLevel\(/g)??[]).length,1);
 assert.match(flow.code.slice(opening,closing),/sampleLevel\(/);
 assert.doesNotMatch(flow.code,/length\(|smoothstep\(|\/\/ return/);
});

test('the town contact field stays outside the authored core and survives HTTP decompression',async t=>{
 const packed=readFileSync(new URL('./kyoto-aprons-v1.gz',import.meta.url));
 const unpacked=gunzipSync(packed);
 const {x,z,width,depth}=apronGrid;
 assert.equal(unpacked.length,width*depth);
 const at=(a,b)=>unpacked[(b-z)*width+a-x];
 // Full paving at the lane centre, stronger near the two mapped walls.
 assert.equal(at(-157,-273),128);
 assert.ok(at(-162,-273)>210&&at(-153,-273)>210);
 for(let b=-251;b<166;b++)for(let a=-365;a<-48;a++)assert.equal(at(a,b),0);
 for(let b=-207;b<207;b++)assert.equal(at(0,b),0);
 for(let i=0;i<width;i++)assert.equal(unpacked[i]+unpacked[(depth-1)*width+i],0);
 const queue=[packed,unpacked,packed.subarray(0,60),new Uint8Array(100)];
 t.mock.method(globalThis,'fetch',async()=>new Response(queue.shift()));
 for(let i=0;i<2;i++){
  const map=await loadKyotoAprons();
  assert.equal(map.format,THREE.RedFormat);
  assert.equal(map.image.width,width);
  assert.equal(map.image.height,depth);
  assert.equal(map.magFilter,THREE.LinearFilter);
  assert.equal(map.generateMipmaps,false);
  assert.ok(unpacked.equals(map.image.data));
  map.dispose();
 }
 assert.equal(await loadKyotoAprons(),null);
 assert.equal(await loadKyotoAprons(),null);
});

test('the apron lookup stays inside bounds with no derivative or extra sample',()=>{
 const field=new THREE.Texture();
 const builder=new THREE.NodeBuilder(null,{backend:{isWebGPUBackend:true},debug:{diagnostics:false}});
 builder.setShaderStage('fragment');
 builder.generateTextureLevel=(map,sampler,coords,level)=>{
  assert.equal(map,field);
  assert.equal(level,'0.0');
  return 'contact('+sampler+', '+coords+', '+level+')';
 };
 const {code}=builder.flowStagesNode(sampleKyotoApron(field,vec2(-156,-273)),'float');
 const open=code.indexOf('if ('),end=code.lastIndexOf('}');
 assert.ok(open>0);
 assert.match(code.slice(0,open),/= 0\.0;/);
 assert.equal((code.match(/contact\(/g)??[]).length,1);
 assert.match(code.slice(open,end),/contact\(/);
});

test('bounded node blend preserves existing terrain geometry and composes its appearance',()=>{
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute([-300,30,-120,-290,30,-120,-300,30,-110],3));
 geometry.computeVertexNormals();
 const positions=geometry.attributes.position.array.slice(),normals=geometry.attributes.normal.array.slice();
 const material=new THREE.MeshStandardNodeMaterial(),previous=vec3(.3,.4,.2);material.colorNode=previous;
 const report=blendKeihanStreetGround(geometry,material,features);
 assert.equal(report.built,true);assert.equal(report.segments,43);
 assert.deepEqual(geometry.attributes.position.array,positions);assert.deepEqual(geometry.attributes.normal.array,normals);
 let retained=false;material.colorNode.traverse(node=>{if(node===previous)retained=true;});assert.ok(retained);
 const untouched=new THREE.MeshStandardNodeMaterial();untouched.colorNode=previous;
 assert.equal(blendKeihanStreetGround(geometry,untouched,{paths:[]}).built,false);
 assert.equal(untouched.colorNode,previous);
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
