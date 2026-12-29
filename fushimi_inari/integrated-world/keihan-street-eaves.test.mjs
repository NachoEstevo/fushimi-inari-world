import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {streetEaves} from './keihan-street-eaves.mjs';

const shell=[[0,0,0],[6,0,0],[7,0,5],[0,0,6]];
test('street coping joins without seams and keeps an outward face for both polygon windings',()=>{
 for(const points of [shell,[...shell].reverse()]){
  const coping=streetEaves(points,[],6);
  assert.equal(coping.length,4);
  for(const [i,g]of coping.entries()){
   assert.equal(g.index.count,18,'only the three exposed sides');
   const mesh=new THREE.Mesh(g),a=points[i],b=points[(i+1)%4];
   const normal=new THREE.Vector3(b[2]-a[2],0,a[0]-b[0]).normalize();
   if(points!==shell)normal.negate();
   const mid=new THREE.Vector3((a[0]+b[0])/2,5.98,(a[2]+b[2])/2).addScaledVector(normal,1);
   const hit=new THREE.Raycaster(mid,normal.negate()).intersectObject(mesh)[0];
   assert.ok(Math.abs(hit.distance-.89)<1e-6);
   const atJoint=geometry=>{
    const p=geometry.attributes.position,coords=new Set();
    for(const j of geometry.index.array){
     if(Math.hypot(p.getX(j)-b[0],p.getZ(j)-b[2])<.3)coords.add([p.getX(j),p.getY(j),p.getZ(j)].join(','));
    }
    assert.equal(coords.size,4);
    return coords;
   };
   assert.deepEqual(atJoint(g),atJoint(coping[(i+1)%4]));
  }
 }
});

test('a short shopfront keeps the coping and the two ends next to skipped recesses are closed',()=>{
 const points=[[0,0,0],[6,0,0],[6,0,6],[3,0,6],[3,0,9],[0,0,9]];
 const caps=streetEaves(points,[{edge:2}],6);
 assert.deepEqual(caps.map(g=>g.index.count/3),[6,6,8,8]);
 for(const [i,from,to]of [[2,[2,5.98,6],[1,0,0]],[3,[0,5.98,10],[0,0,-1]]]){
  const hit=new THREE.Raycaster(new THREE.Vector3(...from),new THREE.Vector3(...to)).intersectObject(new THREE.Mesh(caps[i]))[0];
  assert.ok(Math.abs(hit.distance-1)<1e-6);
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
