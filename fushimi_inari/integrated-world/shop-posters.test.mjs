import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {posterCells,queuePoster,collectShopPosters,buildShopPosters} from './shop-posters.mjs';
import {posterIds} from './shop-poster-art.mjs';

const wall=(w,h,x=0)=>[[x,1,0],[x+w,1,0],[x+w,1+h,0],[x,1+h,0]];

test('every poster has artwork and its own part of the sheet',()=>{
 for(const [i,a]of posterCells.entries()){
  assert.ok(posterIds.includes(a.id),a.id);
  assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=2048&&a.y+a.h<=2256,a.id);
  for(const b of posterCells.slice(i+1))assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,a.id+' overlaps '+b.id);
 }
});

test('only the assembled world collects posters, and small packaging stays on the shared print',()=>{
 assert.equal(queuePoster('owl',wall(1.6,.5)),false);
 collectShopPosters();
 assert.equal(queuePoster('owl',wall(.10,.08)),false);assert.equal(queuePoster('sake',wall(1,1)),false);
 assert.equal(queuePoster('owl',wall(1.6,.5)),true);assert.equal(queuePoster('udon',wall(.76,.35,200)),true);
 const root=new THREE.Group(),built=buildShopPosters(root);
 assert.equal(built.count,2);assert.equal(built.group.children.length,2,'distant shops are culled separately');
 for(const mesh of built.group.children){
  assert.equal(mesh.geometry.index.count,6);assert.ok(mesh.geometry.attributes.uv.array.every(v=>v>0&&v<1));
  assert.ok(mesh.geometry.attributes.normal.getZ(0)>.99,'the print faces the street');
 }
 const {material}=built.group.children[0],day=material.emissiveIntensity;
 built.setMode('night');assert.ok(material.emissiveIntensity>day);
 assert.equal(queuePoster('owl',wall(1.6,.5)),false,'collection ends with the build');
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
