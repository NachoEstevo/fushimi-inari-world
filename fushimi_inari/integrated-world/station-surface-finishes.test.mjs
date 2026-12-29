import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createStationSurfaceFinishes} from './station-surface-finishes.mjs';
import {stationBaseSurfaces,createStationSurfaceTextures,STATION_DADO_COURSES} from './station-surface-textures.mjs';

test('deck contraction joints wrap at 1.5 m intervals and retain opposing bevel normals in High',()=>{
 const base=stationBaseSurfaces(),high=createStationSurfaceTextures(31,false);
 function strip(map,column){
  const {width,height,data}=map.image,x=(column+width)%width;
  let sum=0;
  for(let y=0;y<height;y++)sum+=data[(y*width+x)*4];
  return sum/height;
 }
 for(const map of [base.mineral,high.deck.map]){
  assert.equal(map.repeat.x,.5);
  for(const joint of [0,map.image.width/2]){
   assert.ok(strip(map,joint)+25<strip(map,joint+6));
   assert.ok(Math.abs(strip(map,joint)-strip(map,joint-1))<8,'even tone across the join');
  }
 }
 const n=high.deck.normalMap;
 for(const x of [0,n.image.width/2]){
  assert.ok(strip(n,x-1)>138&&strip(n,x)<118,'slopes down toward both sides of the cut');
 }
 for(const map of [...Object.values(base),...Object.values(high.deck),...Object.values(high.wall)])map.dispose();
});

test('both tiers register stone courses to the floor and keep splashback off the upper wall',()=>{
 const floor=30.93;
 const base=stationBaseSurfaces(floor),high=createStationSurfaceTextures(floor,false);
 assert.ok(base.wallNormal,'Normal quality keeps joint relief');assert.equal(base.wallNormal.image.width,512);
 for(const tile of [base.wall,high.wall.map]){
  tile.updateMatrix();
  const {width,height,data}=tile.image;
  const at=(z,h)=>tile.transformUv(new THREE.Vector2(z/1.5,(floor+h)/1.5));
  assert.ok(Math.abs(at(-198.4,1.55).x-.5)<1e-8);
  assert.ok(Math.abs(at(-198.4,1.55).y-.5)<1e-8);
  assert.equal(tile.wrapT,THREE.ClampToEdgeWrapping);
  assert.equal(tile.minFilter,THREE.LinearMipmapLinearFilter);
  const strip=h=>{
   const start=Math.floor(at(-198.4,h).y*height)*width;
   let sum=0;
   for(let x=0;x<width;x++)sum+=data[(start+x)*4];
   return sum/width;
  };
  // Unequal courses: every bed joint is a recessed, shaded line.
  assert.ok(new Set(STATION_DADO_COURSES.map((h,i)=>+(h-(STATION_DADO_COURSES[i-1]??0)).toFixed(2))).size>2,'courses differ in height');
  for(const h of STATION_DADO_COURSES.slice(0,-1)){
   assert.ok(strip(h)+10<strip(h+.06),'joint is darker than the course');
  }
  assert.ok(strip(.19)+20<strip(.95),'splashback above the skirting');
  assert.ok(strip(3.09)>strip(.19)+20,'no vertical repeat at the cornice');
 }
 for(const map of [...Object.values(base),...Object.values(high.deck),...Object.values(high.wall)])map.dispose();
});

const fixture=()=>{
 const geometry=new THREE.BoxGeometry(4,.2,12).translate(-302,31,-176);
 const deck=new THREE.MeshStandardMaterial({color:'#777b79'});deck.userData.stationSurfaceRole='platform-deck';
 const wall=new THREE.MeshStandardMaterial({color:'#66707c'});wall.userData.stationSurfaceRole='platform-wall';
 const meshes=[deck,deck,wall].map(m=>new THREE.Mesh(geometry,m)),bindings=meshes.map(mesh=>({mesh,upgraded:mesh.material}));
 return {geometry,deck,wall,meshes,bindings};
};

test('High platform finishes have stable shared PBR maps and owned AO UVs; Balanced restores source buffers',()=>{
 const {geometry,deck,wall,meshes,bindings}=fixture();
 const positions=geometry.attributes.position.array.slice(),uvs=geometry.attributes.uv.array.slice();
 const finish=createStationSurfaceFinishes({spec:{platformFloor:30.99}},bindings);
 assert.equal(meshes[0].material,deck);assert.equal(meshes[0].geometry,geometry);
 assert.equal(finish.stats.textures,0,'Balanced does not bake High maps');
 finish.setEnabled(false);assert.equal(finish.stats.textureBytes,0);
 finish.setEnabled(true);
 const high=meshes[0].material,highGeometry=meshes[0].geometry;
 assert.equal(meshes[1].material,high);assert.equal(meshes[1].geometry,highGeometry);
 assert.notEqual(highGeometry,geometry);assert.equal(geometry.attributes.uv1,undefined);
 assert.deepEqual(highGeometry.attributes.position.array,positions);assert.deepEqual(highGeometry.attributes.uv.array,uvs);
 assert.ok([...highGeometry.attributes.uv1.array].every(Number.isFinite));
 assert.equal(high.aoMap.channel,1);assert.equal(high.aoMap.image.width,512);assert.equal(high.aoMap.image.height,1024);
 assert.ok(high.map&&high.normalMap&&high.roughnessMap);assert.equal(high.bumpMap,null);
 assert.equal(high.map.colorSpace,THREE.SRGBColorSpace);assert.equal(high.normalMap.colorSpace,THREE.NoColorSpace);
 assert.equal(high.map.image.width,512);assert.equal(high.map.generateMipmaps,true);
 assert.notEqual(high.map,high.normalMap);assert.notEqual(high.map,high.roughnessMap);
 assert.ok(high.roughness>=.9);assert.equal(high.metalness,0);
 const wallFinish=meshes[2].material;assert.equal(meshes[2].geometry,geometry);
 assert.ok(wallFinish.normalMap);assert.equal(wallFinish.aoMap.channel,0);
 const versions=[high.version,wallFinish.version],owned=[high,wallFinish,highGeometry],disposed=[];
 const textures=new Set([high.map,high.normalMap,high.roughnessMap,high.aoMap,wallFinish.map,wallFinish.normalMap,wallFinish.roughnessMap]);
 for(const object of [...owned,...textures])object.addEventListener('dispose',()=>disposed.push(object));
 for(let i=0;i<3;i++){
  finish.setEnabled(false);assert.equal(meshes[0].material,deck);assert.equal(meshes[0].geometry,geometry);assert.equal(meshes[2].material,wall);
  finish.setEnabled(true);assert.equal(meshes[0].material,high);assert.equal(meshes[0].geometry,highGeometry);
  assert.deepEqual([high.version,wallFinish.version],versions);
 }
 finish.dispose();finish.dispose();finish.setEnabled(true);
 assert.equal(meshes[0].material,deck);assert.equal(meshes[0].geometry,geometry);assert.equal(new Set(disposed).size,10);assert.equal(disposed.length,10);
 assert.deepEqual(geometry.attributes.position.array,positions);geometry.dispose();deck.dispose();wall.dispose();
});

test('unowned colors and train surfaces never qualify for architectural finish',()=>{
 const material=new THREE.MeshStandardMaterial({color:'#66707c'}),geometry=new THREE.BoxGeometry(),mesh=new THREE.Mesh(geometry,material);
 const finish=createStationSurfaceFinishes({spec:{platformFloor:31}},[{mesh,upgraded:material}]);finish.setEnabled(true);
 assert.equal(mesh.material,material);assert.equal(mesh.geometry,geometry);assert.equal(finish.stats.materials,0);assert.equal(finish.stats.textures,0);
 finish.dispose();geometry.dispose();material.dispose();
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
