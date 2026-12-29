import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {assembleShrine} from '../../scripts/bake-shrine-ambient.mjs';
import {lanternSeats,gehaidenLampLocations} from './gehaiden-lanterns.mjs';
import {zodiacTriangles} from './gehaiden-zodiac.mjs';
import {refineGehaidenTimber} from './gehaiden-timber.mjs';
import {compactShrineBuffers} from './shrine-buffer-trim.mjs';

test('all twelve signs have a unique cut and are legible from the documented side of the court',async()=>{
  const {scene,materials}=await assembleShrine('gehaiden');
  assert.equal(new Set(lanternSeats.map(s=>zodiacTriangles(s.sign).join(','))).size,12);
  assert.deepEqual(lanternSeats.map(s=>s.sign),[
    'cancer','aries','gemini','leo','sagittarius','taurus',
    'scorpio','capricorn','virgo','pisces','aquarius','libra',
  ]);
  const matrix=new THREE.Matrix4().makeRotationY(-Math.PI/2+.06).setPosition(17,42,0);
  const iron=scene.getObjectByName('gehaiden source-referenced architectural completion R95')
    .children.find(m=>m.material.name.includes('pierced iron'));
  const light=iron.parent.children.find(m=>m.material===materials.lanternGlowMat);
  assert.ok(iron&&light);
  const ray=new THREE.Raycaster();
  for(const [i,seat] of lanternSeats.entries()){
    const {x,z,yaw}=seat;
    const center=new THREE.Vector3(x,5.321,z);
    const emission=new THREE.Vector3(...gehaidenLampLocations(matrix)[i]);
    assert.ok(emission.distanceTo(center.clone().applyMatrix4(matrix))<1e-6);
    const front=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
    const side=new THREE.Vector3(front.z,0,-front.x);
    let backlit=0,metal=0;
    for(let u=-5;u<=5;u++)for(let v=-5;v<=5;v++){
      if(u*u+v*v>25)continue;
      const start=center.clone().add(front).addScaledVector(side,u*.021);
      start.y+=v*.021;
      ray.set(start,front.clone().negate());
      const hit=ray.intersectObjects([iron,light],false)[0];
      assert.ok(hit&&hit.distance<.87);
      if(hit.object===iron)metal++;
      if(hit.object===light)backlit++;
    }
    assert.ok(metal>=8&&backlit>=8,seat.sign+' '+metal+' '+backlit);
  }
});

test('Gehaiden retains its floor and centres, with a single post at each fence corner',async()=>{
  const {scene,materials}=await assembleShrine('gehaiden');
  const stats=scene.userData.gehaidenTimber;
  assert.ok(stats.built);assert.equal(stats.rafters,140);assert.equal(stats.pickets,268);
  assert.equal(stats.blinds,16);assert.ok(stats.batches<=4);
  assert.equal(refineGehaidenTimber(scene,materials).next().value,stats);
  const frame=scene.getObjectByName('Gehaiden · tamagaki, joinery and carved eaves');
  const posts=frame.children.find(o=>o.material===materials.vermilionMat);
  const bolt=frame.children.find(o=>o.material===materials.blackNemakiMat);
  const positions=posts.geometry.attributes.position;
  assert.ok(positions.array.every(Number.isFinite));
  const ray=new THREE.Raycaster();
  for(const x of [-6.7,6.7])for(const z of [-17.3,-7.7]){
    ray.set(new THREE.Vector3(x+.013,3.15,z-.003),new THREE.Vector3(0,-1,0));
    const hits=ray.intersectObject(bolt,false);
    assert.equal(hits.length,1);assert.ok(Math.abs(hits[0].point.y-2.88)<.012);
  }
  let triangles=0;
  scene.traverseVisible(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
  assert.ok(triangles<65000&&triangles>50000);
});

test('removing stale GLB vertices preserves every indexed triangle corner and UV seam',()=>{
  const root=new THREE.Group(),g=new THREE.BoxGeometry(1,2,3,8,8,8);
  const empty=new THREE.Mesh(g.clone());empty.geometry.setIndex([]);
  const ids=Array.from(g.index.array).slice(27,369).reverse();
  g.setIndex(ids);
  const original=g.clone(),mesh=new THREE.Mesh(g);root.add(mesh,empty);
  assert.ok(compactShrineBuffers(root)>g.attributes.position.count);
  assert.deepEqual(root.children,[mesh]);
  for(let i=0;i<ids.length;i++)for(const [key,a] of Object.entries(original.attributes)){
    const b=g.attributes[key];
    assert.equal(b.itemSize,a.itemSize);
    for(let j=0;j<a.itemSize;j++)assert.equal(b.array[g.index.array[i]*b.itemSize+j],a.array[ids[i]*a.itemSize+j]);
  }
  assert.equal(compactShrineBuffers(root),0);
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
