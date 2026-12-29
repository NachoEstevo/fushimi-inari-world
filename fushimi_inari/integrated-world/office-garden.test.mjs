import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makeNorthCourtGrade} from './entrance-ground.mjs';
import {makeOmotesandoShoulderExclusion} from './omotesando-shoulders-layout.mjs';
import {buildOfficeGarden} from './office-garden.mjs';
import {buildPrecinctNorthContext} from './precinct-north-context.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const terrain=JSON.parse(fs.readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const grade=makeNorthCourtGrade({target:[0,42.382249,0]},features);
const ground=(x,z)=>grade(x,z,heightAt(terrain,x,z));
const surfaces={height:ground,terrainHeight:ground,renderedFloor:ground};
const scene=new THREE.Group(),colliders=[];
const context=buildPrecinctNorthContext(scene,features,surfaces,{},colliders);
const wings=['way/626177621','way/626177622'];
const root=new THREE.Group(),report=buildOfficeGarden(root,features,surfaces,{},context);
const meshes=root.children[0].children;
const solid=meshes.find(m=>!m.isInstancedMesh),leaves=meshes.find(m=>m.isInstancedMesh);

test('one static gallery and one instanced grove keep the court and water owners intact',()=>{
 assert.deepEqual(report.builtIds,wings);
 assert.deepEqual(context.builtIds,['way/305214358']);
 assert.deepEqual(report.wings.map(w=>w.storeys),[1,2]);
 assert.equal(report.posts,39);
 assert.equal(report.lanterns,3);
 assert.ok(report.plants>64&&report.stones>32);
 assert.equal(meshes.length,2);
 assert.equal(report.batches,2);
 assert.equal(report.triangles,solid.geometry.attributes.position.count/3+leaves.count*leaves.geometry.attributes.position.count/3);
 assert.ok(report.triangles<18000);
 assert.equal(buildOfficeGarden(root,features,surfaces,{},context),report);
 assert.equal(root.children.length,1);
 assert.deepEqual(JSON.parse(JSON.stringify(report)),report);
 for(const mesh of meshes){
  assert.ok(!mesh.userData.publicWalkSupport);
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
 }
});

test('the west railing, trees and walls all clear the mapped footways and pond beds',()=>{
 const region=[54,127,-143,-31];
 const nearPath=makeOmotesandoShoulderExclusion({paths:features.paths},region);
 const nearWater=makeOmotesandoShoulderExclusion({water:features.water},region);
 const matrix=new THREE.Matrix4(),position=new THREE.Vector3();
 let contact=0;
 for(const mesh of meshes){
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<(mesh.count??1);i++){
   if(mesh.isInstancedMesh)mesh.getMatrixAt(i,matrix);
   for(let j=0;j<p.count;j++){
    position.fromBufferAttribute(p,j);
    if(mesh.isInstancedMesh)position.applyMatrix4(matrix);
    const {x,y,z}=position;
    assert.ok(!nearPath(x,z),'path at '+[x,y,z]);
    if(nearWater(x,z))assert.ok(y>ground(x,z)+2.5,'pond bed at '+[x,y,z]);
    if(!mesh.isInstancedMesh&&x>99&&x<102&&z< -43&&z> -73&&y<ground(x,z))contact++;
   }
  }
 }
 assert.ok(contact>=report.posts*4);
});

test('the two wings enclose their true source polygons and both gallery eaves project beyond the original glazing',()=>{
 const down=new THREE.Vector3(0,-1,0);
 root.updateMatrixWorld(true);
 for(const {id,base,level} of report.wings){
  const ring=features.buildings.find(f=>f.id===id).points.slice(0,-1);
  for(const [x,,z]of ring)assert.ok(base<ground(x,z));
  const [x,z]=id===wings[0]?[67.8,-111]:[77,-125];
  const hits=new THREE.Raycaster(new THREE.Vector3(x,64,z),down).intersectObject(solid);
  assert.ok(hits.length&&hits[0].point.y>level+4);
 }
 for(const {endpoints:[a,b],base}of context.gardenFacades){
  const origin=new THREE.Vector3((a[0]+b[0])*.5+.88,64,(a[1]+b[1])*.5);
  const hits=new THREE.Raycaster(origin,down).intersectObject(solid);
  assert.ok(hits.length&&hits[0].point.y>base+4.3);
 }
 const eye=new THREE.Vector3(67.5,report.wings[1].level+4.95,-113);
 const joint=new THREE.Raycaster(eye,new THREE.Vector3(0,0,-1),0,3);
 assert.ok(joint.intersectObject(solid).length,'the taller wall continues above the low connector');
});

test('unregistered garden geometry cannot claim the office, missing water or unavailable context buildings',()=>{
 for(const [data,network,record]of [[features,surfaces,null],[features,{},context],
    [features,{renderedFloor:()=>NaN},context],[{...features,water:[]},surfaces,context]]){
  const empty=new THREE.Group();
  assert.deepEqual(buildOfficeGarden(empty,data,network,{},record).builtIds,[]);
  assert.equal(empty.children.length,0);
 }
 const limited={...features,buildings:features.buildings.filter(b=>!wings.includes(b.id))};
 assert.deepEqual(buildOfficeGarden(new THREE.Group(),limited,surfaces,{},context).builtIds,[]);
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
