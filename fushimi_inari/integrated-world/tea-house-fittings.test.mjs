import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {heightAt} from '../geography/geo-core.mjs';
import {fitTeaHouseProps} from './tea-house-fittings.mjs';
import {teaHouseGlazing,teaPanelUV} from './tea-house-glazing.mjs';
import {westBankBuilding} from './yotsutsuji-west-bank.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const terrain=JSON.parse(readFileSync(new URL('../geography/terrain.json',import.meta.url)));
const ground=(x,z)=>heightAt(terrain,x,z);
function palette(){
 return Object.fromEntries(['stoneMat','blackNemakiMat','roofMat','lanternGlowMat'].map(k=>[k,new THREE.MeshStandardMaterial()]));
}

test('sliding screens and refrigerator use isolated, padded regions on one lighting plate',()=>{
 const glazing=teaHouseGlazing(),material=glazing.material;
 assert.ok(!material.transparent&&material.depthWrite);
 for(const index of [0,1,2,3,4,5,6,7]){
   const {attributes:{uv}}=teaPanelUV(new THREE.BoxGeometry(),index);
   for(let j=0;j<uv.count;j++){
     assert.equal(Math.floor(4*uv.getX(j)),index%4);
     assert.equal(Math.floor(2*(1-uv.getY(j))),Math.floor(index/4));
   }
 }
 const day=material.emissiveIntensity;
 glazing.setMode('gold');const sunset=material.emissiveIntensity;
 glazing.setMode('night');assert.ok(day<material.emissiveIntensity&&material.emissiveIntensity<sunset);
 glazing.setMode('day');assert.equal(material.emissiveIntensity,day);
});

test('both real bench locations retain their interaction owners and have one matching, unobstructed footprint',()=>{
 const root=new THREE.Group(),materials=palette(),colliders=[],benches=[];
 for(const [zone,x,y,z]of [['chaya_s',806.8,164.35,-207.5],['chaya_n',815,171.7,-243.5]]){
   const owner=new THREE.Group();owner.userData.zone=zone;owner.position.set(x,y,z);root.add(owner);
   const seat=new THREE.Mesh(new THREE.BoxGeometry(1.25,.48,3.8));seat.position.set(-3.65,.24,0);
   seat.userData.interactable={title:'Rest'};owner.add(seat);benches.push(seat);
   for(const side of [-1,1]){
     const lamp=new THREE.Mesh(new THREE.CylinderGeometry(),materials.lanternGlowMat);
     lamp.position.set(-3.1,2.25,side*1.6);owner.add(lamp);
   }
   colliders.push({type:'box',args:[x-3.65,z,.6,1.9,0,y,y+1,'chaya_bench']});
 }
 const props=fitTeaHouseProps(root,{materials},ground,null,colliders);
 assert.equal(props.seats.length,2);assert.equal(props.emitters.length,4);
 assert.equal(props.stats.batches,2);assert.ok(props.stats.triangles<2200);
 root.updateMatrixWorld(true);
 for(const [i,seat] of benches.entries()){
   assert.equal(seat.userData.interactable.title,'Rest');assert.equal(seat.userData.teaBench,seat.parent.userData.zone);
   const b=new THREE.Box3().setFromObject(seat),[x,z,w,d,,base,top]=colliders[i].args;
   assert.ok(b.min.x>x-w&&b.max.x<x+w&&b.min.z>z-d&&b.max.z<z+d);
   assert.ok(Math.abs(b.max.y-top)<1e-5&&base<top-.4);
   if(i===0)assert.ok(b.min.z> -209.086+.60,'Nishimura bench clears the refrigerator');
 }
});

test('the downhill OSM roof stays below the annex room and respects all four corners',()=>{
 const root=new THREE.Group(),materials=palette(),wood=new THREE.MeshStandardMaterial();
 const b=westBankBuilding(root,features,ground,null,materials,wood);
 assert.ok(b&&b.stats.triangles<650);assert.equal(b.id,'way/626342338');
 root.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(root);
 assert.ok(box.max.y<163.45);assert.ok(box.min.y<ground(783.05,-208.49));
 assert.ok(box.min.z> -208.8&&box.max.x<786.25);
 assert.equal(westBankBuilding(root,{buildings:[]},ground,null,materials,wood),null);
 assert.equal(root.children.length,1);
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
