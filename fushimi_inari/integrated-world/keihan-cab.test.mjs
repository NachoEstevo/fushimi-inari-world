import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildKeihanStation} from './keihan-station.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url),'utf8'));
const root=new THREE.Group();
const api=buildKeihanStation(root,{},features,{height:()=>30.1});
const {spec,trainGroup}=api,{track,train}=spec;

test('all 56 wheels rest on the two existing running surfaces',()=>{
 const y=spec.railTop+.03-train.floor;
 const positions=trainGroup.children.filter(m=>m.isMesh).map(m=>m.geometry.attributes.position);
 for(const z of train.carCenters)for(const truck of [-6,6])for(const axle of [-.68,.68]){
  const v=z+truck+axle;
  for(const side of [-1,1]){
   const x=side*track.gauge/2;
   for(const face of [-.063,.063]){
    const u=x+face;
    assert.ok(positions.some(a=>{
     for(let i=0;i<a.count;i++)if(Math.abs(a.getX(i)-u)<1e-5&&Math.abs(a.getY(i)-y)<1e-5&&Math.abs(a.getZ(i)-v)<1e-5)return true;
     return false;
    }),'missing tyre at '+[u,y,v]);
   }
  }
 }
});

test('front service, wipers and headlamps travel with the car without extra draw batches',()=>{
 // Ten structural batches plus the door-top next-stop displays (one merged batch).
 assert.equal(api.stats.train.batches,11);
 const local=new THREE.Vector3(.144,2.666,train.carLength/2+1);
 const nose=new THREE.Vector3(0,0,-1);
 for(const offset of [[0,0,0],[-.32,0,-24],[0,0,0]]){
  api.setTrainOffset(offset);root.updateMatrixWorld(true);
  const ray=new THREE.Raycaster(trainGroup.localToWorld(local.clone()),nose.clone().transformDirection(trainGroup.matrixWorld),0,1.3);
  const hit=ray.intersectObject(trainGroup,true)[0];
  assert.ok(hit?.object.material.emissiveIntensity>.2);
  assert.ok(Math.abs(hit.distance-.749)<.0001);
  assert.equal(hit.object.parent,trainGroup);
 }
});

test('car ends, sill and collectors stay clear of platform and match wire height',()=>{
 const bounds=new THREE.Box3();
 for(const o of trainGroup.children)if(o.isMesh){
  o.geometry.computeBoundingBox();bounds.union(o.geometry.boundingBox);
 }
 const contact=spec.railTop+5.55-train.floor;
 assert.ok(bounds.max.y<=contact&&bounds.max.y>contact-.02);
 assert.ok(bounds.max.x<train.bodyHalfWidth+train.doorGap);
 assert.ok(bounds.min.x> -train.bodyHalfWidth-train.doorGap);
 assert.ok(Math.abs(bounds.min.y+train.floor-spec.railTop-.03)<.00001);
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
