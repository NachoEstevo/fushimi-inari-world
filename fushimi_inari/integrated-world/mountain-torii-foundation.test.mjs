import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {buildMountainTorii,setMountainGrain} from './mountain-torii.mjs';

test('cedar wraps once around each post and runs lengthwise on the nuki without changing relief UVs',()=>{
 const posts=[-1,1].map(s=>new THREE.CylinderGeometry(.122,.135,2.62,16).translate(s*1.24,1.96,0));
 const beam=new THREE.BoxGeometry(3.32,.17,.15).translate(0,2.64,0);
 const g=mergeGeometries([...posts,beam]),n=posts[0].attributes.position.count;
 const original=g.attributes.uv.array.slice();
 setMountainGrain(g,n*2);
 const {cedarUv:uv,position}=g.attributes;
 assert.deepEqual(g.attributes.uv.array,original);
 assert.equal(uv.count,position.count);assert.ok(uv.array.every(Number.isFinite));
 for(const k of [0,n]){
  assert.ok(Math.abs(1-uv.getX(k+16)+uv.getX(k))<1e-6);
  assert.equal(uv.getY(k),uv.getY(k+16));
  assert.ok(uv.getY(k)-uv.getY(k+17)>1.7);
 }
 assert.notEqual(uv.getY(0),uv.getY(n),'opposite timbers need separate knots');
 const left=2*n+4,right=n*2;
 assert.ok(Math.abs(uv.getY(right)-uv.getY(left))>1.6);
 assert.ok(Math.abs(uv.getX(right)-uv.getX(left))<.17);
 for(const mesh of [...posts,beam,g])mesh.dispose();
});

function fixture(){
 const material=()=>new THREE.MeshPhysicalMaterial();
 const columns=height=>mergeGeometries([-1,1].map(side=>new THREE.CylinderGeometry(.122,.135,height,16).translate(side*1.24,height/2,0)));
 const materials={blackNemakiMat:material(),entryStoneMat:material(),vermilionMat:material()};
 const legacy={materials,torii:{geometry:columns(2.62),blackGeometry:columns(.65),fresh:material(),weathered:material()}};
 const points=[[0,10,0],[0,10,40]],spatial={main:points,returning:points,graph:new Map(),anchors:[],connected:()=>points};
 const surfaces={height:()=>10,sample:()=>null,terrainHeight:(x,z)=>9+x*.15};
 return {root:new THREE.Group(),legacy,spatial,surfaces,colliders:[]};
}

test('inferred slope foundations use shared mineral finish while the authored black sleeves remain black',()=>{
 const oldDocument=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
 const f=fixture();
 try{
  const result=buildMountainTorii(f.root,f.legacy,f.spatial,f.surfaces,f.colliders);
  const supports=f.root.children.filter(o=>o.name==='Mountain torii grounded nemaki'||o.name==='Mountain torii mineral foundations');
  assert.ok(result.count>5);assert.equal(result.supportCount,result.count*2);
  assert.ok(supports.length>0);
  for(const support of supports){
   assert.equal(support.material,f.legacy.materials.entryStoneMat,'terrain compensation is mineral, not an elongated painted sleeve');
   assert.equal(support.geometry.parameters.radialSegments,16);
   assert.ok(support.boundingSphere.radius>0);
  }
  assert.ok(f.root.children.some(o=>o.isInstancedMesh&&o.material===f.legacy.materials.blackNemakiMat),'the original nemaki must retain its authored black paint');
  assert.equal(f.colliders.length,result.count*2,'foundation appearance must not duplicate physical owners');
  assert.equal(new Set(supports.map(o=>o.geometry)).size,1,'all spatial chunks reuse one foundation geometry');
  assert.equal(new Set(supports.map(o=>o.material)).size,1,'no per-gate material variants');
 }finally{globalThis.document=oldDocument;}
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
