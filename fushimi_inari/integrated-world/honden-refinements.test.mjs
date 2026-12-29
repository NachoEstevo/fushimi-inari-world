import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFile} from 'node:fs/promises';
import {assembleShrine} from '../../scripts/bake-shrine-ambient.mjs';
import {hondenSoffit,roof} from './honden-roof.mjs';
import {hondenLampLocations} from './honden-gallery.mjs';
import {registerHondenPerimeter} from './honden-perimeter.mjs';
import {createPublicGravelSupport} from './public-walk-domain.mjs';
import {makeEntranceGroundFinish,makeHondenGravel} from './entrance-ground.mjs';
import {rigidPoint} from './spatial.mjs';
import {SpatialCollisionWorld} from './collision.mjs';

const {scene,materials}=await assembleShrine('honden');
const gallery=scene.getObjectByName('Honden · nagare roof and front gallery');
const anchor={target:[62.457,43.982249,-3.674],source:[0,3.2,-34],yaw:.06-Math.PI/2};
const point=(x,z)=>rigidPoint([x,4.9,z],anchor.source,anchor.target,anchor.yaw);

test('the asymmetrical Honden roof meets both gables and preserves the timber core and floor',()=>{
  const {ridge,rear,front}=roof;
  assert.ok(front-ridge>(ridge-rear)*2.5);
  const bark=gallery.children.find(m=>m.material.name==='MAT_Hiwadabuki_Bark_Roof');
  assert.ok(bark);
  const ray=new THREE.Raycaster();
  for(const x of [-8.56,-7.33,-6.12,-3.85,0,3.85,6.12,7.33,8.56]){
    for(let i=0;i<=42;i++){
      const z=rear+.28+(front-rear-.56)*i/42;
      ray.set(new THREE.Vector3(x,18,z),new THREE.Vector3(0,-1,0));
      const hit=ray.intersectObject(bark)[0];
      assert.ok(hit&&Math.abs(hit.point.y-hondenSoffit(x,z)-.492)<.022,`bark ${x},${z}`);
    }
  }
  const wall=gallery.children.find(o=>o.material===materials.plasterMat);
  for(const x of [-9.2,9.2]){
    for(const z of [-37.437,-36.205,-35.48,-33.77,-31.82,-30.117]){
      ray.set(new THREE.Vector3(x,9.312,z),new THREE.Vector3(-Math.sign(x),0,0));
      assert.ok(ray.intersectObject(wall).length,'plaster tympanum');
    }
  }
  const source=scene.getObjectByName('MAT_Granite_Stone_Moss');
  assert.equal(source.geometry.index.count/3,108);
  assert.ok(!gallery.children.some(c=>c.material===source.material));
  const cost=o=>(o.geometry?.index?.count??o.geometry?.attributes.position.count??0)/3;
  let triangles=0;scene.traverseVisible(o=>{triangles+=cost(o);});
  assert.ok(triangles<=37520,'keep within the earlier export and refinements');
  assert.equal(gallery.children.length,7);
});

test('the gallery is open across ten hanging lanterns and the rear has plain plaster bays',()=>{
  const lights=hondenLampLocations(new THREE.Matrix4()),ray=new THREE.Raycaster();
  assert.equal(lights.length,10);
  const glow=gallery.children.find(m=>m.material===materials.lanternGlowMat);
  const timber=gallery.children.find(m=>m.material===materials.vermilionMat);
  for(const [x,y,z]of lights){
    ray.set(new THREE.Vector3(x,y+1,z),new THREE.Vector3(0,-1,0));
    assert.ok(Math.abs(ray.intersectObject(glow)[0].point.y-y-.26)<1e-5);
    ray.set(new THREE.Vector3(x,y+.64,z),new THREE.Vector3(0,1,0));
    assert.ok(ray.intersectObject(timber)[0].point.y<7.79);
  }
  for(const side of [1,-1]){
    ray.set(new THREE.Vector3(side*9,6.11,lights[0][2]),new THREE.Vector3(-side,0,0));
    const hit=ray.intersectObject(scene)[0].point;
    assert.ok(Math.abs(hit.x-side*(5.175+.254))<.045&&Math.abs(hit.y-6.11)<.001);
  }
  for(const x of [-3.97,0,3.97]){
    ray.set(new THREE.Vector3(x,6.285,-44),new THREE.Vector3(0,0,1));
    assert.equal(ray.intersectObject(scene)[0].object.material,materials.plasterMat);
  }
});

const features=JSON.parse(await readFile(new URL('../geography/features.json',import.meta.url),'utf8'));
const romon={source:[0,1.6,0],target:[-1.878,42.382249,.995],yaw:anchor.yaw};
test('gravel connects the side paths and excludes all mapped solids and the fenced interior',()=>{
  const publicFloor=createPublicGravelSupport(romon,features),finish=makeEntranceGroundFinish(romon,features);
  const barriers=[],world=new SpatialCollisionWorld();
  registerHondenPerimeter(anchor,barriers);
  for(const b of barriers)world.addBox(...b.args);
  // The Naihaiden's wider front roof ends at -10.37 / +11.41 in this frame.
  // Follow the public side of the mapped outline up to the rear path.
  for(const x of [-11.22,12.85]){
    for(let i=0;i<=180;i++){
      const [px,y,pz]=point(x,-23-i*.1);
      assert.ok(publicFloor(px,pz)&&finish(px,pz)>=.5,`continuous at ${x} / ${i}`);
      const q=world.resolvePlayer(px,y,pz);
      assert.ok(Math.hypot(q.x-px,q.z-pz)<1e-6);
    }
  }
  for(const x of [-9.88,9.39]){
    const [px,,pz]=point(x,-24);
    assert.ok(!publicFloor(px,pz),'do not extend the gravel through the prayer hall footprint');
    for(let i=0;i<=120;i++){
      const [xw,,zw]=point(x,-28-i*.1);
      assert.ok(publicFloor(xw,zw));
    }
  }
  for(const side of [1,-1]){
    const [x,y,z]=point(side*8,-29.12),q=world.resolvePlayer(x,y,z);
    assert.ok(Math.hypot(q.x-x,q.z-z)>.19);
  }
  const [x,,z]=point(0,-34);
  assert.ok(!publicFloor(x,z));assert.equal(makeHondenGravel({buildings:[]}),null);
  assert.equal(makeHondenGravel(features)(125,-30),0);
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
