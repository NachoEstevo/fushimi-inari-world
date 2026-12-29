import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {heightAt} from '../geography/geo-core.mjs';
import {makePathSurfaces} from './path-surfaces.mjs';
import {createInariStationArrivalSpec} from './inari-station-arrival-spec.mjs';
import {createKeihanJrCrossingSpec} from './keihan-jr-crossing-detail.mjs';
import {buildNaraLocal,placeNaraLocal} from './nara-local.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const features=read('features'),terrain=read('terrain');
const floor=makePathSurfaces(features,(x,z)=>heightAt(terrain,x,z));
const spec=createKeihanJrCrossingSpec(features,floor,createInariStationArrivalSpec(features,floor));
const {train,running:track}=spec;

test('all four cars fit the measured approach and share one opaque body and one glass material',()=>{
 const {cars,stats}=buildNaraLocal(new THREE.Group(),spec);
 assert.ok(spec.tracks[0].crossingDistance>=train.endFront);
 assert.equal(cars.length,4);
 assert.equal(stats.batches,2*cars.length);
 assert.ok(stats.triangles<14000);
 for(const car of cars){
  assert.equal(car.material,cars[0].material);
  assert.equal(car.material.transparent,false);
  const [glass]=car.children;
  assert.ok(glass.material.transparent&&glass.material===cars[0].children[0].material&&!glass.castShadow);
  assert.ok(Array.from(car.geometry.attributes.uv.array).every(v=>v>=0&&v<=1));
  const bounds=new THREE.Box3().setFromObject(car);
  assert.ok(Math.abs(bounds.min.y)<.0001,'wheel tread touches the rail');
  assert.ok(bounds.max.y<=5.351,'pantograph clears the wire');
  assert.ok(bounds.max.x<=1.48&&bounds.min.x>=-1.48,'sills inside the physical envelope');
 }
});

test('both cab bevels, doors and crown block sky through the vehicle from either side',()=>{
 const {cars}=buildNaraLocal(new THREE.Group(),spec);
 const ray=new THREE.Raycaster();
 const hit=(car,origin,direction,limit)=>{
  ray.set(new THREE.Vector3(...origin),new THREE.Vector3(...direction));ray.far=limit;
  assert.ok(ray.intersectObject(car,true).length,car.name+' open seam at '+origin);
 };
 for(const [i,car]of cars.entries()){
  for(const sign of [-1,1]){
   for(const z of [-9.66,-7.31,-6.54,-2.532,.42,2.87,6.32,7.1,9.66]){
    hit(car,[sign*1.72,2.3,z],[-sign,0,0],.45);
   }
   if(i!==0&&i!==cars.length-1)continue;
   const end=i===0?1:-1;
   for(const y of [1.32,2.39,3.5])for(const z of [9.67,9.7,9.738]){
    hit(car,[sign*1.72,y,z*end],[-sign,0,0],.45);
   }
   for(const z of [9.57,9.69,9.73])hit(car,[sign*.613,4,z*end],[0,-1,0],.41);
  }
 }
});

test('a passing window shows the saloon and the street beyond, with metal between panes',()=>{
 const {cars}=buildNaraLocal(new THREE.Group(),spec),car=cars[1],ray=new THREE.Raycaster();
 const through=(y,z)=>{ray.set(new THREE.Vector3(1.72,y,z),new THREE.Vector3(-1,0,0));ray.far=3.5;return ray.intersectObject(car,false).length===0;};
 let open=0;for(let z=-9;z<=9;z+=.06)if(through(2.75,z))open++;
 assert.ok(open>120,'daylight crosses the car: '+open);
 for(const z of [-6.975,2.325])assert.ok(!through(2.75,z),'door leaves meet in metal');
 for(const z of [0,4.65])assert.ok(!through(1.6,z),'solid below the sill');
});

test('bogies, axle pairs and couplings follow the curve into the station without snapping',()=>{
 const {cars}=buildNaraLocal(new THREE.Group(),spec);
 const v=new THREE.Vector3(),other=new THREE.Vector3();
 for(let d=train.initialFront;d<=train.endFront;d+=.13){
  placeNaraLocal(cars,spec,d);
  for(const [i,car]of cars.entries()){
   const center=d-i*train.carSpacing-train.carLength/2;
   car.updateMatrix();
   if(i){
    v.set(0,2,train.carLength/2).applyMatrix4(car.matrix);
    other.set(0,2,-train.carLength/2).applyMatrix4(cars[i-1].matrix);
    const distance=v.distanceTo(other);
    assert.ok(Math.abs(distance-(train.carSpacing-train.carLength))<.05);
   }
   for(const pivot of [-6.62,6.62])for(const axle of [-1.02,0,1.02]){
    const z=pivot+axle,[x,y,Z]=track.at(center+z).position;
    v.set(0,0,z).applyMatrix4(car.matrix);
    assert.ok(Math.hypot(v.x-x,v.z-Z)<(axle===0?.003:.05));
    assert.ok(Math.abs(v.y-y)<.025);
   }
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
