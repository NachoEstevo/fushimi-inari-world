import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildSenbon} from './senbon.mjs';
import {routeSpec} from './route-spec.mjs';

test('the two tunnels retain human headroom at the five-go comparison scale',()=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
 const mat=()=>new THREE.MeshPhysicalMaterial();
 const legacy={torii:{fresh:mat(),weathered:mat()},materials:{vermilionMat:mat(),blackNemakiMat:mat(),lanternGlowMat:mat()}};
 const twins=[0,1].map(index=>({total:30,at:t=>({point:[index*4,0,t*30],yaw:0})}));
 const root=new THREE.Group(),colliders=[];
 try{
  const report=buildSenbon(root,legacy,{twins},()=>4,colliders);
  assert.equal(report.height,2.55);
  assert.equal(report.clearWidth,routeSpec.senbon.pillarCenters-routeSpec.senbon.pillarDiameter);
  const joinery=root.children.find(o=>o.isInstancedMesh&&o.material!==legacy.materials.blackNemakiMat&&o.count===report.gates);
  assert.ok(joinery,'all gates share the red crossbar instance batch');
  const matrix=new THREE.Matrix4(),position=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3();
  for(let i=0;i<joinery.count;i++){
   joinery.getMatrixAt(i,matrix);matrix.decompose(position,rotation,scale);
   assert.ok(routeSpec.senbon.crossbarUnderside*scale.y>=1.9,'the smallest varied crossbar clears 1.9 m');
  }
  assert.equal(colliders.length,report.gates*2);
  assert.ok(report.clearWidth*.98>1.6,'width variation retains a walkable opening');
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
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
