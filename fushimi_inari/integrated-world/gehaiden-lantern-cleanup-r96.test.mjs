import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {batchStaticScene} from './spatial-static-batches.mjs';
import {prepareGehaidenLanternCleanupR96 as prepare,legacyGehaidenLanternStationsR96 as stations} from './gehaiden-lantern-cleanup-r96.mjs';
function fixture(){const scene=new THREE.Group(),g=new THREE.Group(),glow=new THREE.MeshStandardMaterial(),bronze=new THREE.MeshStandardMaterial({color:0x24201c,roughness:.35,metalness:.78}),bodies=[];g.userData.zone='precinct';scene.add(g);
 for(const [x,z]of stations){const cord=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.95,6),bronze),cap=new THREE.Mesh(new THREE.ConeGeometry(.28,.16,6),bronze),body=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.30,6),glow);cord.position.set(x,5.45,z);cap.position.set(x,4.98,z);body.position.set(x,4.78,z);g.add(cord,cap,body);bodies.push(body);}
 const other=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.30,6),glow);other.position.set(0,4.78,-24.2);g.add(other);const point=new THREE.PointLight();g.add(point);return {scene,materials:{lanternGlowMat:glow},lanternEmissiveMeshes:[...bodies,other],lanternPointLights:[point],other,point};}
const owner={built:true,zone:'gehaiden',lanterns:12};

test('retained source identities permit deferred replacement after static batching',()=>{
 const legacy=fixture(),prepared=prepare(legacy);
 assert.equal(prepared.retainedObjects.length,36);
 batchStaticScene(legacy.scene,new Set(prepared.retainedObjects));
 assert.ok(prepared.retainedObjects.every(object=>object.parent));
 const result=prepared.commit(owner);assert.equal(result.built,true);assert.equal(result.removedMeshes,36);
 assert.ok(prepared.retainedObjects.every(object=>!object.parent));
});
test('exact twelve legacy triplets are removed after real owner exists, across later mapping',()=>{const l=fixture(),p=prepare(l);assert.ok(p.prepared);assert.equal(p.matched,36);assert.equal(p.commit({built:false}).built,false);assert.equal(l.scene.children[0].children.length,38);l.scene.children[0].position.set(100,40,-90);const r=p.commit(owner);assert.ok(r.built);assert.equal(r.removedLanterns,12);assert.equal(r.removedMeshes,36);assert.equal(r.removedPointLights,0);assert.equal(l.scene.children[0].children.length,2);assert.ok(l.other.parent);assert.ok(l.point.parent);assert.deepEqual(l.lanternEmissiveMeshes,[l.other]);assert.deepEqual(l.lanternPointLights,[l.point]);assert.equal(p.commit(owner),r);});
test('unknown or ambiguous source declines all deletion',()=>{for(const alter of ['missing','duplicate']){const l=fixture(),g=l.scene.children[0];if(alter==='missing')g.remove(g.children[0]);else g.add(g.children[0].clone());const before=[...g.children],p=prepare(l);assert.equal(p.prepared,false);assert.equal(p.commit(owner).built,false);assert.deepEqual(g.children,before);}});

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
