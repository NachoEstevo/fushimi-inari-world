import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {buildTeichoan} from './teichoan.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const id='way/305214613';
function fixture(){
  const mat=()=>new THREE.MeshStandardMaterial(),cache=new Map();
  const materials={architecturalSurfaceLibrary:{get(kind){if(!cache.has(kind))cache.set(kind,mat());return cache.get(kind);}},
    blackNemakiMat:mat(),entryStoneMat:mat(),plasterMat:mat()};
  return {root:new THREE.Group(),surfaces:{height:(x,z)=>48+(x-126)*.07},materials,colliders:[]};
}
const build=(f,source)=>buildTeichoan(f.root,source,f.surfaces,f.materials,f.colliders);

test('Yashimaga visitor rest house occupies its own splayed footprint and clears the pond and approach',()=>{
  const f=fixture(),result=build(f,features),rec=result.records[0];
  const b=features.buildings.find(b=>b.id===id);
  assert.deepEqual(result.builtIds,[id]);assert.equal(f.colliders.length,b.points.length-1);
  assert.ok(rec.triangles<6000);assert.ok(rec.batches<=7);
  const bounds=new THREE.Box3().setFromObject(f.root);
  const pond=features.water.find(w=>w.id==='way/301527735');
  assert.ok(bounds.min.z>Math.max(...pond.points.map(p=>p[2]))+.9);
  assert.ok(bounds.max.z<-56.5);
  assert.ok(bounds.max.x<157.6&&bounds.min.x>123.4);
  f.root.traverse(o=>{if(o.isMesh)assert.ok([...o.geometry.attributes.position.array].every(Number.isFinite));});
  assert.equal(build(f,features),result);assert.equal(f.colliders.length,b.points.length-1);
});

test('an unrelated footprint or missing terrain leaves its existing rendering eligible',()=>{
  const f=fixture(),b=features.buildings.find(b=>b.id===id);
  assert.deepEqual(build(f,{buildings:[{...b,id:'other'}]}).builtIds,[]);
  f.surfaces.height=()=>NaN;
  assert.deepEqual(build(f,features).builtIds,[]);
  assert.equal(f.root.children.length,0);assert.equal(f.colliders.length,0);
});

test('an equivalent reversed and rotated survey ring keeps the entrance on the south lane',()=>{
  const source=features.buildings.find(b=>b.id===id),ring=source.points.slice(0,-1).reverse();
  const changed=ring.slice(5).concat(ring.slice(0,5));changed.push(changed[0]);
  const before=build(fixture(),features),after=build(fixture(),{buildings:[{...source,points:changed}]});
  assert.deepEqual(after.records,before.records);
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
