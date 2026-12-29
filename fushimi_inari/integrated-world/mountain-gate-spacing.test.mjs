import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeSpatial,pathClearance} from './spatial.mjs';
import {buildMountainTorii} from './mountain-torii.mjs';

const read=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)));
const material=()=>new THREE.MeshPhysicalMaterial();
function columns(black){
 const columns=[-1,1].map(side=>new THREE.CylinderGeometry(.14,.144,.68,16).translate(1.24*side,.34,0));
 if(black)columns.push(new THREE.BoxGeometry(2*2.11257,.14,.25).translate(0,3.31,0));
 return mergeGeometries(columns);
}
function corners(matrix){
 return [[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>new THREE.Vector3(2.11257*u,3.31,.125*v).applyMatrix4(matrix));
}
function separated(a,b){
 for(const polygon of [a,b])for(const i of [0,1]){
   const axis=polygon[i].clone().sub(polygon[i+1]).normalize();
   const one=a.map(p=>p.dot(axis)),two=b.map(p=>p.dot(axis));
   if(Math.max(...one)+.025<Math.min(...two)||Math.max(...two)+.025<Math.min(...one))return true;
 }
 return false;
}

test('the actual mountain route keeps the caps, sleeves and path centrelines clear through tight turns',t=>{
 const features=read('../geography/features.json'),terrain=read('../geography/terrain.json');
 const spatial=makeSpatial(terrain,features,read('./anchors.json'));
 const root=new THREE.Group(),colliders=[],legacy={materials:{vermilionMat:material(),blackNemakiMat:material(),entryStoneMat:material()},
   torii:{geometry:columns(false),blackGeometry:columns(true),fresh:material(),weathered:material()}};
 const original=globalThis.document;
 let result;
 try{
   globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
   result=buildMountainTorii(root,legacy,spatial,{height:()=>1},colliders);
 }finally{globalThis.document=original;}
 const gates=[],matrix=new THREE.Matrix4();
 for(const mesh of root.children.filter(m=>m.isInstancedMesh&&m.material===legacy.materials.blackNemakiMat)){
   for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,matrix);
     gates.push({x:matrix.elements[12],z:matrix.elements[14],cap:corners(matrix)});
   }
 }
 t.diagnostic(JSON.stringify({count:result.count,...result.spacing}));
 assert.equal(gates.length,result.count);
 assert.ok(result.count>1250&&result.spacing.skipped<20&&result.spacing.aligned>100);
 assert.equal(colliders.length,gates.length*2);
 const paths=pathClearance([spatial.main,spatial.returning].map(points=>({points})));
 for(let i=0;i<gates.length;i++)for(let j=i+1;j<gates.length;j++){
   const a=gates[i],b=gates[j];
   if(Math.abs(a.x-b.x)>7||Math.abs(a.z-b.z)>7)continue;
   assert.ok(separated(a.cap,b.cap),'header at '+a.x+','+a.z);
 }
 for(let i=0;i<colliders.length;i++){
   const [x,z,r]=colliders[i].args;
   const near=paths(x,z);
   assert.ok(!near||near.distance>=r+.38);
   for(let j=i+1;j<colliders.length;j++){
     const [u,v,w]=colliders[j].args;
     if(Math.abs(x-u)>1||Math.abs(z-v)>1)continue;
     assert.ok(Math.hypot(x-u,z-v)>r+w+.01,'sleeve at '+x+','+z);
   }
 }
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
