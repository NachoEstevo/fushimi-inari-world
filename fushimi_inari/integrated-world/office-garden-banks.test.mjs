import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildOfficeGardenBanks,officeGardenPonds} from './office-garden-banks.mjs';
import {courtCuts} from './precinct-shrine-courts.mjs';
import {clipConvex,polygonArea} from './entrance-area-surfaces-layout.mjs';
const features=JSON.parse(fs.readFileSync(new URL('../geography/features.json',import.meta.url)));
test('mapped garden margins avoid water and buildings and preserve walking geometry',()=>{
 const root=new THREE.Group(),network={segments:[],terrainHeight:(x,z)=>46+x*.01+z*.002},sampler=network.terrainHeight;
 const r=buildOfficeGardenBanks(root,features,network);assert.deepEqual(r.ponds.map(p=>p.id),officeGardenPonds);assert.ok(r.area>15&&r.area<200);assert.ok(root.children[0].children.length<=2);
 const cuts=courtCuts(features,network,[69,86,-112,-62]),p=root.getObjectByName('Office pond planted margins').geometry.attributes.position;
 for(let i=0;i<p.count;i+=3){const tri=Array.from({length:3},(_,j)=>[p.getX(i+j),p.getZ(i+j)]);for(const cut of cuts)assert.ok(Math.abs(polygonArea(clipConvex(tri,cut)))<1e-5);}
 assert.equal(network.terrainHeight,sampler);assert.equal(buildOfficeGardenBanks(root,features,network),r);
});
test('missing mapped ponds creates no decorative substitute',()=>{const root=new THREE.Group();assert.equal(buildOfficeGardenBanks(root,{water:[]},{terrainHeight:()=>0}).area,0);assert.equal(root.children.length,0);});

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
