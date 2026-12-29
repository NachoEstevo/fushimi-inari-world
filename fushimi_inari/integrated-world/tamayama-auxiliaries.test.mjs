import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildTamayamaAuxiliaries} from './tamayama-auxiliaries.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
const height=(x,z)=>46+x*.032-z*.018;
const materials=Object.fromEntries(['vermilionMat','plasterMat','woodMat','blackNemakiMat','copperRoofMat','roofMat','entryStoneMat'].map(key=>[key,new THREE.MeshStandardMaterial()]));
const timber=materials.woodMat;delete materials.woodMat;
Object.defineProperty(materials,'architecturalSurfaceLibrary',{value:{get:kind=>kind==='timber'?timber:null}});
const ids=['way/305214598','way/305214601'];

test('offering house faces the actual spur and the subordinate roof fits its distinct rear footprint',()=>{
  const root=new THREE.Group(),solids=[];
  const build=()=>buildTamayamaAuxiliaries(root,features,{height},materials,solids);
  const result=build();assert.deepEqual(result.builtIds,ids);
  assert.deepEqual(result.records.map(r=>Math.round(r.w*r.d)),[4,8]);
  const approach=features.paths.find(f=>f.id==='way/1274410498').points.at(-1);
  const house=root.getObjectByName('Kumotsusho offering house');
  root.updateMatrixWorld(true);
  const front=house.worldToLocal(new THREE.Vector3(...approach));
  assert.ok(front.z>1.4&&Math.abs(front.x)<.16);
  for(const record of result.records){
    const unit=root.children[0].children.find(g=>g.userData.sourceFeature===record.id);
    const box=new THREE.Box3().setFromObject(unit);
    assert.ok(box.max.y-record.floor<3.3,'no inferred six-metre walls');
    assert.ok(box.min.y<=record.toe+.002);
    assert.ok(record.triangles<1500);
    assert.ok(unit.children.every(o=>o.material.isMeshStandardMaterial));
    for(const o of unit.children)assert.ok(Array.from(o.geometry.attributes.position.array).every(Number.isFinite));
  }
  const feet=solids.filter(c=>c.args.at(-1)==='tamayama_offering_torii');
  assert.equal(feet.length,2);
  const [cx,,cz]=result.records[0].gate;
  for(const [px,pz,r] of feet.map(c=>c.args))assert.ok(Math.hypot(px-cx,pz-cz)-r>1.20);
  assert.equal(build(),result);assert.equal(solids.length,4);
});

test('omit only successfully seated mapped structures and keep the named oratory independent',()=>{
  const root=new THREE.Group(),solids=[];
  const result=buildTamayamaAuxiliaries(root,features,{height:(x,z)=>z< -38?height(x,z):NaN},materials,solids);
  assert.deepEqual(result.builtIds,[ids[0]]);
  assert.equal(root.getObjectByName('Tamayama rear enclosure'),undefined);
  assert.ok(!result.builtIds.includes('way/305214602'));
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
