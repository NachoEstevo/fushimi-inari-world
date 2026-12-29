import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {makeEntranceGroundMask} from './entrance-ground.mjs';
import {createTextureStreaming} from './texture-streaming.mjs';

test('TSL terrain layers preserve entrance attributes and mapped street ownership', {skip:Number(THREE.REVISION)<180}, async()=>{
 const {blendCourtyardGround}=await import('./courtyard-ground-nodes.mjs');
 const {blendEntranceGround}=await import('./entrance-ground-nodes.mjs');
 const {blendKeihanStreetGround}=await import('./keihan-street-ground-nodes.mjs');
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,40,0,0,40,0,25,400,0,400],3));
 geometry.setAttribute('groundCover',new THREE.Float32BufferAttribute([0,.2,.5,1],1));
 geometry.setAttribute('precinctGrass',new THREE.Float32BufferAttribute([1,.5,.2,0],1));
 const position=geometry.attributes.position.array.slice();
 const material=new THREE.MeshStandardNodeMaterial(),gravel={map:new THREE.Texture()};
 const romon={target:[0,0,0],source:[0,0,0],yaw:.2};
 const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
 const hook=material.onBeforeCompile;
 blendCourtyardGround(material,gravel,romon);
 assert.equal(material.terrainGravelMap,gravel.map);
 assert.ok(Object.values(material).includes(gravel.map));
 const courtColor=material.colorNode,courtNormal=material.normalNode;
 assert.ok(courtColor.isNode&&courtNormal.isNode);
 blendEntranceGround(geometry,material,gravel,romon,features);
 assert.notEqual(material.colorNode,courtColor);assert.notEqual(material.normalNode,courtNormal);
 const mask=makeEntranceGroundMask(romon,features);
 for(let i=0;i<3;i++)assert.ok(Math.abs(geometry.attributes.entranceGround.getX(i)-mask(geometry.attributes.position.getX(i),geometry.attributes.position.getZ(i)))<1e-6);
 assert.equal(geometry.attributes.entranceGround.getX(3),0);
 const entranceColor=material.colorNode;
 const report=blendKeihanStreetGround(geometry,material,features);
 assert.equal(report.segments,43);assert.equal(report.geometryUnchanged,true);assert.notEqual(material.colorNode,entranceColor);
 assert.deepEqual(geometry.attributes.position.array,position);assert.equal(material.onBeforeCompile,hook);
 const lastColor=material.colorNode;
 assert.equal(blendKeihanStreetGround(geometry,material,{paths:[]}).built,false);
 assert.equal(material.colorNode,lastColor);
});

test('terrain-only gravel streams into the Texture already captured by TSL', {skip:Number(THREE.REVISION)<180}, async()=>{
 const {blendCourtyardGround}=await import('./courtyard-ground-nodes.mjs');
 const requests=[],stream=createTextureStreaming({loadImage:async url=>{requests.push(url);return {width:8,height:8};}});
 const map=stream.load('../assets/textures/terrain-test.png');
 const material=new THREE.MeshStandardNodeMaterial();
 blendCourtyardGround(material,{map},{target:[0,0,0],yaw:0});
 const scene=new THREE.Scene();scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));
 await stream.prepare(scene,new THREE.Vector3());
 assert.equal(requests.length,1);assert.equal(map.image.width,8);assert.equal(material.terrainGravelMap,map);
 assert.equal(stream.stats.users,1);
});

test('three final terrain weights share a vertex word after the stone shoulders are set',
 {skip:Number(THREE.REVISION)<180},async()=>{
 const {packTerrainWeights}=await import('./terrain-weights.mjs');
 const n=80001,geometry=new THREE.BufferGeometry(),position=new THREE.BufferAttribute(new Float32Array(n*3),3);
 const w=Float32Array.from({length:n},(_,i)=>i/(n-1)),grass=w.slice().reverse();
 const apron=w.map((v,i)=>i%3?.065:1);
 geometry.setAttribute('position',position);
 geometry.setAttribute('entranceGround',new THREE.BufferAttribute(apron,1));
 let slices=0;
 await packTerrainWeights(geometry,w,grass,async()=>{slices++;});
 assert.equal(slices,3);assert.equal(geometry.attributes.position,position);
 assert.equal(geometry.attributes.entranceGround,undefined);
 const t=geometry.attributes.terrainWeights;
 assert.equal(t.array.byteLength,n*4);
 for(let i=0;i<n;i++){
  if(Math.max(Math.abs(t.getX(i)-w[i]),Math.abs(t.getY(i)-grass[i]),Math.abs(t.getZ(i)-apron[i]))>.501/255)
   assert.fail('incorrect terrain channel at '+i);
 }
});

test('terrain ambient occlusion shares the fourth byte and follows tree roots, not gate posts',
 {skip:Number(THREE.REVISION)<180},async()=>{
 const {packTerrainWeights}=await import('./terrain-weights.mjs');
 const geometry=new THREE.BufferGeometry(),points=[-2,-1,0,1,2,3,5,10];
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(x=>[x,63,-10]),3));
 const w=new Float32Array(points.length).fill(.5);
 geometry.setAttribute('entranceGround',new THREE.BufferAttribute(w,1));
 const tree={type:'cylinder',args:[0,-10,.44,63,73,'forest_tree']};
 const gate={type:'cylinder',args:[10,-10,.5,63,66,'senbon_torii']};
 await packTerrainWeights(geometry,w,w,()=>{},[tree,gate,tree]);
 const t=geometry.attributes.terrainWeights;
 assert.equal(t.array.byteLength,4*points.length);
 assert.ok(t.getW(2)>.5&&t.getW(2)<.7);
 assert.equal(t.getW(0),t.getW(4));
 assert.ok(t.getW(2)>t.getW(3)&&t.getW(3)>t.getW(4)&&t.getW(4)>t.getW(5));
 assert.equal(t.getW(6),0);assert.equal(t.getW(7),0);
 assert.equal(t.getX(2),128/255);assert.equal(t.getZ(2),128/255);
 geometry.dispose();
});

test('coarse terrain limits tree shade at corners shared with detailed faces',
 {skip:Number(THREE.REVISION)<180},async()=>{
 const {packTerrainWeights}=await import('./terrain-weights.mjs');
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute([
  0,63,0, 1,63,0, 0,63,-1, 0,63,0, 0,64,10, 10,64,0
 ],3));
 const w=new Float32Array(6);
 geometry.setAttribute('entranceGround',new THREE.BufferAttribute(w,1));
 await packTerrainWeights(geometry,w,w,()=>{},[{type:'cylinder',args:[0,0,.53,63,73,'tree']}]);
 const t=geometry.attributes.terrainWeights;
 assert.equal(t.getW(0),t.getW(3));
 assert.ok(t.getW(0)>0&&t.getW(0)<.16);
 assert.ok(t.getW(1)>.2&&t.getW(2)>.2);
 assert.equal(t.getW(4),0);
 geometry.dispose();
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
