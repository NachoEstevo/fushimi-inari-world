import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {buildEntranceRoadsideBasin} from './entrance-roadside-basin.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../geography/'+name+'.json',import.meta.url)));
const build=(barriers,features)=>buildEntranceRoadsideBasin(
  new THREE.Group(),barriers,{height:()=>35},{stoneMat:new THREE.MeshStandardMaterial()},[],features
);

test('the local hedge query preserves all mapped bricks, planted cells and the lantern',()=>{
  const result=build(read('sources/entrance-barriers'),read('features'));
  assert.equal(result.garden.brickCount,56);
  assert.equal(result.garden.gardenCells,380);
  assert.equal(result.companionLantern.added,true);
});

test('a road outside the hedge still clips cells by its width without retesting distant streets',()=>{
  const hedge=[{id:'way/1133052439',points:[[0,0],[10,0]]}];
  const main={id:'way/105449722',points:[[-20,0,6.2],[20,0,6.2]],tags:{width:'7.8'}};
  let reads=0;
  const far={id:'distant',points:[[100,0,-10],[100,0,10]],get tags(){reads++;return {width:'5'};}};
  const open=build(hedge,{paths:[]});
  const result=build(hedge,{paths:[far,main]});
  assert.ok(result.garden.gardenCells>0&&result.garden.gardenCells<open.garden.gardenCells);
  assert.equal(result.garden.brickCount,open.garden.brickCount);
  assert.equal(result.companionLantern.added,true);
  assert.ok(reads<=2);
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
