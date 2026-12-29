import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {bakeWaterMargin,shadeWaterMargin} from './water-margin.mjs';
import {waterClock,waterRipples} from './water-ripples.mjs';
import {canalWaves} from './keihan-canal-current.mjs';
import {gardenElevations,installGardenReflections} from './yashimaga-reflections.mjs';

const bank=[0,2,0, 4,-2,0, 4,-2,5, 4,-2,5, 0,2,5, 0,2,0];

test('contact follows the cut at water level, including the shared triangle edge',()=>{
 const {map,x0,z0,scale}=bakeWaterMargin(bank,0);
 const {data,width}=map.image;
 const at=(x,z)=>data[Math.floor((z-z0)*scale)*width+Math.floor((x-x0)*scale)];
 assert.equal(map.format,THREE.RedFormat);
 for(const z of [.4,2.5,4.6]){
  assert.ok(at(2,z)<24);
  assert.ok(at(2,z)<at(2.6,z)&&at(2.6,z)<at(3.2,z));
  assert.equal(at(3.9,z),255);
 }
 assert.equal(bakeWaterMargin([],0),null);
 const large=bakeWaterMargin(bank.map(n=>n*1000),0);
 assert.ok(large.map.image.data.byteLength<102400);
 map.dispose();large.map.dispose();
});

test('ripple atlas is shared and the phase survives pauses, reduced motion and a hidden tab',()=>{
 const shared=canalWaves();
 assert.equal(waterRipples(),shared);
 assert.equal(shared.image.data.byteLength,65536);
 const time={value:0},advance=waterClock(time);
 advance(2);advance(2.05,0);advance(2.1,0);assert.equal(time.value,2);
 advance(2.15,.5);assert.ok(Math.abs(time.value-2.025)<1e-8);
 advance(600);assert.ok(Math.abs(time.value-2.125)<1e-8);
 assert.throws(()=>advance(1,NaN),/speed/);
 assert.throws(()=>advance(-1),/time/);
});

test('garden elevations rasterize a sloped facade at its real height and let nearer panels occlude it',()=>{
 const root=new THREE.Group(),pond={ponds:[{waterLevel:10}]};
 const geometry=new THREE.BufferGeometry();
 const panel=x=>[x,12,-120,x,20,-120,x,12,-110];
 geometry.setAttribute('position',new THREE.Float32BufferAttribute([...panel(99),...panel(98)],3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute([1,0,0,1,0,0,1,0,0,0,1,0,0,1,0,0,1,0],3));
 const wall=new THREE.Mesh(geometry);wall.name='Yashimaga west and north mapped buildings';root.add(wall);
 const atlas=gardenElevations(root,pond),{width,height,data}=atlas.image;
 const at=(z,h)=>4*(Math.floor((h-10)*height/64)*width+Math.floor((z+149)*width/96));
 const face=at(-118,14),above=at(-112,18);
 assert.ok(data[face]>100);assert.equal(data[face+1],0);assert.equal(data[face+3],0);
 assert.equal(data[above+3],255);
 assert.ok(data.byteLength<512000);
 geometry.dispose();wall.material.dispose();atlas.dispose();
});

test('re-clipping a pond reuses its shader and releases both local textures with the material',{skip:!THREE.TSL},async()=>{
 const {createWaterAppearance}=await import('./webgpu-water-appearance.mjs');
 const surface=createWaterAppearance(),root=new THREE.Group(),pond={ponds:[{waterLevel:0}]};
 const release=THREE.DataTexture.prototype.dispose,disposed=[];
 THREE.DataTexture.prototype.dispose=function(){disposed.push(this.name);return release.call(this);};
 try{
  const install=()=>{shadeWaterMargin(surface,bank,0);installGardenReflections(root,pond,surface);};
  install();const {envNode,aoNode}=surface;
  assert.ok(envNode&&aoNode);install();
  for(const mode of ['night','gold','day']){
   surface.userData.waterAppearance.setMode(mode);
   assert.equal(surface.envNode,envNode);assert.equal(surface.aoNode,aoNode);
  }
  surface.dispose();
  assert.equal(disposed.length,2);
  assert.ok(disposed.some(name=>name.includes('Yashimaga')));
  assert.ok(disposed.some(name=>name.includes('wet edge')));
 }finally{THREE.DataTexture.prototype.dispose=release;}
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
