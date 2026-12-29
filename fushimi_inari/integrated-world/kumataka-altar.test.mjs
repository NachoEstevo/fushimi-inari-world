import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {dressKumatakaCabinet} from './kumataka-altar.mjs';
import {findVotiveWaxToRetain,installCandleFlameInstances} from './candle-flame-instances.mjs';
import {buildShinikeWaterR97} from './shinike-water-r97.mjs';
import {buildShinikeBankLandscapeR97} from './shinike-bank-landscape-r97.mjs';
import {makeShoulderTriangleHeight} from './omotesando-shoulders-layout.mjs';

test('the recessed Kumataka cabinets retain both instanced rows and use vertex colour on the rear plate',()=>{
 const house=new THREE.Group(),flames=[];
 const frame=new THREE.Mesh(new THREE.BoxGeometry(1.30,.88,.65),new THREE.MeshStandardMaterial());
 const rear=new THREE.Mesh(new THREE.PlaneGeometry(1.144,.6068),new THREE.MeshBasicMaterial());
 frame.position.y=rear.position.y=1.16;rear.position.z=.32825;house.add(frame,rear);
 const wax=new THREE.Mesh(new THREE.CylinderGeometry(.018,.020,.16,6),new THREE.MeshBasicMaterial({color:0xfff6e5}));
 const flame=new THREE.Mesh(new THREE.ConeGeometry(.028,.09,6),new THREE.MeshBasicMaterial({color:0xff9d2e}));
 for(const y of [.92,1.20])for(let i=-3;i<=3;i++){
  const candle=wax.clone(),lit=flame.clone();
  candle.position.set(.143*i,y,.338);
  lit.position.set(.143*i,y+.12,.338);
  lit.userData={phase:i*1.7,baseY:y+.12};
  house.add(candle,lit);flames.push(lit);
 }
 const before=[...house.children];
 dressKumatakaCabinet(house);
 assert.deepEqual(house.children,before);
 assert.ok(rear.position.z<.28);
 assert.ok(Math.max(...rear.geometry.attributes.color.array)>.32);
 assert.equal(rear.material.map,null);
 assert.ok((rear.geometry.index.count+frame.geometry.attributes.position.count)/3<640);
 assert.equal(findVotiveWaxToRetain(flames).length,14);
 const anim=installCandleFlameInstances(flames,{polish:true});
 assert.equal(anim.stats.instancedFlames,14);assert.equal(anim.stats.fallbackFlames,0);
 const lit=house.getObjectByName('Instanced votive candle flames');
 anim.update(0);const matrix=lit.instanceMatrix.array.slice();
 anim.update(1600);assert.notDeepEqual(lit.instanceMatrix.array,matrix);
 anim.dispose();
});

test('Shin-ike slope growth follows dry exposed collar triangles and preserves shoreline and water geometry',()=>{
 const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
 const root=new THREE.Group(),owner=new THREE.Group();owner.userData.zone='kumataka';
 const plane=new THREE.Mesh(new THREE.PlaneGeometry(18,22),new THREE.MeshPhysicalMaterial({roughness:.07}));
 plane.position.set(10.5,-.18,0);plane.rotation.x=-Math.PI/2;owner.position.y=65.89652051629592;
 owner.add(plane);root.add(owner);
 const terrainPositions=[];
 for(let x=520;x<590;x+=5)for(let z=-160;z< -60;z+=5){
  for(const [dx,dz]of [[0,0],[5,0],[0,5],[0,5],[5,0],[5,5]]){
   terrainPositions.push(x+dx,66.20+.03*(x+dx-530)+.015*(z+dz+150),z+dz);
  }
 }
 const water=buildShinikeWaterR97(root,features,{},{terrainPositions});assert.ok(water.built);
 const bank=root.getObjectByName('Shin-ike bounded inward natural bank collar R97');
 const surface=root.getObjectByName('Shin-ike flat olive-gray water R97');
 const before=bank.geometry.attributes.position.array.slice(),heights=makeShoulderTriangleHeight(before);
 const positions=surface.geometry.attributes.position.array.slice();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.52,9.8,12,8).translate(0,4.9,0),new THREE.MeshStandardMaterial());
 const report=buildShinikeBankLandscapeR97(root,features,{},{foliage:[trunk]},[],{water,terrainPositions});
 assert.equal(report.drawBatches,4);
 assert.ok(report.triangles<25000);
 assert.ok(report.growth.some(p=>p.back));
 assert.ok(report.shore.triangles<7000);
 assert.ok(report.shore.tufts>35&&report.shore.stones>20);
 const fringe=root.getObjectByName('Shin-ike · sedges and mossy stones');
 assert.ok(fringe.receiveShadow&&!fringe.castShadow);
 assert.equal(fringe.geometry.index.count,report.shore.triangles*3);
 assert.ok(fringe.geometry.attributes.position.array.every(Number.isFinite));
 const {uv,position}=fringe.geometry.attributes;
 assert.equal(uv.count,position.count);
 assert.ok(uv.array.every(Number.isFinite));
 const map=fringe.material.map;
 assert.ok(map.generateMipmaps&&map.image.data.length===128*128*4);
 assert.deepEqual([...map.image.data.slice(0,4)],[255,255,255,255],'neutral texel for sedges');
 const patches=report.hillsidePatches;
 assert.ok(patches.length>10&&patches.length<=29);
 for(const {x,y,z,bottom} of patches){
  assert.ok(Math.abs(66.2+.03*(x-530)+.015*(z+150)-y)<1e-5);
  assert.ok(bottom<y);
 }
 assert.equal(report.trees.length,report.newColliders);
 assert.ok(report.cascades.length>45);
 const crowns=root.getObjectByName('Shin-ike bank mature crowns R97');
 assert.equal(crowns.count,report.trees.length*3+report.cascades.length);
 for(const [i,{root:[x,y,z]}]of report.cascades.entries()){
  assert.equal(y,heights(x,z));assert.ok(y>water.waterLevel+.035);
  const matrix=new THREE.Matrix4();crowns.getMatrixAt(i+report.trees.length*3,matrix);
  const box=crowns.geometry.boundingBox.clone().applyMatrix4(matrix);
  assert.ok(box.min.y<y&&box.max.y>y);
 }
 assert.deepEqual(bank.geometry.attributes.position.array,before);
 assert.deepEqual(surface.geometry.attributes.position.array,positions);
 assert.ok(bank.material.vertexColors);
 assert.equal(bank.geometry.attributes.color.count,before.length/3);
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
