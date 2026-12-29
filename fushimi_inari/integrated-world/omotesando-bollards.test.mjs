import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {omotesandoBollardLayout,buildOmotesandoBollards} from './omotesando-bollards.mjs';
import {makeOmotesandoShoulderExclusion} from './omotesando-shoulders-layout.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
test('observed subset stays outside main avenue and all mapped adjacent obstacles',()=>{
  const records=omotesandoBollardLayout(features),blocked=makeOmotesandoShoulderExclusion(features);
  assert.ok(records.length>=4&&records.length<=6,JSON.stringify(records));
  for(const r of records){assert.ok(r.offset>=4.55);assert.equal(blocked(r.x,r.z,.18),false);assert.ok([44,66,88].includes(r.station));}
  assert.deepEqual(omotesandoBollardLayout({paths:[],buildings:[],water:[]}),[]);
});
test('columns seat on sloping ground, retain unrelated scene work, and do not duplicate on repeat',()=>{
  const root=new THREE.Group(),old=new THREE.Group(),colliders=[];root.add(old);
  const surfaces={height:(x,z)=>38+x*.01+z*.02},materials={entryStoneMat:new THREE.MeshStandardMaterial()};
  const report=buildOmotesandoBollards(root,features,surfaces,materials,colliders);
  assert.equal(report.pointLights,0);assert.equal(report.materialBatches,4);assert.equal(colliders.length,report.count);
  for(const r of report.records){assert.ok(r.footingBottom<r.base);assert.ok(Number.isFinite(r.base));}
  assert.equal(root.children[0],old);assert.equal(buildOmotesandoBollards(root,features,surfaces,materials,colliders),report);assert.equal(root.children.length,2);assert.equal(colliders.length,report.count);
  root.updateWorldMatrix(true,true);const box=new THREE.Box3().setFromObject(root.children[1]);assert.ok(Number.isFinite(box.min.y)&&Number.isFinite(box.max.y));
  assert.throws(()=>buildOmotesandoBollards(new THREE.Group(),features,{height:()=>NaN},materials,[]),/Nonfinite/);
});

test('the avenue shares one warm diffuser and resets to daytime without local light objects',()=>{
 const root=new THREE.Group();
 const report=buildOmotesandoBollards(root,features,{height:()=>39},{entryStoneMat:new THREE.MeshStandardMaterial()},[]);
 const diffusers=new Set();
 root.traverse(o=>{
  assert.ok(!o.isLight);
  if(o.material?.emissive?.getHex()===0xb9c8a2)diffusers.add(o.material);
 });
 assert.equal(diffusers.size,1);assert.equal(report.lights.length,report.count);
 const [diffuser]=diffusers;
 const day=diffuser.emissiveIntensity;
 report.setMode('gold');const dusk=diffuser.emissiveIntensity;
 report.setMode('night');
 assert.ok(diffuser.emissiveIntensity>dusk&&dusk>day);
 assert.equal(diffuser.emissive.getHex(),0xffb768);
 report.setMode('day');assert.equal(diffuser.emissiveIntensity,day);assert.equal(diffuser.emissive.getHex(),0xb9c8a2);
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
