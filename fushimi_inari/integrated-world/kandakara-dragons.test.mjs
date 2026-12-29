import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {guardianDragon} from './kandakara-dragons.mjs';

function sculpture(side,foot){
 const root=new THREE.Group(),panels=precinctPanels();
 guardianDragon(panels,side,foot);
 const triangles=panels.finish(root,{},'Dragon');
 assert.equal(root.children.length,1);
 assert.ok(triangles<=2500);
 return root.children[0];
}

test('Kandakara dragons stay on their granite feet within one compact opaque batch each',()=>{
 for(const [side,foot] of [[-1,-.268],[1,-.117]]){
  const mesh=sculpture(side,foot);
  assert.ok(mesh.material.vertexColors&&!mesh.material.transparent);
  const bounds=new THREE.Box3().setFromObject(mesh);
  assert.ok(Math.abs(bounds.min.y-foot)<1e-6);
  assert.ok(bounds.max.y>1.4&&bounds.max.y<=1.6);
  for(const axis of ['x','z']){
   assert.ok(bounds.min[axis]>=-.42&&bounds.max[axis]<=.42);
  }
  const {position,normal,color}=mesh.geometry.attributes;
  assert.equal(color.count,position.count);
  assert.ok(color.array.every(c=>Number.isFinite(c)&&c>=0));
  const n=new THREE.Vector3();
  for(let i=0;i<normal.count;i++){
   assert.ok(Math.abs(n.fromBufferAttribute(normal,i).lengthSq()-1)<1e-5,'Degenerate or invalid stone facet');
  }
  const ray=new THREE.Raycaster(new THREE.Vector3(0,.45,.34),new THREE.Vector3(0,-1,0));
  assert.ok(Math.abs(ray.intersectObject(mesh)[0].point.y-.445)<1e-5);
 }
});

test('the gold spheres face the central walk and stay visible between the talons',()=>{
 for(const side of [-1,1]){
  const mesh=sculpture(side,-.19);
  const {position,color}=mesh.geometry.attributes;
  const gold=new THREE.Box3(),p=new THREE.Vector3();
  for(let i=0;i<position.count;i++){
   if(color.getX(i)>color.getZ(i)*3)gold.expandByPoint(p.fromBufferAttribute(position,i));
  }
  const center=gold.getCenter(new THREE.Vector3());
  assert.ok(side*center.x<-.05&&center.z>.18);
  assert.ok(Math.abs(center.y-.89)<.001);
  for(const axis of ['x','y','z'])assert.ok(Math.abs(gold.max[axis]-gold.min[axis]-.212)<.006);
  const eye=new THREE.Vector3(-side*.94,1.61,3.5);
  const ray=new THREE.Raycaster(eye,center.clone().sub(eye).normalize());
  const hit=ray.intersectObject(mesh)[0];
  assert.ok(hit&&color.getX(hit.face.a)>3*color.getZ(hit.face.a));
  const fingers=[0,0];
  for(let i=0;i<position.count;i++){
   if(color.getX(i)>color.getZ(i)*3)continue;
   const d=p.fromBufferAttribute(position,i).sub(center);
   if(Math.abs(d.y)<.08&&d.z>0&&d.length()<.106)fingers[Number(d.x>0)]++;
  }
  assert.ok(fingers.every(n=>n>0),'Both paws touch the jewel');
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
