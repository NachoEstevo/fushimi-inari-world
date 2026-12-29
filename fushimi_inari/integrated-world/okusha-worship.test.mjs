import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {fixture} from './okusha-architecture.test.mjs';
import {buildOkushaArchitecture} from './okusha-architecture.mjs';
import {buildOkushaCourt} from './okusha-details.mjs';
import {buildSenbonRestR95} from './senbon-rest-r95.mjs';
import {buildSenbonRestR96} from './senbon-rest-r96.mjs';

const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));

test('only the unregistered banner on the Okusha threshold is removed',()=>{
  const f=fixture();
  function banner(){
    const group=new THREE.Group();
    group.position.set(257.992,f.anchor.target[1],69.187);
    group.add(new THREE.Mesh(new THREE.CylinderGeometry(.025,.028,2.65)),new THREE.Mesh(new THREE.PlaneGeometry(.58,1.95)));
    f.root.add(group);return group;
  }
  const elsewhere=banner(),higher=banner(),interactive=banner(),different=banner(),match=banner();
  elsewhere.position.x+=1;
  higher.position.y+=1;
  interactive.children[1].userData.interactable={title:'Keep'};
  different.children[0].geometry=new THREE.CylinderGeometry(.024,.028,2.65);
  const result=buildOkushaArchitecture(f.root,features,f.anchor,f.materials,f.colliders,f.original);
  assert.equal(result.stats.displacedBannerRemoved,true);assert.equal(match.parent,null);
  for(const g of [elsewhere,higher,interactive,different])assert.equal(g.parent,f.root);
});

test('the sanctuary fitting, side votives and hanging straw leave the central passage clear',()=>{
  const f=fixture(),args=[f.root,features,f.anchor,f.materials];
  const {plan,stats,group}=buildOkushaArchitecture(...args,f.colliders,f.original);
  assert.equal(stats.colliders,20);assert.ok(stats.triangles<13000&&stats.batches<=5);
  // Use a separate court as R95 also requires the mapped gift counter.
  const court=fixture(),owners=[court.root,features,court.anchor,court.materials];
  buildOkushaCourt(...owners,court.colliders);
  const {group:rest,worshipFittings}=buildSenbonRestR95(...owners);
  assert.ok(worshipFittings.triangles<2000&&worshipFittings.batches===1);
  for(const mesh of [group.children.find(o=>o.material.vertexColors),rest.children[1].children[0]]){
    assert.ok(mesh.castShadow&&mesh.receiveShadow&&!mesh.material.transparent);
    const v=mesh.geometry.attributes.position,a=new THREE.Vector3(),b=a.clone(),c=a.clone();
    for(let i=0;i<v.count;i+=3){
      a.fromBufferAttribute(v,i);b.fromBufferAttribute(v,i+1);c.fromBufferAttribute(v,i+2);
      for(const p of [a,b,c]){
        const inOpening=Math.abs(p.x-plan.width/2)<.955&&p.z>plan.rear.front+.28;
        if(inOpening)assert.ok(p.y>2.08,'clear passage to sanctuary '+p.toArray().join(','));
      }
      assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-7,'finite nondegenerate faces');
    }
  }
});

test('fox ema replace duplicate prints on both faces, retaining the registered frame and unrelated children',()=>{
  const f=fixture(),args=[f.root,features,f.anchor,f.materials];
  const front=new THREE.Mesh(new THREE.PlaneGeometry(2.9,1.65)),back=front.clone(),tagged=front.clone();
  front.position.z=.13;back.position.z=-.13;tagged.position.z=.13;
  tagged.userData.interactable={title:'Keep'};
  const cap=new THREE.Mesh(new THREE.BoxGeometry(3.6,.22,.95));cap.position.y=1.15;
  f.ema.add(front,back,tagged,cap);
  buildOkushaCourt(...args,f.colliders);buildSenbonRestR95(...args);
  const {geometry,position,userData}=f.ema,collision=JSON.stringify(f.colliders);
  const original=position.clone(),expected=userData.interactable;
  const result=buildSenbonRestR96(...args);
  assert.equal(result.plaques,240);
  for(const rack of result.racks)assert.ok(rack.triangles<3000&&rack.batches===1);
  assert.equal(front.parent,null);assert.equal(back.parent,null);
  assert.equal(tagged.parent,f.ema);assert.equal(cap.parent,f.ema);assert.equal(cap.geometry.parameters.depthSegments,2);
  assert.equal(f.ema.geometry,geometry);assert.ok(f.ema.position.equals(original));
  assert.equal(f.ema.userData.interactable,expected);assert.equal(JSON.stringify(f.colliders),collision);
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
