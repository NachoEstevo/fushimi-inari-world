import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildPathMargins} from './path-margins.mjs';

test('path margins expose only their two installed static roots without changing report or geometry',()=>{
 const network={segments:Array.from({length:24},(_,i)=>({id:i,distance:i*7,kind:'stone',a:[650+i*2,89,140],b:[652+i*2,89,140],ya:89,yb:89,width:2})),sample:()=>null};
 const features={buildings:[],water:[]},baseline=new THREE.Group(),root=new THREE.Group(),owners=[];
 const original=buildPathMargins(baseline,network,()=>89,features,[]);
 const actual=buildPathMargins(root,network,()=>89,features,[],{onStaticRoot:group=>{assert.equal(group.parent===root,true);owners.push(group);}});
 assert.deepEqual(actual,original);assert.equal(owners.length,2);assert.deepEqual(owners,root.children);
 for(let i=0;i<owners.length;i++){
  const source=baseline.children[i];assert.equal(owners[i].children.length,source.children.length);
  for(let j=0;j<source.children.length;j++){
   const before=source.children[j],after=owners[i].children[j];
   assert.equal(after.count,before.count);assert.deepEqual(after.instanceMatrix.array,before.instanceMatrix.array);
   assert.deepEqual(after.geometry.attributes.position.array,before.geometry.attributes.position.array);
   assert.equal(after.material.color.getHex(),before.material.color.getHex());assert.equal(after.material.side,before.material.side);
   assert.equal(after.castShadow,before.castShadow);assert.equal(after.receiveShadow,before.receiveShadow);
  }
 }
 const geometries=new Set(),materials=new Set();for(const object of [baseline,root])object.traverse(mesh=>{if(mesh.geometry)geometries.add(mesh.geometry);if(mesh.material)materials.add(mesh.material);});
 for(const geometry of geometries)geometry.dispose();for(const material of materials)material.dispose();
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
