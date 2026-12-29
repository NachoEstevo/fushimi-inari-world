import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {legacyFixture} from './legacy-fixture.mjs';
import {refineShrineFinishes} from './shrine-finishes.mjs';
import {registerMitsurugi} from './mitsurugi-registration.mjs';
import {dressMitsurugiAltar} from './mitsurugi-altar.mjs';
import {createProximityInteractions} from './proximity-interaction.mjs';
import {SpatialCollisionWorld} from './collision.mjs';
import {installPrecinctLife} from './precinct-life.mjs';

const features=JSON.parse(readFileSync(new URL('../geography/features.json',import.meta.url)));
const legacy=await legacyFixture();
const compound=legacy.scene.getObjectByName('Mitsurugi authored sanctuary compound');
const owner=compound.parent,canopy=compound.children.find(o=>o.isGroup&&o.userData.interactable);
const colliders=[];
refineShrineFinishes(owner,legacy.materials.entryStoneMat);
const mapped=registerMitsurugi(legacy.scene,features,{height:()=>183.794},colliders);
const flames=legacy.flickeringCandleMeshes.filter(o=>o.parent?.parent===canopy);
const worlds=()=>flames.map(o=>o.getWorldPosition(new THREE.Vector3()));
const oldFlames=worlds();
const timber=new THREE.Texture();
const altar=dressMitsurugiAltar(compound,{architecturalSurfaceLibrary:{getMaps:key=>key==='timber'?{map:timber}:null}});
compound.updateWorldMatrix(true,true);

// Look at actual vertices. Transforming the corners of world AABBs back into
// the site's rotated frame artificially makes this narrow shrine wider.
function bounds(part){
 const inverse=owner.matrixWorld.clone().invert(),v=new THREE.Vector3(),box=new THREE.Box3();
 part.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const p=mesh.geometry.attributes.position,matrix=inverse.clone().multiply(mesh.matrixWorld);
  for(let i=0;i<p.count;i++)box.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(matrix));
 });
 return box;
}

test('Mitsurugi fits the wider journal pavilion and its lamps between both trails',()=>{
 const envelope=bounds(compound),size=bounds(canopy).getSize(new THREE.Vector3());
 assert.ok(Math.max(Math.abs(envelope.min.x),envelope.max.x)<=mapped.width/2+1e-5);
 assert.ok(Math.max(Math.abs(envelope.min.z),envelope.max.z)<=mapped.depth/2+1e-5);
 assert.ok(size.x>2.95&&size.x<3&&size.y>3.18&&size.y<3.22);
 const rock=bounds(compound.getObjectByName('Tsurugiishi rock'));
 assert.ok(Math.abs(rock.min.y-1.02)<1e-5&&Math.abs(rock.max.y-4)<1e-5);
 assert.equal(flames.length,28);
 worlds().forEach((p,i)=>assert.ok(p.distanceTo(oldFlames[i])<1e-6));
 assert.equal(altar.candleLamps.length,2);
 assert.equal(colliders.length,1);
 assert.equal(dressMitsurugiAltar(compound),null);
});

test('print proportions, round suzu, shared cedar and fixed draw budget',()=>{
 const children=canopy.children,shape=mesh=>bounds(mesh).getSize(new THREE.Vector3());
 const bell=shape(children.find(o=>o.geometry?.parameters?.radius===.22));
 assert.ok(Math.max(...bell.toArray())-Math.min(...bell.toArray())<1e-4);
 for(const [type,width,ratio] of [['PlaneGeometry',3.612,3.2],['BoxGeometry',.62,.5]]){
  const size=shape(children.find(o=>o.geometry?.type===type&&Math.abs(o.geometry.parameters.width-width)<1e-5));
  assert.ok(Math.abs(size.x/size.y-ratio)<.015);
 }
 const batches=children.filter(m=>m.geometry?.type==='BufferGeometry');
 assert.ok(batches.length<=5);
 const wood=batches.find(m=>m.material.map===timber);
 assert.ok(wood?.material.vertexColors);
 for(const value of wood.geometry.attributes.color.array)assert.ok(Number.isFinite(value)&&value>0);
});

test('the copper fascia and beams clear the entire plaque inscription from the approach',()=>{
 const sign=canopy.children.find(o=>o.geometry?.parameters?.width===.62);
 for(const x of [-.2,0,.2])for(let i=-4;i<=4;i++){
  const eye=new THREE.Vector3(1202.644,185.634,-174.22);
  const point=sign.localToWorld(new THREE.Vector3(x,i*.12,sign.geometry.parameters.depth/2));
  const [hit]=new THREE.Raycaster(eye,point.sub(eye).normalize()).intersectObject(canopy,true);
  assert.ok(hit?.object===sign,'all three columns of the sign should be visible');
 }
});

test('the diagonal and central entrances can ring the installed bell without reaching through walls',()=>{
 const world=new SpatialCollisionWorld();
 world.addBox(...colliders[0].args);
 let rings=0;
 installPrecinctLife(compound,legacy,{bell:()=>rings++});
 assert.equal(altar.connectBell(),true);
 const targets=legacy.interactables.filter(o=>o.parent===canopy||o.parent===compound);
 const camera=new THREE.PerspectiveCamera(57,16/9,.1,200);
 const controls=createProximityInteractions({targets,camera,obstacles:world});
 function aim(x,z){
  camera.position.set(x,185.634,z);camera.lookAt(1202.345,185.95,-169.448);camera.updateMatrixWorld(true);
  return controls.find(true);
 }
 assert.equal(aim(1203.33,-173.62),canopy);
 assert.equal(aim(1202.644,-174.22),canopy);
 assert.equal(controls.run().message,'The bell rings gently.');
 assert.equal(rings,1);
 assert.equal(aim(1202,-177),null);
 assert.equal(aim(1205.9,-169),null);
 world.addBox(1202.73,-173,.6,.10,0,183,188,'test fence');
 assert.equal(aim(1202.644,-174.22),null);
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
